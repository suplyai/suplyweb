/**
 * Researched profiles kept in memory for a day, in front of the database copy
 * (company-store), so a tailored page is served at once. Shared by the public
 * lookup and the outbound queue, so a profile researched for outreach is the
 * one the prospect's link serves.
 */
import type { CompanyProfile } from "./company-research/schema";
import { loadProfile } from "./company-store";

const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const CACHE_MAX = 300;
const cache = new Map<string, { profile: CompanyProfile; expiresAt: number }>();

export function cacheGet(domain: string): CompanyProfile | null {
  const hit = cache.get(domain);
  if (!hit) return null;
  if (hit.expiresAt <= Date.now()) {
    cache.delete(domain);
    return null;
  }
  return hit.profile;
}

export function cacheSet(domain: string, profile: CompanyProfile): void {
  cache.delete(domain);
  if (cache.size >= CACHE_MAX) {
    const oldest = cache.keys().next().value;
    if (oldest) cache.delete(oldest);
  }
  cache.set(domain, { profile, expiresAt: Date.now() + CACHE_TTL_MS });
}

/** Memory first, then the stored profile from an earlier lookup. */
export async function findProfile(domain: string): Promise<CompanyProfile | null> {
  const hit = cacheGet(domain);
  if (hit) return hit;
  const stored = await loadProfile(domain);
  if (stored) cacheSet(domain, stored);
  return stored;
}
