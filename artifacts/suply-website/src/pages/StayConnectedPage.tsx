import { useEffect, useRef, useState, type ReactNode } from "react";
import { Helmet } from "react-helmet-async";
import { motion, useReducedMotion } from "framer-motion";
import { Box, Flag, Router, ScanLine, Ship, Smartphone, Thermometer, Waypoints, type LucideIcon } from "lucide-react";
import { Layout, stripArrow } from "@/components/site/Layout";
import { ButtonLink, CheckIcon, MediaFrame } from "@/components/site/primitives";
import { ClipReveal, EASE, EASE_EXPO, Reveal, ScrollFill, SplitReveal, Stagger, StaggerItem } from "@/components/site/motion";

const en = {
  metaTitle: "Stay Connected to Every Shipment — Suply",
  metaDescription:
    "How shipment data reaches Suply: automatic gateway coverage and mobile app collection. Every device records continuously — no shipment data is lost.",
  canonical: "https://suply.co/stay-connected",
  titleLine1: "Stay connected to",
  titleLine2: "every shipment",
  reassurance:
    "Every Suply device records continuously — even when it can't transmit. No shipment data is ever lost.",
  intro:
    "Ocean shipments work differently. Suply devices travel through ports, vessels, warehouses, and inland networks across multiple countries — unlike a mobile phone, a tracker isn't always in reliable coverage. Short gaps in live data are completely normal, and everything stays safely stored on the device.",
  opt1Title: "Option 1 · Suply Gateway",
  recommended: "Recommended",
  opt1Points: [
    "Free for customers shipping regularly",
    "Plugs into a power socket — operational in under 20 seconds",
    "Automatically detects and uploads data from any Suply device within 500 m — covering an entire warehouse",
    "Fills connectivity gaps and collects inbound shipments as they arrive — an insurance policy for your shipments",
  ],
  opt1Note:
    "Want one for your facility or a customer location? Contact your account executive — delivery is free of charge.",
  opt2Title: "Option 2 · Mobile app",
  opt2Intro: "Any customer can collect shipment data in just a few seconds:",
  opt2Steps: [
    "Download the Suply app",
    "Open the app near the shipment",
    "Enter the container number or scan the device QR code",
    "Data is automatically retrieved and uploaded",
  ],
  opt2Note: "The device never needs to be touched or removed from the cargo.",
  timelineTitle: "One complete timeline",
  timelineIntro: "Once uploaded, your data is automatically merged with:",
  timelineItems: [
    "Container milestones",
    "Vessel movements",
    "Shipment events",
    "Environmental sensor readings",
  ],
  timelineNote: "What happened, where it happened, and when it happened.",
  bestPractice: [
    "Install a Suply Gateway at destination facilities",
    "Encourage receivers to download the Suply app",
    "Scan shipments whenever cargo is received",
  ],
  bestPracticeNote:
    "The more collection points available, the faster data arrives and the more complete your shipment history becomes.",
  downloadTitle: "Download the app",
  downloadBody: "Open on your mobile device — it detects your operating system automatically.",
};

const es: typeof en = {
  metaTitle: "Manténgase conectado a cada envío — Suply",
  metaDescription:
    "Cómo llegan los datos de envío a Suply: cobertura automática con gateway y recolección con la app móvil. Cada dispositivo registra continuamente — no se pierde ningún dato.",
  canonical: "https://suply.co/es/stay-connected",
  titleLine1: "Manténgase conectado",
  titleLine2: "a cada envío",
  reassurance:
    "Cada dispositivo Suply registra continuamente — incluso cuando no puede transmitir. Nunca se pierde ningún dato de envío.",
  intro:
    "Los envíos marítimos funcionan de forma diferente. Los dispositivos Suply viajan por puertos, buques, almacenes y redes terrestres de varios países — a diferencia de un celular, un rastreador no siempre tiene cobertura confiable. Las pausas breves en los datos en vivo son completamente normales, y todo queda guardado de forma segura en el dispositivo.",
  opt1Title: "Opción 1 · Suply Gateway",
  recommended: "Recomendado",
  opt1Points: [
    "Gratis para clientes que envían con regularidad",
    "Se enchufa a una toma de corriente — operativo en menos de 20 segundos",
    "Detecta y sube automáticamente los datos de cualquier dispositivo Suply en un radio de 500 m — cubriendo todo un almacén",
    "Cubre los vacíos de conectividad y recoge los envíos entrantes a su llegada — una póliza de seguro para sus envíos",
  ],
  opt1Note:
    "¿Quiere uno para su instalación o la de un cliente? Contacte a su ejecutivo de cuenta — la entrega es gratuita.",
  opt2Title: "Opción 2 · App móvil",
  opt2Intro: "Cualquier cliente puede recoger los datos del envío en solo unos segundos:",
  opt2Steps: [
    "Descargue la app de Suply",
    "Abra la app cerca del envío",
    "Ingrese el número de contenedor o escanee el código QR del dispositivo",
    "Los datos se recuperan y suben automáticamente",
  ],
  opt2Note: "El dispositivo nunca necesita tocarse ni retirarse de la carga.",
  timelineTitle: "Una cronología completa",
  timelineIntro: "Una vez subidos, sus datos se combinan automáticamente con:",
  timelineItems: [
    "Hitos del contenedor",
    "Movimientos del buque",
    "Eventos del envío",
    "Lecturas de sensores ambientales",
  ],
  timelineNote: "Qué ocurrió, dónde ocurrió y cuándo ocurrió.",
  bestPractice: [
    "Instale un Suply Gateway en las instalaciones de destino",
    "Anime a los receptores a descargar la app de Suply",
    "Escanee los envíos cada vez que se reciba carga",
  ],
  bestPracticeNote:
    "Cuantos más puntos de recolección haya, más rápido llegan los datos y más completo será su historial de envíos.",
  downloadTitle: "Descargue la app",
  downloadBody: "Ábralo en su dispositivo móvil — detecta su sistema operativo automáticamente.",
};

