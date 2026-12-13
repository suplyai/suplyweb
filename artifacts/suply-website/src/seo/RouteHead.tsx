import { Helmet } from "react-helmet-async";
import { useLocation } from "wouter";
import { metaFor } from "@/routeMeta";

/**
 * Keeps the page's <head> in step with the route as visitors move around:
 * title, description, canonical and language links, and the share card. The
 * prerender writes the same tags into each page's HTML, marked so this takes
 * them over rather than adding a second set.
 *
 * Anything without an entry (client decks, admin tools, unknown addresses) is
 * kept out of search.
 */
export function RouteHead() {
  const [location] = useLocation();
  const m = metaFor(location);
  if (!m) {
    return (
      <Helmet>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
    );
  }
  return (
    <Helmet>
      <html lang={m.lang} />
      <title>{m.title}</title>
      <meta name="description" content={m.description} />
      <meta name="robots" content={m.noIndex ? "noindex, nofollow" : "index, follow, max-image-preview:large, max-snippet:-1"} />
      <link rel="canonical" href={m.canonical} />
      {m.hreflang?.map((h) => <link key={h.lang} rel="alternate" hrefLang={h.lang} href={h.href} />)}
      <meta property="og:type" content={m.ogType} />
      <meta property="og:title" content={m.ogTitle} />
      <meta property="og:description" content={m.ogDescription} />
      <meta property="og:url" content={m.ogUrl} />
      <meta property="og:locale" content={m.ogLocale} />
      <meta property="og:image" content={m.ogImage} />
      <meta property="og:image:alt" content={m.ogImageAlt} />
      <meta name="twitter:title" content={m.ogTitle} />
      <meta name="twitter:description" content={m.ogDescription} />
      <meta name="twitter:image" content={m.ogImage} />
      <meta name="twitter:image:alt" content={m.ogImageAlt} />
    </Helmet>
  );
}
