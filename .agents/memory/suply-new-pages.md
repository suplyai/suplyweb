---
name: Suply website new-page checklist
description: Steps required when adding any new public page to suply-website
---

- New public pages need more than a component + route: also add an entry to `src/routeMeta.ts` (drives prerender/SEO output), a matching route in `src/entry-server.tsx` (SSRRouter — otherwise the prerendered file has meta but an EMPTY body), and `public/sitemap.xml`.
- Photographic assets go in `public/` as WebP (~82 quality, max 1920px) — never multi-MB PNGs; a 3MB PNG background compressed to 24KB WebP (Aug 2026 SEO audit).
- Build command needs `PORT` and `BASE_PATH` env vars when run manually: `PORT=18652 BASE_PATH=/ pnpm run build`.
- **Why:** code review caught /stay-connected missing from the prerender registry (Aug 2026) — Helmet tags alone don't cover static/crawler delivery.
- **How to apply:** every new route on suply-website; keep explicit routes above the `/:slug` catch-all in App.tsx.
- React 19 can return hoisted title/meta/link tags inside a server-rendered fragment even when using Helmet. Do not assume Helmet's context captures every metadata tag.
- **Why:** inspecting crawler HTML found duplicate titles and descriptions despite matching client and route metadata.
- **How to apply:** verify the actual built HTML has one title, one description and one canonical per route; preserve JSON-LD when reconciling registry-owned metadata.
- Standalone guide/support pages (echo-support, stay-connected) are English-only hardcoded copy; the bilingual en/es rule applies to translations.ts-driven pages like Home.
