import React, { useEffect, useMemo, useState } from "react";
import { useAuth, useClerk } from "@clerk/react";
import { motion } from "framer-motion";
import { useLocation } from "wouter";
import { AlertTriangle, RotateCcw } from "lucide-react";
import InternalWorkspaceTabs from "../../components/InternalWorkspaceTabs";
import { CLAIM_STEPS, claimsProblem, ownClaims, targetsFor, toCents, type OwnClaims } from "../../savings/model";

// The sales side of the claims conversation: what Suply costs, the fee and the
// return. Every figure, ours included, is typed in on the call. Nothing is kept
// in the code, in storage or on the server.

type Basis = "additional" | "all";

interface Costs {
  shipments: number | null;
  perShipment: number | null;
  /** Per shipment, only when Suply genuinely replaces the logger. */
  replaces: number;
  /** 0–100 */
  fee: number | null;
  basis: Basis;
}

interface Economics {
  monitoring: number | null;
  fee: number | null;
  net: number | null;
  spend: number | null;
  roi: number | null;
  breakEven: number | null;
  otherNet: number | null;
}

function economics(own: OwnClaims, c: Costs): Economics {
  const monitoring = c.shipments !== null && c.perShipment !== null ? c.shipments * (c.perShipment - c.replaces) : null;
  const f = c.fee === null ? null : c.fee / 100;
  const feeOn = (basis: Basis) => (f === null ? null : f * (basis === "additional" ? own.extra : own.collectedWith));
  const netOn = (basis: Basis) => {
    const fee = feeOn(basis);
    return monitoring === null || fee === null ? null : own.extra - monitoring - fee;
  };
  const fee = feeOn(c.basis);
  const spend = monitoring !== null && fee !== null ? monitoring + fee : null;
  const net = netOn(c.basis);
  // The extra collected a year at which the net benefit is nil. On a fee over all
  // collections, today's collections pay the fee too.
  const breakEven =
    monitoring === null || f === null || f >= 1 ? null : (monitoring + (c.basis === "all" ? f * own.collected : 0)) / (1 - f);
  return {
    monitoring,
    fee,
    net,
    spend,
    roi: net !== null && spend !== null && spend > 0 ? net / spend : null,
    breakEven,
    otherNet: netOn(c.basis === "additional" ? "all" : "additional"),
  };
}

// ── Formatting ───────────────────────────────────────────────────────────────

const usd0 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const usd2 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 });
const money = (n: number) => usd0.format(Math.round(n));
const signed = (n: number) => (Math.round(n) < 0 ? `−${money(-n)}` : money(n));
const pct = (share: number) => `${Math.round(share * 100)}%`;
/** Cents of a dollar, to one decimal where it isn't whole: 20¢, 32.5¢. */
const cents = (share: number) => `${(Math.round(share * 1000) / 10).toLocaleString("en-US", { maximumFractionDigits: 1 })}¢`;

// ── Inputs ───────────────────────────────────────────────────────────────────

function NumberField({
  id,
  label,
  hint,
  value,
  prefix,
  suffix,
  decimals = false,
  max,
  placeholder,
  onChange,
}: {
  id: string;
  label: string;
  hint?: string;
  value: number | null;
  prefix?: string;
  suffix?: string;
  decimals?: boolean;
  max?: number;
  placeholder?: string;
  onChange: (n: number | null) => void;
}) {
  const shown =
    value === null
      ? ""
      : decimals
        ? value.toLocaleString("en-US", { maximumFractionDigits: 2 })
        : Math.round(value).toLocaleString("en-US");
  const [text, setText] = useState(shown);
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    if (!focused) setText(shown);
  }, [shown, focused]);

  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <label htmlFor={id} className="min-w-0 flex-1">
        <span className="block text-[14px] leading-[1.35] text-suply-white/85">{label}</span>
        {hint && <span className="mt-0.5 block text-[12px] leading-[1.4] text-suply-white/45">{hint}</span>}
      </label>
      <div
        className={`flex h-10 w-[150px] shrink-0 items-center overflow-hidden rounded-[10px] border bg-suply-black transition-colors focus-within:border-suply-mint ${
          value !== null ? "border-suply-mint/70" : "border-suply-white/20"
        }`}
      >
        {prefix && <span className="pl-3 text-[14px] text-suply-white/45">{prefix}</span>}
        <input
          id={id}
          type="text"
          inputMode={decimals ? "decimal" : "numeric"}
          autoComplete="off"
          value={text}
          placeholder={placeholder}
          onFocus={(e) => {
            setFocused(true);
            setText(value === null ? "" : String(decimals ? value : Math.round(value)));
            requestAnimationFrame(() => e.target.select());
          }}
          onBlur={() => setFocused(false)}
          onChange={(e) => {
            let raw = e.target.value.replace(decimals ? /[^\d.]/g : /[^\d]/g, "");
            if (decimals) {
              const [whole, ...rest] = raw.split(".");
              raw = rest.length ? `${whole.slice(0, 8)}.${rest.join("").slice(0, 2)}` : whole.slice(0, 8);
            } else raw = raw.slice(0, 10);
            setText(raw);
            if (raw === "" || raw === ".") return onChange(null);
            const n = Number(raw);
            onChange(max !== undefined ? Math.min(max, n) : n);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") (e.target as HTMLInputElement).blur();
          }}
          className="w-full min-w-0 bg-transparent px-2.5 text-right text-[15px] font-semibold tabular-nums text-suply-white placeholder:text-suply-white/25 focus:outline-none"
        />
        {suffix && <span className="pr-3 text-[14px] text-suply-white/45">{suffix}</span>}
      </div>
    </div>
  );
}

