import React from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useLocation } from "wouter";
import { Building2, ChevronDown, Globe2, Loader2, Mail, Minus, Package, Pencil, Plane, Plus, RotateCcw, Ship, Truck, X } from "lucide-react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { useLang } from "../i18n/LangContext";
import { usePersonalisation } from "../personalisation/PersonalisationContext";
import { COMMODITIES, LOAD_NOUN, MODE_LABEL } from "../personalisation/commodities";
import { companyCarriers, destinationCountries, exportPlaces, speaksSpanish, uniq } from "../personalisation/facts";
import { commodityLabel, loadsNoun, shipmentsNoun } from "../personalisation/labels";
import { countryName, placeName } from "../personalisation/geo";
import { track } from "../personalisation/activity";
import { goToWebsiteField } from "../personalisation/focusEntry";
import type { PersonalView } from "../personalisation/resolve";
import type { CompanyProfile, Mode } from "../personalisation/types";
import type { ExampleProfile } from "../personalisation/countryHint";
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
import { Arrow, Button, buttonClass, SignalDot } from "@/components/site/primitives";
import { stripArrow } from "@/components/site/Layout";
import { EASE, Reveal, SplitReveal, Stagger, StaggerItem } from "@/components/site/motion";
import { cn } from "@/lib/utils";
import { FramedMark, PlusMinus, Tick, TweenFigure } from "./ui";
// The range sliders (volume, claims) are drawn by the tools stylesheet.
import "@/components/tools/tools.css";

type Lang = "en" | "es";

const money = (n: number, lang: Lang, compact = true) =>
  new Intl.NumberFormat(lang === "es" ? "es-419" : "en-US", {
    style: "currency",
    currency: "USD",
    notation: compact && n >= 10000 ? "compact" : "standard",
    // Without an explicit minimum, Node (prerender) writes "$12.0K" where browsers write "$12K".
    minimumFractionDigits: 0,
    maximumFractionDigits: compact && n >= 10000 ? 1 : 0,
  }).format(n);

type TileKind = "ships" | "goes" | "leaves" | "carriers";

interface Tile {
  label: string;
  value: string;
  note?: string;
  /** Picks the tile's icon only. */
  kind?: TileKind;
}

const MODE_ICON: Record<Mode, typeof Ship> = { ocean: Ship, air: Plane, road: Truck };

function TileIcon({ kind, mode }: { kind?: TileKind; mode: Mode }) {
  const Icon = kind === "ships" ? Package : kind === "goes" ? Globe2 : kind === "carriers" ? Building2 : MODE_ICON[mode] ?? Ship;
  return <Icon className="h-5 w-5 text-gray-40" strokeWidth={1.5} aria-hidden="true" />;
}

/**
 * One fact about the company: on a phone a row in one sheet, from tablet up a card of its own.
 * Every value starts on the same line under its label, and every note sits on the card's bottom
 * edge, so cards with more or less text still line up across the row.
 */
function FactTile({ tile, mode }: { tile: Tile; mode: Mode }) {
  return (
    <StaggerItem className="flex flex-col px-5 py-4 sm:min-h-[11.5rem] sm:rounded-[1.5rem] sm:bg-white sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <p className="text-[0.9375rem] leading-[1.4] text-gray-50">{tile.label}</p>
        <span className="hidden sm:block">
          <TileIcon kind={tile.kind} mode={mode} />
        </span>
      </div>
      <p className="mt-1.5 text-[1.1875rem] leading-[1.3] tracking-[-0.015em] text-ink text-pretty sm:mt-6 sm:text-[1.375rem] sm:leading-[1.25] sm:tracking-[-0.02em]">
        {tile.value}
      </p>
      {tile.note && <p className="mt-1.5 text-[0.9375rem] leading-[1.4] text-gray-50 sm:mt-auto sm:pt-6">{tile.note}</p>}
    </StaggerItem>
  );
}

