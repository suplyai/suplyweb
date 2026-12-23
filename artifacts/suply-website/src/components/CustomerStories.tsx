import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { useLang } from "../i18n/LangContext";
import { cn } from "@/lib/utils";
import { CountUp, Reveal, SplitReveal } from "@/components/site/motion";
import { Arrow } from "@/components/site/primitives";
import { stripArrow } from "@/components/site/Layout";
import { STAT_LINE, STORY_STAT } from "../brief/stories";

/* Photography for each story, in the stories' order (i18n customerStories). */
const PHOTOS = [
  { src: "/pexels-kelly-6572479.jpg", position: "50% 50%" },
  { src: "/shrimp1.webp", position: "50% 50%" },
  { src: "/aircargol.webp", position: "62% 50%" },
  { src: "/truckhero.webp", position: "50% 50%" },
  { src: "/pexels-njeromin-12378286 (1).jpg", position: "40% 50%" },
  { src: "/pexels-nikita-grishin-128711293-10406140.jpg", position: "50% 62%" },
];

/* The order the carousel shows them in: money recovered first, then the rest. */
const DISPLAY_ORDER = [4, 5, 0, 3, 1, 2];

type Story = { commodity: string; route: string; outcomes: string[] };

/* ─── Slide ──────────────────────────────────────────────────────────────── */

function Stat({ value }: { value: string }) {
  const countable = /^[−-]?\d+%$/.test(value);
  return countable ? <CountUp value={value} /> : <span>{value}</span>;
}

