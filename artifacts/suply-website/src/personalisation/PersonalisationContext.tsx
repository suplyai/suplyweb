import React from "react";
import { resolveView, type Overrides, type PersonalView } from "./resolve";
import { muteActivity, startActivity, track } from "./activity";
import { useLang } from "../i18n/LangContext";
import type { CommodityId, CompanyProfile, Mode, ResearchEvent, ResearchStage } from "./types";
import { CONTEXT_KEYS, type AssumptionKey } from "../savings/model";
import { fetchVisitorLocation, type VisitorLocation } from "./countryHint";
import { countryForIso, nearestPlace, placeByKey, type Place } from "./geo";
import { growsIn, mainSupplier } from "./supply";

const STORAGE_KEY = "suply-personalisation-v1";

/** The visitor's tailored view from an earlier visit, for pages outside the home page. */
/**
 * Whether research found goods Suply is built for: anything perishable or sensitive to temperature or
 * humidity. A software firm (no goods) or a furniture maker isn't, until the visitor chooses a cargo.
 */
export function suitsSuply(profile: CompanyProfile | null): boolean {
  return Boolean(profile?.commodities.some((c) => c.sensitive !== false));
}

export function readSavedView(): { view: PersonalView; profile: CompanyProfile | null } | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw) as { profile?: CompanyProfile | null; overrides?: Overrides };
    if (!(saved && (saved.profile?.version === 1 || saved.overrides?.commodity))) return null;
    const profile = saved.profile?.version === 1 ? saved.profile : null;
    if (profile && !saved.overrides?.commodity && !suitsSuply(profile)) return null;
    return { view: resolveView(profile, saved.overrides ?? {}), profile };
  } catch {
    return null;
  }
}

export type StepKey = "reading_site" | "reading_pages" | "identifying" | "applied" | "trade";
export type StepState = "active" | "done" | "warn";

export interface Step {
  key: StepKey;
  state: StepState;
  /** Variant for the label (e.g. trade research outcome). */
  note?: "none" | "unavailable" | "unreachable" | "cached";
}

export type FailureCode = "invalid_url" | "not_configured" | "site_unreachable" | "research_failed" | "network";

interface State {
  status: "idle" | "running" | "ready" | "failed";
  input: string;
  domain: string | null;
  profile: CompanyProfile | null;
  overrides: Overrides;
  steps: Step[];
  failure: { code: FailureCode; message?: string } | null;
  refining: boolean;
  startedAt: number | null;
  manualOpen: boolean;
}

const INITIAL: State = {
  status: "idle",
  input: "",
  domain: null,
  profile: null,
  overrides: {},
  steps: [],
  failure: null,
  refining: false,
  startedAt: null,
  manualOpen: false,
};

interface Ctx {
  state: State;
  /** What the page is tailored to: null until the company ships goods Suply is built for, or the visitor chooses one. */
  view: PersonalView | null;
  /** What the hero's summary line describes: the company as soon as it's found, even before the page is tailored. */
  heroView: PersonalView | null;
  /** The profile reached a usable state (or the visitor chose manually). */
  active: boolean;
  /** Lookup finished without finding goods Suply is built for: the visitor is asked to choose. */
  needsChoice: boolean;
  start: (input: string, opts?: StartOptions) => void;
  /** A returning visitor's first page this visit, with their company remembered. */
  returning: boolean;
  setShipments: (n: number) => void;
  /** One savings assumption changed in the brief, or null to go back to ours. */
  setAssumption: (key: AssumptionKey, value: number | null) => void;
  resetAssumptions: () => void;
  setCommodity: (c: CommodityId) => void;
  setMode: (m: Mode) => void;
  setLane: (key: string) => void;
  /** A lane the visitor typed for the pilot, or null to go back to the suggestions. */
  setLaneText: (text: string | null) => void;
  applyManual: (o: { commodity: CommodityId; originCountry?: string; mode?: Mode }) => void;
  /**
   * A visitor without a website chooses what they ship: the page tailors to it,
   * leaving from the seaport and airport nearest them.
   */
  chooseCargo: (c: CommodityId) => void;
  /** The port or airport a visitor without a website ships from, by place key. */
  setFrom: (placeKey: string) => void;
  /** The port or airport their cargo arrives at, by place key. */
  setTo: (placeKey: string) => void;
  openManual: (open: boolean) => void;
  reset: () => void;
}

