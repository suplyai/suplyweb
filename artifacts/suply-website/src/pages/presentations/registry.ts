import React from "react";

/**
 * Maps a presentation's componentKey (stored in the database) to its
 * React deck component.
 *
 * ── Adding a code-driven deck ───────────────────────────────────────────────
 * 1. Create artifacts/suply-website/src/pages/presentations/decks/<Name>Deck.tsx
 * 2. Add one line below:  "your-key": React.lazy(() => import("./decks/<Name>Deck"))
 * 3. Add a seed row in artifacts/api-server/src/lib/seedPresentations.ts.
 *
 * ── Adding a data-driven pilot deck (recommended) ───────────────────────────
 * Use the admin panel at /admin/presentations — no code changes needed.
 * ────────────────────────────────────────────────────────────────────────────
 */
/** Decks drawn in the redesigned site's style, with their own shell and gate.
 *  Every other deck keeps the original site's styles (.suply-legacy). */
export const SITE_STYLED_DECKS = new Set(["fundraising"]);

export const deckRegistry: Record<string, React.LazyExoticComponent<React.ComponentType>> = {
  "palmar-review": React.lazy(() => import("./decks/PalmarPilotReviewDeck")),
  "fundraising": React.lazy(() => import("./decks/FundraisingDeck")),
  // Data-driven Echo pilot deck — config comes from the database
  "echo-pilot": React.lazy(() => import("./decks/PilotDeck")),
  // Data-driven Pulse pilot deck (ocean/sea freight)
  "pulse-pilot": React.lazy(() => import("./decks/PulseDeck")),
  // Prospect-facing deck — creates the context for a later pilot handoff
  proposal: React.lazy(() => import("./decks/ProposalDeck")),
  // Legacy alias — kept so any existing rows still resolve
  "pilot": React.lazy(() => import("./decks/PilotDeck")),
  // Legacy code-driven decks
  "kuehne-nagel": React.lazy(() => import("./decks/KuehneNagelDeck")),
  "palmar": React.lazy(() => import("./decks/PalmarDeck")),
  "echo-air": React.lazy(() => import("./decks/EchoAirDeck")),
};
