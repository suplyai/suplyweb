/**
 * Minimal, dependency-free HTML reading for company research.
 * Fetched pages are untrusted: we only pull out plain text and a few
 * attributes; nothing from the page is ever executed or rendered as HTML.
 */

const ENTITY_MAP: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "—",
  hellip: "…", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", copy: "©", reg: "®",
  aacute: "á", eacute: "é", iacute: "í", oacute: "ó", uacute: "ú", ntilde: "ñ", uuml: "ü",
  Aacute: "Á", Eacute: "É", Iacute: "Í", Oacute: "Ó", Uacute: "Ú", Ntilde: "Ñ", ccedil: "ç",
  atilde: "ã", otilde: "õ", acirc: "â", ecirc: "ê", ocirc: "ô", agrave: "à", egrave: "è",
};

export function decodeEntities(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] === "#") {
      const code = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(code) && code > 0 && code < 0x110000 ? String.fromCodePoint(code) : " ";
    }
    return ENTITY_MAP[e] ?? m;
  });
}

function attr(tag: string, name: string): string | null {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
  if (!m) return null;
  return decodeEntities(m[2] ?? m[3] ?? m[4] ?? "").trim();
}

export interface PageExtract {
  url: string;
  lang: string | null;
  title: string;
  description: string;
  siteName: string;
  text: string;
  /** `media`: some sites give a separate icon for dark browser tabs, often white. */
  icons: { href: string; sizes: string | null; rel: string; media: string | null }[];
  links: { href: string; text: string }[];
  /** The company as the page's structured data (schema.org JSON-LD) describes it. */
  org: OrgDetails | null;
}

export interface OrgDetails {
  name: string | null;
  legalName: string | null;
  /** As written: a country name or a two-letter code. */
  country: string | null;
  locality: string | null;
  description: string | null;
}

const ORG_TYPE = /^(organization|corporation|localbusiness|store|wholesalestore|foodestablishment|ngo|onlinebusiness|farm)$/i;

function str(v: unknown, max: number): string | null {
  if (typeof v === "string") {
    const t = decodeEntities(v).replace(/\s+/g, " ").trim();
    return t ? t.slice(0, max) : null;
  }
  if (Array.isArray(v)) return str(v[0], max);
  if (v && typeof v === "object" && "name" in v) return str((v as { name: unknown }).name, max);
  return null;
}

/**
 * The company's details from the page's JSON-LD: many sites built with a site
 * builder carry their name, legal name and address there even when the page
 * text says little. Parsed as data only; nothing in it is run.
 */
