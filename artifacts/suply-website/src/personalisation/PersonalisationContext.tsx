import React from "react";
import { resolveView, type Overrides, type PersonalView } from "./resolve";
import type { CommodityId, CompanyProfile, Mode, ResearchEvent, ResearchStage } from "./types";

const STORAGE_KEY = "suply-personalisation-v1";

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
  view: PersonalView | null;
  /** The profile reached a usable state (or the visitor chose manually). */
  active: boolean;
  /** Lookup finished without telling us what the company ships. */
  needsChoice: boolean;
  start: (input: string) => void;
  setCommodity: (c: CommodityId) => void;
  setMode: (m: Mode) => void;
  setLane: (key: string) => void;
  applyManual: (o: { commodity: CommodityId; originCountry?: string; mode?: Mode }) => void;
  openManual: (open: boolean) => void;
  reset: () => void;
}

const PersonalisationContext = React.createContext<Ctx | null>(null);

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

async function streamResearch(input: string, signal: AbortSignal, onEvent: (e: ResearchEvent) => void): Promise<void> {
  const res = await fetch("/api/personalise", {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/x-ndjson" },
    body: JSON.stringify({ url: input }),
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

  // Restore after hydration so the prerendered page matches the server HTML.
  React.useEffect(() => {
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
        }
      }
    } catch {
      /* storage unavailable */
    }
    restored.current = true;
    return () => abortRef.current?.abort();
  }, []);

  // Persist the usable result and the visitor's choices.
  React.useEffect(() => {
    if (!restored.current) return;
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

  const start = React.useCallback((input: string) => {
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
      overrides: s.profile ? s.overrides : {},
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
              // A new company starts from its own defaults; refinements keep the visitor's picks.
              overrides: first && !sameCompany ? {} : s.overrides,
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

    streamResearch(input, controller.signal, onEvent)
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

  const setCommodity = React.useCallback((commodity: CommodityId) => {
    setState((s) => ({ ...s, overrides: { ...s.overrides, commodity, mode: undefined, laneKey: undefined }, status: s.status === "idle" || s.status === "failed" ? "ready" : s.status, manualOpen: false }));
  }, []);
  const setMode = React.useCallback((mode: Mode) => {
    setState((s) => ({ ...s, overrides: { ...s.overrides, mode, laneKey: undefined } }));
  }, []);
  const setLane = React.useCallback((laneKey: string) => {
    setState((s) => ({ ...s, overrides: { ...s.overrides, laneKey } }));
  }, []);
  const applyManual = React.useCallback((o: { commodity: CommodityId; originCountry?: string; mode?: Mode }) => {
    setState((s) => ({
      ...s,
      status: "ready",
      manualOpen: false,
      failure: null,
      overrides: { commodity: o.commodity, mode: o.mode, originCountry: o.originCountry || undefined },
    }));
  }, []);
  const openManual = React.useCallback((open: boolean) => setState((s) => ({ ...s, manualOpen: open })), []);
  const reset = React.useCallback(() => {
    abortRef.current?.abort();
    setState(INITIAL);
  }, []);

  const active = Boolean(state.profile || state.overrides.commodity);
  const view = React.useMemo(
    () => (active ? resolveView(state.profile, state.overrides) : null),
    [active, state.profile, state.overrides],
  );
  const needsChoice = Boolean(
    state.profile && state.profile.commodities.length === 0 && !state.overrides.commodity && state.status !== "running",
  );

  const value: Ctx = { state, view, active, needsChoice, start, setCommodity, setMode, setLane, applyManual, openManual, reset };
  return <PersonalisationContext.Provider value={value}>{children}</PersonalisationContext.Provider>;
}
