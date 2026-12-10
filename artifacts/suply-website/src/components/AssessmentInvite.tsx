import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, FileText, Gauge, TrendingDown } from "lucide-react";
import { useLang } from "../i18n/LangContext";
import { usePersonalisation } from "../personalisation/PersonalisationContext";
import { categoryFor, knownFacts, prefillSelections } from "../pages/assessment/prefill";
import { goToWebsiteField } from "../personalisation/focusEntry";
import { track } from "../personalisation/activity";

type Lang = "en" | "es";

const COPY = {
  en: {
    known: {
      title: (name: string) => `We've started ${name}'s assessment.`,
      body: (left: number) =>
        `Filled in from your website and public trade records. ${
          left === 0 ? "Check it" : left === 1 ? "Answer one more question" : `Answer ${left} more questions`
        } to see where your cold chain is losing margin.`,
      filled: "filled in from what we know",
      left: (n: number) => (n === 0 ? "Nothing left to answer" : n === 1 ? "1 question left" : `${n} questions left`),
      button: (name: string, left: number) => (left === 0 ? `See ${name}'s assessment` : `Finish ${name}'s assessment`),
      sub: "Free. About a minute. A report for your leadership team.",
    },
    fresh: {
      title: "How intelligent is your cold chain?",
      body: "Three quick questions. A free report on where your cold chain is losing margin, and what closes the gap.",
      points: ["A score against what good looks like", "What the gaps are costing you", "A report for your leadership team"],
      button: "Start your free assessment",
      sub: "About two minutes. No sign-up to see your results.",
      tip: "Or enter your website at the top of the page and we'll fill it in for you.",
      tipLink: "Enter your website",
    },
  },
  es: {
    known: {
      title: (name: string) => `Ya empezamos la evaluación de ${name}.`,
      body: (left: number) =>
        `Completada con lo que dicen su web y los registros públicos de comercio. ${
          left === 0 ? "Revísela" : left === 1 ? "Responda una pregunta más" : `Responda ${left} preguntas más`
        } para ver dónde su cadena de frío pierde margen.`,
      filled: "completado con lo que sabemos",
      left: (n: number) => (n === 0 ? "No queda nada por responder" : n === 1 ? "Queda 1 pregunta" : `Quedan ${n} preguntas`),
      button: (name: string, left: number) => (left === 0 ? `Ver la evaluación de ${name}` : `Termine la evaluación de ${name}`),
      sub: "Gratis. Alrededor de un minuto. Un informe para su dirección.",
    },
    fresh: {
      title: "¿Qué tan inteligente es su cadena de frío?",
      body: "Tres preguntas rápidas. Un informe gratuito sobre dónde su cadena de frío pierde margen y qué cierra la brecha.",
      points: ["Una puntuación frente a lo que es hacerlo bien", "Lo que le cuestan las brechas", "Un informe para su dirección"],
      button: "Empiece su evaluación gratuita",
      sub: "Unos dos minutos. Sin registro para ver sus resultados.",
      tip: "O escriba su web arriba y la completamos por usted.",
      tipLink: "Escriba su web",
    },
  },
} as const;

const POINT_ICONS = [Gauge, TrendingDown, FileText];

/** The big white button, with a slow halo so it reads as the next step. */
function InviteButton({ href, children }: { href: string; children: React.ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <a
      href={href}
      onClick={() => track("assessment")}
      className="group relative inline-flex w-full items-center justify-center gap-2 rounded-[10px] bg-suply-white px-4 sm:px-6 py-4 sm:py-[18px] text-center font-sans text-[15px] sm:text-[16px] lg:text-[17px] font-semibold text-suply-black shadow-[0_10px_40px_rgba(0,0,0,0.25)] transition-transform duration-200 hover:scale-[0.985]"
    >
      {!reduce && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[10px] ring-2 ring-suply-white"
          initial={{ opacity: 0.6, scale: 1 }}
          animate={{ opacity: 0, scale: 1.08 }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut", repeatDelay: 0.6 }}
        />
      )}
      <span>{children}</span>
      <ArrowRight className="h-[18px] w-[18px] shrink-0 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
    </a>
  );
}

/**
 * The call to take the cold chain assessment. On a tailored page it shows how
 * much is already filled in from the research, so the visitor finishes it.
 */
