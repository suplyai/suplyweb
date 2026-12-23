import type { ReactNode } from "react";
import type { CollectiveCopy } from "./copy";

const LINE = { fill: "none", stroke: "#070707", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

/** Your shipments: a container with a lock on it. */
function Yours() {
  return (
    <svg viewBox="0 0 160 96" className="h-full w-full" aria-hidden>
      <rect x="18" y="22" width="96" height="54" rx="4" {...LINE} />
      {[34, 50, 66, 82, 98].map((x) => (
        <line key={x} x1={x} y1="30" x2={x} y2="68" {...LINE} strokeOpacity={0.35} />
      ))}
      <rect x="104" y="44" width="40" height="32" rx="7" {...LINE} fill="#ffffff" />
      <path d="M113 44v-7a11 11 0 0 1 22 0v7" {...LINE} />
      <circle cx="124" cy="59" r="3.5" fill="#070707" />
      <line x1="124" y1="62" x2="124" y2="68" {...LINE} />
    </svg>
  );
}

/** Anonymised and aggregated: labelled records lose their names and join a cluster. */
function Aggregated() {
  const records = [20, 44, 68];
  const cluster = [
    [118, 36],
    [131, 30],
    [126, 46],
    [140, 42],
    [113, 52],
    [134, 57],
    [146, 54],
    [121, 63],
  ];
  return (
    <svg viewBox="0 0 160 96" className="h-full w-full" aria-hidden>
      {records.map((y) => (
        <g key={y}>
          <rect x="10" y={y - 9} width="58" height="18" rx="9" {...LINE} strokeOpacity={0.5} />
          <circle cx="20" cy={y} r="3.5" fill="#070707" />
          <line x1="29" y1={y} x2="58" y2={y} {...LINE} strokeOpacity={0.3} strokeDasharray="2 3" />
        </g>
      ))}
      <path d="M76 48h18m-5 -5l5 5l-5 5" {...LINE} strokeOpacity={0.6} />
      <circle cx="130" cy="47" r="26" fill="#edf2ed" />
      {cluster.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="3.5" fill="#070707" fillOpacity={0.7} />
      ))}
    </svg>
  );
}

/** Shared as intelligence: a pattern, flagged. */
function Insight() {
  return (
    <svg viewBox="0 0 160 96" className="h-full w-full" aria-hidden>
      <rect x="78" y="14" width="30" height="66" fill="#fff2e9" />
      <line x1="14" y1="80" x2="146" y2="80" {...LINE} strokeOpacity={0.3} />
      <path d="M14 66c12 0 18-6 30-6s18 4 30 2c10-2 14-34 22-34s10 30 20 32c10 2 16 0 30 0" {...LINE} />
      <circle cx="93" cy="29" r="9" fill="#ffffff" stroke="#ffa25b" strokeWidth="2" />
      <line x1="93" y1="24.5" x2="93" y2="29.5" stroke="#a35a12" strokeWidth="2" strokeLinecap="round" />
      <circle cx="93" cy="33" r="1.3" fill="#a35a12" />
    </svg>
  );
}

const ART: ReactNode[] = [<Yours key="y" />, <Aggregated key="a" />, <Insight key="i" />];

/** "Private by design": the way a shipment's data goes, and what never leaves your account. */
export function Privacy({ c }: { c: CollectiveCopy["privacy"] }) {
  return (
    <>
      <ol className="grid gap-4 md:grid-cols-3 md:gap-5">
        {c.steps.map((s, i) => (
          <li key={s.title} className="relative rounded-[1.5rem] bg-gray-5 p-6 md:p-7">
            <div className="h-24 w-40">{ART[i]}</div>
            <h3 className="mt-6 text-[1.125rem] font-medium leading-snug tracking-[-0.01em] text-ink md:text-[1.25rem]">{s.title}</h3>
            <p className="mt-2 text-[1rem] leading-[1.6] text-gray-60">{s.body}</p>
            {i < c.steps.length - 1 && (
              <span
                aria-hidden
                className="absolute -right-[1.4rem] top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink shadow-[0_2px_10px_rgba(7,7,7,0.08)] ring-1 ring-ink/5 md:flex"
              >
                <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 8h10M9 4l4 4-4 4" />
                </svg>
              </span>
            )}
          </li>
        ))}
      </ol>
      <div className="mt-5 rounded-[1.5rem] bg-sage-10 p-6 md:p-8">
        <h3 className="text-[1.125rem] font-medium leading-snug text-ink md:text-[1.25rem]">{c.neverTitle}</h3>
        <ul className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
          {c.never.map((item) => (
            <li key={item} className="flex items-start gap-3 text-[1rem] leading-snug text-gray-70">
              <span aria-hidden className="mt-[0.1rem] flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-ink ring-1 ring-sage-30">
                <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                  <path d="M3 3l6 6M9 3l-6 6" />
                </svg>
              </span>
              {item}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
