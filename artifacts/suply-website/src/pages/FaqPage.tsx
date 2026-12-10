import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { getFaqCategories, type FaqCategory } from "../data/faq";
import type { Lang } from "../i18n/translations";
import { Helmet } from "react-helmet-async";
import { routeMeta } from "../routeMeta";
import { Layout, PageHero, stripArrow } from "@/components/site/Layout";
import { ButtonLink } from "@/components/site/primitives";
import { EASE, EASE_EXPO, Reveal } from "@/components/site/motion";
import { scrollToTarget } from "@/components/site/SmoothScroll";
import { Accordion } from "@/components/explainers/Accordion";
import { stickyTop, useHeaderVisible } from "@/hooks/useHeaderVisible";
import { cn } from "@/lib/utils";

const UI = {
  en: {
    label: "FAQ",
    headline: "Common questions.",
    sub: "Cold chain visibility, real-time monitoring, shipment intelligence and AI-agent integration through MCP and REST APIs — your questions answered.",
    allLabel: "All",
    bookCta: "Book a call →",
    ctaHeadline: "Still have questions?",
    ctaSub: "We're a small team. You'll talk directly to the people who built this.",
    bookLabel: "Book a 30-min call →",
    emailLabel: "hello@suply.ai",
    termsLabel: "Terms",
    privacyLabel: "Privacy",
    backLabel: "Back to site",
  },
  es: {
    label: "FAQ",
    headline: "Preguntas frecuentes.",
    sub: "Visibilidad de cadena de frío, monitoreo en tiempo real, inteligencia de envíos e integración con agentes de IA mediante MCP y APIs REST — respuestas a sus preguntas.",
    allLabel: "Todo",
    bookCta: "Reservar llamada →",
    ctaHeadline: "¿Aún tiene preguntas?",
    ctaSub: "Somos un equipo pequeño. Hablará directamente con las personas que construyeron esto.",
    bookLabel: "Reservar una llamada de 30 min →",
    emailLabel: "hello@suply.ai",
    termsLabel: "Términos",
    privacyLabel: "Privacidad",
    backLabel: "Volver al sitio",
  },
} as const;

const CAL_URL = "https://cal.com/suply/30min";

type UiCopy = (typeof UI)[Lang];

interface FaqPageProps {
  lang?: Lang;
}

