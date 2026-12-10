/**
 * Data-driven pilot deck — config comes from the database via PresentationConfigContext.
 * Create a new pilot presentation entirely through the admin panel; no code changes needed.
 */
import React from "react";
import { usePilotConfig } from "../PresentationConfigContext";
import PilotDeckTemplate from "../PilotDeckTemplate";

export default function PilotDeck() {
  const config = usePilotConfig();

  if (!config) {
    return (
      <div className="fixed inset-0 bg-suply-black text-suply-white flex items-center justify-center">
        <p className="font-sans text-suply-white/60">Deck configuration not found.</p>
      </div>
    );
  }

  return (
    <PilotDeckTemplate
      customerName={config.customerName}
      accountManagerName={config.accountManagerName ?? undefined}
      customerLogo={
        config.logoUrl ? { src: config.logoUrl, alt: config.customerName } : undefined
      }
      deviceCount={config.deviceCount}
      focusMode={config.focusMode}
      defaultLanguage={config.language}
      coverImage={config.coverImageUrl ?? undefined}
    />
  );
}
