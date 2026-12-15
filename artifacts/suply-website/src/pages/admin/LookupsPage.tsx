import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth, useClerk } from "@clerk/react";
import { useLocation } from "wouter";
import { AlertTriangle, Loader2, RefreshCw, Search } from "lucide-react";
import InternalWorkspaceTabs from "../../components/InternalWorkspaceTabs";

// ── Types (as the API sends them) ────────────────────────────────────────────

interface Correction {
  from: string;
  to: string;
  at: string;
  count: number;
}

interface Facts {
  name: string;
  legalName: string | null;
  role: string | null;
  goods: string[];
  pageGoods: string;
  pageMode: string;
  origins: string[];
  originPorts: string[];
  modes: string[];
  destinations: string[];
  lanes: string[];
  carriers: string[];
  customers: string[];
  confidence: "high" | "medium" | "low";
  siteRead: "fetched" | "extracted" | "unreachable" | null;
  note: string | null;
  favicon: string | null;
  website: string;
}

interface Lookup {
  domain: string;
  researchedAt: string | null;
  firstSeenAt: string | null;
  lastSeenAt: string | null;
  lookups: number;
  returnVisits: number;
  corrections: { goods?: Correction; mode?: Correction } | null;
  facts: Facts | null;
}

interface RerunResult {
  domain: string;
  ms: number;
  saved: boolean;
  notes: string[];
  before: Lookup | null;
  lookup: Lookup;
}

type Filter = "all" | "corrected";

// ── Helpers ──────────────────────────────────────────────────────────────────

const jsonHeaders = { "Content-Type": "application/json" };
const words = (v: string) => v.replace(/_/g, " ");
const modeWord = (m: string) => (m === "ocean" ? "sea" : m);