function TargetSlider({
  id,
  label,
  value,
  today,
  shown,
  todayText,
  onChange,
}: {
  id: string;
  label: string;
  /** 0–100 */
  value: number;
  /** 0–100: never below today. */
  today: number;
  shown: string;
  todayText: string;
  onChange: (v: number) => void;
}) {
  const min = Math.floor(today);
  const fill = min >= 100 ? 100 : ((value - min) / (100 - min)) * 100;
  return (
    <div className="py-2">
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-[14px] leading-[1.35] text-suply-white/85">
          {label}
        </label>
        <span className="text-[16px] font-semibold tabular-nums text-suply-white">{shown}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={100}
        step={1}
        value={value}
        disabled={min >= 100}
        onChange={(e) => onChange(Number(e.target.value))}
        className="volume-range mt-1 w-full"
        style={{ "--fill": `${fill}%` } as React.CSSProperties}
      />
      <p className="text-[12px] text-suply-white/45">{todayText}</p>
    </div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-suply-white/10 pt-5">
      <h2 className="mb-1 font-sans text-[16px] font-semibold normal-case leading-[1.4] tracking-normal text-suply-white">{title}</h2>
      {children}
    </section>
  );
}

// ── Results ──────────────────────────────────────────────────────────────────

function Row({
  label,
  detail,
  value,
  strong = false,
  missing,
}: {
  label: string;
  detail?: string;
  value: string | null;
  strong?: boolean;
  missing?: string;
}) {
  return (
    <div className={`flex items-baseline justify-between gap-6 py-3 ${strong ? "border-t-2 border-suply-black" : "border-t border-suply-black/10"}`}>
      <div className="min-w-0">
        <p className={`text-[15px] leading-[1.4] ${strong ? "font-semibold text-suply-black" : "text-suply-black/80"}`}>{label}</p>
        {detail && <p className="mt-0.5 text-[13px] leading-[1.45] text-suply-black/50">{detail}</p>}
      </div>
      {value !== null ? (
        <p className={`shrink-0 tabular-nums ${strong ? "text-[22px] font-bold text-suply-black" : "text-[16px] font-semibold text-suply-black/85"}`}>
          {value}
        </p>
      ) : (
        <p className="shrink-0 text-right text-[13px] text-suply-black/40">{missing ?? "—"}</p>
      )}
    </div>
  );
}

function Card({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[16px] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)] ring-1 ring-suply-black/[0.06]">
      {title && <h2 className="mb-3 font-sans text-[18px] font-semibold normal-case leading-[1.4] tracking-normal text-suply-black">{title}</h2>}
      {children}
    </section>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────

type Record3 = { lost: number | null; claimed: number | null; collected: number | null };

const EMPTY_COSTS: Costs = { shipments: null, perShipment: null, replaces: 0, fee: null, basis: "additional" };

