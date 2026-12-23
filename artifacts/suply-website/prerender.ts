/**
 * Prerender script — generates one HTML file per public route, and the files
 * crawlers and agents read: sitemap.xml, robots.txt, llms.txt, llms-full.txt and
 * a Markdown copy of each indexed page.
 *
 * Run after both the client build and the SSR build:
 *   vite build --config vite.config.ts
 *   BUILD_SSR=1 vite build --ssr src/entry-server.tsx --config vite.config.ts
 *   tsx prerender.ts
 */

import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { indexedRoutes, routeMeta } from "./src/routeMeta.js";
import { structuredDataFor } from "./src/seo/structuredData.js";
import { FIELD_GUIDE_INTRO, GUIDE_ARTICLES } from "./src/content/field-guide/catalog.js";
import {
  headBlock,
  llmsFullTxt,
  llmsTxt,
  markdownPath,
  pageMarkdown,
  robotsTxt,
  sitemapXml,
} from "./src/seo/build.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

const distPublic = resolve(__dirname, "dist/public");
const distServer = resolve(__dirname, "dist/server");

const template = readFileSync(resolve(distPublic, "index.html"), "utf-8");

/** JSON for a <script> element: nothing in it can close the element early. */
function jsonForScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

function write(rel: string, content: string) {
  const out = resolve(distPublic, rel.replace(/^\//, ""));
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, content, "utf-8");
}

/**
 * The host, a Replit static deployment, answers a path that has no rewrite of its own from the
 * "/*" catch-all, the home page, even when a prerendered page sits at that path. That page's link
 * previews, search listing and AI crawlers would all get the home page's title, description and
 * share image. So every page needs its rules ahead of the catch-all, and the build stops here
 * when one is missing. Rules match exactly, or by a trailing "*", in file order: first match wins.
 */
function checkRewrites(routes: string[]) {
  const file = resolve(__dirname, ".replit-artifact/artifact.toml");
  let config: string;
  try {
    config = readFileSync(file, "utf-8");
  } catch {
    console.warn("No .replit-artifact/artifact.toml here: rewrite check skipped.");
    return;
  }
  // from/to pairs in file order, whatever the table layout.
  const rules = [...config.matchAll(/\bfrom\s*=\s*"([^"]*)"[\s\S]*?\bto\s*=\s*"([^"]*)"/g)].map((m) => ({
    from: m[1],
    to: m[2],
  }));
  const served = (path: string) =>
    rules.find((r) => r.from === path || (r.from.endsWith("*") && path.startsWith(r.from.slice(0, -1))))?.to;
  const missing = routes
    .filter((route) => route !== "/")
    .flatMap((route) => [`${route}/`, route].filter((p) => served(p) !== `${route}/index.html`).map((from) => ({ route, from })));
  if (missing.length) {
    const pages = [...new Set(missing.map((m) => m.route))];
    const toml = missing
      .map(({ route, from }) => `[[services.production.rewrites]]\nfrom = "${from}"\nto = "${route}/index.html"\n`)
      .join("\n");
    throw new Error(
      `These pages have no rewrite in .replit-artifact/artifact.toml, so the host would serve them the home page: ${pages.join(", ")}.\n` +
        `Add these rules above the "/*" rule:\n\n${toml}`,
    );
  }
}

const guideDir = resolve(__dirname, "src/content/field-guide/articles");

/**
 * The Field guide lists its articles in content/field-guide/catalog.ts and keeps
 * each one's text in content/field-guide/articles/<slug>.md. Stop the build if
 * the two disagree, so no listed article goes out empty and no text goes unlisted.
 */
function checkFieldGuide() {
  const files = new Set(
    readdirSync(guideDir)
      .filter((f) => f.endsWith(".md"))
      .map((f) => f.slice(0, -3)),
  );
  const slugs = GUIDE_ARTICLES.map((a) => a.slug);
  const problems = [
    ...slugs.filter((s) => !files.has(s)).map((s) => `${s}: listed in catalog.ts, but articles/${s}.md is missing`),
    ...[...files].filter((s) => !slugs.includes(s)).map((s) => `articles/${s}.md: not listed in catalog.ts`),
    ...slugs.filter((s, i) => slugs.indexOf(s) !== i).map((s) => `${s}: listed twice in catalog.ts`),
  ];
  if (problems.length) throw new Error(`The Field guide's catalog and its article files disagree:\n${problems.join("\n")}`);
}

/** An article's Markdown copy: its own text, as written. */
function guideMarkdown(route: string): string | undefined {
  const article = GUIDE_ARTICLES.find((a) => a.path === route);
  if (!article) return undefined;
  const text = readFileSync(resolve(guideDir, `${article.slug}.md`), "utf-8").trim();
  return `# ${article.title}\n\n${text}\n\n${FIELD_GUIDE_INTRO.note}\n`;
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
  checkRewrites(routes);
  checkFieldGuide();
  const indexed = new Set(indexedRoutes());
  const markdown: { path: string; markdown: string }[] = [];

  for (const route of routes) {
    const meta = routeMeta[route];

    let output = template.replace(
      /<!-- ROUTE-META-START -->[\s\S]*?<!-- ROUTE-META-END -->/,
      `<!-- ROUTE-META-START -->\n${headBlock(meta)}\n    <!-- ROUTE-META-END -->`,
    );
    output = output.replace(/<html lang="[^"]*"/, `<html lang="${meta.lang}"`);

    let appHtml = "";
    const scripts: string[] = [];
    const graph = structuredDataFor(route);
    if (graph) scripts.push(`<script type="application/ld+json">${jsonForScript(graph)}</script>`);

    if (ssrRender) {
      try {
        const result = ssrRender(route);
        // React 19 can render hoisted metadata in the HTML fragment. The route
        // registry owns these tags; keep one set in <head>, not another inside
        // #root. Preserve JSON-LD and content.
        appHtml = result.html.replace(
          /<title\b[^>]*>[\s\S]*?<\/title>|<meta\b[^>]*(?:name=["'](?:description|robots|author|twitter:[^"']+)["']|property=["']og:[^"']+["'])[^>]*>|<link\b[^>]*rel=["'](?:canonical|alternate)["'][^>]*>/gi,
          "",
        );
        const h = result.helmet;
        if (h?.script) {
          const scriptStr: string = h.script.toString();
          const ld = scriptStr.match(/<script[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/gi);
          // The page's own structured data (FAQs, the carrier list, the report).
          if (ld) scripts.push(...ld.map((s) => s.replace(/\s*data-rh="[^"]*"/g, "")));
        }
        if (indexed.has(route)) markdown.push({ path: route, markdown: pageMarkdown(route, appHtml, guideMarkdown(route)) });
      } catch (e) {
        console.warn(`SSR render failed for ${route} — metadata-only:`, (e as Error).message);
      }
    }

    output = output.replace("<!--app-head-->", scripts.join("\n    "));
    output = output.replace("<!--app-html-->", appHtml);

    write(route === "/" ? "index.html" : `${route}/index.html`, output);
    console.log(`Prerendered: ${route}`);
  }

  // Crawler and agent files.
  const today = new Date().toISOString().slice(0, 10);
  write("sitemap.xml", sitemapXml(today));
  write("robots.txt", robotsTxt());
  write("llms.txt", llmsTxt());
  for (const page of markdown) write(markdownPath(page.path), page.markdown);
  write("llms-full.txt", llmsFullTxt(markdown));

  console.log(`\nPrerender complete. ${routes.length} routes, ${markdown.length} Markdown pages, sitemap, robots.txt, llms.txt.`);
}

run().catch((e) => {
  console.error("Prerender failed:", e);
  process.exit(1);
});
