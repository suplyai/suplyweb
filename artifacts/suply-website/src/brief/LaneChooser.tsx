import React from "react";
import { ArrowLeftRight, Check } from "lucide-react";
import { useLang } from "../i18n/LangContext";
import { usePersonalisation } from "../personalisation/PersonalisationContext";
import { MODE_LABEL } from "../personalisation/commodities";
import { laneArrow } from "../personalisation/labels";
import type { Mode } from "../personalisation/types";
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
    `inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-4 py-2 text-[14px] font-medium transition-colors cursor-pointer ${
      active
        ? "border-suply-mint bg-suply-mint text-suply-black"
        : dark
          ? "border-suply-white/25 text-suply-white hover:border-suply-white/60"
          : "border-suply-black/20 text-suply-black hover:border-suply-black/60"
    }`;
  const heading = `mb-2 text-[13px] ${dark ? "text-suply-white/55" : "text-suply-black/55"}`;
  const toggle = (
    <button
      type="button"
      aria-expanded={open}
      aria-controls={id}
      onClick={() => setOpen((o) => !o)}
      className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-full px-4 py-2 text-[14px] font-semibold transition-transform hover:scale-[0.98] cursor-pointer ${
        dark ? "bg-suply-white/10 text-suply-white" : "bg-suply-black text-suply-white"
      }`}
    >
      <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
      {open ? c.lane.done : full ? c.lane.change : c.lane.another}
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
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <span className="text-[15px] font-medium sm:text-[16px]">{value}</span>
            {toggle}
          </div>
          <p className={`mt-1.5 text-[14px] leading-[1.5] ${dark ? "text-suply-white/65" : "text-suply-black/65"}`}>{note}</p>
        </>
      ) : (
        toggle
      )}

      {open && (
        <div
          id={id}
          className={`mt-4 space-y-4 rounded-[14px] p-4 sm:p-5 ${dark ? "bg-suply-white/[0.06]" : "bg-suply-black/[0.04]"}`}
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
                      {active && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                      {laneArrow(lane, lang)}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          <form onSubmit={submitOwn}>
            <label htmlFor={`${id}-own`} className={`block ${heading}`}>
              {c.lane.other}
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id={`${id}-own`}
                value={draft}
                maxLength={120}
                placeholder={c.lane.placeholder}
                onChange={(e) => setDraft(e.target.value)}
                className={`min-h-[44px] flex-1 rounded-[10px] border px-4 py-2.5 text-[15px] focus:outline-none ${
                  dark
                    ? "border-suply-white/20 bg-transparent text-suply-white placeholder:text-suply-white/40 focus:border-suply-white"
                    : "border-suply-black/15 bg-suply-white text-suply-black placeholder:text-suply-black/40 focus:border-suply-black"
                }`}
              />
              <button
                type="submit"
                className="min-h-[44px] rounded-[10px] bg-suply-mint px-5 py-2.5 text-[15px] font-semibold text-suply-black transition-transform hover:scale-[0.98] cursor-pointer"
              >
                {c.lane.use}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
