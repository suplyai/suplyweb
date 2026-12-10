/**
 * Data-driven Pulse pilot deck — config comes from the database via PresentationConfigContext.
 * Create a new Pulse presentation entirely through the admin panel; no code changes needed.
 */
import React from "react";
import { usePilotConfig } from "../PresentationConfigContext";
import PulseDeckTemplate from "../PulseDeckTemplate";

export default function PulseDeck() {
  const config = usePilotConfig();

  if (!config) {
    return (
      <div className="fixed inset-0 bg-suply-black text-suply-white flex items-center justify-center">
        <p className="font-sans text-suply-white/60">Deck configuration not found.</p>
      </div>
    );
  }

  return (
    <PulseDeckTemplate
      customerName={config.customerName}
      accountManagerName={config.accountManagerName ?? undefined}
      customerLogo={
        config.logoUrl ? { src: config.logoUrl, alt: config.customerName } : undefined
      }
      deviceCount={config.deviceCount}
      defaultLanguage={config.language}
      coverImage={config.coverImageUrl ?? undefined}
    />
  );
}
