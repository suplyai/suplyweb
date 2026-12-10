import React from "react";
import { useLocation, useSearch } from "wouter";
import { fetchVisitorCountry, spanishCountry } from "../personalisation/countryHint";
import {
  autoSwitchedToSpanish,
  browserPrefersSpanish,
  chooseLang,
  counterpart,
  isBot,
  isSpanishPage,
  readPref,
  wasAutoSwitched,
} from "../i18n/langPreference";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

/**
 * Puts visitors from Spanish-speaking countries on the Spanish site, and lets them back out.
 *
 * A stored language or a Spanish browser is handled before the page is drawn (the
 * script vite.config.ts inlines in <head>). This covers the rest: moving between
 * pages inside the app, and visitors whose browser is in English but who are in a
 * Spanish-speaking country, which needs the country lookup. Once switched, a small
 * note on the Spanish page offers English, and whatever they pick is kept.
 */
export function LangSwitch() {
  const [location, navigate] = useLocation();
  const search = useSearch();
  const query = search ? `?${search}` : "";
  const [notice, setNotice] = React.useState(false);

  React.useEffect(() => {
    if (isBot()) return;
    if (isSpanishPage(location, query)) {
      setNotice(wasAutoSwitched());
      return;
    }
    setNotice(false);
    // An assessment link that names its language keeps it.
    if (location === "/assessment" && new URLSearchParams(query).has("lang")) return;
    const target = counterpart(location, query, "es");
    if (!target) return;

    const go = () => {
      if (location === "/assessment") {
        // The assessment reads its language once, when it opens.
        window.location.replace(`${basePath}${target}${window.location.hash}`);
      } else {
        navigate(target + window.location.hash, { replace: true });
      }
    };

    const pref = readPref();
    if (pref) {
      if (pref.lang === "es") go();
      return;
    }
    if (browserPrefersSpanish()) {
      autoSwitchedToSpanish();
      go();
      return;
    }
    let live = true;
    void fetchVisitorCountry().then((iso) => {
      // Only if they are still on this page and haven't picked a language meanwhile.
      if (!live || readPref() || !spanishCountry(iso)) return;
      autoSwitchedToSpanish();
      go();
    });
    return () => {
      live = false;
    };
  }, [location, query, navigate]);

  if (!notice) return null;

  const english = () => {
    chooseLang("en");
    setNotice(false);
    const target = counterpart(location, query, "en") ?? "/";
    if (location === "/assessment") window.location.assign(`${basePath}${target}`);
    else navigate(target);
  };
  const keep = () => {
    chooseLang("es");
    setNotice(false);
  };

  return (
    <div
      role="status"
      aria-live="polite"
      lang="es"
      className="fixed bottom-5 left-4 right-20 sm:left-5 sm:right-auto z-[9999] max-w-sm rounded-2xl border border-white/10 bg-[#0a0a0a]/95 backdrop-blur px-4 py-3 shadow-2xl"
      style={{ fontFamily: "Inter, sans-serif", animation: "suplyLangIn 0.3s ease-out both" }}
      data-testid="lang-switch-notice"
    >
      <style>{`@keyframes suplyLangIn { from { transform: translateY(12px); opacity: 0; } to { transform: none; opacity: 1; } }`}</style>
      <div className="flex items-center gap-3">
        <p className="text-[13px] leading-snug text-white/75 m-0">Esta página se muestra en español.</p>
        <button
          type="button"
          onClick={english}
          lang="en"
          className="shrink-0 rounded-lg bg-white px-3 py-1.5 text-[13px] font-medium text-[#0a0a0a] hover:bg-white/90"
          data-testid="lang-switch-english"
        >
          <span className="hidden sm:inline">View in English</span>
          <span className="sm:hidden">English</span>
        </button>
        <button
          type="button"
          onClick={keep}
          aria-label="Cerrar"
          className="shrink-0 -mr-1 px-1.5 text-lg leading-none text-white/40 hover:text-white/80"
          data-testid="lang-switch-close"
        >
          ×
        </button>
      </div>
    </div>
  );
}