/** Category filter as a vertical list with a sliding marker (desktop). */
function CategoryList({
  categories,
  active,
  onSelect,
  allLabel,
  label,
}: {
  categories: FaqCategory[];
  active: string | null;
  onSelect: (slug: string | null) => void;
  allLabel: string;
  label: string;
}) {
  const reduced = useReducedMotion();
  const entries: { slug: string | null; label: string }[] = [
    { slug: null, label: allLabel },
    ...categories.map((c) => ({ slug: c.slug, label: c.label })),
  ];
  return (
    <nav aria-label={label}>
      <ul className="border-l border-gray-20">
        {entries.map((e) => {
          const isActive = active === e.slug;
          return (
            <li key={e.slug ?? "all"} className="relative">
              {isActive && (
                <motion.span
                  layoutId="faq-category-marker"
                  aria-hidden
                  className="absolute -left-px bottom-1 top-1 w-[2px] rounded-full bg-ink"
                  transition={reduced ? { duration: 0 } : { duration: 0.5, ease: EASE_EXPO }}
                />
              )}
              <button
                type="button"
                aria-pressed={isActive}
                onClick={() => onSelect(e.slug)}
                className={cn(
                  "flex min-h-10 w-full items-center py-1.5 pl-5 text-left text-[0.9375rem] leading-[1.35] transition-colors duration-300",
                  isActive ? "text-ink" : "text-gray-50 hover:text-ink",
                )}
              >
                <span>{e.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Category filter as a horizontal row of chips (mobile and tablet). */
function CategoryChips({
  categories,
  active,
  onSelect,
  allLabel,
  label,
}: {
  categories: FaqCategory[];
  active: string | null;
  onSelect: (slug: string | null) => void;
  allLabel: string;
  label: string;
}) {
  const entries: { slug: string | null; label: string }[] = [
    { slug: null, label: allLabel },
    ...categories.map((c) => ({ slug: c.slug, label: c.label })),
  ];
  return (
    <nav aria-label={label}>
      <div
        className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:-mx-6 md:px-6"
        style={{
          maskImage: "linear-gradient(to right, #000 86%, transparent)",
          WebkitMaskImage: "linear-gradient(to right, #000 86%, transparent)",
        }}
        data-lenis-prevent
      >
        {entries.map((e) => (
          <button
            key={e.slug ?? "all"}
            type="button"
            aria-pressed={active === e.slug}
            onClick={() => onSelect(e.slug)}
            className="chip min-h-11 shrink-0 whitespace-nowrap px-4"
          >
            {e.label}
          </button>
        ))}
        <span aria-hidden className="w-8 shrink-0" />
      </div>
    </nav>
  );
}

/** "Still have questions?" with a photo, beside the questions on desktop. */
function ContactCard({ u, className }: { u: UiCopy; className?: string }) {
  return (
    <div className={cn("relative overflow-hidden rounded-[1.5rem] bg-ink text-white", className)}>
      <div className="relative aspect-[16/10] overflow-hidden md:aspect-[16/9] lg:aspect-[16/11]">
        <img
          src="/kenyafem.webp"
          alt=""
          loading="lazy"
          className="absolute inset-0 h-full w-full scale-[1.02] object-cover object-[50%_22%] transition-transform duration-[1.2s] ease-brand group-hover:scale-105"
        />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-ink/0 via-ink/0 to-ink" />
      </div>
      <div className="relative -mt-10 p-6 pt-0 md:p-7 md:pt-0">
        <h2 className="type-h3">{u.ctaHeadline}</h2>
        <p className="text-body mt-3 text-white/70">{u.ctaSub}</p>
        <div className="mt-6 flex flex-wrap gap-2.5">
          <ButtonLink
            href={CAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            variant="light"
            className="min-h-11"
          >
            {stripArrow(u.bookLabel)}
          </ButtonLink>
          <a href="mailto:hello@suply.ai" className="btn btn-ghost-sm min-h-11">
            {u.emailLabel}
          </a>
        </div>
      </div>
    </div>
  );
}

export default function FaqPage({ lang = "en" }: FaqPageProps) {
  const u = UI[lang];
  const meta = routeMeta[lang === "es" ? "/es/faq" : "/faq"];
  const categories = getFaqCategories(lang);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [openItem, setOpenItem] = useState<string | null>(null);
  const headerVisible = useHeaderVisible();
  const reduced = useReducedMotion();
  const listRef = useRef<HTMLDivElement>(null);

  const filtered = activeCategory
    ? categories.filter(c => c.slug === activeCategory)
    : categories;

  function toggleItem(key: string) {
    setOpenItem(prev => (prev === key ? null : key));
  }

  function selectCategory(slug: string | null) {
    setActiveCategory(slug);
    setOpenItem(null);
    // If the reader is part-way down a long list, bring the new list's top into view.
    const el = listRef.current;
    if (el && el.getBoundingClientRect().top < 0) {
      const chipsOffset = window.matchMedia("(min-width: 992px)").matches ? 0 : 72;
      scrollToTarget(el, -(88 + chipsOffset));
    }
  }

  return (
    <Layout lang={lang}>
      <Helmet>
      <html lang={lang} />
      <title>{meta.title}</title>
      <meta
        name="description"
        content={meta.description}
      />
      <link rel="canonical" href={meta.canonical} />
      {meta.hreflang?.map(h => <link key={h.lang} rel="alternate" hrefLang={h.lang} href={h.href} />)}
      <meta property="og:title" content={meta.ogTitle} />
      <meta property="og:description" content={meta.ogDescription} />
      <meta property="og:url" content={meta.ogUrl} />
      <meta property="og:locale" content={meta.ogLocale} />
      <meta property="og:image" content={meta.ogImage} />
      <meta name="twitter:title" content={meta.ogTitle} />
      <meta name="twitter:description" content={meta.ogDescription} />
      <meta name="twitter:image" content={meta.ogImage} />
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: categories.flatMap(cat =>
            cat.items.map(item => ({
              "@type": "Question",
              name: item.q,
              acceptedAnswer: { "@type": "Answer", text: item.a },
            }))
          ),
        })}
      </script>
      </Helmet>
      <PageHero title={u.headline} intro={u.sub} />

      <section className="pb-24 md:pb-36">
        <div className="container-x">
          {/* Category chips, pinned under the header on small screens */}
          <div
            className="sticky z-20 -mx-4 mb-6 border-b border-gray-10 bg-white/90 px-4 py-3 backdrop-blur-md transition-[top] duration-500 ease-expo md:-mx-6 md:px-6 lg:hidden"
            style={{ top: stickyTop(headerVisible) }}
          >
            <CategoryChips
              categories={categories}
              active={activeCategory}
              onSelect={selectCategory}
              allLabel={u.allLabel}
              label={u.label}
            />
          </div>

          <div className="grid gap-16 lg:grid-cols-12 lg:gap-8">
            <aside className="hidden lg:col-span-4 lg:block xl:col-span-4">
              <div
                className="transition-[top] duration-500 ease-expo [@media(min-height:760px)]:sticky"
                style={{ top: stickyTop(headerVisible, "2rem") }}
              >
                <Reveal y={16}>
                  <CategoryList
                    categories={categories}
                    active={activeCategory}
                    onSelect={selectCategory}
                    allLabel={u.allLabel}
                    label={u.label}
                  />
                </Reveal>
                <Reveal delay={0.1} y={16}>
                  <ContactCard u={u} className="group mt-10 max-w-[24rem]" />
                </Reveal>
              </div>
            </aside>

            <div ref={listRef} className="min-w-0 lg:col-span-8 lg:pl-6 xl:pl-12">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeCategory ?? "all"}
                  initial={reduced ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduced ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.4, ease: EASE }}
                  className="flex flex-col gap-16 md:gap-20"
                >
                  {filtered.map(cat => (
                    <section key={cat.slug} aria-labelledby={`faq-cat-${cat.slug}`}>
                      <h2 id={`faq-cat-${cat.slug}`} className="type-h3 mb-4 md:mb-6">
                        {cat.label}
                      </h2>
                      <Accordion
                        items={cat.items.map((item, idx) => ({
                          id: `faq-answer-${cat.slug}-${idx}`,
                          question: item.q,
                          answer: item.a,
                          link: item.link,
                        }))}
                        openId={openItem}
                        onToggle={toggleItem}
                        headingLevel={3}
                      />
                    </section>
                  ))}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <ContactCard u={u} className="mt-20 lg:hidden" />
        </div>
      </section>
    </Layout>
  );
}
