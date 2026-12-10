import React from "react";
import { motion, AnimatePresence } from "framer-motion";

export interface DeckScene {
  id: string;
  render: (helpers: {
    next: () => void;
    prev: () => void;
    index: number;
    lang: "en" | "es";
  }) => React.ReactNode;
}

export default function PresentationShell({
  scenes,
  clientName,
  clientLogo,
  language,
  onLanguageChange,
}: {
  scenes: DeckScene[];
  clientName: string;
  clientLogo?: {
    src: string;
    alt: string;
  };
  language?: "en" | "es";
  onLanguageChange?: (lang: "en" | "es") => void;
}) {
  const [index, setIndex] = React.useState(0);
  const [dir, setDir] = React.useState(1);
  const mainRef = React.useRef<HTMLElement>(null);
  const touchRef = React.useRef<{ x: number; y: number } | null>(null);

  const go = React.useCallback(
    (n: number) => {
      const clamped = Math.max(0, Math.min(scenes.length - 1, n));
      setIndex((cur) => {
        if (clamped === cur) return cur;
        setDir(clamped > cur ? 1 : -1);
        return clamped;
      });
      mainRef.current?.scrollTo({ top: 0 });
    },
    [scenes.length],
  );
  const next = React.useCallback(() => go(index + 1), [go, index]);
  const prev = React.useCallback(() => go(index - 1), [go, index]);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touchRef.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchRef.current;
    touchRef.current = null;
    if (!start) return;
    const target = e.target as HTMLElement;
    if (target.closest("button, a, input, textarea, select")) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (dx < 0) next();
      else prev();
    }
  };

  const scene = scenes[index];

  return (
    <div lang={language} className="fixed inset-0 bg-suply-off-white flex flex-col overflow-hidden">
      {/* Progress segments */}
      <div className="flex gap-1 px-4 pt-3 shrink-0" aria-hidden="true" data-testid="progress-bar">
        {scenes.map((s, i) => (
          <div key={s.id} className="flex-1 h-[3px] rounded-full bg-suply-black/10 overflow-hidden">
            <motion.div
              className="h-full bg-suply-black"
              initial={false}
              animate={{ width: i <= index ? "100%" : "0%" }}
              transition={{ duration: 0.35 }}
            />
          </div>
        ))}
      </div>

      {/* Top bar */}
      <div className={`flex items-center justify-between px-4 lg:px-8 py-3 shrink-0 ${onLanguageChange ? "flex-wrap gap-x-3 gap-y-2" : ""}`}>
        <a href="/" data-testid="link-home">
          <img src="/logo_white (1).png" alt="Suply" className="h-[22px] w-auto" style={{ filter: "invert(1)" }} />
        </a>
        {clientLogo ? (
          <img
            src={clientLogo.src}
            alt={clientLogo.alt}
            className="h-[18px] sm:h-[22px] w-auto max-w-[96px] sm:max-w-[140px] object-contain"
            data-testid="image-client-logo"
          />
        ) : (
          <span className="font-display text-[11px] tracking-[0.18em] text-suply-black/40 uppercase hidden sm:block" data-testid="text-client-name">
            {clientName}
          </span>
        )}
        <div className="flex items-center gap-4">
          {language && onLanguageChange && (
            <div className="flex items-center gap-1 font-sans text-[11px] font-bold tracking-wide uppercase mr-2 border border-suply-black/10 rounded-full px-2 py-1 bg-suply-white">
              <button
                type="button"
                data-testid="button-lang-es"
                onClick={() => onLanguageChange("es")}
                aria-label="Mostrar presentación en español"
                aria-pressed={language === "es"}
                className={`transition-colors px-2 py-0.5 rounded-[4px] cursor-pointer ${language === "es" ? "bg-suply-black text-suply-white" : "text-suply-black/40 hover:text-suply-black/80"}`}
              >
                ES
              </button>
              <button
                type="button"
                data-testid="button-lang-en"
                onClick={() => onLanguageChange("en")}
                aria-label="Show presentation in English"
                aria-pressed={language === "en"}
                className={`transition-colors px-2 py-0.5 rounded-[4px] cursor-pointer ${language === "en" ? "bg-suply-black text-suply-white" : "text-suply-black/40 hover:text-suply-black/80"}`}
              >
                EN
              </button>
            </div>
          )}

          <div className="flex items-center gap-2">
            <span className="font-display text-[12px] tracking-[0.12em] text-suply-black/50 mr-1" data-testid="text-slide-count">
              {index + 1} / {scenes.length}
            </span>
            <button
              type="button"
              onClick={prev}
              disabled={index === 0}
              data-testid="button-prev"
              aria-label={language === "es" ? "Diapositiva anterior" : "Previous slide"}
              className="w-9 h-9 rounded-[10px] border border-suply-black/15 flex items-center justify-center text-suply-black disabled:opacity-25 hover:bg-suply-black hover:text-suply-white transition-colors cursor-pointer"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M9 2L4 7L9 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              type="button"
              onClick={next}
              disabled={index === scenes.length - 1}
              data-testid="button-next"
              aria-label={language === "es" ? "Siguiente diapositiva" : "Next slide"}
              className="w-9 h-9 rounded-[10px] border border-suply-black/15 flex items-center justify-center text-suply-black disabled:opacity-25 hover:bg-suply-black hover:text-suply-white transition-colors cursor-pointer"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M5 2L10 7L5 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Scene */}
      <main
        ref={mainRef}
        className="flex-1 overflow-y-auto overflow-x-hidden relative"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <AnimatePresence mode="wait" initial={false} custom={dir}>
          <motion.div
            key={scene.id}
            custom={dir}
            initial={{ opacity: 0, x: dir * 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: dir * -30 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="min-h-full flex flex-col"
          >
            {scene.render({ next, prev, index, lang: language || "en" })}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
