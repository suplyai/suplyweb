/**
 * Sales notes for Barry's emails: how well a company fits a Suply pilot, a
 * suggested first line built only from what the research found, and where to
 * find the right people. All templated; nothing here is sent to the visitor.
 */
import type { CommodityId, CompanyProfile } from "./company-research/schema";
import { escapeHtml } from "./email-html";
import { mainMode } from "./company-research/mode";
import type { Mode } from "./company-research/schema";

export const COMMODITY_WORD: Record<CommodityId, string> = {
  bananas: "bananas",
  pineapples: "pineapples",
  avocados: "avocados",
  mangoes: "mangoes",
  citrus: "citrus",
  grapes: "grapes",
  berries: "berries",
  cherries: "cherries",
  apples_pears: "apples and pears",
  vegetables: "vegetables",
  flowers: "flowers",
  shrimp: "shrimp",
  fish: "fish",
  meat: "meat",
  dairy: "dairy",
  pharma: "pharmaceuticals",
  other: "other cargo",
};

const ROLE_POINTS: Record<string, [number, string]> = {
  grower_exporter: [25, "Grows and exports: owns the cargo and the claim"],
  exporter: [25, "Exporter: owns the cargo and the claim"],
  importer_distributor: [16, "Importer: receives the cargo and the losses"],
  retailer: [10, "Retailer"],
  manufacturer: [10, "Manufacturer"],
  freight_forwarder: [8, "Freight forwarder"],
  logistics_provider: [8, "Logistics provider"],
  other: [4, "Role unclear"],
};

export interface Fit {
  score: number;
  grade: "A" | "B" | "C";
  reasons: string[];
  cautions: string[];
}

/** "MAERSK LINE" → "Maersk Line"; "Ocean Network Express Pte Ltd" → "Ocean Network Express". */
/** Shipping lines and airlines by the names people use for them; trade records often give a line by its SCAC code (MAEU for Maersk). */
const CANONICAL: Array<[RegExp, string]> = [
  [/mediterranean shipping|^msc\b|^mscu$/i, "MSC"],
  [/cma[\s-]*cgm|^cmdu$/i, "CMA CGM"],
  [/maersk|^(maeu|maei|mcpu|msku)$/i, "Maersk"],
  [/hapag|^hlcu$/i, "Hapag-Lloyd"],
  [/ocean network express|^one\b|^oney$/i, "ONE"],
  [/cosco|^cosu$/i, "COSCO"],
  [/evergreen|^eglv$/i, "Evergreen"],
  [/yang\s*ming|^ymlu$/i, "Yang Ming"],
  [/^zim\b|zim integrated|^zimu$/i, "ZIM"],
  [/^hmm\b|hyundai merchant|^hdmu$/i, "HMM"],
  [/oocl|orient overseas|^oolu$/i, "OOCL"],
  [/hamburg s(ü|u)d|^sudu$/i, "Hamburg Süd"],
  [/seaboard|^smlu$/i, "Seaboard Marine"],
  [/wan\s*hai|^whlc$/i, "Wan Hai"],
  [/pacific international lines|^pil\b|^pciu$/i, "PIL"],
];

