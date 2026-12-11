import React, { useState, useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { Helmet } from "react-helmet-async";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  Beef, Boxes, Cherry, Coffee, Download, FileText, Fish, Flower2, Gauge, Milk, Pill, Plane, Route, Salad, Shell, Ship, Truck,
  Waypoints, Wine, type LucideIcon,
} from "lucide-react";
import { Layout } from "@/components/site/Layout";
import { ButtonLink, CheckIcon, buttonClass } from "@/components/site/primitives";
import { CountUp, EASE, EASE_EXPO, Reveal, SplitReveal, Stagger, StaggerItem, ClipReveal } from "@/components/site/motion";
import { getLenis } from "@/components/site/SmoothScroll";
import { Wordmark } from "@/components/site/Logo";
import { ChoiceMark, choiceCardClass, useRadioGroup } from "@/components/tools/Choice";
import { BackArrow, PlusMinus, Spinner } from "@/components/tools/icons";
import "@/components/tools/tools.css";
import { ui } from "@/content/nav";
import { cn } from "@/lib/utils";
import {
  CATEGORIES, MODES, MATURITY, COPY,
  type CategoryKey, type ModeKey, type MaturityKey, type Lang, type Score, type Selections,
  getStage4Text, getScorecard, getGapSummary, getModeUnit,
} from "./assessmentData";
import { generateAndDownloadPDF } from "./AssessmentPdf";
import { readSavedView } from "../../personalisation/PersonalisationContext";
import { CompanyMark } from "../../personalisation/CompanyMark";
import type { PersonalView } from "../../personalisation/resolve";
import type { CompanyProfile } from "../../personalisation/types";
import { knownFacts, originFromVisitor, prefillSelections } from "./prefill";
import { fetchVisitorCountry } from "../../personalisation/countryHint";
import { chooseLang } from "../../i18n/langPreference";

// ─── Icons (line icons in place of the data's emoji) ─────────────────────────

const CATEGORY_ICONS: Record<CategoryKey, LucideIcon> = {
  produce: Salad, berries: Cherry, flowers: Flower2, seafood: Fish, shellfish: Shell,
  proteins: Beef, dairy: Milk, pharma: Pill, coffee: Coffee, wine: Wine,
};
const MODE_ICONS: Record<ModeKey, LucideIcon> = { ocean: Ship, air: Plane, road: Truck, multimodal: Waypoints };

// ─── Score badge ──────────────────────────────────────────────────────────────

const SCORE_LABELS: Record<Score, Record<Lang, string>> = {
  pass: { en: 'In place', es: 'Cumple' },
  partial: { en: 'Partly', es: 'En parte' },
  fail: { en: 'Gap', es: 'Brecha' },
};

/** Status pills on the dark scorecard: in place in signal green, gaps in amber, partly in between. */
const STATUS_ON_DARK: Record<Score, string> = {
  pass: 'bg-signal/15 text-signal',
  partial: 'bg-white/10 text-white/80',
  fail: 'bg-warning/15 text-warning',
};

function ScoreGlyph({ score, className }: { score: Score; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden className={cn("h-3 w-3 shrink-0", className)}>
      {score === 'pass' && <path d="m3 8.5 3.2 3.2L13 4.8" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />}
      {score === 'partial' && <path d="M3.5 8h9" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />}
      {score === 'fail' && <path d="m4 4 8 8M12 4l-8 8" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />}
    </svg>
  );
}

function ScoreBadge({ score, lang }: { score: Score; lang: Lang }) {
  const cls: Record<Score, string> = {
    pass: 'bg-success-light text-signal-deep',
    partial: 'bg-warning-light text-warning-deep',
    fail: 'bg-error-light text-error-deep',
  };
  return (
    <span className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium", cls[score])}>
      <ScoreGlyph score={score} /> {SCORE_LABELS[score][lang]}
    </span>
  );
}

// ─── Progress ─────────────────────────────────────────────────────────────────

const STAGE_LABELS_EN = ['What you move','How it moves','Where you are today','Your report'];
const STAGE_LABELS_ES = ['Qué mueve','Cómo se mueve','Dónde está hoy','Su informe'];

function LangToggle({ lang, setLang, compact = false, className }: { lang: Lang; setLang: (l: Lang) => void; compact?: boolean; className?: string }) {
  return (
    <div className={cn("segmented [&>button]:min-h-[2.25rem]", className)} role="group" aria-label={ui.language[lang]}>
      {(['en', 'es'] as Lang[]).map(l => (
        <button key={l} type="button" lang={l} aria-pressed={lang === l} onClick={() => setLang(l)}>
          {compact ? l.toUpperCase() : l === 'en' ? 'English' : 'Español'}
        </button>
      ))}
    </div>
  );
}

function ProgressLine({ pct, className, ...rest }: { pct: number; className?: string } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("relative h-[3px] rounded-full bg-gray-20", className)} {...rest}>
      <motion.div
        className="absolute inset-y-0 left-0 rounded-full bg-ink"
        initial={false}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.9, ease: EASE_EXPO }}
      >
        <span className="absolute -right-1 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-signal shadow-[0_0_0_3px_rgb(69_237_125/0.25)]" />
      </motion.div>
    </div>
  );
}

