/**
 * Kiara Flowers pilot deck — air freight, Spanish-first.
 *
 * This file is intentionally thin. All layout, copy, and bilingual logic
 * live in PilotDeckTemplate. To create a new pilot deck, copy this file,
 * rename it (e.g. AcmeDeck.tsx), update the four config values below,
 * register the key in registry.ts, and add a seed row in
 * seedPresentations.ts. That's all.
 */

import PilotDeckTemplate from "../PilotDeckTemplate";

export default function EchoAirDeck() {
  return (
    <PilotDeckTemplate
      customerName="Kiara Flowers"
      customerLogo={{ src: "/kiara-horizontal.png", alt: "Kiara Flowers" }}
      deviceCount={5}
      focusMode="air"
      defaultLanguage="es"
      coverImage="/kiara_main.png"
    />
  );
}