const SUFFIX = /[,\s]+(pte|pvt|private|ltd|limited|inc|llc|co|corp|gmbh|s\.?a\.?|a\/s|b\.?v\.?|n\.?v\.?)\.?$/i;
export function carrierName(s: string): string {
  const t = s.trim();
  const known = CANONICAL.find(([re]) => re.test(t));
  if (known) return known[1];
  let name = t === t.toUpperCase() ? t.toLowerCase().replace(/(^|[\s\-/(])([a-z])/g, (_, a, b) => a + b.toUpperCase()) : t;
  while (SUFFIX.test(name)) name = name.replace(SUFFIX, "");
  return name.trim();
}

const uniq = (xs: string[]) => xs.filter((x, i) => xs.findIndex((y) => y.toLowerCase() === x.toLowerCase()) === i);

/** Placeholders research once stored as carriers ("not enough evidence"); kept out of every list. */
const NOT_A_CARRIER = /^(n\/?a|none|unknown|various|other)$|not enough|insufficient|not (found|available|specified|stated|disclosed|known)|no (data|evidence|information|record)/i;

/** Shipping lines for a sea shipper, cargo airlines for an air shipper. */
export function carriersOf(p: CompanyProfile | null, mode: Mode = mainMode(p)): string[] {
  const facts = mode === "ocean" ? p?.shippingLines ?? [] : mode === "air" ? p?.airlines ?? [] : [];
  return uniq(facts.map((f) => carrierName(f.value)).filter((n) => n && !NOT_A_CARRIER.test(n)));
}

const hasTradeRecords = (p: CompanyProfile) =>
  [p.lanes, p.shippingLines, p.destinations].some((fs) => (fs as Array<{ sources: { kind: string }[] }>).some((f) => f.sources.some((s) => s.kind === "trade")));

export function fitScore(p: CompanyProfile | null, extra: { emailMatches?: boolean } = {}): Fit {
  const reasons: string[] = [];
  const cautions: string[] = [];
  if (!p) return { score: 0, grade: "C", reasons, cautions: ["Nothing found about this company yet"] };
  let score = 0;

  const [rolePts, roleWhy] = ROLE_POINTS[p.role?.value ?? "other"] ?? ROLE_POINTS.other;
  score += rolePts;
  reasons.push(roleWhy);
  if (p.role?.value === "freight_forwarder" || p.role?.value === "logistics_provider")
    cautions.push("Moves other people's cargo: more likely a partner than a pilot customer");

  const goods = p.commodities.map((c) => c.value);
  const perishable = goods.filter((g) => g !== "other");
  if (perishable.length) {
    score += perishable.includes("pharma") && perishable.length === 1 ? 20 : 25;
    reasons.push(`Temperature-sensitive cargo: ${perishable.map((g) => COMMODITY_WORD[g]).join(", ")}`);
  } else {
    score += 3;
    const plain = p.commodities.filter((c) => c.sensitive === false).map((c) => c.names?.en ?? c.detail?.toLowerCase()).filter(Boolean);
    cautions.push(
      plain.length
        ? `Ships ${plain.join(", ")}, which isn't temperature-sensitive. The page asked them to choose what they ship`
        : goods.length
          ? "No perishable products found. Check what they ship before talking cold chain"
          : "No goods found on their website: they may not ship anything. The page asked them to choose what they ship",
    );
  }

  const modes = p.modes.map((m) => m.value);
  score += modes.includes("ocean") ? 10 : modes.includes("air") ? 8 : modes.includes("road") ? 5 : 2;

  reasons.push(`Mostly ships by ${mainMode(p) === "ocean" ? "sea" : mainMode(p)}`);

  if (hasTradeRecords(p)) {
    score += 8;
    reasons.push("Shipments confirmed in public trade records");
  }
  if (p.usesTemperatureLoggers?.value) {
    score += 7;
    reasons.push("Already pays for temperature loggers: a budget line Suply replaces");
  }
  if (p.certifications.length) {
    score += 5;
    reasons.push(`Certified (${p.certifications.slice(0, 3).map((c) => c.value).join(", ")}): quality is audited`);
  }
  if (extra.emailMatches) {
    score += 5;
    reasons.push("Work email at the company's own domain");
  }
  if (p.confidence === "low") cautions.push("Research confidence is low: check the facts before reaching out");

  score = Math.min(100, score);
  return { score, grade: score >= 70 ? "A" : score >= 45 ? "B" : "C", reasons, cautions };
}

/** "United States" → "the United States", for running text. */
const WITH_THE = /^(United States|United Kingdom|Netherlands|United Arab Emirates|Philippines|Dominican Republic|Czech Republic|Bahamas)$/i;
const country = (c: string) => (WITH_THE.test(c) ? `the ${c}` : c);

function joinAnd(xs: string[]): string {
  return xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`;
}

/** A first line for Barry's email or call, from the facts only. */
export function opener(p: CompanyProfile | null, ctx: { firstName?: string | null } = {}): string {
  if (!p) return "";
  const name = p.name.value;
  const goods = p.commodities.filter((c) => c.value !== "other").map((c) => COMMODITY_WORD[c.value]).slice(0, 2);
  const from = p.originPorts.map((f) => f.value.name).slice(0, 2);
  const fromCountry = p.originCountries[0]?.value ?? null;
  const to = uniq(
    [...p.destinations]
      .sort((a, b) => (a.value.strength === b.value.strength ? 0 : a.value.strength === "primary" ? -1 : 1))
      .map((d) => d.value.country)
      .filter((c): c is string => Boolean(c) && c !== fromCountry),
  ).slice(0, 2);
  const carriers = carriersOf(p).slice(0, 2);
  const ocean = mainMode(p) === "ocean";
  const unit = ocean ? "container" : "shipment";

  const what = goods.length ? joinAnd(goods) : "cargo";
  const where = [
    from.length ? `from ${joinAnd(from)}` : fromCountry ? `from ${country(fromCountry)}` : "",
    to.length ? `to ${joinAnd(to.map(country))}` : "",
  ]
    .filter(Boolean)
    .join(" ");
  const facts = [
    `I saw ${name} ships ${what}${where ? ` ${where}` : ""}`,
    carriers.length ? `, with ${joinAnd(carriers)}` : "",
    ".",
  ].join("");
  const exporter = p.role?.value === "exporter" || p.role?.value === "grower_exporter";
  const old = p.usesTemperatureLoggers?.value
    ? `You already pay for a logger in every ${unit}: it tells you after arrival that something may have got warm, and then it's binned.`
    : `Most ${exporter ? "exporters" : "shippers"}${where ? " on those lanes" : ""} put a thermograph in every ${unit}, read a graph after arrival and bin it.`;
  const turn = "We use that same moment to show where a problem happened and on whose watch, and turn it into a claim pack for the carrier or insurer in minutes instead of days.";
  const ask = `Worth 20 minutes to plan a pilot on your next few ${unit}s?`;
  return `${ctx.firstName ? `Hi ${ctx.firstName}, ` : ""}${facts} ${old} ${turn} ${ask}`;
}

/** LinkedIn searches for the people Barry would want to reach. */
export function peopleLinks(companyName: string): Array<{ label: string; url: string }> {
  const q = (s: string) => `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(s)}`;
  return [
    { label: "Company page", url: `https://www.linkedin.com/search/results/companies/?keywords=${encodeURIComponent(companyName)}` },
    { label: "Logistics / export", url: q(`${companyName} logistics export`) },
    { label: "Quality", url: q(`${companyName} quality`) },
    { label: "Commercial", url: q(`${companyName} commercial sales`) },
    { label: "Leadership", url: q(`${companyName} general manager CEO`) },
  ];
}

const GRADE_COLOUR: Record<Fit["grade"], string> = { A: "#0a7d4f", B: "#9a6b00", C: "#8a8a8a" };

/** The sales block that heads Barry's emails. */
export function salesBlock(p: CompanyProfile | null, fit: Fit, ctx: { firstName?: string | null } = {}): string {
  if (!p) return "";
  const line = opener(p, ctx);
  const li = peopleLinks(p.name.value)
    .map((l) => `<a href="${escapeHtml(l.url)}" style="color:#0a0a0a">${escapeHtml(l.label)}</a>`)
    .join(" · ");
  return `<div style="border:1px solid #e6e6e6;border-radius:10px;padding:16px 18px;margin:0 0 20px">
<p style="margin:0 0 10px;font-size:15px"><span style="display:inline-block;background:${GRADE_COLOUR[fit.grade]};color:#fff;border-radius:6px;padding:2px 8px;font-weight:700;margin-right:8px">Fit ${fit.grade} · ${fit.score}</span>${escapeHtml(p.name.value)}</p>
${fit.reasons.length ? `<ul style="margin:0 0 8px;padding-left:18px;font-size:13px;line-height:1.6;color:#333">${fit.reasons.map((r) => `<li>${escapeHtml(r)}</li>`).join("")}</ul>` : ""}
${fit.cautions.length ? `<ul style="margin:0 0 8px;padding-left:18px;font-size:13px;line-height:1.6;color:#9a3b00">${fit.cautions.map((r) => `<li>${escapeHtml(r)}</li>`).join("")}</ul>` : ""}
${line ? `<p style="margin:12px 0 4px;font-size:12px;color:#888;text-transform:uppercase;letter-spacing:0.06em">Suggested opener</p><p style="margin:0 0 12px;background:#f6f6f4;border-radius:8px;padding:10px 12px;font-size:14px;line-height:1.55">${escapeHtml(line)}</p>` : ""}
<p style="margin:0;font-size:13px;color:#555">Find people on LinkedIn: ${li}</p>
</div>`;
}
