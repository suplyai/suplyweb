import React from "react";
import ProposalDeckTemplate from "../ProposalDeckTemplate";
import { usePilotConfig } from "../PresentationConfigContext";

export default function ProposalDeck() {
  const config = usePilotConfig();

  // Fallback defaults if not wrapped in context provider
  const c = config || {
    customerName: "Acme Logistics",
    accountManagerName: "Suply Team",
    logoUrl: null,
    coverImageUrl: null,
    commodity: "flowers",
    deviceCount: 5,
    presentationSlug: undefined,
    accessCode: null,
    language: "en" as const,
  };

  const logo = c.logoUrl ? { src: c.logoUrl, alt: c.customerName } : undefined;
  const cover = c.coverImageUrl ? c.coverImageUrl : undefined;
  
  const commodity = c.commodity || undefined;

  return (
    <ProposalDeckTemplate
      customerName={c.customerName}
      accountManagerName={c.accountManagerName || undefined}
      customerLogo={logo}
      coverImage={cover}
      commodity={commodity}
      defaultLanguage={c.language}
      deviceCount={c.deviceCount ?? 5}
      presentationSlug={c.presentationSlug}
      accessCode={c.accessCode}
    />
  );
}
