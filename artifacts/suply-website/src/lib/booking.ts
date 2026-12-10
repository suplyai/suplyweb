/** Open the Cal booking modal, carrying context into the booking notes. */
export function openCalWithNotes(notes: string | null) {
  const cal = (window as unknown as Record<string, unknown>)["Cal"] as
    | { ns: Record<string, (...a: unknown[]) => void> }
    | undefined;
  const open = cal?.ns?.["30min"];
  if (open) {
    open("modal", { calLink: "suply/30min", ...(notes ? { config: { notes } } : {}) });
    return;
  }
  // No embed on this page (or it was blocked): open the booking page instead.
  const url = `https://cal.com/suply/30min${notes ? `?notes=${encodeURIComponent(notes)}` : ""}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

/** Open the site's message widget with a prefilled message and context. */
export function openEngageWithContext(message: string, context: Record<string, string>) {
  window.dispatchEvent(new CustomEvent("suply-engage-open", { detail: { message, context } }));
}
