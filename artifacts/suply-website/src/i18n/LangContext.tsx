import React from "react";
import { translations, type Lang, type T } from "./translations";

interface LangContextValue {
  lang: Lang;
  t: T;
}

const LangContext = React.createContext<LangContextValue>({
  lang: "en",
  t: translations.en,
});

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  const value = React.useMemo(() => ({ lang, t: translations[lang] }), [lang]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang(): LangContextValue {
  return React.useContext(LangContext);
}
