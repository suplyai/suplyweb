/** Open the Cal booking modal, carrying context (and the visitor's name and email, if known) into the booking. */
export function openCal(opts: { notes?: string | null; name?: string; email?: string } = {}) {
  const cal = (window as unknown as Record<string, unknown>)["Cal"] as
    | { ns: Record<string, (...a: unknown[]) => void> }
    | undefined;
  const config: Record<string, string> = {};
  if (opts.notes) config.notes = opts.notes;
  if (opts.name) config.name = opts.name;
  if (opts.email) config.email = opts.email;
  const open = cal?.ns?.["30min"];
  if (open) {
    open("modal", { calLink: "suply/30min", ...(Object.keys(config).length ? { config } : {}) });
    return;
  }
  // No embed on this page (or it was blocked): open the booking page instead.
  const q = new URLSearchParams(config).toString();
  window.open(`https://cal.com/suply/30min${q ? `?${q}` : ""}`, "_blank", "noopener,noreferrer");
}

/**
 * Run `cb` when a booking is made in the Cal modal, with its start time when Cal
 * gives one. Cal fires both the current and the older event for one booking;
 * callers only need the first.
 */
export function onBooking(cb: (start: string | null) => void): void {
  const cal = (window as unknown as Record<string, unknown>)["Cal"] as
    | { ns: Record<string, (...a: unknown[]) => void> }
    | undefined;
  const on = cal?.ns?.["30min"];
  if (!on) return;
  const startOf = (e: unknown): string | null => {
    const data = (e as { detail?: { data?: Record<string, unknown> } })?.detail?.data ?? {};
    const booking = (data.booking ?? {}) as Record<string, unknown>;
    const s = data.startTime ?? data.date ?? booking.startTime;
    return typeof s === "string" ? s : null;
  };
  on("on", { action: "bookingSuccessfulV2", callback: (e: unknown) => cb(startOf(e)) });
  on("on", { action: "bookingSuccessful", callback: (e: unknown) => cb(startOf(e)) });
}

export function openCalWithNotes(notes: string | null) {
  openCal({ notes });
}

/** Open the site's message widget with a prefilled message and context. */
export function openEngageWithContext(message: string, context: Record<string, string>) {
  window.dispatchEvent(new CustomEvent("suply-engage-open", { detail: { message, context } }));
}
