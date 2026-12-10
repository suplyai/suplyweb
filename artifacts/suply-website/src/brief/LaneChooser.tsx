import React from "react";
import { ArrowLeftRight, Check } from "lucide-react";
import { useLang } from "../i18n/LangContext";
import { usePersonalisation } from "../personalisation/PersonalisationContext";
import { MODE_LABEL } from "../personalisation/commodities";
import { laneArrow } from "../personalisation/labels";
import type { Mode } from "../personalisation/types";
import { buttonClass } from "@/components/site/primitives";
import { cn } from "@/lib/utils";
import { BRIEF_COPY } from "./copy";

type Lang = "en" | "es";

const MODES: Mode[] = ["ocean", "air", "road"];

/**
 * The lane we suggest is one example. The visitor can pick another lane we
 * found, switch how it travels, or type any lane for the pilot. `full`: the
 * lane and a line saying it's theirs to choose (the pilot plan); otherwise
 * only the button (under the route, which already names the lane).
 */
export function LaneChooser({ tone, full = false }: { tone: "dark" | "light"; full?: boolean }) {
  const { lang: l } = useLang();
  const lang = l as Lang;
  const { view, state, setLane, setLaneText, setMode } = usePersonalisation();
  const [open, setOpen] = React.useState(false);
  const [draft, setDraft] = React.useState(state.overrides.laneText ?? "");
  const id = React.useId();
  if (!view?.company) return null;
  const c = BRIEF_COPY[lang].pilot;
  const own = state.overrides.laneText;
  const chosen = Boolean(own || (state.overrides.laneKey && view.lane?.key === state.overrides.laneKey));
  const value = own ?? (view.lane ? laneArrow(view.lane, lang) : c.laneAny);
  const note = chosen ? c.lane.yours : view.lane?.illustrative ? c.lane.exampleIllustrative : c.lane.example;
  const dark = tone === "dark";

  const chip = (active: boolean) =>
    cn(
      "inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 py-2 text-[0.9375rem] transition-[background-color,border-color,color] duration-300 cursor-pointer",
      active
        ? dark
          ? "border-white bg-white text-ink"
          : "border-ink bg-ink text-white"
        : dark
          ? "border-white/25 text-white hover:border-white/60 hover:bg-white/[0.06]"
          : "border-gray-30 bg-white text-ink hover:border-ink",
    );
  const heading = cn("mb-2.5 text-[0.9375rem]", dark ? "text-white/55" : "text-gray-60");
  const toggle = (
    <button
      type="button"
      aria-expanded={open}
      aria-controls={id}
      onClick={() => setOpen((o) => !o)}
      className={buttonClass(dark ? "ghost-sm" : "primary-sm", "min-h-11 shrink-0 gap-2 px-4")}
    >
      <ArrowLeftRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
      <span>{open ? c.lane.done : full ? c.lane.change : c.lane.another}</span>
    </button>
  );
  const submitOwn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    setLaneText(draft);
    setOpen(false);
  };

  return (
    <div>
      {full ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
            <span className="text-[1.0625rem] leading-[1.4]">{value}</span>
            {toggle}
          </div>
          <p className={cn("mt-2 text-[0.9375rem] leading-[1.55]", dark ? "text-white/60" : "text-gray-60")}>{note}</p>
        </>
      ) : (
        toggle
      )}

      {open && (
        <div
          id={id}
          className={cn(
            "mt-4 space-y-5 rounded-[1.25rem] p-4 animate-in fade-in-0 slide-in-from-top-1 duration-300 motion-reduce:animate-none sm:p-5",
            dark ? "bg-white/[0.05] ring-1 ring-inset ring-white/10" : "bg-gray-5",
          )}
        >
          <div>
            <p className={heading}>{c.lane.modes}</p>
            <div className="flex flex-wrap gap-2">
              {MODES.map((m) => (
                <button key={m} type="button" aria-pressed={view.mode === m} className={chip(view.mode === m)} onClick={() => setMode(m)}>
                  {MODE_LABEL[m][lang]}
                </button>
              ))}
            </div>
          </div>
          {view.laneOptions.length > 0 && (
            <div>
              <p className={heading}>{c.lane.found}</p>
              <div className="flex flex-wrap gap-2">
                {view.laneOptions.map((lane) => {
                  const active = !own && view.lane?.key === lane.key;
                  return (
                    <button
                      key={lane.key}
                      type="button"
                      aria-pressed={active}
                      className={chip(active)}
                      onClick={() => {
                        setLane(lane.key);
                        setDraft("");
                      }}
                    >
                      {active && <Check className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />}
                      {laneArrow(lane, lang)}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          <form onSubmit={submitOwn}>
            <label htmlFor={`${id}-own`} className={cn("block", heading)}>
              {c.lane.other}
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id={`${id}-own`}
                value={draft}
                maxLength={120}
                placeholder={c.lane.placeholder}
                onChange={(e) => setDraft(e.target.value)}
                className={cn(
                  "min-h-12 flex-1 rounded-full border px-5 py-2.5 text-[1rem] transition-[border-color,box-shadow] duration-200 focus:outline-none focus:shadow-[0_0_0_3px_rgb(69_237_125/0.3)]",
                  dark
                    ? "border-white/20 bg-transparent text-white placeholder:text-white/40 hover:border-white/40 focus:border-white"
                    : "border-gray-20 bg-white text-ink placeholder:text-gray-40 hover:border-gray-30 focus:border-ink",
                )}
              />
              <button type="submit" className={buttonClass(dark ? "light" : "primary-sm", "min-h-12 px-5")}>
                <span>{c.lane.use}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
