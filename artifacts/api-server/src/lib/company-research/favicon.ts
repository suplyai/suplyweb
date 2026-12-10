import { safeFetch } from "../safe-fetch";
import type { PageExtract } from "./html-extract";

const MAX_ICON_BYTES = 120_000;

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

function iconScore(icon: PageExtract["icons"][number]): number {
  const size = Number(icon.sizes?.split(/[x\s]/i)[0] ?? 0);
  let score = 0;
  if (size >= 32 && size <= 192) score += 10 - Math.abs(size - 64) / 32;
  else if (size > 192) score += 4;
  else if (size > 0) score += 3;
  else score += 5;
  if (/\.svg($|\?)/i.test(icon.href)) score += 2;
  if (/apple-touch-icon/.test(icon.rel)) score += 1;
  return score;
}

/**
 * Fetch the company's icon through the SSRF-safe fetcher and return it as a
 * data URL (rendered only via <img>, so SVG scripts can't run). Null if none.
 */
export async function fetchFavicon(page: PageExtract | null, siteUrl: string, signal?: AbortSignal): Promise<string | null> {
  const candidates = [...(page?.icons ?? [])].sort((a, b) => iconScore(b) - iconScore(a)).map((i) => i.href);
  candidates.push(new URL("/favicon.ico", siteUrl).toString());
  const tried = new Set<string>();
  for (const href of candidates) {
    if (tried.has(href) || tried.size >= 3) continue;
    tried.add(href);
    try {
      const res = await safeFetch(href, {
        timeoutMs: 4000,
        maxBytes: MAX_ICON_BYTES,
        accept: "image/avif,image/webp,image/png,image/svg+xml,image/*;q=0.8,*/*;q=0.5",
        signal,
      });
      if (res.body.length >= MAX_ICON_BYTES || res.body.length < 16) continue;
      const mime = sniffImage(res.body);
      if (!mime) continue;
      return `data:${mime};base64,${res.body.toString("base64")}`;
    } catch {
      /* try the next candidate */
    }
  }
  return null;
}
