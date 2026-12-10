import React from "react";

export type PresentationLanguage = "en" | "es";

export const PresentationLanguageContext = React.createContext<{
  language: PresentationLanguage;
  setLanguage: (language: PresentationLanguage) => void;
} | null>(null);

export function usePresentationLanguage() {
  const context = React.useContext(PresentationLanguageContext);
  if (!context) throw new Error("Presentation language provider is missing");
  return context;
}