const PersonalisationContext = React.createContext<Ctx | null>(null);

type Ends = Pick<Overrides, "originCountry" | "fromPort" | "fromAirport" | "toPort" | "toAirport" | "receiving">;

/**
 * Both ends of the lane for a visitor who chose a product without a website.
 * Where they are grows it: it leaves from their nearest port and airport.
 * Anywhere else they are taken to be receiving it: it arrives at their nearest
 * port and airport, from the country their market usually buys it from.
 */
function placeCargo(commodity: CommodityId, loc: VisitorLocation): Ends {
  const known = countryForIso(loc.iso);
  const nearPort = nearestPlace(known, "port", loc.near);
  const nearAirport = nearestPlace(known, "airport", loc.near);
  // A country we have no ports for counts as the one its nearest port is in (Ireland as the UK).
  const here = known ?? nearPort?.country ?? nearAirport?.country ?? null;
  if (here && growsIn(commodity, here)) {
    return { originCountry: here, fromPort: nearPort?.key, fromAirport: nearAirport?.key, receiving: false };
  }
  const supplier = mainSupplier(commodity, here);
  return {
    originCountry: supplier,
    fromPort: nearestPlace(supplier, "port", null)?.key,
    fromAirport: nearestPlace(supplier, "airport", null)?.key,
    toPort: here ? nearPort?.key : undefined,
    toAirport: here ? nearAirport?.key : undefined,
    receiving: here ? true : undefined,
  };
}

/** The other kind of place at the same end: the airport nearest a chosen port, or the port nearest a chosen airport. */
const partner = (place: Place) => nearestPlace(place.country, place.kind === "airport" ? "port" : "airport", place);

export function usePersonalisation(): Ctx {
  const ctx = React.useContext(PersonalisationContext);
  if (!ctx) throw new Error("usePersonalisation outside PersonalisationProvider");
  return ctx;
}

/** Bare domain or full URL with a dot-separated hostname. */
export function looksLikeWebsite(input: string): boolean {
  const s = input.trim();
  if (!s || /\s/.test(s)) return false;
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(s) ? s : `https://${s}`);
    return (u.protocol === "https:" || u.protocol === "http:") && /^[^.]+(\.[^.]+)+$/.test(u.hostname) && /[a-z]/i.test(u.hostname.split(".").pop() ?? "");
  } catch {
    return false;
  }
}

function domainOf(input: string): string {
  try {
    const s = input.trim();
    return new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(s) ? s : `https://${s}`).hostname.replace(/^www\./, "");
  } catch {
    return input.trim();
  }
}

function setStep(steps: Step[], key: StepKey, state: StepState, note?: Step["note"]): Step[] {
  const next = steps.map((s) => (s.key !== key && s.state === "active" && key !== "trade" && s.key !== "trade" ? { ...s, state: "done" as const } : s));
  const i = next.findIndex((s) => s.key === key);
  const step: Step = { key, state, ...(note ? { note } : {}) };
  if (i >= 0) next[i] = step;
  else next.push(step);
  return next;
}

export interface StartOptions {
  /** Re-tailoring a returning visitor's remembered company, with their earlier choices. */
  restore?: boolean;
  overrides?: Overrides;
}

/**
 * The company is also remembered in a first-party cookie the server sets for
 * 400 days: Safari clears storage written by scripts after seven days, and
 * the visitor should find the page tailored whenever they come back.
 */
const COOKIE = "suply_company";
const SESSION_KEY = "suply-visit-v1";

interface Remembered {
  d: string | null;
  o: Overrides;
}