export function AssessmentInvite() {
  const { lang } = useLang();
  const l = lang as Lang;
  const { view, state } = usePersonalisation();
  const href = l === "es" ? "/assessment?lang=es" : "/assessment";

  if (view?.company) {
    const c = COPY[l].known;
    const name = view.company.name;
    const pre = prefillSelections(view, l);
    const fields = [pre.category, pre.mode, pre.originRegion, pre.destMarket, pre.annualVolume, pre.maturity];
    const pct = Math.round((fields.filter((f) => f !== undefined && f !== null && f !== "").length / fields.length) * 100);
    const left = (categoryFor(view) ? 0 : 1) + (pre.maturity ? 0 : 1);
    const order = ["ships", "mode", "lane", "ports", "loggers", "carriers"];
    const facts = knownFacts(view, l, state.profile)
      .filter((f) => order.includes(f.id))
      .sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))
      .slice(0, 4);

    return (
      <div className="relative w-full max-w-[960px] rounded-[16px] border border-suply-white/20 bg-suply-black/35 p-6 text-left text-suply-white backdrop-blur-md sm:p-8 lg:p-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-12 lg:items-center">
          <div>
            <h3 className="mb-4 font-display text-[30px] uppercase leading-[1.02] text-suply-white sm:text-[36px] lg:text-[44px]">{c.title(name)}</h3>
            <p className="mb-6 max-w-[520px] font-sans text-[15px] leading-[1.6] text-suply-white/80 lg:text-[16px]">{c.body(left)}</p>
            <ul className="flex flex-wrap gap-2">
              {facts.map((f) => (
                <li
                  key={f.id}
                  className="inline-flex items-center gap-1.5 rounded-full border border-suply-white/25 bg-suply-white/10 py-1.5 pl-2 pr-3 font-sans text-[13px] text-suply-white"
                >
                  <Check className="h-3.5 w-3.5 text-suply-mint" aria-hidden="true" />
                  <span className="sr-only">{f.label}: </span>
                  {f.value}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="mb-3 flex items-end justify-between gap-4">
              <span className="font-display text-[48px] leading-none lg:text-[60px]">{pct}%</span>
              <span className="pb-1 text-right font-sans text-[13px] text-suply-white/70">{c.left(left)}</span>
            </div>
            <div
              className="mb-7 h-2 w-full overflow-hidden rounded-full bg-suply-white/15"
              role="progressbar"
              aria-valuenow={pct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={c.filled}
            >
              <motion.div
                className="h-full rounded-full bg-suply-mint"
                initial={{ width: 0 }}
                whileInView={{ width: `${pct}%` }}
                viewport={{ once: true, amount: 0.6 }}
                transition={{ duration: 1.1, ease: [0.4, 0, 0.2, 1], delay: 0.2 }}
              />
            </div>
            <InviteButton href={href}>{c.button(name, left)}</InviteButton>
            <p className="mt-3 text-center font-sans text-[13px] text-suply-white/70">{c.sub}</p>
          </div>
        </div>
      </div>
    );
  }

  const c = COPY[l].fresh;
  return (
    <div className="relative w-full max-w-[960px] rounded-[16px] border border-suply-white/20 bg-suply-black/35 p-6 text-left text-suply-white backdrop-blur-md sm:p-8 lg:p-10">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-12 lg:items-center">
        <div>
          <h3 className="mb-4 font-display text-[30px] uppercase leading-[1.02] text-suply-white sm:text-[36px] lg:text-[44px]">{c.title}</h3>
          <p className="mb-6 max-w-[520px] font-sans text-[15px] leading-[1.6] text-suply-white/80 lg:text-[16px]">{c.body}</p>
          <ul className="space-y-3">
            {c.points.map((p, i) => {
              const Icon = POINT_ICONS[i];
              return (
                <li key={p} className="flex items-center gap-3 font-sans text-[15px] text-suply-white">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-suply-white/12 border border-suply-white/20">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  {p}
                </li>
              );
            })}
          </ul>
        </div>
        <div>
          <InviteButton href={href}>{c.button}</InviteButton>
          <p className="mt-3 text-center font-sans text-[13px] text-suply-white/70">{c.sub}</p>
          <p className="mt-6 border-t border-suply-white/15 pt-5 text-center font-sans text-[13px] leading-[1.6] text-suply-white/75">
            {c.tip}{" "}
            <button type="button" onClick={goToWebsiteField} className="cursor-pointer font-medium text-suply-white underline underline-offset-4">
              {c.tipLink}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
