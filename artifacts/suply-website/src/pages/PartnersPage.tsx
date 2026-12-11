import { useEffect, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import { animate, motion, useInView, useReducedMotion } from "framer-motion";
import { useSubmitPartnerApplication } from "@workspace/api-client-react";
import { useLang } from "@/i18n/LangContext";
import { partnerCopy } from "@/i18n/partners";
import { CountrySelect } from "@/components/CountrySelect";
import { Layout } from "@/components/site/Layout";
import { Button, CheckIcon, MediaFrame, PlusIcon, SmartLink } from "@/components/site/primitives";
import { CountUp, EASE_EXPO, Reveal, ScrollFill, SplitReveal, Stagger, StaggerItem } from "@/components/site/motion";
import { Compass, Globe2, MessagesSquare, Network } from "lucide-react";
import { scrollToTarget } from "@/components/site/SmoothScroll";
import { GrowFrame } from "@/components/company/parts";
import { LOGIN_URL, ui } from "@/content/nav";
import { cn } from "@/lib/utils";
import "@/components/tools/tools.css";

const HERO_IMAGES = ["/pexels-kelly-6572479.jpg", "/cargopl1.webp", "/truckhero.webp"];
/** One scene per story paragraph: the readings, the port records, the introduction. */
const STORY_IMAGES = ["/Avianca_flowers.webp", "/pexels-njeromin-12378286 (1).jpg", "/pedro.jpg"];
const PERSPECTIVE_IMAGES = ["/roses.jpg", "/banana.jpg", "/cherry.png"];
/** One per quality we look for in a partner: the vision, the ambassador, the network, the communicator. */
const QUALITY_ICONS = [Compass, Globe2, Network, MessagesSquare];
const makeId = () => window.crypto.randomUUID();

function getCampaignSource() {
  const params = new URLSearchParams(window.location.search);
  const allowed = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "fbclid"];
  const values = allowed.flatMap((key) => {
    const value = params.get(key)?.trim().slice(0, 180);
    return value ? [`${key}=${value}`] : [];
  });
  if (document.referrer) {
    try {
      const ref = new URL(document.referrer);
      values.push(`referrer=${ref.origin}${ref.pathname}`.slice(0, 500));
    } catch { /* Ignore malformed referrers. */ }
  }
  return values.length ? values.join("&").slice(0, 2000) : undefined;
}

/**
 * The hero photo. The prerendered page shows the first image; after hydration
 * one of the three is picked at random and fades in over it.
 */
function HeroMedia({ alt }: { alt: string }) {
  const [pick, setPick] = useState(0);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    setPick(Math.floor(Math.random() * HERO_IMAGES.length));
  }, []);
  return (
    <div className="relative aspect-[4/5] sm:aspect-[16/10] lg:aspect-[16/7]">
      <img
        src={HERO_IMAGES[0]}
        alt={pick === 0 ? alt : ""}
        aria-hidden={pick !== 0 || undefined}
        className="absolute inset-0 h-full w-full object-cover [filter:saturate(0.9)_contrast(1.03)]"
        fetchPriority="high"
      />
      {pick !== 0 && (
        <img
          src={HERO_IMAGES[pick]}
          alt={alt}
          onLoad={() => setLoaded(true)}
          className={cn(
            "absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-brand [filter:saturate(0.9)_contrast(1.03)]",
            loaded ? "opacity-100" : "opacity-0",
          )}
        />
      )}
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent" />
    </div>
  );
}

