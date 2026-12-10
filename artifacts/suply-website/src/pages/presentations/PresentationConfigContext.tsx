import React from "react";

/** Config for a data-driven Suply deck (populated from the DB via /api/presentations/:slug/meta). */
export interface PilotConfig {
  customerName: string;
  commodity: string | null;
  industry: string | null;
  accountManagerName: string | null;
  logoUrl: string | null;
  coverImageUrl: string | null;
  deviceCount: number;
  focusMode: "air" | "sea" | "road";
  language: "en" | "es";
  presentationSlug?: string;
  accessCode?: string | null;
}

export const PresentationConfigContext = React.createContext<PilotConfig | null>(null);

/** Consume Suply deck config inside a data-driven deck. Returns null for code-driven decks. */
export function usePilotConfig(): PilotConfig | null {
  return React.useContext(PresentationConfigContext);
}