export function readOrg(html: string): OrgDetails | null {
  const nodes: Record<string, unknown>[] = [];
  const visit = (v: unknown, depth: number) => {
    if (depth > 4 || nodes.length > 60 || !v || typeof v !== "object") return;
    if (Array.isArray(v)) {
      for (const x of v.slice(0, 30)) visit(x, depth + 1);
      return;
    }
    const o = v as Record<string, unknown>;
    nodes.push(o);
    if (o["@graph"]) visit(o["@graph"], depth + 1);
    for (const k of ["publisher", "author", "provider", "brand", "seller", "isPartOf"]) if (o[k]) visit(o[k], depth + 1);
  };
  let blocks = 0;
  for (const m of html.matchAll(/<script\b[^>]*type\s*=\s*["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi)) {
    if (++blocks > 12) break;
    const raw = m[1].trim();
    if (!raw || raw.length > 200_000) continue;
    try {
      visit(JSON.parse(raw), 0);
    } catch {
      /* not valid JSON: skip */
    }
  }
  const isOrg = (o: Record<string, unknown>) => {
    const t = o["@type"];
    return (Array.isArray(t) ? t : [t]).some((x) => typeof x === "string" && ORG_TYPE.test(x));
  };
  const org = nodes.find((o) => isOrg(o) && (str(o.name, 100) || str(o.legalName, 120)));
  if (!org) return null;
  const address = (Array.isArray(org.address) ? org.address[0] : org.address) as Record<string, unknown> | string | undefined;
  const addr = address && typeof address === "object" ? address : null;
  const details: OrgDetails = {
    name: str(org.name, 100),
    legalName: str(org.legalName, 120),
    country: addr ? str(addr.addressCountry, 60) : null,
    locality: addr ? [str(addr.addressLocality, 60), str(addr.addressRegion, 60)].filter(Boolean).join(", ") || null : null,
    description: str(org.description, 300),
  };
  return details.name || details.legalName || details.country ? details : null;
}

/** The structured details as lines of page text, so they can be read and quoted like the rest of the page. */
export function orgLines(org: OrgDetails | null): string[] {
  if (!org) return [];
  const lines = [
    org.name ? `Organisation name: ${org.name}` : "",
    org.legalName ? `Legal name: ${org.legalName}` : "",
    org.locality || org.country ? `Address: ${[org.locality, org.country].filter(Boolean).join(", ")}` : "",
    org.description ? `About: ${org.description}` : "",
  ].filter(Boolean);
  return lines.length ? ["Company details from the page's structured data:", ...lines] : [];
}

export function extractPage(html: string, pageUrl: string): PageExtract {
  const base = new URL(pageUrl);
  const head = html.slice(0, 200_000);

  const lang = attr(head.match(/<html[^>]*>/i)?.[0] ?? "", "lang");
  const title = decodeEntities(head.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "").replace(/\s+/g, " ").trim();

  let description = "";
  let siteName = "";
  for (const tag of head.match(/<meta\b[^>]*>/gi) ?? []) {
    const key = (attr(tag, "name") ?? attr(tag, "property") ?? "").toLowerCase();
    const content = attr(tag, "content") ?? "";
    if (!description && (key === "description" || key === "og:description")) description = content;
    if (!siteName && key === "og:site_name") siteName = content;
  }

  const icons: PageExtract["icons"] = [];
  for (const tag of head.match(/<link\b[^>]*>/gi) ?? []) {
    const rel = (attr(tag, "rel") ?? "").toLowerCase();
    if (!/\bicon\b|apple-touch-icon/.test(rel)) continue;
    const href = attr(tag, "href");
    if (!href) continue;
    try {
      const abs = new URL(href, base);
      if (abs.protocol === "https:" || abs.protocol === "http:") {
        icons.push({ href: abs.toString(), sizes: attr(tag, "sizes"), rel, media: attr(tag, "media") });
      }
    } catch {
      /* ignore malformed */
    }
  }

  const links: PageExtract["links"] = [];
  const seen = new Set<string>();
  for (const m of html.matchAll(/<a\b([^>]*)>([\s\S]{0,400}?)<\/a>/gi)) {
    const href = attr(`<a ${m[1]}>`, "href");
    if (!href || href.startsWith("#") || /^(mailto|tel|javascript):/i.test(href)) continue;
    try {
      const abs = new URL(href, base);
      abs.hash = "";
      if (abs.protocol !== "https:" && abs.protocol !== "http:") continue;
      const key = abs.toString();
      if (seen.has(key)) continue;
      seen.add(key);
      const text = decodeEntities(m[2].replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim().slice(0, 80);
      links.push({ href: key, text });
    } catch {
      /* ignore */
    }
  }

  const org = readOrg(html);

  const body = html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(script|style|noscript|svg|template|iframe|canvas)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<(br|p|div|li|h[1-6]|tr|section|article|header|footer)\b[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, " ");
  const lines = decodeEntities(body)
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter((l) => l.length > 1);
  // Drop repeated lines (menus, duplicated mobile/desktop blocks).
  const uniq: string[] = [];
  const seenLines = new Set<string>();
  for (const l of lines) {
    const k = l.toLowerCase();
    if (seenLines.has(k)) continue;
    seenLines.add(k);
    uniq.push(l);
  }

  return { url: pageUrl, lang, title, description, siteName, text: [...orgLines(org), ...uniq].join("\n"), icons, links, org };
}

/**
 * A page read for us by a fetching service (Tavily extract) as Markdown: plain
 * text for the model, with the links kept for choosing more pages to read.
 */
export function pageFromMarkdown(markdown: string, pageUrl: string, favicon?: string | null): PageExtract {
  let base: URL;
  try {
    base = new URL(pageUrl);
  } catch {
    base = new URL("https://invalid.example/");
  }
  const links: PageExtract["links"] = [];
  const seen = new Set<string>();
  const md = markdown.slice(0, 400_000);
  for (const m of md.matchAll(/(?<!!)\[([^\]]{0,200})\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)) {
    try {
      const abs = new URL(m[2], base);
      abs.hash = "";
      if (abs.protocol !== "https:" && abs.protocol !== "http:") continue;
      const key = abs.toString();
      if (seen.has(key)) continue;
      seen.add(key);
      links.push({ href: key, text: m[1].replace(/[*_`#]/g, " ").replace(/\s+/g, " ").trim().slice(0, 80) });
    } catch {
      /* ignore */
    }
  }
  const text = md
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ") // images
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // links: keep the words
    .replace(/<[^>]+>/g, " ")
    .split("\n")
    .map((l) => l.replace(/^\s*(#{1,6}|[-*+>]|\d+\.)\s+/, "").replace(/[*_`|]+/g, " ").replace(/\s+/g, " ").trim())
    .filter((l) => l.length > 1 && !/^[-=:\s]+$/.test(l));
  const uniq: string[] = [];
  const seenLines = new Set<string>();
  for (const l of text) {
    const k = l.toLowerCase();
    if (seenLines.has(k)) continue;
    seenLines.add(k);
    uniq.push(l);
  }
  const heading = md.match(/^\s*#\s+(.+)$/m)?.[1]?.replace(/[*_`]/g, "").trim() ?? "";
  const icons: PageExtract["icons"] = [];
  if (favicon) {
    try {
      const abs = new URL(favicon, base);
      if (abs.protocol === "https:" || abs.protocol === "http:") icons.push({ href: abs.toString(), sizes: null, rel: "icon", media: null });
    } catch {
      /* ignore */
    }
  }
  return { url: pageUrl, lang: null, title: heading.slice(0, 200), description: "", siteName: "", text: decodeEntities(uniq.join("\n")), icons, links, org: null };
}

/** Text that a browser check, a bot wall or an empty app shell puts where the site should be. */
const SHELL_TEXT =
  /enable javascript|javascript (is )?(required|disabled)|you need to enable|checking (if the site connection is secure|your browser)|just a moment|attention required|access denied|request unsuccessful|incapsula|are you a robot|verify you are human|captcha/i;

/** Whether a fetched page gave us too little to read: an app built in the browser, or a bot check. */
export function thinPage(p: PageExtract): boolean {
  const words = p.text.split(/\s+/).filter(Boolean).length;
  return words < 80 || (words < 400 && SHELL_TEXT.test(p.text));
}

const USEFUL_PATH =
  /(product|producto|produto|fruit|fruta|export|about|nosotros|quienes|empresa|company|who-we-are|our-story|logistic|logistica|shipping|envio|market|mercado|destin|operation|operacion|produccion|production|farm|finca|quality|calidad|certif|service|servicio|contact|contacto|cold|reefer)/i;
const SKIP_PATH =
  /(wp-json|xmlrpc|feed|wp-admin|wp-login|cart|checkout|login|signin|account|privacy|cookie|terms|legal|blog\/page|tag\/|category\/|author\/|\.(pdf|jpg|jpeg|png|gif|webp|svg|zip|docx?|xlsx?)$)/i;

/** Pick same-site pages most likely to describe products, markets and logistics. */
export function pickSubpages(page: PageExtract, max = 4): string[] {
  const origin = new URL(page.url);
  const host = origin.hostname.replace(/^www\./, "");
  const scored: { href: string; score: number }[] = [];
  for (const l of page.links) {
    let u: URL;
    try {
      u = new URL(l.href);
    } catch {
      continue;
    }
    if (u.hostname.replace(/^www\./, "") !== host) continue;
    if (u.pathname === "/" || u.pathname === origin.pathname) continue;
    if (SKIP_PATH.test(u.pathname)) continue;
    const hay = `${u.pathname} ${l.text}`;
    let score = 0;
    if (USEFUL_PATH.test(hay)) score += 5;
    if (/(product|producto|export|fruit|fruta|logistic|destin|market|mercado)/i.test(hay)) score += 3;
    score -= u.pathname.split("/").filter(Boolean).length; // prefer shallow pages
    if (score > 0) scored.push({ href: u.toString(), score });
  }
  scored.sort((a, b) => b.score - a.score);
  const out: string[] = [];
  for (const s of scored) {
    if (!out.includes(s.href)) out.push(s.href);
    if (out.length >= max) break;
  }
  return out;
}
