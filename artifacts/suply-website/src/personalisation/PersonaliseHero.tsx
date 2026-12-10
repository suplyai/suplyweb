import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Loader2, AlertCircle, ExternalLink, RotateCcw } from "lucide-react";
import { useLang } from "../i18n/LangContext";
import { COMMODITIES, COMMON_COMMODITIES, MODE_LABEL } from "./commodities";
import { PERSONALISE_COPY } from "./copy";
import { CompanyMark } from "./CompanyMark";
import { COUNTRIES, countryName, placeName, placeByKey } from "./geo";
import { commodityLabel, summaryParts } from "./labels";
import { looksLikeWebsite, usePersonalisation, type Step } from "./PersonalisationContext";
import type { FactRow, PersonalView } from "./resolve";
import type { CommodityId, Mode } from "./types";

type Lang = "en" | "es";

const STEP_ORDER: Step["key"][] = ["reading_site", "reading_pages", "identifying", "applied", "trade"];

function stepLabel(step: Step, lang: Lang, domain: string): string {
  const c = PERSONALISE_COPY[lang].progress;
  switch (step.key) {
    case "reading_site":
      return step.note === "unreachable" ? c.site_unreachable(domain) : c.reading_site(domain);
    case "reading_pages":
      return c.reading_pages;
    case "identifying":
      return c.identifying;
    case "applied":
      return step.note === "cached" ? c.cached : c.applied;
    case "trade":
      if (step.note === "none") return c.trade_none;
      if (step.note === "unavailable") return c.trade_unavailable;
      return step.state === "done" ? c.trade_done : c.trade_research;
  }
}

function StepIcon({ state }: { state: Step["state"] }) {
  if (state === "active") return <Loader2 className="w-3.5 h-3.5 animate-spin text-suply-mint shrink-0" aria-hidden="true" />;
  if (state === "warn") return <AlertCircle className="w-3.5 h-3.5 text-suply-white/50 shrink-0" aria-hidden="true" />;
  return <Check className="w-3.5 h-3.5 text-suply-mint shrink-0" aria-hidden="true" />;
}

function Progress({ steps, domain, startedAt, running }: { steps: Step[]; domain: string; startedAt: number | null; running: boolean }) {
  const { lang } = useLang();
  const [now, setNow] = React.useState(() => Date.now());
  React.useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(id);
  }, [running]);
  const ordered = [...steps].sort((a, b) => STEP_ORDER.indexOf(a.key) - STEP_ORDER.indexOf(b.key));
  const elapsed = startedAt ? Math.max(0, Math.round((now - startedAt) / 1000)) : 0;
  return (
    <ul className="flex flex-col gap-1.5 text-[13px] leading-[1.4]" aria-live="polite">
      {ordered.map((s) => (
        <li key={s.key} className={`flex items-center gap-2 ${s.state === "active" ? "text-suply-white" : "text-suply-white/65"}`}>
          <StepIcon state={s.state} />
          <span>{stepLabel(s, lang, domain)}</span>
          {s.state === "active" && running && s.key !== "trade" && (
            <span className="ml-auto tabular-nums text-suply-white/45">{elapsed}s</span>
          )}
        </li>
      ))}
    </ul>
  );
}

function Chip({ active, onClick, children, title }: { active: boolean; onClick: () => void; children: React.ReactNode; title?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      title={title}
      className={`rounded-full px-3 py-1 text-[12px] font-semibold transition-colors cursor-pointer ${
        active ? "bg-suply-mint text-suply-black" : "bg-suply-white/10 text-suply-white hover:bg-suply-white/20"
      }`}
    >
      {children}
    </button>
  );
}

function commodityChipLabel(id: CommodityId, view: PersonalView | null, lang: Lang): string {
  if (id === "other" && view) {
    if (view.commodity === "other") return commodityLabel(view, lang);
    const detail = view.commodityDetails.other;
    return detail ? detail.charAt(0).toUpperCase() + detail.slice(1) : COMMODITIES.other.label[lang];
  }
  return COMMODITIES[id].label[lang];
}

