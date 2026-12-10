import React from "react";
import { FileMinus, Hourglass, Receipt, Scale, UsersRound, ExternalLink, ChevronDown, type LucideIcon } from "lucide-react";
import { useLang } from "../i18n/LangContext";
import { COMMODITIES, COMMON_COMMODITIES, LOAD_NOUN, MODE_LABEL } from "../personalisation/commodities";
import type { CommodityId, Mode, Source } from "../personalisation/types";
import { openCalWithNotes } from "../lib/booking";
import { SAVINGS_COPY } from "./copy";
import {
  LEVERS,
  computeSavings,
  contextDefaults,
  defaultInputs,
  DEFAULT_SHIPMENTS,
  type ClaimRecordKey,
  type LeverId,
  type SavingsInputs,
} from "./model";
import { barWidth, useSteadyScaleTop } from "./scale";

type Lang = "en" | "es";

const ICONS: Record<LeverId, LucideIcon> = {
  claims: Scale,
  deductions: FileMinus,
  demurrage: Hourglass,
  time: UsersRound,
  audit: Receipt,
};

type FieldKind = "percent" | "money" | "hours";
const LEVER_FIELDS: Record<LeverId, Array<{ key: Exclude<keyof SavingsInputs, ClaimRecordKey>; kind: FieldKind }>> = {
  claims: [
    { key: "claimShare", kind: "percent" },
    { key: "claimLossShare", kind: "percent" },
    { key: "recoveryUplift", kind: "percent" },
  ],
  deductions: [
    { key: "deductionShare", kind: "percent" },
    { key: "deductionLossShare", kind: "percent" },
    { key: "deductionAvoidShare", kind: "percent" },
  ],
  demurrage: [
    { key: "chargeShare", kind: "percent" },
    { key: "chargeAmount", kind: "money" },
    { key: "chargeAvoidShare", kind: "percent" },
  ],
  time: [
    { key: "adminHours", kind: "hours" },
    { key: "incidentHours", kind: "hours" },
    { key: "hourlyCost", kind: "money" },
  ],
  audit: [
    { key: "auditShare", kind: "percent" },
    { key: "carrierShare", kind: "percent" },
  ],
};

