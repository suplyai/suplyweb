import React, { useState, useCallback } from "react";
import { Helmet } from "react-helmet-async";
import { motion, AnimatePresence } from "framer-motion";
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

// ─── Motion helpers ───────────────────────────────────────────────────────────

const slideVariants = {
  enter: (dir: number) => ({ opacity: 0, x: dir > 0 ? 48 : -48 }),
  center: { opacity: 1, x: 0 },
  exit: (dir: number) => ({ opacity: 0, x: dir > 0 ? -48 : 48 }),
};
const stageTrans = { duration: 0.38, ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number] };

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.07, duration: 0.45, ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number] } }),
};

// ─── Score badge ──────────────────────────────────────────────────────────────

function ScoreBadge({ score, lang }: { score: Score; lang: Lang }) {
  const labels: Record<Score, Record<Lang, string>> = {
    pass: { en: 'Meets good', es: 'Cumple' },
    partial: { en: 'Partially', es: 'Parcialmente' },
    fail: { en: 'Gap', es: 'Brecha' },
  };
  const cls: Record<Score, string> = {
    pass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    partial: 'bg-amber-50 text-amber-700 border-amber-200',
    fail: 'bg-red-50 text-red-700 border-red-200',
  };
  return (
    <span className={`inline-flex items-center text-[11px] font-semibold border rounded-full px-2 py-0.5 ${cls[score]}`}>
      {score === 'pass' ? '✓' : score === 'partial' ? '~' : '✗'} {labels[score][lang]}
    </span>
  );
}

// ─── Progress bar ─────────────────────────────────────────────────────────────

const STAGE_LABELS_EN = ['What you move','How it moves','Where you are today','Your report'];
const STAGE_LABELS_ES = ['Qué mueve','Cómo se mueve','Dónde está hoy','Su informe'];

function ProgressBar({ stage, lang }: { stage: number; lang: Lang }) {
  const labels = lang === 'en' ? STAGE_LABELS_EN : STAGE_LABELS_ES;
  const total = 4; // stages 1–4 shown in progress
  const shown = Math.min(Math.max(stage, 0), total);
  return (
    <div className="w-full border-b border-suply-black/[0.07] bg-suply-white/90 backdrop-blur-sm sticky top-0 z-30">
      <div className="max-w-[720px] mx-auto px-6 py-4">
        <div className="flex items-center gap-2 mb-2.5">
          <div className="flex-1 h-[3px] bg-suply-black/10 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-suply-black rounded-full"
              initial={false}
              animate={{ width: `${Math.max((shown / total) * 100, 0)}%` }}
              transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
            />
          </div>
          <span className="font-sans text-[11px] text-suply-black/35 tabular-nums shrink-0">{Math.min(shown, total)}/{total}</span>
        </div>
        <div className="hidden sm:flex items-center gap-0">
          {labels.map((l, i) => (
            <React.Fragment key={l}>
              <span className={`text-[10px] font-sans transition-colors duration-300 ${i + 1 === stage ? 'text-suply-black font-semibold' : i + 1 < stage ? 'text-suply-black/40' : 'text-suply-black/20'}`}>{l}</span>
              {i < labels.length - 1 && <span className="text-suply-black/15 mx-1.5 text-[10px]">·</span>}
            </React.Fragment>
          ))}
        </div>
        {stage > 0 && stage <= 4 && (
          <p className="sm:hidden text-[11px] font-sans font-semibold text-suply-black">{labels[stage - 1]}</p>
        )}
      </div>
    </div>
  );
}

// ─── Wrapper shared by all stages ─────────────────────────────────────────────