function readRemembered(): Remembered | null {
  try {
    const raw = document.cookie
      .split("; ")
      .find((c) => c.startsWith(`${COOKIE}=`))
      ?.slice(COOKIE.length + 1);
    if (!raw) return null;
    const bytes = Uint8Array.from(atob(raw.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
    const r = JSON.parse(new TextDecoder().decode(bytes)) as Partial<Remembered>;
    return { d: typeof r.d === "string" ? r.d : null, o: r.o && typeof r.o === "object" ? r.o : {} };
  } catch {
    return null;
  }
}

const sameRemembered = (a: Remembered | null, b: Remembered) =>
  Boolean(a) && a!.d === b.d && JSON.stringify(a!.o) === JSON.stringify(b.o);

/** How a link to a company's page was opened: shared by a colleague, from the brief we emailed, from the team's outbound email, from a partner's email, or a team preview. */
type Via = "share" | "email" | "out" | "partner" | "team";

function remember(body: { domain?: string | null; overrides?: Overrides; visit?: boolean; via?: Exclude<Via, "team">; p?: string }): void {
  void fetch("/api/personalise/remember", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    keepalive: true,
  }).catch(() => undefined);
}

/** The first page of a new visit (browser session) on this site. */
function newVisit(): boolean {
  try {
    if (window.sessionStorage.getItem(SESSION_KEY)) return false;
    window.sessionStorage.setItem(SESSION_KEY, "1");
    return true;
  } catch {
    return false;
  }
}

const cleanOverrides = (o: Overrides): Overrides =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== "")) as Overrides;

/** The remembered-company cookie carries the visitor's choices, not their savings assumptions. */
const rememberedOverrides = ({ assumptions: _a, ...rest }: Overrides): Overrides => cleanOverrides(rest);

/** A new commodity or mode brings its own typical cargo value, freight and charges. */
function withoutContextAssumptions(o: Overrides): Overrides["assumptions"] {
  if (!o.assumptions) return undefined;
  const kept = Object.fromEntries(Object.entries(o.assumptions).filter(([k]) => !CONTEXT_KEYS.includes(k as AssumptionKey)));
  return Object.keys(kept).length ? kept : undefined;
}

/**
 * ?for=company.com: a page a colleague shared, the link in a brief we emailed
 * (&via=email), a link the team sent from the outbound page (&via=out), one a
 * partner made in the partner portal (&via=partner&p=ref), or a team member
 * previewing it (&via=team). Read once, then dropped from the address.
 */
function takeSharedDomain(): { domain: string; via: Via; partner?: string } | null {
  try {
    const url = new URL(window.location.href);
    const raw = url.searchParams.get("for");
    if (!raw) return null;
    const v = url.searchParams.get("via");
    const ref = url.searchParams.get("p");
    const partnerRef = v === "partner" && ref && /^[a-f0-9]{10}$/.test(ref) ? ref : undefined;
    const via: Via = v === "email" || v === "out" || v === "team" ? v : partnerRef ? "partner" : "share";
    url.searchParams.delete("for");
    url.searchParams.delete("via");
    url.searchParams.delete("p");
    window.history.replaceState(window.history.state, "", url.pathname + (url.search ? url.search : "") + url.hash);
    return looksLikeWebsite(raw) ? { domain: domainOf(raw), via, partner: partnerRef } : null;
  } catch {
    return null;
  }
}

/** A link to #pilot or #brief: those sections appear once the page is tailored, so wait for them. */
function scrollToHashWhenReady(): void {
  const id = window.location.hash.slice(1);
  if (!/^[a-z-]{2,30}$/.test(id)) return;
  const started = Date.now();
  const timer = window.setInterval(() => {
    const el = document.getElementById(id);
    if (el) {
      window.clearInterval(timer);
      window.setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "start" }), 400);
    } else if (Date.now() - started > 15000) window.clearInterval(timer);
  }, 250);
}

/** A company's icon, found since this browser stored its profile without one; null while there's still none. */
async function fetchCompanyIcon(domain: string): Promise<string | null> {
  try {
    const res = await fetch("/api/personalise/icon", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ domain }),
    });
    if (!res.ok) return null;
    const body = (await res.json()) as { favicon?: unknown };
    return typeof body.favicon === "string" && body.favicon.startsWith("data:image/") ? body.favicon : null;
  } catch {
    return null;
  }
}

