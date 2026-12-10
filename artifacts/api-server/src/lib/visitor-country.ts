/**
 * The visitor's approximate location from their IP address, looked up on this
 * server in the DB-IP Lite city database (CC BY 4.0, https://db-ip.com). The
 * address never leaves the server and is not stored. The country picks
 * examples on the page; the town, region and country go in our own emails.
 */
import { createRequire } from "node:module";
import path from "node:path";
import maxmind, { type Reader, type Response as MmdbResponse } from "maxmind";
import type { Request } from "express";

// DB-IP records carry a flat shape, not MaxMind's nested one.
type DbipRecord = { country_code?: string; state1?: string; city?: string; latitude?: number; longitude?: number };
type Readers = { v4: Reader<MmdbResponse>; v6: Reader<MmdbResponse> };

let readers: Promise<Readers | null> | null = null;

function open(): Promise<Readers | null> {
  readers ??= (async () => {
    try {
      const require = createRequire(import.meta.url);
      const dir = path.dirname(require.resolve("@ip-location-db/dbip-city-mmdb/package.json"));
      const [v4, v6] = await Promise.all([
        maxmind.open<MmdbResponse>(path.join(dir, "dbip-city-ipv4.mmdb")),
        maxmind.open<MmdbResponse>(path.join(dir, "dbip-city-ipv6.mmdb")),
      ]);
      return { v4, v6 };
    } catch (err) {
      // Without the database the page simply keeps its general examples.
      console.warn(`Location lookup unavailable: ${err instanceof Error ? err.message : String(err)}`);
      return null;
    }
  })();
  return readers;
}

/** Where an address is, as far as the database knows. */
export interface VisitorLocation {
  /** ISO 3166-1 alpha-2, e.g. "EC". */
  country: string;
  region: string | null;
  city: string | null;
  /** The town's coordinates, as the database gives them; null when unknown. */
  lat: number | null;
  lng: number | null;
}

/**
 * The addresses the request came through, nearest the visitor first: the
 * forwarded chain (an office proxy may add a private address before the
 * public one; the load balancer appends its own), then the socket.
 */
function requestIps(req: Request): string[] {
  const forwarded = ((req.headers["x-forwarded-for"] as string | undefined) ?? "").split(",");
  return [...forwarded, req.socket.remoteAddress ?? ""].map((ip) => ip.trim().replace(/^::ffff:/, "")).filter(Boolean);
}

/** The location of one address, or null when unknown (private and reserved ranges have none). */
export async function locationOf(ip: string | null): Promise<VisitorLocation | null> {
  if (!ip || !maxmind.validate(ip)) return null;
  const db = await open();
  if (!db) return null;
  const rec = (ip.includes(":") ? db.v6 : db.v4).get(ip) as DbipRecord | null | undefined;
  const code = rec?.country_code;
  if (!code || !/^[A-Z]{2}$/.test(code) || code === "ZZ") return null;
  const clean = (v: string | undefined) => (v && v.trim() ? v.trim() : null);
  const coord = (v: unknown, max: number) => (typeof v === "number" && Number.isFinite(v) && Math.abs(v) <= max ? v : null);
  const lat = coord(rec?.latitude, 90);
  const lng = coord(rec?.longitude, 180);
  // 0,0 is the database's "unknown", not a place anyone ships from.
  const known = lat !== null && lng !== null && !(lat === 0 && lng === 0);
  return { country: code, region: clean(rec?.state1), city: clean(rec?.city), lat: known ? lat : null, lng: known ? lng : null };
}

/** ISO 3166-1 alpha-2 code ("EC"), or null when unknown. */
export async function countryOf(ip: string | null): Promise<string | null> {
  return (await locationOf(ip))?.country ?? null;
}

/** The location of the first address in the chain that has one. */
export async function requestLocation(req: Request): Promise<VisitorLocation | null> {
  for (const ip of requestIps(req).slice(0, 6)) {
    const loc = await locationOf(ip);
    if (loc) return loc;
  }
  return null;
}

/** The first address in the chain with a known country. */
export async function requestCountry(req: Request): Promise<string | null> {
  return (await requestLocation(req))?.country ?? null;
}

const names = new Intl.DisplayNames(["en"], { type: "region" });
/** "Ecuador" from "EC", for our own emails. */
export function countryName(code: string | null | undefined): string | null {
  if (!code) return null;
  try {
    return names.of(code) ?? code;
  } catch {
    return code;
  }
}

/** "Quito, Pichincha, Ecuador" for our own emails; the country alone when that is all we know. */
export function locationLabel(loc: VisitorLocation | null | undefined): string | null {
  if (!loc) return null;
  const parts = [loc.city, loc.region, countryName(loc.country)].filter((p): p is string => Boolean(p));
  return parts.filter((p, i) => parts.indexOf(p) === i).join(", ") || null;
}
