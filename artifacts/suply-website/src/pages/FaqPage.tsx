import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getFaqCategories } from "../data/faq";
import type { Lang } from "../i18n/translations";
import { Helmet } from "react-helmet-async";
import { routeMeta } from "../routeMeta";

const UI = {
  en: {
    label: "FAQ",
    headline: "Common questions.",
    sub: "Cold chain visibility, Suply ECHO, shipment intelligence and AI-agent integration through MCP and REST APIs — your questions answered.",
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
    sub: "Visibilidad de cadena de frío, Suply ECHO, inteligencia de envíos e integración con agentes de IA mediante MCP y APIs REST — respuestas a tus preguntas.",
    allLabel: "Todo",
    bookCta: "Reservar llamada →",
    ctaHeadline: "¿Aún tienes preguntas?",
    ctaSub: "Somos un equipo pequeño. Hablarás directamente con las personas que construyeron esto.",
    bookLabel: "Reservar una llamada de 30 min →",
    emailLabel: "hello@suply.ai",
    termsLabel: "Términos",
    privacyLabel: "Privacidad",
    backLabel: "Volver al sitio",
  },
} as const;

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="16" height="16" viewBox="0 0 16 16" fill="none"
      className={`shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
    >
      <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function FadeUp({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay }}
    >
      {children}
    </motion.div>
  );
}

interface FaqPageProps {
  lang?: Lang;
}

export default function FaqPage({ lang = "en" }: FaqPageProps) {
  const u = UI[lang];
  const meta = routeMeta[lang === "es" ? "/es/faq" : "/faq"];
  const categories = getFaqCategories(lang);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [openItem, setOpenItem] = useState<string | null>(null);

  const filtered = activeCategory
    ? categories.filter(c => c.slug === activeCategory)
    : categories;

  function toggleItem(key: string) {
    setOpenItem(prev => (prev === key ? null : key));
  }

  const homeHref = lang === "es" ? "/es" : "/";
  const termsHref = lang === "es" ? "/terms" : "/terms";
  const privacyHref = lang === "es" ? "/privacy" : "/privacy";

  return (
    <>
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

      <div className="min-h-screen bg-suply-off-white">
        {/* Nav */}
        <nav className="w-full bg-suply-black px-[32px] md:px-[48px] lg:px-[80px] py-5 flex items-center justify-between">
          <a href={homeHref}>
            <img
              src="/logo_white (1).png"
              alt="Suply"
              className="h-[24px] w-auto"
              style={{ filter: "invert(1)" }}
            />
          </a>
          <a
            href="https://cal.com/suply/30min"
            target="_blank"
            rel="noopener noreferrer"
            className="font-sans font-semibold text-[13px] text-suply-white bg-suply-white/10 hover:bg-suply-white/20 transition-colors rounded-[8px] px-4 py-2"
          >
            {u.bookCta}
          </a>
        </nav>

        {/* Hero */}
        <div className="bg-suply-black px-[32px] md:px-[48px] lg:px-[80px] pt-16 pb-20">
          <div className="max-w-[860px] mx-auto">
            <FadeUp>
              <span className="section-label block mb-5 text-suply-white/40">{u.label}</span>
              <h1 className="font-display font-extrabold text-[40px] sm:text-[56px] lg:text-[72px] uppercase text-suply-white leading-[1.0] mb-5">
                {u.headline}
              </h1>
              <p className="text-suply-white/60 text-[16px] lg:text-[18px] leading-[1.7] max-w-[520px]">
                {u.sub}
              </p>
            </FadeUp>
          </div>
        </div>

        {/* Category pills */}
        <div className="sticky top-0 z-10 bg-suply-off-white/95 backdrop-blur border-b border-suply-black/8 px-[32px] md:px-[48px] lg:px-[80px] py-4">
          <div className="max-w-[860px] mx-auto flex gap-2 flex-wrap">
            <button
              onClick={() => { setActiveCategory(null); setOpenItem(null); }}
              className={`text-[12px] font-sans font-semibold tracking-[0.04em] rounded-full px-4 py-1.5 transition-colors ${
                activeCategory === null
                  ? "bg-suply-black text-suply-white"
                  : "bg-suply-black/8 text-suply-black/55 hover:bg-suply-black/14 hover:text-suply-black"
              }`}
            >
              {u.allLabel}
            </button>
            {categories.map(cat => (
              <button
                key={cat.slug}
                onClick={() => { setActiveCategory(cat.slug); setOpenItem(null); }}
                className={`text-[12px] font-sans font-semibold tracking-[0.04em] rounded-full px-4 py-1.5 transition-colors ${
                  activeCategory === cat.slug
                    ? "bg-suply-black text-suply-white"
                    : "bg-suply-black/8 text-suply-black/55 hover:bg-suply-black/14 hover:text-suply-black"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Questions */}
        <div className="px-[32px] md:px-[48px] lg:px-[80px] py-12 max-w-[860px] mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCategory ?? "all"}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col gap-12"
            >
              {filtered.map(cat => (
                <section key={cat.slug}>
                  <h2 className="font-display font-extrabold text-[13px] uppercase tracking-[0.12em] text-suply-black/35 mb-5">
                    {cat.label}
                  </h2>
                  <div className="flex flex-col divide-y divide-suply-black/8 border border-suply-black/8 rounded-[16px] bg-suply-white overflow-hidden">
                    {cat.items.map((item, idx) => {
                      const key = `${cat.slug}-${idx}`;
                      const isOpen = openItem === key;
                      return (
                        <div key={key}>
                          <button
                            onClick={() => toggleItem(key)}
                            aria-expanded={isOpen}
                            aria-controls={`faq-answer-${key}`}
                            className="w-full flex items-start justify-between gap-4 px-6 py-5 text-left hover:bg-suply-black/[0.02] transition-colors"
                          >
                            <span className="font-sans font-medium text-[15px] text-suply-black leading-[1.5]">
                              {item.q}
                            </span>
                            <ChevronIcon open={isOpen} />
                          </button>
                              <motion.div
                                id={`faq-answer-${key}`}
                                initial={false}
                                animate={{ height: isOpen ? "auto" : 0, opacity: isOpen ? 1 : 0 }}
                                aria-hidden={!isOpen}
                                inert={!isOpen}
                                transition={{ duration: 0.2, ease: "easeOut" }}
                                className="overflow-hidden"
                              >
                                <p className="px-6 pb-5 text-[14px] text-suply-black/60 leading-[1.75]">
                                  {item.a}
                                </p>
                                {item.link && (
                                  <div className="px-6 pb-5 -mt-2">
                                    <a
                                      href={item.link.href}
                                      className="text-[13px] font-medium text-suply-black/70 hover:text-suply-black underline underline-offset-2 transition-colors"
                                    >
                                      {item.link.label}
                                    </a>
                                  </div>
                                )}
                              </motion.div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* CTA */}
        <div className="px-[32px] md:px-[48px] lg:px-[80px] pb-24">
          <div className="max-w-[860px] mx-auto">
            <div className="bg-suply-black rounded-[20px] px-8 py-10 md:px-12 md:py-14 flex flex-col md:flex-row md:items-center gap-6 md:gap-0 md:justify-between">
              <div>
                <h2 className="font-display font-extrabold text-[28px] md:text-[36px] uppercase text-suply-white leading-[1.1] mb-2">
                  {u.ctaHeadline}
                </h2>
                <p className="text-suply-white/55 text-[15px] leading-[1.6]">{u.ctaSub}</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 shrink-0">
                <a
                  href="https://cal.com/suply/30min"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-suply-white text-suply-black font-sans font-semibold text-[14px] rounded-[10px] px-6 py-3 hover:bg-suply-white/85 transition-colors whitespace-nowrap"
                >
                  {u.bookLabel}
                </a>
                <a
                  href="mailto:hello@suply.ai"
                  className="inline-flex items-center justify-center gap-2 border border-suply-white/20 hover:border-suply-white/50 text-suply-white/70 hover:text-suply-white font-sans font-medium text-[14px] rounded-[10px] px-6 py-3 transition-colors"
                >
                  {u.emailLabel}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-suply-black/8 px-[32px] md:px-[48px] lg:px-[80px] py-8">
          <div className="max-w-[860px] mx-auto flex flex-wrap items-center justify-between gap-4">
            <a href={homeHref}>
              <img
                src="/logo_white (1).png"
                alt="Suply"
                className="h-[20px] w-auto opacity-30 hover:opacity-60 transition-opacity"
                style={{ filter: "invert(1)" }}
              />
            </a>
            <div className="flex gap-6 text-[13px] text-suply-black/35">
              <a href={termsHref} className="hover:text-suply-black/70 transition-colors">{u.termsLabel}</a>
              <a href={privacyHref} className="hover:text-suply-black/70 transition-colors">{u.privacyLabel}</a>
              <a href={homeHref} className="hover:text-suply-black/70 transition-colors">{u.backLabel}</a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
