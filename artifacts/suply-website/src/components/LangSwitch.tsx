import React from "react";
import { useLocation, useSearch } from "wouter";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Globe } from "lucide-react";
import { EASE_EXPO } from "@/components/site/motion";
import { fetchVisitorCountry, spanishCountry } from "../personalisation/countryHint";
import {
  autoSwitchedToSpanish,
  browserPrefersSpanish,
  chooseLang,
  counterpart,
  inSpanishZone,
  isBot,
  isSpanishPage,
  readPref,
  wasAutoSwitched,
} from "../i18n/langPreference";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

/**
 * Puts visitors from Spanish-speaking countries on the Spanish site, and lets them back out.
 *
 * A stored language, a browser that ranks Spanish above English, or a time zone in
 * a Spanish-speaking country is handled before the page is drawn (the script
 * vite.config.ts inlines in <head>). This covers the rest: moving between pages
 * inside the app, and visitors in a Spanish-speaking country whose device doesn't
 * show it, which needs the country lookup. Once switched, a small note on the
 * Spanish page offers English, and whatever they pick is kept.
 */
export function LangSwitch() {
  const [location, navigate] = useLocation();
  const search = useSearch();
  const query = search ? `?${search}` : "";
  const [notice, setNotice] = React.useState(false);
  const reduced = useReducedMotion();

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
    if (browserPrefersSpanish() || inSpanishZone()) {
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
    <AnimatePresence>
      {notice && (
        <motion.div
          key="lang-switch-notice"
          role="status"
          aria-live="polite"
          lang="es"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
          transition={{ duration: reduced ? 0.15 : 0.6, ease: EASE_EXPO }}
          className={[
            "fixed z-[36] rounded-[1.25rem] border border-gray-20 bg-white py-2 pl-4 pr-2 text-ink",
            "shadow-[0_24px_60px_-28px_rgba(7,7,7,0.4),0_2px_8px_rgba(7,7,7,0.05)]",
            // Phones: full width, just above the contact launcher. Below the header and its menus (z-40+).
            "inset-x-3 bottom-[calc(5rem+env(safe-area-inset-bottom))]",
            // Wider: a pill bottom left, clear of the launcher on the right.
            "sm:inset-x-auto sm:bottom-5 sm:left-5 sm:max-w-[calc(100vw-7.5rem)] sm:rounded-full md:bottom-6 md:left-6",
          ].join(" ")}
          data-testid="lang-switch-notice"
        >
          <div className="flex items-center gap-2 sm:gap-3">
            <Globe className="hidden h-4 w-4 shrink-0 text-gray-50 sm:block" aria-hidden />
            <p className="m-0 flex-1 text-[0.875rem] leading-snug text-gray-70">Esta página se muestra en español.</p>
            <button
              type="button"
              onClick={english}
              lang="en"
              className="btn btn-primary-sm h-11 shrink-0 md:h-10"
              data-testid="lang-switch-english"
            >
              <span className="hidden sm:inline">View in English</span>
              <span className="sm:hidden">English</span>
            </button>
            <button
              type="button"
              onClick={keep}
              aria-label="Cerrar"
              className="icon-btn h-11 w-11 text-gray-50 transition-colors hover:bg-gray-5 hover:text-ink md:h-10 md:w-10"
              data-testid="lang-switch-close"
            >
              <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
                <path d="M4 4l8 8M12 4l-8 8" />
              </svg>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
