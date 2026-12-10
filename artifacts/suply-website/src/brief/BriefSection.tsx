import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLocation } from "wouter";
import { ArrowDown, ArrowRight, Check, ChevronDown, Loader2, Mail, Minus, Pencil, Plus, RotateCcw, X } from "lucide-react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { useLang } from "../i18n/LangContext";
import { usePersonalisation } from "../personalisation/PersonalisationContext";
import { CompanyMark } from "../personalisation/CompanyMark";
import { COMMODITIES, LOAD_NOUN, MODE_LABEL } from "../personalisation/commodities";
import { companyCarriers, destinationCountries, exportPlaces, speaksSpanish, uniq } from "../personalisation/facts";
import { commodityLabel, loadsNoun, shipmentsNoun } from "../personalisation/labels";
import { placeName } from "../personalisation/geo";
import { track } from "../personalisation/activity";
import { goToWebsiteField } from "../personalisation/focusEntry";
import type { PersonalView } from "../personalisation/resolve";
import type { CompanyProfile } from "../personalisation/types";
import type { CountryHint } from "../personalisation/countryHint";
import { barWidth, scaleTop, useSteadyScaleTop } from "../savings/scale";
import { localPreset } from "../personalisation/localWords";
import {
  CLAIM_RECORD_KEYS,
  CLAIM_STEPS,
  claimsProblem,
  computeSavings,
  defaultInputs,
  inputsFor,
  LEVERS,
  ownClaims,
  targetsFor,
  toCents,
  type AssumptionKey,
  type Assumptions,
  type ClaimRecordKey,
  type LeverId,
  type OwnClaims,
  type SavingsInputs,
} from "../savings/model";
import { SAVINGS_COPY } from "../savings/copy";
import { BRIEF_COPY, type Worked } from "./copy";
import { leadContext, looksLikeEmail, sendLead, shipmentsFor } from "./lead";
import { ShareButton } from "./ShareButton";
import { STAT_LINE, STORY_STAT, storyIndex } from "./stories";
import { openCalWithNotes } from "../lib/booking";

type Lang = "en" | "es";

const money = (n: number, lang: Lang, compact = true) =>
  new Intl.NumberFormat(lang === "es" ? "es-419" : "en-US", {
    style: "currency",
    currency: "USD",
    notation: compact && n >= 10000 ? "compact" : "standard",
    maximumFractionDigits: compact && n >= 10000 ? 1 : 0,
  }).format(n);

interface Tile {
  label: string;
  value: string;
  note?: string;
}

function FactTile({ tile, i }: { tile: Tile; i: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.45, delay: 0.06 * i }}
      className="px-4 py-3.5 sm:rounded-[14px] sm:border sm:border-suply-black/[0.07] sm:bg-suply-white sm:p-5 lg:p-6"
    >
      <p className="mb-1 text-[13px] text-suply-black/55 sm:mb-2">{tile.label}</p>
      <p className="text-[16px] font-semibold leading-[1.35] text-suply-black sm:text-[17px] lg:text-[18px]">{tile.value}</p>
      {tile.note && <p className="mt-1 text-[13px] text-suply-black/45 sm:mt-2">{tile.note}</p>}
    </motion.div>
  );
}

type FieldKind = "percent" | "money" | "hours";

/** The numbers behind each line, the volume aside (it has its own control). */
const LEVER_FIELDS: Record<LeverId, Array<{ key: Exclude<AssumptionKey, ClaimRecordKey>; kind: FieldKind }>> = {
  claims: [
    { key: "cargoValue", kind: "money" },
    { key: "claimShare", kind: "percent" },
    { key: "claimLossShare", kind: "percent" },
    { key: "recoveryUplift", kind: "percent" },
  ],
  deductions: [
    { key: "cargoValue", kind: "money" },
    { key: "deductionShare", kind: "percent" },
    { key: "deductionLossShare", kind: "percent" },
    { key: "deductionAvoidShare", kind: "percent" },
  ],
  demurrage: [
    { key: "chargeShare", kind: "percent" },
    { key: "chargeAmount", kind: "money" },
    { key: "chargeAvoidShare", kind: "percent" },
  ],
  time: [
    { key: "adminHours", kind: "hours" },
    { key: "incidentHours", kind: "hours" },
    { key: "hourlyCost", kind: "money" },
  ],
  audit: [
    { key: "freightCost", kind: "money" },
    { key: "auditShare", kind: "percent" },
    { key: "carrierShare", kind: "percent" },
  ],
};

const pctOf = (v: number) => Math.round(v * 1000) / 10;

/** The parts of each line's working, in the order its sentences are written. */
function parts(id: LeverId, x: SavingsInputs, total: number): number[] {
  if (id === "time") {
    const a = x.shipments * x.hourlyCost * x.adminHours;
    return [a, Math.max(0, total - a)];
  }
  if (id === "audit") {
    const a = x.shipments * x.freightCost * Math.min(1, Math.max(0, x.auditShare));
    return [a, Math.max(0, total - a)];
  }
  return [total];
}

function workedValues(x: SavingsInputs, loads: string, lang: Lang): Worked {
  const locale = lang === "es" ? "es-419" : "en-US";
  const usd = (n: number) => money(n, lang, false);
  const pct = (v: number) => `${pctOf(v).toLocaleString(locale)}%`;
  const hours = (h: number) => (h > 0 && h < 1 ? `${Math.round(h * 60)} min` : `${h.toLocaleString(locale)} h`);
  const incidents = x.shipments * Math.min(1, x.claimShare);
  return {
    n: `${Math.round(x.shipments).toLocaleString(locale)} ${loads}`,
    cargo: usd(x.cargoValue),
    freight: usd(x.freightCost),
    incidents: (Math.round(incidents * 10) / 10).toLocaleString(locale),
    hourlyCost: usd(x.hourlyCost),
    chargeAmount: usd(x.chargeAmount),
    adminHours: hours(x.adminHours),
    incidentHours: hours(x.incidentHours),
    claimShare: pct(x.claimShare),
    claimLossShare: pct(x.claimLossShare),
    recoveryUplift: pct(x.recoveryUplift),
    deductionShare: pct(x.deductionShare),
    deductionLossShare: pct(x.deductionLossShare),
    deductionAvoidShare: pct(x.deductionAvoidShare),
    chargeShare: pct(x.chargeShare),
    chargeAvoidShare: pct(x.chargeAvoidShare),
    auditShare: pct(x.auditShare),
    carrierShare: pct(x.carrierShare),
  };
}

