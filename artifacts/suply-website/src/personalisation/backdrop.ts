/**
 * The muted picture of the visitor's product behind the outcomes panel. The
 * server makes one per product the first time it's asked for, then serves it to
 * everyone (see the API's lib/backdrop.ts). Keep the version in step with the
 * server's BACKDROP_VERSION.
 */
import type { PersonalView } from "./resolve";

const BACKDROP_VERSION = 2;

export function backdropUrl(view: PersonalView | null, ready: boolean): string | null {
  if (!ready || !view?.company || view.commodity === "other") return null;
  return `/api/personalise/backdrop/${view.commodity}?v=${BACKDROP_VERSION}`;
}
