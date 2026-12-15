/**
 * When a visitor changes what the lookup chose for their page (the goods, how
 * they ship), the lookup may have got it wrong. The change is kept against the
 * company and flagged in the team's emails, with a link to research it again.
 * A visitor exploring other goods looks the same, so it is a flag, not a fix:
 * the stored profile is never changed by a visitor.
 */
import type { CompanyProfile } from "./company-research/schema";
import { mainCommodity, mainMode } from "./company-research/mode";
import { recordCorrection, type CorrectionField } from "./company-store";
import { escapeHtml } from "./email-html";

export interface PageCorrection {
  field: CorrectionField;
  from: string;
  to: string;
}

/** Where the team researches a company again. */
export const LOOKUPS_PAGE = "https://suply.ai/admin/lookups";

const MODES = new Set(["ocean", "air", "road"]);

/** The visitor's choices that differ from the ones the lookup made for the page. */
export function correctionsFrom(
  profile: CompanyProfile | null,
  choice: { commodity?: unknown; mode?: unknown },
): PageCorrection[] {
  if (!profile) return [];
  const out: PageCorrection[] = [];
  const goods = typeof choice.commodity === "string" && /^[a-z_]{2,20}$/.test(choice.commodity) ? choice.commodity : null;
  const mode = typeof choice.mode === "string" && MODES.has(choice.mode) ? choice.mode : null;
  const lookupGoods = mainCommodity(profile);
  if (goods && goods !== lookupGoods) out.push({ field: "goods", from: lookupGoods, to: goods });
  const lookupMode = mainMode(profile);
  if (mode && mode !== lookupMode) out.push({ field: "mode", from: lookupMode, to: mode });
  return out;
}

/** The last goods and mode a visitor picked during a visit, from what the page reported. */
export function lastChoices(events: Array<{ e: string; v?: unknown }>): { commodity?: unknown; mode?: unknown } {
  const last = (name: string) => [...events].reverse().find((e) => e.e === name)?.v;
  return { commodity: last("commodity"), mode: last("mode") };
}

// The same visitor making the same change counts once a day.
const DAY_MS = 24 * 60 * 60 * 1000;
const seen = new Map<string, number>();

/** Keep the corrections against the company. Fire and forget. */
export function keepCorrections(visitor: string, domain: string, list: PageCorrection[]): void {
  const now = Date.now();
  if (seen.size > 5000) for (const [k, t] of seen) if (t <= now) seen.delete(k);
  for (const c of list) {
    const key = `${visitor}|${domain}|${c.field}|${c.to}`;
    if ((seen.get(key) ?? 0) > now) continue;
    seen.set(key, now + DAY_MS);
    void recordCorrection(domain, c.field, c.from, c.to).catch(() => undefined);
  }
}

const words = (v: string) => v.replace(/_/g, " ");
const FIELD: Record<CorrectionField, string> = { goods: "the goods", mode: "how they ship" };
const modeWord = (m: string) => (m === "ocean" ? "sea" : m);

/** A box for the team's emails: what was changed, and the link to research the company again. */
export function correctionsHtml(domain: string, list: PageCorrection[], lane?: "suggested" | "own" | null): string {
  const lines = list.map(
    (c) =>
      `<li>Changed ${FIELD[c.field]} from <strong>${escapeHtml(c.field === "mode" ? modeWord(c.from) : words(c.from))}</strong> to <strong>${escapeHtml(
        c.field === "mode" ? modeWord(c.to) : words(c.to),
      )}</strong></li>`,
  );
  if (lane === "own") lines.push("<li>Typed a lane of their own instead of the ones the lookup suggested</li>");
  if (!lines.length) return "";
  return `<div style="border:1px solid #e0c97a;background:#fdf8e8;border-radius:8px;padding:12px 16px;margin:0 0 16px">
<p style="margin:0 0 6px;font-weight:bold">The lookup may have got this wrong</p>
<ul style="margin:0 0 8px;padding-left:20px;line-height:1.6">${lines.join("")}</ul>
<p style="margin:0;font-size:13px;color:#555">They may only have been exploring. If the page was wrong for them, <a href="${LOOKUPS_PAGE}?domain=${encodeURIComponent(domain)}">research ${escapeHtml(domain)} again</a>.</p>
</div>`;
}