/** One number on the dark card: label on the left, a compact field on the right. */
function AssumptionField({
  id,
  label,
  kind,
  value,
  edited,
  onChange,
}: {
  id: string;
  label: string;
  kind: FieldKind;
  value: number;
  edited: boolean;
  onChange: (n: number) => void;
}) {
  const shown = kind === "percent" ? pctOf(value) : value;
  const [text, setText] = React.useState(String(shown));
  const [focused, setFocused] = React.useState(false);
  React.useEffect(() => {
    if (!focused) setText(String(shown));
  }, [shown, focused]);
  const max = kind === "percent" ? 100 : kind === "hours" ? 1000 : 100_000_000;
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <label htmlFor={id} className="min-w-0 flex-1 text-[13px] leading-[1.4] text-suply-white/75">
        {label}
      </label>
      <div
        className={`flex h-10 w-[128px] shrink-0 items-center overflow-hidden rounded-[10px] border bg-suply-black transition-colors focus-within:border-suply-mint ${
          edited ? "border-suply-mint/70" : "border-suply-white/20"
        }`}
      >
        {kind === "money" && <span className="pl-3 text-[14px] text-suply-white/45">$</span>}
        <input
          id={id}
          type="text"
          inputMode="decimal"
          value={text}
          onFocus={(e) => {
            setFocused(true);
            requestAnimationFrame(() => e.target.select());
          }}
          onBlur={() => setFocused(false)}
          onChange={(e) => {
            const raw = e.target.value.replace(/[^\d.,]/g, "").replace(",", ".").slice(0, 12);
            setText(raw);
            const n = Number(raw);
            if (raw !== "" && Number.isFinite(n)) {
              const v = Math.min(max, Math.max(0, n));
              onChange(kind === "percent" ? v / 100 : v);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") (e.target as HTMLInputElement).blur();
          }}
          className="w-full min-w-0 bg-transparent px-2.5 text-right text-[15px] font-semibold tabular-nums text-suply-white focus:outline-none"
        />
        {kind !== "money" && <span className="pr-3 text-[13px] text-suply-white/45">{kind === "percent" ? "%" : "h"}</span>}
      </div>
    </div>
  );
}

/** A dollar figure from the visitor's own records: blank until they put it in. */
function AmountQuestion({
  id,
  label,
  value,
  lang,
  onChange,
}: {
  id: string;
  label: string;
  value: number | undefined;
  lang: Lang;
  onChange: (n: number | null) => void;
}) {
  const locale = lang === "es" ? "es-419" : "en-US";
  const shown = value === undefined ? "" : Math.round(value).toLocaleString(locale);
  const [text, setText] = React.useState(shown);
  const [focused, setFocused] = React.useState(false);
  React.useEffect(() => {
    if (!focused) setText(shown);
  }, [shown, focused]);
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <label htmlFor={id} className="min-w-0 flex-1 text-[13px] leading-[1.4] text-suply-white/75">
        {label}
      </label>
      <div
        className={`flex h-10 w-[150px] shrink-0 items-center overflow-hidden rounded-[10px] border bg-suply-black transition-colors focus-within:border-suply-mint sm:w-[170px] ${
          value !== undefined ? "border-suply-mint/70" : "border-suply-white/20"
        }`}
      >
        <span className="pl-3 text-[14px] text-suply-white/45">$</span>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={text}
          onFocus={(e) => {
            setFocused(true);
            setText(value === undefined ? "" : String(Math.round(value)));
            requestAnimationFrame(() => e.target.select());
          }}
          onBlur={() => setFocused(false)}
          onChange={(e) => {
            const digits = e.target.value.replace(/[^\d]/g, "").slice(0, 10);
            setText(digits);
            onChange(digits === "" ? null : Number(digits));
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") (e.target as HTMLInputElement).blur();
          }}
          className="w-full min-w-0 bg-transparent px-2.5 text-right text-[15px] font-semibold tabular-nums text-suply-white focus:outline-none"
        />
      </div>
    </div>
  );
}

/** One of the two settings behind a step up: share of losses claimed, or cents collected per dollar claimed. */
function ClaimsSlider({
  id,
  label,
  value,
  today,
  shown,
  todayText,
  onChange,
}: {
  id: string;
  label: string;
  /** 0–100 */
  value: number;
  /** 0–100: never below today. */
  today: number;
  shown: string;
  todayText: string;
  onChange: (v: number) => void;
}) {
  const min = Math.floor(today);
  const fill = min >= 100 ? 100 : ((value - min) / (100 - min)) * 100;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-[13px] leading-[1.4] text-suply-white/75">
          {label}
        </label>
        <span className="text-[15px] font-semibold tabular-nums text-suply-white">{shown}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={100}
        step={1}
        value={value}
        disabled={min >= 100}
        onChange={(e) => onChange(Number(e.target.value))}
        className="volume-range mt-1 w-full"
        style={{ "--fill": `${fill}%` } as React.CSSProperties}
      />
      <p className="text-[13px] text-suply-white/50">{todayText}</p>
    </div>
  );
}

/**
 * Claims assist from the exporter's own last 12 months: what they lost, claimed and
 * kept, what that says about them, and what one step up would be worth. Until all
 * three are in and add up, the line keeps using typical figures.
 */