function OtherCommoditySelect({ exclude, onPick, label }: { exclude: CommodityId[]; onPick: (c: CommodityId) => void; label: string }) {
  const { lang } = useLang();
  const options = [...COMMON_COMMODITIES, "other" as CommodityId].filter((c) => !exclude.includes(c));
  return (
    <label className="relative inline-flex">
      <span className="sr-only">{label}</span>
      <select
        value=""
        onChange={(e) => e.target.value && onPick(e.target.value as CommodityId)}
        className="appearance-none rounded-full bg-suply-white/10 hover:bg-suply-white/20 text-suply-white text-[12px] font-semibold pl-3 pr-7 py-1 cursor-pointer focus:outline-none focus:ring-2 focus:ring-suply-mint"
      >
        <option value="" className="text-suply-black">{label}</option>
        {options.map((c) => (
          <option key={c} value={c} className="text-suply-black">
            {COMMODITIES[c].label[lang]}
          </option>
        ))}
      </select>
      <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[9px] text-suply-white/70">▼</span>
    </label>
  );
}

function factValue(f: FactRow, view: PersonalView, lang: Lang): string {
  const c = PERSONALISE_COPY[lang];
  switch (f.id) {
    case "commodity":
      return commodityLabel(view, lang);
    case "origin":
      return countryName(f.value, lang);
    case "mode":
      return MODE_LABEL[f.value as Mode][lang];
    case "lane":
    case "destination": {
      const [a, b] = f.value.split(">");
      const pa = placeByKey(a);
      const pb = placeByKey(b);
      if (!pa || !pb || !view.lane) return f.value;
      const dest = view.lane.destinationNamed ? placeName(pb, lang) : countryName(pb.country, lang);
      return f.id === "lane" ? `${placeName(pa, lang)} → ${dest}` : dest;
    }
    case "loggers":
      return c.loggersYes;
    case "volume":
      return Number(f.value).toLocaleString(lang);
    case "range":
      return `${f.value} °C`;
    default:
      return f.value;
  }
}

