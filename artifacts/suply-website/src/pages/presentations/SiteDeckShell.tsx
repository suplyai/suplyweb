import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Wordmark } from "@/components/site/Logo";
import { EASE_EXPO } from "@/components/site/motion";
import { Arrow, buttonClass } from "@/components/site/primitives";
import { cn } from "@/lib/utils";

/*
 * A deck shell in the redesigned site's style: white, sage and ink slides, the
 * one-colour wordmark, the site's type scale. Decks that use it render outside
 * the .suply-legacy wrapper (see SITE_STYLED_DECKS in registry.ts).
 *
 * Arrow keys, Page Up/Down, swipes and the two round buttons move between
 * slides. A thin bar along the top shows how far through the deck you are.
 */

export type SlideTone = "light" | "soft" | "dark";

export interface SiteSlide {
  id: string;
  /** Read out to screen readers when the slide changes. */
  label: string;
  tone?: SlideTone;
  render: () => React.ReactNode;
}

const TONE: Record<SlideTone, string> = {
  light: "bg-white text-ink",
  soft: "bg-sage-5 text-ink",
  dark: "bg-ink text-white on-dark",
};

function Chevron({ dir }: { dir: "prev" | "next" }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden className="h-4 w-4">
      <path
        d={dir === "prev" ? "M10 3 5 8l5 5" : "M6 3l5 5-5 5"}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="square"
      />
    </svg>
  );
}

/** Hide the site's chat button and page scroll bar while a deck or its gate is
 *  on screen (see html[data-deck] in index.css). */
function useDeckChrome() {
  React.useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-deck", "");
    return () => root.removeAttribute("data-deck");
  }, []);
}

/** The access-code gate for a site-styled deck: white, the one-colour wordmark,
 *  a pill field and button. PresentationPage owns the state and the request. */
export function SiteDeckGate({
  title,
  language,
  copy,
  password,
  onPasswordChange,
  onSubmit,
  busy,
  error,
}: {
  title: string;
  language: "en" | "es";
  copy: { description: string; accessCode: string; enter: string; checking: string };
  password: string;
  onPasswordChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  busy: boolean;
  error: string | null;
}) {
  useDeckChrome();
  return (
    <>
      <meta name="robots" content="noindex" />
      <div className="fixed inset-0 flex flex-col bg-white text-ink" lang={language}>
        <header className="flex h-16 shrink-0 items-center px-5 md:h-20 md:px-10">
          <a href="/" aria-label="Suply home">
            <Wordmark className="h-[1.25rem] md:h-[1.4rem]" title="" />
          </a>
        </header>
        <div className="container-x flex flex-1 items-center pb-20">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE_EXPO }}
            className="w-full max-w-[34rem]"
          >
            <h1 className="type-h2">{title}</h1>
            <p className="text-l-body mt-4 text-gray-60">{copy.description}</p>
            <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-3 sm:flex-row">
              <label className="sr-only" htmlFor="deck-access-code">
                {copy.accessCode}
              </label>
              <input
                id="deck-access-code"
                type="password"
                inputMode="numeric"
                autoComplete="one-time-code"
                autoFocus
                value={password}
                onChange={(e) => onPasswordChange(e.target.value)}
                placeholder={copy.accessCode}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? "deck-access-error" : undefined}
                className="h-12 w-full min-w-0 rounded-full border border-gray-30 bg-white px-5 text-base text-ink outline-none transition-colors placeholder:text-gray-40 focus:border-ink sm:flex-1"
              />
              <button
                type="submit"
                disabled={busy}
                className={buttonClass("primary", "h-12 shrink-0 justify-center px-6 disabled:opacity-50")}
              >
                <span>{busy ? copy.checking : copy.enter}</span>
                <Arrow />
              </button>
            </form>
            {error && (
              <p id="deck-access-error" className="text-body mt-4 text-error-deep" role="alert">
                {error}
              </p>
            )}
          </motion.div>
        </div>
      </div>
    </>
  );
}

export default function SiteDeckShell({ slides, title }: { slides: SiteSlide[]; title: string }) {
  const [index, setIndex] = React.useState(0);
  const [dir, setDir] = React.useState(1);
  const mainRef = React.useRef<HTMLElement>(null);
  const touchRef = React.useRef<{ x: number; y: number } | null>(null);

  const go = React.useCallback(
    (n: number) => {
      const target = Math.max(0, Math.min(slides.length - 1, n));
      setIndex((cur) => {
        if (target === cur) return cur;
        setDir(target > cur ? 1 : -1);
        return target;
      });
      mainRef.current?.scrollTo({ top: 0 });
    },
    [slides.length],
  );
  const next = React.useCallback(() => go(index + 1), [go, index]);
  const prev = React.useCallback(() => go(index - 1), [go, index]);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowRight" || e.key === "PageDown") {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        prev();
      } else if (e.key === "Home") {
        go(0);
      } else if (e.key === "End") {
        go(slides.length - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, go, slides.length]);

  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touchRef.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchRef.current;
    touchRef.current = null;
    if (!start) return;
    if ((e.target as HTMLElement).closest("button, a, input, textarea, select")) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (dx < 0) next();
      else prev();
    }
  };

  useDeckChrome();

  const slide = slides[index];
  const tone = slide.tone ?? "light";
  const dark = tone === "dark";
  const navButton = cn(
    "grid h-10 w-10 place-items-center rounded-full border transition-colors disabled:pointer-events-none disabled:opacity-25",
    dark ? "border-white/25 text-white hover:bg-white hover:text-ink" : "border-ink/15 text-ink hover:bg-ink hover:text-white",
  );

  return (
    <div
      lang="en"
      role="region"
      aria-roledescription="carousel"
      aria-label={title}
      className={cn("fixed inset-0 flex flex-col overflow-hidden transition-colors duration-500", TONE[tone])}
    >
      <div className={cn("h-[2px] w-full shrink-0", dark ? "bg-white/15" : "bg-ink/10")} aria-hidden>
        <motion.div
          className={cn("h-full", dark ? "bg-white" : "bg-ink")}
          initial={false}
          animate={{ width: `${((index + 1) / slides.length) * 100}%` }}
          transition={{ duration: 0.5, ease: EASE_EXPO }}
        />
      </div>

      <header className="flex h-16 shrink-0 items-center justify-between px-5 md:h-20 md:px-10">
        <a href="/" aria-label="Suply home" data-testid="link-home">
          <Wordmark className="h-[1.25rem] md:h-[1.4rem]" title="" />
        </a>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={prev}
            disabled={index === 0}
            aria-label="Previous slide"
            data-testid="button-prev"
            className={navButton}
          >
            <Chevron dir="prev" />
          </button>
          <button
            type="button"
            onClick={next}
            disabled={index === slides.length - 1}
            aria-label="Next slide"
            data-testid="button-next"
            className={navButton}
          >
            <Chevron dir="next" />
          </button>
        </div>
      </header>

      <p className="sr-only" aria-live="polite">
        {`Slide ${index + 1} of ${slides.length}: ${slide.label}`}
      </p>

      <main
        ref={mainRef}
        className="relative flex-1 overflow-y-auto overflow-x-hidden"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <AnimatePresence mode="wait" initial={false} custom={dir}>
          <motion.div
            key={slide.id}
            custom={dir}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.45, ease: EASE_EXPO }}
            className="flex min-h-full flex-col"
            data-testid={`slide-${slide.id}`}
          >
            {slide.render()}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