function ClaimsOwnFigures({
  lang,
  inputs,
  own,
  panelId,
  onAssumption,
}: {
  lang: Lang;
  inputs: SavingsInputs;
  own: OwnClaims | null;
  panelId: string;
  onAssumption: (key: AssumptionKey, value: number | null) => void;
}) {
  const c = BRIEF_COPY[lang].brief.own;
  const [counts, setCounts] = React.useState(false);
  const [fine, setFine] = React.useState(false);
  const problem = claimsProblem(inputs);
  const usd = (n: number) => money(n, lang, false);
  const short = (n: number) => money(n, lang);
  const pct = (v: number) => `${Math.round(v * 100)}%`;
  const setTargets = (pursue: number, collect: number) => {
    onAssumption("pursueTarget", pursue);
    onAssumption("collectTarget", collect);
  };
  const fields: Array<{ key: "lossBorne" | "lossPursued" | "lossCollected"; label: string }> = [
    { key: "lossBorne", label: c.lost },
    { key: "lossPursued", label: c.pursued },
    { key: "lossCollected", label: c.collected },
  ];
  const todayCents = own ? toCents(own.recoveredToday) : 0;
  const options = own ? CLAIM_STEPS.map((st) => todayCents + Math.round(st * 100)).filter((n) => n <= 100) : [];
  const chosen = own ? toCents(own.recovered) : null;

  return (
    <div className="mt-5 rounded-[12px] border border-suply-white/10 bg-suply-white/[0.04] p-4">
      <p className="text-[15px] font-semibold text-suply-white">{c.title}</p>
      <p className="mt-1 text-[13px] leading-[1.55] text-suply-white/65">{c.intro}</p>
      <div className="mt-2 divide-y divide-suply-white/[0.06]">
        {fields.map(({ key, label }) => (
          <AmountQuestion
            key={key}
            id={`${panelId}-${key}`}
            label={label}
            value={inputs[key]}
            lang={lang}
            onChange={(n) => onAssumption(key, n)}
          />
        ))}
      </div>
      {problem && (
        <p role="alert" className="mt-2 text-[13px] leading-[1.5] text-[#ffb4a8]">
          {c[problem]}
        </p>
      )}
      <button
        type="button"
        onClick={() => setCounts((v) => !v)}
        aria-expanded={counts}
        className="mt-2 inline-flex items-center gap-1 text-[13px] text-suply-white/70 underline decoration-suply-white/25 underline-offset-4 hover:text-suply-white cursor-pointer"
      >
        {c.whatCounts}
        <ChevronDown className={`h-3.5 w-3.5 transition-transform ${counts ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      {counts && <p className="mt-2 text-[13px] leading-[1.55] text-suply-white/65">{c.whatCountsBody}</p>}
      <p className="mt-3 text-[13px] leading-[1.5] text-suply-white/50">{c.privacy}</p>

      {own && (
        <div className="mt-4 border-t border-suply-white/10 pt-4">
          <p className="text-[15px] leading-[1.55] text-suply-white">
            {own.pursued > 0 ? c.insight(pct(own.pursueToday), c.cents(toCents(own.collectToday)), c.cents(todayCents)) : c.insightNone}
          </p>
          {options.length > 0 ? (
            <>
              <p className="mt-4 text-[15px] font-semibold text-suply-white">{c.question(options)}</p>
              <div className="mt-2.5 flex flex-wrap gap-2" role="group" aria-label={c.question(options)}>
                {options.map((n) => {
                  const on = chosen === n;
                  return (
                    <button
                      key={n}
                      type="button"
                      aria-pressed={on}
                      onClick={() => {
                        const t = targetsFor(own.pursueToday, own.collectToday, n / 100);
                        setTargets(t.pursue, t.collect);
                      }}
                      className={`rounded-full border px-4 py-2 text-[15px] font-semibold tabular-nums transition-colors cursor-pointer ${
                        on
                          ? "border-suply-mint bg-suply-mint text-suply-black"
                          : "border-suply-white/30 bg-suply-white/[0.06] text-suply-white hover:border-suply-white/70"
                      }`}
                    >
                      {n}¢
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <p className="mt-3 text-[14px] text-suply-white/75">{c.allBack}</p>
          )}
          {/* Side by side where they fit; one per row on a phone, so the amounts are never cut. */}
          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {[
              { label: c.today, value: short(own.collected) },
              { label: c.withSuply, value: short(own.collectedWith) },
              { label: c.more, value: `+${short(own.extra)}`, accent: true },
            ].map((f) => (
              <div key={f.label} className="flex items-baseline justify-between gap-3 rounded-[10px] bg-suply-white/[0.06] px-3 py-2.5 sm:block">
                <p className="text-[13px] leading-[1.3] text-suply-white/60">{f.label}</p>
                <p className={`whitespace-nowrap text-[17px] font-semibold tabular-nums sm:mt-1 sm:text-[19px] ${f.accent ? "text-suply-mint" : "text-suply-white"}`}>{f.value}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 rounded-[8px] bg-suply-white/[0.06] px-3 py-2 text-[13px] leading-[1.5] text-suply-white/85 tabular-nums">
            {c.working(usd(own.lost), pct(own.pursue), c.cents(toCents(own.collect)), usd(own.collectedWith), usd(own.collected))}{" "}
            <span className="whitespace-nowrap font-semibold text-suply-mint">= {usd(own.extra)}</span>
          </p>
          <button
            type="button"
            onClick={() => setFine((v) => !v)}
            aria-expanded={fine}
            className="mt-3 inline-flex items-center gap-1 text-[13px] text-suply-white/70 underline decoration-suply-white/25 underline-offset-4 hover:text-suply-white cursor-pointer"
          >
            {c.fineTune}
            <ChevronDown className={`h-3.5 w-3.5 transition-transform ${fine ? "rotate-180" : ""}`} aria-hidden="true" />
          </button>
          {fine && (
            <div className="mt-3 space-y-4">
              <ClaimsSlider
                id={`${panelId}-pursue`}
                label={c.pursueLabel}
                value={Math.round(own.pursue * 100)}
                today={own.pursueToday * 100}
                shown={pct(own.pursue)}
                todayText={c.todayMark(pct(own.pursueToday))}
                onChange={(v) => setTargets(v / 100, own.collect)}
              />
              <ClaimsSlider
                id={`${panelId}-collect`}
                label={c.collectLabel}
                value={Math.round(own.collect * 100)}
                today={own.collectToday * 100}
                shown={c.cents(toCents(own.collect))}
                todayText={c.todayMark(c.cents(toCents(own.collectToday)))}
                onChange={(v) => setTargets(own.pursue, v / 100)}
              />
            </div>
          )}
        </div>
      )}
      {CLAIM_RECORD_KEYS.some((k) => inputs[k] !== undefined) && (
        <button
          type="button"
          onClick={() => CLAIM_RECORD_KEYS.forEach((k) => onAssumption(k, null))}
          className="mt-4 inline-flex items-center gap-1.5 text-[13px] text-suply-white/60 underline decoration-suply-white/25 underline-offset-4 hover:text-suply-white cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          {c.typical}
        </button>
      )}
    </div>
  );
}

/**
 * Where the yearly figure comes from, one line per lever. Closed, it's a quiet
 * bar chart; open a line and it explains itself, shows the working and lets the
 * visitor put in their own numbers.
 */
function LeverList({
  view,
  lang,
  inputs,
  levers,
  assumptions,
  onAssumption,
  onReset,
}: {
  view: PersonalView;
  lang: Lang;
  inputs: SavingsInputs;
  levers: Record<LeverId, number>;
  /** Without these the list is display only (the example brief). */
  assumptions?: Assumptions;
  onAssumption?: (key: AssumptionKey, value: number | null) => void;
  onReset?: () => void;
}) {
  // One dollar scale for every bar, so they move with the volume (see savings/scale.ts).
  // The example brief can't be changed, so its scale simply fits; the visitor's own holds steady while they adjust.
  const largest = Math.max(...LEVERS.map((id) => levers[id]));
  const steadyTop = useSteadyScaleTop(largest);
  const top = onAssumption ? steadyTop : scaleTop(largest);
  const s = SAVINGS_COPY[lang];
  const c = BRIEF_COPY[lang].brief;
  const mode = view.mode;
  const interactive = Boolean(onAssumption);
  const [open, setOpen] = React.useState<LeverId | null>(null);
  const baseId = React.useId();
  const load = LOAD_NOUN[mode].one[lang];
  const w = workedValues(inputs, loadsNoun(view, lang), lang);
  const edited = Object.keys(assumptions ?? {}).length > 0;
  const own = interactive ? ownClaims(inputs) : null;
  const labelFor = (key: AssumptionKey) =>
    key === "cargoValue" ? s.cargoValue(load) : key === "freightCost" ? s.freightCost(load) : s.fields[key as keyof typeof s.fields];

  const bar = (id: LeverId, i: number) => (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-suply-white/10">
      <motion.div
        className="h-full rounded-full bg-suply-mint"
        initial={{ width: 0 }}
        whileInView={{ width: `${barWidth(levers[id], top)}%` }}
        animate={interactive ? { width: `${barWidth(levers[id], top)}%` } : undefined}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.9, delay: 0.1 + i * 0.08, ease: [0.4, 0, 0.2, 1] }}
      />
    </div>
  );

  // The example brief: the same rows as the visitor's own, without the panels behind them.
  if (!interactive) {
    return (
      <ul className="divide-y divide-suply-white/10 border-y border-suply-white/10">
        {LEVERS.map((id, i) => (
          <li key={id} className="py-3 sm:py-3.5">
            <span className="mb-2 flex items-center justify-between gap-4 text-[16px]">
              <span className="font-semibold text-suply-white/90">{s.levers[id].title(mode)}</span>
              <span className="flex items-center gap-3">
                <span className="font-semibold tabular-nums text-suply-white">{money(levers[id], lang)}</span>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-suply-white/30 bg-suply-white/[0.08] text-suply-white" aria-hidden="true">
                  <ChevronDown className="h-4 w-4" strokeWidth={2.25} />
                </span>
              </span>
            </span>
            {bar(id, i)}
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div>
      <ul className="divide-y divide-suply-white/10 border-y border-suply-white/10">
        {LEVERS.map((id, i) => {
          const isOpen = open === id;
          const panel = `${baseId}-${id}`;
          const lines = c.worked[id](w);
          const sub = parts(id, inputs, levers[id]);
          return (
            <li key={id}>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panel}
                onClick={() => {
                  if (!isOpen) track("lever", id);
                  setOpen(isOpen ? null : id);
                }}
                className="group block w-full py-3 text-left sm:py-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-suply-mint rounded-[6px] cursor-pointer"
              >
                <span className="mb-2 flex items-center justify-between gap-4 text-[16px]">
                  <span className={`font-semibold transition-colors ${isOpen ? "text-suply-white" : "text-suply-white/90 group-hover:text-suply-white"}`}>
                    {s.levers[id].title(mode)}
                  </span>
                  <span className="flex items-center gap-3">
                    <span className="font-semibold tabular-nums text-suply-white">{money(levers[id], lang)}</span>
                    {/* A round button, so it's plain each line opens. */}
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        isOpen
                          ? "border-suply-mint bg-suply-mint text-suply-black"
                          : "border-suply-white/30 bg-suply-white/[0.08] text-suply-white group-hover:border-suply-white/70 group-hover:bg-suply-white/15"
                      }`}
                      aria-hidden="true"
                    >
                      <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`} strokeWidth={2.25} />
                    </span>
                  </span>
                </span>
                {bar(id, i)}
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={panel}
                    key="panel"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="pb-5 pt-1">
                      <p className="text-[14px] font-semibold leading-[1.5] text-suply-white">{s.levers[id].what(mode)}</p>
                      <p className="mt-2 text-[14px] leading-[1.6] text-suply-white/75">{s.levers[id].how(mode)}</p>
                      {id === "claims" && onAssumption && (
                        <ClaimsOwnFigures lang={lang} inputs={inputs} own={own} panelId={panel} onAssumption={onAssumption} />
                      )}
                      {!(id === "claims" && own) && (
                      <>
                      <p className="mt-4 text-[14px] font-semibold text-suply-white/60">{c.leverWorking}</p>
                      <ul className="mt-2 space-y-1.5">
                        {lines.map((line, j) => (
                          <li key={j} className="rounded-[8px] bg-suply-white/[0.06] px-3 py-2 text-[13px] leading-[1.5] text-suply-white/85 tabular-nums">
                            {line} <span className="whitespace-nowrap font-semibold text-suply-mint">= {money(sub[j] ?? 0, lang, false)}</span>
                          </li>
                        ))}
                      </ul>
                      <p className="mt-4 text-[14px] font-semibold text-suply-white/60">{c.leverNumbers}</p>
                      <div className="mt-1 divide-y divide-suply-white/[0.06]">
                        {LEVER_FIELDS[id].map(({ key, kind }) => (
                          <AssumptionField
                            key={key}
                            id={`${panel}-${key}`}
                            label={labelFor(key)}
                            kind={kind}
                            value={inputs[key]}
                            edited={assumptions?.[key] !== undefined}
                            onChange={(n) => onAssumption?.(key, n)}
                          />
                        ))}
                      </div>
                      </>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
      {edited && onReset && (
        <button
          type="button"
          onClick={onReset}
          className="mt-3 inline-flex items-center gap-1.5 text-[13px] text-suply-white/60 underline decoration-suply-white/25 underline-offset-4 hover:text-suply-white cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          {c.leverReset}
        </button>
      )}
    </div>
  );
}

/** Volume steps that feel natural at each size: 5, 10, 50, 100, 500. */
const volumeStep = (n: number) => (n < 50 ? 5 : n < 200 ? 10 : n < 1000 ? 50 : n < 5000 ? 100 : 500);
const SLIDER_MIN = 10;
const SLIDER_MAX = 30000;
const toSlider = (n: number) =>
  Math.round((Math.log(Math.min(SLIDER_MAX, Math.max(SLIDER_MIN, n)) / SLIDER_MIN) / Math.log(SLIDER_MAX / SLIDER_MIN)) * 1000);
const fromSlider = (pos: number) => {
  const n = SLIDER_MIN * Math.pow(SLIDER_MAX / SLIDER_MIN, pos / 1000);
  const st = volumeStep(n);
  return Math.max(st, Math.round(n / st) * st);
};

/** The volume everything rests on, made plainly editable: a question, steppers, the number and a slider. */
function VolumeControl({
  view,
  lang,
  shipments,
  onShipments,
}: {
  view: PersonalView;
  lang: Lang;
  shipments: number;
  onShipments: (n: number) => void;
}) {
  const c = BRIEF_COPY[lang].brief;
  const loads = loadsNoun(view, lang);
  const locale = lang === "es" ? "es-419" : "en-US";
  const [text, setText] = React.useState(String(shipments));
  const [editing, setEditing] = React.useState(false);
  React.useEffect(() => {
    if (!editing) setText(String(shipments));
  }, [shipments, editing]);
  const id = React.useId();
  const bump = (dir: 1 | -1) => {
    const st = volumeStep(dir > 0 ? shipments : shipments - 1);
    const next = dir > 0 ? Math.floor(shipments / st) * st + st : Math.ceil(shipments / st) * st - st;
    onShipments(Math.min(1_000_000, Math.max(1, next)));
  };
  const stepper =
    "flex h-12 w-12 shrink-0 items-center justify-center rounded-[12px] border border-suply-white/20 text-suply-white transition-colors hover:border-suply-white/60 hover:bg-suply-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-suply-mint disabled:opacity-30";
  return (
    <div className="mt-5 max-w-[520px] rounded-[16px] border border-suply-white/15 bg-suply-white/[0.06] p-4 sm:mt-7 sm:p-5">
      <label htmlFor={id} className="mb-3 flex items-center gap-2 text-[14px] font-semibold text-suply-white">
        <Pencil className="h-4 w-4 text-suply-mint" aria-hidden="true" />
        {c.volumeQuestion(loads)}
      </label>
      <div className="flex items-center gap-2">
        <button type="button" className={stepper} onClick={() => bump(-1)} disabled={shipments <= 1} aria-label={c.volumeLess}>
          <Minus className="h-4 w-4" aria-hidden="true" />
        </button>
        <div className="flex h-12 min-w-0 flex-1 items-center rounded-[12px] border-2 border-suply-mint/70 bg-suply-black px-4 focus-within:border-suply-mint">
          <input
            id={id}
            type="text"
            inputMode="numeric"
            value={editing ? text : shipments.toLocaleString(locale)}
            onFocus={(e) => {
              setEditing(true);
              setText(String(shipments));
              requestAnimationFrame(() => e.target.select());
            }}
            onChange={(e) => {
              const digits = e.target.value.replace(/[^\d]/g, "").slice(0, 7);
              setText(digits);
              const n = Number(digits);
              if (n > 0) onShipments(n);
            }}
            onBlur={() => setEditing(false)}
            onKeyDown={(e) => {
              if (e.key === "ArrowUp") (e.preventDefault(), bump(1));
              if (e.key === "ArrowDown") (e.preventDefault(), bump(-1));
              if (e.key === "Enter") (e.target as HTMLInputElement).blur();
            }}
            className="w-full min-w-0 bg-transparent font-display text-[26px] leading-none tabular-nums text-suply-white focus:outline-none"
          />
          <span className="ml-2 shrink-0 text-[14px] text-suply-white/60">{loads}</span>
        </div>
        <button type="button" className={stepper} onClick={() => bump(1)} aria-label={c.volumeMore}>
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <input
        type="range"
        min={0}
        max={1000}
        value={toSlider(shipments)}
        onChange={(e) => onShipments(fromSlider(Number(e.target.value)))}
        aria-label={c.volumeQuestion(loads)}
        aria-valuetext={`${shipments.toLocaleString(locale)} ${loads}`}
        className="volume-range mt-5 w-full sm:mt-6"
        style={{ "--fill": `${toSlider(shipments) / 10}%` } as React.CSSProperties}
      />
      <div className="mt-1.5 hidden justify-between text-[12px] tabular-nums text-suply-white/45 sm:flex" aria-hidden="true">
        <span>{SLIDER_MIN.toLocaleString(locale)}</span>
        <span>{SLIDER_MAX.toLocaleString(locale)}+</span>
      </div>
    </div>
  );
}

/** The money: one figure for the year, the levers behind it, and the number of loads it rests on. */
function StakeCard({
  view,
  lang,
  shipments,
  onShipments,
  interactive,
  assumptions,
  onAssumption,
  onResetAssumptions,
}: {
  view: PersonalView;
  lang: Lang;
  shipments: number;
  onShipments?: (n: number) => void;
  interactive: boolean;
  assumptions?: Assumptions;
  onAssumption?: (key: AssumptionKey, value: number | null) => void;
  onResetAssumptions?: () => void;
}) {
  const c = BRIEF_COPY[lang].brief;
  const inputs = React.useMemo(
    () => (interactive ? inputsFor(view.commodity, view.mode, shipments, assumptions) : defaultInputs(view.commodity, view.mode, shipments)),
    [interactive, view.commodity, view.mode, shipments, assumptions],
  );
  const result = React.useMemo(() => computeSavings(inputs), [inputs]);
  const edited = interactive && Object.keys(assumptions ?? {}).length > 0;
  const loads = loadsNoun(view, lang);
  const noun = view.commodity === "other" ? commodityLabel(view, lang).toLowerCase() : view.preset.noun[lang];

  return (
    <div id={interactive ? "savings" : undefined} className="scroll-mt-[80px] rounded-[20px] bg-suply-black text-suply-white p-5 sm:p-8 lg:p-12">
      <div className="grid grid-cols-1 gap-6 sm:gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-start lg:gap-16">
        {/* The title above asks the question; the figure answers it. */}
        <div className={interactive ? "lg:sticky lg:top-[104px]" : undefined}>
          <p className="font-display leading-[0.95] text-suply-mint" style={{ fontSize: "clamp(56px, 9vw, 112px)" }}>
            {money(result.total, lang)}
            <span className="ml-3 align-baseline font-sans text-[18px] font-medium text-suply-white/70 lg:text-[20px]">{c.stakePer}</span>
          </p>
          <p className="mt-4 max-w-[520px] text-[16px] leading-[1.6] text-suply-white/80 sm:mt-5 lg:text-[17px]">
            {c.stakeAcross}{" "}
            <strong className="font-semibold text-suply-white">{shipments.toLocaleString(lang === "es" ? "es-419" : "en-US")}</strong>{" "}
            {loads} {c.stakeAcrossTail(noun)}
          </p>
          {interactive && onShipments && <VolumeControl view={view} lang={lang} shipments={shipments} onShipments={onShipments} />}
        </div>
        {/* The lines, "Email me this" and the note sit together, centred against the figure and the volume. */}
        <div className="lg:self-center">
          <LeverList
            view={view}
            lang={lang}
            inputs={inputs}
            levers={result.levers}
            assumptions={interactive ? assumptions : undefined}
            onAssumption={interactive ? onAssumption : undefined}
            onReset={interactive ? onResetAssumptions : undefined}
          />
          <div className="mt-2">
            {interactive && view.company && <EmailMe view={view} lang={lang} shipments={shipments} assumptions={assumptions} />}
            <p className="mt-4 max-w-[520px] text-[13px] leading-[1.55] text-suply-white/55">
              {interactive && ownClaims(inputs) ? c.stakeNoteClaims : edited ? c.stakeNoteOwn : c.stakeNote}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/** "Email me this": a link under the volume that opens a short form (name, company, work email) and sends the brief. */
function EmailMe({ view, lang, shipments, assumptions }: { view: PersonalView; lang: Lang; shipments: number; assumptions?: Assumptions }) {
  const c = BRIEF_COPY[lang].brief;
  const { laneKey, laneText } = usePersonalisation().state.overrides;
  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const [company, setCompany] = React.useState(view.company?.name ?? "");
  const [email, setEmail] = React.useState("");
  const [state, setState] = React.useState<"idle" | "sending" | "sent" | "failed" | "invalid">("idle");
  const ids = React.useId();
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !company.trim() || !looksLikeEmail(email)) return setState("invalid");
    const ctx = leadContext(view, lang, shipments, { laneKey, laneText, assumptions });
    if (!ctx) return;
    setState("sending");
    const { ok } = await sendLead({ ...ctx, kind: "brief", email: email.trim(), name: name.trim(), company: company.trim() });
    if (ok) track("brief_email");
    setState(ok ? "sent" : "failed");
  };
  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next && state !== "sending") setState("idle");
  };
  const clear = () => {
    if (state === "invalid" || state === "failed") setState("idle");
  };
  const field =
    "w-full rounded-[8px] border border-suply-black/15 bg-suply-off-white px-4 py-[13px] text-[16px] text-suply-black placeholder:text-suply-black/40 focus:border-suply-black focus:outline-none";
  const label = "mb-1.5 block text-[14px] font-medium text-suply-black";

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Trigger asChild>
        <button
          type="button"
          className="mt-4 inline-flex items-center gap-2 text-[15px] font-medium text-suply-white underline decoration-suply-white/40 underline-offset-4 transition-colors hover:decoration-suply-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-suply-mint cursor-pointer"
        >
          <Mail className="h-4 w-4 text-suply-mint" aria-hidden="true" />
          {c.emailMe}
        </button>
      </DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[10001] bg-suply-black/70 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content className="fixed left-1/2 top-1/2 z-[10002] max-h-[calc(100dvh-32px)] w-[calc(100vw-32px)] max-w-[480px] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[20px] bg-suply-white p-6 text-suply-black shadow-2xl focus:outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 sm:p-8">
          <DialogPrimitive.Close
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full text-suply-black/60 transition-colors hover:bg-suply-black/5 hover:text-suply-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-suply-black cursor-pointer"
            aria-label={c.close}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </DialogPrimitive.Close>
          <DialogPrimitive.Title className="mb-2 pr-10 font-display text-[26px] uppercase leading-[1.02] text-suply-black sm:text-[30px]">
            {c.emailMeTitle}
          </DialogPrimitive.Title>
          <DialogPrimitive.Description className="text-[15px] leading-[1.6] text-suply-black/65">{c.keepBody}</DialogPrimitive.Description>
          {state === "sent" ? (
            <div className="mt-6">
              <p role="status" className="flex items-center gap-2 rounded-[10px] bg-suply-mint px-4 py-3.5 text-[15px] font-semibold text-suply-black">
                <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                {c.sent(email.trim())}
              </p>
              <DialogPrimitive.Close className="mt-4 inline-flex w-full items-center justify-center rounded-[8px] border border-suply-black/15 px-6 py-[13px] text-[15px] font-medium text-suply-black transition-colors hover:border-suply-black cursor-pointer">
                {c.close}
              </DialogPrimitive.Close>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="mt-6 flex flex-col gap-4">
              <div>
                <label htmlFor={`${ids}-name`} className={label}>{c.nameLabel}</label>
                <input
                  id={`${ids}-name`}
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => (setName(e.target.value), clear())}
                  aria-invalid={state === "invalid" && !name.trim()}
                  className={field}
                />
              </div>
              <div>
                <label htmlFor={`${ids}-company`} className={label}>{c.companyLabel}</label>
                <input
                  id={`${ids}-company`}
                  type="text"
                  autoComplete="organization"
                  value={company}
                  onChange={(e) => (setCompany(e.target.value), clear())}
                  aria-invalid={state === "invalid" && !company.trim()}
                  className={field}
                />
              </div>
              <div>
                <label htmlFor={`${ids}-email`} className={label}>{c.emailLabel}</label>
                <input
                  id={`${ids}-email`}
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => (setEmail(e.target.value), clear())}
                  placeholder={c.emailPlaceholder}
                  aria-invalid={state === "invalid" && !looksLikeEmail(email)}
                  className={field}
                />
              </div>
              {(state === "invalid" || state === "failed") && (
                <p className="text-[14px] text-red-700" role="alert">
                  {state === "invalid" ? c.invalidAll : c.failed}
                </p>
              )}
              <button
                type="submit"
                disabled={state === "sending"}
                className="mt-1 inline-flex items-center justify-center gap-2 rounded-[8px] bg-suply-black px-6 py-[14px] text-[15px] font-medium text-suply-white transition-transform hover:scale-[0.98] disabled:opacity-80 cursor-pointer"
              >
                {state === "sending" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
                {state === "sending" ? c.sending : c.send}
              </button>
            </form>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

function Story({ view, lang }: { view: PersonalView; lang: Lang }) {
  const { t } = useLang();
  const i = storyIndex(view);
  const story = i === null ? null : t.customerStories.stories[i];
  if (i === null || !story) return null;
  const c = BRIEF_COPY[lang].brief;
  const figure = STORY_STAT[lang][i];
  const context = t.customerStories.statContexts[i];
  const long = (figure?.stat.length ?? 0) > 6;
  const talk = () => {
    track("call");
    openCalWithNotes(c.storyNotes(`${story.commodity}, ${story.route}`, view.company?.name ?? ""));
  };
  return (
    <div className="grid grid-cols-1 overflow-hidden rounded-[16px] border border-suply-black/10 bg-suply-white md:grid-cols-[minmax(240px,320px)_1fr]">
      <div className="flex flex-col justify-between gap-4 bg-suply-black p-5 sm:gap-8 sm:p-6 lg:p-8">
        <div>
          <p className="text-[15px] font-semibold text-suply-white">
            {story.commodity} <span className="text-suply-white/40">·</span> {story.route}
          </p>
        </div>
        {figure && (
          <div>
            <p
              className={`font-display font-extrabold leading-none text-suply-mint ${
                long ? "text-[34px] lg:text-[40px]" : "text-[52px] lg:text-[64px]"
              }`}
            >
              {figure.stat}
              {figure.suffix && <span className="ml-2 font-mono text-[15px] font-normal text-suply-white/60">{figure.suffix}</span>}
            </p>
            <p className="mt-3 text-[14px] text-suply-white/60">{context}</p>
          </div>
        )}
      </div>
      <div className="flex flex-col justify-between gap-6 p-5 sm:p-6 lg:p-8">
        <ul className="divide-y divide-suply-black/10">
          {story.outcomes.filter((_, j) => j !== STAT_LINE[i]).map((o, j) => (
            <li key={j} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
              <span className="mt-[3px] flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-suply-mint">
                <Check className="h-3 w-3 text-suply-black" strokeWidth={3} aria-hidden="true" />
              </span>
              <span className="text-[15px] leading-[1.55] text-suply-black lg:text-[17px]">{o}</span>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={talk}
          className="hidden self-start text-[14px] font-medium text-suply-black underline decoration-suply-black/30 underline-offset-4 transition-colors hover:decoration-suply-black sm:block"
        >
          {c.storyMore}
        </button>
      </div>
    </div>
  );
}

/** One field: the work email. The brief is already on screen; the email is theirs to forward. */
/** "Keep this brief" (email it, jump to the pilot, send to a colleague): hidden for now. */
const SHOW_KEEP_BRIEF = false;

function KeepBrief({ view, lang, shipments, assumptions }: { view: PersonalView; lang: Lang; shipments: number; assumptions?: Assumptions }) {
  const c = BRIEF_COPY[lang].brief;
  const { laneKey, laneText } = usePersonalisation().state.overrides;
  const laneChoice = { laneKey, laneText };
  const [email, setEmail] = React.useState("");
  const [state, setState] = React.useState<"idle" | "sending" | "sent" | "failed" | "invalid">("idle");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!looksLikeEmail(email)) return setState("invalid");
    const ctx = leadContext(view, lang, shipments, { ...laneChoice, assumptions });
    if (!ctx) return;
    setState("sending");
    const { ok } = await sendLead({ ...ctx, kind: "brief", email: email.trim() });
    if (ok) track("brief_email");
    setState(ok ? "sent" : "failed");
  };
  const scrollToPilot = () => document.getElementById("pilot")?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div className="rounded-[20px] border border-suply-black/10 bg-suply-white p-5 sm:p-8 lg:p-10">
      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-[1fr_1.2fr] lg:items-center lg:gap-12">
        <div>
          <h3 className="mb-2 font-display text-[24px] uppercase leading-[1.02] text-suply-black sm:text-[28px] lg:text-[36px]">{c.keepTitle}</h3>
          <p className="text-[15px] leading-[1.6] text-suply-black/65">{c.keepBody}</p>
        </div>
        <div>
          {state === "sent" ? (
            <p role="status" className="flex items-center gap-2 rounded-[10px] bg-suply-mint px-4 py-3.5 text-[15px] font-semibold text-suply-black">
              <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
              {c.sent(email.trim())}
            </p>
          ) : (
            <form onSubmit={submit} noValidate className="flex flex-col gap-2 sm:flex-row">
              <label className="flex-1">
                <span className="sr-only">{c.emailLabel}</span>
                <input
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (state === "invalid" || state === "failed") setState("idle");
                  }}
                  placeholder={c.emailPlaceholder}
                  aria-invalid={state === "invalid"}
                  className="w-full rounded-[8px] border border-suply-black/15 bg-suply-off-white px-4 py-[13px] text-[15px] text-suply-black placeholder:text-suply-black/40 focus:border-suply-black focus:outline-none"
                />
              </label>
              <button
                type="submit"
                disabled={state === "sending"}
                className="inline-flex items-center justify-center gap-2 rounded-[8px] bg-suply-black px-6 py-[13px] text-[15px] font-medium text-suply-white transition-transform hover:scale-[0.98] disabled:opacity-80 cursor-pointer"
              >
                {state === "sending" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
                {state === "sending" ? c.sending : c.send}
              </button>
            </form>
          )}
          {(state === "invalid" || state === "failed") && (
            <p className="mt-2 text-[13px] text-red-700" role="alert">
              {state === "invalid" ? c.invalidEmail : c.failed}
            </p>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
            <button
              type="button"
              onClick={scrollToPilot}
              className="inline-flex items-center gap-1.5 text-[14px] font-medium text-suply-black underline underline-offset-4 cursor-pointer"
            >
              {c.seePilot}
              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            {view.company && <ShareButton domain={view.company.domain} name={view.company.name} lang={lang} />}
          </div>
        </div>
      </div>
    </div>
  );
}

function tilesFor(view: PersonalView, profile: CompanyProfile | null, lang: Lang): { tiles: Tile[]; chips: string[] } {
  const c = BRIEF_COPY[lang].brief;
  const main = commodityLabel(view, lang);
  const others = view.companyCommodities.filter((x) => x !== view.commodity && x !== "other").map((x) => localPreset(COMMODITIES[x], view.originCountry).label[lang]);
  const tiles: Tile[] = [{ label: c.tiles.ships, value: uniq([main, ...others]).slice(0, 4).join(", ") }];
  const dest = destinationCountries(view, profile, lang);
  if (dest.length) tiles.push({ label: c.tiles.goes, value: dest.slice(0, 4).join(", "), note: dest.length > 1 ? c.mainMarkets : undefined });
  tiles.push({ label: c.tiles.leaves, value: c.leavesValue(MODE_LABEL[view.mode][lang], exportPlaces(view, profile).slice(0, 3)) });
  const carriers = companyCarriers(profile, view.mode);
  if (carriers.names.length) {
    tiles.push({ label: c.tiles.carriers, value: carriers.names.slice(0, 4).join(", "), note: carriers.fromTradeRecords ? c.tradeRecords : undefined });
  }
  const chips: string[] = [];
  if (view.loggers) chips.push(c.loggersChip);
  const certs = uniq((profile?.certifications ?? []).map((f) => f.value.trim())).slice(0, 3);
  if (certs.length) chips.push(c.certsChip(certs.join(", ")));
  return { tiles, chips };
}

/** Right after the website is entered: what we found, what's at stake, and one easy next step. */
export function BriefSection() {
  const { lang: l } = useLang();
  const lang = l as Lang;
  const { view, state, returning, setShipments, setAssumption, resetAssumptions } = usePersonalisation();
  const [, navigate] = useLocation();
  if (!view?.company) return null;
  const c = BRIEF_COPY[lang].brief;
  const shipments = shipmentsFor(view, state.overrides.shipments);
  const { tiles, chips } = tilesFor(view, state.profile, lang);
  const name = view.company.name;
  const offerSpanish = lang === "en" && speaksSpanish(view.originCountry);

  return (
    <section id="brief" data-track="brief" className="w-full scroll-mt-[60px] bg-suply-off-white px-[20px] pt-[56px] pb-[56px] sm:px-[32px] md:px-[48px] lg:px-[80px] lg:pt-[96px] lg:pb-[96px]">
      <div className="mx-auto max-w-[1280px]">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <CompanyMark favicon={view.company.favicon} initial={view.company.initial} size={44} />
            <div className="leading-tight">
              <p className="text-[16px] font-semibold text-suply-black">{name}</p>
              <p className="text-[13px] text-suply-black/50">{view.company.domain}</p>
            </div>
          </div>
          {offerSpanish && (
            <button
              type="button"
              onClick={() => {
                track("lang_es");
                navigate("/es");
              }}
              className="text-[14px] font-medium text-suply-black underline underline-offset-4 cursor-pointer"
            >
              {c.spanish}
            </button>
          )}
        </div>
        <h2 className="mb-4 max-w-[1100px] [text-wrap:balance] !text-[40px] sm:!text-[56px] lg:!text-[80px]">{c.title(name)}</h2>
        <p className="mb-6 max-w-[720px] text-[16px] text-suply-black/65 sm:mb-10 lg:mb-12 lg:text-[18px]">{returning ? c.subBack : c.sub}</p>

        <div className={`grid grid-cols-1 divide-y divide-suply-black/[0.07] overflow-hidden rounded-[14px] border border-suply-black/[0.07] bg-suply-white sm:grid-cols-2 sm:gap-3 sm:divide-y-0 sm:overflow-visible sm:rounded-none sm:border-0 sm:bg-transparent ${tiles.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
          {tiles.map((tile, i) => (
            <FactTile key={tile.label} tile={tile} i={i} />
          ))}
        </div>
        {chips.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2">
            {chips.map((chip) => (
              <li key={chip} className="inline-flex items-center gap-1.5 rounded-full bg-suply-black/[0.06] px-3 py-1.5 text-[13px] text-suply-black">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                {chip}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-6 space-y-3 sm:mt-10 lg:mt-14">
          <StakeCard
            view={view}
            lang={lang}
            shipments={shipments}
            onShipments={setShipments}
            interactive
            assumptions={state.overrides.assumptions}
            onAssumption={setAssumption}
            onResetAssumptions={resetAssumptions}
          />
          <Story view={view} lang={lang} />
          {SHOW_KEEP_BRIEF && <KeepBrief view={view} lang={lang} shipments={shipments} assumptions={state.overrides.assumptions} />}
        </div>
      </div>
    </section>
  );
}

/**
 * For a visitor who chose what they ship without a website: what's at stake on
 * their own cargo, mode and port, with the volume theirs to change, and the
 * one step to the full brief.
 */
export function BriefChosen({ view }: { view: PersonalView }) {
  const { lang: l } = useLang();
  const lang = l as Lang;
  const c = BRIEF_COPY[lang].brief;
  const { state, setShipments, setAssumption, resetAssumptions } = usePersonalisation();
  const shipments = shipmentsFor(view, state.overrides.shipments);
  const from = view.lane?.originNamed ? placeName(view.lane.origin, lang) : null;
  const to = view.lane?.destinationNamed ? placeName(view.lane.destination, lang) : null;
  return (
    <section id="brief-example" data-track="brief_chosen" className="w-full scroll-mt-[60px] bg-suply-off-white px-[20px] pt-[56px] pb-[56px] sm:px-[32px] md:px-[48px] lg:px-[80px] lg:pt-[96px] lg:pb-[96px]">
      <div className="mx-auto max-w-[1280px]">
        <div className="mb-10 grid grid-cols-1 gap-6 lg:grid-cols-[1.3fr_1fr] lg:items-end lg:gap-16">
          <div>
            <h2 className="mb-4 [text-wrap:balance] !text-[40px] sm:!text-[56px] lg:!text-[72px]">{c.exampleTitle}</h2>
            <p className="max-w-[640px] text-[16px] text-suply-black/65 lg:text-[18px]">{c.chosenBody(shipmentsNoun(view, lang), from, to)}</p>
          </div>
          <div className="lg:justify-self-end">
            <button
              type="button"
              onClick={() => {
                track("example_cta");
                goToWebsiteField();
              }}
              className="group inline-flex items-center gap-2 rounded-[10px] bg-suply-black px-7 py-4 text-[16px] font-semibold text-suply-white transition-transform hover:scale-[0.98] cursor-pointer"
            >
              {c.chosenCta}
              <ArrowRight className="h-[18px] w-[18px] transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </button>
          </div>
        </div>
        <StakeCard
          view={view}
          lang={lang}
          shipments={shipments}
          onShipments={setShipments}
          interactive
          assumptions={state.overrides.assumptions}
          onAssumption={setAssumption}
          onResetAssumptions={resetAssumptions}
        />
      </div>
    </section>
  );
}

/** For visitors who haven't entered a website: what their brief will look like, and the one step to get it. */
export function BriefExample({ exampleView, example }: { exampleView: PersonalView; example: CountryHint["example"] }) {
  const { lang: l } = useLang();
  const lang = l as Lang;
  const c = BRIEF_COPY[lang].brief;
  const tiles: Tile[] = [
    { label: c.tiles.ships, value: example.ships[lang] },
    { label: c.tiles.goes, value: example.goes[lang], note: c.mainMarkets },
    { label: c.tiles.leaves, value: example.leaves[lang] },
    { label: c.tiles.carriers, value: example.carriers[lang], note: c.tradeRecords },
  ];
  return (
    <section id="brief-example" data-track="brief_example" className="w-full bg-suply-off-white px-[20px] pt-[56px] pb-[56px] sm:px-[32px] md:px-[48px] lg:px-[80px] lg:pt-[96px] lg:pb-[96px]">
      <div className="mx-auto max-w-[1280px]">
        <div className="mb-10 grid grid-cols-1 gap-6 lg:grid-cols-[1.3fr_1fr] lg:items-end lg:gap-16">
          <div>
            <h2 className="mb-4 [text-wrap:balance] !text-[40px] sm:!text-[56px] lg:!text-[72px]">{c.exampleTitle}</h2>
            <p className="max-w-[640px] text-[16px] text-suply-black/65 lg:text-[18px]">{c.exampleBody}</p>
          </div>
          <div className="lg:justify-self-end">
            <button
              type="button"
              onClick={() => {
                track("example_cta");
                goToWebsiteField();
              }}
              className="group inline-flex items-center gap-2 rounded-[10px] bg-suply-black px-7 py-4 text-[16px] font-semibold text-suply-white transition-transform hover:scale-[0.98] cursor-pointer"
            >
              {c.exampleCta}
              <ArrowRight className="h-[18px] w-[18px] transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </button>
          </div>
        </div>
        <div className="relative" aria-hidden="true">
          <span className="absolute -top-3 left-5 z-10 rounded-full bg-suply-black px-3 py-1 text-[12px] font-medium text-suply-white">{example.badge[lang]}</span>
          <div className="pointer-events-none select-none rounded-[22px] border border-dashed border-suply-black/20 p-3 sm:p-4">
            <div className="mb-3 flex items-center gap-3 px-2 pt-3">
              <CompanyMark favicon={null} initial="?" size={36} />
              <p className="text-[16px] font-semibold text-suply-black/70">{c.exampleName}</p>
            </div>
            <div className="mb-3 grid grid-cols-1 divide-y divide-suply-black/[0.07] overflow-hidden rounded-[14px] border border-suply-black/[0.07] bg-suply-white sm:grid-cols-2 sm:gap-3 sm:divide-y-0 sm:overflow-visible sm:rounded-none sm:border-0 sm:bg-transparent lg:grid-cols-4">
              {tiles.map((tile, i) => (
                <FactTile key={tile.label} tile={tile} i={i} />
              ))}
            </div>
            <StakeCard view={exampleView} lang={lang} shipments={300} interactive={false} />
          </div>
        </div>
      </div>
    </section>
  );
}