export interface SavingsPanelProps {
  /** "section" sits in the page flow; "modal" sits inside the calculator dialog. */
  surface: "section" | "modal";
  /** On the tailored page the commodity and mode come from the visitor's profile. */
  fixed?: { commodity: CommodityId; mode: Mode; noun: string; shipmentsNoun: string; commodityLabel: string };
  /** Containers per year from public records, only when period and unit are clear. */
  verified?: { value: number; year: string | null; sources: Source[] } | null;
  companyName?: string | null;
  /** The company's logo, shown beside its name on the total. */
  companyMark?: React.ReactNode;
  /** One line of context for the booking notes, e.g. company · commodity · lane. */
  enquiry?: string | null;
  context?: Record<string, string>;
  /** Heading id for aria-labelledby on the dialog. */
  headingId?: string;
  /** Loads a year shared with the brief: kept in step both ways. */
  shipments?: number;
  onShipmentsChange?: (n: number) => void;
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function NumberField({
  id,
  label,
  value,
  onChange,
  prefix,
  suffix,
  min = 0,
  max,
  step = 1,
  note,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (n: number) => void;
  prefix?: string;
  suffix?: string;
  min?: number;
  max?: number;
  step?: number;
  note?: React.ReactNode;
}) {
  const [text, setText] = React.useState(String(value));
  React.useEffect(() => {
    if (Number(text) !== value) setText(String(value));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-semibold text-suply-black leading-[1.35]">
        {label}
      </label>
      <div className="flex items-center rounded-[10px] border border-suply-black/15 bg-suply-white focus-within:border-suply-black/50 overflow-hidden">
        {prefix && <span className="pl-3 text-suply-black/50 text-[15px]">{prefix}</span>}
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            const n = Number(e.target.value);
            if (e.target.value !== "" && Number.isFinite(n)) onChange(Math.max(min, max !== undefined ? Math.min(max, n) : n));
          }}
          className="w-full min-w-0 px-3 py-2.5 text-[16px] font-semibold tabular-nums bg-transparent focus:outline-none"
        />
        {suffix && <span className="pr-3 text-suply-black/50 text-[14px] whitespace-nowrap">{suffix}</span>}
      </div>
      {note && <p className="text-[12px] text-suply-black/55 leading-[1.5]">{note}</p>}
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors cursor-pointer ${
        active ? "bg-suply-black text-suply-white" : "bg-suply-black/6 text-suply-black hover:bg-suply-black/12"
      }`}
    >
      {children}
    </button>
  );
}

const toPct = (v: number) => Math.round(v * 1000) / 10;

export function SavingsPanel({
  surface,
  fixed,
  verified,
  companyName,
  companyMark,
  enquiry,
  context,
  headingId,
  shipments,
  onShipmentsChange,
}: SavingsPanelProps) {
  const { lang } = useLang() as { lang: Lang };
  const c = SAVINGS_COPY[lang];
  const locale = lang === "es" ? "es-419" : "en-US";
  const money = React.useMemo(
    () => new Intl.NumberFormat(locale, { style: "currency", currency: "USD", maximumFractionDigits: 0 }),
    [locale],
  );
  const int = (n: number) => Math.round(n).toLocaleString(locale);

  const [ownCommodity, setOwnCommodity] = React.useState<CommodityId>("other");
  const [ownMode, setOwnMode] = React.useState<Mode>("ocean");
  const commodity = fixed?.commodity ?? ownCommodity;
  const mode = fixed?.mode ?? ownMode;
  const preset = COMMODITIES[commodity];

  const [inputs, setInputs] = React.useState<SavingsInputs>(() =>
    defaultInputs(commodity, mode, shipments ?? verified?.value ?? DEFAULT_SHIPMENTS),
  );
  // A different commodity or mode brings its own typical cargo value, freight and charges.
  const contextKey = `${commodity}:${mode}`;
  const firstContext = React.useRef(contextKey);
  React.useEffect(() => {
    if (firstContext.current === contextKey) return;
    firstContext.current = contextKey;
    setInputs((prev) => ({ ...prev, ...contextDefaults(commodity, mode) }));
  }, [contextKey]); // eslint-disable-line react-hooks/exhaustive-deps
  React.useEffect(() => {
    if (verified && shipments === undefined) setInputs((prev) => ({ ...prev, shipments: verified.value }));
  }, [verified?.value]); // eslint-disable-line react-hooks/exhaustive-deps
  // The brief and this calculator share one figure for loads a year.
  React.useEffect(() => {
    if (shipments !== undefined && shipments > 0) setInputs((prev) => (prev.shipments === shipments ? prev : { ...prev, shipments }));
  }, [shipments]);
  React.useEffect(() => {
    if (onShipmentsChange && inputs.shipments > 0 && inputs.shipments !== shipments) onShipmentsChange(inputs.shipments);
  }, [inputs.shipments]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (key: keyof SavingsInputs) => (n: number) => setInputs((prev) => ({ ...prev, [key]: n }));
  const result = React.useMemo(() => computeSavings(inputs), [inputs]);
  const [open, setOpen] = React.useState<Partial<Record<LeverId, boolean>>>({});

  const load = LOAD_NOUN[mode].one[lang];
  const loads = LOAD_NOUN[mode].many[lang];
  const noun = fixed?.noun ?? preset.noun[lang];
  const units = preset.unitsPerLoad[mode];
  const commodityLabel = fixed?.commodityLabel ?? preset.label[lang];
  const summary = c.summary(money.format(result.total), int(inputs.shipments), loads);

  const talk = () => {
    const where = enquiry ?? `${commodityLabel} · ${MODE_LABEL[mode][lang]}`;
    openCalWithNotes(`${c.notes(summary)} (${where})`);
  };

  const reset = () => setInputs(defaultInputs(commodity, mode, verified?.value ?? inputs.shipments));

  const isSection = surface === "section";
  const idp = isSection ? "sv" : "svm";

  const basics = (
    <div className="rounded-[16px] bg-suply-white p-5 lg:p-7 flex flex-col gap-5">
      <p className="text-[15px] font-semibold text-suply-black/60">{c.basics}</p>
      {!fixed && (
        <>
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${idp}-commodity`} className="text-[13px] font-semibold text-suply-black">
              {c.whatYouShip}
            </label>
            <span className="relative block">
              <select
                id={`${idp}-commodity`}
                value={commodity}
                onChange={(e) => setOwnCommodity(e.target.value as CommodityId)}
                className="block h-[48px] w-full appearance-none rounded-[10px] border border-suply-black/15 bg-suply-white pl-3 pr-10 text-[15px] font-semibold focus:outline-none focus:border-suply-black/50 cursor-pointer"
              >
                {[...COMMON_COMMODITIES, "other" as CommodityId].map((id) => (
                  <option key={id} value={id}>
                    {COMMODITIES[id].label[lang]}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-suply-black/50" aria-hidden="true" />
            </span>
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="text-[13px] font-semibold text-suply-black">{c.howItMoves}</span>
            <div className="flex flex-wrap gap-2" role="group" aria-label={c.howItMoves}>
              {(["ocean", "air", "road"] as Mode[]).map((m) => (
                <Chip key={m} active={mode === m} onClick={() => setOwnMode(m)}>
                  {MODE_LABEL[m][lang]}
                </Chip>
              ))}
            </div>
          </div>
        </>
      )}
      <NumberField
        id={`${idp}-shipments`}
        label={c.shipmentsPerYear(loads)}
        value={inputs.shipments}
        onChange={(n) => set("shipments")(Math.round(n))}
        min={1}
        max={1_000_000}
        note={
          verified ? (
            <>
              {c.prefilled(verified.year)}{" "}
              {verified.sources[0] && (
                <a href={verified.sources[0].url} target="_blank" rel="noopener noreferrer nofollow" className="underline inline-flex items-center gap-0.5">
                  {c.source}: {hostOf(verified.sources[0].url)}
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              )}
            </>
          ) : fixed ? (
            c.enterOwn
          ) : undefined
        }
      />
      <NumberField
        id={`${idp}-cargo`}
        label={c.cargoValue(load)}
        value={inputs.cargoValue}
        onChange={set("cargoValue")}
        prefix="$"
        step={500}
        max={100_000_000}
        note={
          units > 0
            ? c.cargoValueNote(noun, int(units), preset.unit.many[lang], money.format(preset.valuePerUnit), preset.unit.one[lang])
            : c.cargoValueNoteFallback
        }
      />
      <NumberField
        id={`${idp}-freight`}
        label={c.freightCost(load)}
        value={inputs.freightCost}
        onChange={set("freightCost")}
        prefix="$"
        step={100}
        max={10_000_000}
        note={c.freightCostNote}
      />
    </div>
  );

