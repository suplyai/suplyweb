import React from "react";
import { motion } from "framer-motion";
import { deckRegistry, SITE_STYLED_DECKS } from "./registry";
import { SiteDeckGate } from "./SiteDeckShell";
import { PresentationConfigContext, type PilotConfig } from "./PresentationConfigContext";
import NotFound from "@/pages/not-found";
import { PresentationLanguageContext, type PresentationLanguage } from "./PresentationLanguageContext";

type Status =
  | { state: "checking" }
  | { state: "missing" }
  | { state: "locked"; title: string; componentKey: string }
  | { state: "unlocked"; title: string; componentKey: string };

type AccessLanguage = "en" | "es";
type ErrorKey = "required" | "incorrectPassword" | "genericError";

const accessCopy: Record<
  AccessLanguage,
  {
    description: string;
    accessCode: string;
    enter: string;
    checking: string;
    required: string;
    incorrectPassword: string;
    genericError: string;
    unavailable: string;
    preparedBy: string;
  }
> = {
  en: {
    description:
      "This presentation is password protected. Enter the access code you were given to continue.",
    accessCode: "Access code",
    enter: "Enter",
    checking: "Checking…",
    required: "Enter your access code to continue.",
    incorrectPassword: "Incorrect password. Try again.",
    genericError: "Something went wrong. Please try again.",
    unavailable: "This presentation is not available yet.",
    preparedBy: "Prepared by Suply · suply.ai",
  },
  es: {
    description:
      "Esta presentación está protegida con un código de acceso. Ingrese el código que recibió para continuar.",
    accessCode: "Código de acceso",
    enter: "Ingresar",
    checking: "Validando…",
    required: "Ingrese su código de acceso para continuar.",
    incorrectPassword: "El código no es correcto. Inténtelo de nuevo.",
    genericError: "Ocurrió un problema. Inténtelo de nuevo.",
    unavailable: "Esta presentación aún no está disponible.",
    preparedBy: "Preparado por Suply · suply.ai",
  },
};


/** Decks and their gates keep the original site's styles; an unknown slug falls
 *  through to the redesigned 404 page, outside this wrapper. */
function legacy(node: React.ReactNode) {
  return <div className="suply-legacy">{node}</div>;
}

