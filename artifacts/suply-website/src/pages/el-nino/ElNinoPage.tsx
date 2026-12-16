import { useEffect, useState, type ReactNode } from "react";
import { Helmet } from "react-helmet-async";
import { Layout } from "@/components/site/Layout";
import { Arrow, ButtonLink, MediaFrame } from "@/components/site/primitives";
import { ClipReveal, Parallax, Reveal, SplitReveal, Stagger, StaggerItem } from "@/components/site/motion";
import { routeMeta } from "@/routeMeta";
import { ORG_ID, pageUrl } from "@/seo/site";
import { EL_NINO_COPY, EL_NINO_PATH, SECTION_IDS, type ElNinoCopy, type Lang, type Lead } from "./copy";
import { SeasonTimeline } from "./SeasonTimeline";

const CAL_URL = "https://cal.com/suply/30min";

/** Tracks which section the reader is in, for the contents rail. */
function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const line = window.innerHeight * 0.3;
      let current = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [ids]);
  return active;
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="mt-16 scroll-mt-[calc(var(--header-h)+1.5rem)] border-t border-gray-20 pt-10 first:mt-0 first:border-0 first:pt-0 md:mt-24 md:pt-12"
    >
      <h2 id={`${id}-title`} className="type-h2 mb-8">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Body({ children }: { children: ReactNode }) {
  return (
    <p className="mb-6 text-[1.0625rem] leading-[1.75] text-gray-70 md:text-[1.125rem] [&_strong]:font-medium [&_strong]:text-ink">
      {children}
    </p>
  );
}

function Source({ children }: { children: ReactNode }) {
  return <p className="-mt-1 mb-2 text-[0.8125rem] leading-relaxed text-gray-50">{children}</p>;
}

function Leads({ paras }: { paras: Lead[] }) {
  return (
    <>
      {paras.map((p) => (
        <Body key={p.lead}>
          <strong>{p.lead}</strong> {p.text}
        </Body>
      ))}
    </>
  );
}