  const total = (
    <div className="rounded-[16px] bg-suply-black text-suply-white p-5 lg:p-7">
      {companyName && (
        <div className="flex items-center gap-2.5 mb-4 min-w-0">
          {companyMark}
          <p className="text-[15px] font-semibold text-suply-white truncate">{companyName}</p>
        </div>
      )}
      <p className="text-[13px] text-suply-white/60 mb-1">{c.totalLabel}</p>
      <p className="font-display text-[52px] lg:text-[68px] leading-[0.95] tabular-nums" aria-live="polite">
        {money.format(result.total)}
      </p>
      <p className="mt-3 text-[16px] text-suply-white/85">{c.perShipment(money.format(result.perShipment), load)}</p>
      <p className="mt-4 text-[14px] text-suply-white/70">{c.pricing}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={talk}
          className="rounded-[10px] bg-suply-white text-suply-black px-5 py-3 text-[14px] font-semibold hover:bg-suply-mint transition-colors cursor-pointer"
        >
          {c.talk}
        </button>
        <EmailBreakdown
          companyName={companyName ?? ""}
          payload={() => ({
            locale: lang,
            commodity,
            commodityLabel,
            mode,
            inputs,
            levers: result.levers,
            total: result.total,
            perShipment: result.perShipment,
            context: context ?? {},
          })}
          idp={idp}
        />
      </div>
      <p className="mt-5 text-[12px] text-suply-white/55 leading-[1.5]">{c.illustrative}</p>
    </div>
  );

