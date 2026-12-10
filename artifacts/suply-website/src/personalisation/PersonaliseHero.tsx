import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowRight, Loader2 } from "lucide-react";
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
      className={`rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-colors cursor-pointer ${
        active
          ? "bg-suply-white border-suply-white text-suply-black"
          : "bg-transparent border-suply-white/30 text-suply-white hover:border-suply-white/70"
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

function OtherCommoditySelect({ exclude, onPick, label }: { exclude: CommodityId[]; onPick: (c: CommodityId) => void; label: string }) {
  const { lang } = useLang();
  const options = [...COMMON_COMMODITIES, "other" as CommodityId].filter((c) => !exclude.includes(c));
  return (
    <label className="relative inline-flex">
      <span className="sr-only">{label}</span>
      <select
        value=""
        onChange={(e) => e.target.value && onPick(e.target.value as CommodityId)}
        className="appearance-none rounded-full border border-suply-white/30 hover:border-suply-white/70 bg-transparent text-suply-white text-[13px] font-medium pl-3.5 pr-8 py-1.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-suply-white"
      >
        <option value="" className="text-suply-black">{label}</option>
        {options.map((c) => (
          <option key={c} value={c} className="text-suply-black">
            {COMMODITIES[c].label[lang]}
          </option>
        ))}
      </select>
      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[9px] text-suply-white/70">▼</span>
    </label>
  );
}

const linkClass = "text-suply-white/60 hover:text-suply-white underline decoration-suply-white/25 underline-offset-2 cursor-pointer";

const selectClass =
  "appearance-none rounded-full border border-suply-white/30 hover:border-suply-white/70 bg-transparent text-suply-white text-[13px] font-medium pl-3.5 pr-8 py-1.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-suply-white";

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
      <span className="w-[84px] shrink-0 whitespace-nowrap text-[13px] text-suply-white/70">{end === "from" ? c.summary.from : c.summary.to}</span>
      <span className="relative inline-flex">
        <select
          value={current?.key ?? ""}
          onChange={(e) => e.target.value && pick(e.target.value)}
          className={`${selectClass} w-[230px] truncate sm:w-[260px]`}
        >
          {!current && <option value="" className="text-suply-black">…</option>}
          {mine.length > 0 && (
            <optgroup label={countryName(home!, lang)} className="text-suply-black">
              {mine.map((p) => (
                <option key={p.key} value={p.key} className="text-suply-black">
                  {placeName(p, lang)}
                </option>
              ))}
            </optgroup>
          )}
          <optgroup label={c.summary.otherCountries} className="text-suply-black">
            {others.map((p) => (
              <option key={p.key} value={p.key} className="text-suply-black">
                {`${placeName(p, lang)}, ${countryName(p.country, lang)}`}
              </option>
            ))}
          </optgroup>
        </select>
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[9px] text-suply-white/70">▼</span>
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
      {message && <p className="text-[14px] text-suply-white/80 leading-[1.5]">{message}</p>}
      <div className="flex flex-wrap gap-1.5" role="group" aria-label={c.manual.title}>
        {COMMON_COMMODITIES.slice(0, 8).map((id) => (
          <Chip key={id} active={commodity === id} onClick={() => setCommodity(id)}>
            {COMMODITIES[id].label[lang]}
          </Chip>
        ))}
        <OtherCommoditySelect exclude={COMMON_COMMODITIES.slice(0, 8)} onPick={setCommodity} label={c.summary.other} />
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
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
            className="appearance-none rounded-full border border-suply-white/30 hover:border-suply-white/70 bg-transparent text-suply-white text-[13px] font-medium pl-3.5 pr-8 py-1.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-suply-white"
          >
            <option value="" className="text-suply-black">{c.manual.anyCountry}</option>
            {countries.map((k) => (
              <option key={k} value={k} className="text-suply-black">
                {countryName(k, lang)}
              </option>
            ))}
          </select>
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[9px] text-suply-white/70">▼</span>
        </label>
      </div>
      <div className="flex items-center gap-4">
        <button
          type="button"
          disabled={!commodity}
          onClick={() => commodity && applyManual({ commodity, originCountry: origin || undefined, mode: effectiveMode })}
          className="rounded-[8px] bg-suply-white text-suply-black text-[14px] font-medium px-5 py-2.5 transition-transform hover:scale-[0.98] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
        >
          {c.manual.apply}
        </button>
        <button type="button" onClick={() => openManual(false)} className={`text-[13px] ${linkClass}`}>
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
      <p className="text-[15px] leading-[1.5] text-suply-white/75">
        {view.company && needsChoice ? (
          // Nothing is tailored yet, so no "Tailored for".
          <span className="text-suply-white font-semibold">{name}</span>
        ) : view.company ? (
          <>
            {c.summary.tailoredFor} <span className="text-suply-white font-semibold">{name}</span>
            {details.length > 0 && <span> · {details.join(" · ")}</span>}
          </>
        ) : (
          // Without a website: "Avocados by [Ocean | Air] · Callao → London Gateway", the mode one click away.
          <>
            <span className="text-suply-white font-semibold">{commodityLabel(view, lang)}</span> {c.summary.by}{" "}
            <span role="group" aria-label={c.summary.mode} className="mx-0.5 inline-flex translate-y-[-1px] rounded-full border border-suply-white/30 p-0.5 align-middle">
              {(["ocean", "air"] as Mode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={view.mode === m}
                  onClick={() => view.mode !== m && setMode(m)}
                  className={`rounded-full px-3 py-0.5 text-[13px] font-medium transition-colors cursor-pointer ${
                    view.mode === m ? "bg-suply-white text-suply-black" : "text-suply-white/80 hover:text-suply-white"
                  }`}
                >
                  {c.summary.byMode[m]}
                </button>
              ))}
            </span>
            {view.lane && (
              <span className="text-suply-white font-semibold">
                {" "}· {placeName(view.lane.origin, lang)} → {placeName(view.lane.destination, lang)}
              </span>
            )}
          </>
        )}
        <span className="whitespace-nowrap">
          {!needsChoice && (
            <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className={`ml-3 text-[13px] ${linkClass}`}>
              {open ? c.summary.done : c.summary.change}
            </button>
          )}
          <button type="button" onClick={reset} className={`ml-3 text-[13px] ${linkClass}`}>
            {c.summary.reset}
          </button>
        </span>
      </p>

      {!view.company && (
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px] leading-[1.5]">
          <button
            type="button"
            onClick={() => document.getElementById("brief-example")?.scrollIntoView({ behavior: "smooth", block: "start" })}
            className="group inline-flex items-center gap-1.5 font-semibold text-suply-white underline decoration-suply-white/40 underline-offset-4 hover:decoration-suply-white cursor-pointer"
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
        <p className="text-[14px] leading-[1.5]" aria-live="polite">
          {state.refining ? (
            <span className="inline-flex items-center gap-2 text-suply-white/70">
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              {c.summary.checking}
            </span>
          ) : (
            <button
              type="button"
              onClick={() => document.getElementById("brief")?.scrollIntoView({ behavior: "smooth", block: "start" })}
              className="group inline-flex items-center gap-1.5 font-semibold text-suply-white underline decoration-suply-white/40 underline-offset-4 hover:decoration-suply-white cursor-pointer"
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
            <div className="flex flex-col gap-2 pt-1">
              {needsChoice && view.company && (
                <p className="text-[14px] leading-[1.55] text-suply-white/80">
                  {plainGoods ? c.failure.plainCargo(view.company.name, plainGoods) : c.failure.noCargo(view.company.name)}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={c.summary.ships}>
                {offered.map((id) => (
                  <Chip key={id} active={!needsChoice && view.commodity === id} onClick={() => pickCommodity(id)}>
                    {commodityChipLabel(id, view, lang)}
                  </Chip>
                ))}
                <OtherCommoditySelect exclude={offered} onPick={pickCommodity} label={c.summary.other} />
              </div>
              <div className={`flex flex-wrap items-center gap-1.5 ${view.company ? "" : "hidden"}`} role="group" aria-label={c.summary.mode}>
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
export function PersonaliseEntry() {
  const { lang } = useLang();
  const c = PERSONALISE_COPY[lang];
  const { state, heroView, active, start, openManual, chooseCargo } = usePersonalisation();
  const [value, setValue] = React.useState("");
  const [invalid, setInvalid] = React.useState(false);
  // A visitor who chose what they ship can still add their website.
  const [adding, setAdding] = React.useState(false);
  const running = state.status === "running";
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
      <div className="w-full max-w-[560px] text-suply-white">
        <Summary view={heroView} onAddWebsite={heroView.company ? undefined : () => setAdding(true)} />
      </div>
    );
  }

  return (
    <div className="w-full max-w-[640px] text-suply-white">
      <form onSubmit={submit} noValidate>
        <div className="relative rounded-[14px] shadow-[0_0_0_6px_rgba(255,255,255,0.12),0_24px_60px_rgba(0,0,0,0.35)]">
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
              className="w-full rounded-[14px] bg-suply-white text-suply-black text-[17px] sm:text-[19px] pl-5 sm:pl-6 pr-16 sm:pr-[196px] py-[18px] sm:py-[22px] placeholder:text-suply-black/45 focus:outline-none focus-visible:ring-2 focus-visible:ring-suply-mint"
            />
          </label>
          <button
            type="submit"
            disabled={running}
            aria-label={running ? c.entry.working : c.entry.button}
            title={c.entry.button}
            className="absolute right-2 top-1/2 -translate-y-1/2 h-12 sm:h-[52px] w-12 sm:w-auto sm:px-5 rounded-[10px] bg-suply-black text-suply-white font-sans text-[15px] font-semibold flex items-center justify-center gap-2 transition-transform hover:scale-[0.98] disabled:opacity-80 cursor-pointer"
          >
            <span className="hidden sm:inline">{running ? c.entry.working : c.entry.button}</span>
            {running ? <Loader2 className="w-[18px] h-[18px] animate-spin" aria-hidden="true" /> : <ArrowRight className="w-[18px] h-[18px]" aria-hidden="true" />}
          </button>
        </div>
        <p id="personalise-hint" className="mt-4 text-[14px] sm:text-[15px] leading-[1.55] text-suply-white/75" aria-live="polite">
          {invalid ? (
            <span className="text-suply-white">{c.entry.invalid}</span>
          ) : running ? (
            status
          ) : !state.manualOpen && failureMessage ? (
            <span className="text-suply-white/80">{failureMessage}</span>
          ) : (
            <>
              {c.entry.hint}{" "}
              <strong className="font-bold text-suply-white underline decoration-2 underline-offset-4">{c.entry.hintStrong}</strong>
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
        <div className="mt-5 flex flex-wrap items-center gap-1.5" role="group" aria-label={c.manual.title}>
          <span className="mb-1 w-full text-[14px] text-suply-white/75">{c.entry.noWebsite}</span>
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
