/**
 * Where the site lives. Every canonical link, share link, sitemap entry,
 * llms.txt link and structured-data URL is built from this, so moving the
 * site is a one-line change.
 */
export const SITE = "https://suply.ai";

/**
 * A page's address as the host serves it. Each inner page is a folder with an
 * index.html, so the host answers `/outcomes/` and redirects `/outcomes` to it:
 * the canonical form ends in a slash, so search engines never land on a redirect.
 */
export function pageUrl(path: string): string {
  const clean = path.replace(/\/+$/, "");
  return clean ? `${SITE}${clean}/` : `${SITE}/`;
}

/** A file served from the site's root, such as a share card. */
export function assetUrl(path: string): string {
  return `${SITE}${path.startsWith("/") ? path : `/${path}`}`;
}

/** The message every page carries, in titles, share cards and descriptions. */
export const TAGLINE = {
  en: "Protect your cargo. Recover your margin.",
  es: "Proteja su carga. Recupere su margen.",
} as const;

/** Stable ids, so every page's structured data points at the same organisation and site. */
export const ORG_ID = `${SITE}/#organization`;
export const WEBSITE_ID = `${SITE}/#website`;
