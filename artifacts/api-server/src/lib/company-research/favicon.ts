import { safeFetch } from "../safe-fetch";
import type { PageExtract } from "./html-extract";

/** Raised when the picker improves, so stored profiles get their icon chosen again. */
export const ICON_VERSION = 3;

const MAX_ICON_BYTES = 120_000;
/** The mark is shown at up to about 40px on screens with two or three pixels per point: 96px and up stays sharp. */
const SHARP = 96;

type Icon = PageExtract["icons"][number];
interface Fetched {
  dataUrl: string;
  mime: string;
  width: number | null;
  height: number | null;
}

/** Identify the image type from its bytes; never trust the server's header. */
function sniffImage(buf: Buffer): string | null {
  if (buf.length < 4) return null;
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return "image/png";
  if (buf[0] === 0xff && buf[1] === 0xd8) return "image/jpeg";
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46) return "image/gif";
  if (buf[0] === 0x00 && buf[1] === 0x00 && (buf[2] === 0x01 || buf[2] === 0x02) && buf[3] === 0x00) return "image/x-icon";
  if (buf.length > 12 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  const head = buf.toString("utf8", 0, Math.min(buf.length, 512)).trimStart().toLowerCase();
  if (head.startsWith("<svg") || (head.startsWith("<?xml") && head.includes("<svg"))) return "image/svg+xml";
  return null;
}

