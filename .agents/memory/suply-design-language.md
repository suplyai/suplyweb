---
name: Suply.co design language preferences
description: User-confirmed visual conventions for the Suply marketing site (suply-website artifact); Basalt design system since Dec 2026
---

- **December 2026: the public site moved to the Basalt design system** (see `artifacts/suply-website/DESIGN.md`). The user asked for a clean slate in Basalt's palette: ink #070707, white, greys and sage, with signal green #45ed7d used sparingly. They explicitly said not to use mint as the accent. The mint/peach/cream conventions below this date apply only inside `.suply-legacy` (client decks, admin, sign-in).
- The Suply wordmark stays one colour (black, or white on dark); the full stop after SUPLY is never coloured.
- No small uppercase "eyebrow"/kicker labels above headings, and no decorative micro-text in sections: the user finds them irritating.
- **Why:** user direction during the Basalt-style rebuild, 2026-12-10.
- **How to apply:** for public pages, use the tokens and components in DESIGN.md; never reintroduce `bg-suply-mint` panels or Anton all-caps headings there.
- Also: site is bilingual — every copy change must update both `en` and `es` in `src/i18n/translations.ts` (es is typed `typeof en`); verify with `pnpm --filter @workspace/suply-website run typecheck`; remind the user to republish after changes.

The Partners page must use the same layout and design as the main homepage, including its header and hero treatment.

**Why:** The user rejected the separate Partners header and hero because the page felt inconsistent with the main website.

**How to apply:** Treat the homepage as the visual reference for Partners; preserve partner-specific content and form behavior rather than creating a distinct campaign design.

The user approved subtle top-to-bottom reveals for the homepage's interactive timelines, with consistent pacing across all four tabs and the final black item appearing last.

**Why:** They want the sequence to guide attention without changing the design or existing tab timing.

**How to apply:** Keep reveals gentle and non-looping, hold the final state, and respect reduced-motion settings.

For the location-intelligence journey, keep the original simple open rows with prominent authentic logos directly on the page, and reveal conditions on hover.

**Why:** After trying brand-coloured cards, the user called them clunky, rejected logos in boxes, and explicitly preferred the previous layout with hover expansion.

**How to apply:** Do not restore coloured cards or logo plaques. Preserve click/touch and keyboard access alongside hover. Keep the heading entirely black and do not restore the removed device panel or disclaimer strip.

Journey expansion should follow deliberate user input, not scrolling, and must not reposition the viewport.

**Why:** The user found the desktop and mobile interaction erratic and jumpy when scrolling and changing row heights triggered competing selections.

**How to apply:** Keep hover intentional, retain smooth height changes, and use taps on touch devices. Do not reintroduce scroll-driven selection or automatic centring.

Do not restore the homepage's additional comparison section without a new request.

**Why:** After reviewing both the black feature matrix and the open “The temperature rose. Now what?” version, the user asked to remove the section completely.

**How to apply:** Keep the removal scoped to this homepage section, not the separate comparison page or other homepage content.