function SourcesPanel({ view }: { view: PersonalView }) {
  const { lang } = useLang();
  const c = PERSONALISE_COPY[lang];
  return (
    <div className="mt-3 rounded-[12px] bg-suply-black/40 border border-suply-white/10 p-3 max-h-[260px] overflow-y-auto">
      <dl className="flex flex-col divide-y divide-suply-white/10">
        {view.facts.map((f) => (
          <div key={f.id} className="py-2 first:pt-0 last:pb-0">
            <div className="flex items-baseline gap-2 text-[12px]">
              <dt className="text-suply-white/55 shrink-0">{c.fields[f.id]}</dt>
              <dd className="text-suply-white font-semibold truncate">{factValue(f, view, lang)}</dd>
              <span
                className={`ml-auto shrink-0 rounded-full px-2 py-[1px] text-[10px] font-semibold uppercase tracking-wide ${
                  f.basis === "confirmed" ? "bg-suply-mint text-suply-black" : "bg-suply-white/12 text-suply-white/75"
                }`}
              >
                {c.basis[f.basis]}
              </span>
            </div>
            {f.sources.length > 0 && (
              <ul className="mt-1 flex flex-col gap-0.5">
                {f.sources.slice(0, 2).map((s) => (
                  <li key={s.url} className="text-[11px] leading-[1.45] text-suply-white/55">
                    <a href={s.url} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1 underline decoration-suply-white/25 hover:text-suply-white">
                      {c.sourceKind[s.kind]} · {hostOf(s.url)}
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                    {s.quote && s.kind === "website" && <span className="block italic truncate">“{s.quote}”</span>}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </dl>
      <p className="mt-2 text-[11px] text-suply-white/45 leading-[1.5]">{c.summary.note}</p>
    </div>
  );
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function ManualChooser({ message }: { message: string | null }) {
  const { lang } = useLang();
  const c = PERSONALISE_COPY[lang];
  const { applyManual, openManual, state } = usePersonalisation();
  const [commodity, setCommodity] = React.useState<CommodityId | null>(state.overrides.commodity ?? null);
  const [origin, setOrigin] = React.useState<string>(state.overrides.originCountry ?? "");
  const [mode, setMode] = React.useState<Mode | null>(state.overrides.mode ?? null);
  const countries = React.useMemo(
    () => Object.keys(COUNTRIES).sort((a, b) => countryName(a, lang).localeCompare(countryName(b, lang), lang)),
    [lang],
  );
  const effectiveMode: Mode = mode ?? (commodity ? COMMODITIES[commodity].defaultMode : "ocean");
  return (
    <div className="flex flex-col gap-3">
      {message && <p className="text-[13px] text-suply-white/80 leading-[1.5]">{message}</p>}
      <div>
        <p className="text-[12px] text-suply-white/55 mb-1.5">{c.manual.title}</p>
        <div className="flex flex-wrap gap-1.5">
          {COMMON_COMMODITIES.slice(0, 10).map((id) => (
            <Chip key={id} active={commodity === id} onClick={() => setCommodity(id)}>
              {COMMODITIES[id].label[lang]}
            </Chip>
          ))}
          <OtherCommoditySelect exclude={COMMON_COMMODITIES.slice(0, 10)} onPick={setCommodity} label={c.summary.other} />
        </div>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-[12px] text-suply-white/55">
          {c.manual.from}
          <select
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
            className="rounded-[8px] bg-suply-white text-suply-black text-[13px] px-2.5 py-1.5 min-w-[170px] focus:outline-none focus:ring-2 focus:ring-suply-mint"
          >
            <option value="">{c.manual.anyCountry}</option>
            {countries.map((k) => (
              <option key={k} value={k}>
                {countryName(k, lang)}
              </option>
            ))}
          </select>
        </label>
        <div className="flex flex-col gap-1 text-[12px] text-suply-white/55">
          {c.manual.how}
          <div className="flex gap-1.5">
            {(["ocean", "air", "road"] as Mode[]).map((m) => (
              <Chip key={m} active={effectiveMode === m} onClick={() => setMode(m)}>
                {MODE_LABEL[m][lang]}
              </Chip>
            ))}
          </div>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          disabled={!commodity}
          onClick={() => commodity && applyManual({ commodity, originCountry: origin || undefined, mode: effectiveMode })}
          className="rounded-[8px] bg-suply-mint text-suply-black text-[14px] font-semibold px-4 py-2 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
        >
          {c.manual.apply}
        </button>
        <button type="button" onClick={() => openManual(false)} className="text-[13px] text-suply-white/55 hover:text-suply-white cursor-pointer">
          {c.manual.cancel}
        </button>
      </div>
    </div>
  );
}

function Summary({ view }: { view: PersonalView }) {
  const { lang } = useLang();
  const c = PERSONALISE_COPY[lang];
  const { state, setCommodity, setMode, reset, needsChoice } = usePersonalisation();
  const [showSources, setShowSources] = React.useState(false);
  // Until the visitor picks a commodity, don't present the fallback as known.
  const parts = needsChoice && view.company ? [view.company.name] : summaryParts(view, lang);
  const companyCommodities = view.companyCommodities.length ? view.companyCommodities : [view.commodity];
  const chips = (companyCommodities.includes(view.commodity) ? companyCommodities : [view.commodity, ...companyCommodities]).filter(
    (id, i, all) => all.findIndex((x) => commodityChipLabel(x, view, lang).toLowerCase() === commodityChipLabel(id, view, lang).toLowerCase()) === i,
  );
  const modes: Mode[] = ["ocean", "air"];
  if (view.mode === "road" || view.companyModes.includes("road")) modes.push("road");

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        {view.company && <CompanyMark favicon={view.company.favicon} initial={view.company.initial} size={30} />}
        <p className="text-[14px] sm:text-[15px] font-semibold text-suply-white truncate min-w-0" title={parts.join(" · ")}>
          {parts.map((p, i) => (
            <React.Fragment key={i}>
              {i > 0 && <span className="text-suply-white/45 font-normal"> · </span>}
              {p}
            </React.Fragment>
          ))}
        </p>
        <div className="ml-auto flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setShowSources((v) => !v)}
            aria-expanded={showSources}
            className="text-[12px] text-suply-white/65 hover:text-suply-white underline decoration-suply-white/25 px-1.5 cursor-pointer"
          >
            {showSources ? c.summary.hideSources : c.summary.sources}
          </button>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1 text-[12px] text-suply-white/65 hover:text-suply-white px-1.5 cursor-pointer"
            title={c.summary.reset}
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            <span className="hidden sm:inline">{c.summary.reset}</span>
          </button>
        </div>
      </div>

      {needsChoice && view.company && <p className="text-[13px] text-suply-white/80">{c.failure.inconclusive(view.company.name)}</p>}

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={c.summary.ships}>
          {(needsChoice ? COMMON_COMMODITIES.slice(0, 8) : chips).map((id) => (
            <Chip key={id} active={!needsChoice && view.commodity === id} onClick={() => setCommodity(id)}>
              {commodityChipLabel(id, view, lang)}
            </Chip>
          ))}
          <OtherCommoditySelect exclude={needsChoice ? COMMON_COMMODITIES.slice(0, 8) : chips} onPick={setCommodity} label={c.summary.other} />
        </div>
        <div className="flex items-center gap-1.5" role="group" aria-label={c.summary.mode}>
          {modes.map((m) => (
            <Chip key={m} active={view.mode === m} onClick={() => setMode(m)}>
              {MODE_LABEL[m][lang]}
            </Chip>
          ))}
        </div>
      </div>

      {state.refining && (
        <p className="flex items-center gap-2 text-[12px] text-suply-white/60" aria-live="polite">
          <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
          {c.summary.refining}
        </p>
      )}

      <AnimatePresence initial={false}>
        {showSources && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <SourcesPanel view={view} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** The hero card: entry form, live progress, then the compact profile summary. */
export function PersonaliseEntry() {
  const { lang } = useLang();
  const c = PERSONALISE_COPY[lang];
  const { state, view, active, start, openManual } = usePersonalisation();
  const [value, setValue] = React.useState("");
  const [invalid, setInvalid] = React.useState(false);
  const running = state.status === "running";

  React.useEffect(() => {
    if (state.input) setValue(state.input);
  }, [state.input]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!looksLikeWebsite(value)) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    start(value.trim());
  };

  const failureMessage = state.failure ? c.failure[state.failure.code] : null;
  const showForm = !active || running;
  // When the service itself is unavailable, the steps say nothing useful.
  const serviceDown = state.failure?.code === "not_configured" || state.failure?.code === "network";
  const showProgress = state.steps.length > 0 && (running || !active) && !serviceDown;

  return (
    <div className="w-full max-w-[560px] rounded-[16px] bg-suply-black/45 backdrop-blur-md border border-suply-white/15 p-4 sm:p-5 text-suply-white">
      {showForm && (
        <form onSubmit={submit} noValidate>
          <p className="font-sans font-semibold text-[16px] sm:text-[17px] leading-[1.35] mb-1">{c.entry.title}</p>
          <p className="text-[13px] sm:text-[14px] text-suply-white/70 leading-[1.5] mb-3">{c.entry.sub}</p>
          <div className="flex flex-col sm:flex-row gap-2">
            <label className="flex-1 min-w-0">
              <span className="sr-only">{c.entry.placeholder}</span>
              <input
                type="text"
                inputMode="url"
                autoComplete="url"
                autoCapitalize="none"
                spellCheck={false}
                value={value}
                onChange={(e) => {
                  setValue(e.target.value);
                  if (invalid) setInvalid(false);
                }}
                placeholder={c.entry.placeholder}
                aria-invalid={invalid}
                aria-describedby={invalid ? "personalise-invalid" : undefined}
                className="w-full rounded-[8px] bg-suply-white text-suply-black text-[15px] px-3.5 py-[11px] placeholder:text-suply-black/40 focus:outline-none focus:ring-2 focus:ring-suply-mint"
              />
            </label>
            <button
              type="submit"
              disabled={running}
              className="inline-flex items-center justify-center gap-2 rounded-[8px] bg-suply-mint text-suply-black text-[15px] font-semibold px-5 py-[11px] whitespace-nowrap transition-transform hover:scale-[0.98] disabled:opacity-70 cursor-pointer"
            >
              {running && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              {running ? c.entry.working : c.entry.button}
            </button>
          </div>
          {invalid && (
            <p id="personalise-invalid" className="mt-2 text-[12px] text-suply-peach">
              {c.entry.invalid}
            </p>
          )}
          {!running && !state.manualOpen && failureMessage && (
            <p className="mt-2 text-[13px] text-suply-white/80">{failureMessage}</p>
          )}
          {!running && !state.manualOpen && (
            <button type="button" onClick={() => openManual(true)} className="mt-2 text-[12px] text-suply-white/60 hover:text-suply-white underline decoration-suply-white/25 cursor-pointer">
              {c.entry.chooseInstead}
            </button>
          )}
        </form>
      )}

      {showProgress && (
        <div className={showForm ? "mt-4" : "mb-4"}>
          <Progress steps={state.steps} domain={state.domain ?? ""} startedAt={state.startedAt} running={running} />
        </div>
      )}

      {active && view && !running && <Summary view={view} />}
      {active && view && running && (
        <div className="mt-4 pt-4 border-t border-suply-white/10">
          <Summary view={view} />
        </div>
      )}

      {!active && state.manualOpen && (
        <div className="mt-4 pt-4 border-t border-suply-white/10">
          <ManualChooser message={failureMessage} />
        </div>
      )}
    </div>
  );
}
