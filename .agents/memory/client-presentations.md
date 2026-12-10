---
name: Client presentations mini-CMS
description: How password-protected client decks work on suply.co and how to add a new one
---

Suply has a mini-CMS for private client pitch decks (first: Kuehne + Nagel at /KuehneNagel, code 1471).

**How to add a new presentation (the user will just ask "build a presentation for X"):**
1. Build a deck component in `artifacts/suply-website/src/pages/presentations/decks/` using `PresentationShell` (paged, progress bar, Suply design language — study KuehneNagelDeck).
2. Register its componentKey in `pages/presentations/registry.ts`.
3. Insert a row in the `presentations` DB table (slug lowercase, title, password, component_key) — slugs resolve case-insensitively via the `/:slug` catch-all route.
4. Remind the user to republish.

**Why:** decks are hand-designed React components; the DB only stores metadata (slug/password/opens). Admin panel at /admin/presentations (auth = PRESENTATIONS_ADMIN_PASSWORD secret via x-admin-password header).

**Header branding:** When a client logo is available, show it in the presentation header in place of the typed client name on every slide.

**Why:** a visible customer logo makes private presentations feel more professional and clearly client-specific.

**How to apply:** pass the client logo to the shared presentation header when creating or updating a branded client deck; use a concise alt label with the client’s name.

**Palmar communication:** use Ecuadorian Spanish for Spanish-language Palmar presentations. The user approved emphasizing commodity-aware elevated-risk identification and less alert noise, rather than detailed humidity percentages.

**Why:** the user explicitly requested Ecuadorian Spanish and confirmed the revised, less technical risk narrative.

**How to apply:** preserve the evidence-versus-confirmed-damage distinction, use local terms such as banano and embarque, and keep English/Spanish choices available from the access screen through the deck.

**Production gotcha:** suply.co is a prerendered static deploy — a route only works live if it has a `[[services.production.rewrites]]` entry in `artifacts/suply-website/.replit-artifact/artifact.toml` (edit via verifyAndReplaceArtifactToml, never directly). A `from = "/*"` catch-all rewrite was added so presentation slugs and future routes fall back to index.html; verify it still exists before assuming new routes work in prod.

**How to apply:** any request mentioning "presentation for [client]", passwords for decks, or the presentations admin. Keep the `/:slug` catch-all LAST before NotFound in App.tsx when adding routes. Unlock caching stores the password in sessionStorage and re-validates server-side with `revisit: true` (skips open logging).