  // One dollar scale for every bar, so they move with the volume (see savings/scale.ts).
  const top = useSteadyScaleTop(Math.max(...LEVERS.map((id) => result.levers[id])));
  const leverList = (
    <div className="flex flex-col gap-3">
      <p className="text-[12px] tabular-nums text-suply-black/60" data-testid="lever-scale">
        {lang === "es" ? `Todas las barras usan la misma escala: de ${money.format(0)} a ${money.format(top)}.` : `Every bar uses the same scale: ${money.format(0)} to ${money.format(top)}.`}
      </p>
      {LEVERS.map((id) => {
        const Icon = ICONS[id];
        const value = result.levers[id];
        const share = result.total > 0 ? value / result.total : 0;
        const pct = `${Math.round(share * 100)}%`;
        const isOpen = Boolean(open[id]);
        const panelId = `${idp}-${id}-assumptions`;
        return (
          <div key={id} className="rounded-[16px] bg-suply-white p-5 lg:p-6">
            <div className="flex items-start gap-4">
              <span className="w-10 h-10 rounded-[10px] bg-suply-mint flex items-center justify-center shrink-0" aria-hidden="true">
                <Icon className="w-5 h-5 text-suply-black" strokeWidth={1.75} />
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="!text-[20px] lg:!text-[22px] leading-[1.05] text-suply-black">
                    {c.levers[id].title(mode)}
                  </h3>
                  <span className="text-[20px] font-semibold tabular-nums text-suply-black whitespace-nowrap">{money.format(value)}</span>
                </div>
                <div className="mt-3 h-[6px] rounded-full bg-suply-black/8 overflow-hidden" aria-hidden="true">
                  <div className="h-full rounded-full bg-suply-black transition-[width] duration-300" style={{ width: `${barWidth(value, top)}%` }} />
                </div>
                <p className="sr-only">{c.shareOfTotal(pct)}</p>
                <p className="mt-3 text-[14px] text-suply-black/65 leading-[1.55]">{c.levers[id].how(mode)}</p>
                <button
                  type="button"
                  onClick={() => setOpen((o) => ({ ...o, [id]: !o[id] }))}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  className="mt-3 text-[13px] font-semibold underline decoration-suply-black/30 hover:decoration-suply-black cursor-pointer"
                >
                  {isOpen ? c.hide : c.adjust}
                </button>
                {isOpen && (
                  <div id={panelId} className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {LEVER_FIELDS[id].map(({ key, kind }) => (
                      <NumberField
                        key={key}
                        id={`${idp}-${key}`}
                        label={c.fields[key as keyof typeof c.fields]}
                        value={kind === "percent" ? toPct(inputs[key]) : inputs[key]}
                        onChange={(n) => set(key)(kind === "percent" ? n / 100 : n)}
                        prefix={kind === "money" ? "$" : undefined}
                        suffix={kind === "percent" ? "%" : kind === "hours" ? "h" : undefined}
                        max={kind === "percent" ? 100 : 1_000_000}
                        step={kind === "percent" ? 0.1 : kind === "hours" ? 0.25 : 10}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
      <button
        type="button"
        onClick={reset}
        className="self-start mt-1 text-[13px] text-suply-black/60 underline decoration-suply-black/25 hover:text-suply-black cursor-pointer"
      >
        {c.reset}
      </button>
    </div>
  );

  const head = (
    <>
      <h2
        id={headingId}
        className={
          isSection
            ? "mb-5 max-w-[900px] !text-[32px] sm:!text-[44px] lg:!text-[56px] leading-[1.0]"
            : "mb-4 max-w-[760px] !text-[28px] sm:!text-[36px] lg:!text-[44px] leading-[1.0] pr-10"
        }
      >
        {c.headline(fixed?.shipmentsNoun ?? null)}
      </h2>
      <p className="text-suply-black/75 text-[16px] lg:text-[17px] leading-[1.6] max-w-[760px] mb-8 lg:mb-10">{c.intro}</p>
    </>
  );

  const grid = (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <div className={`lg:col-span-5 flex flex-col gap-4 ${isSection ? "lg:sticky lg:top-[112px]" : ""}`}>
        {basics}
        {total}
      </div>
      <div className="lg:col-span-7">{leverList}</div>
    </div>
  );

  if (!isSection) {
    return (
      <div>
        {head}
        {grid}
      </div>
    );
  }
  return (
    <section id="savings" data-track="savings" className="w-full bg-suply-white pt-[56px] lg:pt-[80px] px-[32px] md:px-[48px] lg:px-[80px]">
      <div className="max-w-[1280px] mx-auto">
        <div className="bg-suply-mint rounded-[24px] p-6 sm:p-8 lg:p-[64px]">
          {head}
          {grid}
        </div>
      </div>
    </section>
  );
}

type SendState = "idle" | "open" | "sending" | "sent" | "error";

function EmailBreakdown({
  companyName,
  payload,
  idp,
}: {
  companyName: string;
  payload: () => Record<string, unknown>;
  idp: string;
}) {
  const { lang } = useLang() as { lang: Lang };
  const c = SAVINGS_COPY[lang];
  const [state, setState] = React.useState<SendState>("idle");
  const [email, setEmail] = React.useState("");
  const [company, setCompany] = React.useState(companyName);
  React.useEffect(() => setCompany((v) => v || companyName), [companyName]);
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) && company.trim().length > 0;

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    setState("sending");
    try {
      const res = await fetch("/api/savings-report", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...payload(), email: email.trim(), companyName: company.trim() }),
      });
      setState(res.ok ? "sent" : "error");
    } catch {
      setState("error");
    }
  };

  if (state === "idle") {
    return (
      <button
        type="button"
        onClick={() => setState("open")}
        className="rounded-[10px] border border-suply-white/35 text-suply-white px-5 py-3 text-[14px] font-semibold hover:bg-suply-white/10 transition-colors cursor-pointer"
      >
        {c.emailMe}
      </button>
    );
  }
  if (state === "sent") {
    return <p className="basis-full rounded-[10px] bg-suply-mint text-suply-black px-4 py-3 text-[14px] font-semibold">{c.sent(email.trim())}</p>;
  }
  return (
    <form onSubmit={send} className="basis-full mt-2 flex flex-col gap-3" noValidate>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="flex flex-col gap-1 text-[12px] text-suply-white/70" htmlFor={`${idp}-email`}>
          {c.emailLabel}
          <input
            id={`${idp}-email`}
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-[10px] bg-suply-white text-suply-black px-3 py-2.5 text-[15px] focus:outline-none focus:ring-2 focus:ring-suply-mint"
          />
        </label>
        <label className="flex flex-col gap-1 text-[12px] text-suply-white/70" htmlFor={`${idp}-company`}>
          {c.companyLabel}
          <input
            id={`${idp}-company`}
            type="text"
            autoComplete="organization"
            required
            maxLength={120}
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className="rounded-[10px] bg-suply-white text-suply-black px-3 py-2.5 text-[15px] focus:outline-none focus:ring-2 focus:ring-suply-mint"
          />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={!valid || state === "sending"}
          className="rounded-[10px] bg-suply-mint text-suply-black px-5 py-2.5 text-[14px] font-semibold disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
        >
          {state === "sending" ? c.sending : c.send}
        </button>
        <span className="text-[12px] text-suply-white/55">{c.emailNote}</span>
      </div>
      {state === "error" && (
        <p role="alert" className="text-[13px] text-suply-white">
          {c.sendError}
        </p>
      )}
    </form>
  );
}
