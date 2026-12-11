import React from "react";
import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowRight, ChevronDown, Loader2 } from "lucide-react";
import { useLang } from "../i18n/LangContext";
import { COMMODITIES, COMMON_COMMODITIES, MODE_LABEL } from "./commodities";
import { PERSONALISE_COPY } from "./copy";
import { COUNTRY_HINTS, DEFAULT_TOP, useVisitorLocation } from "./countryHint";
import { WEBSITE_FIELD_EVENT } from "./focusEntry";
import { COUNTRIES, PLACES, countryName, placeName } from "./geo";
import { commodityLabel, otherGoodsName, summaryParts } from "./labels";
import { looksLikeWebsite, usePersonalisation, type Step } from "./PersonalisationContext";
import type { PersonalView } from "./resolve";
import type { CommodityId, Mode } from "./types";

type Lang = "en" | "es";

/** The one line shown while we work: whatever step is running now. */
function statusLine(steps: Step[], lang: Lang, domain: string): string | null {
  const c = PERSONALISE_COPY[lang].progress;
  const now = steps.filter((s) => s.state === "active" && s.key !== "trade").pop();
  if (!now) return null;
  switch (now.key) {
    case "reading_site":
      return `${c.reading_site(domain)}…`;
    case "reading_pages":
      return `${c.reading_pages}…`;
    case "identifying":
      return `${c.identifying}…`;
    default:
      return null;
  }
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full border px-4 py-2 text-[14px] font-medium leading-none transition-[background-color,border-color,color,transform] duration-300 active:scale-[0.97] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 ${
        active
          ? "bg-white border-white text-ink"
          : "bg-white/[0.07] border-white/25 text-white backdrop-blur-sm hover:bg-white/[0.14] hover:border-white/60"
      }`}
    >
      {children}
    </button>
  );
}

function commodityChipLabel(id: CommodityId, view: PersonalView | null, lang: Lang): string {
  if (id === "other" && view) {
    if (view.commodity === "other") return commodityLabel(view, lang);
    const goods = otherGoodsName(view, lang);
    return goods ? goods.charAt(0).toUpperCase() + goods.slice(1) : COMMODITIES.other.label[lang];
  }
  return COMMODITIES[id].label[lang];
}

const linkClass = "text-white/70 hover:text-white underline decoration-white/30 hover:decoration-white underline-offset-4 transition-colors cursor-pointer";

const selectClass =
  "appearance-none rounded-full border border-white/25 bg-white/[0.07] backdrop-blur-sm hover:bg-white/[0.14] hover:border-white/60 text-white text-[14px] font-medium leading-none pl-4 pr-9 py-2 cursor-pointer transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70";

function OtherCommoditySelect({ exclude, onPick, label }: { exclude: CommodityId[]; onPick: (c: CommodityId) => void; label: string }) {
  const { lang } = useLang();
  const options = [...COMMON_COMMODITIES, "other" as CommodityId].filter((c) => !exclude.includes(c));
  return (
    <label className="relative inline-flex">
      <span className="sr-only">{label}</span>
      <select
        value=""
        onChange={(e) => e.target.value && onPick(e.target.value as CommodityId)}
        className={selectClass}
      >
        <option value="" className="text-ink">{label}</option>
        {options.map((c) => (
          <option key={c} value={c} className="text-ink">
            {COMMODITIES[c].label[lang]}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/70" aria-hidden="true" />
    </label>
  );
}

/**
 * One end of a lane for a visitor without a website: where it leaves from or
 * where it arrives. That end's country first, then everywhere else.
 */
function EndSelect({ view, end }: { view: PersonalView; end: "from" | "to" }) {
  const { lang } = useLang();
  const c = PERSONALISE_COPY[lang];
  const { setFrom, setTo } = usePersonalisation();
  const kind = view.mode === "air" ? "airport" : "port";
  const current = (end === "from" ? view.lane?.origin : view.lane?.destination) ?? null;
  const home = end === "from" ? view.originCountry ?? current?.country ?? null : current?.country ?? null;
  // A lane can't start and end in the same country.
  const away = end === "to" ? view.lane?.origin.country ?? null : null;
  const byName = (a: (typeof PLACES)[number], b: (typeof PLACES)[number]) => placeName(a, lang).localeCompare(placeName(b, lang), lang);
  const usable = PLACES.filter((p) => p.kind === kind && p.country !== away);
  const mine = usable.filter((p) => p.country === home).sort(byName);
  const others = usable
    .filter((p) => p.country !== home)
    .sort((a, b) => countryName(a.country, lang).localeCompare(countryName(b.country, lang), lang) || byName(a, b));
  const pick = end === "from" ? setFrom : setTo;
  return (
    <label className="relative inline-flex items-center gap-2">
      <span className="w-[84px] shrink-0 whitespace-nowrap text-[14px] text-white/70">{end === "from" ? c.summary.from : c.summary.to}</span>
      <span className="relative inline-flex">
        <select
          value={current?.key ?? ""}
          onChange={(e) => e.target.value && pick(e.target.value)}
          className={`${selectClass} w-[230px] truncate sm:w-[260px]`}
        >
          {!current && <option value="" className="text-ink">…</option>}
          {mine.length > 0 && (
            <optgroup label={countryName(home!, lang)} className="text-ink">
              {mine.map((p) => (
                <option key={p.key} value={p.key} className="text-ink">
                  {placeName(p, lang)}
                </option>
              ))}
            </optgroup>
          )}
          <optgroup label={c.summary.otherCountries} className="text-ink">
            {others.map((p) => (
              <option key={p.key} value={p.key} className="text-ink">
                {`${placeName(p, lang)}, ${countryName(p.country, lang)}`}
              </option>
            ))}
          </optgroup>
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/70" aria-hidden="true" />
      </span>
    </label>
  );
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
      {message && <p className="text-[15px] leading-[1.55] text-white/80">{message}</p>}
      <div className="flex flex-wrap gap-2" role="group" aria-label={c.manual.title}>
        {COMMON_COMMODITIES.slice(0, 8).map((id) => (
          <Chip key={id} active={commodity === id} onClick={() => setCommodity(id)}>
            {COMMODITIES[id].label[lang]}
          </Chip>
        ))}
        <OtherCommoditySelect exclude={COMMON_COMMODITIES.slice(0, 8)} onPick={setCommodity} label={c.summary.other} />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {(["ocean", "air", "road"] as Mode[]).map((m) => (
          <Chip key={m} active={effectiveMode === m} onClick={() => setMode(m)}>
            {MODE_LABEL[m][lang]}
          </Chip>
        ))}
        <label className="relative inline-flex">
          <span className="sr-only">{c.manual.from}</span>
          <select
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
            className={selectClass}
          >
            <option value="" className="text-ink">{c.manual.anyCountry}</option>
            {countries.map((k) => (
              <option key={k} value={k} className="text-ink">
                {countryName(k, lang)}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/70" aria-hidden="true" />
        </label>
      </div>
      <div className="flex items-center gap-4">
        <button
          type="button"
          disabled={!commodity}
          onClick={() => commodity && applyManual({ commodity, originCountry: origin || undefined, mode: effectiveMode })}
          className="btn btn-light disabled:cursor-not-allowed disabled:opacity-40"
        >
          {c.manual.apply}
        </button>
        <button type="button" onClick={() => openManual(false)} className={`text-[14px] ${linkClass}`}>
          {c.manual.cancel}
        </button>
      </div>
    </div>
  );
}

/** Once tailored: one quiet line, with the choices tucked behind "Change". */
function Summary({ view, onAddWebsite }: { view: PersonalView; onAddWebsite?: () => void }) {
  const { lang } = useLang();
  const c = PERSONALISE_COPY[lang];
  const { setCommodity, setMode, reset, needsChoice, returning, state, chooseCargo } = usePersonalisation();
  // Without a website, a new product can move the lane: it may be grown where they are, or not.
  const pickCommodity = view.company ? setCommodity : chooseCargo;
  const [open, setOpen] = React.useState(false);
  const editing = open || needsChoice;
  // Goods we did find that don't need care in transit (furniture, machinery), named back to the visitor.
  const plainFact = state.profile?.commodities.find((x) => x.sensitive === false && (x.names || x.detail));
  const plainGoods = plainFact ? (plainFact.names?.[lang] ?? plainFact.detail?.toLowerCase() ?? null) : null;
  const [name, ...details] = needsChoice && view.company ? [view.company.name] : view.company ? summaryParts(view, lang) : [];
  const companyCommodities = view.companyCommodities.length ? view.companyCommodities : [view.commodity];
  const chips = (companyCommodities.includes(view.commodity) ? companyCommodities : [view.commodity, ...companyCommodities]).filter(
    (id, i, all) => all.findIndex((x) => commodityChipLabel(x, view, lang).toLowerCase() === commodityChipLabel(id, view, lang).toLowerCase()) === i,
  );
  // A company's own products; otherwise the common ones, with the visitor's current choice kept in.
  const common = COMMON_COMMODITIES.slice(0, 8);
  const offered = needsChoice
    ? common
    : view.company
      ? chips
      : common.includes(view.commodity)
        ? common
        : [view.commodity, ...common];
  const modes: Mode[] = ["ocean", "air"];
  if (view.mode === "road" || view.companyModes.includes("road")) modes.push("road");

  return (
    <div className="flex flex-col gap-3">
      <p className="text-[16px] leading-[1.55] text-white/75">
        {view.company && needsChoice ? (
          // Nothing is tailored yet, so no "Tailored for".
          <span className="font-semibold text-white">{name}</span>
        ) : view.company ? (
          <>
            {c.summary.tailoredFor} <span className="font-semibold text-white">{name}</span>
            {details.length > 0 && <span> · {details.join(" · ")}</span>}
          </>
        ) : (
          // Without a website: "Avocados by [Ocean | Air] · Callao → London Gateway", the mode one click away.
          <>
            <span className="font-semibold text-white">{commodityLabel(view, lang)}</span> {c.summary.by}{" "}
            <span role="group" aria-label={c.summary.mode} className="mx-0.5 inline-flex translate-y-[-1px] rounded-full border border-white/25 bg-white/[0.07] p-0.5 align-middle backdrop-blur-sm">
              {(["ocean", "air"] as Mode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={view.mode === m}
                  onClick={() => view.mode !== m && setMode(m)}
                  className={`rounded-full px-3 py-1 text-[14px] font-medium leading-none transition-colors duration-300 cursor-pointer ${
                    view.mode === m ? "bg-white text-ink" : "text-white/80 hover:text-white"
                  }`}
                >
                  {c.summary.byMode[m]}
                </button>
              ))}
            </span>
            {view.lane && (
              <span className="font-semibold text-white">
                {" "}· {placeName(view.lane.origin, lang)} → {placeName(view.lane.destination, lang)}
              </span>
            )}
          </>
        )}
        <span className="whitespace-nowrap">
          {!needsChoice && (
            <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className={`ml-3 text-[14px] ${linkClass}`}>
              {open ? c.summary.done : c.summary.change}
            </button>
          )}
          <button type="button" onClick={reset} className={`ml-3 text-[14px] ${linkClass}`}>
            {c.summary.reset}
          </button>
        </span>
      </p>

      {!view.company && (
        <p className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[15px] leading-[1.5]">
          <button
            type="button"
            onClick={() => document.getElementById("brief-example")?.scrollIntoView({ behavior: "smooth", block: "start" })}
            className="group inline-flex items-center gap-1.5 font-medium text-white underline decoration-white/40 underline-offset-[5px] transition-colors hover:decoration-white cursor-pointer"
          >
            {c.summary.seeStake}
            <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" aria-hidden="true" />
          </button>
          {onAddWebsite && (
            <button type="button" onClick={onAddWebsite} className={linkClass}>
              {c.summary.addWebsite}
            </button>
          )}
        </p>
      )}

      {view.company && !needsChoice && (
        <p className="text-[15px] leading-[1.5]" aria-live="polite">
          {state.refining ? (
            <span className="inline-flex items-center gap-2 text-white/70">
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              {c.summary.checking}
            </span>
          ) : (
            <button
              type="button"
              onClick={() => document.getElementById("brief")?.scrollIntoView({ behavior: "smooth", block: "start" })}
              className="group inline-flex items-center gap-1.5 font-medium text-white underline decoration-white/40 underline-offset-[5px] transition-colors hover:decoration-white cursor-pointer"
            >
              {c.summary.seeFound(view.company.name)}
              <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" aria-hidden="true" />
            </button>
          )}
        </p>
      )}

      <AnimatePresence initial={false}>
        {editing && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="flex flex-col gap-2.5 pt-1">
              {needsChoice && view.company && (
                <p className="text-[15px] leading-[1.55] text-white/80">
                  {plainGoods ? c.failure.plainCargo(view.company.name, plainGoods) : c.failure.noCargo(view.company.name)}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-2" role="group" aria-label={c.summary.ships}>
                {offered.map((id) => (
                  <Chip key={id} active={!needsChoice && view.commodity === id} onClick={() => pickCommodity(id)}>
                    {commodityChipLabel(id, view, lang)}
                  </Chip>
                ))}
                <OtherCommoditySelect exclude={offered} onPick={pickCommodity} label={c.summary.other} />
              </div>
              <div className={`flex flex-wrap items-center gap-2 ${view.company ? "" : "hidden"}`} role="group" aria-label={c.summary.mode}>
                {modes.map((m) => (
                  <Chip key={m} active={view.mode === m} onClick={() => setMode(m)}>
                    {MODE_LABEL[m][lang]}
                  </Chip>
                ))}
              </div>
              {!view.company && (
                <div className="flex flex-col items-start gap-1.5">
                  <EndSelect view={view} end="from" />
                  <EndSelect view={view} end="to" />
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** The hero entry: one field, a quiet line while we work, then one line of summary. */
/**
 * An address that looks finished: a website whose ending is two letters or more, so the
 * button doesn't turn green on "exportval.c" while the visitor is still typing.
 */
function looksReady(input: string): boolean {
  if (!looksLikeWebsite(input)) return false;
  const s = input.trim();
  try {
    return /\.[a-z]{2,}$/i.test(new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(s) ? s : `https://${s}`).hostname);
  } catch {
    return false;
  }
}

