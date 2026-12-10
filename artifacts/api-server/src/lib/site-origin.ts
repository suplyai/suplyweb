import type { Request } from "express";

/** The site address for links we hand out: where the request came from, if it is one of ours. */
export function siteFor(req: Request): string {
  const raw = String(req.headers.origin ?? req.headers.referer ?? "");
  try {
    const u = new URL(raw);
    const ours = /(^|\.)suply\.(co|ai)$/.test(u.hostname) || /\.replit\.(app|dev)$/.test(u.hostname) || u.hostname === "localhost";
    if (ours && (u.protocol === "https:" || u.hostname === "localhost")) return u.origin;
  } catch {
    /* fall through */
  }
  return "https://suply.co";
}