/** The partner story as a sticky step list beside a scene that changes with each step. */
function StorySteps({ paragraphs }: { paragraphs: readonly string[] }) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const i = refs.current.indexOf(e.target as HTMLLIElement);
          if (i >= 0) setActive(i);
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [paragraphs]);

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-6">
      <ol className="lg:col-span-5">
        {paragraphs.map((paragraph, i) => (
          <li
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            className="relative border-t border-gray-20 py-8 first:border-t-0 first:pt-0 lg:flex lg:min-h-[62vh] lg:flex-col lg:justify-center lg:border-t-0 lg:py-0 lg:first:min-h-[52vh] lg:first:justify-start"
          >
            <div className="mb-6 overflow-hidden rounded-2xl lg:hidden">
              <img src={STORY_IMAGES[i]} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover" />
            </div>
            {/* The step marker follows the scroll beside the pinned photo; on a phone each step has its own photo instead. */}
            <div className="hidden items-center gap-4 lg:flex">
              <span
                className={cn(
                  "flex h-3 w-3 shrink-0 rounded-full border transition-colors duration-500 ease-brand motion-reduce:transition-none",
                  active === i ? "border-ink bg-ink" : "border-gray-30 bg-white",
                )}
                aria-hidden
              />
              <span className="h-px flex-1 bg-gray-20" aria-hidden>
                <span
                  className={cn(
                    "block h-px origin-left bg-ink transition-transform duration-700 ease-brand motion-reduce:transition-none",
                    active === i ? "scale-x-100" : "scale-x-0",
                  )}
                />
              </span>
            </div>
            <p
              className={cn(
                "transition-colors duration-500 ease-brand motion-reduce:transition-none lg:mt-6",
                active === i ? "lg:text-ink" : "lg:text-gray-40",
              )}
            >
              <span className="text-xl-body block">{paragraph}</span>
            </p>
          </li>
        ))}
      </ol>
      <div className="hidden lg:col-span-6 lg:col-start-7 lg:block">
        <div className="sticky top-[calc(50vh-17rem)]">
          <MediaFrame innerClassName="aspect-[4/5] max-h-[34rem] w-full bg-gray-10">
            {STORY_IMAGES.map((src, i) => (
              <img
                key={src}
                src={src}
                alt=""
                loading="lazy"
                className={cn(
                  "absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-1000 ease-brand motion-reduce:transition-none",
                  active === i ? "scale-100 opacity-100" : "scale-[1.04] opacity-0",
                )}
              />
            ))}
            <div className="absolute bottom-4 left-4 flex gap-1.5" aria-hidden>
              {STORY_IMAGES.map((src, i) => (
                <span
                  key={src}
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-500 ease-brand",
                    active === i ? "w-6 bg-white" : "w-1.5 bg-white/50",
                  )}
                />
              ))}
            </div>
          </MediaFrame>
        </div>
      </div>
    </div>
  );
}

type PartnerCopy = (typeof partnerCopy)[keyof typeof partnerCopy];

/**
 * Partner earnings. A partner earns 10% of Suply's net margin on a client's
 * paid shipments for 12 months, then 5% for months 13 to 24. At a typical net
 * margin of US$10 a shipment that is US$1.00, then US$0.50, per shipment.
 */
const PER_SHIPMENT = { yearOne: 1, yearTwo: 0.5 };
const STOPS = [1000, 2500, 5000, 10000, 25000, 50000, 100000];
const TABLE_ROWS = [5000, 10000, 25000, 50000, 100000];
const DEFAULT_STOP = 3;

function earningsFor(shipments: number) {
  const yearOne = shipments * PER_SHIPMENT.yearOne;
  const yearTwo = shipments * PER_SHIPMENT.yearTwo;
  return { yearOne, yearTwo, total: yearOne + yearTwo };
}

/** Whole numbers grouped the local way: 10,000 in English, 10.000 in Spanish. */
function groupDigits(n: number, language: "en" | "es") {
  const s = Math.round(n).toLocaleString("en-US");
  return language === "es" ? s.replace(/,/g, ".") : s;
}

const usd = (n: number, language: "en" | "es") => `US$${groupDigits(n, language)}`;

/** A money figure that glides to each new value, counting up from zero the first time it's seen. */
function GlidingMoney({ value, language }: { value: number; language: "en" | "es" }) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const shown = useRef(0);
  const [display, setDisplay] = useState(reduced ? value : 0);

  useEffect(() => {
    if (reduced) {
      shown.current = value;
      setDisplay(value);
      return;
    }
    if (!seen) return;
    const controls = animate(shown.current, value, {
      duration: shown.current === 0 ? 1.6 : 0.6,
      ease: EASE_EXPO,
      onUpdate: (n) => {
        shown.current = n;
        setDisplay(n);
      },
    });
    return () => controls.stop();
  }, [value, seen, reduced]);

  return (
    <span ref={ref} className="tabular-nums" aria-hidden>
      {usd(display, language)}
    </span>
  );
}