export default function PresentationPage({ slug }: { slug: string }) {
  const normalized = slug.toLowerCase();
  const storageKey = `suply-presentation-${normalized}`;
  const [status, setStatus] = React.useState<Status>({ state: "checking" });
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<ErrorKey | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [language, setLanguage] = React.useState<AccessLanguage>("en");
  const [unlockedAccessCode, setUnlockedAccessCode] = React.useState<string | null>(null);
  // Pilot config loaded from meta (for data-driven decks)
  const [pilotConfig, setPilotConfig] = React.useState<PilotConfig | null>(null);
  const isPalmarReview = normalized === "palmar-review";
  const languageStorageKey = `${storageKey}-language`;
  const changeLanguage = React.useCallback((next: PresentationLanguage) => {
    setLanguage(next);
    setError(null);
    if (isPalmarReview) {
      try { sessionStorage.setItem(languageStorageKey, next); } catch { /* Optional session preference. */ }
    }
  }, [isPalmarReview, languageStorageKey]);

  React.useEffect(() => {
    document.documentElement.lang = isPalmarReview && language === "es" ? "es-EC" : language;
    window.dispatchEvent(
      new CustomEvent<AccessLanguage>("suply-language-change", {
        detail: language,
      }),
    );
  }, [language, isPalmarReview]);

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/presentations/${normalized}/meta`);
        if (res.status === 404) {
          if (!cancelled) setStatus({ state: "missing" });
          return;
        }
        const data = await res.json();
        if (cancelled) return;
        let preferredLanguage: string | null = null;
        if (isPalmarReview) {
          try { preferredLanguage = sessionStorage.getItem(languageStorageKey); } catch { /* Optional session preference. */ }
        }
        setLanguage(preferredLanguage === "en" || preferredLanguage === "es"
          ? preferredLanguage
          : data.language === "es" ? "es" : "en");

        // Store config if this is a data-driven Suply deck.
        if (data.deckType === "pilot" || data.deckType === "proposal") {
          setPilotConfig({
            customerName: data.customerName ?? "",
            commodity: data.commodity ?? null,
            industry: data.industry ?? null,
            accountManagerName: data.accountManagerName ?? null,
            logoUrl: data.logoUrl ?? null,
            coverImageUrl: data.coverImageUrl ?? null,
            deviceCount: data.deviceCount ?? 5,
            focusMode: (data.focusMode ?? "air") as "air" | "sea" | "road",
            language: (data.language ?? "es") as "en" | "es",
          });
        }

        // Re-validate any cached unlock with the server (revisit: true
        // skips open logging). Never trust the cache by itself.
        let unlocked = false;
        try {
          const cached = sessionStorage.getItem(storageKey);
          if (cached) {
            const { password: cachedPassword } = JSON.parse(cached) as {
              password?: string;
            };
            if (cachedPassword) {
              const check = await fetch(
                `/api/presentations/${normalized}/unlock`,
                {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    password: cachedPassword,
                    revisit: true,
                  }),
                },
              );
              const checkData = await check.json();
              if (check.ok && checkData.ok && !cancelled) {
                setStatus({
                  state: "unlocked",
                  title: checkData.title,
                  componentKey: checkData.componentKey,
                });
                setUnlockedAccessCode(cachedPassword);
                unlocked = true;
              }
            }
          }
        } catch {
          /* treat as locked */
        }
        if (!unlocked) {
          sessionStorage.removeItem(storageKey);
          if (!cancelled) {
            setStatus({
              state: "locked",
              title: data.title,
              componentKey: data.componentKey,
            });
          }
        }
      } catch {
        if (!cancelled) setStatus({ state: "missing" });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [normalized, storageKey, isPalmarReview, languageStorageKey]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!password.trim()) {
      setError("required");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/presentations/${normalized}/unlock`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: password.trim() }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        sessionStorage.setItem(
          storageKey,
          JSON.stringify({ password: password.trim() }),
        );
        setStatus({
          state: "unlocked",
          title: data.title,
          componentKey: data.componentKey,
        });
        setUnlockedAccessCode(password.trim());
      } else {
        setError(
          data.error === "Incorrect password"
            ? "incorrectPassword"
            : "genericError",
        );
      }
    } catch {
      setError("genericError");
    } finally {
      setBusy(false);
    }
  };

  if (status.state === "checking") {
    return legacy(
      <>
        <meta name="robots" content="noindex" />
        <div className="fixed inset-0 bg-suply-black" />
      </>
    );
  }
  if (status.state === "missing") {
    return <NotFound />;
  }
  if (status.state === "unlocked") {
    const Deck = deckRegistry[status.componentKey];
    if (!Deck) {
      return legacy(
        <>
          <meta name="robots" content="noindex" />
          <div className="fixed inset-0 bg-suply-black text-suply-white flex items-center justify-center p-8">
            <p className="font-sans text-[16px] text-suply-white/70">
              {accessCopy[language].unavailable}
            </p>
          </div>
        </>
      );
    }
    const siteStyled = SITE_STYLED_DECKS.has(status.componentKey);
    const wrap = siteStyled ? (node: React.ReactNode) => <>{node}</> : legacy;
    return wrap(
      <>
        <meta name="robots" content="noindex" />
        <React.Suspense
          fallback={<div className={`fixed inset-0 ${siteStyled ? "bg-ink" : "bg-suply-off-white"}`} />}
        >
          <PresentationConfigContext.Provider
            value={
              pilotConfig
                ? {
                    ...pilotConfig,
                    presentationSlug: normalized,
                    accessCode: unlockedAccessCode,
                  }
                : null
            }
          >
            <PresentationLanguageContext.Provider value={{ language, setLanguage: changeLanguage }}>
              <Deck />
            </PresentationLanguageContext.Provider>
          </PresentationConfigContext.Provider>
        </React.Suspense>
      </>
    );
  }

  // Locked: password gate
  const copy = accessCopy[language];
  const displayTitle = isPalmarReview
    ? language === "es" ? "Suply + Palmar — Resultados del piloto" : "Suply + Palmar — Pilot Review"
    : status.title;
  if (SITE_STYLED_DECKS.has(status.componentKey)) {
    return (
      <SiteDeckGate
        title={displayTitle}
        language={language}
        copy={copy}
        password={password}
        onPasswordChange={setPassword}
        onSubmit={submit}
        busy={busy}
        error={error ? copy[error] : null}
      />
    );
  }
  return legacy(
    <>
      <meta name="robots" content="noindex" />
      <div className="fixed inset-0 bg-suply-black text-suply-white flex flex-col">
        <div className="px-6 lg:px-10 py-6 flex items-center justify-between gap-4">
          <a href="/">
            <img
              src="/logo_white (1).png"
              alt="Suply"
              className="h-[26px] w-auto"
            />
          </a>
          {isPalmarReview ? (
            <div className="flex items-center gap-1 rounded-full border border-suply-white/25 p-1" role="group" aria-label={language === "es" ? "Idioma de la presentación" : "Presentation language"}>
              {(["en", "es"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  data-testid={`button-gate-lang-${option}`}
                  aria-pressed={language === option}
                  lang={option === "es" ? "es-EC" : "en"}
                  onClick={() => changeLanguage(option)}
                  className={`rounded-full px-3 py-2 text-[13px] font-semibold transition-colors ${language === option ? "bg-suply-mint text-suply-black" : "text-suply-white/75 hover:text-suply-white"}`}
                >
                  {option === "en" ? "English" : "Español"}
                </button>
              ))}
            </div>
          ) : <button
            type="button"
            onClick={() => {
              setLanguage(language === "es" ? "en" : "es");
              setError(null);
            }}
            className="font-sans text-[13px] text-suply-white/65 underline underline-offset-4 hover:text-suply-mint transition-colors"
            aria-label={
              language === "es" ? "Cambiar a inglés" : "Switch to Spanish"
            }
          >
            {language === "es" ? "English" : "Español"}
          </button>}
        </div>
        <div className="flex-1 flex items-center justify-center px-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="w-full max-w-[520px]"
          >
            <h1 className="font-display font-extrabold uppercase leading-[1.02] text-[clamp(30px,5.5vw,48px)] mb-4">
              {displayTitle}
            </h1>
            <p className="text-suply-white/60 text-[15px] leading-[1.6] mb-8">
              {copy.description}
            </p>
            <form onSubmit={submit} className="flex flex-col sm:flex-row gap-3">
              <input
                type="password"
                inputMode="numeric"
                autoComplete="one-time-code"
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={copy.accessCode}
                className="flex-1 bg-suply-white/10 border border-suply-white/20 rounded-[12px] px-5 py-3.5 font-sans text-[16px] text-suply-white placeholder:text-suply-white/35 outline-none focus:border-suply-mint transition-colors"
              />
              <button
                type="submit"
                disabled={busy}
                className="bg-suply-mint text-suply-black font-sans font-semibold text-[14px] rounded-[12px] px-7 py-3.5 hover:bg-suply-mint/85 transition-colors disabled:opacity-40"
              >
                {busy ? copy.checking : copy.enter}
              </button>
            </form>
            {error && (
              <p
                className="mt-4 text-[14px] font-sans text-red-400"
                role="alert"
              >
                {copy[error]}
              </p>
            )}
          </motion.div>
        </div>
        <div className="px-6 lg:px-10 py-6">
          <p className="text-suply-white/30 text-[12px] font-sans">
            {copy.preparedBy}
          </p>
        </div>
      </div>
    </>
  );
}