function ago(iso: string | null): string {
  if (!iso) return "";
  const s = (Date.now() - Date.parse(iso)) / 1000;
  if (s < 60) return "just now";
  const m = s / 60;
  if (m < 60) return `${Math.round(m)} min ago`;
  const h = m / 60;
  if (h < 24) return `${Math.round(h)} h ago`;
  const d = h / 24;
  if (d < 60) return `${Math.round(d)} d ago`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function domainFromQuery(): string {
  if (typeof window === "undefined") return "";
  return new URLSearchParams(window.location.search).get("domain")?.slice(0, 255) ?? "";
}

// ── Pieces ───────────────────────────────────────────────────────────────────

function Row({ label, items }: { label: string; items: string[] | string | null }) {
  const list = Array.isArray(items) ? items : items ? [items] : [];
  return (
    <div className="grid grid-cols-[120px_1fr] gap-3 py-1.5 text-[13px] leading-[1.5]">
      <span className="text-suply-black/45">{label}</span>
      <span className={list.length ? "text-suply-black" : "text-suply-black/30"}>{list.length ? list.join(" · ") : "Not found"}</span>
    </div>
  );
}

function FactsTable({ f }: { f: Facts }) {
  return (
    <div className="divide-y divide-suply-black/[0.06]">
      <Row label="Page leads with" items={`${words(f.pageGoods)}, by ${modeWord(f.pageMode)}`} />
      <Row label="Goods" items={f.goods} />
      <Row label="Ships from" items={[...f.origins, ...f.originPorts]} />
      <Row label="Modes" items={f.modes.map(modeWord)} />
      <Row label="Destinations" items={f.destinations} />
      <Row label="Lanes" items={f.lanes} />
      <Row label="Carriers" items={f.carriers} />
      <Row label="Customers" items={f.customers} />
      <Row label="Role" items={f.role} />
      <Row
        label="Website read"
        items={f.siteRead === "extracted" ? "Through Tavily (site turned us away or needs JavaScript)" : f.siteRead === "unreachable" ? "Couldn't be read" : f.siteRead === "fetched" ? "Directly" : null}
      />
      <Row label="Confidence" items={f.confidence} />
    </div>
  );
}

function CorrectionsNote({ c }: { c: Lookup["corrections"] }) {
  if (!c || (!c.goods && !c.mode)) return null;
  const lines = [
    c.goods ? `Goods changed from ${words(c.goods.from)} to ${words(c.goods.to)}${c.goods.count > 1 ? ` (${c.goods.count} times)` : ""}, ${ago(c.goods.at)}` : null,
    c.mode ? `Mode changed from ${modeWord(c.mode.from)} to ${modeWord(c.mode.to)}${c.mode.count > 1 ? ` (${c.mode.count} times)` : ""}, ${ago(c.mode.at)}` : null,
  ].filter(Boolean);
  return (
    <div className="mt-3 flex gap-2.5 rounded-[10px] border border-[#e0c97a] bg-[#fdf8e8] px-3.5 py-2.5 text-[13px] leading-[1.5] text-suply-black">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#9a6b00]" />
      <div>
        <p className="font-semibold">Visitors changed what the lookup chose</p>
        {lines.map((l) => (
          <p key={l}>{l}</p>
        ))}
      </div>
    </div>
  );
}

function LookupCard({ l, onRerun, busy }: { l: Lookup; onRerun: (domain: string) => void; busy: boolean }) {
  const [open, setOpen] = useState(false);
  const f = l.facts;
  return (
    <li className="rounded-[16px] border border-suply-black/[0.07] bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {f?.favicon ? (
            <img src={f.favicon} alt="" className="h-8 w-8 shrink-0 rounded-[6px] object-contain" />
          ) : (
            <span className="h-8 w-8 shrink-0 rounded-[6px] bg-suply-black/[0.06]" />
          )}
          <div className="min-w-0">
            <p className="truncate text-[15px] font-semibold">{f?.name ?? l.domain}</p>
            <a href={`https://${l.domain}`} target="_blank" rel="noreferrer" className="text-[12px] text-suply-black/50 hover:underline">
              {l.domain}
            </a>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onRerun(l.domain)}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-[9px] border border-suply-black/15 px-3 py-1.5 text-[12px] font-semibold transition-colors hover:bg-suply-black hover:text-suply-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
          Research again
        </button>
      </div>
      <p className="mt-3 text-[12px] text-suply-black/50">
        Researched {ago(l.researchedAt)} · last seen {ago(l.lastSeenAt)} · entered {l.lookups} {l.lookups === 1 ? "time" : "times"}
        {l.returnVisits ? ` · ${l.returnVisits} return ${l.returnVisits === 1 ? "visit" : "visits"}` : ""}
      </p>
      {f && (
        <p className="mt-2 text-[13px]">
          Page leads with <strong>{words(f.pageGoods)}</strong> by <strong>{modeWord(f.pageMode)}</strong>
          {f.origins.length ? <> from {f.origins.join(", ")}</> : null}
        </p>
      )}
      <CorrectionsNote c={l.corrections} />
      {f && (
        <>
          <button type="button" onClick={() => setOpen((o) => !o)} className="mt-3 text-[12px] font-semibold text-suply-black/60 hover:text-suply-black">
            {open ? "Hide what was found" : "Show what was found"}
          </button>
          {open && (
            <div className="mt-2">
              <FactsTable f={f} />
            </div>
          )}
        </>
      )}
    </li>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default function LookupsPage() {
  const { isLoaded: authLoaded, isSignedIn } = useAuth();
  const { signOut } = useClerk();
  const [, setLocation] = useLocation();
  const [accessState, setAccessState] = useState<"checking" | "allowed" | "denied" | "signedOut">("checking");
  const [member, setMember] = useState<{ email: string } | null>(null);

  const [lookups, setLookups] = useState<Lookup[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const [target, setTarget] = useState(domainFromQuery);
  const [stored, setStored] = useState<Lookup | null | undefined>(undefined);
  const [running, setRunning] = useState<Set<string>>(new Set());
  const [result, setResult] = useState<RerunResult | null>(null);
  const [runError, setRunError] = useState<string | null>(null);

  // ── Access ──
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

  const load = useCallback(async () => {
    const qs = new URLSearchParams();
    if (filter === "corrected") qs.set("corrected", "1");
    if (search.trim()) qs.set("q", search.trim());
    try {
      const res = await fetch(`/api/internal/lookups?${qs}`);
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setNotice(data?.error ?? "The list couldn't be loaded.");
        return;
      }
      setLookups((data as { lookups: Lookup[] }).lookups);
      setLoaded(true);
    } catch {
      setNotice("The list couldn't be loaded. Check your connection.");
    }
  }, [filter, search]);

  useEffect(() => {
    if (accessState !== "allowed") return;
    const t = window.setTimeout(() => void load(), search ? 300 : 0);
    return () => window.clearTimeout(t);
  }, [accessState, load, search]);

  // A link from an email opens that company's stored lookup.
  useEffect(() => {
    if (accessState !== "allowed") return;
    const d = domainFromQuery();
    if (!d) return;
    void (async () => {
      const res = await fetch(`/api/internal/lookups/${encodeURIComponent(d)}`).catch(() => null);
      const data = res?.ok ? await res.json().catch(() => null) : null;
      setStored(data ? (data.lookup as Lookup | null) : null);
    })();
  }, [accessState]);

  const rerun = useCallback(
    async (domain: string) => {
      const d = domain.trim();
      if (!d || running.has(d)) return;
      setTarget(d);
      setRunError(null);
      setResult(null);
      setRunning((s) => new Set(s).add(d));
      try {
        const res = await fetch("/api/internal/lookups/rerun", { method: "POST", headers: jsonHeaders, body: JSON.stringify({ domain: d }) });
        const data = await res.json().catch(() => null);
        if (!res.ok) {
          setRunError(data?.error ?? "Research couldn't run. Try again.");
          return;
        }
        const r = data as RerunResult;
        setResult(r);
        setStored(r.lookup);
        setLookups((list) => [r.lookup, ...list.filter((x) => x.domain !== r.lookup.domain)]);
      } catch {
        setRunError("Research couldn't run. Check your connection and try again.");
      } finally {
        setRunning((s) => {
          const next = new Set(s);
          next.delete(d);
          return next;
        });
      }
    },
    [running],
  );

  const correctedCount = useMemo(() => lookups.filter((l) => l.corrections).length, [lookups]);

  // ── Access screens ──
  if (!authLoaded || accessState === "checking") {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-suply-black px-6 text-suply-white">
        <p className="font-sans text-[16px] text-suply-white/60">Checking your team access…</p>
      </div>
    );
  }

  if (accessState === "signedOut" || accessState === "denied") {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-suply-black px-6 text-suply-white">
        <div className="w-full max-w-[440px]">
          <h1 className="mb-4 font-display text-[36px] font-extrabold uppercase leading-[1.02]">
            {accessState === "denied" ? "Access Not Approved" : "Suply Team Workspace"}
          </h1>
          <p className="mb-8 font-sans text-[16px] leading-[1.6] text-suply-white/60">
            {accessState === "denied"
              ? "Your account has not been granted access to the team workspace. Ask an administrator to approve your verified work email."
              : "Sign in with your approved work email to check and correct website lookups."}
          </p>
          {accessState === "signedOut" ? (
            <button
              onClick={() => setLocation("/sign-in")}
              className="rounded-[12px] bg-suply-white px-7 py-3.5 font-sans text-[14px] font-semibold text-suply-black transition-colors hover:bg-suply-white/85"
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
        </div>
      </div>
    );
  }

  const busyTarget = running.has(target.trim());

  return (
    <div className="min-h-[100dvh] bg-suply-off-white text-suply-black">
      <header className="sticky top-0 z-20 flex min-h-16 flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-suply-black/10 bg-white px-6 py-3">
        <div className="flex items-center gap-4">
          <a href="/">
            <img src="/logo_white (1).png" alt="Suply" className="h-[20px] w-auto" style={{ filter: "invert(1)" }} />
          </a>
          <InternalWorkspaceTabs active="lookups" onNavigate={setLocation} />
        </div>
        <div className="flex items-center gap-4 sm:gap-6">
          <span className="hidden font-sans text-[13px] font-semibold text-suply-black/60 sm:block">{member?.email}</span>
          <button onClick={() => signOut({ redirectUrl: import.meta.env.BASE_URL })} className="font-sans text-[13px] font-semibold text-suply-black hover:underline">
            Sign out
          </button>
        </div>
      </header>

      <main className="mx-auto grid max-w-[1240px] gap-6 px-5 py-8 lg:grid-cols-[400px_1fr] lg:px-8">
        {/* ── Research again ── */}
        <aside className="lg:sticky lg:top-[96px] lg:self-start">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void rerun(target);
            }}
            className="rounded-[16px] bg-suply-black p-6 text-suply-white"
          >
            <h1 className="font-display text-[26px] font-extrabold uppercase leading-[1.02]">Website lookups</h1>
            <p className="mt-3 text-[14px] leading-[1.6] text-suply-white/65">
              What the lookup found is kept for 180 days and shown to everyone who enters that website. If it got a company wrong, research it
              again here. The new result replaces the old one straight away.
            </p>
            <label htmlFor="lookup-domain" className="mt-6 block text-[12px] font-semibold text-suply-white/60">
              Website
            </label>
            <div className="mt-2 flex gap-2">
              <input
                id="lookup-domain"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                placeholder="camposol.com"
                className="min-w-0 flex-1 rounded-[10px] border border-suply-white/15 bg-suply-white/[0.06] px-3.5 py-2.5 font-mono text-[13px] text-suply-white outline-none placeholder:text-suply-white/30 focus:border-suply-white/50"
              />
              <button
                type="submit"
                disabled={!target.trim() || busyTarget}
                className="inline-flex shrink-0 items-center gap-2 rounded-[10px] bg-suply-white px-4 py-2.5 text-[13px] font-semibold text-suply-black transition-colors hover:bg-suply-white/85 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {busyTarget ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                Research again
              </button>
            </div>
            <p className="mt-2 text-[12px] leading-[1.5] text-suply-white/45">Takes up to a minute. Each run uses Claude and Tavily credit.</p>
            {runError && <p className="mt-4 rounded-[10px] bg-red-400/15 px-3.5 py-2.5 text-[13px] text-red-200">{runError}</p>}
          </form>

          {(result || stored !== undefined) && (
            <div className="mt-4 rounded-[16px] border border-suply-black/[0.07] bg-white p-5">
              {result ? (
                <>
                  <p className="text-[14px] font-semibold">
                    {result.lookup.facts?.name ?? result.domain}: researched again in {Math.round(result.ms / 1000)}s
                  </p>
                  {!result.saved && <p className="mt-1 text-[13px] text-red-700">The new result couldn't be stored, so visitors still see the old one.</p>}
                  {result.before?.facts && result.lookup.facts && (
                    <p className="mt-2 text-[13px] text-suply-black/65">
                      Page led with {words(result.before.facts.pageGoods)} by {modeWord(result.before.facts.pageMode)}; now{" "}
                      <strong className="text-suply-black">
                        {words(result.lookup.facts.pageGoods)} by {modeWord(result.lookup.facts.pageMode)}
                      </strong>
                      .
                    </p>
                  )}
                  {result.lookup.facts && (
                    <div className="mt-3">
                      <FactsTable f={result.lookup.facts} />
                    </div>
                  )}
                  {result.notes.length > 0 && (
                    <div className="mt-3 rounded-[10px] bg-suply-black/[0.04] px-3.5 py-2.5 text-[12px] leading-[1.5] text-suply-black/60">
                      {result.notes.map((n) => (
                        <p key={n}>{n}</p>
                      ))}
                    </div>
                  )}
                </>
              ) : stored ? (
                <>
                  <p className="text-[14px] font-semibold">Stored result for {stored.facts?.name ?? stored.domain}</p>
                  <p className="mt-1 text-[12px] text-suply-black/50">Researched {ago(stored.researchedAt)}</p>
                  <CorrectionsNote c={stored.corrections} />
                  {stored.facts && (
                    <div className="mt-3">
                      <FactsTable f={stored.facts} />
                    </div>
                  )}
                </>
              ) : (
                <p className="text-[13px] text-suply-black/60">Nothing stored for {target}. Research it to see what the lookup finds.</p>
              )}
            </div>
          )}
        </aside>

        {/* ── List ── */}
        <section aria-label="Companies looked up" className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ["all", "All"],
                  ["corrected", "Corrected by visitors"],
                ] as Array<[Filter, string]>
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setFilter(id)}
                  aria-pressed={filter === id}
                  className={`rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-colors ${
                    filter === id ? "bg-suply-black text-suply-white" : "bg-white text-suply-black/60 hover:text-suply-black"
                  }`}
                >
                  {label}
                  {id === "corrected" && filter === "all" && correctedCount > 0 ? <span className="ml-1.5 text-suply-black/35">{correctedCount}</span> : null}
                </button>
              ))}
            </div>
            <label className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-suply-black/35" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search"
                className="w-[200px] rounded-full border border-suply-black/10 bg-white py-2 pl-9 pr-4 text-[13px] outline-none focus:border-suply-black/30"
              />
            </label>
          </div>

          {notice && (
            <div role="alert" className="mb-4 flex items-center justify-between gap-4 rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-semibold text-red-800">
              <span>{notice}</span>
              <button onClick={() => setNotice(null)} className="shrink-0 underline">
                Dismiss
              </button>
            </div>
          )}

          {!loaded ? (
            <div className="flex items-center gap-3 rounded-[16px] bg-white p-6 text-[14px] text-suply-black/55">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading lookups…
            </div>
          ) : lookups.length === 0 ? (
            <p className="rounded-[16px] bg-white p-6 text-[14px] text-suply-black/55">
              {filter === "corrected" ? "No visitor has changed what the lookup chose." : search ? "Nothing matches." : "No websites looked up yet."}
            </p>
          ) : (
            <ul className="space-y-3">
              {lookups.map((l) => (
                <LookupCard key={l.domain} l={l} onRerun={(d) => void rerun(d)} busy={running.has(l.domain)} />
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
