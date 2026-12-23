import { motion, useInView } from "framer-motion";
import { useMemo, useRef } from "react";
import { cn } from "@/lib/utils";
import type { CollectiveCopy, Mode } from "./copy";
import { seeded, smooth } from "./geo";

const W = 1000;
const H = 360;
/** Where the set temperature runs; warmer is higher. */
const SET = 300;
const STAGE = W / 6;
/** The stage where the shared rise is: transshipment by sea, the tarmac by air. */
const HOT: Record<Mode, number> = { ocean: 3, air: 2 };

/**
 * Invented readings for an illustration: the temperature inside many
 * shipments on one route, from packhouse to arrival. Each starts warm and
 * cools to its set temperature. By sea, most then warm up while waiting at
 * the transshipment port. By air, most warm up on the tarmac before take-off,
 * stay cool in flight, and some warm up again at the transfer hub.
 */
function traces(count: number, mode: Mode) {
  const air = mode === "air";
  const hot = STAGE * HOT[mode] + STAGE / 2;
  const out: { d: string; rise: number }[] = [];
  for (let k = 0; k < count; k++) {
    const r = seeded(k * 131 + 17);
    const heat = 70 + r() * 110;
    const tau = 30 + r() * 34;
    // A wait at the port of loading, or a shorter one at the cargo terminal.
    const load = air ? (r() < 0.4 ? 8 + r() * 24 : r() * 6) : r() < 0.6 ? 14 + r() * 40 : r() * 8;
    const loadAt = STAGE * 1.5 + (r() - 0.5) * 60;
    const rise = r() < 0.78 ? 80 + r() * 150 : 10 + r() * 30;
    const riseAt = hot + (r() - 0.5) * 50;
    const riseW = 34 + r() * 26;
    const end = 6 + r() * 28;
    const a = [r() * 6, r() * 6, r() * 6];
    const amp = 3 + r() * 4.5;
    // By air, a smaller rise while changing planes.
    const hub = air ? (r() < 0.55 ? 25 + r() * 50 : r() * 10) : 0;
    const hubAt = STAGE * 4.5 + (air ? (r() - 0.5) * 50 : 0);
    const pts = [];
    for (let x = 0; x <= W; x += 8) {
      const bump = (h: number, c: number, w: number) => h * Math.exp(-(((x - c) / w) ** 2));
      const noise = amp * (Math.sin(x / 23 + a[0]) * 0.5 + Math.sin(x / 61 + a[1]) * 0.35 + Math.sin(x / 9 + a[2]) * 0.15);
      const lift = heat * Math.exp(-x / tau) + bump(load, loadAt, 38) + bump(rise, riseAt, riseW) + bump(hub, hubAt, 36) + bump(end, W - 30, 40) + noise;
      pts.push({ x, y: SET - lift });
    }
    out.push({ d: smooth(pts), rise });
  }
  return out;
}

export function EvidenceChart({ c, mode, reduced }: { c: CollectiveCopy["evidence"]; mode: Mode; reduced: boolean }) {
  // One chart per page: a fixed id reads the same on the server and in the browser.
  const clip = "ci-evidence-sweep";
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { amount: 0.4, once: true });
  const lines = useMemo(() => traces(30, mode), [mode]);
  const TS = { x: STAGE * HOT[mode], w: STAGE };
  // One shipment drawn darker, to show the shape: a warm start, cooling to the set temperature, then the rise.
  const shown = useMemo(() => lines.reduce((best, l) => (l.rise > best.rise && l.rise < 190 ? l : best), lines[0]), [lines]);
  const show = reduced || seen;

  return (
    <figure ref={ref}>
      <div className="relative aspect-[4/3] rounded-[1.5rem] bg-white ring-1 ring-inset ring-ink/5 sm:aspect-[2.2/1] lg:aspect-[2.6/1]">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-x-0 bottom-[3.25rem] top-6 h-[calc(100%-4.75rem)] w-full" aria-hidden>
          <defs>
            <clipPath id={clip}>
              {reduced ? (
                <rect x={0} y={-20} width={W} height={H + 40} />
              ) : (
                <motion.rect x={0} y={-20} height={H + 40} initial={{ width: 0 }} animate={{ width: seen ? W : 0 }} transition={{ duration: 2.4, ease: [0.45, 0, 0.25, 1] }} />
              )}
            </clipPath>
          </defs>
          {/* The stage where the rise shows. */}
          <rect
            x={TS.x}
            y={0}
            width={TS.w}
            height={H}
            fill="#fff2e9"
            style={{ opacity: show ? 1 : 0, transition: "opacity 0.9s ease 1.5s" }}
          />
          {Array.from({ length: 5 }, (_, i) => (
            <line key={i} x1={STAGE * (i + 1)} x2={STAGE * (i + 1)} y1={0} y2={H} stroke="#070707" strokeOpacity={0.07} vectorEffect="non-scaling-stroke" />
          ))}
          <line x1={0} x2={W} y1={SET} y2={SET} stroke="#070707" strokeOpacity={0.35} strokeDasharray="4 5" vectorEffect="non-scaling-stroke" />
          <g clipPath={`url(#${clip})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
            {lines.map((l, i) => (
              <path key={i} d={l.d} stroke="#070707" strokeOpacity={0.2} strokeWidth={1.25} vectorEffect="non-scaling-stroke" />
            ))}
            <path d={shown.d} stroke="#070707" strokeOpacity={0.85} strokeWidth={2} vectorEffect="non-scaling-stroke" />
          </g>
        </svg>

        <span
          className="absolute left-4 text-[0.8125rem] leading-none text-gray-60 sm:left-5"
          style={{ top: `calc(1.5rem + (100% - 4.75rem) * ${SET / H} + 0.45rem)` }}
        >
          {c.setPoint}
        </span>
        <span
          className="absolute top-3 left-3 inline-flex max-w-[calc(100%-1.5rem)] items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[0.8125rem] font-medium leading-tight text-ink shadow-[0_2px_10px_rgba(7,7,7,0.08)] ring-1 ring-ink/5 sm:left-[var(--mid)] sm:max-w-none sm:-translate-x-1/2 sm:whitespace-nowrap"
          style={{ ["--mid" as string]: `${((TS.x + TS.w / 2) / W) * 100}%`, opacity: show ? 1 : 0, transition: "opacity 0.9s ease 1.9s" }}
        >
          <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-warning" />
          {c.pattern}
        </span>

        <ol className="absolute inset-x-0 bottom-0 grid h-[3.25rem] grid-cols-6 items-center border-t border-ink/5 text-center text-[0.75rem] leading-tight text-gray-60 sm:text-[0.8125rem]">
          {c.stages.map((s, i) => (
            <li key={i} className={cn("px-0.5", i === HOT[mode] ? "font-medium text-warning-deep" : i === 0 || i === 5 ? "" : "max-sm:invisible")}>
              {s}
            </li>
          ))}
        </ol>
      </div>
      <figcaption className="mt-3 max-w-[48rem] text-[0.875rem] leading-snug text-gray-50">{c.caption}</figcaption>
    </figure>
  );
}