function FlowRail({ stage, lang, setLang }: { stage: number; lang: Lang; setLang: (l: Lang) => void }) {
  const labels = lang === 'en' ? STAGE_LABELS_EN : STAGE_LABELS_ES;
  const total = 4; // stages 1–4 shown in progress
  const shown = Math.min(Math.max(stage, 0), total);
  const pct = Math.max((shown / total) * 100, 0);
  const progressProps = {
    role: "progressbar" as const,
    "aria-valuemin": 0,
    "aria-valuemax": total,
    "aria-valuenow": shown,
    "aria-valuetext": `${shown}/${total} · ${labels[stage - 1] ?? ''}`,
  };
  return (
    <>
      {/* Small screens: one line and a bar */}
      <div className="lg:hidden">
        <div className="flex items-center justify-between gap-4">
          <p className="min-w-0 text-[0.9375rem] leading-tight">
            <span className="tabular-nums text-gray-50">{shown}/{total}</span>
            <span className="mx-2 text-gray-30" aria-hidden>·</span>
            <span className="text-ink">{labels[stage - 1]}</span>
          </p>
          <LangToggle lang={lang} setLang={setLang} compact />
        </div>
        <ProgressLine pct={pct} className="mt-4" {...progressProps} />
      </div>

      {/* Large screens: the sticky step list */}
      <div className="hidden lg:sticky lg:top-[calc(var(--header-h)+2.5rem)] lg:block">
        <ProgressLine pct={pct} className="mt-2" {...progressProps} />
        <ol className="mt-9">
          {labels.map((l, i) => {
            const n = i + 1;
            const state = n < stage ? 'done' : n === stage ? 'current' : 'todo';
            return (
              <li key={l} aria-current={state === 'current' ? 'step' : undefined} className="relative flex items-center gap-4 pb-7 last:pb-0">
                {i < labels.length - 1 && (
                  <span
                    aria-hidden
                    className={cn(
                      "absolute left-[0.8125rem] top-[1.875rem] bottom-[0.25rem] w-px transition-colors duration-700",
                      n < stage ? "bg-ink" : "bg-gray-20",
                    )}
                  />
                )}
                <span
                  aria-hidden
                  className={cn(
                    "relative flex h-[1.625rem] w-[1.625rem] shrink-0 items-center justify-center rounded-full border text-[0.75rem] tabular-nums transition-colors duration-500",
                    state === 'done' && "border-ink bg-ink text-white",
                    state === 'current' && "border-ink bg-white text-ink",
                    state === 'todo' && "border-gray-20 bg-white text-gray-50",
                  )}
                >
                  {state === 'done' ? (
                    <CheckIcon className="h-3 w-3" />
                  ) : state === 'current' ? (
                    <span className="h-2 w-2 rounded-full bg-signal shadow-[0_0_0_3px_rgb(69_237_125/0.25)]" />
                  ) : (
                    n
                  )}
                </span>
                <span
                  className={cn(
                    "text-[1.0625rem] leading-tight transition-colors duration-500",
                    state === 'current' ? "text-ink" : state === 'done' ? "text-gray-60" : "text-gray-50",
                  )}
                >
                  {l}
                </span>
              </li>
            );
          })}
        </ol>
        <LangToggle lang={lang} setLang={setLang} className="mt-12" />
      </div>
    </>
  );
}

// ─── Shared pieces for the question stages ────────────────────────────────────

/** The question: large headline and helper. Takes focus when the step opens. */
function QuestionHead({ title, helper }: { title: string; helper?: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);
  return (
    <div ref={ref} tabIndex={-1} className="outline-none">
      <SplitReveal as="h1" trigger="mount" text={title} className="type-h1 max-w-[46rem]" />
      {helper && (
        <Reveal delay={0.2} y={12}>
          <p className="text-l-body text-pretty mt-5 max-w-[40rem] text-gray-60">{helper}</p>
        </Reveal>
      )}
    </div>
  );
}

function BackButton({ lang, onClick }: { lang: Lang; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={buttonClass("outline-lg", "group")}>
      <BackArrow />
      <span>{lang === 'en' ? 'Back' : 'Atrás'}</span>
    </button>
  );
}

function StageActions({ lang, label, onNext, onBack, disabled, note }: {
  lang: Lang; label: string; onNext: () => void; onBack?: () => void; disabled?: boolean; note?: string;
}) {
  return (
    <Reveal delay={0.3} y={12} className="mt-10 border-t border-gray-20 pt-8">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={onNext} disabled={disabled} className={buttonClass("primary")}>
          <span>{label}</span>
          <svg viewBox="0 0 16 16" fill="none" aria-hidden className="btn-arrow h-[1em] w-[1em] shrink-0">
            <path d="M1.5 8h12.2M8.8 3.1 13.7 8l-4.9 4.9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
          </svg>
        </button>
        {onBack && <BackButton lang={lang} onClick={onBack} />}
      </div>
      {note && <p className="mt-5 max-w-[36rem] text-sm leading-relaxed text-gray-50">{note}</p>}
    </Reveal>
  );
}

function IconTile({ icon: Icon, checked, className }: { icon: LucideIcon; checked: boolean; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center rounded-[0.875rem] transition-colors duration-300 ease-brand",
        checked ? "bg-sage-20 text-ink" : "bg-gray-5 text-gray-70 group-hover:bg-sage-10",
        className,
      )}
    >
      <Icon className="h-5 w-5" strokeWidth={1.5} />
    </span>
  );
}

function RequiredMark() {
  return <span aria-hidden className="text-error-deep">*</span>;
}

// ─── STAGE 0 — Landing ────────────────────────────────────────────────────────

const LANDING_ICONS: LucideIcon[] = [Boxes, Route, Gauge, FileText];

function StepIcon({ icon: Icon, last }: { icon: LucideIcon; last: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex h-11 w-11 items-center justify-center rounded-[0.875rem]",
        last ? "bg-white/10 text-white" : "bg-white text-ink",
      )}
    >
      <Icon className="h-5 w-5" strokeWidth={1.5} />
    </span>
  );
}