export default function ClaimsRoiPage() {
  const { isLoaded: authLoaded, isSignedIn } = useAuth();
  const { signOut } = useClerk();
  const [, setLocation] = useLocation();
  const [accessState, setAccessState] = useState<"checking" | "allowed" | "denied" | "signedOut">("checking");
  const [member, setMember] = useState<{ email: string } | null>(null);

  const [record, setRecord] = useState<Record3>({ lost: null, claimed: null, collected: null });
  const [targets, setTargets] = useState<{ pursue: number; collect: number } | null>(null);
  const [costs, setCosts] = useState<Costs>(EMPTY_COSTS);

  useEffect(() => {
    if (!authLoaded) return;
    if (!isSignedIn) {
      setMember(null);
      setAccessState("signedOut");
      return;
    }
    let cancelled = false;
    setAccessState("checking");
    void (async () => {
      try {
        const res = await fetch("/api/internal/session");
        const data = await res.json();
        if (cancelled) return;
        if (res.ok) {
          setMember(data.member);
          setAccessState("allowed");
        } else setAccessState(res.status === 401 ? "signedOut" : "denied");
      } catch {
        if (!cancelled) setAccessState("denied");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authLoaded, isSignedIn]);

  const asInputs = useMemo(
    () => ({
      lossBorne: record.lost ?? undefined,
      lossPursued: record.claimed ?? undefined,
      lossCollected: record.collected ?? undefined,
      pursueTarget: targets?.pursue,
      collectTarget: targets?.collect,
    }),
    [record, targets],
  );
  const problem = claimsProblem(asInputs);
  const own = ownClaims(asInputs);
  const econ = own ? economics(own, costs) : null;

  // A change to their record starts the scenario again from one step up.
  const setFigure = (key: keyof Record3, n: number | null) => {
    setRecord((r) => ({ ...r, [key]: n }));
    setTargets(null);
  };

  const todayCents = own ? toCents(own.recoveredToday) : 0;
  const steps = own ? CLAIM_STEPS.map((s) => todayCents + Math.round(s * 100)).filter((c) => c <= 100) : [];
  const chooseCents = (c: number) => {
    if (!own) return;
    setTargets(targetsFor(own.pursueToday, own.collectToday, c / 100));
  };
  const stepRows = own
    ? steps.map((c) => {
        const t = targetsFor(own.pursueToday, own.collectToday, c / 100);
        const at = ownClaims({ ...asInputs, pursueTarget: t.pursue, collectTarget: t.collect })!;
        return { c, at, e: economics(at, costs) };
      })
    : [];

  const reset = () => {
    setRecord({ lost: null, claimed: null, collected: null });
    setTargets(null);
    setCosts(EMPTY_COSTS);
  };

  const head = (
    <>
      <title>Claims ROI — Suply</title>
      <meta name="robots" content="noindex, nofollow" />
    </>
  );

  // ── Access screens ──
  if (!authLoaded || accessState === "checking") {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-suply-black px-6 text-suply-white">
        {head}
        <div className="w-full max-w-[440px]">
          <img src="/logo_white (1).png" alt="Suply" className="mb-10 h-[28px] w-auto" />
          <p className="font-sans text-[16px] text-suply-white/60">Checking your team access…</p>
        </div>
      </div>
    );
  }

  if (accessState === "signedOut" || accessState === "denied") {
    return (
      <div className="fixed inset-0 flex flex-col bg-suply-black text-suply-white">
        {head}
        <div className="px-6 py-6 lg:px-10">
          <a href="/">
            <img src="/logo_white (1).png" alt="Suply" className="h-[26px] w-auto" />
          </a>
        </div>
        <div className="flex flex-1 items-center justify-center px-6">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-[440px]">
            <h1 className="mb-4 font-display text-[36px] font-extrabold uppercase leading-[1.02]">
              {accessState === "denied" ? "Access Not Approved" : "Suply Team Workspace"}
            </h1>
            <p className="mb-8 font-sans text-[16px] leading-[1.6] text-suply-white/60">
              {accessState === "denied"
                ? "Your account has not been granted access to the team workspace. Ask an administrator to approve your verified work email."
                : "Sign in with your approved work email to open the claims calculator."}
            </p>
            {accessState === "signedOut" ? (
              <button
                onClick={() => setLocation("/sign-in")}
                className="rounded-[12px] bg-suply-mint px-7 py-3.5 font-sans text-[14px] font-semibold text-suply-black transition-colors hover:bg-suply-mint/85"
              >
                Sign in securely
              </button>
            ) : (
              <button
                onClick={() => signOut({ redirectUrl: import.meta.env.BASE_URL })}
                className="rounded-[12px] border border-suply-white/25 px-6 py-3 font-sans text-[14px] font-semibold text-suply-white transition-colors hover:bg-suply-white/10"
              >
                Sign out
              </button>
            )}
          </motion.div>
        </div>
      </div>
    );
  }

  const costsIn = costs.shipments !== null && costs.perShipment !== null && costs.fee !== null;
  const feeLabel = costs.fee === null ? "Claims fee" : `Claims fee (${costs.fee}% of ${costs.basis === "additional" ? "additional recoveries" : "all collections through Suply"})`;
  const monitoringDetail =
    costs.shipments !== null && costs.perShipment !== null
      ? `${costs.shipments.toLocaleString("en-US")} shipments × ${
          costs.replaces > 0
            ? `(${usd2.format(costs.perShipment)} − ${usd2.format(costs.replaces)} for the logger it replaces)`
            : usd2.format(costs.perShipment)
        }`
      : undefined;

  return (
    <div className="min-h-[100dvh] bg-suply-off-white text-suply-black">
      {head}
      <header className="sticky top-0 z-20 flex min-h-16 flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-suply-black/10 bg-white px-6 py-3">
        <div className="flex min-w-0 items-center gap-4">
          <a href="/" className="shrink-0">
            <img src="/logo_white (1).png" alt="Suply" className="h-[20px] w-auto" style={{ filter: "invert(1)" }} />
          </a>
          <InternalWorkspaceTabs active="claims" onNavigate={setLocation} />
        </div>
        <div className="flex items-center gap-4 sm:gap-6">
          <span className="hidden font-sans text-[13px] font-semibold text-suply-black/60 sm:block">{member?.email}</span>
          <button
            onClick={() => signOut({ redirectUrl: import.meta.env.BASE_URL })}
            className="font-sans text-[13px] font-semibold text-suply-black hover:underline"
          >
            Sign out
          </button>
        </div>
      </header>

      <main className="mx-auto grid max-w-[1240px] gap-6 px-5 py-8 lg:grid-cols-[420px_1fr] lg:px-8">
        {/* ── Inputs ── */}
        <aside className="lg:self-start">
          <div className="space-y-5 rounded-[16px] bg-suply-black p-6 text-suply-white">
            <div>
              <div className="flex items-start justify-between gap-4">
                <h1 className="font-display text-[26px] font-extrabold uppercase leading-[1.02]">Claims ROI</h1>
                <button
                  type="button"
                  onClick={reset}
                  className="inline-flex items-center gap-1.5 rounded-[8px] px-2 py-1 text-[13px] font-semibold text-suply-white/55 transition-colors hover:bg-suply-white/10 hover:text-suply-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Clear
                </button>
              </div>
              <p className="mt-3 text-[14px] leading-[1.6] text-suply-white/65">
                For calls only. Type their figures and ours as you talk. Nothing here is saved, sent or shown on the site.
              </p>
            </div>

            <Group title="Their claims record, a year">
              <NumberField id="roi-lost" label="Loss they bore" hint="Cargo damaged, rejected or written off" prefix="$" value={record.lost} onChange={(n) => setFigure("lost", n)} />
              <NumberField id="roi-claimed" label="Claimed" hint="Pursued with a carrier, buyer or insurer" prefix="$" value={record.claimed} onChange={(n) => setFigure("claimed", n)} />
              <NumberField id="roi-collected" label="Collected and kept" prefix="$" value={record.collected} onChange={(n) => setFigure("collected", n)} />
              {problem && (
                <p role="alert" className="mt-2 flex gap-2 rounded-[10px] bg-[#f5a524]/12 px-3 py-2.5 text-[13px] leading-[1.5] text-[#f8c36a]">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  {problem === "overLoss"
                    ? "Claimed is more than the loss. Check both figures are for the same year."
                    : "Collected is more than was claimed. Check both figures are for the same year."}
                </p>
              )}
            </Group>

            {own && (
              <Group title="What Suply changes">
                <p className="mb-3 text-[13px] leading-[1.5] text-suply-white/55">
                  Today they get {cents(own.recoveredToday)} of every dollar lost. Pick a step, or set the two levers below.
                </p>
                <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Cents of every dollar lost">
                  {steps.map((c) => {
                    const active = Math.round(own.recovered * 1000) === c * 10;
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => chooseCents(c)}
                        aria-pressed={active}
                        className={`rounded-[9px] px-3.5 py-2 text-[14px] font-semibold tabular-nums transition-colors ${
                          active ? "bg-suply-mint text-suply-black" : "bg-suply-white/10 text-suply-white/80 hover:bg-suply-white/15"
                        }`}
                      >
                        {c}¢
                      </button>
                    );
                  })}
                </div>
                <TargetSlider
                  id="roi-pursue"
                  label="Share of the loss they claim"
                  value={Math.round(own.pursue * 100)}
                  today={own.pursueToday * 100}
                  shown={pct(own.pursue)}
                  todayText={`Today ${pct(own.pursueToday)}`}
                  onChange={(v) => setTargets({ pursue: v / 100, collect: own.collect })}
                />
                <TargetSlider
                  id="roi-collect"
                  label="Collected per dollar claimed"
                  value={Math.round(own.collect * 100)}
                  today={own.collectToday * 100}
                  shown={cents(own.collect)}
                  todayText={`Today ${cents(own.collectToday)}`}
                  onChange={(v) => setTargets({ pursue: own.pursue, collect: v / 100 })}
                />
              </Group>
            )}

            <Group title="Our side">
              <NumberField id="roi-shipments" label="Shipments a year" value={costs.shipments} onChange={(n) => setCosts((c) => ({ ...c, shipments: n }))} />
              <NumberField id="roi-per" label="Suply per shipment" prefix="$" decimals value={costs.perShipment} onChange={(n) => setCosts((c) => ({ ...c, perShipment: n }))} />
              <NumberField
                id="roi-replaces"
                label="Logger Suply replaces"
                hint="Per shipment. Leave at 0 unless Suply genuinely replaces it."
                prefix="$"
                decimals
                placeholder="0"
                value={costs.replaces === 0 ? null : costs.replaces}
                onChange={(n) => setCosts((c) => ({ ...c, replaces: n ?? 0 }))}
              />
              <NumberField id="roi-fee" label="Claims fee" suffix="%" decimals max={100} value={costs.fee} onChange={(n) => setCosts((c) => ({ ...c, fee: n }))} />
              <div className="pt-2">
                <p className="mb-2 text-[14px] text-suply-white/85">Fee charged on</p>
                <div className="grid grid-cols-2 gap-1 rounded-[10px] bg-suply-white/10 p-1" role="group" aria-label="Fee charged on">
                  {(
                    [
                      ["additional", "Additional recoveries"],
                      ["all", "All collections"],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setCosts((c) => ({ ...c, basis: id }))}
                      aria-pressed={costs.basis === id}
                      className={`rounded-[7px] px-2 py-2 text-[13px] font-semibold ${
                        costs.basis === id ? "bg-suply-mint text-suply-black" : "text-suply-white/65 hover:text-suply-white"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </Group>
          </div>
        </aside>

        {/* ── Results ── */}
        <div className="min-w-0 space-y-6">
          {!own ? (
            <Card>
              <p className="text-[18px] font-semibold text-suply-black">Start with their claims record.</p>
              <p className="mt-2 max-w-[560px] text-[15px] leading-[1.6] text-suply-black/60">
                Ask what they lost to damage, rejection or write-off last year, how much of it they claimed, and how much they
                collected and kept. The rest of the page works from those three figures.
              </p>
            </Card>
          ) : (
            <>
              <Card>
                <p className="text-[20px] font-semibold leading-[1.4] text-suply-black [text-wrap:balance]">
                  They claim {pct(own.pursueToday)} of what they lose and collect {cents(own.collectToday)} of every dollar claimed:{" "}
                  {cents(own.recoveredToday)} of every dollar lost.
                </p>
                <p className="mt-2 text-[15px] leading-[1.6] text-suply-black/60">
                  At {pct(own.pursue)} claimed and {cents(own.collect)} collected per dollar, that becomes {cents(own.recovered)} of every
                  dollar lost.
                </p>
              </Card>

              <Card title="A year with Suply">
                <Row label="Collected today" value={money(own.collected)} />
                <Row label="Collected with Suply" detail={`${money(own.lost)} × ${pct(own.pursue)} × ${cents(own.collect)}`} value={money(own.collectedWith)} />
                <Row label="Additional recoveries" value={money(own.extra)} />
                <Row
                  label={econ && econ.monitoring !== null && econ.monitoring < 0 ? "Monitoring saving" : "Additional monitoring cost"}
                  detail={monitoringDetail}
                  value={econ && econ.monitoring !== null ? signed(-econ.monitoring) : null}
                  missing="Shipments and price per shipment"
                />
                <Row label={feeLabel} value={econ && econ.fee !== null ? signed(-econ.fee) : null} missing="Fee" />
                <Row label="Net annual benefit" strong value={econ && econ.net !== null ? signed(econ.net) : null} missing={costsIn ? undefined : "Fill in our side"} />
                {econ && econ.net !== null && (
                  <p className="pt-1 text-[14px] text-suply-black/60">
                    {econ.roi !== null ? (
                      <>
                        Return on the added spend: <strong className="text-suply-black">{pct(econ.roi)}</strong>
                      </>
                    ) : (
                      "No added spend: Suply costs less than what it replaces and the fee comes out of money they'd otherwise not have."
                    )}
                  </p>
                )}
              </Card>

              {econ && econ.breakEven !== null && costs.shipments !== null && (
                <Card title="Break-even">
                  {econ.breakEven <= 0 ? (
                    <p className="text-[16px] leading-[1.6] text-suply-black/80">
                      From the first shipment: Suply costs them less than the logger it replaces.
                    </p>
                  ) : (
                    <>
                      <p className="text-[16px] leading-[1.6] text-suply-black/80">
                        Suply pays for itself once they collect <strong className="text-suply-black">{money(econ.breakEven)}</strong> more a
                        year
                        {costs.shipments > 0 && (
                          <>
                            , or <strong className="text-suply-black">{usd2.format(econ.breakEven / costs.shipments)}</strong> per shipment
                          </>
                        )}
                        .
                      </p>
                      <p className="mt-1 text-[15px] leading-[1.6] text-suply-black/60">
                        That's {cents(econ.breakEven / own.lost)} more of every dollar lost, from {cents(own.recoveredToday)} today
                        {econ.breakEven > own.lost - own.collected ? ", which is more than they lose" : ""}.
                      </p>
                    </>
                  )}
                  {econ.otherNet !== null && (
                    <p className="mt-4 border-t border-suply-black/10 pt-4 text-[14px] leading-[1.6] text-suply-black/60">
                      With the fee on {costs.basis === "additional" ? "all collections through Suply" : "additional recoveries only"}, the net
                      annual benefit would be <strong className="text-suply-black">{signed(econ.otherNet)}</strong>.
                    </p>
                  )}
                </Card>
              )}
              {econ && costs.fee === 100 && <Card><p className="text-[15px] text-suply-black/70">At a 100% fee there's no break-even.</p></Card>}

              {stepRows.length > 0 && (
                <Card title="Each step">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-[14px] tabular-nums">
                      <thead>
                        <tr className="text-[13px] text-suply-black/50">
                          <th className="py-2 pr-4 font-medium">Of every dollar lost</th>
                          <th className="hidden py-2 pr-4 text-right font-medium sm:table-cell">Collected</th>
                          <th className="py-2 pr-4 text-right font-medium">Additional</th>
                          <th className="py-2 pr-4 text-right font-medium">Net</th>
                          <th className="py-2 text-right font-medium">Return</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-t border-suply-black/10 text-suply-black/55">
                          <td className="py-2.5 pr-4">{cents(own.recoveredToday)} today</td>
                          <td className="hidden py-2.5 pr-4 text-right sm:table-cell">{money(own.collected)}</td>
                          <td className="py-2.5 pr-4 text-right">—</td>
                          <td className="py-2.5 pr-4 text-right">—</td>
                          <td className="py-2.5 text-right">—</td>
                        </tr>
                        {stepRows.map(({ c, at, e }) => (
                          <tr key={c} className="border-t border-suply-black/10 text-suply-black/85">
                            <td className="py-2.5 pr-4 font-semibold">{c}¢</td>
                            <td className="hidden py-2.5 pr-4 text-right sm:table-cell">{money(at.collectedWith)}</td>
                            <td className="py-2.5 pr-4 text-right">{money(at.extra)}</td>
                            <td className="py-2.5 pr-4 text-right font-semibold">{e.net !== null ? signed(e.net) : "—"}</td>
                            <td className="py-2.5 text-right">{e.roi !== null ? pct(e.roi) : "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>
              )}
            </>
          )}

          <Card title="Count only money they keep">
            <ul className="space-y-2.5 text-[15px] leading-[1.6] text-suply-black/70">
              <li>
                If their insurer pays them and then pursues the carrier, what the carrier pays goes to the insurer. Leave it out of
                "collected".
              </li>
              <li>A buyer's debit note and a carrier claim on the same cartons count once.</li>
              <li>Take off the cost of a logger only when Suply genuinely replaces it.</li>
              <li>Agree the fee basis up front: on additional recoveries, or on everything collected through Suply.</li>
            </ul>
          </Card>
        </div>
      </main>
    </div>
  );
}
