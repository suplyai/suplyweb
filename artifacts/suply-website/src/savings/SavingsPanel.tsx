import React from "react";
import { FileMinus, Handshake, Hourglass, Receipt, Scale, UsersRound, ExternalLink, Mail, RotateCcw, type LucideIcon } from "lucide-react";
import { useLang } from "../i18n/LangContext";
import { COMMODITIES, COMMON_COMMODITIES, LOAD_NOUN, MODE_LABEL } from "../personalisation/commodities";
import type { CommodityId, Mode, Source } from "../personalisation/types";
import { openCalWithNotes } from "../lib/booking";
import { SectionHeader, stripArrow } from "@/components/site/Layout";
import { Arrow, buttonClass } from "@/components/site/primitives";
import { Reveal, Stagger, StaggerItem } from "@/components/site/motion";
import { AnimatedNumber } from "@/components/tools/AnimatedNumber";
import { SliderField, type SliderScale } from "@/components/tools/SliderField";
import { PlusMinus } from "@/components/tools/icons";
import "@/components/tools/tools.css";
import { cn } from "@/lib/utils";
import { SAVINGS_COPY } from "./copy";
import {
  LEVERS,
  computeSavings,
  contextDefaults,
  defaultInputs,
  DEFAULT_SHIPMENTS,
  type ClaimRecordKey,
  type LeverId,
  type SavingsInputs,
} from "./model";
import { barWidth, useSteadyScaleTop } from "./scale";

type Lang = "en" | "es";

const ICONS: Record<LeverId, LucideIcon> = {
  claims: Scale,
  deductions: FileMinus,
  demurrage: Hourglass,
  time: UsersRound,
  audit: Receipt,
  carriers: Handshake,
};

