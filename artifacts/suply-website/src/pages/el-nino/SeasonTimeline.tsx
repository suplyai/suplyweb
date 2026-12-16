import { cn } from "@/lib/utils";
import type { ElNinoCopy, Tone } from "./copy";

/**
 * El Niño's phases and the weather it brings, above the export seasons they
 * overlap, December 2026 to August 2027. Every row is labelled, and its bars
 * are read out as text, so nothing depends on colour: weather in greys (El
 * Niño's strength from ink to light grey), fruit in sage.
 */
const TONE: Record<Tone, string> = {
  peak: "bg-ink text-white",
  strong: "bg-gray-60 text-white",
  easing: "bg-gray-40 text-ink",
  weather: "bg-gray-60",
  fruit: "bg-sage-40",
};

/** The peak, December to March: shaded behind the rows. */
const PEAK_MONTHS = 4;

export function SeasonTimeline({ t }: { t: ElNinoCopy["timeline"] }) {
  const cols = t.months.length;
  const grid = { gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` };
  return (
    <figure className="mb-4 mt-12 overflow-hidden rounded-[1.5rem] ring-1 ring-inset ring-gray-20 md:mt-14">
      <figcaption className="border-b border-gray-20 bg-gray-5 px-5 py-4 text-[0.9375rem] font-medium leading-snug text-ink md:px-6">
        {t.title}
      </figcaption>
      <div className="relative px-5 pb-6 pt-5 md:px-6">
        <p className="sr-only">{t.summary}</p>

        {/* Month lines and the peak's shading, behind the bars on wider screens. */}
        <div
          className="pointer-events-none absolute inset-y-0 left-6 right-6 hidden md:grid md:grid-cols-[12.5rem_1fr] md:gap-x-5"
          aria-hidden
        >
          <span />
          <span className="grid" style={grid}>
            {t.months.map((m, i) => (
              <span key={m} className={cn("border-l border-gray-10", i < PEAK_MONTHS && "bg-gray-5")} />
            ))}
          </span>
        </div>

        <div className="relative">
          <div className="grid md:grid-cols-[12.5rem_1fr] md:gap-x-5" aria-hidden>
            <span className="hidden md:block" />
            <span className="grid text-[0.75rem] leading-none text-gray-50" style={grid}>
              {t.months.map((m) => (
                <span key={m} className="pl-1.5">
                  {m}
                </span>
              ))}
            </span>
          </div>

          {t.groups.map((g) => (
            <div key={g.label} className="mt-6">
              <p className="text-[0.8125rem] font-medium leading-snug text-gray-60">{g.label}</p>
              <ul className="mt-3 space-y-3.5 md:space-y-2.5">
                {g.rows.map((r) => (
                  <li key={r.label} className="grid gap-1.5 md:grid-cols-[12.5rem_1fr] md:items-center md:gap-x-5">
                    <span className="text-[0.875rem] leading-snug text-ink">
                      {r.label}
                      <span className="sr-only">: {r.spoken}</span>
                    </span>
                    <span className="grid h-6 gap-x-[2px]" style={grid} aria-hidden>
                      {r.bars.map((b) => (
                        <span
                          key={b.from}
                          title={`${r.label}: ${r.spoken}`}
                          style={{ gridColumn: `${b.from + 1} / ${b.to + 1}` }}
                          className={cn(
                            "flex min-w-0 items-center overflow-hidden whitespace-nowrap rounded px-2 text-[0.75rem] font-medium leading-none",
                            TONE[b.tone],
                          )}
                        >
                          {b.text}
                        </span>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <p className="border-t border-gray-20 px-5 py-3 text-[0.8125rem] leading-relaxed text-gray-50 md:px-6">{t.note}</p>
    </figure>
  );
}
