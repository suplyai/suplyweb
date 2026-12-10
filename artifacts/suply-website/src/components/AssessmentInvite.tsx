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
      className="btn btn-light-lg group w-full whitespace-normal px-5 text-center !text-base sm:px-[1.6rem] sm:!text-[1.0625rem]"
    >
      {!reduce && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full ring-2 ring-white"
          initial={{ opacity: 0.6, scale: 1 }}
          animate={{ opacity: 0, scale: 1.08 }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut", repeatDelay: 0.6 }}
        />
      )}
      <span>{children}</span>
      <ArrowRight className="btn-arrow h-[1.125rem] w-[1.125rem] shrink-0" aria-hidden="true" />
    </a>
  );
}

const CARD =
  "relative w-full max-w-[60rem] rounded-[1.25rem] bg-ink/45 p-5 text-left text-white ring-1 ring-white/15 backdrop-blur-xl sm:rounded-[1.5rem] sm:p-8 lg:p-10";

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
      <div className={CARD}>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.35fr_1fr] lg:items-center lg:gap-12">
          <div>
            <h3 className="type-h3 text-balance text-white">{c.title(name)}</h3>
            <p className="mt-4 max-w-[32rem] text-base leading-[1.6] text-white/75">{c.body(left)}</p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {facts.map((f) => (
                <li
                  key={f.id}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-white/10 py-1.5 pl-2.5 pr-3.5 text-sm text-white ring-1 ring-white/20"
                >
                  <Check className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
                  <span className="sr-only">{f.label}: </span>
                  {f.value}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="mb-3 flex items-end justify-between gap-4">
              <span className="text-[3rem] leading-none tracking-[-0.04em] tabular-nums lg:text-[3.75rem]">{pct}%</span>
              <span className="pb-1 text-right text-sm text-white/70">{c.left(left)}</span>
            </div>
            <div
              className="mb-7 h-1.5 w-full overflow-hidden rounded-full bg-white/15"
              role="progressbar"
              aria-valuenow={pct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={c.filled}
            >
              <motion.div
                className="h-full rounded-full bg-signal"
                initial={{ width: 0 }}
                whileInView={{ width: `${pct}%` }}
                viewport={{ once: true, amount: 0.6 }}
                transition={{ duration: 1.1, ease: [0.4, 0, 0.2, 1], delay: 0.2 }}
              />
            </div>
            <InviteButton href={href}>{c.button(name, left)}</InviteButton>
            <p className="mt-3 text-center text-sm text-white/70">{c.sub}</p>
          </div>
        </div>
      </div>
    );
  }

  const c = COPY[l].fresh;
  return (
    <div className={CARD}>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.35fr_1fr] lg:items-center lg:gap-12">
        <div>
          <h3 className="type-h3 text-balance text-white">{c.title}</h3>
          <p className="mt-4 max-w-[32rem] text-base leading-[1.6] text-white/75">{c.body}</p>
          <ul className="mt-6 space-y-3">
            {c.points.map((p, i) => {
              const Icon = POINT_ICONS[i];
              return (
                <li key={p} className="flex items-center gap-3 text-[0.9375rem] text-white">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15">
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
          <p className="mt-3 text-center text-sm text-white/70">{c.sub}</p>
          <p className="mt-6 border-t border-white/15 pt-5 text-center text-sm leading-[1.6] text-white/75">
            {c.tip}{" "}
            <button
              type="button"
              onClick={goToWebsiteField}
              className="relative cursor-pointer font-medium text-white underline underline-offset-4 after:absolute after:-inset-x-1 after:-inset-y-3 after:content-[''] hover:text-white/80"
            >
              {c.tipLink}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