function Stage0({ lang, setLang, onStart }: { lang: Lang; setLang: (l: Lang) => void; onStart: () => void }) {
  const c = COPY[lang].stage0;
  const labels = lang === 'en' ? STAGE_LABELS_EN : STAGE_LABELS_ES;
  return (
    <>
      <section className="pb-14 pt-14 md:pb-20 md:pt-24">
        <div className="container-x text-center">
          <SplitReveal
            as="h1"
            trigger="mount"
            text={c.headline}
            className="type-h1 mx-auto max-w-[58rem] md:text-[4.5rem] md:leading-[0.98]"
          />
          <Reveal delay={0.25} y={16}>
            <p className="text-xl-body mx-auto mt-7 max-w-[46rem] text-gray-60">
              <span className="text-ink">{c.eyebrow}</span> {c.sub}
            </p>
          </Reveal>
          <Reveal delay={0.35} y={12}>
            <div className="mt-10 flex flex-col items-center gap-5">
              <button type="button" onClick={onStart} className={buttonClass("primary")}>
                <span>{c.cta}</span>
                <svg viewBox="0 0 16 16" fill="none" aria-hidden className="btn-arrow h-[1em] w-[1em] shrink-0">
                  <path d="M1.5 8h12.2M8.8 3.1 13.7 8l-4.9 4.9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
                </svg>
              </button>
              <p className="max-w-[30rem] text-sm leading-relaxed text-gray-50">{c.quiet}</p>
              <LangToggle lang={lang} setLang={setLang} className="mt-1" />
            </div>
          </Reveal>
        </div>
      </section>

      <section className="pb-24 md:pb-32">
        <div className="container-x">
          <ClipReveal className="media-frame">
            <div className="media-frame-ring">
              <div className="media-frame-inner bg-white">
                <img
                  src="/containerq.webp"
                  alt=""
                  width={1792}
                  height={896}
                  className="mx-auto aspect-[2/1] w-full max-w-[64rem] object-cover md:aspect-[2.4/1]"
                />
              </div>
            </div>
          </ClipReveal>
          <Stagger className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" stagger={0.07}>
            {labels.map((l, i) => {
              const last = i === labels.length - 1;
              return (
                <StaggerItem
                  key={l}
                  className={cn(
                    "card flex min-h-[9.5rem] flex-col justify-between md:min-h-[11rem]",
                    last ? "bg-ink text-white" : "bg-gray-5",
                  )}
                >
                  <StepIcon icon={LANDING_ICONS[i]} last={last} />
                  <span className="flex items-center gap-2.5 type-h4">
                    {last && <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-signal shadow-[0_0_0_3px_rgb(69_237_125/0.22)]" />}
                    {l}
                  </span>
                </StaggerItem>
              );
            })}
          </Stagger>
        </div>
      </section>
    </>
  );
}

// ─── STAGE 0 (tailored) — What we already know ────────────────────────────────

type KnownView = PersonalView & { company: NonNullable<PersonalView['company']> };

function KnownStage({ lang, view, profile, onContinue, onEdit, onFresh }: {
  lang: Lang; view: KnownView; profile: CompanyProfile | null;
  onContinue: () => void; onEdit: (stage: 1 | 2 | 3) => void; onFresh: () => void;
}) {
  const name = view.company.name;
  const facts = knownFacts(view, lang, profile);
  const es = lang === 'es';
  return (
    <section className="pb-24 pt-14 md:pb-32 md:pt-20">
      <div className="container-x">
        <div className="mx-auto max-w-[52rem]">
          <Reveal y={12}>
            <div className="flex items-center gap-3">
              <CompanyMark favicon={view.company.favicon} initial={view.company.initial} size={44} tone="dark" />
              <span className="text-[1.0625rem] text-ink">{name}</span>
            </div>
          </Reveal>
          <SplitReveal
            as="h1"
            trigger="mount"
            text={es ? `¿Qué tan inteligente es la cadena de frío de ${name}?` : `How intelligent is ${name}'s cold chain?`}
            className="type-h1 mt-8 max-w-[48rem]"
          />
          <Reveal delay={0.2} y={14}>
            <p className="text-l-body text-pretty mt-6 max-w-[40rem] text-gray-60">
              {es
                ? `Ya completamos lo que sabemos de ${name} a partir de su web y de registros públicos de comercio. Revíselo, cambie lo que no sea correcto y su informe está a dos pasos.`
                : `We've already filled in what we know about ${name} from its website and public trade records. Check it, change anything that isn't right, and your report is two steps away.`}
            </p>
          </Reveal>

          <Reveal delay={0.3} y={18}>
            <dl className="surface-panel mt-10 divide-y divide-gray-20 border border-gray-20 bg-white">
              {facts.map((f) => (
                <div key={f.id} className="flex flex-col gap-1 px-5 py-4 sm:flex-row sm:items-start sm:gap-6 md:px-7">
                  <dt id={`as-known-${f.id}`} className="shrink-0 pt-0.5 text-sm text-gray-60 sm:w-[12rem]">{f.label}</dt>
                  <dd className="flex min-w-0 flex-1 items-start justify-between gap-4">
                    <span className="min-w-0">
                      <span className="block text-[1.0625rem] leading-snug text-ink">{f.value}</span>
                      {f.note && <span className="mt-1 block text-sm text-gray-50">{f.note}</span>}
                    </span>
                    {f.edit && (
                      <button
                        type="button"
                        onClick={() => onEdit(f.edit!)}
                        aria-describedby={`as-known-${f.id}`}
                        className="-my-2.5 inline-flex min-h-[2.75rem] shrink-0 cursor-pointer items-center text-sm text-gray-60 transition-colors hover:text-ink"
                      >
                        <span className="link-draw">{es ? 'Cambiar' : 'Change'}</span>
                      </button>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <Reveal delay={0.4} y={12}>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <button type="button" onClick={onContinue} className={buttonClass("primary")}>
                <span>{es ? 'Se ve bien, continuar' : 'Looks right, continue'}</span>
                <svg viewBox="0 0 16 16" fill="none" aria-hidden className="btn-arrow h-[1em] w-[1em] shrink-0">
                  <path d="M1.5 8h12.2M8.8 3.1 13.7 8l-4.9 4.9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
                </svg>
              </button>
              <button type="button" onClick={onFresh} className={buttonClass("outline-lg")}>
                {es ? 'Empezar desde cero' : 'Start from scratch'}
              </button>
            </div>
            <p className="mt-6 max-w-[36rem] text-sm leading-relaxed text-gray-50">
              {es ? 'Unos dos minutos. Recibirá un informe completo para compartir con su equipo directivo.' : "About two minutes. You'll leave with a full report you can share with your leadership team."}
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

// ─── STAGE 1 — Category ───────────────────────────────────────────────────────

function Stage1({ lang, sel, setSel, onNext, onBack }: { lang: Lang; sel: Selections; setSel: (s: Selections) => void; onNext: () => void; onBack: () => void }) {
  const c = COPY[lang].stage1;
  const radio = useRadioGroup(CATEGORIES.map(ct => ct.key), sel.category, (k) => setSel({ ...sel, category: k }));
  return (
    <>
      <QuestionHead title={c.headline} helper={c.prompt} />
      <div role="radiogroup" aria-label={c.prompt} className="mt-10">
        <Stagger className="grid gap-3 sm:grid-cols-2" stagger={0.035} delay={0.15}>
          {CATEGORIES.map((cat, i) => {
            const checked = sel.category === cat.key;
            return (
              <StaggerItem key={cat.key} className="h-full" y={16}>
                <button {...radio(cat.key, i)} className={choiceCardClass(checked, "flex h-full w-full items-center gap-4 p-3.5 pr-5 md:p-4 md:pr-5")}>
                  <IconTile icon={CATEGORY_ICONS[cat.key]} checked={checked} className="h-12 w-12" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[1.0625rem] leading-snug text-ink">{cat.label[lang]}</span>
                    <span className="mt-0.5 block text-sm leading-snug text-gray-60">{cat.description[lang]}</span>
                  </span>
                  <ChoiceMark checked={checked} />
                </button>
              </StaggerItem>
            );
          })}
        </Stagger>
      </div>
      <StageActions lang={lang} label={c.cta} onNext={onNext} onBack={onBack} disabled={!sel.category} />
    </>
  );
}

// ─── STAGE 2 — Mode ───────────────────────────────────────────────────────────

function Stage2({ lang, sel, setSel, onNext, onBack }: { lang: Lang; sel: Selections; setSel: (s: Selections) => void; onNext: () => void; onBack: () => void }) {
  const c = COPY[lang].stage2;
  const radio = useRadioGroup(MODES.map(m => m.key), sel.mode, (k) => setSel({ ...sel, mode: k }));
  return (
    <>
      <QuestionHead title={c.headline} helper={c.helper} />
      <div role="radiogroup" aria-label={c.prompt} className="mt-10">
        <Stagger className="grid grid-cols-2 gap-3 xl:grid-cols-4" stagger={0.06} delay={0.15}>
          {MODES.map((mode, i) => {
            const checked = sel.mode === mode.key;
            return (
              <StaggerItem key={mode.key} className="h-full">
                <button {...radio(mode.key, i)} className={choiceCardClass(checked, "flex h-full w-full flex-col p-4 md:p-5")}>
                  <span className="flex items-start justify-between gap-3">
                    <IconTile icon={MODE_ICONS[mode.key]} checked={checked} className="h-12 w-12" />
                    <ChoiceMark checked={checked} />
                  </span>
                  <span className="mt-8 block type-h5 font-normal text-ink md:mt-12">{mode.label[lang]}</span>
                  <span className="mt-1 block text-sm leading-snug text-gray-60">{mode.description[lang]}</span>
                </button>
              </StaggerItem>
            );
          })}
        </Stagger>
      </div>
      <StageActions lang={lang} label={c.cta} onNext={onNext} onBack={onBack} disabled={!sel.mode} />
    </>
  );
}

// ─── STAGE 3 — Maturity + context ─────────────────────────────────────────────

function Stage3({ lang, sel, setSel, onNext, onBack }: { lang: Lang; sel: Selections; setSel: (s: Selections) => void; onNext: () => void; onBack: () => void }) {
  const c = COPY[lang].stage3;
  const mode = MODES.find(m => m.key === sel.mode)!;
  const unitLabel = getModeUnit(mode, lang);
  const maturityKeys: MaturityKey[] = ['none', 'loggers', 'mixed', 'realtime'];
  const canContinue = !!sel.maturity && !!sel.originRegion && !!sel.destMarket && !!sel.annualVolume;
  const radio = useRadioGroup(maturityKeys, sel.maturity, (k) => setSel({ ...sel, maturity: k }));

  return (
    <>
      <QuestionHead title={c.headline} helper={c.helper} />

      <div role="radiogroup" aria-label={c.prompt} className="mt-10">
        <Stagger className="grid gap-3 md:grid-cols-2" stagger={0.06} delay={0.15}>
          {maturityKeys.map((key, i) => {
            const m = MATURITY[key];
            const checked = sel.maturity === key;
            return (
              <StaggerItem key={key} className="h-full">
                <button {...radio(key, i)} className={choiceCardClass(checked, "flex h-full w-full items-start gap-4 p-5")}>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[1.0625rem] leading-snug text-ink">{m.label[lang]}</span>
                    <span className="mt-1.5 block text-sm leading-relaxed text-gray-60">{m.description[lang]}</span>
                  </span>
                  <ChoiceMark checked={checked} className="mt-0.5" />
                </button>
              </StaggerItem>
            );
          })}
        </Stagger>
      </div>

      {/* Lane: origin and destination */}
      <Reveal delay={0.25} y={16}>
        <fieldset className="mt-12">
          <legend className="type-h5 flex items-center gap-1 text-ink">
            {lang === 'en' ? 'Choose an example lane' : 'Elija una ruta de ejemplo'}
            <RequiredMark />
          </legend>
          <div className="mt-4 grid gap-2 rounded-[1.5rem] bg-gray-5 p-4 md:grid-cols-[1fr_auto_1fr] md:items-end md:gap-3 md:p-5">
            <div>
              <label htmlFor="as-origin" className="field-label text-gray-60">{c.originLabel}</label>
              <select
                id="as-origin"
                aria-required="true"
                value={sel.originRegion}
                onChange={e => setSel({ ...sel, originRegion: e.target.value })}
                data-empty={!sel.originRegion}
                className="field-input tool-select"
              >
                <option value="">{lang === 'en' ? 'Select origin region…' : 'Seleccionar región de origen…'}</option>
                {COPY[lang].origins.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-3 py-1 md:h-[3.1rem] md:py-0">
              <span className="h-px flex-1 bg-gray-30 md:hidden" aria-hidden />
              <span className="flex items-center gap-1.5 text-sm text-gray-60">
                {lang === 'en' ? 'ships to' : 'envía a'}
                <svg viewBox="0 0 16 16" fill="none" aria-hidden className="h-3.5 w-3.5 rotate-90 md:rotate-0">
                  <path d="M1.5 8h12.2M8.8 3.1 13.7 8l-4.9 4.9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
                </svg>
              </span>
              <span className="h-px flex-1 bg-gray-30 md:hidden" aria-hidden />
            </div>
            <div>
              <label htmlFor="as-dest" className="field-label text-gray-60">{c.destLabel}</label>
              <select
                id="as-dest"
                aria-required="true"
                value={sel.destMarket}
                onChange={e => setSel({ ...sel, destMarket: e.target.value })}
                data-empty={!sel.destMarket}
                className="field-input tool-select"
              >
                <option value="">{lang === 'en' ? 'Select destination market…' : 'Seleccionar mercado de destino…'}</option>
                {COPY[lang].destinations.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>
        </fieldset>
      </Reveal>

      {/* Volume */}
      <Reveal delay={0.3} y={16}>
        <div className="mt-8">
          <label htmlFor="as-volume" className="type-h5 flex items-center gap-1 text-ink">
            {lang === 'en' ? 'Annual volume on this lane' : 'Volumen anual en esta ruta'}
            <RequiredMark />
          </label>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[1.5rem] bg-gray-5 p-4 md:p-5">
            <input
              id="as-volume"
              type="number"
              min={1}
              inputMode="numeric"
              aria-required="true"
              placeholder="0"
              value={sel.annualVolume ?? ''}
              onChange={e => setSel({ ...sel, annualVolume: e.target.value ? parseInt(e.target.value) : null })}
              className="field-input tool-nospin w-[11rem] text-[1.5rem] tabular-nums"
            />
            <span className="text-l-body text-gray-60">{unitLabel}s / {lang === 'en' ? 'year' : 'año'}</span>
          </div>
        </div>
      </Reveal>

      <StageActions lang={lang} label={c.cta} onNext={onNext} onBack={onBack} disabled={!canContinue} note={c.reassurance} />
    </>
  );
}

// ─── Accordion helper ─────────────────────────────────────────────────────────

function AccordionSection({ id, title, children, open, onToggle }: {
  id: string; title: string; children: React.ReactNode; open: boolean; onToggle: () => void;
}) {
  const reduced = useReducedMotion();
  const btnId = `as-acc-${id}`;
  const panelId = `as-acc-${id}-panel`;
  return (
    <div className="border-t border-gray-20 first:border-t-0">
      <h3>
        <button
          id={btnId}
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={panelId}
          className="group flex w-full items-center justify-between gap-6 py-5 text-left"
        >
          <span className="type-h5 font-normal text-ink">{title}</span>
          <span
            className={cn(
              "icon-btn h-9 w-9 border transition-colors duration-300",
              open ? "border-ink bg-ink text-white" : "border-gray-30 text-ink group-hover:border-ink",
            )}
          >
            <PlusMinus open={open} />
          </span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            role="region"
            aria-labelledby={btnId}
            initial={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={reduced ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.5, ease: EASE }}
            className="overflow-hidden"
          >
            <div className="pb-8">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Report cover ─────────────────────────────────────────────────────────────

function ReportCover({ lang, sel }: { lang: Lang; sel: Selections }) {
  const labels = lang === 'en' ? STAGE_LABELS_EN : STAGE_LABELS_ES;
  const c3 = COPY[lang].stage3;
  const cat = CATEGORIES.find(ct => ct.key === sel.category)!;
  const mode = MODES.find(m => m.key === sel.mode)!;
  const scorecard = getScorecard(sel.maturity!);
  const gapText = getGapSummary(sel.maturity!, cat, mode, lang);
  const unitLabel = getModeUnit(mode, lang);
  const counts = { pass: 0, partial: 0, fail: 0 } as Record<Score, number>;
  scorecard.forEach(d => { counts[d.score] += 1; });
  const facts: { label: string; value: string }[] = [
    { label: labels[0], value: cat.label[lang] },
    { label: labels[1], value: mode.label[lang] },
    { label: labels[2], value: MATURITY[sel.maturity!].detail[lang] },
    {
      label: lang === 'en' ? 'Annual volume on this lane' : 'Volumen anual en esta ruta',
      value: `${(sel.annualVolume ?? 0).toLocaleString(lang === 'en' ? 'en-US' : 'es-419')} ${unitLabel}s / ${lang === 'en' ? 'year' : 'año'}`,
    },
  ];

  return (
    <div className="grain relative overflow-hidden surface-panel bg-ink p-6 text-white md:p-10">
      <div aria-hidden className="dot-grid mask-fade-b pointer-events-none absolute inset-x-0 top-0 h-2/3 opacity-60" />
      <div className="relative">
        <Wordmark title="" className="h-5 text-white" />

        <div className="mt-12 md:mt-16">
          <p className="sr-only">
            {c3.originLabel} / {c3.destLabel}
          </p>
          <p className="type-h2 flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>{sel.originRegion}</span>
            <svg viewBox="0 0 16 16" fill="none" aria-label={lang === 'en' ? 'ships to' : 'envía a'} role="img" className="h-[0.7em] w-[0.7em] text-signal">
              <path d="M1.5 8h12.2M8.8 3.1 13.7 8l-4.9 4.9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
            </svg>
            <span>{sel.destMarket}</span>
          </p>
        </div>

        <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-white/10 pt-8">
          {facts.map(f => (
            <div key={f.label} className="min-w-0">
              <dt className="text-xs leading-snug text-white/50">{f.label}</dt>
              <dd className="mt-1.5 text-[1.0625rem] leading-snug text-white">{f.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-10 border-t border-white/10 pt-8">
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
            <p className="type-h5 text-white">{lang === 'en' ? 'Your cold chain intelligence scorecard' : 'Su evaluación de inteligencia de la cadena de frío'}</p>
            <p className="text-[1.0625rem] text-white/70">
              <CountUp value={String(counts.pass)} className="text-[1.75rem] leading-none tracking-[-0.02em] text-white" />{' '}
              {lang === 'en' ? `of ${scorecard.length} in place` : `de ${scorecard.length} implementados`}
            </p>
          </div>
          <ul className="mt-5 flex flex-wrap gap-2 text-sm" aria-hidden>
            {(['pass', 'partial', 'fail'] as Score[]).map(sc => (
              <li key={sc} className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1", STATUS_ON_DARK[sc])}>
                <ScoreGlyph score={sc} />
                {SCORE_LABELS[sc][lang]}
                <span className="tabular-nums opacity-80">{counts[sc]}</span>
              </li>
            ))}
          </ul>
          <Stagger as="ul" className="mt-6 grid gap-x-10 md:grid-cols-2" stagger={0.04} delay={0.15}>
            {scorecard.map(dim => (
              <StaggerItem as="li" key={dim.key} className="flex items-start justify-between gap-4 border-t border-white/10 py-4" y={12}>
                <div className="min-w-0">
                  <p className="text-[1rem] leading-snug text-white">{dim.label[lang]}</p>
                  <p className="mt-1 text-sm leading-snug text-white/55">{dim.failExplain[sel.maturity!][lang]}</p>
                </div>
                <span className={cn("mt-0.5 inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[0.8125rem]", STATUS_ON_DARK[dim.score])}>
                  <ScoreGlyph score={dim.score} />
                  {SCORE_LABELS[dim.score][lang]}
                </span>
              </StaggerItem>
            ))}
          </Stagger>
          <p className="text-l-body mt-8 max-w-[44rem] text-white/80">{gapText}</p>
        </div>
      </div>
    </div>
  );
}

// ─── STAGE 4 — Report (download first, full assessment expandable) ─────────────

function Stage4({ lang, setLang, sel, setSel, onBack }: {
  lang: Lang; setLang: (l: Lang) => void; sel: Selections; setSel: (s: Selections) => void;
  onBack: () => void;
}) {
  const c = COPY[lang].stage8;
  const c4 = COPY[lang].stage4;
  const c5 = COPY[lang].stage5;
  const reduced = useReducedMotion();
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [showContent, setShowContent] = useState(false);
  const [openSection, setOpenSection] = useState<string | null>(null);
  const focusRef = useRef<HTMLDivElement>(null);

  const cat = CATEGORIES.find(ct => ct.key === sel.category)!;
  const mode = MODES.find(m => m.key === sel.mode)!;
  const scorecard = getScorecard(sel.maturity!);
  const gapText = getGapSummary(sel.maturity!, cat, mode, lang);
  const { opener, journey } = getStage4Text(cat, mode, sel.maturity!, lang);
  const capabilities = COPY[lang].capabilities;

  useEffect(() => {
    focusRef.current?.focus({ preventScroll: true });
  }, []);

  const handleGetReport = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const tasks: Promise<void>[] = [generateAndDownloadPDF(sel, cat, mode, lang)];
      if (sel.email) {
        tasks.push(
          fetch('/api/assessment-report', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
              category: sel.category, mode: sel.mode, maturity: sel.maturity,
              originRegion: sel.originRegion || undefined, destMarket: sel.destMarket || undefined,
              annualVolume: sel.annualVolume || undefined,
              name: sel.name, companyName: sel.companyName, email: sel.email, lang,
            }),
          }).then(r => { if (!r.ok) throw new Error('Send failed'); })
        );
      }
      await Promise.all(tasks);
      setDone(true);
    } catch {
      setError(lang === 'en' ? 'Something went wrong — try again.' : 'Algo salió mal, inténtelo de nuevo.');
    } finally {
      setLoading(false);
    }
  }, [sel, cat, mode, lang]);

  const toggle = (key: string) => setOpenSection(prev => prev === key ? null : key);
  const building = lang === 'en' ? 'Building PDF…' : 'Generando PDF…';

  const fields: { key: 'name' | 'companyName' | 'email'; type: string; placeholder: string; autoComplete: string }[] = [
    { key: 'name', type: 'text', autoComplete: 'name', placeholder: lang === 'en' ? 'Your name (optional)' : 'Su nombre (opcional)' },
    { key: 'companyName', type: 'text', autoComplete: 'organization', placeholder: lang === 'en' ? 'Company name (optional)' : 'Nombre de la empresa (opcional)' },
    { key: 'email', type: 'email', autoComplete: 'email', placeholder: lang === 'en' ? 'Email — to also receive a copy (optional)' : 'Email — para recibir una copia (opcional)' },
  ];

  return (
    <section className="pb-24 pt-10 md:pb-32 md:pt-16">
      <div className="container-x">
        <div ref={focusRef} tabIndex={-1} className="outline-none">
          <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-6">
            <div className="min-w-0">
              <SplitReveal as="h1" trigger="mount" text={`${cat.label[lang]} · ${mode.label[lang]}`} className="type-display max-w-[64rem]" />
              <Reveal delay={0.2} y={12}>
                <p className="text-xl-body mt-5 flex items-center gap-3 text-gray-60">
                  <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-signal shadow-[0_0_0_3px_rgb(69_237_125/0.22)]" />
                  {c.sectionLabel}
                </p>
              </Reveal>
            </div>
            <LangToggle lang={lang} setLang={setLang} compact className="mt-2" />
          </div>
        </div>

        <div className="mt-10 grid gap-4 md:mt-14 lg:grid-cols-12 lg:gap-6">
          {/* Report summary */}
          <Reveal className="lg:col-span-7 lg:row-start-1" y={24}>
            <ReportCover lang={lang} sel={sel} />
          </Reveal>

          {/* Download */}
          <aside className="self-start lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1">
            <Reveal delay={0.15} y={24}>
              <div className="surface-panel border border-gray-20 bg-white p-6 shadow-[0_40px_80px_-50px_rgb(7_7_7/0.45)] md:p-8">
                {done ? (
                  <div className="flex flex-col gap-3" aria-live="polite">
                    <div className="flex items-start gap-3 rounded-[1.25rem] bg-signal-soft p-4">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-signal">
                        <CheckIcon className="h-3.5 w-3.5" />
                      </span>
                      <p className="pt-0.5 text-[0.9375rem] leading-snug text-ink">
                        {lang === 'en' ? 'Report downloaded.' : 'Informe descargado.'}
                        {sel.email ? (lang === 'en' ? ' A copy is on its way to your inbox.' : ' Una copia va a su bandeja.') : ''}
                      </p>
                    </div>
                    <button type="button" onClick={handleGetReport} disabled={loading} className={buttonClass("primary", "mt-2 w-full")}>
                      {loading ? <Spinner /> : <Download className="h-[1.05em] w-[1.05em] text-signal" aria-hidden strokeWidth={1.75} />}
                      <span>{loading ? building : (lang === 'en' ? 'Download again' : 'Descargar de nuevo')}</span>
                    </button>
                    <ButtonLink href="/calculator" variant="outline-lg" className="w-full">
                      {lang === 'en' ? 'Estimate your savings' : 'Estime sus ahorros'}
                    </ButtonLink>
                  </div>
                ) : (
                  <div>
                    <h2 className="type-h4">{lang === 'en' ? 'Get your personalised report' : 'Obtenga su informe personalizado'}</h2>
                    <p className="mt-1.5 text-sm text-gray-60">{lang === 'en' ? 'PDF downloads immediately.' : 'El PDF se descarga de inmediato.'}</p>
                    <div className="mt-6 flex flex-col gap-3">
                      {fields.map(f => (
                        <input
                          key={f.key}
                          type={f.type}
                          autoComplete={f.autoComplete}
                          aria-label={f.placeholder}
                          placeholder={f.placeholder}
                          value={sel[f.key]}
                          onChange={e => {
                            setSel({ ...sel, [f.key]: e.target.value });
                            if (f.key === 'email') setError('');
                          }}
                          onKeyDown={f.key === 'email' ? (e => { if (e.key === 'Enter') handleGetReport(); }) : undefined}
                          className="field-input"
                        />
                      ))}
                    </div>
                    <button type="button" onClick={handleGetReport} disabled={loading} className={buttonClass("primary", "mt-5 w-full")}>
                      {loading ? <Spinner /> : <Download className="h-[1.05em] w-[1.05em] text-signal" aria-hidden strokeWidth={1.75} />}
                      <span>{loading ? building : (lang === 'en' ? 'Download my report' : 'Descargar mi informe')}</span>
                    </button>
                    {error && <p role="alert" className="field-error">{error}</p>}
                    <p className="mt-4 text-xs leading-relaxed text-gray-50">
                      {lang === 'en'
                        ? 'No sign-up required. Add your email to also receive a copy you can forward to your team.'
                        : 'Sin registro. Agregue su email para recibir también una copia que pueda reenviar a su equipo.'}
                    </p>
                  </div>
                )}
              </div>
              {/* Book a call */}
              <ButtonLink
                href="https://cal.com/suply/30min"
                target="_blank"
                rel="noopener noreferrer"
                variant="outline-lg"
                className="mt-3 w-full"
              >
                {c.talkLabel}
              </ButtonLink>
            </Reveal>
          </aside>

          {/* Expandable: full assessment breakdown */}
          <Reveal className="lg:col-span-7 lg:row-start-2" y={24}>
            <div className="surface-panel bg-gray-5 p-5 md:p-8">
              <h2>
                <button
                  type="button"
                  onClick={() => setShowContent(!showContent)}
                  aria-expanded={showContent}
                  aria-controls="as-report-contents"
                  className="group flex w-full items-start justify-between gap-6 text-left"
                >
                  <span>
                    <span className="type-h4 block">{lang === 'en' ? "See what's in your report" : 'Ver qué incluye su informe'}</span>
                    <span className="mt-2 block text-sm leading-relaxed text-gray-60">
                      {lang === 'en' ? 'What goes wrong · What good looks like · Your scorecard · What closes the gap' : 'Qué sale mal · Qué es bueno · Su evaluación · Qué cierra la brecha'}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "icon-btn h-11 w-11 border transition-colors duration-300",
                      showContent ? "border-ink bg-ink text-white" : "border-gray-30 bg-white text-ink group-hover:border-ink",
                    )}
                  >
                    <PlusMinus open={showContent} />
                  </span>
                </button>
              </h2>

              <AnimatePresence initial={false}>
                {showContent && (
                  <motion.div
                    id="as-report-contents"
                    initial={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                    animate={reduced ? { opacity: 1 } : { opacity: 1, height: 'auto' }}
                    exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                    transition={{ duration: reduced ? 0 : 0.55, ease: EASE }}
                    className="overflow-hidden"
                  >
                    <div className="mt-6 rounded-[1.5rem] bg-white px-5 md:px-7">
                      {/* Section 1: What goes wrong */}
                      <AccordionSection
                        id="wrong"
                        title={lang === 'en' ? 'What goes wrong on your lane' : 'Qué sale mal en su ruta'}
                        open={openSection === 'wrong'}
                        onToggle={() => toggle('wrong')}
                      >
                        <p className="text-l-body italic text-gray-70">{opener}</p>
                        <div className="mt-6 rounded-[1.25rem] bg-gray-5 p-5">
                          <p className="text-[0.9375rem] text-ink">
                            {lang === 'en' ? 'The journey' : 'El trayecto'} · {mode.defaultTransit} {mode.transitUnit[lang]}
                          </p>
                          <ol className="mt-4 flex flex-wrap items-center gap-1.5">
                            {mode.legs[lang].map((leg, i) => (
                              <li key={leg} className="flex items-center gap-1.5">
                                <span className="rounded-full border border-gray-20 bg-white px-2.5 py-1 text-xs text-ink">{leg}</span>
                                {i < mode.legs[lang].length - 1 && (
                                  <svg viewBox="0 0 16 16" fill="none" aria-hidden className="h-3 w-3 text-gray-40">
                                    <path d="M1.5 8h12.2M8.8 3.1 13.7 8l-4.9 4.9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
                                  </svg>
                                )}
                              </li>
                            ))}
                          </ol>
                          <p className="mt-4 text-body text-gray-60">{journey}</p>
                        </div>
                        <p className="mt-6 text-body font-medium text-ink">{c4.close}</p>
                      </AccordionSection>

                      {/* Section 2: What good looks like */}
                      <AccordionSection
                        id="good"
                        title={lang === 'en' ? 'What good looks like' : 'Qué significa "bueno"'}
                        open={openSection === 'good'}
                        onToggle={() => toggle('good')}
                      >
                        <p className="text-body text-gray-60">{c5.intro}</p>
                        <ol className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-5">
                          {c5.fiveQ.map((q, i) => (
                            <li key={q} className="flex flex-col gap-4 rounded-[1.25rem] bg-sage-10 p-4">
                              <span className="mono flex h-7 w-7 items-center justify-center rounded-full bg-ink text-xs text-white">{i + 1}</span>
                              <span className="text-sm leading-snug text-ink">{q}</span>
                            </li>
                          ))}
                        </ol>
                        <div className="mt-3 rounded-[1.25rem] bg-ink px-5 py-6 text-white md:px-7">
                          <p className="type-h4">{c5.spineLine}</p>
                        </div>
                      </AccordionSection>

                      {/* Section 3: Scorecard */}
                      <AccordionSection
                        id="score"
                        title={lang === 'en' ? 'Your cold chain intelligence scorecard' : 'Su evaluación de inteligencia de la cadena de frío'}
                        open={openSection === 'score'}
                        onToggle={() => toggle('score')}
                      >
                        <div className="overflow-hidden rounded-[1.25rem] border border-gray-20">
                          <div className="hidden grid-cols-12 gap-3 bg-gray-5 px-4 py-3 text-xs text-gray-60 sm:grid">
                            <div className="col-span-7">Dimension</div>
                            <div className="col-span-3 text-right">{lang === 'en' ? 'Today' : 'Hoy'}</div>
                            <div className="col-span-2 text-right">{lang === 'en' ? 'With Suply' : 'Con Suply'}</div>
                          </div>
                          {scorecard.map(dim => (
                            <div key={dim.key} className="grid grid-cols-12 items-start gap-x-3 gap-y-3 border-t border-gray-20 px-4 py-4 first:border-t-0 sm:first:border-t">
                              <div className="col-span-12 sm:col-span-7">
                                <p className="text-[0.9375rem] text-ink">{dim.label[lang]}</p>
                                <p className="mt-1 text-[0.8125rem] leading-snug text-gray-60">{dim.failExplain[sel.maturity!][lang]}</p>
                              </div>
                              <div className="col-span-6 flex items-center gap-2 sm:col-span-3 sm:justify-end">
                                <span className="text-xs text-gray-50 sm:hidden">{lang === 'en' ? 'Today' : 'Hoy'}</span>
                                <ScoreBadge score={dim.score} lang={lang} />
                              </div>
                              <div className="col-span-6 flex items-center justify-end gap-2 sm:col-span-2">
                                <span className="text-xs text-gray-50 sm:hidden">{lang === 'en' ? 'With Suply' : 'Con Suply'}</span>
                                <span className="inline-flex items-center rounded-full bg-success-light px-2.5 py-1 text-signal-deep">
                                  <ScoreGlyph score="pass" />
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="mt-3 rounded-[1.25rem] bg-ink px-5 py-5 md:px-6">
                          <p className="text-body text-white/85">{gapText}</p>
                        </div>
                      </AccordionSection>

                      {/* Section 4: What closes the gap */}
                      <AccordionSection
                        id="close"
                        title={lang === 'en' ? 'What closes the gap' : 'Qué cierra la brecha'}
                        open={openSection === 'close'}
                        onToggle={() => toggle('close')}
                      >
                        <ul className="flex flex-col gap-3">
                          {capabilities.map(cap => (
                            <li key={cap.id} className="overflow-hidden rounded-[1.25rem] border border-gray-20">
                              <div className="flex items-center gap-4 border-b border-gray-20 bg-gray-5 px-4 py-3">
                                <span className="mono flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-xs text-gray-60 ring-1 ring-gray-20">{cap.id}</span>
                                <div className="min-w-0">
                                  <p className="text-[0.9375rem] text-ink">{cap.title}</p>
                                  <p className="text-xs text-gray-50">{cap.subtitle}</p>
                                </div>
                              </div>
                              <div className="grid gap-4 px-4 py-4 sm:grid-cols-2">
                                <div>
                                  <p className="text-sm text-gray-50">{lang === 'en' ? 'The gap' : 'La brecha'}</p>
                                  <p className="mt-1.5 text-sm leading-relaxed text-gray-60">{cap.gap}</p>
                                </div>
                                <div>
                                  <p className="flex items-center gap-2 text-sm text-ink">
                                    <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-signal" />
                                    {lang === 'en' ? 'Benefit' : 'Beneficio'}
                                  </p>
                                  <p className="mt-1.5 text-sm leading-relaxed text-ink">{cap.benefit}</p>
                                </div>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </AccordionSection>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </Reveal>
        </div>

        <div className="mt-10 border-t border-gray-20 pt-8">
          <BackButton lang={lang} onClick={onBack} />
        </div>
      </div>
    </section>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

const stepVariants = {
  enter: (dir: number) => ({ opacity: 0, x: dir > 0 ? 40 : -40 }),
  center: { opacity: 1, x: 0 },
  exit: (dir: number) => ({ opacity: 0, x: dir > 0 ? -24 : 24 }),
};
const fadeVariants = { enter: { opacity: 0 }, center: { opacity: 1 }, exit: { opacity: 0 } };

export default function AssessmentPage() {
  const reduced = useReducedMotion();
  const [stage, setStage] = useState(0);
  const [dir, setDir] = useState(1);
  const [lang, setLangState] = useState<Lang>('en');
  // Picking a language here is a choice: keep it for the rest of the site, and in the address.
  const setLang = (l: Lang) => {
    chooseLang(l);
    setLangState(l);
    const url = new URL(window.location.href);
    if (l === 'es') url.searchParams.set('lang', 'es');
    else url.searchParams.delete('lang');
    window.history.replaceState(window.history.state, '', url);
  };
  const EMPTY: Selections = {
    category: null, mode: null, maturity: null,
    originRegion: '', destMarket: '', annualVolume: null, name: '', companyName: '', email: '',
  };
  const [sel, setSel] = useState<Selections>(EMPTY);

  // ?lang=es opens the assessment in Spanish. Read after hydration, before paint.
  const langRef = useRef(lang);
  langRef.current = lang;
  useLayoutEffect(() => {
    const param = new URLSearchParams(window.location.search).get('lang');
    if (param === 'es') {
      langRef.current = 'es';
      setLangState('es');
    }
  }, []);

  // What the home page learned about the visitor's company, if anything.
  const [known, setKnown] = useState<PersonalView | null>(null);
  const [profile, setProfile] = useState<CompanyProfile | null>(null);
  useEffect(() => {
    const saved = readSavedView();
    if (!saved) {
      // No company yet: a visitor from Latin America starts with their origin filled in.
      let live = true;
      void fetchVisitorCountry().then((iso) => {
        const origin = live ? originFromVisitor(iso, langRef.current) : null;
        if (origin) setSel((s) => (s.originRegion ? s : { ...s, originRegion: origin }));
      });
      return () => {
        live = false;
      };
    }
    const { view } = saved;
    setSel((s) => ({ ...s, ...prefillSelections(view, langRef.current) }));
    if (view.company) {
      setKnown(view);
      setProfile(saved.profile);
    }
    return undefined;
    // Read once, after hydration; the prerendered page has no saved view.
  }, []);
  // Region answers are stored as display text; carry them across a language switch.
  const prevLang = useRef(lang);
  useEffect(() => {
    const from = prevLang.current;
    prevLang.current = lang;
    if (from === lang) return;
    const move = (v: string, key: 'origins' | 'destinations') => {
      const i = COPY[from][key].indexOf(v);
      return i >= 0 ? COPY[lang][key][i] : v;
    };
    setSel((s) => ({ ...s, originRegion: move(s.originRegion, 'origins'), destMarket: move(s.destMarket, 'destinations') }));
  }, [lang]);
  const knownCompany = known && known.company ? (known as KnownView) : null;

  const go = (n: number) => {
    setDir(n > stage ? 1 : -1);
    setStage(n);
    getLenis()?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };
  const next = () => go(stage + 1);
  const back = () => go(stage - 1);

  const screen = stage === 0 ? 'landing' : stage < 4 ? 'flow' : 'report';
  const variants = reduced ? fadeVariants : stepVariants;

  return (
    <Layout lang={lang} footer={stage === 0 || stage === 4}>
      <Helmet>
        <title>Cold Chain Maturity Assessment — Suply</title>
        <meta name="description" content="Evaluate your cold chain monitoring maturity and identify the gaps that determine whether losses get recovered or absorbed. A free diagnostic tool for exporters." />
        <link rel="canonical" href="https://suply.co/assessment" />
        <meta property="og:title" content="Cold Chain Maturity Assessment — Suply" />
        <meta property="og:description" content="A free diagnostic for exporters. Measure your cold chain monitoring maturity and identify where losses go unrecovered." />
        <meta property="og:url" content="https://suply.co/assessment" />
        <meta name="twitter:title" content="Cold Chain Maturity Assessment — Suply" />
        <meta name="twitter:description" content="A free diagnostic for exporters. Measure your cold chain maturity and identify where losses go unrecovered." />
      </Helmet>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={screen}
          initial={{ opacity: 0, y: reduced ? 0 : 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduced ? 0 : -8 }}
          transition={{ duration: reduced ? 0.15 : 0.45, ease: EASE }}
        >
          {screen === 'landing' && (knownCompany ? (
            <KnownStage
              lang={lang}
              view={knownCompany}
              profile={profile}
              onContinue={() => go(sel.category && sel.mode ? 3 : sel.category ? 2 : 1)}
              onEdit={(n) => go(n)}
              onFresh={() => { setSel(EMPTY); setKnown(null); go(1); }}
            />
          ) : <Stage0 lang={lang} setLang={setLang} onStart={next} />)}

          {screen === 'flow' && (
            <section className="pb-24 pt-8 md:pt-14 lg:pb-32">
              <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-8">
                <div className="lg:col-span-4 xl:col-span-3">
                  <FlowRail stage={stage} lang={lang} setLang={setLang} />
                </div>
                <div className="min-w-0 lg:col-span-8 xl:col-span-9">
                  <AnimatePresence mode="wait" custom={dir} initial={false}>
                    <motion.div
                      key={stage}
                      custom={dir}
                      variants={variants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{ duration: reduced ? 0.15 : 0.5, ease: EASE }}
                    >
                      {stage === 1 && <Stage1 lang={lang} sel={sel} setSel={setSel} onNext={next} onBack={back} />}
                      {stage === 2 && <Stage2 lang={lang} sel={sel} setSel={setSel} onNext={next} onBack={back} />}
                      {stage === 3 && <Stage3 lang={lang} sel={sel} setSel={setSel} onNext={next} onBack={back} />}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </section>
          )}

          {screen === 'report' && sel.category && sel.mode && sel.maturity && (
            <Stage4 lang={lang} setLang={setLang} sel={sel} setSel={setSel} onBack={back} />
          )}
        </motion.div>
      </AnimatePresence>
    </Layout>
  );
}
