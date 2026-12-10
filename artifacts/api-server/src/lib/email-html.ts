/** Helpers for building notification emails from visitor input safely. */

/** Context keys the site may send with an enquiry, and their labels. */
export const CONTEXT_LABELS: Record<string, string> = {
  company: "Company",
  website: "Website",
  commodity: "Commodity",
  mode: "Mode",
  lane: "Lane",
  origin: "Ships from",
};

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);
}

export function cleanContext(raw: unknown): Record<string, string> | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!(k in CONTEXT_LABELS) || typeof v !== "string") continue;
    const value = v.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, 200);
    if (value) out[k] = value;
  }
  return Object.keys(out).length ? out : undefined;
}
