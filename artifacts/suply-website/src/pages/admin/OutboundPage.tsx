import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAuth, useClerk } from "@clerk/react";
import { motion } from "framer-motion";
import { useLocation } from "wouter";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Copy,
  Eye,
  Loader2,
  Mail,
  RefreshCw,
  Search,
  Send,
  Trash2,
} from "lucide-react";
import InternalWorkspaceTabs from "../../components/InternalWorkspaceTabs";

// ── Types (as the API sends them) ────────────────────────────────────────────

type Lang = "en" | "es";
type Status = "queued" | "researching" | "ready" | "failed";

interface Fit {
  score: number;
  grade: "A" | "B" | "C";
  reasons: string[];
  cautions: string[];
}

interface Facts {
  products: string[];
  origin: string | null;
  destinations: string[];
  carriers: string[];
  customers?: string[];
  role: string | null;
  confidence: "high" | "medium" | "low";
}

interface Prospect {
  id: number;
  domain: string;
  input: string;
  language: Lang;
  status: Status;
  error: string | null;
  companyName: string | null;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
  researchedAt: string | null;
  opens: number;
  firstOpenedAt: string | null;
  lastOpenedAt: string | null;
  link: string;
  favicon: string | null;
  fit: Fit | null;
  facts: Facts | null;
  message: { subject: string; body: string } | null;
  activity: { sessions: number; seconds: number; lastAt: string | null } | null;
}

interface AddResult {
  added: string[];
  existing: string[];
  invalid: string[];
  tooMany: number;
  max: number;
}

type Filter = "all" | "ready" | "opened" | "working" | "failed";

// ── Helpers ──────────────────────────────────────────────────────────────────

/** Research abandoned this long ago (tab closed mid-way) is picked up again by the server. */
const STALE_MS = 3 * 60 * 1000;
const WORKERS = 2;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function ago(iso: string | null): string {
  if (!iso) return "";
  const s = (Date.now() - Date.parse(iso)) / 1000;
  if (s < 60) return "just now";
  const m = s / 60;
  if (m < 60) return `${Math.round(m)} min ago`;
  const h = m / 60;
  if (h < 24) return `${Math.round(h)} h ago`;
  const d = h / 24;
  if (d < 30) return `${Math.round(d)} d ago`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function duration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m ? `${m}m ${String(s).padStart(2, "0")}s` : `${s}s`;
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const el = document.createElement("textarea");
      el.value = text;
      el.style.position = "fixed";
      el.style.opacity = "0";
      document.body.appendChild(el);
      el.select();
      const ok = document.execCommand("copy");
      el.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

const previewLink = (p: Prospect) => p.link.replace("via=out", "via=team");
const needsWork = (p: Prospect) =>
  p.status === "queued" || (p.status === "researching" && Date.now() - Date.parse(p.updatedAt) > STALE_MS);

const GRADE_STYLE: Record<Fit["grade"], string> = {
  A: "bg-[#0a7d4f] text-white",
  B: "bg-[#9a6b00] text-white",
  C: "bg-suply-black/15 text-suply-black/70",
};

const jsonHeaders = { "Content-Type": "application/json" };

// ── Small pieces ─────────────────────────────────────────────────────────────

function CopyButton({ text, label, className = "" }: { text: string; label: string; className?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        if (await copyText(text)) {
          setDone(true);
          window.setTimeout(() => setDone(false), 1600);
        }
      }}
      className={`inline-flex items-center gap-1.5 rounded-[8px] border border-suply-black/15 bg-white px-3 py-2 font-sans text-[12px] font-semibold text-suply-black transition-colors hover:bg-suply-black/5 ${className}`}
    >
      {done ? <Check className="h-3.5 w-3.5 text-[#0a7d4f]" /> : <Copy className="h-3.5 w-3.5" />}
      {done ? "Copied" : label}
    </button>
  );
}

