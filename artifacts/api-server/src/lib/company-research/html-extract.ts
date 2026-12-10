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

  return { url: pageUrl, lang, title, description, siteName, text: uniq.join("\n"), icons, links };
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
