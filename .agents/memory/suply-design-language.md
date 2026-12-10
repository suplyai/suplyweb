---
name: Suply.co design language preferences
description: User-confirmed visual conventions for the Suply marketing site (suply-website artifact)
---

- The user prefers the site's established neutral/mint palette over new pastel schemes (mint/peach/cream card sets were rejected for new sections).
- Preferred feature-panel style: mint (`bg-suply-mint`) panels with black type, like the "Everything Included" pricing block.
- Preferred accent-on-mint effect: translucent black tint (`bg-suply-black/10`) for secondary elements (buttons, pills, cards) on mint backgrounds — like the "Calculate savings" button.
- Highlight convention inside mint panels: white card for the "pivot" moment, solid black card for the final outcome/"answer".
- **Why:** user iterated to this repeatedly across the "Every Shipment Tells a Story" section (Aug 2026) and explicitly said they prefer these colors.
- **How to apply:** when adding or restyling sections on suply-website, default to these conventions instead of inventing new color treatments.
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