function StatusChip({ p }: { p: Prospect }) {
  if (p.status === "ready")
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-suply-mint px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-suply-black">
        <Check className="h-3 w-3" /> Ready
      </span>
    );
  if (p.status === "failed")
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-red-700">
        <AlertTriangle className="h-3 w-3" /> Not found
      </span>
    );
  if (p.status === "researching")
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-suply-black px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-suply-mint">
        <Loader2 className="h-3 w-3 animate-spin" /> Researching
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-suply-black/[0.07] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-suply-black/60">
      Queued
    </span>
  );
}

function Logo({ p }: { p: Prospect }) {
  const [broken, setBroken] = useState(false);
  const letter = (p.companyName ?? p.domain).trim().charAt(0).toUpperCase();
  if (p.favicon && !broken)
    return (
      <img
        src={p.favicon}
        alt=""
        onError={() => setBroken(true)}
        className="h-10 w-10 shrink-0 rounded-[10px] border border-suply-black/10 bg-white object-contain p-1.5"
      />
    );
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-suply-black font-display text-[16px] font-extrabold text-suply-mint">
      {letter}
    </span>
  );
}

function Tracking({ p }: { p: Prospect }) {
  if (p.status !== "ready") return null;
  const read = p.activity && p.activity.seconds > 0;
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px]">
      {p.opens > 0 ? (
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#0a7d4f]">
          <Eye className="h-4 w-4" />
          Opened {p.opens === 1 ? "once" : `${p.opens} times`}
          <span className="font-normal text-suply-black/50">· last {ago(p.lastOpenedAt)}</span>
        </span>
      ) : (
        <span className="inline-flex items-center gap-1.5 text-suply-black/45">
          <Eye className="h-4 w-4" /> Not opened yet
        </span>
      )}
      {read && (
        <span className="text-suply-black/70" title="Every visit to their tailored page, from this link or otherwise">
          Time on their page: <strong>{duration(p.activity!.seconds)}</strong>
          {p.activity!.sessions > 1 ? ` over ${p.activity!.sessions} visits` : ""}
        </span>
      )}
    </div>
  );
}

function FactChips({ f }: { f: Facts }) {
  const chips = [
    f.role,
    f.products.length ? f.products.join(", ") : null,
    f.origin || f.destinations.length ? `${f.origin ?? "?"} → ${f.destinations.length ? f.destinations.join(", ") : "?"}` : null,
    f.carriers.length ? f.carriers.join(", ") : null,
    f.customers?.length ? `Sells to ${f.customers.join(", ")}` : null,
  ].filter((c): c is string => Boolean(c));
  return (
    <div className="flex flex-wrap gap-1.5">
      {chips.map((c) => (
        <span key={c} className="rounded-[6px] bg-suply-black/[0.05] px-2 py-1 text-[12px] font-medium text-suply-black/75">
          {c}
        </span>
      ))}
      {f.confidence === "low" && (
        <span className="rounded-[6px] bg-amber-50 px-2 py-1 text-[12px] font-semibold text-amber-800">Low confidence: check before sending</span>
      )}
    </div>
  );
}

// ── A company on the list ────────────────────────────────────────────────────