function FactGrid({ tiles, mode }: { tiles: Tile[]; mode: Mode }) {
  return (
    <Stagger
      stagger={0.07}
      className={cn(
        "grid grid-cols-1 divide-y divide-gray-10 overflow-hidden rounded-[1.25rem] bg-white sm:grid-cols-2 sm:gap-3 sm:divide-y-0 sm:overflow-visible sm:rounded-none sm:bg-transparent",
        tiles.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3",
      )}
    >
      {tiles.map((tile) => (
        <FactTile key={tile.label} tile={tile} mode={mode} />
      ))}
    </Stagger>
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
  ],
  carriers: [
    { key: "freightCost", kind: "money" },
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

/* Shared looks on the dark card. */
const darkField =
  "flex h-11 shrink-0 items-center overflow-hidden rounded-full border bg-ink transition-[border-color,box-shadow] duration-200 focus-within:border-white focus-within:shadow-[0_0_0_3px_rgb(69_237_125/0.3)]";
const darkInput = "w-full min-w-0 bg-transparent px-2.5 text-right text-[1rem] font-medium tabular-nums text-white focus:outline-none";
const darkLink =
  "inline-flex min-h-11 items-center gap-1.5 text-[0.9375rem] text-white/70 underline decoration-white/25 underline-offset-4 transition-colors hover:text-white hover:decoration-white/70 cursor-pointer";
const darkLine = "rounded-[0.875rem] bg-white/[0.06] px-4 py-3 text-[0.9375rem] leading-[1.55] text-white/80 tabular-nums";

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
    <div className="flex items-center justify-between gap-4 py-2.5">
      <label htmlFor={id} className="min-w-0 flex-1 text-[0.9375rem] leading-[1.4] text-white/70">
        {label}
      </label>
      <div className={cn(darkField, "w-[8.5rem]", edited ? "border-white/70" : "border-white/15 hover:border-white/35")}>
        {kind === "money" && <span className="pl-4 text-[0.9375rem] text-white/45">$</span>}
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
          className={cn(darkInput, kind === "money" ? "pr-4" : "pr-1")}
        />
        {kind !== "money" && <span className="pr-4 text-[0.9375rem] text-white/45">{kind === "percent" ? "%" : "h"}</span>}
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
    <div className="flex items-center justify-between gap-4 py-2.5">
      <label htmlFor={id} className="min-w-0 flex-1 text-[0.9375rem] leading-[1.4] text-white/70">
        {label}
      </label>
      <div className={cn(darkField, "w-[8.5rem] sm:w-[10.5rem]", value !== undefined ? "border-white/70" : "border-white/15 hover:border-white/35")}>
        <span className="pl-4 text-[0.9375rem] text-white/45">$</span>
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
          className={cn(darkInput, "pr-4")}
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
        <label htmlFor={id} className="text-[0.9375rem] leading-[1.4] text-white/70">
          {label}
        </label>
        <span className="text-[1rem] font-medium tabular-nums text-white">{shown}</span>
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
      <p className="text-[0.875rem] text-white/45">{todayText}</p>
    </div>
  );
}