/** Cumulative commission over a client's 24 months: it climbs faster in year one, then at half the pace. */
function EarningsBars({ yearOne, yearTwo }: { yearOne: string; yearTwo: string }) {
  const reduced = useReducedMotion();
  const total = PER_SHIPMENT.yearOne + PER_SHIPMENT.yearTwo;
  const height = (m: number) =>
    m <= 12 ? (m / 12) * PER_SHIPMENT.yearOne : PER_SHIPMENT.yearOne + ((m - 12) / 12) * PER_SHIPMENT.yearTwo;
  return (
    <div aria-hidden>
      <div className="flex h-28 items-end gap-1 md:h-32 md:gap-1.5">
        {Array.from({ length: 24 }, (_, i) => (
          <motion.span
            key={i}
            className={cn(
              "flex-1 origin-bottom rounded-t-[3px]",
              i === 23 ? "bg-signal" : i < 12 ? "bg-white/25" : "bg-white/15",
              i === 12 && "ml-1.5 md:ml-2",
            )}
            style={{ height: `${(height(i + 1) / total) * 100}%` }}
            initial={reduced ? false : { scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true, margin: "0px 0px -10% 0px" }}
            transition={{ duration: 1.1, ease: EASE_EXPO, delay: 0.15 + i * 0.03 }}
          />
        ))}
      </div>
      <div className="mt-3 flex gap-1.5 text-[0.8125rem] text-white/50 md:gap-2">
        <span className="flex-1">{yearOne}</span>
        <span className="flex-1">{yearTwo}</span>
      </div>
    </div>
  );
}

