import type { Lang } from "../i18n/translations";

const descriptions = {
  en: "Suply is a cold chain visibility and shipment intelligence platform for global trade. It combines shipment tracking, carrier milestones, vessel positions and sensor telemetry to explain cargo conditions, operational risk and supporting evidence. AI agents and enterprise systems can access Suply intelligence through Model Context Protocol (MCP), REST APIs or supported enterprise integrations.",
  es: "Suply es una plataforma de visibilidad de cadena de frío e inteligencia de envíos para el comercio global. Combina seguimiento de envíos, hitos de transportistas, posiciones de buques y datos de sensores para explicar las condiciones de la carga, el riesgo operativo y la evidencia. Los agentes de IA y sistemas empresariales pueden acceder a la inteligencia de Suply mediante Model Context Protocol (MCP), APIs REST o integraciones empresariales compatibles.",
};

const features = {
  en: [
    "Cold chain visibility and shipment tracking",
    "Temperature and cargo-condition monitoring",
    "Vessel positions, carrier milestones and shipment ETAs",
    "Transshipment and port-dwell intelligence",
    "Operational risk, supporting evidence and recommended actions",
    "AI-agent access through Model Context Protocol (MCP) and REST APIs",
  ],
  es: [
    "Visibilidad de cadena de frío y seguimiento de envíos",
    "Monitoreo de temperatura y condiciones de la carga",
    "Posiciones de buques, hitos de transportistas y ETAs",
    "Inteligencia sobre transbordos y tiempos de espera en puerto",
    "Riesgo operativo, evidencia y acciones recomendadas",
    "Acceso para agentes de IA mediante Model Context Protocol (MCP) y APIs REST",
  ],
};

export function shipmentIntelligenceSchema(lang: Lang) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": "https://suply.co/#shipment-intelligence",
    name: "Suply Shipment Intelligence",
    url: lang === "es" ? "https://suply.co/es#ai-integration" : "https://suply.co/#ai-integration",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    inLanguage: lang,
    description: descriptions[lang],
    featureList: features[lang],
    publisher: { "@type": "Organization", name: "Suply", url: "https://suply.co" },
  };
}
