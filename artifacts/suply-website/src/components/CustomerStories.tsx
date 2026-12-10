import React from "react";
import { useLang } from "../i18n/LangContext";
import { STAT_LINE } from "../brief/stories";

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
        <p className="font-display font-extrabold text-suply-white leading-none text-[40px]">
          {EVIDENCE[i]?.stat}
          {EVIDENCE[i]?.statSuffix && (
            <span className="font-mono font-normal text-[14px] text-suply-white/60 ml-1">{EVIDENCE[i].statSuffix}</span>
          )}
        </p>
        <p className="text-suply-white/65 text-[14px] font-sans mt-2">
          {statContexts[i]}
        </p>
      </div>
      <div className="p-7 flex flex-col flex-1 bg-suply-off-white">
        <div className="flex flex-wrap gap-2 mb-5">
          <span className="inline-flex items-center bg-suply-black text-suply-white text-[13px] font-sans font-medium px-3 py-[5px] rounded-full">
            {story.commodity}
          </span>
          <span className="inline-flex items-center bg-suply-black/8 text-suply-black text-[13px] font-sans font-medium px-3 py-[5px] rounded-full">
            {story.route}
          </span>
        </div>
        <ul className="space-y-2 flex-1">
          {story.outcomes.filter((_, j) => j !== STAT_LINE[i]).map((outcome, j) => (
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

/**
 * On a tailored page the brief already tells the matching story: `exclude` leaves it out here.
 * `lead` puts the story closest to the visitor first.
 */
export function CustomerStories({ exclude = null, lead = null }: { exclude?: number | null; lead?: number | null } = {}) {
  const { t } = useLang();
  const { statContexts } = t.customerStories;
  const stories = t.customerStories.stories
    .map((story, i) => ({ story, i }))
    .filter(({ i }) => i !== exclude)
    .sort((a, b) => Number(b.i === lead) - Number(a.i === lead));

  return (
    <section className="w-full bg-suply-white pt-[96px] lg:pt-[160px] pb-[56px] lg:pb-[80px]">

      {/* Header */}
      <div className="px-[32px] md:px-[48px] lg:px-[80px] mb-12">
        <h2>{t.customerStories.headline}</h2>
      </div>

      {/* Mobile carousel */}
      <div className="sm:hidden flex gap-5 overflow-x-auto snap-x snap-mandatory scrollbar-hide pl-[32px]">
        {stories.map(({ story, i }) => (
          <div key={i} className="snap-start flex-shrink-0 w-[82vw]">
            <StoryCard story={story} i={i} statContexts={statContexts} />
          </div>
        ))}
        <div className="flex-shrink-0 w-[16px]" />
      </div>

      {/* Tablet + desktop grid */}
      <div className={`hidden sm:grid sm:grid-cols-2 ${stories.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"} gap-6 px-[32px] md:px-[48px] lg:px-[80px]`}>
        {stories.map(({ story, i }) => (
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