const copy = { en, es };

type Copy = typeof en;

const STEP_ICONS: LucideIcon[] = [Router, Smartphone, Waypoints];
const TIMELINE_ICONS: LucideIcon[] = [Box, Ship, Flag, Thermometer];
const PRACTICE_ICONS: LucideIcon[] = [Router, Smartphone, ScanLine];

function Check({ dark = false }: { dark?: boolean }) {
  return (
    <span
      className={`mt-[0.1875rem] flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
        dark ? "bg-white/10 text-signal" : "bg-signal-soft text-signal-deep"
      }`}
      aria-hidden
    >
      <CheckIcon className="h-3 w-3" />
    </span>
  );
}

/** Product-style picture of the merged record. Mirrors the timeline list, so it is hidden from assistive tech. */
function TimelineMock({ items }: { items: string[] }) {
  const reduced = useReducedMotion();
  const spark = "M0 22 C 18 20, 26 8, 44 12 S 70 26, 88 18 S 118 6, 136 10 S 160 20, 180 14";
  return (
    <div className="flex h-full w-full items-center justify-center bg-sage-10 p-6 md:p-10" aria-hidden>
      <div className="w-full max-w-[26rem] rounded-[1.5rem] bg-white p-5 shadow-[0_30px_60px_-36px_rgb(7_7_7/0.4)] ring-1 ring-inset ring-gray-10 md:p-6">
        <div className="flex items-center justify-between gap-3 border-b border-gray-10 pb-4">
          <span className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-5 text-gray-70">
              <Box className="h-4 w-4" strokeWidth={1.6} />
            </span>
            <span className="block h-2 w-28 rounded-full bg-gray-20" />
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-signal" />
            <span className="h-2 w-2 rounded-full bg-signal/60" />
            <span className="h-2 w-2 rounded-full bg-signal/30" />
          </span>
        </div>
        <ol className="relative mt-4">
          {items.map((item, i) => {
            const Icon = TIMELINE_ICONS[i] ?? Box;
            return (
              <motion.li
                key={item}
                className="relative flex gap-3.5 pb-5 last:pb-0"
                initial={reduced ? false : { opacity: 0, x: 10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={reduced ? { duration: 0 } : { duration: 0.6, delay: 0.1 + i * 0.12, ease: EASE }}
              >
                {i < items.length - 1 && <span className="absolute left-[1.0625rem] top-10 h-[calc(100%-2.5rem)] w-px bg-gray-20" />}
                <span
                  className={`flex h-[2.125rem] w-[2.125rem] shrink-0 items-center justify-center rounded-full ${
                    i === items.length - 1 ? "bg-ink text-signal" : "bg-gray-5 text-gray-70"
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.6} />
                </span>
                <div className="min-w-0 flex-1 pt-1.5">
                  <p className="text-[0.9375rem] leading-snug text-ink">{item}</p>
                  {i === items.length - 1 ? (
                    <svg viewBox="0 0 180 30" className="mt-2.5 h-8 w-full" fill="none">
                      <motion.path
                        d={spark}
                        stroke="#00bc70"
                        strokeWidth={1.8}
                        strokeLinecap="round"
                        initial={reduced ? false : { pathLength: 0 }}
                        whileInView={{ pathLength: 1 }}
                        viewport={{ once: true }}
                        transition={reduced ? { duration: 0 } : { duration: 1.4, delay: 0.6, ease: EASE_EXPO }}
                      />
                    </svg>
                  ) : (
                    <span className="mt-2 block h-1.5 rounded-full bg-gray-10" style={{ width: `${72 - i * 14}%` }} />
                  )}
                </div>
              </motion.li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

type Step = {
  title: string;
  media: () => ReactNode;
  /** Phone frame shape; the timeline picture needs a taller frame than the photos. */
  phoneAspect?: string;
  body: ReactNode;
};

function buildSteps(t: Copy, lang: "en" | "es"): Step[] {
  const gatewayAlt =
    lang === "es"
      ? "Un Suply Gateway instalado en la pared de un almacén frigorífico"
      : "A Suply Gateway installed on the wall of a cold storage warehouse";
  const scanAlt =
    lang === "es"
      ? "Un receptor escaneando un dispositivo Suply en la carga con la app móvil"
      : "A receiver scanning a Suply device on cargo with the mobile app";
  const img = (src: string, alt: string) => () => (
    <img src={src} alt={alt} loading="lazy" className="h-full w-full object-cover" />
  );

  return [
    {
      title: t.opt1Title,
      media: img("/warehouse_gw.webp", gatewayAlt),
      body: (
        <>
          <ul className="mt-6 flex flex-col gap-3.5">
            {t.opt1Points.map((line) => (
              <li key={line} className="flex gap-3">
                <Check />
                <span className="text-body text-gray-70">{line}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 rounded-[1rem] bg-gray-5 px-4 py-3.5 text-[0.9375rem] leading-relaxed text-gray-70">{t.opt1Note}</p>
        </>
      ),
    },
    {
      title: t.opt2Title,
      media: img("/portwork_scan.webp", scanAlt),
      body: (
        <>
          <p className="text-l-body mt-4 text-gray-60">{t.opt2Intro}</p>
          <ol className="mt-6 flex flex-col gap-3.5">
            {t.opt2Steps.map((line, i) => (
              <li key={line} className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink text-[0.8125rem] font-medium tabular-nums text-white">
                  {i + 1}
                </span>
                <span className="text-body text-gray-70">{line}</span>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-[0.9375rem] leading-relaxed text-gray-60">{t.opt2Note}</p>
        </>
      ),
    },
    {
      title: t.timelineTitle,
      media: () => <TimelineMock items={t.timelineItems} />,
      phoneAspect: "aspect-[4/5]",
      body: (
        <>
          <p className="text-l-body mt-4 text-gray-60">{t.timelineIntro}</p>
          <ul className="mt-6 border-t border-gray-20">
            {t.timelineItems.map((line) => (
              <li key={line} className="flex items-center gap-3 border-b border-gray-20 py-3.5">
                <Check />
                <span className="text-body font-medium text-ink">{line}</span>
              </li>
            ))}
          </ul>
          <p className="type-h4 mt-8 max-w-[28rem]">{t.timelineNote}</p>
        </>
      ),
    },
  ];
}

export default function StayConnectedPage({ lang = "en" }: { lang?: "en" | "es" }) {
  const t = copy[lang];
  const reduced = useReducedMotion();
  const steps = buildSteps(t, lang);
  const [active, setActive] = useState(0);
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);

  // Which step sits in the middle of the viewport drives the sticky media.
  useEffect(() => {
    const els = stepRefs.current.filter(Boolean) as HTMLLIElement[];
    if (!els.length || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.step));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <Layout lang={lang}>
      <Helmet>
        <title>{t.metaTitle}</title>
        <meta name="description" content={t.metaDescription} />
        <link rel="canonical" href={t.canonical} />
        <link rel="alternate" hrefLang="en" href="https://suply.co/stay-connected" />
        <link rel="alternate" hrefLang="es" href="https://suply.co/es/stay-connected" />
        <link rel="alternate" hrefLang="x-default" href="https://suply.co/stay-connected" />
        <meta property="og:title" content={t.metaTitle} />
        <meta property="og:description" content={t.metaDescription} />
        <meta property="og:url" content={t.canonical} />
      </Helmet>

      {/* Hero */}
      <section className="pb-16 pt-14 md:pb-24 md:pt-24">
        <div className="container-x text-center">
          <SplitReveal
            as="h1"
            trigger="mount"
            text={`${t.titleLine1}\n${t.titleLine2}`}
            className="type-display mx-auto max-w-[64rem]"
          />
          <Reveal delay={0.25} y={16}>
            <p className="text-xl-body mx-auto mt-7 max-w-[38rem] text-gray-60">{t.reassurance}</p>
          </Reveal>
        </div>
        <div className="container-x mt-12 md:mt-16">
          <ClipReveal delay={0.2}>
            <MediaFrame innerClassName="aspect-[4/3] bg-gray-10 md:aspect-[21/9]">
              <img
                src="/suply_gateway_zoom.webp"
                alt=""
                className="h-full w-full object-cover object-[30%_50%]"
                fetchPriority="high"
              />
            </MediaFrame>
          </ClipReveal>
        </div>
      </section>

      {/* Why gaps happen */}
      <section className="pb-20 md:pb-32">
        <div className="container-x">
          <ScrollFill text={t.intro} className="type-h3 max-w-[60rem] max-md:text-[1.375rem]" />
        </div>
      </section>

      {/* Ways data reaches Suply */}
      <section className="pb-20 md:pb-32">
        <div className="container-x lg:grid lg:grid-cols-12 lg:gap-16">
          {/* Sticky media (desktop) */}
          <div className="hidden lg:col-span-6 lg:block">
            <div className="sticky top-[calc(var(--header-h)+2rem)]">
              <MediaFrame innerClassName="aspect-[5/4] bg-gray-10">
                {steps.map((s, i) => (
                  <motion.div
                    key={i}
                    className="absolute inset-0"
                    aria-hidden={active !== i}
                    initial={false}
                    animate={{ opacity: active === i ? 1 : 0, scale: active === i || reduced ? 1 : 1.04 }}
                    transition={reduced ? { duration: 0 } : { duration: 0.8, ease: EASE }}
                  >
                    {s.media()}
                  </motion.div>
                ))}
              </MediaFrame>
              <div className="mt-5 flex gap-1.5" aria-hidden>
                {steps.map((_, i) => (
                  <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-gray-10">
                    <span
                      className={`block h-full rounded-full bg-ink transition-transform duration-700 ease-brand ${
                        i <= active ? "scale-x-100" : "scale-x-0"
                      } origin-left`}
                    />
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Steps */}
          <ol className="flex flex-col gap-16 lg:col-span-6 lg:gap-0">
            {steps.map((s, i) => {
              const Icon = STEP_ICONS[i];
              const isActive = active === i;
              return (
                <li
                  key={s.title}
                  ref={(el) => {
                    stepRefs.current[i] = el;
                  }}
                  data-step={i}
                  className="lg:flex lg:min-h-[78vh] lg:flex-col lg:justify-center lg:py-12"
                >
                  <Reveal>
                    <div className="mb-8 lg:hidden">
                      <MediaFrame innerClassName={`${s.phoneAspect ?? "aspect-[5/4]"} bg-gray-10`}>{s.media()}</MediaFrame>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <span
                        className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors duration-500 ${
                          isActive ? "bg-ink text-signal" : "bg-gray-5 text-gray-60"
                        }`}
                        aria-hidden
                      >
                        <Icon className="h-5 w-5" strokeWidth={1.6} />
                      </span>
                      {i === 0 && (
                        <span className="rounded-full bg-signal-soft px-3 py-1 text-[0.8125rem] font-medium text-signal-deep">
                          {t.recommended}
                        </span>
                      )}
                    </div>
                    <h2 className="type-h2 mt-6 max-w-[32rem]">{s.title}</h2>
                    <div className="max-w-[34rem]">{s.body}</div>
                  </Reveal>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* Best practice */}
      <section className="pb-20 md:pb-32">
        <div className="container-x">
          <div className="surface-panel bg-sage-10 px-5 py-10 md:px-12 md:py-16">
            <Reveal>
              <p className="type-h3 max-w-[46rem] text-sage-80">{t.bestPracticeNote}</p>
            </Reveal>
            <Stagger className="mt-10 grid gap-3 md:mt-14 md:grid-cols-3 md:gap-4">
              {t.bestPractice.map((line, i) => {
                const Icon = PRACTICE_ICONS[i];
                return (
                  <StaggerItem key={line} className="card flex min-h-[12rem] flex-col justify-between gap-10 bg-white md:min-h-[15rem] md:p-8">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-sage-10 text-sage-70" aria-hidden>
                      <Icon className="h-5 w-5" strokeWidth={1.6} />
                    </span>
                    <p className="text-l-body text-ink">{line}</p>
                  </StaggerItem>
                );
              })}
            </Stagger>
          </div>
        </div>
      </section>

      {/* Download */}
      <section className="pb-20 md:pb-28">
        <div className="container-x">
          <Reveal>
            <div className="surface-panel relative overflow-hidden bg-ink px-6 py-12 text-white md:px-14 md:py-16">
              <div className="dot-grid pointer-events-none absolute inset-0 opacity-50 mask-fade-b" aria-hidden />
              <div className="relative flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
                <div className="max-w-[34rem]">
                  <h2 className="type-h2">{t.downloadTitle}</h2>
                  <p className="text-l-body mt-5 text-white/70">{t.downloadBody}</p>
                </div>
                <div className="flex flex-col items-start gap-5 md:items-end">
                  <ButtonLink href="https://suply.ai/scan" variant="light-lg">
                    {stripArrow("suply.ai/scan →")}
                  </ButtonLink>
                  <a href="mailto:hello@suply.ai" className="link-draw text-[0.9375rem] text-white/70 hover:text-white">
                    hello@suply.ai
                  </a>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </Layout>
  );
}