function Stats({ c }: { c: ElNinoCopy }) {
  return (
    <section aria-label={c.statsLabel} className="pb-16 md:pb-24">
      <div className="container-x">
        <Stagger className="grid gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-4">
          {c.stats.map((s) => (
            <StaggerItem key={s.figure} className="card flex flex-col justify-between gap-8 bg-gray-5 md:p-7">
              <p className="text-[2.25rem] leading-none tracking-[-0.035em] tabular-nums text-ink md:text-[2.75rem]">{s.figure}</p>
              <div>
                <p className="text-[0.9375rem] leading-snug text-ink">{s.label}</p>
                <p className="mt-2 text-[0.8125rem] leading-snug text-gray-50">{s.source}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

function Countries({ c }: { c: ElNinoCopy }) {
  return (
    <dl className="mb-8 border-t border-gray-20">
      {c.countries.items.map((item) => (
        <div key={item.name} className="grid gap-2 border-b border-gray-20 py-6 md:grid-cols-[11rem_1fr] md:gap-8 md:py-7">
          <dt className="text-l-body font-medium text-ink">{item.name}</dt>
          <dd className="text-[1rem] leading-[1.7] text-gray-70 md:text-[1.0625rem]">{item.text}</dd>
        </div>
      ))}
    </dl>
  );
}

function Steps({ c }: { c: ElNinoCopy }) {
  return (
    <Stagger as="ol" className="mb-8 border-t border-gray-20" stagger={0.06}>
      {c.improve.steps.map((s, i) => (
        <StaggerItem
          as="li"
          key={s.title}
          className="grid grid-cols-[2.25rem_1fr] gap-x-4 border-b border-gray-20 py-6 last:border-b-0 md:grid-cols-[4rem_1fr] md:py-7"
        >
          <span className="type-h3 tabular-nums text-gray-40" aria-hidden>
            {i + 1}
          </span>
          <div>
            <p className="text-l-body font-medium text-ink">{s.title}</p>
            <p className="text-body mt-2 text-gray-60">{s.body}</p>
          </div>
        </StaggerItem>
      ))}
    </Stagger>
  );
}

/** What Suply's intelligence answers for each container this season, on a light sage panel. */
function Intelligence({ c }: { c: ElNinoCopy }) {
  return (
    <div className="rounded-[1.75rem] bg-sage-10 p-6 sm:p-8 md:p-10">
      <p className="text-[1.0625rem] leading-[1.75] text-gray-70 md:text-[1.125rem]">{c.suply.intro}</p>
      <ul className="mt-8 border-t border-sage-20">
        {c.suply.items.map((item) => (
          <li key={item.q} className="flex gap-4 border-b border-sage-20 py-5">
            <Arrow className="mt-1.5 h-4 w-4 shrink-0 text-signal-deep" />
            <p className="text-body text-gray-70">
              <strong className="block font-medium text-ink">{item.q}</strong>
              <span className="mt-1 block">{item.a}</span>
            </p>
          </li>
        ))}
      </ul>
      <p className="text-l-body mt-8 text-ink">{c.suply.close}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <ButtonLink href={CAL_URL} target="_blank" rel="noopener noreferrer" className="max-w-full whitespace-normal text-center">
          {c.suply.talk}
        </ButtonLink>
        <ButtonLink href={c.suply.assessHref} variant="outline-lg" className="max-w-full whitespace-normal text-center">
          {c.suply.assess}
        </ButtonLink>
      </div>
    </div>
  );
}

function Sources({ c }: { c: ElNinoCopy }) {
  return (
    <>
      <p className="mb-6 text-[0.9375rem] leading-relaxed text-gray-60">{c.sources.note}</p>
      <ol className="border-t border-gray-20">
        {c.sources.items.map((s) => (
          <li key={s.href} className="border-b border-gray-20">
            <a
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-baseline justify-between gap-4 py-3.5 text-[0.9375rem] leading-snug text-gray-70 transition-colors hover:text-ink"
            >
              <span className="link-underline">{s.label}</span>
              <span className="shrink-0 text-[0.8125rem] tabular-nums text-gray-50">{s.date}</span>
            </a>
          </li>
        ))}
      </ol>
    </>
  );
}

export default function ElNinoPage({ lang = "en" }: { lang?: Lang }) {
  const c = EL_NINO_COPY[lang];
  const path = EL_NINO_PATH[lang];
  const active = useActiveSection(SECTION_IDS);
  const activeIndex = Math.max(0, SECTION_IDS.indexOf(active as (typeof SECTION_IDS)[number]));
  const meta = routeMeta[path];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Report",
    "@id": pageUrl(path),
    name: meta.name,
    headline: c.hero.title.replace("\n", " "),
    description: meta.description,
    author: { "@id": ORG_ID },
    publisher: { "@id": ORG_ID },
    datePublished: "2026-12-16",
    dateModified: "2026-12-16",
    inLanguage: lang,
    about: [
      { "@type": "Thing", name: "El Niño 2026–27" },
      { "@type": "Thing", name: lang === "es" ? "Exportación de fruta" : "Fruit exports" },
      { "@type": "Thing", name: lang === "es" ? "Contenedores refrigerados" : "Reefer containers" },
      { "@type": "Thing", name: lang === "es" ? "Vida útil poscosecha" : "Post-harvest shelf life" },
    ],
    citation: c.sources.items.map((s) => s.href),
    url: pageUrl(path),
  };

  return (
    <Layout lang={lang}>
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      {/* Cover */}
      <section className="pb-12 pt-14 md:pb-16 md:pt-24">
        <div className="container-x">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
            <SplitReveal as="h1" trigger="mount" text={c.hero.title} className="type-display lg:col-span-7" />
            <div className="lg:col-span-5 lg:pb-2">
              <Reveal delay={0.25} y={16}>
                <p className="text-xl-body text-ink">{c.hero.intro}</p>
              </Reveal>
              <Reveal delay={0.32} y={16}>
                <p className="mt-5 text-[0.9375rem] leading-relaxed text-gray-60">{c.hero.meta}</p>
              </Reveal>
              <Reveal delay={0.4} y={16}>
                <ButtonLink href={CAL_URL} target="_blank" rel="noopener noreferrer" className="mt-8 max-w-full whitespace-normal text-center">
                  {c.hero.talk}
                </ButtonLink>
              </Reveal>
            </div>
          </div>
          <ClipReveal className="mt-12 md:mt-16" delay={0.2}>
            <MediaFrame innerClassName="aspect-[4/3] bg-ink sm:aspect-[16/9] lg:aspect-[21/9]">
              <Parallax amount={24} scale={[1.12, 1.04]} className="h-full w-full">
                <img
                  src="/commodity-blueberries.webp"
                  alt=""
                  className="h-full w-full object-cover object-[50%_50%]"
                  fetchPriority="high"
                />
              </Parallax>
            </MediaFrame>
          </ClipReveal>
        </div>
      </section>

      <Stats c={c} />

      {/* Briefing */}
      <section className="pb-20 md:pb-28">
        <div className="container-x lg:grid lg:grid-cols-12 lg:gap-12">
          {/* Contents rail: a block on small screens, sticky beside the text on desktop */}
          <div className="mb-14 lg:col-span-3 lg:mb-0">
            <nav
              aria-label={c.contentsLabel}
              className="rounded-[1.25rem] bg-gray-5 p-4 sm:p-6 lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:bg-transparent lg:p-0"
            >
              <div className="relative lg:pl-4">
                <span className="absolute inset-y-0 left-0 hidden w-px bg-gray-20 lg:block" aria-hidden />
                <span
                  className="absolute left-0 top-0 hidden h-full w-px origin-top bg-ink transition-transform duration-500 ease-brand lg:block"
                  style={{ transform: `scaleY(${(activeIndex + 1) / SECTION_IDS.length})` }}
                  aria-hidden
                />
                <ol className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-1">
                  {SECTION_IDS.map((id) => {
                    const isActive = active === id;
                    return (
                      <li key={id}>
                        <a
                          href={`#${id}`}
                          aria-current={isActive ? "location" : undefined}
                          className={`flex min-h-11 items-center py-1.5 text-[0.9375rem] leading-snug transition-colors lg:min-h-0 lg:text-[0.875rem] ${
                            isActive ? "text-ink lg:font-medium" : "text-gray-60 hover:text-ink lg:text-gray-50"
                          }`}
                        >
                          {c.contents[id]}
                        </a>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </nav>
          </div>

          <article className="min-w-0 lg:col-span-7 lg:col-start-5">
            <Section id="happening" title={c.happening.title}>
              {c.happening.paras.map((p) => (
                <Body key={p.slice(0, 24)}>{p}</Body>
              ))}
              <Source>{c.happening.source}</Source>
              <Reveal>
                <SeasonTimeline t={c.timeline} />
              </Reveal>
            </Section>

            <Section id="countries" title={c.countries.title}>
              <Countries c={c} />
              <Source>{c.countries.source}</Source>
            </Section>

            <Section id="before" title={c.before.title}>
              <p className="text-l-body -mt-3 mb-8 text-gray-60">{c.before.intro}</p>
              <Leads paras={c.before.paras} />
              <Source>{c.before.source}</Source>
            </Section>

            <Section id="way" title={c.way.title}>
              <Leads paras={c.way.paras} />
              <Source>{c.way.source}</Source>
            </Section>

            <Section id="disputes" title={c.disputes.title}>
              {c.disputes.paras.map((p) => (
                <Body key={p.slice(0, 24)}>{p}</Body>
              ))}
              <Reveal className="my-10 md:my-12">
                <figure className="border-l-2 border-signal pl-6 md:pl-8">
                  <blockquote>
                    <p className="type-h4 text-ink">“{c.disputes.quote.text}”</p>
                  </blockquote>
                  <figcaption className="mt-4 text-[0.9375rem] text-gray-60">{c.disputes.quote.by}</figcaption>
                </figure>
              </Reveal>
              <Body>{c.disputes.close}</Body>
              <Source>{c.disputes.source}</Source>
            </Section>

            <Section id="improve" title={c.improve.title}>
              <p className="text-l-body -mt-3 mb-8 text-gray-60">{c.improve.intro}</p>
              <Steps c={c} />
              <Source>{c.improve.source}</Source>
            </Section>

            <Section id="suply" title={c.suply.title}>
              <Intelligence c={c} />
            </Section>

            <Section id="sources" title={c.sources.title}>
              <Sources c={c} />
            </Section>
          </article>
        </div>
      </section>
    </Layout>
  );
}