function ProspectCard({
  p,
  onRetry,
  onRemove,
  onLanguage,
}: {
  p: Prospect;
  onRetry: (p: Prospect) => void;
  onRemove: (p: Prospect) => void;
  onLanguage: (p: Prospect, lang: Lang) => void;
}) {
  const [open, setOpen] = useState(false);
  const [why, setWhy] = useState(false);
  const working = p.status === "queued" || p.status === "researching";
  const mailto = p.message
    ? `mailto:?subject=${encodeURIComponent(p.message.subject)}&body=${encodeURIComponent(p.message.body)}`
    : null;

  return (
    <motion.li
      layout="position"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-[16px] border border-suply-black/[0.07] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
      data-testid={`outbound-${p.domain}`}
    >
      <div className="flex items-start gap-4">
        <Logo p={p} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate font-sans text-[17px] font-bold text-suply-black">{p.companyName ?? p.domain}</h3>
            {p.fit && (
              <button
                type="button"
                onClick={() => setWhy((v) => !v)}
                className={`rounded-[6px] px-2 py-0.5 text-[11px] font-bold ${GRADE_STYLE[p.fit.grade]}`}
                title="Why this fit"
              >
                Fit {p.fit.grade} · {p.fit.score}
              </button>
            )}
            <StatusChip p={p} />
          </div>
          <p className="mt-0.5 text-[13px] text-suply-black/50">
            <a href={`https://${p.domain}`} target="_blank" rel="noreferrer" className="hover:underline">
              {p.domain}
            </a>
            {p.createdBy ? ` · added by ${p.createdBy.split("@")[0]}` : ""} · {ago(p.createdAt)}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {(p.status === "ready" || p.status === "failed") && (
            <button
              type="button"
              onClick={() => onRetry(p)}
              title="Research again"
              className="rounded-[8px] p-2 text-suply-black/45 transition-colors hover:bg-suply-black/5 hover:text-suply-black"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onRemove(p)}
            title="Remove from the list"
            className="rounded-[8px] p-2 text-suply-black/45 transition-colors hover:bg-red-50 hover:text-red-700"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {why && p.fit && (
        <div className="mt-4 rounded-[10px] bg-suply-off-white p-4 text-[13px] leading-[1.6]">
          <ul className="list-disc pl-5 text-suply-black/80">
            {p.fit.reasons.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          {p.fit.cautions.length > 0 && (
            <ul className="mt-2 list-disc pl-5 text-amber-800">
              {p.fit.cautions.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {working && (
        <div className="mt-4 flex items-center gap-3 rounded-[10px] bg-suply-off-white px-4 py-3 text-[13px] text-suply-black/60">
          {p.status === "researching" ? <Loader2 className="h-4 w-4 animate-spin" /> : <span className="h-2 w-2 rounded-full bg-suply-black/25" />}
          {p.status === "researching"
            ? "Reading their website and public trade records. Usually under a minute."
            : "Waiting its turn. Two companies are researched at a time."}
        </div>
      )}

      {p.status === "failed" && (
        <div className="mt-4 rounded-[10px] bg-red-50 px-4 py-3 text-[13px] text-red-800">
          {p.error ?? "We couldn't research this website."} Check the address, then research again.
        </div>
      )}

      {p.status === "ready" && (
        <div className="mt-4 space-y-4">
          {p.facts && <FactChips f={p.facts} />}

          <div className="flex flex-wrap items-center gap-2">
            <input
              readOnly
              value={p.link}
              onFocus={(e) => e.currentTarget.select()}
              className="min-w-[240px] flex-1 rounded-[8px] border border-suply-black/10 bg-suply-off-white px-3 py-2 font-mono text-[12px] text-suply-black/80 outline-none"
              aria-label={`Link for ${p.companyName ?? p.domain}`}
            />
            <CopyButton text={p.link} label="Copy link" />
            <a
              href={previewLink(p)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-[8px] border border-suply-black/15 bg-white px-3 py-2 font-sans text-[12px] font-semibold text-suply-black transition-colors hover:bg-suply-black/5"
              title="Opens their page without counting as an open"
            >
              <Eye className="h-3.5 w-3.5" /> Preview
            </a>
            <div className="inline-flex rounded-[8px] bg-suply-black/[0.06] p-0.5" role="group" aria-label="Language">
              {(["en", "es"] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => l !== p.language && onLanguage(p, l)}
                  aria-pressed={p.language === l}
                  className={`rounded-[6px] px-2.5 py-1.5 text-[11px] font-bold uppercase ${
                    p.language === l ? "bg-suply-black text-suply-white" : "text-suply-black/55 hover:text-suply-black"
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          {p.message && (
            <div className="rounded-[12px] border border-suply-black/[0.08]">
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
                aria-expanded={open}
              >
                <span className="min-w-0">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-suply-black/45">Email to send</span>
                  <span className="block truncate text-[14px] font-semibold text-suply-black">{p.message.subject}</span>
                </span>
                <ChevronDown className={`h-4 w-4 shrink-0 text-suply-black/50 transition-transform ${open ? "rotate-180" : ""}`} />
              </button>
              {open && (
                <div className="border-t border-suply-black/[0.08] px-4 pb-4 pt-3">
                  <pre className="whitespace-pre-wrap font-sans text-[14px] leading-[1.6] text-suply-black/85">{p.message.body}</pre>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <CopyButton text={p.message.body} label="Copy email" />
                    <CopyButton text={p.message.subject} label="Copy subject" />
                    {mailto && (
                      <a
                        href={mailto}
                        className="inline-flex items-center gap-1.5 rounded-[8px] bg-suply-black px-3 py-2 font-sans text-[12px] font-semibold text-suply-mint transition-colors hover:bg-suply-black/85"
                      >
                        <Mail className="h-3.5 w-3.5" /> Open in email
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          <Tracking p={p} />
        </div>
      )}
    </motion.li>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default function OutboundPage() {
  const { isLoaded: authLoaded, isSignedIn } = useAuth();
  const { signOut } = useClerk();
  const [, setLocation] = useLocation();
  const [accessState, setAccessState] = useState<"checking" | "allowed" | "denied" | "signedOut">("checking");
  const [member, setMember] = useState<{ email: string } | null>(null);

  const [prospects, setProspects] = useState<Prospect[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [text, setText] = useState("");
  const [language, setLanguage] = useState<Lang>("en");
  const [adding, setAdding] = useState(false);
  const [addNote, setAddNote] = useState<{ tone: "ok" | "warn"; text: string } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [workers, setWorkers] = useState(0);

  const workersRef = useRef(0);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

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

  const upsert = useCallback((p: Prospect) => {
    setProspects((list) => {
      const i = list.findIndex((x) => x.id === p.id);
      if (i === -1) return [p, ...list];
      const next = list.slice();
      next[i] = p;
      return next;
    });
  }, []);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/internal/outbound");
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setNotice(data?.error ?? "The list couldn't be loaded.");
        return null;
      }
      const data = (await res.json()) as { prospects: Prospect[] };
      if (!alive.current) return null;
      setProspects(data.prospects);
      setLoaded(true);
      return data.prospects;
    } catch {
      return null;
    }
  }, []);

  // ── Research: this page asks the server to research one company at a time, two in parallel. ──
  const work = useCallback(async () => {
    workersRef.current += 1;
    setWorkers(workersRef.current);
    let failures = 0;
    try {
      while (alive.current) {
        let res: Response;
        try {
          res = await fetch("/api/internal/outbound/work", { method: "POST", headers: jsonHeaders, body: "{}" });
        } catch {
          res = new Response(null, { status: 599 });
        }
        if (!res.ok) {
          failures += 1;
          if (failures >= 3) break;
          await sleep(4000);
          continue;
        }
        failures = 0;
        const data = (await res.json()) as { status: "idle" | "busy" | "done"; prospect?: Prospect };
        if (data.status === "idle") break;
        if (data.status === "busy") {
          await sleep(5000);
          continue;
        }
        if (data.prospect) upsert(data.prospect);
      }
    } finally {
      workersRef.current -= 1;
      if (alive.current) setWorkers(workersRef.current);
    }
  }, [upsert]);

  const startWork = useCallback(
    (list: Prospect[] | null) => {
      if (!list || !list.some(needsWork)) return;
      const want = Math.min(WORKERS, list.filter(needsWork).length);
      while (workersRef.current < want) void work();
    },
    [work],
  );

  useEffect(() => {
    if (accessState !== "allowed") return;
    void load().then(startWork);
  }, [accessState, load, startWork]);

  // Keep statuses, opens and reading time fresh: often while research runs, now and then otherwise.
  const busy = prospects.some((p) => p.status === "queued" || p.status === "researching");
  useEffect(() => {
    if (accessState !== "allowed") return;
    const t = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      void load().then(startWork);
    }, busy ? 4000 : 30000);
    return () => window.clearInterval(t);
  }, [accessState, busy, load, startWork]);

  // ── Actions ──
  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || adding) return;
    setAdding(true);
    setAddNote(null);
    try {
      const res = await fetch("/api/internal/outbound", {
        method: "POST",
        headers: jsonHeaders,
        body: JSON.stringify({ domains: text, language }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setAddNote({ tone: "warn", text: data?.error ?? "Those websites couldn't be added." });
        return;
      }
      const r = data as AddResult;
      const parts = [
        r.added.length ? `Added ${r.added.length} ${r.added.length === 1 ? "company" : "companies"}.` : "Nothing new to add.",
        r.existing.length ? `${r.existing.join(", ")} ${r.existing.length === 1 ? "is" : "are"} already on the list.` : "",
        r.invalid.length ? `Not a website: ${r.invalid.join(", ")}.` : "",
        r.tooMany ? `${r.tooMany} more left out: up to ${r.max} at a time.` : "",
      ].filter(Boolean);
      setAddNote({ tone: r.invalid.length || r.tooMany ? "warn" : "ok", text: parts.join(" ") });
      if (r.added.length) setText("");
      setFilter("all");
      startWork(await load());
    } catch {
      setAddNote({ tone: "warn", text: "Those websites couldn't be added. Check your connection." });
    } finally {
      setAdding(false);
    }
  };

  const retry = async (p: Prospect) => {
    const res = await fetch(`/api/internal/outbound/${p.id}/retry`, { method: "POST", headers: jsonHeaders, body: "{}" });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.prospect) {
      setNotice(data?.error ?? "That company couldn't be queued again.");
      return;
    }
    upsert(data.prospect);
    startWork([data.prospect]);
  };

  const remove = async (p: Prospect) => {
    if (!window.confirm(`Remove ${p.companyName ?? p.domain} from the list? Its link keeps working.`)) return;
    const res = await fetch(`/api/internal/outbound/${p.id}`, { method: "DELETE" });
    if (res.ok || res.status === 404) setProspects((list) => list.filter((x) => x.id !== p.id));
    else setNotice("That company couldn't be removed.");
  };

  const changeLanguage = async (p: Prospect, lang: Lang) => {
    upsert({ ...p, language: lang });
    const res = await fetch(`/api/internal/outbound/${p.id}`, {
      method: "PATCH",
      headers: jsonHeaders,
      body: JSON.stringify({ language: lang }),
    });
    const data = await res.json().catch(() => null);
    if (res.ok && data?.prospect) upsert(data.prospect);
    else {
      upsert(p);
      setNotice("The language couldn't be changed.");
    }
  };

  // ── Derived ──
  const counts = useMemo(
    () => ({
      all: prospects.length,
      ready: prospects.filter((p) => p.status === "ready").length,
      opened: prospects.filter((p) => p.opens > 0).length,
      working: prospects.filter((p) => p.status === "queued" || p.status === "researching").length,
      failed: prospects.filter((p) => p.status === "failed").length,
    }),
    [prospects],
  );

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return prospects.filter((p) => {
      if (filter === "ready" && p.status !== "ready") return false;
      if (filter === "opened" && p.opens === 0) return false;
      if (filter === "working" && p.status !== "queued" && p.status !== "researching") return false;
      if (filter === "failed" && p.status !== "failed") return false;
      if (!q) return true;
      return `${p.companyName ?? ""} ${p.domain} ${p.facts?.products.join(" ") ?? ""} ${p.facts?.destinations.join(" ") ?? ""}`
        .toLowerCase()
        .includes(q);
    });
  }, [prospects, filter, search]);

  // ── Access screens ──
  if (!authLoaded || accessState === "checking") {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-suply-black px-6 text-suply-white">
        <div className="w-full max-w-[440px]">
          <img src="/logo_white (1).png" alt="Suply" className="mb-10 h-[28px] w-auto" />
          <p className="mb-4 font-display text-[12px] uppercase tracking-[0.18em] text-suply-mint">Outbound</p>
          <p className="font-sans text-[16px] text-suply-white/60">Checking your team access…</p>
        </div>
      </div>
    );
  }

  if (accessState === "signedOut" || accessState === "denied") {
    return (
      <div className="fixed inset-0 flex flex-col bg-suply-black text-suply-white">
        <div className="px-6 py-6 lg:px-10">
          <a href="/">
            <img src="/logo_white (1).png" alt="Suply" className="h-[26px] w-auto" />
          </a>
        </div>
        <div className="flex flex-1 items-center justify-center px-6">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-[440px]">
            <span className="mb-5 block font-display text-[12px] uppercase tracking-[0.18em] text-suply-mint">Outbound</span>
            <h1 className="mb-4 font-display text-[36px] font-extrabold uppercase leading-[1.02]">
              {accessState === "denied" ? "Access Not Approved" : "Suply Team Workspace"}
            </h1>
            <p className="mb-8 font-sans text-[16px] leading-[1.6] text-suply-white/60">
              {accessState === "denied"
                ? "Your account has not been granted access to the team workspace. Ask an administrator to approve your verified work email."
                : "Sign in with your approved work email to make outbound links."}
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

  const FILTERS: Array<{ id: Filter; label: string }> = [
    { id: "all", label: "All" },
    { id: "ready", label: "Ready" },
    { id: "opened", label: "Opened" },
    { id: "working", label: "Researching" },
    { id: "failed", label: "Not found" },
  ];

  return (
    <div className="min-h-[100dvh] bg-suply-off-white text-suply-black">
      <header className="sticky top-0 z-20 flex min-h-16 flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-suply-black/10 bg-white px-6 py-3">
        <div className="flex items-center gap-4">
          <a href="/">
            <img src="/logo_white (1).png" alt="Suply" className="h-[20px] w-auto" style={{ filter: "invert(1)" }} />
          </a>
          <InternalWorkspaceTabs active="outbound" onNavigate={setLocation} />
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

      <main className="mx-auto grid max-w-[1240px] gap-6 px-5 py-8 lg:grid-cols-[380px_1fr] lg:px-8">
        {/* ── Add ── */}
        <aside className="lg:sticky lg:top-[96px] lg:self-start">
          <form onSubmit={add} className="rounded-[16px] bg-suply-black p-6 text-suply-white">
            <h1 className="font-display text-[26px] font-extrabold uppercase leading-[1.02]">Outbound links</h1>
            <p className="mt-3 text-[14px] leading-[1.6] text-suply-white/65">
              Paste the websites of companies you want to reach. Each one is researched now, so the link you send opens their page
              already tailored, with no wait. You'll get an email when they open it.
            </p>
            <label htmlFor="outbound-domains" className="mt-6 block text-[11px] font-bold uppercase tracking-wider text-suply-white/50">
              Websites
            </label>
            <textarea
              id="outbound-domains"
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={6}
              placeholder={"camposol.com\nwww.dole.com\nana@exportadora.cl"}
              className="mt-2 w-full resize-y rounded-[10px] border border-suply-white/15 bg-suply-white/[0.06] px-3.5 py-3 font-mono text-[13px] leading-[1.7] text-suply-white outline-none placeholder:text-suply-white/30 focus:border-suply-mint/60"
            />
            <p className="mt-2 text-[12px] leading-[1.5] text-suply-white/45">
              One per line, or paste a column from a spreadsheet. Email addresses work too. Up to 50 at a time.
            </p>
            <div className="mt-5 flex items-center justify-between gap-3">
              <div className="inline-flex rounded-[9px] bg-suply-white/10 p-1" role="group" aria-label="Language of the page and email">
                {(["en", "es"] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setLanguage(l)}
                    aria-pressed={language === l}
                    className={`rounded-[6px] px-3 py-1.5 text-[12px] font-bold ${
                      language === l ? "bg-suply-mint text-suply-black" : "text-suply-white/60 hover:text-suply-white"
                    }`}
                  >
                    {l === "en" ? "English" : "Español"}
                  </button>
                ))}
              </div>
              <button
                type="submit"
                disabled={adding || !text.trim()}
                className="inline-flex items-center gap-2 rounded-[10px] bg-suply-mint px-5 py-2.5 text-[14px] font-semibold text-suply-black transition-colors hover:bg-suply-mint/85 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {adding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                Research
              </button>
            </div>
            {addNote && (
              <p
                role="status"
                className={`mt-4 rounded-[10px] px-3.5 py-2.5 text-[13px] leading-[1.5] ${
                  addNote.tone === "ok" ? "bg-suply-mint/15 text-suply-mint" : "bg-amber-400/15 text-amber-200"
                }`}
              >
                {addNote.text}
              </p>
            )}
          </form>

          <div className="mt-4 rounded-[16px] border border-suply-black/[0.07] bg-white p-5 text-[13px] leading-[1.6] text-suply-black/65">
            <p className="font-semibold text-suply-black">How it works</p>
            <ol className="mt-2 list-decimal space-y-1 pl-5">
              <li>Research takes about a minute a company. Keep this page open until the list is ready.</li>
              <li>Copy the link, or the drafted email, and send it from your own inbox.</li>
              <li>When they open it, the team gets an email, and another with what they looked at when they leave.</li>
            </ol>
            <p className="mt-3 text-suply-black/50">Preview opens their page without counting as an open. Links opened while you're signed in here aren't counted either.</p>
          </div>
        </aside>

        {/* ── List ── */}
        <section aria-label="Companies" className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  aria-pressed={filter === f.id}
                  className={`rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-colors ${
                    filter === f.id ? "bg-suply-black text-suply-white" : "bg-white text-suply-black/60 hover:text-suply-black"
                  }`}
                >
                  {f.label}
                  <span className={`ml-1.5 ${filter === f.id ? "text-suply-mint" : "text-suply-black/35"}`}>{counts[f.id]}</span>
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

          {counts.working > 0 && (
            <div className="mb-4 flex items-center gap-3 rounded-[12px] bg-suply-black px-4 py-3 text-[13px] text-suply-white">
              <Loader2 className="h-4 w-4 animate-spin text-suply-mint" />
              <span>
                Researching {counts.working} {counts.working === 1 ? "company" : "companies"}
                {workers === 0 ? " in another tab" : ""}. Keep this page open.
              </span>
            </div>
          )}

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
              <Loader2 className="h-4 w-4 animate-spin" /> Loading the list…
            </div>
          ) : prospects.length === 0 ? (
            <div className="rounded-[16px] border border-dashed border-suply-black/15 bg-white/60 p-10 text-center">
              <p className="font-display text-[20px] font-extrabold uppercase">No companies yet</p>
              <p className="mx-auto mt-2 max-w-[420px] text-[14px] leading-[1.6] text-suply-black/55">
                Paste a few websites on the left. Each gets a link to a page about their own shipments and what they're losing on them.
              </p>
            </div>
          ) : shown.length === 0 ? (
            <p className="rounded-[16px] bg-white p-6 text-[14px] text-suply-black/55">Nothing matches.</p>
          ) : (
            <ul className="space-y-3">
              {shown.map((p) => (
                <ProspectCard key={p.id} p={p} onRetry={retry} onRemove={remove} onLanguage={changeLanguage} />
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