/** Opens and closes a panel with a height ease, or at once with reduced motion. */
function Collapse({ open, id, children }: { open: boolean; id?: string; children: React.ReactNode }) {
  const reduced = useReducedMotion();
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          id={id}
          key="panel"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.45, ease: EASE }}
          className="overflow-hidden"
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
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
    <div className="mt-6 rounded-[1.25rem] bg-white/[0.04] p-4 ring-1 ring-inset ring-white/10 sm:p-6">
      <p className="text-[1.0625rem] font-medium text-white">{c.title}</p>
      <p className="mt-1.5 text-[0.9375rem] leading-[1.6] text-white/60">{c.intro}</p>
      <div className="mt-3 divide-y divide-white/[0.07]">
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
        <p role="alert" className="mt-2 text-[0.9375rem] leading-[1.5] text-error">
          {c[problem]}
        </p>
      )}
      <button type="button" onClick={() => setCounts((v) => !v)} aria-expanded={counts} className={cn(darkLink, "mt-2")}>
        {c.whatCounts}
        <ChevronDown className={cn("h-4 w-4 transition-transform duration-300", counts && "rotate-180")} aria-hidden="true" />
      </button>
      {counts && <p className="mt-1 text-[0.9375rem] leading-[1.6] text-white/60">{c.whatCountsBody}</p>}
      <p className="mt-3 text-[0.875rem] leading-[1.55] text-white/45">{c.privacy}</p>

      {own && (
        <div className="mt-5 border-t border-white/10 pt-5">
          <p className="text-[1rem] leading-[1.6] text-white">
            {own.pursued > 0 ? c.insight(pct(own.pursueToday), c.cents(toCents(own.collectToday)), c.cents(todayCents)) : c.insightNone}
          </p>
          {options.length > 0 ? (
            <>
              <p className="mt-5 text-[1rem] font-medium text-white">{c.question(options)}</p>
              <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={c.question(options)}>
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
                      className={cn(
                        "min-h-11 rounded-full border px-5 py-2 text-[1rem] font-medium tabular-nums transition-colors duration-300 cursor-pointer",
                        on ? "border-white bg-white text-ink" : "border-white/25 text-white hover:border-white/70 hover:bg-white/[0.06]",
                      )}
                    >
                      {n}¢
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <p className="mt-3 text-[0.9375rem] text-white/75">{c.allBack}</p>
          )}
          {/* Side by side where they fit; one per row on a phone, so the amounts are never cut. */}
          <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {[
              { label: c.today, value: short(own.collected) },
              { label: c.withSuply, value: short(own.collectedWith) },
              { label: c.more, value: `+${short(own.extra)}`, accent: true },
            ].map((f) => (
              <div
                key={f.label}
                className={cn(
                  "flex items-baseline justify-between gap-3 rounded-[0.875rem] px-4 py-3 sm:block",
                  f.accent ? "bg-white text-ink" : "bg-white/[0.06] text-white",
                )}
              >
                <p className={cn("text-[0.875rem] leading-[1.3]", f.accent ? "text-gray-60" : "text-white/55")}>{f.label}</p>
                <p className="whitespace-nowrap text-[1.125rem] tabular-nums tracking-[-0.01em] sm:mt-1.5 sm:text-[1.25rem]">{f.value}</p>
              </div>
            ))}
          </div>
          <p className={cn(darkLine, "mt-3")}>
            {c.working(usd(own.lost), pct(own.pursue), c.cents(toCents(own.collect)), usd(own.collectedWith), usd(own.collected))}{" "}
            <span className="whitespace-nowrap font-medium text-white">= {usd(own.extra)}</span>
          </p>
          <button type="button" onClick={() => setFine((v) => !v)} aria-expanded={fine} className={cn(darkLink, "mt-3")}>
            {c.fineTune}
            <ChevronDown className={cn("h-4 w-4 transition-transform duration-300", fine && "rotate-180")} aria-hidden="true" />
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
        <button type="button" onClick={() => CLAIM_RECORD_KEYS.forEach((k) => onAssumption(k, null))} className={cn(darkLink, "mt-4")}>
          <RotateCcw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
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
  const reduced = useReducedMotion();
  const [open, setOpen] = React.useState<LeverId | null>(null);
  const baseId = React.useId();
  const load = LOAD_NOUN[mode].one[lang];
  const w = workedValues(inputs, loadsNoun(view, lang), lang);
  const edited = Object.keys(assumptions ?? {}).length > 0;
  const own = interactive ? ownClaims(inputs) : null;
  const labelFor = (key: AssumptionKey) =>
    key === "cargoValue" ? s.cargoValue(load) : key === "freightCost" ? s.freightCost(load) : s.fields[key as keyof typeof s.fields];

  const bar = (id: LeverId, i: number, isOpen = false) => {
    const width = `${barWidth(levers[id], top)}%`;
    return (
      <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
        <motion.div
          className={cn("h-full rounded-full transition-colors duration-500", isOpen ? "bg-white" : "bg-white/80")}
          initial={reduced ? false : { width: 0 }}
          whileInView={{ width }}
          animate={interactive || reduced ? { width } : undefined}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: reduced ? 0 : 1.1, delay: 0.1 + i * 0.08, ease: EASE }}
          style={reduced ? { width } : undefined}
        />
      </div>
    );
  };

  const rowHead = (id: LeverId, isOpen: boolean, controls: boolean) => (
    <span className="mb-3 flex items-center justify-between gap-4 text-[1rem] sm:text-[1.0625rem]">
      <span className={cn("min-w-0 transition-colors duration-300", isOpen ? "text-white" : "text-white/80 group-hover:text-white")}>
        {s.levers[id].title(mode)}
      </span>
      <span className="flex items-center gap-3.5">
        <span className="tabular-nums text-white">{money(levers[id], lang)}</span>
        {/* A round button, so it's plain each line opens. */}
        <span
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-[background-color,border-color,color] duration-300",
            isOpen
              ? "border-white bg-white text-ink"
              : controls
                ? "border-white/25 text-white group-hover:border-white/70 group-hover:bg-white/10"
                : "border-white/25 text-white",
          )}
          aria-hidden="true"
        >
          <PlusMinus open={isOpen} />
        </span>
      </span>
    </span>
  );

  // The example brief: the same rows as the visitor's own, without the panels behind them.
  if (!interactive) {
    return (
      <ul className="divide-y divide-white/10 border-y border-white/10">
        {LEVERS.map((id, i) => (
          <li key={id} className="py-4 sm:py-5">
            {rowHead(id, false, false)}
            {bar(id, i)}
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div>
      <ul className="divide-y divide-white/10 border-y border-white/10">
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
                className="group block w-full rounded-[0.5rem] py-4 text-left cursor-pointer sm:py-5"
              >
                {rowHead(id, isOpen, true)}
                {bar(id, i, isOpen)}
              </button>
              <Collapse open={isOpen} id={panel}>
                <div className="pb-6 pt-1">
                  <p className="text-[1rem] font-medium leading-[1.5] text-white">{s.levers[id].what(mode)}</p>
                  <p className="mt-2 text-[0.9375rem] leading-[1.65] text-white/65">{s.levers[id].how(mode)}</p>
                  {id === "claims" && onAssumption && (
                    <ClaimsOwnFigures lang={lang} inputs={inputs} own={own} panelId={panel} onAssumption={onAssumption} />
                  )}
                  {!(id === "claims" && own) && (
                    <>
                      <p className="mt-6 text-[0.9375rem] text-white/50">{c.leverWorking}</p>
                      <ul className="mt-2.5 space-y-2">
                        {lines.map((line, j) => (
                          <li key={j} className={darkLine}>
                            {line} <span className="whitespace-nowrap font-medium text-white">= {money(sub[j] ?? 0, lang, false)}</span>
                          </li>
                        ))}
                      </ul>
                      <p className="mt-6 text-[0.9375rem] text-white/50">{c.leverNumbers}</p>
                      <div className="mt-1 divide-y divide-white/[0.07]">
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
              </Collapse>
            </li>
          );
        })}
      </ul>
      {edited && onReset && (
        <button type="button" onClick={onReset} className={cn(darkLink, "mt-3")}>
          <RotateCcw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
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
  onSlide,
  onSlideEnd,
}: {
  view: PersonalView;
  lang: Lang;
  shipments: number;
  onShipments: (n: number) => void;
  /** Each step of the slider while it moves. */
  onSlide: (n: number) => void;
  /** The slider let go of. */
  onSlideEnd: () => void;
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
    "flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/20 text-white transition-[background-color,border-color,transform] duration-300 hover:border-white/60 hover:bg-white/10 active:scale-95 disabled:opacity-30 disabled:hover:border-white/20 disabled:hover:bg-transparent cursor-pointer disabled:cursor-default";
  return (
    <div className="mt-8 max-w-[33rem] rounded-[1.25rem] bg-white/[0.05] p-4 ring-1 ring-inset ring-white/10 sm:mt-10 sm:p-6">
      <label htmlFor={id} className="mb-4 flex items-center gap-2.5 text-[1rem] font-medium text-white">
        <Pencil className="h-4 w-4 text-white/50" strokeWidth={1.75} aria-hidden="true" />
        {c.volumeQuestion(loads)}
      </label>
      <div className="flex items-center gap-2">
        <button type="button" className={stepper} onClick={() => bump(-1)} disabled={shipments <= 1} aria-label={c.volumeLess}>
          <Minus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </button>
        <div className="flex h-12 min-w-0 flex-1 items-center rounded-full border border-white/30 bg-ink px-5 transition-[border-color,box-shadow] duration-200 hover:border-white/50 focus-within:border-white focus-within:shadow-[0_0_0_3px_rgb(69_237_125/0.3)]">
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
            className="w-full min-w-0 bg-transparent text-[1.5rem] leading-none tracking-[-0.02em] tabular-nums text-white focus:outline-none"
          />
          {/* On a phone the question above already names the unit, so the number gets the room. */}
          <span className="ml-2 hidden shrink-0 text-[0.9375rem] text-white/55 sm:inline">{loads}</span>
        </div>
        <button type="button" className={stepper} onClick={() => bump(1)} aria-label={c.volumeMore}>
          <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
      <input
        type="range"
        min={0}
        max={1000}
        value={toSlider(shipments)}
        onChange={(e) => onSlide(fromSlider(Number(e.target.value)))}
        onPointerUp={onSlideEnd}
        onKeyUp={onSlideEnd}
        onBlur={onSlideEnd}
        aria-label={c.volumeQuestion(loads)}
        aria-valuetext={`${shipments.toLocaleString(locale)} ${loads}`}
        className="volume-range mt-4 w-full"
        style={{ "--fill": `${toSlider(shipments) / 10}%` } as React.CSSProperties}
      />
      <div className="hidden justify-between text-[0.875rem] tabular-nums text-white/40 sm:flex" aria-hidden="true">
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
  // While the slider moves, the card follows it on its own. The shared state, which redraws the
  // whole page, catches up when the slider pauses or is let go, so dragging stays smooth.
  const [live, setLive] = React.useState<number | null>(null);
  const pending = React.useRef<number | null>(null);
  const timer = React.useRef<number | undefined>(undefined);
  const settle = React.useCallback(() => {
    window.clearTimeout(timer.current);
    if (pending.current !== null) onShipments?.(pending.current);
    pending.current = null;
    setLive(null);
  }, [onShipments]);
  const slide = React.useCallback(
    (n: number) => {
      pending.current = n;
      setLive(n);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(settle, 350);
    },
    [settle],
  );
  React.useEffect(() => () => window.clearTimeout(timer.current), []);
  shipments = live ?? shipments;
  const inputs = React.useMemo(
    () => (interactive ? inputsFor(view.commodity, view.mode, shipments, assumptions) : defaultInputs(view.commodity, view.mode, shipments)),
    [interactive, view.commodity, view.mode, shipments, assumptions],
  );
  const result = React.useMemo(() => computeSavings(inputs), [inputs]);
  const edited = interactive && Object.keys(assumptions ?? {}).length > 0;
  const loads = loadsNoun(view, lang);
  const noun = view.commodity === "other" ? commodityLabel(view, lang).toLowerCase() : view.preset.noun[lang];

  return (
    <div
      id={interactive ? "savings" : undefined}
      className="relative scroll-mt-4 overflow-clip rounded-[1.25rem] bg-ink p-5 text-white sm:p-10 md:rounded-[2rem] lg:p-14"
    >
      {/* A soft light from the top left, so the panel has depth. */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(90%_70%_at_0%_0%,rgb(255_255_255/0.08),transparent_60%)]"
        aria-hidden="true"
      />
      <div className="relative grid grid-cols-1 gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-start lg:gap-16">
        {/* The title above asks the question; the figure answers it. */}
        <div className={interactive ? "lg:sticky lg:top-[calc(var(--header-h)+2.5rem)]" : "lg:self-center"}>
          {/* One size for every value, set by the column's width so the widest figure ("$123.5M",
              "USD 123.5 M") still fits: the figure never changes size or wraps as it moves. */}
          <div className="@container">
            <p className="whitespace-nowrap">
              <TweenFigure
                value={result.total}
                format={(n) => money(n, lang)}
                className={cn(
                  lang === "es" ? "text-[min(7rem,16.8cqi)]" : "text-[min(8.25rem,24cqi)]",
                  // After the size: tailwind-merge drops a line-height that comes before a font size.
                  "leading-[0.9] tracking-[-0.045em]",
                )}
              />
            </p>
          </div>
          <p className="mt-6 max-w-[32rem] text-[1.0625rem] leading-[1.6] text-white/70 lg:text-[1.125rem]">
            {c.stakeAcross}{" "}
            <strong className="font-medium text-white tabular-nums">{shipments.toLocaleString(lang === "es" ? "es-419" : "en-US")}</strong>{" "}
            {loads} {c.stakeAcrossTail(noun)}
          </p>
          {interactive && onShipments && (
            <VolumeControl view={view} lang={lang} shipments={shipments} onShipments={onShipments} onSlide={slide} onSlideEnd={settle} />
          )}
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
          <div className="mt-6">
            {interactive && view.company && <EmailMe view={view} lang={lang} shipments={shipments} assumptions={assumptions} />}
            <p className="mt-5 max-w-[32rem] text-[0.875rem] leading-[1.6] text-white/50">
              {interactive && ownClaims(inputs) ? c.stakeNoteClaims : edited ? c.stakeNoteOwn : c.stakeNote}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/** The green-ticked confirmation after something was sent. */
function SentNote({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p role="status" className={cn("flex items-start gap-3 rounded-[1rem] bg-gray-5 px-4 py-4 text-[1rem] font-medium leading-[1.5] text-ink", className)}>
      <Tick tone="success" className="mt-px" />
      <span>{children}</span>
    </p>
  );
}

/** "Email me this": a link under the volume that opens a short form (first name, surname, company, work email) and sends the brief. */
function EmailMe({ view, lang, shipments, assumptions }: { view: PersonalView; lang: Lang; shipments: number; assumptions?: Assumptions }) {
  const c = BRIEF_COPY[lang].brief;
  const { laneKey, laneText } = usePersonalisation().state.overrides;
  const [open, setOpen] = React.useState(false);
  const [firstName, setFirstName] = React.useState("");
  const [lastName, setLastName] = React.useState("");
  const [company, setCompany] = React.useState(view.company?.name ?? "");
  const [email, setEmail] = React.useState("");
  const [state, setState] = React.useState<"idle" | "sending" | "sent" | "failed" | "invalid">("idle");
  const ids = React.useId();
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim() || !company.trim() || !looksLikeEmail(email)) return setState("invalid");
    const ctx = leadContext(view, lang, shipments, { laneKey, laneText, assumptions });
    if (!ctx) return;
    setState("sending");
    const { ok } = await sendLead({ ...ctx, kind: "brief", email: email.trim(), name: `${firstName.trim()} ${lastName.trim()}`, firstName: firstName.trim(), lastName: lastName.trim(), company: company.trim() });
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

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Trigger asChild>
        <button type="button" className={buttonClass("light", "min-h-11 gap-2.5 px-5")}>
          <Mail className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          <span>{c.emailMe}</span>
        </button>
      </DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[10001] bg-ink/60 backdrop-blur-[6px] data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          data-lenis-prevent
          className="fixed left-1/2 top-1/2 z-[10002] max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-[31rem] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[1.5rem] bg-white p-6 text-ink shadow-[0_40px_90px_-30px_rgb(7_7_7/0.55)] focus:outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 sm:p-9"
        >
          <DialogPrimitive.Close
            className="icon-btn icon-btn-outline absolute right-4 top-4 h-11 w-11 cursor-pointer sm:right-5 sm:top-5"
            aria-label={c.close}
          >
            <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </DialogPrimitive.Close>
          <DialogPrimitive.Title className="type-h3 pr-14">{c.emailMeTitle}</DialogPrimitive.Title>
          <DialogPrimitive.Description className="mt-3 text-body text-gray-60">{c.keepBody}</DialogPrimitive.Description>
          {state === "sent" ? (
            <div className="mt-7">
              <SentNote>{c.sent(email.trim())}</SentNote>
              <DialogPrimitive.Close className={buttonClass("outline-lg", "mt-4 w-full")}>{c.close}</DialogPrimitive.Close>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="mt-7 flex flex-col gap-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
                <div>
                  <label htmlFor={`${ids}-first`} className="field-label">{c.firstNameLabel}</label>
                  <input
                    id={`${ids}-first`}
                    type="text"
                    autoComplete="given-name"
                    value={firstName}
                    onChange={(e) => (setFirstName(e.target.value), clear())}
                    aria-invalid={state === "invalid" && !firstName.trim()}
                    className="field-input"
                  />
                </div>
                <div>
                  <label htmlFor={`${ids}-last`} className="field-label">{c.lastNameLabel}</label>
                  <input
                    id={`${ids}-last`}
                    type="text"
                    autoComplete="family-name"
                    value={lastName}
                    onChange={(e) => (setLastName(e.target.value), clear())}
                    aria-invalid={state === "invalid" && !lastName.trim()}
                    className="field-input"
                  />
                </div>
              </div>
              <div>
                <label htmlFor={`${ids}-company`} className="field-label">{c.companyLabel}</label>
                <input
                  id={`${ids}-company`}
                  type="text"
                  autoComplete="organization"
                  value={company}
                  onChange={(e) => (setCompany(e.target.value), clear())}
                  aria-invalid={state === "invalid" && !company.trim()}
                  className="field-input"
                />
              </div>
              <div>
                <label htmlFor={`${ids}-email`} className="field-label">{c.emailLabel}</label>
                <input
                  id={`${ids}-email`}
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => (setEmail(e.target.value), clear())}
                  placeholder={c.emailPlaceholder}
                  aria-invalid={state === "invalid" && !looksLikeEmail(email)}
                  className="field-input"
                />
              </div>
              {(state === "invalid" || state === "failed") && (
                <p className="text-[0.9375rem] text-error-deep" role="alert">
                  {state === "invalid" ? c.invalidAll : c.failed}
                </p>
              )}
              <button type="submit" disabled={state === "sending"} className={buttonClass("primary", "mt-2 w-full")}>
                {state === "sending" && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                <span>{state === "sending" ? c.sending : c.send}</span>
                {state !== "sending" && <Arrow />}
              </button>
            </form>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

function Story({ view, lang }: { view: PersonalView; lang: Lang }) {
  const i = storyIndex(view);
  return i === null ? null : <CaseStory index={i} lang={lang} company={view.company?.name ?? ""} />;
}

/**
 * A published customer story as one light card, titled as one so it isn't read as part of the
 * example above it: who and the headline result on the left, the rest of what changed on the right.
 */
function CaseStory({ index: i, lang, company }: { index: number; lang: Lang; company: string }) {
  const { t } = useLang();
  const story = t.customerStories.stories[i];
  if (!story) return null;
  const c = BRIEF_COPY[lang].brief;
  const figure = STORY_STAT[lang][i];
  const context = t.customerStories.statContexts[i];
  const long = (figure?.stat.length ?? 0) > 6;
  const talk = () => {
    track("call");
    openCalWithNotes(c.storyNotes(`${story.commodity}, ${story.route}`, company));
  };
  return (
    <Reveal y={32}>
      <div className="grid grid-cols-1 overflow-hidden rounded-[1.25rem] bg-white ring-1 ring-gray-10 md:grid-cols-[minmax(16rem,22rem)_1fr] md:rounded-[2rem]">
        <div className="flex flex-col justify-between gap-10 bg-sage-20 p-6 text-ink sm:p-8 lg:p-10">
          <div>
            <h3 className="text-[1.375rem] leading-[1.2] tracking-[-0.02em] lg:text-[1.5rem]">{c.storyTitle}</h3>
            <p className="mt-2 text-[1rem] leading-[1.45] text-sage-60">
              {story.commodity} <span className="text-sage-60/50">·</span> {story.route}
            </p>
          </div>
          {figure && (
            <div>
              <p
                className={cn(
                  long ? "text-[2.75rem] lg:text-[3.25rem]" : "text-[3.75rem] lg:text-[4.75rem]",
                  "leading-[0.95] tracking-[-0.04em] tabular-nums text-ink",
                )}
              >
                {figure.stat}
                {figure.suffix && <span className="mono ml-2 text-[1rem] tracking-normal text-sage-60">{figure.suffix}</span>}
              </p>
              <p className="mt-3 text-[0.9375rem] text-sage-60">{context}</p>
            </div>
          )}
        </div>
        <div className="flex flex-col justify-between gap-8 p-6 sm:p-8 lg:p-10">
          <ul className="divide-y divide-gray-10">
            {story.outcomes.filter((_, j) => j !== STAT_LINE[i]).map((o, j) => (
              <li key={j} className="flex items-start gap-4 py-4 first:pt-0 last:pb-0">
                <Tick className="mt-0.5" />
                <span className="text-[1.0625rem] leading-[1.55] text-ink lg:text-[1.125rem]">{o}</span>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={talk}
            className="group hidden min-h-11 items-center gap-2 self-start text-[1rem] font-medium text-ink cursor-pointer sm:inline-flex"
          >
            <span className="link-draw">{stripArrow(c.storyMore)}</span>
            <Arrow className="text-ink transition-transform duration-300 group-hover:translate-x-[3px]" />
          </button>
        </div>
      </div>
    </Reveal>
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
    <div className="surface-panel bg-white p-6 sm:p-10">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.2fr] lg:items-center lg:gap-12">
        <div>
          <h3 className="type-h3 mb-3">{c.keepTitle}</h3>
          <p className="text-body text-gray-60">{c.keepBody}</p>
        </div>
        <div>
          {state === "sent" ? (
            <SentNote>{c.sent(email.trim())}</SentNote>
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
                  className="field-input"
                />
              </label>
              <button type="submit" disabled={state === "sending"} className={buttonClass("primary")}>
                {state === "sending" && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                <span>{state === "sending" ? c.sending : c.send}</span>
              </button>
            </form>
          )}
          {(state === "invalid" || state === "failed") && (
            <p className="field-error" role="alert">
              {state === "invalid" ? c.invalidEmail : c.failed}
            </p>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
            <button type="button" onClick={scrollToPilot} className="inline-flex min-h-11 items-center gap-1.5 text-[1rem] font-medium text-ink cursor-pointer">
              <span className="link-underline">{c.seePilot}</span>
              <Arrow className="rotate-90" />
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
  const tiles: Tile[] = [{ label: c.tiles.ships, value: uniq([main, ...others]).slice(0, 4).join(", "), kind: "ships" }];
  const dest = destinationCountries(view, profile, lang);
  const origin = view.originCountry ? countryName(view.originCountry, lang) : null;
  if (dest.length) tiles.push({ label: c.tiles.goes, value: c.laneValue(origin, dest.slice(0, 4)), note: dest.length > 1 ? c.mainMarkets : undefined, kind: "goes" });
  tiles.push({ label: c.tiles.leaves, value: c.leavesValue(MODE_LABEL[view.mode][lang], exportPlaces(view, profile).slice(0, 3)), kind: "leaves" });
  const carriers = companyCarriers(profile, view.mode);
  if (carriers.names.length) {
    tiles.push({ label: c.tiles.carriers, value: carriers.names.slice(0, 4).join(", "), note: carriers.fromTradeRecords ? c.tradeRecords : undefined, kind: "carriers" });
  }
  const chips: string[] = [];
  if (view.loggers) chips.push(c.loggersChip);
  const certs = uniq((profile?.certifications ?? []).map((f) => f.value.trim())).slice(0, 3);
  if (certs.length) chips.push(c.certsChip(certs.join(", ")));
  return { tiles, chips };
}

/** The opening of the example and chosen briefs: the question, what to expect, and the one step to the full brief. */
function ExampleHeader({ body, cta }: { body: string; cta: string }) {
  const c = BRIEF_COPY[useLang().lang as Lang].brief;
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
      <div className="lg:col-span-8">
        <SplitReveal as="h2" text={c.exampleTitle} className="type-h1 max-w-[48rem]" />
        <Reveal delay={0.1}>
          <p className="text-xl-body mt-6 max-w-[42rem] text-gray-60">{body}</p>
        </Reveal>
      </div>
      <Reveal delay={0.18} className="lg:col-span-4 lg:justify-self-end">
        <Button
          variant="primary"
          onClick={() => {
            track("example_cta");
            goToWebsiteField();
          }}
        >
          {cta}
        </Button>
      </Reveal>
    </div>
  );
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
    <section id="brief" data-track="brief" className="w-full bg-gray-5 py-16 sm:py-20 lg:py-28">
      <div className="container-x">
        {/* The dossier's masthead: whose brief this is. */}
        <Reveal y={16}>
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-b border-gray-20 pb-6 sm:pb-8">
            <div className="flex min-w-0 items-center gap-4 sm:gap-6">
              <FramedMark favicon={view.company.favicon} initial={view.company.initial} size={56} className="sm:hidden" />
              <FramedMark favicon={view.company.favicon} initial={view.company.initial} size={84} className="hidden sm:inline-flex" />
              <div className="min-w-0">
                <p className="type-h4 break-words sm:text-[2rem] sm:leading-[1.1] sm:tracking-[-0.03em]">{name}</p>
                <p className="mt-1 flex items-center gap-2.5 text-[0.9375rem] text-gray-50">
                  <SignalDot />
                  <span className="truncate">{view.company.domain}</span>
                </p>
              </div>
            </div>
            {offerSpanish && (
              <button
                type="button"
                onClick={() => {
                  track("lang_es");
                  navigate("/es");
                }}
                className={buttonClass("outline", "min-h-11 px-5")}
              >
                <span>{c.spanish}</span>
              </button>
            )}
          </div>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:mt-14 lg:grid-cols-12 lg:items-end lg:gap-12">
          <SplitReveal as="h2" text={c.title(name)} className="type-h1 lg:col-span-8" />
          <Reveal delay={0.12} className="lg:col-span-4 lg:pb-1.5">
            <p className="text-l-body text-gray-60">{returning ? c.subBack : c.sub}</p>
          </Reveal>
        </div>

        <div className="mt-10 sm:mt-14">
          <FactGrid tiles={tiles} mode={view.mode} />
          {chips.length > 0 && (
            <Reveal delay={0.2} y={12}>
              <ul className="mt-3 flex flex-wrap gap-2">
                {chips.map((chip) => (
                  <li key={chip} className="inline-flex items-center gap-2.5 rounded-full bg-white py-2 pl-2 pr-4 text-[0.9375rem] text-ink">
                    <Tick />
                    {chip}
                  </li>
                ))}
              </ul>
            </Reveal>
          )}
        </div>

        <div className="mt-10 space-y-3 sm:mt-14 lg:mt-16">
          <Reveal y={40} duration={1.1}>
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
          </Reveal>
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
    <section id="brief-example" data-track="brief_chosen" className="w-full bg-gray-5 py-16 sm:py-20 lg:py-28">
      <div className="container-x">
        <ExampleHeader body={c.chosenBody(shipmentsNoun(view, lang), from, to)} cta={c.chosenCta} />
        <Reveal y={40} duration={1.1} className="mt-12 lg:mt-16">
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
        </Reveal>
      </div>
    </section>
  );
}

export interface WorkedExample {
  id: "exporter" | "importer";
  view: PersonalView;
  profile: ExampleProfile;
}

/**
 * For visitors who haven't entered a website: what their brief will look like, and the one step to get it.
 * Two worked examples, an exporter and an importer, so either can see themselves in it.
 */
export function BriefExample({ examples, prefer }: { examples: WorkedExample[]; prefer?: WorkedExample["id"] | null }) {
  const { lang: l } = useLang();
  const lang = l as Lang;
  const c = BRIEF_COPY[lang].brief;
  const reduce = useReducedMotion();
  const [picked, setPicked] = React.useState<WorkedExample["id"] | null>(null);
  const id = picked ?? prefer ?? examples[0].id;
  const current = examples.find((e) => e.id === id) ?? examples[0];
  const example = current.profile;
  const tiles: Tile[] = [
    { label: c.tiles.ships, value: example.ships[lang], kind: "ships" },
    { label: c.tiles.goes, value: example.goes[lang], note: current.id === "exporter" ? c.mainMarkets : undefined, kind: "goes" },
    { label: c.tiles.leaves, value: example.leaves[lang], kind: "leaves" },
    { label: c.tiles.carriers, value: example.carriers[lang], note: c.tradeRecords, kind: "carriers" },
  ];
  const fade = reduce ? {} : { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.35, ease: EASE } };
  return (
    <section id="brief-example" data-track="brief_example" className="w-full bg-gray-5 py-16 sm:py-20 lg:py-28">
      <div className="container-x">
        <ExampleHeader body={c.exampleBody} cta={c.exampleCta} />
        <Reveal y={16} delay={0.1} className="mt-12 lg:mt-16">
          <div role="radiogroup" aria-label={c.examplesLabel} className="flex w-full gap-1 rounded-[1.375rem] bg-white p-1 ring-1 ring-gray-10 sm:w-fit sm:rounded-full">
            {examples.map((e) => {
              const on = e.id === current.id;
              return (
                <button
                  key={e.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => {
                    track("example", e.id);
                    setPicked(e.id);
                  }}
                  className={cn(
                    "inline-flex min-h-11 flex-1 items-center justify-center rounded-[1.125rem] px-4 py-2 text-center text-[0.9375rem] font-medium leading-[1.25] transition-colors sm:rounded-full sm:py-0 duration-300 ease-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:flex-none sm:px-5",
                    on ? "bg-ink text-white" : "text-gray-60 hover:text-ink",
                  )}
                >
                  {e.profile.tab[lang]}
                </button>
              );
            })}
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.p key={current.id} {...fade} className="text-l-body mt-6 max-w-[46rem] text-pretty text-ink" aria-live="polite">
              {example.focus[lang]}
            </motion.p>
          </AnimatePresence>
        </Reveal>
        <div className="relative mt-8 lg:mt-10" aria-hidden="true">
          <Reveal y={40} duration={1.1}>
            <div className="pointer-events-none select-none rounded-[1.5rem] border border-dashed border-gray-30 p-2 sm:rounded-[2.25rem] sm:p-4">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={current.id} {...fade}>
                  {/* Where the visitor's own masthead will be: for now, who the example is. */}
                  <div className="flex items-center gap-4 px-3 pb-5 pt-4 sm:px-4 sm:pb-6 sm:pt-5">
                    <FramedMark favicon={null} initial="?" size={44} />
                    <div className="min-w-0">
                      <p className="text-l-body text-pretty text-ink">{example.badge[lang]}</p>
                      <p className="mt-0.5 text-[0.9375rem] leading-[1.4] text-gray-50">{c.exampleName}</p>
                    </div>
                  </div>
                  <div className="mb-2 sm:mb-3">
                    <FactGrid tiles={tiles} mode={current.view.mode} />
                  </div>
                  <StakeCard view={current.view} lang={lang} shipments={300} interactive={false} />
                </motion.div>
              </AnimatePresence>
            </div>
          </Reveal>
        </div>
        {example.case !== null && (
          <div className="mt-8 lg:mt-10">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={current.id} {...fade}>
                <CaseStory index={example.case} lang={lang} company="" />
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </div>
    </section>
  );
}