/** The image's size from its own header; null when the file doesn't say (an SVG with no viewBox, say). */
export function imageSize(buf: Buffer, mime: string): { width: number; height: number } | null {
  try {
    switch (mime) {
      case "image/png":
        return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
      case "image/gif":
        return { width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) };
      case "image/x-icon": {
        // The largest image in the icon's directory; a 0 means 256.
        let best: { width: number; height: number } | null = null;
        for (let i = 0, n = buf.readUInt16LE(4); i < n && 8 + i * 16 <= buf.length; i++) {
          const width = buf[6 + i * 16] || 256;
          const height = buf[7 + i * 16] || 256;
          if (!best || width * height > best.width * best.height) best = { width, height };
        }
        return best;
      }
      case "image/webp": {
        const kind = buf.toString("ascii", 12, 16);
        if (kind === "VP8X") return { width: 1 + buf.readUIntLE(24, 3), height: 1 + buf.readUIntLE(27, 3) };
        if (kind === "VP8L") {
          const bits = buf.readUInt32LE(21);
          return { width: 1 + (bits & 0x3fff), height: 1 + ((bits >>> 14) & 0x3fff) };
        }
        if (kind === "VP8 ") return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
        return null;
      }
      case "image/jpeg": {
        // The first start-of-frame marker carries the size.
        let i = 2;
        while (i + 9 < buf.length) {
          if (buf[i] !== 0xff) {
            i++;
            continue;
          }
          const marker = buf[i + 1];
          if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
            return { width: buf.readUInt16BE(i + 7), height: buf.readUInt16BE(i + 5) };
          }
          i += 2 + buf.readUInt16BE(i + 2);
        }
        return null;
      }
      case "image/svg+xml": {
        const tag = buf.toString("utf8", 0, Math.min(buf.length, 4000)).match(/<svg\b[^>]*>/i)?.[0] ?? "";
        const box = tag.match(/viewBox\s*=\s*["']\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)/i);
        if (box) return { width: Number(box[1]), height: Number(box[2]) };
        const w = tag.match(/\swidth\s*=\s*["']?([\d.]+)/i);
        const h = tag.match(/\sheight\s*=\s*["']?([\d.]+)/i);
        return w && h ? { width: Number(w[1]), height: Number(h[1]) } : null;
      }
    }
  } catch {
    /* a header cut short */
  }
  return null;
}

/** What the page says about an icon's size, before fetching it. */
function declaredSize(icon: Icon): number {
  const sizes = (icon.sizes ?? "").toLowerCase();
  if (sizes.includes("any")) return 256;
  const n = Math.max(0, ...sizes.split(/\s+/).map((s) => Number(s.split(/[x×]/)[0]) || 0));
  if (n) return n;
  if (/apple-touch-icon/.test(icon.rel)) return 180;
  if (/\.svg($|\?)/i.test(icon.href)) return 256;
  return 0;
}

/** Bigger first (a 192px icon over its 32px copy); Safari's one-colour pinned-tab mask last. */
function rank(icon: Icon): number {
  const n = declaredSize(icon);
  return (n ? Math.min(n, 256) : 48) + (/apple-touch-icon/.test(icon.rel) ? 8 : 0) - (/mask-icon/.test(icon.rel) ? 500 : 0);
}

/**
 * How well an icon fills a small square: sharp and square wins, and a wide logo
 * squeezed into it loses (a 2:1 logo counts a quarter as much).
 */
function quality(f: Fetched): number {
  const vector = f.mime === "image/svg+xml";
  if (!f.width || !f.height) return vector ? 64 : 24;
  const side = Math.min(f.width, f.height);
  const ratio = Math.max(f.width, f.height) / side;
  return (vector ? 256 : Math.min(side, 256)) / (ratio * ratio);
}

async function fetchIcon(href: string, signal?: AbortSignal): Promise<Fetched | null> {
  try {
    const res = await safeFetch(href, {
      timeoutMs: 4000,
      maxBytes: MAX_ICON_BYTES,
      accept: "image/avif,image/webp,image/png,image/svg+xml,image/*;q=0.8,*/*;q=0.5",
      signal,
    });
    if (res.body.length >= MAX_ICON_BYTES || res.body.length < 16) return null;
    const mime = sniffImage(res.body);
    if (!mime) return null;
    const size = imageSize(res.body, mime);
    return { dataUrl: `data:${mime};base64,${res.body.toString("base64")}`, mime, width: size?.width ?? null, height: size?.height ?? null };
  } catch {
    return null;
  }
}

const best = (list: Array<Fetched | null>) =>
  list.reduce<Fetched | null>((a, b) => (b && (!a || quality(b) > quality(a)) ? b : a), null);

/** The same site on the other of its bare and www. hosts. */
function otherOrigin(siteUrl: string): string {
  const url = new URL(siteUrl);
  url.hostname = url.hostname.startsWith("www.") ? url.hostname.slice(4) : `www.${url.hostname}`;
  return url.origin;
}

/**
 * The company's icon, as a data URL (rendered only via <img>, so SVG scripts
 * can't run), or null. The page's own icons come first, with the usual
 * /favicon.ico and /apple-touch-icon.png, fetched together and measured, so the
 * sharpest square one wins rather than the first that loads. When the page
 * couldn't be read, both the bare and www. hosts are tried. When none is sharp,
 * or the site turns automated visitors away (a captcha page in place of the
 * site), Google's and DuckDuckGo's public favicon services are asked for the
 * domain's icon; only the domain is sent. Both answer an unknown domain with an
 * error and a generic globe, which is refused.
 */
export async function fetchFavicon(page: PageExtract | null, siteUrl: string, signal?: AbortSignal): Promise<string | null> {
  const icons = (page?.icons ?? []).filter((i) => !/dark/i.test(i.media ?? "")).sort((a, b) => rank(b) - rank(a));
  const origins = page ? [new URL(siteUrl).origin] : [new URL(siteUrl).origin, otherOrigin(siteUrl)];
  const hrefs = [
    ...new Set([...icons.slice(0, 4).map((i) => i.href), ...origins.flatMap((o) => [`${o}/favicon.ico`, `${o}/apple-touch-icon.png`])]),
  ];
  const domain = encodeURIComponent(new URL(siteUrl).hostname.replace(/^www\./, ""));
  const services = () =>
    Promise.all([
      fetchIcon(`https://www.google.com/s2/favicons?domain=${domain}&sz=128`, signal),
      fetchIcon(`https://icons.duckduckgo.com/ip3/${domain}.ico`, signal),
    ]);
  // A site that couldn't be read will most likely need the services: ask them at the same time.
  const early = page ? null : services();
  let found = best(await Promise.all(hrefs.map((h) => fetchIcon(h, signal))));
  if (!found || quality(found) < SHARP) found = best([found, ...(await (early ?? services()))]);
  return found?.dataUrl ?? null;
}
