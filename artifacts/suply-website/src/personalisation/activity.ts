/**
 * What a visitor does on their tailored page: which sections they reach, what
 * they change and which next steps they take. One summary is sent when they
 * leave the page (and again if they come back to the tab and do more), so
 * Suply can follow up even when no form was filled in. Company-level only:
 * nothing here identifies the person.
 */

export type ActivityEvent =
  | "shipments"
  | "lever"
  | "assumption"
  | "commodity"
  | "mode"
  | "lane"
  | "brief_email"
  | "pilot_request"
  | "share_copy"
  | "share_email"
  | "share_native"
  | "assessment"
  | "call"
  | "lang_es"
  | "example_cta"
  | "example"
  | "call_booked";

interface Entry {
  e: ActivityEvent;
  v?: string | number;
  /** Seconds since the page opened. */
  t: number;
}

const MAX_EVENTS = 60;
const SESSION_KEY = "suply-activity-session-v1";
const MUTE_KEY = "suply-activity-muted-v1";
let muted = false;

/** A team member previewing a prospect's page: report nothing from this tab. */
export function muteActivity(): void {
  muted = true;
  try {
    window.sessionStorage.setItem(MUTE_KEY, "1");
  } catch {
    /* storage unavailable */
  }
}

function isMuted(): boolean {
  if (muted) return true;
  try {
    return window.sessionStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
}

const st = {
  started: Date.now(),
  events: [] as Entry[],
  sections: [] as string[],
  seconds: 0,
  maxScroll: 0,
  dirty: false,
};

export function track(e: ActivityEvent, v?: string | number): void {
  if (typeof window === "undefined") return;
  const last = st.events[st.events.length - 1];
  const t = Math.round((Date.now() - st.started) / 1000);
  // A run of the same change (typing a number) keeps only the latest value.
  if (last && last.e === e && (e === "shipments" || e === "commodity" || e === "mode" || e === "lane" || (e === "assumption" && last.v === v)) && t - last.t < 20) {
    last.v = v;
    last.t = t;
  } else if (st.events.length < MAX_EVENTS) {
    st.events.push(v === undefined ? { e, t } : { e, v, t });
  }
  st.dirty = true;
}

function sessionId(): string {
  try {
    let id = window.sessionStorage.getItem(SESSION_KEY);
    if (!id) {
      id = Math.random().toString(36).slice(2, 12);
      window.sessionStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    return "nosession";
  }
}

/** This visit so far, sent with a brief or pilot request so the follow-up knows what they looked at. */
export function activitySnapshot() {
  if (typeof window === "undefined") return null;
  return { session: sessionId(), seconds: st.seconds, scroll: st.maxScroll, sections: [...st.sections], events: [...st.events] };
}

/** Starts watching the page; returns a cleanup. `getDomain` names the tailored company, if any. */
export function startActivity(getDomain: () => string | null, getLang: () => string): () => void {
  const seen = new WeakSet<Element>();
  const io = new IntersectionObserver(
    (entries) => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        const name = (en.target as HTMLElement).dataset.track;
        if (name && !st.sections.includes(name)) {
          st.sections.push(name);
          st.dirty = true;
        }
      }
    },
    { threshold: 0.35 },
  );
  // Tailored sections appear after the lookup, so look for new ones as they mount.
  const scan = () => {
    document.querySelectorAll<HTMLElement>("[data-track]").forEach((el) => {
      if (!seen.has(el)) {
        seen.add(el);
        io.observe(el);
      }
    });
  };
  scan();
  const scanTimer = window.setInterval(scan, 2000);
  const tick = window.setInterval(() => {
    if (document.visibilityState === "visible") st.seconds += 1;
  }, 1000);
  const onScroll = () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const pct = h > 0 ? Math.round((window.scrollY / h) * 100) : 0;
    if (pct > st.maxScroll) st.maxScroll = pct;
  };
  window.addEventListener("scroll", onScroll, { passive: true });

  const flush = () => {
    const domain = getDomain();
    if (!domain || !st.dirty || st.seconds < 8 || isMuted()) return;
    st.dirty = false;
    const body = JSON.stringify({
      domain,
      session: sessionId(),
      lang: getLang(),
      seconds: st.seconds,
      scroll: st.maxScroll,
      sections: st.sections,
      events: st.events,
    });
    try {
      const ok = navigator.sendBeacon?.("/api/personalise/activity", new Blob([body], { type: "application/json" }));
      if (!ok) void fetch("/api/personalise/activity", { method: "POST", headers: { "content-type": "application/json" }, body, keepalive: true });
    } catch {
      /* best effort */
    }
  };
  const onHide = () => {
    if (document.visibilityState === "hidden") flush();
  };
  // Time on the page and scroll depth count as activity worth reporting too.
  const markTime = window.setInterval(() => {
    if (st.seconds > 0 && st.seconds % 30 === 0) st.dirty = true;
  }, 1000);
  document.addEventListener("visibilitychange", onHide);
  window.addEventListener("pagehide", flush);

  return () => {
    window.clearInterval(scanTimer);
    window.clearInterval(tick);
    window.clearInterval(markTime);
    io.disconnect();
    window.removeEventListener("scroll", onScroll);
    document.removeEventListener("visibilitychange", onHide);
    window.removeEventListener("pagehide", flush);
  };
}
