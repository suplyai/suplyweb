/**
 * How a researched company mostly ships, for emails and outbound copy.
 * Keep in step with pickCommodity and pickMode in
 * artifacts/suply-website/src/personalisation/resolve.ts, and with the
 * defaultMode and mostlyFlown values in its commodities.ts.
 */
import type { CommodityId, CompanyProfile, Mode, Source } from "./schema";

const USUALLY_FLOWN = new Set<CommodityId>(["berries", "flowers", "fish", "pharma"]);
/** Public shipment records only cover sea freight; for these goods they don't show how most of it moves. */
const MOSTLY_FLOWN = new Set<CommodityId>(["flowers", "pharma"]);

export function usualMode(commodity: CommodityId): Mode {
  return USUALLY_FLOWN.has(commodity) ? "air" : "ocean";
}

/** The goods the page leads with: the company's own website first, "other" only if it's all there is. */
export function mainCommodity(p: CompanyProfile | null): CommodityId {
  const list = p?.commodities ?? [];
  const first =
    list.find((c) => c.value !== "other" && c.sources.some((s) => s.kind === "website")) ??
    list.find((c) => c.value !== "other") ??
    list[0];
  return first?.value ?? "other";
}

const host = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
};

/**
 * The company's own website counts most; the usual mode for the goods breaks
 * ties. A single third-party record of road counts for half: it takes two, or
 * the company's own site, to outweigh the usual mode.
 */
export function mainMode(p: CompanyProfile | null): Mode {
  const commodity = mainCommodity(p);
  const usual = usualMode(commodity);
  const own = p?.domain.replace(/^www\./, "") ?? "";
  const ownSite = (s: Source) => {
    if (s.kind === "website") return true;
    const h = host(s.url);
    return Boolean(own) && (h === own || h.endsWith(`.${own}`));
  };
  const weight = (mode: Mode, s: Source) =>
    ownSite(s) ? 2 : mode === "ocean" && MOSTLY_FLOWN.has(commodity) ? 0 : mode === "road" ? 0.5 : 1;
  let best = { mode: usual, score: 0.5 };
  for (const f of p?.modes ?? []) {
    const evidence = f.sources.reduce((t, s) => t + weight(f.value, s), 0);
    const score = evidence + (f.value === usual ? 0.5 : 0);
    if (evidence > 0 && (score > best.score || (score === best.score && f.value === usual))) best = { mode: f.value, score };
  }
  return best.mode;
}