function StorySlide({ story, i, statContext, lang }: { story: Story; i: number; statContext: string; lang: "en" | "es" }) {
  const ev = STORY_STAT[lang][i];
  const photo = PHOTOS[i];
  // The outcome that repeats the headline figure is left out: the stat card already says it.
  const [lead, ...rest] = story.outcomes.filter((_, j) => j !== STAT_LINE[i]);
  const long = (ev?.stat.length ?? 0) > 6;
  return (
    <div className="surface-panel grid h-full grid-cols-2 gap-2 bg-ink p-2 text-white md:gap-3 md:p-3 lg:grid-cols-12">
      {/* Story */}
      <article className="col-span-2 flex min-h-[22rem] flex-col rounded-[1.25rem] bg-gray-100 p-6 md:min-h-[30rem] md:rounded-[1.5rem] md:p-9 lg:col-span-6 lg:p-10">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-white px-3.5 py-2 text-sm font-medium leading-none text-ink">
            {story.commodity}
          </span>
          <span className="rounded-full border border-white/20 px-3.5 py-[0.4375rem] text-sm leading-none text-white/80">
            {story.route}
          </span>
        </div>
        <p className="mt-8 text-[1.75rem] leading-[1.1] tracking-[-0.03em] text-balance md:mt-10 md:text-[2.5rem] lg:text-[2.75rem]">
          {lead}
        </p>
        <ul className="mt-auto grid gap-4 border-t border-white/12 pt-5 text-[0.9375rem] leading-snug text-white/70 sm:grid-cols-2 md:pt-6">
          {rest.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>
      </article>

      {/* Stat */}
      <div className="flex min-h-[10rem] flex-col justify-between gap-6 rounded-[1.25rem] bg-sage-20 p-5 text-ink md:min-h-[13rem] md:rounded-[1.5rem] md:p-7 lg:col-span-3">
        <p className="text-[0.9375rem] font-medium text-sage-60">{statContext}</p>
        <p className={cn("tracking-[-0.04em] leading-[0.95]", long ? "text-[1.625rem] sm:text-[2.25rem] md:text-[2.5rem]" : "text-[2.5rem] sm:text-[3.25rem] md:text-[4rem]")}>
          {ev && <Stat value={ev.stat} />}
          {ev?.suffix && <span className="ml-2 text-xl tracking-[-0.02em] text-sage-60">{ev.suffix}</span>}
        </p>
      </div>

      {/* Photo */}
      <div className="relative overflow-hidden rounded-[1.25rem] bg-gray-80 md:rounded-[1.5rem] lg:col-span-3">
        <img
          src={photo.src}
          alt=""
          loading="lazy"
          decoding="async"
          draggable={false}
          style={{ objectPosition: photo.position }}
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>
    </div>
  );
}

/* ─── Section ────────────────────────────────────────────────────────────── */

/**
 * Customer results as a carousel of case cards: round arrow buttons, a
 * counter, and native swipe (scroll snap) on touch screens. Every story is in
 * the page, so nothing is hidden from search or from slow scripts.
 */
export function CustomerStories({ exclude = null, lead = null }: { exclude?: number | null; lead?: number | null } = {}) {
  const { t, lang } = useLang();
  const { statContexts } = t.customerStories;
  // On a tailored page the brief already tells the matching story: `exclude` leaves it out here.
  // `lead` puts the story closest to the visitor first.
  const stories = t.customerStories.stories
    .map((story, i) => ({ story, i }))
    .filter(({ i }) => i !== exclude)
    .sort((a, b) => DISPLAY_ORDER.indexOf(a.i) - DISPLAY_ORDER.indexOf(b.i))
    .sort((a, b) => Number(b.i === lead) - Number(a.i === lead));
  const reduce = useReducedMotion();
  const scroller = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const es = lang === "es";

  const slideAt = (i: number) => scroller.current?.children[i] as HTMLElement | undefined;

  const onScroll = useCallback(() => {
    const el = scroller.current;
    const first = slideAt(0);
    if (!el || !first) return;
    const step = (slideAt(1)?.offsetLeft ?? first.offsetLeft + first.offsetWidth) - first.offsetLeft;
    if (!step) return;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
    setIndex(atEnd ? stories.length - 1 : Math.round(el.scrollLeft / step));
  }, [stories.length]);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [onScroll]);

  const go = (i: number) => {
    const el = scroller.current;
    const target = slideAt(i);
    const first = slideAt(0);
    if (!el || !target || !first) return;
    el.scrollTo({ left: target.offsetLeft - first.offsetLeft, behavior: reduce ? "auto" : "smooth" });
  };

  const prevLabel = es ? "Historia anterior" : "Previous story";
  const nextLabel = es ? "Siguiente historia" : "Next story";

  return (
    <section id="customer-stories" className="section overflow-hidden bg-white" aria-labelledby="customer-stories-title">
      <div className="container-x">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-[48rem]">
            <SplitReveal as="h2" id="customer-stories-title" text={t.customerStories.headline} className="type-h1" />
          </div>
          <Reveal delay={0.15} className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => go(Math.max(0, index - 1))}
              disabled={index === 0}
              aria-label={prevLabel}
              aria-controls="customer-stories-track"
              className="icon-btn icon-btn-outline h-12 w-12 hover:bg-gray-5 md:h-14 md:w-14"
            >
              <Arrow className="h-4 w-4 rotate-180" />
            </button>
            <button
              type="button"
              onClick={() => go(Math.min(stories.length - 1, index + 1))}
              disabled={index === stories.length - 1}
              aria-label={nextLabel}
              aria-controls="customer-stories-track"
              className="icon-btn icon-btn-ink h-12 w-12 hover:bg-gray-80 disabled:bg-gray-30 md:h-14 md:w-14"
            >
              <Arrow className="h-4 w-4" />
            </button>
          </Reveal>
        </div>

        <Reveal delay={0.1} className="mt-12 md:mt-16">
          <div
            id="customer-stories-track"
            ref={scroller}
            role="region"
            aria-roledescription="carousel"
            aria-label={t.customerStories.headline}
            tabIndex={0}
            className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 md:-mx-6 md:scroll-px-6 md:gap-4 md:px-6 lg:mx-0 lg:scroll-px-0 lg:px-0"
          >
            {stories.map(({ story, i }, n) => (
              <div
                key={story.commodity}
                role="group"
                aria-roledescription="slide"
                aria-label={`${n + 1} / ${stories.length}`}
                className="w-[88%] shrink-0 snap-start md:w-[86%] lg:w-full"
              >
                <StorySlide story={story} i={i} statContext={statContexts[i]} lang={lang} />
              </div>
            ))}
          </div>
        </Reveal>

        {/* Progress */}
        <div className="mt-6 flex gap-1.5" aria-hidden>
          {stories.map(({ story }, n) => (
            <span
              key={story.commodity}
              className={cn(
                "h-1 rounded-full transition-all duration-500 ease-brand",
                n === index ? "w-8 bg-ink" : "w-4 bg-gray-20",
              )}
            />
          ))}
        </div>

        <p className="mt-10 max-w-[44rem] text-sm leading-relaxed text-gray-60 md:mt-12">
          {t.customerStories.note}{" "}
          <a
            href="https://cal.com/suply/30min"
            target="_blank"
            rel="noopener noreferrer"
            className="link-draw inline-flex items-center gap-1.5 whitespace-nowrap font-medium text-ink"
          >
            {stripArrow(t.customerStories.noteCta)}
            <Arrow className="h-3.5 w-3.5" />
          </a>
        </p>
      </div>
    </section>
  );
}