type FieldKind = "percent" | "money" | "hours";
type FieldKey = Exclude<keyof SavingsInputs, ClaimRecordKey>;
const LEVER_FIELDS: Record<LeverId, Array<{ key: FieldKey; kind: FieldKind }>> = {
  claims: [
    { key: "claimShare", kind: "percent" },
    { key: "claimLossShare", kind: "percent" },
    { key: "recoveryUplift", kind: "percent" },
  ],
  deductions: [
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
  audit: [{ key: "auditShare", kind: "percent" }],
  carriers: [{ key: "carrierShare", kind: "percent" }],
};

/** Slider travel for each figure. The entry box beside it still takes any value. */
const PERCENT_SCALE: SliderScale = { kind: "pow", max: 100 };
const SCALES: Partial<Record<FieldKey, SliderScale>> = {
  shipments: { kind: "log", min: 1, max: 100_000 },
  cargoValue: { kind: "log", min: 1_000, max: 10_000_000 },
  freightCost: { kind: "log", min: 100, max: 100_000 },
  chargeAmount: { kind: "log", min: 10, max: 100_000 },
  hourlyCost: { kind: "log", min: 10, max: 1_000 },
  adminHours: { kind: "linear", min: 0, max: 2, step: 0.05 },
  incidentHours: { kind: "linear", min: 0, max: 80, step: 1 },
};

export interface SavingsPanelProps {
  /** "section" sits in the page flow; "modal" sits inside the calculator dialog. */
  surface: "section" | "modal";
  /** On the tailored page the commodity and mode come from the visitor's profile. */
  fixed?: { commodity: CommodityId; mode: Mode; noun: string; shipmentsNoun: string; commodityLabel: string };
  /** Containers per year from public records, only when period and unit are clear. */
  verified?: { value: number; year: string | null; sources: Source[] } | null;
  companyName?: string | null;
  /** The company's logo, shown beside its name on the total. */
  companyMark?: React.ReactNode;
  /** One line of context for the booking notes, e.g. company · commodity · lane. */
  enquiry?: string | null;
  context?: Record<string, string>;
  /** Heading id for aria-labelledby on the dialog. */
  headingId?: string;
  /** Loads a year shared with the brief: kept in step both ways. */
  shipments?: number;
  onShipmentsChange?: (n: number) => void;
  /** Section only: render the headline and intro (off when the page has its own hero). */
  showHead?: boolean;
  /** Section only: the band colour behind the calculator. */
  tone?: "white" | "sage";
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

const toPct = (v: number) => Math.round(v * 1000) / 10;

export function SavingsPanel({
  surface,
  fixed,
  verified,
  companyName,
  companyMark,
  enquiry,
  context,
  headingId,
  shipments,
  onShipmentsChange,
  showHead = true,
  tone = "white",
}: SavingsPanelProps) {
  const { lang } = useLang() as { lang: Lang };
  const c = SAVINGS_COPY[lang];
  const locale = lang === "es" ? "es-419" : "en-US";
  const money = React.useMemo(
    () => new Intl.NumberFormat(locale, { style: "currency", currency: "USD", maximumFractionDigits: 0 }),
    [locale],
  );
  const fmtMoney = React.useCallback((n: number) => money.format(n), [money]);
  const int = (n: number) => Math.round(n).toLocaleString(locale);

  const [ownCommodity, setOwnCommodity] = React.useState<CommodityId>("other");
  const [ownMode, setOwnMode] = React.useState<Mode>("ocean");
  const commodity = fixed?.commodity ?? ownCommodity;
  const mode = fixed?.mode ?? ownMode;
  const preset = COMMODITIES[commodity];

  const [inputs, setInputs] = React.useState<SavingsInputs>(() =>
    defaultInputs(commodity, mode, shipments ?? verified?.value ?? DEFAULT_SHIPMENTS),
  );
  // A different commodity or mode brings its own typical cargo value, freight and charges.
  const contextKey = `${commodity}:${mode}`;
  const firstContext = React.useRef(contextKey);
  React.useEffect(() => {
    if (firstContext.current === contextKey) return;
    firstContext.current = contextKey;
    setInputs((prev) => ({ ...prev, ...contextDefaults(commodity, mode) }));
  }, [contextKey]); // eslint-disable-line react-hooks/exhaustive-deps
  React.useEffect(() => {
    if (verified && shipments === undefined) setInputs((prev) => ({ ...prev, shipments: verified.value }));
  }, [verified?.value]); // eslint-disable-line react-hooks/exhaustive-deps
  // The brief and this calculator share one figure for loads a year.
  React.useEffect(() => {
    if (shipments !== undefined && shipments > 0) setInputs((prev) => (prev.shipments === shipments ? prev : { ...prev, shipments }));
  }, [shipments]);
  React.useEffect(() => {
    if (onShipmentsChange && inputs.shipments > 0 && inputs.shipments !== shipments) onShipmentsChange(inputs.shipments);
  }, [inputs.shipments]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (key: keyof SavingsInputs) => (n: number) => setInputs((prev) => ({ ...prev, [key]: n }));
  const result = React.useMemo(() => computeSavings(inputs), [inputs]);
  const [open, setOpen] = React.useState<Partial<Record<LeverId, boolean>>>({});

  const load = LOAD_NOUN[mode].one[lang];
  const loads = LOAD_NOUN[mode].many[lang];
  const noun = fixed?.noun ?? preset.noun[lang];
  const units = preset.unitsPerLoad[mode];
  const commodityLabel = fixed?.commodityLabel ?? preset.label[lang];
  const summary = c.summary(money.format(result.total), int(inputs.shipments), loads);

  const talk = () => {
    const where = enquiry ?? `${commodityLabel} · ${MODE_LABEL[mode][lang]}`;
    openCalWithNotes(`${c.notes(summary)} (${where})`);
  };

  const reset = () => setInputs(defaultInputs(commodity, mode, verified?.value ?? inputs.shipments));

  const isSection = surface === "section";
  const idp = isSection ? "sv" : "svm";

  const fieldFormat = (kind: FieldKind) => (n: number) =>
    kind === "percent" ? `${n}%` : kind === "hours" ? `${n} h` : money.format(n);
  const displayValue = (key: FieldKey, kind: FieldKind) =>
    kind === "percent" ? toPct(inputs[key]) : inputs[key];

  // ── Your shipments ───────────────────────────────────────────────────────
  const basics = (
    <div className={cn("surface-panel bg-white p-5 md:p-8", tone === "white" && "border border-gray-20")}>
      <p className="type-h5 text-ink">{c.basics}</p>
      {!fixed && (
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor={`${idp}-commodity`} className="field-label">
              {c.whatYouShip}
            </label>
            <select
              id={`${idp}-commodity`}
              value={commodity}
              onChange={(e) => setOwnCommodity(e.target.value as CommodityId)}
              className="field-input tool-select"
            >
              {[...COMMON_COMMODITIES, "other" as CommodityId].map((id) => (
                <option key={id} value={id}>
                  {COMMODITIES[id].label[lang]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <span id={`${idp}-mode-label`} className="field-label">
              {c.howItMoves}
            </span>
            <div className="segmented flex w-full" role="group" aria-labelledby={`${idp}-mode-label`}>
              {(["ocean", "air", "road"] as Mode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={mode === m}
                  onClick={() => setOwnMode(m)}
                  className="min-h-[2.6rem] flex-1 cursor-pointer"
                >
                  {MODE_LABEL[m][lang]}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      <div className={cn("flex flex-col gap-6", fixed ? "mt-6" : "mt-7 border-t border-gray-20 pt-7")}>
        <SliderField
          id={`${idp}-shipments`}
          label={c.shipmentsPerYear(loads)}
          value={inputs.shipments}
          onChange={(n) => set("shipments")(Math.round(n))}
          scale={SCALES.shipments!}
          format={int}
          min={1}
          max={1_000_000}
          note={
            verified ? (
              <>
                {c.prefilled(verified.year)}{" "}
                {verified.sources[0] && (
                  <a
                    href={verified.sources[0].url}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="link-underline inline-flex items-center gap-0.5 text-ink"
                  >
                    {c.source}: {hostOf(verified.sources[0].url)}
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
              </>
            ) : fixed ? (
              c.enterOwn
            ) : undefined
          }
        />
        <SliderField
          id={`${idp}-cargo`}
          label={c.cargoValue(load)}
          value={inputs.cargoValue}
          onChange={set("cargoValue")}
          scale={SCALES.cargoValue!}
          format={fmtMoney}
          prefix="$"
          step={500}
          max={100_000_000}
          note={
            units > 0
              ? c.cargoValueNote(noun, int(units), preset.unit.many[lang], money.format(preset.valuePerUnit), preset.unit.one[lang])
              : c.cargoValueNoteFallback
          }
        />
        <SliderField
          id={`${idp}-freight`}
          label={c.freightCost(load)}
          value={inputs.freightCost}
          onChange={set("freightCost")}
          scale={SCALES.freightCost!}
          format={fmtMoney}
          prefix="$"
          step={100}
          max={10_000_000}
          note={c.freightCostNote}
        />
      </div>
    </div>
  );

  // ── The figure ───────────────────────────────────────────────────────────
  const total = (
    <div className="grain relative overflow-hidden surface-panel bg-ink p-6 text-white md:p-8">
      <div aria-hidden className="dot-grid mask-fade-b pointer-events-none absolute inset-x-0 top-0 h-1/2 opacity-50" />
      <div className="relative">
        {companyName && (
          <div className="mb-6 flex min-w-0 items-center gap-2.5">
            {companyMark}
            <p className="truncate text-[0.9375rem] text-white">{companyName}</p>
          </div>
        )}
        <p className="text-[0.9375rem] text-white/65">{c.totalLabel}</p>
        <p className="mt-3 text-[3.25rem] leading-[0.95] tracking-[-0.04em] sm:text-[4rem] xl:text-[4.75rem]">
          <AnimatedNumber value={result.total} format={fmtMoney} />
        </p>
        <p className="text-l-body mt-4 text-white/75">
          {c.perShipment(money.format(result.perShipment), load)}
        </p>
        <p className="sr-only" aria-live="polite">
          {summary}
        </p>
        <p className="mt-6 border-t border-white/10 pt-6 text-[0.9375rem] leading-relaxed text-white/70">{c.pricing}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={talk} className={buttonClass("signal")}>
            <span>{stripArrow(c.talk)}</span>
            <Arrow />
          </button>
          <EmailBreakdown
            companyName={companyName ?? ""}
            payload={() => ({
              locale: lang,
              commodity,
              commodityLabel,
              mode,
              inputs,
              levers: result.levers,
              total: result.total,
              perShipment: result.perShipment,
              context: context ?? {},
            })}
            idp={idp}
          />
        </div>
        <p className="mt-6 text-xs leading-relaxed text-white/50">{c.illustrative}</p>
      </div>
    </div>
  );

  // ── Where it comes from ──────────────────────────────────────────────────
  // One dollar scale for every bar, so they move with the volume (see savings/scale.ts).
  const top = useSteadyScaleTop(Math.max(...LEVERS.map((id) => result.levers[id])));
  const leverList = (
    <Stagger className="flex flex-col gap-3" stagger={0.06}>
      <StaggerItem as="div" className="flex items-center gap-3 px-1 pt-2">
        <p className="text-sm tabular-nums text-gray-60" data-testid="lever-scale">
          {lang === "es" ? `Todas las barras usan la misma escala: de ${money.format(0)} a ${money.format(top)}.` : `Every bar uses the same scale: ${money.format(0)} to ${money.format(top)}.`}
        </p>
      </StaggerItem>
      {LEVERS.map((id) => {
        const Icon = ICONS[id];
        const value = result.levers[id];
        const share = result.total > 0 ? value / result.total : 0;
        const pct = `${Math.round(share * 100)}%`;
        const isOpen = Boolean(open[id]);
        const panelId = `${idp}-${id}-assumptions`;
        return (
          <StaggerItem key={id} as="article" className={cn("surface-panel bg-white p-5 md:p-7", tone === "white" && "border border-gray-20")}>
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[0.875rem] bg-sage-10" aria-hidden="true">
                <Icon className="h-5 w-5 text-ink" strokeWidth={1.5} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="type-h5 font-normal text-ink">{c.levers[id].title(mode)}</h3>
                  <AnimatedNumber value={value} format={fmtMoney} className="whitespace-nowrap text-[1.5rem] leading-none tracking-[-0.02em] text-ink" />
                </div>
                <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-gray-10" aria-hidden="true">
                  <div
                    className="h-full rounded-full bg-ink transition-[width] duration-700 ease-brand"
                    style={{ width: `${barWidth(value, top)}%` }}
                  />
                </div>
                <p className="sr-only">{c.shareOfTotal(pct)}</p>
                <p className="mt-4 text-[0.9375rem] leading-relaxed text-gray-60">{c.levers[id].how(mode)}</p>
              </div>
            </div>

            <div className="mt-5 border-t border-gray-20 pt-4 md:ml-[3.75rem]">
              {!isOpen && (
                <dl className="flex flex-col gap-1.5">
                  {LEVER_FIELDS[id].map(({ key, kind }) => (
                    <div key={key} className="flex items-baseline justify-between gap-4 text-sm">
                      <dt className="text-gray-60">{c.fields[key as keyof typeof c.fields]}</dt>
                      <dd className="shrink-0 tabular-nums text-ink">{fieldFormat(kind)(displayValue(key, kind))}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {isOpen && (
                <div id={panelId} className="grid grid-cols-1 gap-x-6 gap-y-5 pt-1 xl:grid-cols-2">
                  {LEVER_FIELDS[id].map(({ key, kind }) => (
                    <SliderField
                      key={key}
                      id={`${idp}-${key}`}
                      label={c.fields[key as keyof typeof c.fields]}
                      value={displayValue(key, kind)}
                      onChange={(n) => set(key)(kind === "percent" ? n / 100 : n)}
                      scale={kind === "percent" ? PERCENT_SCALE : SCALES[key]!}
                      format={fieldFormat(kind)}
                      prefix={kind === "money" ? "$" : undefined}
                      suffix={kind === "percent" ? "%" : kind === "hours" ? "h" : undefined}
                      max={kind === "percent" ? 100 : 1_000_000}
                      step={kind === "percent" ? 0.1 : kind === "hours" ? 0.25 : 10}
                    />
                  ))}
                </div>
              )}
              <button
                type="button"
                onClick={() => setOpen((o) => ({ ...o, [id]: !o[id] }))}
                aria-expanded={isOpen}
                aria-controls={panelId}
                className="group mt-3 inline-flex min-h-[2.75rem] cursor-pointer items-center gap-2.5 text-sm text-ink"
              >
                <span
                  className={cn(
                    "icon-btn h-7 w-7 border transition-colors duration-300",
                    isOpen ? "border-ink bg-ink text-white" : "border-gray-30 group-hover:border-ink",
                  )}
                >
                  <PlusMinus open={isOpen} className="h-3 w-3" />
                </span>
                <span className="link-draw">{isOpen ? c.hide : c.adjust}</span>
              </button>
            </div>
          </StaggerItem>
        );
      })}
      <div>
        <button
          type="button"
          onClick={reset}
          className="group mt-2 inline-flex min-h-[2.75rem] cursor-pointer items-center gap-2 text-sm text-gray-60 transition-colors hover:text-ink"
        >
          <RotateCcw className="h-3.5 w-3.5 transition-transform duration-500 ease-brand group-hover:-rotate-[120deg]" aria-hidden="true" />
          <span className="link-draw">{c.reset}</span>
        </button>
      </div>
    </Stagger>
  );

  const grid = (
    <div className="grid grid-cols-1 items-start gap-3 lg:grid-cols-12 lg:gap-6">
      <div
        className={cn(
          "lg:col-span-5 lg:self-start",
          isSection ? "lg:sticky lg:top-[calc(var(--header-h)+1.5rem)]" : "lg:sticky lg:top-0",
        )}
      >
        <Reveal y={20}>{total}</Reveal>
      </div>
      <div className="flex min-w-0 flex-col gap-3 lg:col-span-7">
        <Reveal y={20} delay={0.08}>
          {basics}
        </Reveal>
        {leverList}
      </div>
    </div>
  );

  if (!isSection) {
    return (
      <div>
        <div className="mb-8 max-w-[52rem] pr-12 md:mb-10">
          <h2 id={headingId} className="type-h2">
            {c.headline(fixed?.shipmentsNoun ?? null)}
          </h2>
          <p className="text-l-body mt-4 max-w-[44rem] text-gray-60">{c.intro}</p>
        </div>
        {grid}
      </div>
    );
  }
  return (
    <section
      id="savings"
      data-track="savings"
      className={cn(
        "w-full scroll-mt-[var(--header-h)]",
        tone === "sage" ? "bg-sage-10" : "bg-white",
        showHead ? "section" : "pb-24 md:pb-32",
      )}
    >
      <div className="container-x">
        {showHead && (
          <SectionHeader
            align="split"
            title={c.headline(fixed?.shipmentsNoun ?? null)}
            intro={c.intro}
            className="mb-12 md:mb-16"
          />
        )}
        {grid}
      </div>
    </section>
  );
}

type SendState = "idle" | "open" | "sending" | "sent" | "error";

function EmailBreakdown({
  companyName,
  payload,
  idp,
}: {
  companyName: string;
  payload: () => Record<string, unknown>;
  idp: string;
}) {
  const { lang } = useLang() as { lang: Lang };
  const c = SAVINGS_COPY[lang];
  const [state, setState] = React.useState<SendState>("idle");
  const [email, setEmail] = React.useState("");
  const [company, setCompany] = React.useState(companyName);
  const emailRef = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => setCompany((v) => v || companyName), [companyName]);
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) && company.trim().length > 0;

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    setState("sending");
    try {
      const res = await fetch("/api/savings-report", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...payload(), email: email.trim(), companyName: company.trim() }),
      });
      setState(res.ok ? "sent" : "error");
    } catch {
      setState("error");
    }
  };

  if (state === "idle") {
    return (
      <button
        type="button"
        onClick={() => {
          setState("open");
          requestAnimationFrame(() => emailRef.current?.focus());
        }}
        className={buttonClass("ghost")}
      >
        <Mail className="h-[1.05em] w-[1.05em] text-white/70" aria-hidden="true" strokeWidth={1.75} />
        <span>{c.emailMe}</span>
      </button>
    );
  }
  if (state === "sent") {
    return (
      <p className="flex basis-full items-center gap-2.5 rounded-[1rem] bg-signal-soft px-4 py-3 text-[0.9375rem] text-ink" role="status">
        <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-signal-deep" />
        {c.sent(email.trim())}
      </p>
    );
  }
  return (
    <form onSubmit={send} className="mt-2 flex basis-full flex-col gap-3" noValidate>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs text-white/65" htmlFor={`${idp}-email`}>
            {c.emailLabel}
          </label>
          <input
            ref={emailRef}
            id={`${idp}-email`}
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="field-input"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs text-white/65" htmlFor={`${idp}-company`}>
            {c.companyLabel}
          </label>
          <input
            id={`${idp}-company`}
            type="text"
            autoComplete="organization"
            required
            maxLength={120}
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className="field-input"
          />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <button type="submit" disabled={!valid || state === "sending"} className={buttonClass("light-lg")}>
          <span>{state === "sending" ? c.sending : c.send}</span>
          <Arrow />
        </button>
        <span className="text-xs leading-relaxed text-white/55">{c.emailNote}</span>
      </div>
      {state === "error" && (
        <p role="alert" className="text-sm text-error">
          {c.sendError}
        </p>
      )}
    </form>
  );
}
