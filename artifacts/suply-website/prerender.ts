/**
 * Prerender script — generates one HTML file per public route.
 *
 * Run after both the client build and the SSR build:
 *   vite build --config vite.config.ts
 *   BUILD_SSR=1 vite build --ssr src/entry-server.tsx --config vite.config.ts
 *   tsx prerender.ts
 */

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { routeMeta, type RouteMeta } from "./src/routeMeta.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

const distPublic = resolve(__dirname, "dist/public");
const distServer = resolve(__dirname, "dist/server");

const template = readFileSync(resolve(distPublic, "index.html"), "utf-8");

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[char]!));
}

function buildMetaBlock(meta: RouteMeta): string {
  const hreflangTags = meta.hreflang
    ? meta.hreflang
        .map(
          (h) =>
            `    <link rel="alternate" hreflang="${h.lang}" href="${h.href}" />`
        )
        .join("\n")
    : "";

  const robots = meta.noIndex ? "noindex, nofollow" : "index, follow";
  const ogImageUrl = meta.ogImage ?? "https://suply.co/opengraph.jpg";

  return `    <!-- Primary SEO -->
    <title>${escapeHtml(meta.title)}</title>
    ${meta.description ? `<meta name="description" content="${escapeHtml(meta.description)}" />` : ""}
    <meta name="robots" content="${robots}" />
    <meta name="author" content="Suply Ltd" />
    <link rel="canonical" href="${meta.canonical}" />${hreflangTags ? "\n\n" + hreflangTags : ""}

    <!-- Open Graph -->
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Suply" />
    <meta property="og:title" content="${meta.ogTitle}" />
    ${meta.ogDescription ? `<meta property="og:description" content="${escapeHtml(meta.ogDescription)}" />` : ""}
    <meta property="og:url" content="${meta.ogUrl}" />
    <meta property="og:image" content="${ogImageUrl}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:locale" content="${meta.ogLocale}" />

    <!-- Twitter / X -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:site" content="@suplyco" />
    <meta name="twitter:title" content="${meta.ogTitle}" />
    ${meta.ogDescription ? `<meta name="twitter:description" content="${escapeHtml(meta.ogDescription)}" />` : ""}
    <meta name="twitter:image" content="${ogImageUrl}" />`;
}

async function run() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let ssrRender: ((url: string) => { html: string; helmet: any }) | null = null;

  try {
    const serverEntry = resolve(distServer, "entry-server.js");
    const mod = await import(serverEntry);
    ssrRender = mod.render;
    console.log("SSR entry loaded successfully.");
  } catch (e) {
    console.warn("SSR entry could not be loaded — metadata-only prerender:", e);
  }

  const routes = Object.keys(routeMeta);

  for (const route of routes) {
    const meta = routeMeta[route];
    const metaBlock = buildMetaBlock(meta);

    let output = template.replace(
      /<!-- ROUTE-META-START -->[\s\S]*?<!-- ROUTE-META-END -->/,
      `<!-- ROUTE-META-START -->\n${metaBlock}\n    <!-- ROUTE-META-END -->`
    );

    // Update the html lang attribute
    output = output.replace(/<html lang="[^"]*"/, `<html lang="${meta.lang}"`);

    let appHtml = "";
    // Only extract JSON-LD scripts from SSR render to avoid duplicating
    // the meta/title/canonical tags already provided by buildMetaBlock
    let jsonLdScripts = "";

    if (ssrRender) {
      try {
        const result = ssrRender(route);
        // React 19 can render hoisted metadata in the HTML fragment even when
        // Helmet also supplies it. The route registry owns these tags; keep one
        // set in <head>, not another inside #root. Preserve JSON-LD and content.
        appHtml = result.html.replace(
          /<title\b[^>]*>[\s\S]*?<\/title>|<meta\b[^>]*(?:name=["'](?:description|robots|author|twitter:[^"']+)["']|property=["']og:[^"']+["'])[^>]*>|<link\b[^>]*rel=["'](?:canonical|alternate)["'][^>]*>/gi,
          "",
        );
        const h = result.helmet;
        if (h?.script) {
          const scriptStr: string = h.script.toString();
          // Extract only application/ld+json script tags
          const ldJsonMatches = scriptStr.match(
            /<script[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/gi
          );
          if (ldJsonMatches) {
            // Strip data-rh attributes added by react-helmet-async
            jsonLdScripts = ldJsonMatches
              .map((s) => s.replace(/\s*data-rh="[^"]*"/g, ""))
              .join("\n    ");
          }
        }
      } catch (e) {
        console.warn(`SSR render failed for ${route} — metadata-only:`, (e as Error).message);
      }
    }

    output = output.replace("<!--app-head-->", jsonLdScripts || "");
    output = output.replace("<!--app-html-->", appHtml);

    // Determine output path
    let outPath: string;
    if (route === "/") {
      outPath = resolve(distPublic, "index.html");
    } else {
      const relPath = route.replace(/^\//, "");
      const dir = resolve(distPublic, relPath);
      mkdirSync(dir, { recursive: true });
      outPath = resolve(dir, "index.html");
    }

    writeFileSync(outPath, output, "utf-8");
    console.log(`Prerendered: ${route} → ${outPath.replace(distPublic, "dist/public")}`);
  }

  console.log(`\nPrerender complete. ${routes.length} routes written.`);
}

run().catch((e) => {
  console.error("Prerender failed:", e);
  process.exit(1);
});