function StageWrap({ children, dir }: { children: React.ReactNode; dir: number }) {
  return (
    <motion.div
      custom={dir}
      variants={slideVariants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={stageTrans}
      className="w-full"
    >
      {children}
    </motion.div>
  );
}

// ─── STAGE 0 — Landing ────────────────────────────────────────────────────────

function Stage0({ lang, setLang, onStart }: { lang: Lang; setLang: (l: Lang) => void; onStart: () => void; dir: number }) {
  const c = COPY[lang].stage0;
  return (
    <StageWrap dir={1}>
      <div className="min-h-screen flex flex-col items-center justify-center px-6 py-20 text-center max-w-[680px] mx-auto">
        <motion.span variants={fadeUp} initial="hidden" animate="show" custom={0} className="section-label block mb-8">
          {c.eyebrow}
        </motion.span>
        <motion.h1 variants={fadeUp} initial="hidden" animate="show" custom={1}
          className="font-display font-extrabold text-[36px] sm:text-[52px] lg:text-[64px] uppercase text-suply-black leading-[0.92] mb-8">
          {c.headline}
        </motion.h1>
        <motion.p variants={fadeUp} initial="hidden" animate="show" custom={2}
          className="font-sans text-[16px] text-suply-black/55 leading-[1.7] mb-12 max-w-[560px]">
          {c.sub}
        </motion.p>
        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={3} className="flex flex-col items-center gap-4">
          <button
            onClick={onStart}
            className="bg-suply-black text-suply-white font-sans font-semibold text-[15px] px-8 py-4 rounded-[14px] hover:bg-suply-black/85 active:scale-[0.98] transition-all"
          >
            {c.cta} →
          </button>
          <p className="font-sans text-[13px] text-suply-black/35">{c.quiet}</p>
          <div className="flex items-center gap-1 mt-2 bg-suply-black/5 rounded-[10px] p-1">
            {(['en', 'es'] as Lang[]).map(l => (
              <button
                key={l}
                onClick={() => setLang(l)}
                className={`font-sans text-[12px] font-semibold px-3 py-1.5 rounded-[7px] transition-all ${
                  lang === l
                    ? 'bg-suply-white text-suply-black shadow-sm'
                    : 'text-suply-black/35 hover:text-suply-black/60'
                }`}
              >
                {l === 'en' ? 'English' : 'Español'}
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    </StageWrap>
  );
}

// ─── STAGE 0 (tailored) — What we already know ────────────────────────────────

function KnownStage({ lang, view, profile, onContinue, onEdit, onFresh }: {
  lang: Lang; view: PersonalView & { company: NonNullable<PersonalView['company']> }; profile: CompanyProfile | null;
  onContinue: () => void; onEdit: (stage: 1 | 2 | 3) => void; onFresh: () => void;
}) {
  const name = view.company.name;
  const facts = knownFacts(view, lang, profile);
  const es = lang === 'es';
  return (
    <StageWrap dir={1}>
      <div className="max-w-[720px] mx-auto px-6 py-16 lg:py-20">
        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={0} className="flex items-center gap-3 mb-8">
          <CompanyMark favicon={view.company.favicon} initial={view.company.initial} size={44} tone="dark" />
          <span className="font-sans font-semibold text-[16px] text-suply-black">{name}</span>
        </motion.div>
        <motion.h1 variants={fadeUp} initial="hidden" animate="show" custom={1}
          className="font-display font-extrabold text-[36px] sm:text-[52px] lg:text-[60px] uppercase text-suply-black leading-[0.95] mb-6">
          {es ? `¿Qué tan inteligente es la cadena de frío de ${name}?` : `How intelligent is ${name}'s cold chain?`}
        </motion.h1>
        <motion.p variants={fadeUp} initial="hidden" animate="show" custom={2}
          className="font-sans text-[16px] text-suply-black/60 leading-[1.7] mb-10 max-w-[600px]">
          {es
            ? `Ya completamos lo que sabemos de ${name} a partir de su web y de registros públicos de comercio. Revíselo, cambie lo que no sea correcto y su informe está a dos pasos.`
            : `We've already filled in what we know about ${name} from its website and public trade records. Check it, change anything that isn't right, and your report is two steps away.`}
        </motion.p>

        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={3}
          className="bg-suply-white border border-suply-black/10 rounded-[16px] divide-y divide-suply-black/[0.07] mb-10">
          {facts.map((f) => (
            <div key={f.id} className="flex items-start gap-4 px-5 py-4">
              <span className="font-sans text-[13px] text-suply-black/50 w-[150px] sm:w-[190px] shrink-0 pt-0.5">{f.label}</span>
              <span className="flex-1 min-w-0">
                <span className="block font-sans font-semibold text-[16px] text-suply-black">{f.value}</span>
                {f.note && <span className="block font-sans text-[12px] text-suply-black/45 mt-0.5">{f.note}</span>}
              </span>
              {f.edit && (
                <button onClick={() => onEdit(f.edit!)} className="font-sans text-[13px] text-suply-black/45 hover:text-suply-black underline decoration-suply-black/20 underline-offset-2 shrink-0 pt-0.5">
                  {es ? 'Cambiar' : 'Change'}
                </button>
              )}
            </div>
          ))}
        </motion.div>

        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={4} className="flex flex-wrap items-center gap-5">
          <button
            onClick={onContinue}
            className="bg-suply-black text-suply-white font-sans font-semibold text-[15px] px-8 py-4 rounded-[14px] hover:bg-suply-black/85 active:scale-[0.98] transition-all"
          >
            {es ? 'Se ve bien, continuar' : 'Looks right, continue'} →
          </button>
          <button onClick={onFresh} className="font-sans text-[14px] text-suply-black/45 hover:text-suply-black transition-colors">
            {es ? 'Empezar desde cero' : 'Start from scratch'}
          </button>
        </motion.div>
        <p className="font-sans text-[13px] text-suply-black/35 mt-6">
          {es ? 'Unos dos minutos. Recibirá un informe completo para compartir con su equipo directivo.' : "About two minutes. You'll leave with a full report you can share with your leadership team."}
        </p>
      </div>
    </StageWrap>
  );
}

// ─── STAGE 1 — Category ───────────────────────────────────────────────────────

function Stage1({ lang, sel, setSel, onNext, dir }: { lang: Lang; sel: Selections; setSel: (s: Selections) => void; onNext: () => void; dir: number }) {
  const c = COPY[lang].stage1;
  return (
    <StageWrap dir={dir}>
      <div className="max-w-[720px] mx-auto px-6 py-16">
        <motion.h2 variants={fadeUp} initial="hidden" animate="show" custom={0}
          className="font-display font-extrabold text-[32px] sm:text-[44px] uppercase text-suply-black leading-[0.95] mb-4">
          {c.headline}
        </motion.h2>
        <motion.p variants={fadeUp} initial="hidden" animate="show" custom={1}
          className="font-sans text-[14px] text-suply-black/45 mb-10">{c.prompt}</motion.p>
        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={2}
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-10">
          {CATEGORIES.map((cat, i) => (
            <motion.button
              key={cat.key}
              custom={i * 0.04}
              variants={fadeUp}
              onClick={() => setSel({ ...sel, category: cat.key })}
              className={`group flex flex-col items-center gap-2 rounded-[14px] border-2 px-3 py-4 transition-all duration-200 text-center hover:border-suply-black hover:shadow-sm ${
                sel.category === cat.key
                  ? 'border-suply-black bg-suply-black text-suply-white shadow-md scale-[1.02]'
                  : 'border-suply-black/12 bg-suply-white text-suply-black hover:bg-suply-off-white'
              }`}
            >
              <span className="text-2xl">{cat.icon}</span>
              <span className="font-sans font-semibold text-[12px] leading-tight">{cat.label[lang]}</span>
              <span className={`font-sans text-[10px] leading-tight transition-colors ${sel.category === cat.key ? 'text-suply-white/60' : 'text-suply-black/35 group-hover:text-suply-black/55'}`}>
                {cat.description[lang]}
              </span>
            </motion.button>
          ))}
        </motion.div>
        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={3}>
          <button
            onClick={onNext}
            disabled={!sel.category}
            className="bg-suply-black text-suply-white font-sans font-semibold text-[15px] px-8 py-4 rounded-[14px] hover:bg-suply-black/85 active:scale-[0.98] transition-all disabled:opacity-30 disabled:cursor-not-allowed disabled:active:scale-100"
          >
            {c.cta} →
          </button>
        </motion.div>
      </div>
    </StageWrap>
  );
}

// ─── STAGE 2 — Mode ───────────────────────────────────────────────────────────

function Stage2({ lang, sel, setSel, onNext, onBack, dir }: { lang: Lang; sel: Selections; setSel: (s: Selections) => void; onNext: () => void; onBack: () => void; dir: number }) {
  const c = COPY[lang].stage2;
  return (
    <StageWrap dir={dir}>
      <div className="max-w-[720px] mx-auto px-6 py-16">
        <motion.h2 variants={fadeUp} initial="hidden" animate="show" custom={0}
          className="font-display font-extrabold text-[32px] sm:text-[44px] uppercase text-suply-black leading-[0.95] mb-4">
          {c.headline}
        </motion.h2>
        <motion.p variants={fadeUp} initial="hidden" animate="show" custom={1}
          className="font-sans text-[14px] text-suply-black/45 mb-10">{c.helper}</motion.p>
        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={2}
          className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
          {MODES.map((mode, i) => (
            <motion.button
              key={mode.key}
              custom={i * 0.05}
              variants={fadeUp}
              onClick={() => setSel({ ...sel, mode: mode.key })}
              className={`group flex flex-col items-center gap-3 rounded-[14px] border-2 px-4 py-6 transition-all duration-200 text-center hover:border-suply-black hover:shadow-sm ${
                sel.mode === mode.key
                  ? 'border-suply-black bg-suply-black text-suply-white shadow-md scale-[1.02]'
                  : 'border-suply-black/12 bg-suply-white text-suply-black hover:bg-suply-off-white'
              }`}
            >
              <span className="text-3xl">{mode.icon}</span>
              <span className="font-sans font-semibold text-[14px]">{mode.label[lang]}</span>
              <span className={`font-sans text-[11px] leading-tight ${sel.mode === mode.key ? 'text-suply-white/60' : 'text-suply-black/35'}`}>
                {mode.description[lang]}
              </span>
            </motion.button>
          ))}
        </motion.div>
        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={3} className="flex items-center gap-4">
          <button onClick={onBack} className="font-sans text-[14px] text-suply-black/40 hover:text-suply-black transition-colors">← {lang === 'en' ? 'Back' : 'Atrás'}</button>
          <button
            onClick={onNext}
            disabled={!sel.mode}
            className="bg-suply-black text-suply-white font-sans font-semibold text-[15px] px-8 py-4 rounded-[14px] hover:bg-suply-black/85 active:scale-[0.98] transition-all disabled:opacity-30 disabled:cursor-not-allowed disabled:active:scale-100"
          >
            {c.cta} →
          </button>
        </motion.div>
      </div>
    </StageWrap>
  );
}

// ─── STAGE 3 — Maturity + context ─────────────────────────────────────────────

function Stage3({ lang, sel, setSel, onNext, onBack, dir }: { lang: Lang; sel: Selections; setSel: (s: Selections) => void; onNext: () => void; onBack: () => void; dir: number }) {
  const c = COPY[lang].stage3;
  const mode = MODES.find(m => m.key === sel.mode)!;
  const unitLabel = getModeUnit(mode, lang);
  const maturityKeys: MaturityKey[] = ['none', 'loggers', 'mixed', 'realtime'];
  const canContinue = !!sel.maturity && !!sel.originRegion && !!sel.destMarket && !!sel.annualVolume;

  return (
    <StageWrap dir={dir}>
      <div className="max-w-[720px] mx-auto px-6 py-16">
        <motion.h2 variants={fadeUp} initial="hidden" animate="show" custom={0}
          className="font-display font-extrabold text-[32px] sm:text-[44px] uppercase text-suply-black leading-[0.95] mb-4">
          {c.headline}
        </motion.h2>
        <motion.p variants={fadeUp} initial="hidden" animate="show" custom={1}
          className="font-sans text-[14px] text-suply-black/45 mb-8">{c.helper}</motion.p>

        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={2} className="flex flex-col gap-3 mb-10">
          {maturityKeys.map((key) => {
            const m = MATURITY[key];
            const selected = sel.maturity === key;
            return (
              <button
                key={key}
                onClick={() => setSel({ ...sel, maturity: key })}
                className={`flex items-start gap-4 rounded-[14px] border-2 px-5 py-4 text-left transition-all duration-200 ${
                  selected
                    ? 'border-suply-black bg-suply-black text-suply-white shadow-md'
                    : 'border-suply-black/12 bg-suply-white hover:border-suply-black/30 hover:bg-suply-off-white'
                }`}
              >
                <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 mt-0.5 flex items-center justify-center transition-colors ${selected ? 'border-suply-white' : 'border-suply-black/25'}`}>
                  {selected && <div className="w-2.5 h-2.5 rounded-full bg-suply-white" />}
                </div>
                <div>
                  <p className={`font-sans font-semibold text-[14px] mb-0.5 ${selected ? 'text-suply-white' : 'text-suply-black'}`}>{m.label[lang]}</p>
                  <p className={`font-sans text-[13px] leading-[1.55] ${selected ? 'text-suply-white/65' : 'text-suply-black/45'}`}>{m.description[lang]}</p>
                </div>
              </button>
            );
          })}
        </motion.div>

        {/* Lane — origin & destination */}
        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={3} className="mb-4">
          <div className="flex items-center gap-2 mb-3">
            <span className="font-sans text-[11px] font-semibold text-suply-black/35 uppercase tracking-wider">
              {lang === 'en' ? 'Choose an example lane' : 'Elija una ruta de ejemplo'}
            </span>
            <span className="text-[10px] text-red-400 font-sans font-semibold">*</span>
          </div>
          <div className="bg-suply-white border-2 border-suply-black/10 rounded-[16px] overflow-hidden">
            {/* Origin */}
            <div className="px-5 pt-4 pb-3 border-b border-suply-black/[0.07]">
              <label className="block font-sans text-[10px] font-semibold text-suply-black/35 uppercase tracking-wider mb-2">
                {c.originLabel}
              </label>
              <select
                value={sel.originRegion}
                onChange={e => setSel({ ...sel, originRegion: e.target.value })}
                className={`w-full font-sans text-[14px] bg-transparent focus:outline-none cursor-pointer transition-colors ${sel.originRegion ? 'text-suply-black font-medium' : 'text-suply-black/30'}`}
              >
                <option value="">{lang === 'en' ? 'Select origin region…' : 'Seleccionar región de origen…'}</option>
                {COPY[lang].origins.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
            {/* Arrow connector */}
            <div className="flex items-center gap-3 px-5 py-2 bg-suply-off-white/60">
              <div className="flex-1 h-px bg-suply-black/10" />
              <span className="font-sans text-[11px] text-suply-black/30 font-semibold tracking-wider uppercase">
                {lang === 'en' ? 'ships to' : 'envía a'}
              </span>
              <div className="flex-1 h-px bg-suply-black/10" />
            </div>
            {/* Destination */}
            <div className="px-5 pt-3 pb-4">
              <label className="block font-sans text-[10px] font-semibold text-suply-black/35 uppercase tracking-wider mb-2">
                {c.destLabel}
              </label>
              <select
                value={sel.destMarket}
                onChange={e => setSel({ ...sel, destMarket: e.target.value })}
                className={`w-full font-sans text-[14px] bg-transparent focus:outline-none cursor-pointer transition-colors ${sel.destMarket ? 'text-suply-black font-medium' : 'text-suply-black/30'}`}
              >
                <option value="">{lang === 'en' ? 'Select destination market…' : 'Seleccionar mercado de destino…'}</option>
                {COPY[lang].destinations.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>
        </motion.div>

        {/* Volume */}
        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={4} className="mb-10">
          <div className="bg-suply-white border-2 border-suply-black/10 rounded-[16px] px-5 py-4">
            <div className="flex items-center gap-2 mb-3">
              <label className="font-sans text-[10px] font-semibold text-suply-black/35 uppercase tracking-wider">
                {lang === 'en' ? 'Annual volume on this lane' : 'Volumen anual en esta ruta'}
              </label>
              <span className="text-[10px] text-red-400 font-sans font-semibold">*</span>
            </div>
            <div className="flex items-baseline gap-3">
              <input
                type="number"
                min={1}
                placeholder="0"
                value={sel.annualVolume ?? ''}
                onChange={e => setSel({ ...sel, annualVolume: e.target.value ? parseInt(e.target.value) : null })}
                className="w-28 font-sans font-semibold text-[24px] text-suply-black bg-transparent border-b-2 border-suply-black/20 focus:border-suply-black/60 focus:outline-none pb-1 transition-colors appearance-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
              <span className="font-sans text-[14px] text-suply-black/40">{unitLabel}s / {lang === 'en' ? 'year' : 'año'}</span>
            </div>
          </div>
        </motion.div>

        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={5} className="flex flex-col gap-4">
          <div className="flex items-center gap-4">
            <button onClick={onBack} className="font-sans text-[14px] text-suply-black/40 hover:text-suply-black transition-colors">← {lang === 'en' ? 'Back' : 'Atrás'}</button>
            <button
              onClick={onNext}
              disabled={!canContinue}
              className="bg-suply-black text-suply-white font-sans font-semibold text-[15px] px-8 py-4 rounded-[14px] hover:bg-suply-black/85 active:scale-[0.98] transition-all disabled:opacity-30 disabled:cursor-not-allowed disabled:active:scale-100"
            >
              {c.cta} →
            </button>
          </div>
          <p className="font-sans text-[12px] text-suply-black/35">{c.reassurance}</p>
        </motion.div>
      </div>
    </StageWrap>
  );
}

// ─── Accordion helper ─────────────────────────────────────────────────────────

function ChevronDown({ open }: { open: boolean }) {
  return (
    <svg
      width="14" height="14" viewBox="0 0 14 14" fill="none"
      className={`shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
    >
      <path d="M3 5L7 9L11 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function AccordionSection({ title, children, open, onToggle }: {
  title: string; children: React.ReactNode; open: boolean; onToggle: () => void;
}) {
  return (
    <div className="border border-suply-black/10 rounded-[14px] overflow-hidden bg-suply-white">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-suply-off-white/60 transition-colors"
      >
        <span className="font-sans font-semibold text-[14px] text-suply-black">{title}</span>
        <ChevronDown open={open} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 border-t border-suply-black/8 pt-4">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── STAGE 4 — Report (download first, full assessment expandable) ─────────────

function Stage4({ lang, sel, setSel, onBack, dir }: {
  lang: Lang; sel: Selections; setSel: (s: Selections) => void;
  onBack: () => void; dir: number;
}) {
  const c = COPY[lang].stage8;
  const c4 = COPY[lang].stage4;
  const c5 = COPY[lang].stage5;
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [showContent, setShowContent] = useState(false);
  const [openSection, setOpenSection] = useState<string | null>(null);

  const cat = CATEGORIES.find(ct => ct.key === sel.category)!;
  const mode = MODES.find(m => m.key === sel.mode)!;
  const scorecard = getScorecard(sel.maturity!);
  const gapText = getGapSummary(sel.maturity!, cat, mode, lang);
  const { opener, journey } = getStage4Text(cat, mode, sel.maturity!, lang);
  const capabilities = COPY[lang].capabilities;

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

  return (
    <StageWrap dir={dir}>
      <div className="max-w-[720px] mx-auto px-6 py-16">
        <motion.span variants={fadeUp} initial="hidden" animate="show" custom={0} className="section-label block mb-8">
          {c.sectionLabel}
        </motion.span>

        <motion.h2 variants={fadeUp} initial="hidden" animate="show" custom={1}
          className="font-display font-extrabold text-[28px] sm:text-[40px] uppercase text-suply-black leading-[0.95] mb-6">
          {cat.label[lang]} · {mode.label[lang]}
        </motion.h2>

        {/* Download card */}
        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={2} className="max-w-[440px] mb-8">
          {done ? (
            <div className="flex flex-col gap-3">
              <div className="border border-emerald-200 bg-emerald-50 rounded-[14px] px-5 py-4">
                <p className="font-sans font-semibold text-[14px] text-emerald-800 mb-0.5">
                  ✓ {lang === 'en' ? 'Report downloaded.' : 'Informe descargado.'}
                  {sel.email ? (lang === 'en' ? ' A copy is on its way to your inbox.' : ' Una copia va a su bandeja.') : ''}
                </p>
              </div>
              <button
                onClick={handleGetReport}
                disabled={loading}
                className="flex items-center justify-center gap-2.5 bg-suply-black text-suply-white font-sans font-semibold text-[15px] px-8 py-3.5 rounded-[14px] hover:bg-suply-black/85 active:scale-[0.98] transition-all disabled:opacity-60"
              >
                {loading
                  ? <><span className="w-4 h-4 border-2 border-suply-white/30 border-t-suply-white rounded-full animate-spin" />{lang === 'en' ? 'Building PDF…' : 'Generando PDF…'}</>
                  : (lang === 'en' ? '↓ Download again' : '↓ Descargar de nuevo')}
              </button>
              <a
                href="/calculator"
                className="flex items-center justify-center gap-2 border border-suply-black/15 bg-suply-white text-suply-black font-sans font-semibold text-[14px] px-8 py-3.5 rounded-[14px] hover:bg-suply-black/5 active:scale-[0.98] transition-all"
              >
                {lang === 'en' ? '→ Estimate your savings' : '→ Estime sus ahorros'}
              </a>
            </div>
          ) : (
            <div className="border-2 border-suply-black/12 rounded-[14px] px-5 py-5 bg-suply-white flex flex-col gap-2.5">
              <div>
                <p className="font-sans font-semibold text-[13px] text-suply-black mb-0.5">
                  {lang === 'en' ? 'Get your personalised report' : 'Obtenga su informe personalizado'}
                </p>
                <p className="font-sans text-[12px] text-suply-black/40">
                  {lang === 'en' ? 'PDF downloads immediately.' : 'El PDF se descarga de inmediato.'}
                </p>
              </div>
              <input
                type="text"
                placeholder={lang === 'en' ? 'Your name (optional)' : 'Su nombre (opcional)'}
                value={sel.name}
                onChange={e => setSel({ ...sel, name: e.target.value })}
                className="w-full border border-suply-black/15 rounded-[10px] px-3 py-2.5 font-sans text-[13px] text-suply-black bg-suply-white focus:outline-none focus:border-suply-black/40"
              />
              <input
                type="text"
                placeholder={lang === 'en' ? 'Company name (optional)' : 'Nombre de la empresa (opcional)'}
                value={sel.companyName}
                onChange={e => setSel({ ...sel, companyName: e.target.value })}
                className="w-full border border-suply-black/15 rounded-[10px] px-3 py-2.5 font-sans text-[13px] text-suply-black bg-suply-white focus:outline-none focus:border-suply-black/40"
              />
              <input
                type="email"
                placeholder={lang === 'en' ? 'Email — to also receive a copy (optional)' : 'Email — para recibir una copia (opcional)'}
                value={sel.email}
                onChange={e => { setSel({ ...sel, email: e.target.value }); setError(''); }}
                onKeyDown={e => { if (e.key === 'Enter') handleGetReport(); }}
                className="w-full border border-suply-black/15 rounded-[10px] px-3 py-2.5 font-sans text-[13px] text-suply-black bg-suply-white focus:outline-none focus:border-suply-black/40"
              />
              <button
                onClick={handleGetReport}
                disabled={loading}
                className="w-full flex items-center justify-center gap-2.5 bg-suply-black text-suply-white font-sans font-semibold text-[15px] px-8 py-3.5 rounded-[10px] hover:bg-suply-black/85 active:scale-[0.98] transition-all disabled:opacity-30 disabled:cursor-not-allowed disabled:active:scale-100"
              >
                {loading
                  ? <><span className="w-4 h-4 border-2 border-suply-white/30 border-t-suply-white rounded-full animate-spin" />{lang === 'en' ? 'Building PDF…' : 'Generando PDF…'}</>
                  : (lang === 'en' ? '↓ Download my report' : '↓ Descargar mi informe')}
              </button>
              {error && <p className="font-sans text-[11px] text-red-600">{error}</p>}
              <p className="font-sans text-[11px] text-suply-black/35">
                {lang === 'en'
                  ? 'No sign-up required. Add your email to also receive a copy you can forward to your team.'
                  : 'Sin registro. Agregue su email para recibir también una copia que pueda reenviar a su equipo.'}
              </p>
            </div>
          )}
        </motion.div>

        {/* Book a call */}
        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={3} className="max-w-[440px] mb-10">
          <a
            href="https://cal.com/suply/30min"
            target="_blank"
            rel="noopener noreferrer"
            className="block text-center font-sans text-[14px] text-suply-black/50 hover:text-suply-black border border-suply-black/15 rounded-[14px] px-8 py-3.5 transition-colors"
          >
            {c.talkLabel} →
          </a>
        </motion.div>

        {/* Expandable: full assessment breakdown */}
        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={4} className="border-t border-suply-black/8 pt-6 mb-10">
          <button
            onClick={() => setShowContent(!showContent)}
            className="flex items-center gap-2 font-sans text-[14px] text-suply-black/50 hover:text-suply-black transition-colors mb-1"
          >
            <ChevronDown open={showContent} />
            {lang === 'en' ? "See what's in your report" : 'Ver qué incluye su informe'}
          </button>
          <p className="font-sans text-[12px] text-suply-black/30 ml-6">
            {lang === 'en' ? 'What goes wrong · What good looks like · Your scorecard · What closes the gap' : 'Qué sale mal · Qué es bueno · Su evaluación · Qué cierra la brecha'}
          </p>

          <AnimatePresence>
            {showContent && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.25 }}
                className="mt-5 space-y-2"
              >
                {/* Section 1: What goes wrong */}
                <AccordionSection
                  title={lang === 'en' ? 'What goes wrong on your lane' : 'Qué sale mal en su ruta'}
                  open={openSection === 'wrong'}
                  onToggle={() => toggle('wrong')}
                >
                  <p className="font-sans text-[13px] text-suply-black/65 leading-[1.7] italic mb-4">{opener}</p>
                  <div className="bg-suply-off-white rounded-[12px] p-4 mb-4">
                    <p className="font-sans text-[11px] text-suply-black/45 uppercase tracking-wider mb-3">
                      {lang === 'en' ? 'The journey' : 'El trayecto'} · {mode.defaultTransit} {mode.transitUnit[lang]}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {mode.legs[lang].map((leg, i) => (
                        <React.Fragment key={leg}>
                          <span className="font-sans text-[11px] text-suply-black bg-suply-white border border-suply-black/10 rounded-full px-2.5 py-0.5">{leg}</span>
                          {i < mode.legs[lang].length - 1 && <span className="text-suply-black/25 self-center text-[10px]">→</span>}
                        </React.Fragment>
                      ))}
                    </div>
                    <p className="font-sans text-[13px] text-suply-black/60 leading-[1.65]">{journey}</p>
                  </div>
                  <p className="font-sans text-[13px] font-medium text-suply-black/80 leading-[1.65]">{c4.close}</p>
                </AccordionSection>

                {/* Section 2: What good looks like */}
                <AccordionSection
                  title={lang === 'en' ? 'What good looks like' : 'Qué significa "bueno"'}
                  open={openSection === 'good'}
                  onToggle={() => toggle('good')}
                >
                  <p className="font-sans text-[13px] text-suply-black/60 leading-[1.7] mb-4">{c5.intro}</p>
                  <div className="bg-suply-mint rounded-[14px] px-5 py-5 mb-4">
                    <div className="grid grid-cols-5 gap-2">
                      {c5.fiveQ.map((q, i) => (
                        <div key={q} className="flex flex-col items-center text-center">
                          <div className="w-7 h-7 rounded-full bg-suply-black flex items-center justify-center mb-2">
                            <span className="font-display font-extrabold text-[11px] text-suply-white leading-none">{i + 1}</span>
                          </div>
                          <span className="font-sans font-semibold text-[11px] text-suply-black leading-[1.35]">{q}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="bg-suply-black text-suply-white rounded-[12px] px-5 py-4">
                    <p className="font-display font-extrabold text-[15px] sm:text-[18px] uppercase leading-[1.2]">{c5.spineLine}</p>
                  </div>
                </AccordionSection>

                {/* Section 3: Scorecard */}
                <AccordionSection
                  title={lang === 'en' ? 'Your cold chain intelligence scorecard' : 'Su evaluación de inteligencia de la cadena de frío'}
                  open={openSection === 'score'}
                  onToggle={() => toggle('score')}
                >
                  <div className="border border-suply-black/10 rounded-[12px] overflow-hidden mb-4">
                    <div className="bg-suply-off-white px-4 py-2.5 grid grid-cols-12 text-[10px] font-sans font-semibold text-suply-black/40 uppercase tracking-wider">
                      <div className="col-span-7">Dimension</div>
                      <div className="col-span-3 text-right">{lang === 'en' ? 'Today' : 'Hoy'}</div>
                      <div className="col-span-2 text-right">{lang === 'en' ? 'With Suply' : 'Con Suply'}</div>
                    </div>
                    {scorecard.map((dim, i) => (
                      <div key={dim.key} className={`grid grid-cols-12 px-4 py-3 items-start border-t border-suply-black/[0.06] ${i % 2 === 0 ? 'bg-suply-white' : 'bg-suply-off-white/40'}`}>
                        <div className="col-span-7">
                          <p className="font-sans font-semibold text-[12px] text-suply-black mb-0.5">{dim.label[lang]}</p>
                          <p className="font-sans text-[10px] text-suply-black/40 leading-[1.4]">{dim.failExplain[sel.maturity!][lang]}</p>
                        </div>
                        <div className="col-span-3 flex justify-end pt-0.5">
                          <ScoreBadge score={dim.score} lang={lang} />
                        </div>
                        <div className="col-span-2 flex justify-end pt-0.5">
                          <span className="inline-flex items-center text-[11px] font-semibold border rounded-full px-2 py-0.5 bg-emerald-50 text-emerald-700 border-emerald-200">✓</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="bg-suply-black text-suply-white rounded-[12px] px-4 py-4">
                    <p className="font-sans text-[13px] leading-[1.7] text-suply-white/85">{gapText}</p>
                  </div>
                </AccordionSection>

                {/* Section 4: What closes the gap */}
                <AccordionSection
                  title={lang === 'en' ? 'What closes the gap' : 'Qué cierra la brecha'}
                  open={openSection === 'close'}
                  onToggle={() => toggle('close')}
                >
                  <div className="space-y-3">
                    {capabilities.map(cap => (
                      <div key={cap.id} className="border border-suply-black/10 rounded-[12px] overflow-hidden bg-suply-white">
                        <div className="flex items-center gap-3 px-4 py-3 border-b border-suply-black/[0.06] bg-suply-off-white/50">
                          <span className="font-display font-extrabold text-[12px] text-suply-black/30 w-4 shrink-0">{cap.id}</span>
                          <div>
                            <p className="font-sans font-semibold text-[13px] text-suply-black">{cap.title}</p>
                            <p className="font-sans text-[10px] text-suply-black/40">{cap.subtitle}</p>
                          </div>
                        </div>
                        <div className="px-4 py-3 grid sm:grid-cols-2 gap-3">
                          <div>
                            <p className="font-sans text-[10px] font-semibold text-suply-black/35 uppercase tracking-wider mb-1">{lang === 'en' ? 'The gap' : 'La brecha'}</p>
                            <p className="font-sans text-[12px] text-suply-black/55 leading-[1.55]">{cap.gap}</p>
                          </div>
                          <div>
                            <p className="font-sans text-[10px] font-semibold text-emerald-600 uppercase tracking-wider mb-1">{lang === 'en' ? 'Benefit' : 'Beneficio'}</p>
                            <p className="font-sans text-[12px] font-medium text-suply-black leading-[1.55]">{cap.benefit}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </AccordionSection>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={5}>
          <button onClick={onBack} className="font-sans text-[14px] text-suply-black/40 hover:text-suply-black transition-colors">← {lang === 'en' ? 'Back' : 'Atrás'}</button>
        </motion.div>
      </div>
    </StageWrap>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function AssessmentPage() {
  const [stage, setStage] = useState(0);
  const [dir, setDir] = useState(1);
  const [lang, setLangState] = useState<Lang>(() => {
    const param = new URLSearchParams(window.location.search).get('lang');
    return param === 'es' ? 'es' : 'en';
  });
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
  const langRef = React.useRef(lang);
  langRef.current = lang;
  // What the home page learned about the visitor's company, if anything.
  const [known, setKnown] = useState<PersonalView | null>(null);
  const [profile, setProfile] = useState<CompanyProfile | null>(null);
  React.useEffect(() => {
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
    setSel((s) => ({ ...s, ...prefillSelections(view, lang) }));
    if (view.company) {
      setKnown(view);
      setProfile(saved.profile);
    }
    return undefined;
    // Read once, after hydration; the prerendered page has no saved view.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Region answers are stored as display text; carry them across a language switch.
  const prevLang = React.useRef(lang);
  React.useEffect(() => {
    const from = prevLang.current;
    prevLang.current = lang;
    if (from === lang) return;
    const move = (v: string, key: 'origins' | 'destinations') => {
      const i = COPY[from][key].indexOf(v);
      return i >= 0 ? COPY[lang][key][i] : v;
    };
    setSel((s) => ({ ...s, originRegion: move(s.originRegion, 'origins'), destMarket: move(s.destMarket, 'destinations') }));
  }, [lang]);
  const knownCompany = known && known.company ? (known as PersonalView & { company: NonNullable<PersonalView['company']> }) : null;

  const go = (n: number) => { setDir(n > stage ? 1 : -1); setStage(n); window.scrollTo({ top: 0, behavior: 'instant' }); };
  const next = () => go(stage + 1);
  const back = () => go(stage - 1);

  const progressStage = stage;

  return (
    <div className="min-h-screen bg-suply-off-white">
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
      {/* Nav */}
      <nav className="px-6 pt-5 pb-3 flex items-center justify-between bg-suply-off-white/95 backdrop-blur-sm sticky top-0 z-40 border-b border-suply-black/[0.06]">
        <a href="/" className="flex items-center">
          <img src="/logo_white (1).png" alt="Suply" className="h-[20px] w-auto" style={{ filter: 'invert(1)' }} />
        </a>
        <div className="flex items-center gap-1">
          {(['en','es'] as Lang[]).map(l => (
            <button
              key={l}
              onClick={() => setLang(l)}
              className={`font-sans text-[12px] px-2.5 py-1 rounded-md transition-colors ${lang === l ? 'text-suply-black font-semibold bg-suply-black/8' : 'text-suply-black/35 hover:text-suply-black/60'}`}
            >
              {l.toUpperCase()}
            </button>
          ))}
        </div>
      </nav>

      {/* Progress */}
      {stage > 0 && <ProgressBar stage={progressStage} lang={lang} />}

      {/* Stages */}
      <AnimatePresence mode="wait" custom={dir}>
        <motion.div key={stage} custom={dir}>
          {stage === 0 && (knownCompany ? (
            <KnownStage
              lang={lang}
              view={knownCompany}
              profile={profile}
              onContinue={() => go(sel.category && sel.mode ? 3 : sel.category ? 2 : 1)}
              onEdit={(n) => go(n)}
              onFresh={() => { setSel(EMPTY); setKnown(null); go(1); }}
            />
          ) : <Stage0 lang={lang} setLang={setLang} dir={dir} onStart={next} />)}
          {stage === 1 && <Stage1 lang={lang} dir={dir} sel={sel} setSel={setSel} onNext={next} />}
          {stage === 2 && <Stage2 lang={lang} dir={dir} sel={sel} setSel={setSel} onNext={next} onBack={back} />}
          {stage === 3 && <Stage3 lang={lang} dir={dir} sel={sel} setSel={setSel} onNext={next} onBack={back} />}
          {stage === 4 && sel.category && sel.mode && sel.maturity && <Stage4 lang={lang} dir={dir} sel={sel} setSel={setSel} onBack={back} />}
        </motion.div>
      </AnimatePresence>

      {/* Footer */}
      <footer className="text-center py-8 border-t border-suply-black/[0.06]">
        <p className="font-sans text-[11px] text-suply-black/25">
          © {new Date().getFullYear()} Suply Ltd ·{' '}
          <a href="/privacy" className="hover:text-suply-black/50 transition-colors">{lang === 'en' ? 'Privacy' : 'Privacidad'}</a>
        </p>
      </footer>
    </div>
  );
}