async function streamResearch(input: string, signal: AbortSignal, onEvent: (e: ResearchEvent) => void, restore = false): Promise<void> {
  const res = await fetch("/api/personalise", {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/x-ndjson" },
    body: JSON.stringify(restore ? { url: input, restore: true } : { url: input }),
    signal,
  });
  if (!res.ok || !res.body) {
    let body: unknown = null;
    try {
      body = await res.json();
    } catch {
      /* not JSON */
    }
    const b = body as { type?: string; code?: string; message?: string } | null;
    onEvent({
      type: "error",
      code: b?.code === "invalid_url" ? "invalid_url" : "research_failed",
      message: b?.message ?? "",
      at: 0,
    });
    return;
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = "";
  const flush = (line: string) => {
    const t = line.trim();
    if (!t) return;
    try {
      onEvent(JSON.parse(t) as ResearchEvent);
    } catch {
      /* ignore malformed line */
    }
  };
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    let i: number;
    while ((i = buf.indexOf("\n")) >= 0) {
      flush(buf.slice(0, i));
      buf = buf.slice(i + 1);
    }
  }
  flush(buf);
}

export function PersonalisationProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState<State>(INITIAL);
  const abortRef = React.useRef<AbortController | null>(null);
  const restored = React.useRef(false);

  const startRef = React.useRef<(input: string, opts?: StartOptions) => void>(() => undefined);
  // Set with the restored state, so effects below never act on the empty first render.
  const [hydrated, setHydrated] = React.useState(false);
  const [returning, setReturning] = React.useState(false);

  // What the visitor does on their tailored page, summarised for Suply when they leave.
  const domainRef = React.useRef<string | null>(null);
  domainRef.current = state.profile?.domain ?? null;
  const { lang } = useLang();
  const langRef = React.useRef(lang);
  langRef.current = lang;
  React.useEffect(() => startActivity(() => domainRef.current, () => langRef.current), []);
  // A team member previewing a prospect's page: nothing is reported or remembered.
  const previewRef = React.useRef(false);

  // Restore after hydration so the prerendered page matches the server HTML:
  // from this browser's storage, or else from the remembered-company cookie.
  React.useEffect(() => {
    const visit = newVisit();
    let company: Remembered | null = null;
    let stored: CompanyProfile | null = null;
    let looking = false;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as Pick<State, "input" | "profile" | "overrides">;
        if (saved && (saved.profile?.version === 1 || saved.overrides?.commodity)) {
          setState((s) => ({
            ...s,
            status: "ready",
            input: saved.input ?? "",
            domain: saved.profile?.domain ?? null,
            profile: saved.profile ?? null,
            overrides: saved.overrides ?? {},
          }));
          company = { d: saved.profile?.domain ?? null, o: rememberedOverrides(saved.overrides ?? {}) };
          stored = saved.profile ?? null;
        }
      }
    } catch {
      /* storage unavailable */
    }
    const shared = takeSharedDomain();
    if (shared) scrollToHashWhenReady();
    if (shared?.via === "team") {
      previewRef.current = true;
      muteActivity();
      looking = true;
      startRef.current(shared.domain, { restore: true, overrides: {} });
      company = { d: shared.domain, o: {} };
    } else if (shared && shared.domain !== company?.d) {
      // A colleague's link, or the brief opened on another device: show that
      // company, whatever this browser remembered.
      looking = true;
      startRef.current(shared.domain, { restore: true, overrides: {} });
      company = { d: shared.domain, o: {} };
      remember({ domain: shared.domain, overrides: {}, visit: true, via: shared.via, p: shared.partner });
    } else {
      if (!company) {
        const cookie = readRemembered();
        if (cookie?.d) {
          startRef.current(cookie.d, { restore: true, overrides: cookie.o });
          company = cookie;
        } else if (cookie?.o.commodity) {
          setState((s) => ({ ...s, status: "ready", overrides: cookie.o }));
          company = cookie;
        }
      }
      // A new visit with a remembered company: refresh the cookie and tell Suply they came back.
      if (visit && company?.d) {
        setReturning(true);
        // The outbound or partner link opened again on a browser that already has this company.
        const again = shared && (shared.via === "out" || shared.via === "partner") && shared.domain === company.d ? shared : null;
        remember({ domain: company.d, overrides: company.o, visit: true, via: again ? (again.via as "out" | "partner") : undefined, p: again?.partner });
      }
    }
    // Stored before its icon was found: ask whether it has been since.
    const bare = !looking && stored?.domain && !stored.favicon ? stored.domain : null;
    if (bare) {
      void fetchCompanyIcon(bare).then((favicon) => {
        if (favicon) setState((s) => (s.profile?.domain === bare && !s.profile.favicon ? { ...s, profile: { ...s.profile, favicon } } : s));
      });
    }
    restored.current = true;
    setHydrated(true);
    return () => abortRef.current?.abort();
  }, []);

  // Persist the usable result and the visitor's choices.
  React.useEffect(() => {
    if (!restored.current || previewRef.current) return;
    try {
      if (state.profile || state.overrides.commodity) {
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ input: state.input, profile: state.profile, overrides: state.overrides }),
        );
      } else if (state.status === "idle") {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      /* storage unavailable */
    }
  }, [state.profile, state.overrides, state.input, state.status]);

  // Keep the remembered-company cookie in step: a new company or new choices
  // update it (Reset clears it). Waits while a lookup runs.
  React.useEffect(() => {
    if (!hydrated || state.status === "running" || previewRef.current) return;
    const want: Remembered = { d: state.profile?.domain ?? null, o: rememberedOverrides(state.overrides) };
    if (!want.d && !want.o.commodity) return;
    if (sameRemembered(readRemembered(), want)) return;
    const t = window.setTimeout(() => remember({ domain: want.d, overrides: want.o }), 600);
    return () => window.clearTimeout(t);
  }, [hydrated, state.profile, state.overrides, state.status]);

  const start = React.useCallback((input: string, opts: StartOptions = {}) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const domain = domainOf(input);
    setState((s) => ({
      ...INITIAL,
      status: "running",
      input,
      domain,
      // Keep the current page tailored until the new profile arrives.
      profile: s.profile,
      overrides: opts.overrides ?? (s.profile ? s.overrides : {}),
      steps: [{ key: "reading_site", state: "active" }],
      startedAt: Date.now(),
    }));
    let gotProfile = false;

    const onEvent = (e: ResearchEvent) => {
      if (controller.signal.aborted) return;
      setState((s) => {
        switch (e.type) {
          case "stage": {
            const stage: ResearchStage = e.stage;
            if (stage === "reading_site") return { ...s, steps: setStep(s.steps, "reading_site", "active") };
            if (stage === "site_unreachable") return { ...s, steps: setStep(s.steps, "reading_site", "warn", "unreachable") };
            if (stage === "reading_pages") return { ...s, steps: setStep(s.steps, "reading_pages", "active") };
            if (stage === "identifying") return { ...s, steps: setStep(s.steps, "identifying", "active") };
            if (stage === "trade_research") return { ...s, refining: gotProfile, steps: setStep(s.steps, "trade", "active") };
            if (stage === "trade_research_done") {
              const none = Number(e.detail?.facts ?? 1) === 0;
              return { ...s, refining: false, steps: setStep(s.steps, "trade", none ? "warn" : "done", none ? "none" : undefined) };
            }
            if (stage === "trade_research_skipped") {
              return { ...s, refining: false, steps: setStep(s.steps, "trade", "warn", "unavailable") };
            }
            return s;
          }
          case "profile": {
            const first = !gotProfile;
            gotProfile = true;
            let steps = s.steps;
            if (first) {
              steps = steps.map((st) => (st.state === "active" && st.key !== "trade" ? { ...st, state: "done" as const } : st));
              steps = setStep(steps, "applied", "done", e.cached ? "cached" : undefined);
            }
            const sameCompany = s.profile?.domain === e.profile.domain;
            return {
              ...s,
              status: "ready",
              profile: e.profile,
              // A new company starts from its own defaults; refinements and a
              // returning visitor's remembered company keep the visitor's picks.
              overrides: first && !sameCompany && !opts.overrides ? {} : s.overrides,
              steps,
              refining: e.profile.phase !== "enriched" && s.steps.some((st) => st.key === "trade" && st.state === "active"),
              failure: null,
            };
          }
          case "error":
            if (gotProfile) return s;
            return {
              ...s,
              status: "failed",
              failure: { code: e.code, message: e.message },
              steps: s.steps.map((st) => (st.state === "active" ? { ...st, state: "warn" as const } : st)),
              manualOpen: true,
            };
          case "done":
            return {
              ...s,
              refining: false,
              steps: s.steps.map((st) => (st.state === "active" ? { ...st, state: "done" as const } : st)),
              status: gotProfile ? "ready" : s.status === "running" ? "failed" : s.status,
              failure: gotProfile || s.failure ? s.failure : { code: "research_failed" },
              manualOpen: gotProfile ? s.manualOpen : true,
            };
        }
        return s;
      });
    };

    streamResearch(input, controller.signal, onEvent, opts.restore)
      .then(() => {
        if (controller.signal.aborted) return;
        // Stream ended without a "done" event (connection cut).
        setState((s) => (s.status === "running" ? { ...s, status: gotProfile ? "ready" : "failed", refining: false, failure: gotProfile ? null : { code: "network" }, manualOpen: !gotProfile } : s));
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setState((s) => ({
          ...s,
          status: gotProfile ? "ready" : "failed",
          refining: false,
          failure: gotProfile ? null : { code: "network" },
          steps: s.steps.map((st) => (st.state === "active" ? { ...st, state: "warn" as const } : st)),
          manualOpen: !gotProfile,
        }));
      });
  }, []);

  startRef.current = start;

  const setCommodity = React.useCallback((commodity: CommodityId) => {
    track("commodity", commodity);
    setState((s) => ({ ...s, overrides: { ...s.overrides, commodity, mode: undefined, laneKey: undefined, assumptions: withoutContextAssumptions(s.overrides) }, status: s.status === "idle" || s.status === "failed" ? "ready" : s.status, manualOpen: false }));
  }, []);
  const setMode = React.useCallback((mode: Mode) => {
    track("mode", mode);
    setState((s) => ({ ...s, overrides: { ...s.overrides, mode, laneKey: undefined, assumptions: withoutContextAssumptions(s.overrides) } }));
  }, []);
  const setShipments = React.useCallback((n: number) => {
    const shipments = Math.max(1, Math.min(1_000_000, Math.round(n)));
    track("shipments", shipments);
    setState((s) => (s.overrides.shipments === shipments ? s : { ...s, overrides: { ...s.overrides, shipments } }));
  }, []);
  const setAssumption = React.useCallback((key: AssumptionKey, value: number | null) => {
    track("assumption", key);
    setState((s) => {
      const next = { ...(s.overrides.assumptions ?? {}) };
      if (value === null || !Number.isFinite(value)) delete next[key];
      else next[key] = Math.max(0, value);
      return { ...s, overrides: { ...s.overrides, assumptions: Object.keys(next).length ? next : undefined } };
    });
  }, []);
  const resetAssumptions = React.useCallback(() => {
    setState((s) => (s.overrides.assumptions ? { ...s, overrides: { ...s.overrides, assumptions: undefined } } : s));
  }, []);
  const setLane = React.useCallback((laneKey: string) => {
    track("lane", "suggested");
    setState((s) => ({ ...s, overrides: { ...s.overrides, laneKey, laneText: undefined } }));
  }, []);
  const setLaneText = React.useCallback((text: string | null) => {
    const laneText = text?.replace(/\s+/g, " ").trim().slice(0, 120) || undefined;
    if (laneText) track("lane", "own");
    setState((s) => ({ ...s, overrides: { ...s.overrides, laneText } }));
  }, []);
  const applyManual = React.useCallback((o: { commodity: CommodityId; originCountry?: string; mode?: Mode }) => {
    setState((s) => ({
      ...s,
      status: "ready",
      manualOpen: false,
      failure: null,
      overrides: {
        commodity: o.commodity,
        mode: o.mode,
        originCountry: o.originCountry || undefined,
        shipments: s.overrides.shipments,
        assumptions: o.commodity === s.overrides.commodity && o.mode === s.overrides.mode ? s.overrides.assumptions : withoutContextAssumptions(s.overrides),
      },
    }));
  }, []);
  const chooseCargo = React.useCallback((commodity: CommodityId) => {
    track("commodity", commodity);
    void fetchVisitorLocation().then((loc) => {
      const placed = placeCargo(commodity, loc);
      setState((s) => {
        // Ends the visitor set by hand stay when they change the product.
        const keep = s.overrides.endsPicked && s.overrides.commodity;
        const ends: Ends & { endsPicked?: boolean } = keep
          ? {
              originCountry: s.overrides.originCountry,
              fromPort: s.overrides.fromPort,
              fromAirport: s.overrides.fromAirport,
              toPort: s.overrides.toPort,
              toAirport: s.overrides.toAirport,
              receiving: s.overrides.receiving,
              endsPicked: true,
            }
          : placed;
        return {
          ...s,
          status: "ready",
          manualOpen: false,
          failure: null,
          overrides: {
            commodity,
            ...ends,
            shipments: s.overrides.shipments,
            assumptions: s.overrides.commodity === commodity ? s.overrides.assumptions : withoutContextAssumptions(s.overrides),
          },
        };
      });
    });
  }, []);
  const setFrom = React.useCallback((placeKey: string) => {
    const place = placeByKey(placeKey);
    if (!place) return;
    track("lane", "from");
    const other = partner(place);
    setState((s) => ({
      ...s,
      overrides: {
        ...s.overrides,
        originCountry: place.country,
        fromPort: place.kind === "port" ? place.key : other?.key,
        fromAirport: place.kind === "airport" ? place.key : other?.key,
        endsPicked: true,
        laneKey: undefined,
      },
    }));
  }, []);
  const setTo = React.useCallback((placeKey: string) => {
    const place = placeByKey(placeKey);
    if (!place) return;
    track("lane", "to");
    const other = partner(place);
    setState((s) => ({
      ...s,
      overrides: {
        ...s.overrides,
        toPort: place.kind === "port" ? place.key : other?.key,
        toAirport: place.kind === "airport" ? place.key : other?.key,
        endsPicked: true,
        laneKey: undefined,
      },
    }));
  }, []);
  const openManual = React.useCallback((open: boolean) => setState((s) => ({ ...s, manualOpen: open })), []);
  const reset = React.useCallback(() => {
    abortRef.current?.abort();
    setState(INITIAL);
    setReturning(false);
    // Forget the company for future visits too.
    if (readRemembered()) remember({});
  }, []);

  const active = Boolean(state.profile || state.overrides.commodity);
  const heroView = React.useMemo(
    () => (active ? resolveView(state.profile, state.overrides) : null),
    [active, state.profile, state.overrides],
  );
  // Nothing perishable or temperature-sensitive found: the page stays as it is (not tailored to
  // "other perishables" under their name) until the visitor picks what they ship.
  const unsuited = Boolean(state.profile && !state.overrides.commodity && !suitsSuply(state.profile));
  const view = unsuited ? null : heroView;
  const needsChoice = unsuited && state.status !== "running";

  const value: Ctx = {
    state,
    view,
    heroView,
    active,
    needsChoice,
    start,
    returning,
    setShipments,
    setAssumption,
    resetAssumptions,
    setCommodity,
    setMode,
    setLane,
    setLaneText,
    applyManual,
    chooseCargo,
    setFrom,
    setTo,
    openManual,
    reset,
  };
  return <PersonalisationContext.Provider value={value}>{children}</PersonalisationContext.Provider>;
}
