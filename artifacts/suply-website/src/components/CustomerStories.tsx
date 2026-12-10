import React from "react";
import { useLang } from "../i18n/LangContext";

/* ─── Stat data ──────────────────────────────────────────────────────────── */

const EVIDENCE = [
  { stat: "21→6",       statSuffix: " days", statContext: "RESOLUTION TIME" },
  { stat: "−50%",       statSuffix: "",      statContext: "REJECTED CLAIMS" },
  { stat: "−35%",       statSuffix: "",      statContext: "LOSS FREQUENCY" },
  { stat: "Weeks→Days", statSuffix: "",      statContext: "DISPUTE RESOLVED" },
];

/* ─── Card ───────────────────────────────────────────────────────────────── */

function StoryCard({ story, i, statContexts }: {
  story: { commodity: string; route: string; outcomes: string[] };
  i: number;
  statContexts: string[];
}) {
  return (
    <div className="bg-suply-off-white rounded-[20px] overflow-hidden flex flex-col h-full">
      <div className="bg-suply-black px-7 pt-7 pb-6">
        <p className="text-suply-white/70 text-[10px] font-sans uppercase tracking-[0.12em] mb-4">
          {story.commodity} — {story.route}
        </p>
        <p className="font-display font-extrabold text-suply-white leading-none text-[40px]">
          {EVIDENCE[i]?.stat}
          {EVIDENCE[i]?.statSuffix && (
            <span className="font-mono font-normal text-[14px] text-suply-white/60 ml-1">{EVIDENCE[i].statSuffix}</span>
          )}
        </p>
        <p className="text-suply-white/60 text-[9px] font-mono uppercase tracking-[0.18em] mt-2">
          {statContexts[i]}
        </p>
      </div>
      <div className="p-7 flex flex-col flex-1 bg-suply-off-white">
        <div className="flex flex-wrap gap-2 mb-5">
          <span className="inline-flex items-center bg-suply-black text-suply-white text-[11px] font-sans font-medium uppercase tracking-[0.08em] px-3 py-[5px] rounded-full">
            {story.commodity}
          </span>
          <span className="inline-flex items-center bg-suply-black/8 text-suply-black text-[11px] font-sans font-medium uppercase tracking-[0.06em] px-3 py-[5px] rounded-full">
            {story.route}
          </span>
        </div>
        <ul className="space-y-2 flex-1">
          {story.outcomes.map((outcome, j) => (
            <li key={j} className="bg-suply-black/5 rounded-[10px] px-4 py-3 text-[14px] text-suply-black leading-[1.55]">
              {outcome}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ─── Section ────────────────────────────────────────────────────────────── */

export function CustomerStories() {
  const { t } = useLang();
  const { stories, statContexts } = t.customerStories;

  return (
    <section className="w-full bg-suply-white pt-[96px] lg:pt-[160px] pb-[56px] lg:pb-[80px]">

      {/* Header */}
      <div className="px-[32px] md:px-[48px] lg:px-[80px] mb-12">
        <h2>{t.customerStories.headline}</h2>
      </div>

      {/* Mobile carousel */}
      <div className="sm:hidden flex gap-5 overflow-x-auto snap-x snap-mandatory scrollbar-hide pl-[32px]">
        {stories.map((story, i) => (
          <div key={i} className="snap-start flex-shrink-0 w-[82vw]">
            <StoryCard story={story} i={i} statContexts={statContexts} />
          </div>
        ))}
        <div className="flex-shrink-0 w-[16px]" />
      </div>

      {/* Tablet + desktop grid */}
      <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-6 px-[32px] md:px-[48px] lg:px-[80px]">
        {stories.map((story, i) => (
          <StoryCard key={i} story={story} i={i} statContexts={statContexts} />
        ))}
      </div>

      {/* Footer note */}
      <div className="px-[32px] md:px-[48px] lg:px-[80px] mt-10">
        <p className="text-suply-black/45 text-[14px] leading-[1.6]">
          {t.customerStories.note}{" "}
          <a href="https://cal.com/suply/30min" target="_blank" rel="noopener noreferrer" className="text-suply-black underline underline-offset-2 hover:text-suply-black/60 transition-colors">
            {t.customerStories.noteCta}
          </a>
        </p>
      </div>

    </section>
  );
}