export function PersonaliseEntry() {
  const { lang } = useLang();
  const c = PERSONALISE_COPY[lang];
  const { state, heroView, active, start, openManual, chooseCargo } = usePersonalisation();
  const [value, setValue] = React.useState("");
  const [invalid, setInvalid] = React.useState(false);
  // A visitor who chose what they ship can still add their website.
  const [adding, setAdding] = React.useState(false);
  const running = state.status === "running";
  // Once the address looks right, the button turns green with a small spring: you're ready to go.
  const ready = !running && looksReady(value);
  const reduced = useReducedMotion();
  const pop = useAnimationControls();
  React.useEffect(() => {
    if (ready && !reduced) pop.start({ scale: [1, 1.08, 0.98, 1], transition: { duration: 0.5, ease: "easeOut" } });
  }, [ready, reduced, pop]);
  const location = useVisitorLocation(!active);
  const top = (location?.iso ? COUNTRY_HINTS[location.iso]?.top : null) ?? DEFAULT_TOP;

  React.useEffect(() => {
    const open = () => setAdding(true);
    window.addEventListener(WEBSITE_FIELD_EVENT, open);
    return () => window.removeEventListener(WEBSITE_FIELD_EVENT, open);
  }, []);
  React.useEffect(() => {
    if (running) setAdding(false);
  }, [running]);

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
  const status = running ? statusLine(state.steps, lang, state.domain ?? "") ?? c.entry.working : null;

  const chosenOnly = active && heroView && !heroView.company;
  if (active && heroView && !running && !(chosenOnly && adding)) {
    return (
      <div className="w-full max-w-[600px] text-white">
        <Summary view={heroView} onAddWebsite={heroView.company ? undefined : () => setAdding(true)} />
      </div>
    );
  }

  return (
    <div className="w-full max-w-[660px] text-white">
      <form onSubmit={submit} noValidate>
        <div className="relative rounded-full shadow-[0_0_0_6px_rgba(255,255,255,0.1),0_30px_80px_-24px_rgba(0,0,0,0.6)] transition-shadow duration-500 focus-within:shadow-[0_0_0_7px_rgba(255,255,255,0.22),0_30px_80px_-24px_rgba(0,0,0,0.6)]">
          <label>
            <span className="sr-only">{c.entry.placeholder}</span>
            <input
              type="text"
              inputMode="url"
              data-personalise-input=""
              autoComplete="url"
              autoCapitalize="none"
              spellCheck={false}
              value={value}
              readOnly={running}
              onChange={(e) => {
                setValue(e.target.value);
                if (invalid) setInvalid(false);
              }}
              placeholder={c.entry.placeholder}
              aria-invalid={invalid}
              aria-describedby="personalise-hint"
              className="w-full rounded-full bg-white text-ink text-[17px] sm:text-[19px] pl-6 sm:pl-7 pr-16 sm:pr-[210px] py-[18px] sm:py-[22px] placeholder:text-gray-50 focus:outline-none"
            />
          </label>
          <motion.button
            type="submit"
            disabled={running}
            animate={pop}
            aria-label={running ? c.entry.working : ready ? c.entry.ready : c.entry.button}
            title={c.entry.button}
            className={`group absolute right-2 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center overflow-hidden rounded-full text-[15px] font-medium transition-[background-color,color,box-shadow] duration-300 active:scale-[0.97] disabled:opacity-80 sm:h-[54px] sm:w-auto sm:px-6 cursor-pointer ${
              ready
                ? "bg-signal text-ink shadow-[0_0_0_4px_rgb(69_237_125/0.25)] hover:brightness-105"
                : "bg-ink text-white hover:bg-gray-90"
            }`}
          >
            {/* On a phone the button is round, with the arrow alone. */}
            <span className="sm:hidden">
              {running ? <Loader2 className="h-[18px] w-[18px] animate-spin" aria-hidden="true" /> : <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />}
            </span>
            {/* Both labels share one cell, so the button keeps its width as one gives way to the other. */}
            <span className="hidden justify-items-center *:col-start-1 *:row-start-1 sm:grid" aria-hidden="true">
              <span className={`flex items-center gap-2 transition-[opacity,translate] duration-300 ${ready ? "-translate-y-3 opacity-0" : ""}`}>
                {running ? c.entry.working : c.entry.button}
                {running ? <Loader2 className="h-[18px] w-[18px] animate-spin" /> : <ArrowRight className="h-[18px] w-[18px]" />}
              </span>
              <span className={`flex items-center gap-2 transition-[opacity,translate] duration-300 ${ready ? "" : "translate-y-3 opacity-0"}`}>
                {c.entry.ready}
                <ArrowRight className="h-[18px] w-[18px] transition-transform duration-300 group-hover:translate-x-0.5" />
              </span>
            </span>
          </motion.button>
        </div>
        <p id="personalise-hint" className="mt-5 max-w-[600px] text-[15px] leading-[1.6] text-white/75 sm:text-[16px]" aria-live="polite">
          {invalid ? (
            <span className="text-white">{c.entry.invalid}</span>
          ) : running ? (
            status
          ) : !state.manualOpen && failureMessage ? (
            <span className="text-white/85">{failureMessage}</span>
          ) : (
            <>
              {c.entry.hint}{" "}
              <strong className="font-semibold text-white underline decoration-white/50 decoration-1 underline-offset-[5px]">{c.entry.hintStrong}</strong>
            </>
          )}
          {!running && !state.manualOpen && !chosenOnly && (failureMessage || invalid) && (
            <button type="button" onClick={() => openManual(true)} className={`ml-2 ${linkClass}`}>
              {c.entry.chooseInstead}
            </button>
          )}
          {chosenOnly && !running && (
            <button type="button" onClick={() => setAdding(false)} className={`ml-2 ${linkClass}`}>
              {c.entry.back}
            </button>
          )}
        </p>
      </form>

      {!active && !running && !state.manualOpen && (
        <div className="mt-6 flex flex-wrap items-center gap-2" role="group" aria-label={c.manual.title}>
          <span className="mb-1 w-full text-[15px] text-white/75">{c.entry.noWebsite}</span>
          {top.map((id) => (
            <Chip key={id} active={false} onClick={() => chooseCargo(id)}>
              {COMMODITIES[id].label[lang]}
            </Chip>
          ))}
          <OtherCommoditySelect exclude={top} onPick={chooseCargo} label={c.entry.more} />
        </div>
      )}

      {!active && state.manualOpen && (
        <div className="mt-4">
          <ManualChooser message={failureMessage} />
        </div>
      )}
    </div>
  );
}