/** The earnings slider, the terms with reference figures, and the claims share. */
function PartnerEarnings({ c, language }: { c: PartnerCopy; language: "en" | "es" }) {
  const [stop, setStop] = useState(DEFAULT_STOP);
  const shipments = STOPS[stop];
  const e = earningsFor(shipments);
  const fill = (stop / (STOPS.length - 1)) * 100;
  const summary = `${groupDigits(shipments, language)} ${c.shipmentsUnit}: ${usd(e.total, language)} · ${c.yearOne} ${usd(e.yearOne, language)} · ${c.yearTwo} ${usd(e.yearTwo, language)}`;

  return (
    <Stagger className="mt-14 grid gap-4 md:mt-20 lg:grid-cols-12" stagger={0.1}>
      <StaggerItem className="card relative flex min-h-[28rem] flex-col overflow-hidden bg-ink text-white lg:col-span-5 lg:p-9">
        <div aria-hidden className="dot-grid pointer-events-none absolute inset-0 opacity-60 mask-fade-b" />
        <div className="relative flex flex-1 flex-col">
          <p className="text-sm font-medium text-white/70">{c.total}</p>
          <p className="mt-5 whitespace-nowrap text-[3.25rem] leading-none tracking-[-0.04em] sm:text-[4.25rem] lg:text-[3.5rem] xl:text-[4.25rem] 2xl:text-[4.75rem]">
            <GlidingMoney value={e.total} language={language} />
          </p>
          <p className="sr-only" aria-live="polite">{summary}</p>
          <dl className="mt-6 grid grid-cols-2 gap-4 text-sm" aria-hidden>
            <div>
              <dt className="text-white/50">{c.yearOne}</dt>
              <dd className="mt-1 text-[1.0625rem] tabular-nums text-white">{usd(e.yearOne, language)}</dd>
            </div>
            <div>
              <dt className="text-white/50">{c.yearTwo}</dt>
              <dd className="mt-1 text-[1.0625rem] tabular-nums text-white">{usd(e.yearTwo, language)}</dd>
            </div>
          </dl>
          <div className="mt-auto pt-10">
            <EarningsBars yearOne={c.yearOne} yearTwo={c.yearTwo} />
            <div className="mt-6 border-t border-white/15 pt-5">
              <div className="flex items-baseline justify-between gap-4">
                <label htmlFor="partner-volume" className="text-sm text-white/70">{c.sliderLabel}</label>
                <span className="text-[1.0625rem] tabular-nums text-white">{groupDigits(shipments, language)}</span>
              </div>
              <input
                id="partner-volume"
                type="range"
                min={0}
                max={STOPS.length - 1}
                step={1}
                value={stop}
                onChange={(ev) => setStop(Number(ev.target.value))}
                aria-valuetext={`${groupDigits(shipments, language)} ${c.shipmentsUnit}`}
                className="volume-range mt-2 w-full"
                style={{ "--fill": `${fill}%` } as React.CSSProperties}
              />
              <div className="flex justify-between text-[0.8125rem] tabular-nums text-white/40" aria-hidden>
                <span>{groupDigits(STOPS[0], language)}</span>
                <span>{groupDigits(STOPS[STOPS.length - 1], language)}</span>
              </div>
            </div>
          </div>
        </div>
      </StaggerItem>

      <StaggerItem className="card flex flex-col bg-gray-5 lg:col-span-7 lg:p-9">
        <p className="text-l-body max-w-[38rem] text-gray-70">{c.termsIntro}</p>
        <table className="mt-8 w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-gray-30 text-sm text-gray-60">
              <th scope="col" className="pb-3 pr-4 font-medium">{c.tableShipments}</th>
              <th scope="col" className="pb-3 pr-4 text-right font-medium">{c.yearOne}</th>
              <th scope="col" className="pb-3 pr-4 text-right font-medium sm:pr-6">{c.yearTwo}</th>
              <th scope="col" className="hidden pb-3 text-right font-medium sm:table-cell">{c.tableTotal}</th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {TABLE_ROWS.map((n) => {
              const row = earningsFor(n);
              const active = n === shipments;
              return (
                <tr key={n} className="border-b border-gray-20">
                  <td className="py-3.5 pr-4 md:py-4">
                    <button
                      type="button"
                      onClick={() => setStop(STOPS.indexOf(n))}
                      aria-pressed={active}
                      className="group/row flex items-center gap-3 text-[1.0625rem]"
                    >
                      <span
                        aria-hidden
                        className={cn(
                          "h-2 w-2 rounded-full transition-colors duration-300",
                          active ? "bg-ink" : "bg-gray-30 group-hover/row:bg-gray-50",
                        )}
                      />
                      <span className={cn("transition-colors duration-300", active ? "text-ink" : "text-gray-70 group-hover/row:text-ink")}>
                        {groupDigits(n, language)}
                      </span>
                    </button>
                  </td>
                  <td className="py-3.5 pr-4 text-right md:py-4">{usd(row.yearOne, language)}</td>
                  <td className="py-3.5 pr-4 text-right sm:pr-6 md:py-4">{usd(row.yearTwo, language)}</td>
                  <td className="hidden py-3.5 text-right sm:table-cell md:py-4">
                    <span className={cn("transition-colors duration-300", active ? "font-medium text-ink" : "text-gray-70")}>
                      {usd(row.total, language)}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="mt-auto pt-6 text-[0.8125rem] leading-relaxed text-gray-60">{c.assumption}</p>
      </StaggerItem>

      <StaggerItem className="card grid gap-6 bg-sage-20 md:grid-cols-12 md:items-center lg:col-span-12 lg:p-9">
        <div className="flex items-center gap-4 md:col-span-5">
          <span aria-hidden className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ink text-signal">
            <PlusIcon />
          </span>
          <h3 className="type-h3">{c.claimsTitle}</h3>
        </div>
        <p className="text-l-body text-sage-60 md:col-span-7">{c.claims}</p>
      </StaggerItem>
    </Stagger>
  );
}

export default function PartnersPage() {
  const { lang } = useLang();
  const [language, setLanguage] = useState<"en" | "es">(lang === "es" ? "es" : "en");
  const c = partnerCopy[language];
  const reduceMotion = useReducedMotion();
  const submitMutation = useSubmitPartnerApplication();
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLParagraphElement>(null);
  const [values, setValues] = useState({ fullName: "", email: "", role: "", country: "", city: "", linkedin: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [firstName, setFirstName] = useState("");
  const submissionRef = useRef({ signature: "", id: "" });

  const setField = (key: keyof typeof values, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
    setStatus((current) => current === "error" ? "idle" : current);
  };
  const scrollToForm = () => {
    const el = document.getElementById("partner-application");
    if (!el) return;
    if (reduceMotion) el.scrollIntoView({ behavior: "auto" });
    else scrollToTarget(el);
  };
  const validate = () => {
    const next: Record<string, string> = {};
    if (values.fullName.trim().length < 2) next.fullName = c.textError;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) next.email = c.emailError;
    if (values.role.trim().length < 2) next.role = c.textError;
    if (values.country.trim().length < 2) next.country = c.textError;
    if (values.city.trim() && values.city.trim().length < 2) next.city = c.textError;
    if (values.linkedin.trim()) {
      try {
        const url = new URL(values.linkedin.trim());
        if (url.protocol !== "https:" || !["linkedin.com", "www.linkedin.com"].includes(url.hostname) || url.username || url.password) next.linkedin = c.linkedinError;
      } catch { next.linkedin = c.linkedinError; }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };
  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validate()) {
      window.requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    const campaignSource = getCampaignSource();
    const payload = {
      fullName: values.fullName.trim(),
      email: values.email.trim(),
      role: values.role.trim(),
      country: values.country.trim(),
      ...(values.city.trim() ? { city: values.city.trim() } : {}),
      ...(values.linkedin.trim() ? { linkedin: values.linkedin.trim() } : {}),
      ...(campaignSource ? { campaignSource } : {}),
    };
    const signature = JSON.stringify(payload);
    if (submissionRef.current.signature !== signature) submissionRef.current = { signature, id: makeId() };
    try {
      const result = await submitMutation.mutateAsync({ data: { ...payload, submissionId: submissionRef.current.id } });
      if (result.success === true) {
        setFirstName(payload.fullName.split(/\s+/)[0]);
        setStatus("success");
        window.setTimeout(() => successRef.current?.focus(), 0);
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };
  const input = (key: keyof typeof values, label: string, autoComplete: string, type = "text", optional = false) => (
    <div key={key}>
      <label htmlFor={`partner-${key}`} className="field-label">
        {label}
        {optional && <span className="ml-1 text-gray-50">({c.optional})</span>}
      </label>
      <input
        id={`partner-${key}`}
        name={key}
        type={type}
        autoComplete={autoComplete}
        value={values[key]}
        onChange={(e) => setField(key, e.target.value)}
        aria-invalid={Boolean(errors[key])}
        aria-describedby={errors[key] ? `error-${key}` : undefined}
        data-testid={`input-${key}`}
        required={!optional}
        disabled={submitMutation.isPending}
        maxLength={key === "linkedin" ? 500 : key === "fullName" || key === "role" || key === "city" ? 160 : key === "country" ? 100 : 254}
        className="field-input min-h-[3.25rem] disabled:cursor-wait disabled:opacity-70"
      />
      {errors[key] && <span id={`error-${key}`} className="field-error block" role="alert">{errors[key]}</span>}
    </div>
  );

  return (
    <Layout lang={language}>
      <Helmet htmlAttributes={{ lang: language }}>
        <title>Founding Partners — Suply</title>
        <meta name="description" content="Help exporters and importers reduce shipment losses. Introduce them to Suply’s shipment intelligence, and earn recurring income on eligible paid shipments." />
        <link rel="canonical" href="https://suply.co/partners" />
        <meta property="og:title" content="Suply Founding Partners" />
        <meta property="og:description" content="Help exporters and importers reduce shipment losses. Earn recurring income on their shipments." />
      </Helmet>

      {/* Hero */}
      <section className="pt-8 md:pt-12">
        <div className="container-x text-center">
          <Reveal y={10}>
            <div className="segmented" role="group" aria-label={ui.language[language]}>
              {(["en", "es"] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  lang={l}
                  aria-pressed={language === l}
                  aria-label={partnerCopy[l === "en" ? "es" : "en"].language}
                  onClick={() => setLanguage(l)}
                  className="min-h-11 min-w-[3.5rem] cursor-pointer px-4"
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
          </Reveal>
          <SplitReveal
            key={language}
            as="h1"
            trigger="mount"
            text={c.hero}
            className={cn(
              "type-display mx-auto mt-8 md:mt-10",
              language === "es" ? "max-w-[72rem] lg:text-[5.25rem]" : "max-w-[64rem]",
            )}
          />
          <Reveal delay={0.35} y={12}>
            <div className="mt-9 flex flex-col items-center gap-5">
              <Button onClick={scrollToForm} data-testid="button-apply-hero" className="max-w-full whitespace-normal text-center">
                {c.apply}
              </Button>
              <p className="text-sm text-gray-60">
                {c.alreadyPartner}{" "}
                <a href={LOGIN_URL} className="link-underline text-ink">
                  {c.login}
                </a>
              </p>
            </div>
          </Reveal>
        </div>
        <Reveal delay={0.2} y={40} className="container-wide mt-12 md:mt-14">
          <GrowFrame>
            <HeroMedia alt="Fresh produce moving through the supply chain" />
          </GrowFrame>
        </Reveal>
      </section>

      {/* What Suply does and what partners do: the statement and its paragraph share the page's left edge. */}
      <section className="section">
        <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-6">
          <ScrollFill key={language} text={c.productIntro} className="type-h2 lg:col-span-10" />
          <Reveal className="lg:col-span-7">
            <p className="text-xl-body text-gray-60">{c.partnerIntro}</p>
          </Reveal>
        </div>
      </section>

      {/* The story: how it works, step by step */}
      <section className="section bg-gray-5" aria-labelledby="partners-story-title">
        <div className="container-x">
          <SplitReveal id="partners-story-title" key={language} text={c.storyTitle} className="type-h1 max-w-[60rem]" />
          <div className="mt-14 md:mt-20">
            <StorySteps paragraphs={c.storyParagraphs} />
          </div>
        </div>
      </section>

      {/* Who we're looking for: where partners come from, what we look for in them, and how we work together. */}
      <section className="section" aria-labelledby="partners-fit-title">
        <div className="container-x">
          <div className="max-w-[52rem]">
            <SplitReveal id="partners-fit-title" key={language} text={c.fitTitle} className="type-h1 max-w-[40rem]" />
            <Reveal delay={0.1}>
              <p className="text-l-body mt-6 max-w-[44rem] text-gray-60 lg:mt-8">{c.fitIntro}</p>
            </Reveal>
          </div>

          <div className="mt-14 grid gap-12 md:mt-20 lg:grid-cols-12 lg:gap-6">
            <Reveal className="lg:col-span-4">
              <h3 className="type-h4">{c.backgroundsTitle}</h3>
              <ul className="mt-6 border-t border-gray-20">
                {c.backgrounds.map((b) => (
                  <li key={b} className="border-b border-gray-20 py-3.5 text-[1rem] leading-snug">
                    {b}
                  </li>
                ))}
              </ul>
              <p className="mt-5 max-w-[24rem] text-[0.9375rem] leading-relaxed text-gray-60">{c.backgroundsNote}</p>
            </Reveal>
            <div className="lg:col-span-8">
              <Reveal>
                <h3 className="type-h4">{c.qualitiesTitle}</h3>
              </Reveal>
              <Stagger as="ul" className="mt-6 grid gap-4 sm:grid-cols-2" stagger={0.08}>
                {c.qualities.map((q, i) => {
                  const Icon = QUALITY_ICONS[i];
                  return (
                    <StaggerItem as="li" key={q.title} className="flex flex-col rounded-[1.5rem] bg-gray-5 p-6 md:p-7">
                      <span aria-hidden className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink">
                        <Icon className="h-5 w-5" strokeWidth={1.6} />
                      </span>
                      <h4 className="mt-8 text-[1.1875rem] font-medium leading-snug tracking-[-0.01em] md:mt-10">{q.title}</h4>
                      <p className="mt-3 text-[0.9375rem] leading-relaxed text-gray-60 md:text-[1rem]">{q.body}</p>
                    </StaggerItem>
                  );
                })}
              </Stagger>
            </div>
          </div>

          <Reveal className="mt-14 grid gap-5 border-t border-gray-20 pt-10 md:mt-20 md:pt-12 lg:grid-cols-12 lg:gap-6">
            <h3 className="type-h3 lg:col-span-4">{c.alongsideTitle}</h3>
            <p className="text-l-body max-w-[44rem] text-gray-60 lg:col-span-8">{c.alongside}</p>
          </Reveal>
        </div>
      </section>

      {/* What it's worth */}
      <section className="section" aria-labelledby="partners-worth-title">
        <div className="container-x">
          <div className="max-w-[52rem]">
            <SplitReveal id="partners-worth-title" key={language} text={c.worthTitle} className="type-h1 max-w-[40rem]" />
            <Reveal delay={0.1}>
              <p className="text-l-body mt-6 max-w-[44rem] text-gray-60 lg:mt-8">{c.worthIntro}</p>
            </Reveal>
          </div>

          <PartnerEarnings c={c} language={language} />
        </div>
      </section>

      {/* Perspectives */}
      <section className="section pt-0" id="partner-perspectives" aria-labelledby="perspectives-heading">
        <div className="container-x">
          <SplitReveal id="perspectives-heading" key={language} text={c.perspectivesTitle} className="type-h1 max-w-[44rem]" />
          <Stagger className="no-scrollbar -mx-4 mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:mt-16 md:grid md:grid-cols-3 md:overflow-visible md:px-0 md:pb-0">
            {c.perspectives.map((perspective, i) => (
              <StaggerItem key={perspective.location} className="w-[86%] shrink-0 snap-start md:w-auto">
                <figure className="group flex h-full flex-col overflow-hidden rounded-[1.5rem] bg-gray-5">
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <img
                      src={PERSPECTIVE_IMAGES[i]}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-brand group-hover:scale-[1.04]"
                    />
                    <span className="glass absolute left-4 top-4 rounded-full px-3 py-1.5 text-sm font-medium text-white">
                      {perspective.location}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-6 md:p-7">
                    <span aria-hidden className="block h-8 text-[4.5rem] leading-[0.95] tracking-[-0.05em] text-gray-30">“</span>
                    <blockquote className="mt-3">
                      <p className="text-[1.0625rem] leading-[1.6] text-gray-70">{perspective.quote}</p>
                    </blockquote>
                    {perspective.role && (
                      <figcaption className="mt-auto flex items-center gap-2.5 border-t border-gray-20 pt-5 text-sm">
                        <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-signal" />
                        {perspective.role}
                      </figcaption>
                    )}
                  </div>
                </figure>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Application */}
      <section className="pb-4 md:pb-6" id="partner-application">
        <div className="container-wide">
          <div className="surface-panel bg-sage-20 px-5 py-14 md:px-10 md:py-20 lg:px-16 lg:py-28">
            <div className="mx-auto grid max-w-[80rem] gap-10 lg:grid-cols-12 lg:gap-6">
              <div className="lg:col-span-5">
                <div className="lg:sticky lg:top-[calc(var(--header-h)+3rem)]">
                  <SplitReveal key={language} text={c.closeTitle} className="type-h1 max-w-[30rem]" />
                  <Reveal delay={0.1}>
                    <p className="text-l-body mt-8 max-w-[30rem] text-sage-60">{c.closeBody}</p>
                    <p className="text-l-body mt-5 max-w-[30rem] text-sage-60">{c.closeInvitation}</p>
                  </Reveal>
                </div>
              </div>
              <Reveal delay={0.1} className="lg:col-span-6 lg:col-start-7">
                <div className="rounded-[1.5rem] bg-white p-6 shadow-[0_30px_60px_-30px_rgb(30_32_29/0.35)] md:rounded-[2rem] md:p-10">
                  <h3 className="type-h3">{c.formTitle}</h3>
                  <p className="mt-3 text-[0.9375rem] leading-relaxed text-gray-60">{c.formIntro}</p>
                  {status !== "success" && (
                    <form ref={formRef} onSubmit={onSubmit} noValidate className="mt-8 grid gap-5">
                      {input("fullName", c.name, "name")}
                      {input("email", c.email, "email", "email")}
                      <div className="grid gap-5 sm:grid-cols-2">
                        {input("role", c.role, "organization-title")}
                        <CountrySelect value={values.country} onChange={(country) => setField("country", country)} language={language} label={c.country} placeholder={c.countryPlaceholder} searchPlaceholder={c.countrySearch} emptyText={c.countryEmpty} disabled={submitMutation.isPending} error={errors.country} />
                      </div>
                      <div className="grid gap-5 sm:grid-cols-2">
                        {input("city", c.city, "address-level2", "text", true)}
                        {input("linkedin", c.linkedin, "url", "url", true)}
                      </div>
                      <p className="text-[0.8125rem] leading-relaxed text-gray-60">
                        {c.privacy}{" "}
                        <SmartLink href="/privacy" className="link-underline text-ink">{c.privacyLink}</SmartLink>.
                      </p>
                      <Button
                        type="submit"
                        className="mt-1 w-full"
                        arrow={!submitMutation.isPending}
                        disabled={submitMutation.isPending}
                        data-testid="button-submit-application"
                      >
                        {submitMutation.isPending ? c.sending : status === "error" ? c.retry : c.submit}
                      </Button>
                    </form>
                  )}
                  {status === "error" && (
                    <p className="mt-5 rounded-2xl bg-error-light px-4 py-3 text-[0.9375rem] leading-relaxed text-error-deep" role="alert" data-testid="status-application-error">
                      {c.error}
                    </p>
                  )}
                  {status === "success" && (
                    <p
                      ref={successRef}
                      tabIndex={-1}
                      className="mt-8 flex gap-4 rounded-2xl bg-signal-soft p-5 text-[1.0625rem] leading-relaxed text-ink md:p-6"
                      role="status"
                      data-testid="status-application-success"
                    >
                      <span aria-hidden className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-signal">
                        <CheckIcon className="h-3.5 w-3.5" />
                      </span>
                      <span>{c.success(firstName)}</span>
                    </p>
                  )}
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
