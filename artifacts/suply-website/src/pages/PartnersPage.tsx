import { useMemo, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import { motion, useReducedMotion } from "framer-motion";
import { useSubmitPartnerApplication } from "@workspace/api-client-react";
import { useLang } from "@/i18n/LangContext";
import { partnerCopy } from "@/i18n/partners";
import { translations } from "@/i18n/translations";
import { CountrySelect } from "@/components/CountrySelect";
import "./partners.css";

const HERO_IMAGES = ["/pexels-kelly-6572479.jpg", "/cargopl1.webp", "/truckhero.webp"];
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

export default function PartnersPage() {
  const { lang } = useLang();
  const [language, setLanguage] = useState<"en" | "es">(lang === "es" ? "es" : "en");
  const c = partnerCopy[language];
  const reduceMotion = useReducedMotion();
  const heroImage = useMemo(() => HERO_IMAGES[Math.floor(Math.random() * HERO_IMAGES.length)], []);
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
  const scrollToForm = () => document.getElementById("partner-application")?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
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
  const reveal = { initial: reduceMotion ? false : { opacity: 0, y: 18 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-50px" }, transition: { duration: .48, ease: [.22, 1, .36, 1] as [number, number, number, number] } };
  const input = (key: keyof typeof values, label: string, autoComplete: string, type = "text", optional = false) => (
    <div className="partners-field" key={key}>
      <label htmlFor={`partner-${key}`}>{label}{optional && <span className="ml-1 font-normal text-black/45">({c.optional})</span>}</label>
      <input id={`partner-${key}`} name={key} type={type} autoComplete={autoComplete} value={values[key]} onChange={(e) => setField(key, e.target.value)} aria-invalid={Boolean(errors[key])} aria-describedby={errors[key] ? `error-${key}` : undefined} data-testid={`input-${key}`} required={!optional} disabled={submitMutation.isPending} maxLength={key === "linkedin" ? 500 : key === "fullName" || key === "role" || key === "city" ? 160 : key === "country" ? 100 : 254} />
      {errors[key] && <span id={`error-${key}`} className="text-xs text-red-700" role="alert">{errors[key]}</span>}
    </div>
  );

  return (
    <main className="partners-page min-h-[100dvh] font-sans">
      <Helmet htmlAttributes={{ lang: language }}>
        <title>Founding Partners — Suply</title>
        <meta name="description" content="Help exporters reduce shipment losses. Introduce them to Suply’s tracking devices and shipment intelligence, and earn recurring income on eligible paid shipments." />
        <link rel="canonical" href="https://suply.co/partners" />
        <meta property="og:title" content="Suply Founding Partners" />
        <meta property="og:description" content="Help exporters reduce shipment losses. Earn recurring income as they ship." />
      </Helmet>
      <nav className="fixed top-[28px] left-1/2 -translate-x-1/2 w-[88%] sm:w-[93%] md:w-[96%] max-w-[1320px] rounded-[14px] bg-suply-white border border-suply-black/[0.08] px-6 py-3 flex items-center justify-between z-50 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
        <a href="/" aria-label="Suply home" className="flex items-center">
          <img src="/logo_white (1).png" alt="Suply" className="h-[28px] w-auto" style={{ filter: "invert(1)" }} />
        </a>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setLanguage(language === "en" ? "es" : "en")}
            type="button"
            aria-label={`Switch language to ${c.language}`}
            className="font-sans text-[13px] text-suply-black/40 hover:text-suply-black transition-colors cursor-pointer"
          >
            {language === "en" ? "ES" : "EN"}
          </button>
          <a href="https://suply.app/login" className="inline-flex items-center justify-center bg-suply-black text-suply-white rounded-[8px] px-5 py-2 font-sans text-[14px] font-medium transition-transform duration-200 hover:scale-[0.98]">
            {translations[language].nav.login}
          </a>
        </div>
      </nav>
      <section className="w-full min-h-[100dvh] p-2 sm:p-3 md:p-4 flex">
        <div className="relative flex-1 rounded-[20px] sm:rounded-[24px] overflow-hidden flex flex-col justify-end pt-[132px] pb-7 sm:pb-10 md:pb-16 lg:pb-24 px-5 sm:px-6 md:px-[48px] lg:px-[80px]">
          <img
            src={heroImage}
            alt="Fresh produce moving through the supply chain"
            className="absolute inset-0 w-full h-full object-cover object-center [filter:brightness(0.84)_saturate(0.84)_contrast(1.04)]"
          />
          <div className="absolute inset-0 bg-suply-black/10" />
          <div className="absolute inset-0" style={{ background: "linear-gradient(90deg, rgba(10, 10, 10, 0.68) 0%, rgba(10, 10, 10, 0.32) 50%, rgba(10, 10, 10, 0.1) 100%)" }} />
          <div className="absolute inset-0" style={{ background: "linear-gradient(0deg, rgba(10, 10, 10, 0.74) 0%, rgba(10, 10, 10, 0.28) 42%, rgba(10, 10, 10, 0.12) 100%)" }} />
          <div className="hero-sun-rays" />
          <div className="hero-grain" />
          <div className="relative z-10 w-full max-w-[1280px] mx-auto text-suply-white">
            <motion.div {...reveal}>
              <p className="section-label block mb-5 text-suply-white/70">{c.eyebrow}</p>
              <h1 className="text-[40px] sm:text-[52px] md:text-[80px] lg:text-[112px] max-w-[1000px] mb-4 sm:mb-5 md:mb-8 text-suply-white leading-[1.0]">
                {c.hero}
              </h1>
            </motion.div>
            <div className="lg:hidden">
              <motion.div {...reveal} transition={{ ...reveal.transition, delay: .2 }} className="mb-5">
                <button onClick={scrollToForm} className="w-full rounded-[8px] bg-suply-white text-suply-black px-6 py-[14px] text-[15px] font-medium transition-transform duration-200 hover:scale-[0.98] cursor-pointer" data-testid="button-apply-hero">{c.apply}</button>
                <p className="mt-4 text-[13px] text-suply-white/70">{c.alreadyPartner} <a href="https://suply.app/login" className="text-suply-white underline underline-offset-4">{c.login}</a></p>
              </motion.div>
            </div>
            <div className="hidden lg:flex justify-end">
              <div className="flex flex-col items-end justify-end">
                <motion.div {...reveal} transition={{ ...reveal.transition, delay: .2 }} className="flex flex-col items-end">
                  <button onClick={scrollToForm} className="rounded-[8px] bg-suply-white text-suply-black px-[28px] py-[14px] font-sans text-[15px] font-medium transition-transform duration-200 hover:scale-[0.98] cursor-pointer" data-testid="button-apply-hero">{c.apply}</button>
                  <p className="mt-4 text-[13px] text-suply-white/70">{c.alreadyPartner} <a href="https://suply.app/login" className="text-suply-white underline underline-offset-4">{c.login}</a></p>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="partners-section">
        <div className="partners-wrap">
          <motion.div {...reveal} className="partners-partner-intro">
            <p>{c.productIntro}</p>
            <p className="mt-6">{c.partnerIntro}</p>
          </motion.div>
          <div className="partners-story">
            <motion.h2 {...reveal} className="partners-heading">{c.storyTitle}</motion.h2>
            <motion.div {...reveal} className="partners-story-body">
              {c.storyParagraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </motion.div>
          </div>
        </div>
      </section>

      <section className="partners-section partners-worth">
        <div className="partners-wrap partners-worth-grid">
          <motion.div {...reveal}>
            <p className="partners-kicker mb-5 text-black/45">{c.worthEyebrow}</p>
            <h2 className="partners-heading mb-7">{c.worthTitle}</h2>
            <p className="max-w-[570px] text-[16px] leading-[1.75] text-black/70">{c.worthIntro}</p>
            <p className="mt-5 max-w-[570px] text-[15px] leading-[1.75] text-black/70">{c.ratesIntro}</p>
          </motion.div>
          <motion.div {...reveal} className="partners-earnings" aria-label={c.earnings}>
            <div className="partners-earnings-total"><span className="mb-2 block text-[10px] font-bold uppercase tracking-[.12em] text-white/55">{c.earnings}</span><strong>{language === "es" ? "US$3.000" : "US$3,000"}</strong><span className="mt-3 block text-[12px] leading-relaxed text-white/70">{c.totalAssumptions}</span><span className="mt-1 block text-[12px] leading-relaxed text-white/70">{c.annualVolume}</span></div>
            <table className="partners-table">
              <thead><tr><th>{c.volume}</th><th>{c.commission}</th></tr></thead>
              <tbody>
                <tr><td>{c.first}</td><td>{language === "es" ? "US$1,00" : "US$1.00"} {c.each}</td></tr>
                <tr><td>{c.next}</td><td>{language === "es" ? "US$1,50" : "US$1.50"} {c.each}</td></tr>
                <tr><td>{c.remaining}</td><td>{language === "es" ? "US$2,00" : "US$2.00"} {c.each}</td></tr>
              </tbody>
            </table>
            <p className="partners-note mt-4">{c.assumption}</p>
          </motion.div>
        </div>
        <motion.div {...reveal} className="partners-wrap partners-claims">
          <h3>{c.claimsTitle}</h3>
          <p>{c.claims}</p>
        </motion.div>
      </section>

      <section className="partners-section partners-perspectives" id="partner-perspectives" aria-labelledby="perspectives-heading">
        <div className="partners-wrap">
          <h2 className="partners-heading" id="perspectives-heading">{c.perspectivesTitle}</h2>
          <div className="partners-perspectives-grid">
            {c.perspectives.map((perspective) => (
              <figure className="partners-perspective" key={perspective.location}>
                <div className="partners-perspective-location">{perspective.location}</div>
                <span className="partners-perspective-mark" aria-hidden="true">“</span>
                <blockquote><p>{perspective.quote}</p></blockquote>
                {perspective.role && <figcaption>{perspective.role}</figcaption>}
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="partners-section partners-apply" id="partner-application">
        <div className="partners-wrap partners-apply-grid">
          <motion.div {...reveal} className="pt-1 md:pt-8">
            <p className="partners-kicker mb-5 text-suply-mint">{c.closeEyebrow}</p>
            <h2 className="partners-heading mb-6 text-white">{c.closeTitle}</h2>
            <p className="max-w-[420px] text-[16px] leading-[1.7] text-white/60">{c.closeBody}</p>
            <p className="mt-5 max-w-[420px] text-[16px] leading-[1.7] text-white/60">{c.closeInvitation}</p>
          </motion.div>
          <motion.div {...reveal} className="partners-form-card">
            <h3 className="text-[25px] leading-tight">{c.formTitle}</h3>
            <p className="mt-2 text-[13px] leading-[1.6] text-black/55">{c.formIntro}</p>
            {status !== "success" && <form ref={formRef} onSubmit={onSubmit} noValidate>
              {input("fullName", c.name, "name")}
              {input("email", c.email, "email", "email")}
              <div className="partners-form-row">
                {input("role", c.role, "organization-title")}
                <CountrySelect value={values.country} onChange={(country) => setField("country", country)} language={language} label={c.country} placeholder={c.countryPlaceholder} searchPlaceholder={c.countrySearch} emptyText={c.countryEmpty} disabled={submitMutation.isPending} error={errors.country} />
              </div>
              <div className="partners-form-row">{input("city", c.city, "address-level2", "text", true)}{input("linkedin", c.linkedin, "url", "url", true)}</div>
              <p className="mt-5 text-[11px] leading-[1.6] text-black/55">{c.privacy} <a href="/privacy" className="font-semibold underline underline-offset-2">{c.privacyLink}</a>.</p>
              <button className="partners-submit mt-5 w-full" type="submit" disabled={submitMutation.isPending} data-testid="button-submit-application">{submitMutation.isPending ? c.sending : status === "error" ? c.retry : c.submit}</button>
            </form>}
            {status === "error" && <p className="partners-status partners-status--error" role="alert" data-testid="status-application-error">{c.error}</p>}
            {status === "success" && <p ref={successRef} tabIndex={-1} className="partners-status partners-status--success" role="status" data-testid="status-application-success">{c.success(firstName)}</p>}
          </motion.div>
        </div>
      </section>
      <footer className="partners-footer flex flex-wrap items-center justify-between gap-4 bg-[#171b18] px-6 py-6 text-[12px] text-white/40 md:px-12">
        <p>© {new Date().getFullYear()} Suply Ltd. {c.footer}</p>
        <div className="flex gap-5"><a href="/trust" className="hover:text-white">Trust</a><a href="/terms" className="hover:text-white">Terms</a><a href="/privacy" className="hover:text-white">{c.privacyLink}</a></div>
      </footer>
    </main>
  );
}
