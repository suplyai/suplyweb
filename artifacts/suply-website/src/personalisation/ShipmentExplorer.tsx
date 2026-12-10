import React from "react";
import { AlertTriangle, CheckCircle2, Table2, LineChart } from "lucide-react";
import { useLang } from "../i18n/LangContext";
import { PERSONALISE_COPY } from "./copy";
import { placeName } from "./geo";
import { destinationLabel, loadNoun } from "./labels";
import { usePersonalisation } from "./PersonalisationContext";
import type { PersonalView } from "./resolve";
import { buildScenario, clockLabel, formatDuration, scenariosFor, type Milestone, type Scenario, type ScenarioId } from "./shipment";
import type { Mode } from "./types";

type Lang = "en" | "es";

const INK = "#0a0a0a";
const CRITICAL = "#dc3c3d";
const MINT = "hsl(157 58% 89%)";

interface Names {
  origin: string;
  dest: string;
  hub: string | null;
}

function milestoneLabel(m: Milestone, mode: Mode, lang: Lang, names: Names): string {
  const c = PERSONALISE_COPY[lang].explorer.milestones;
  const sea = mode === "air" ? "air" : "ocean";
  const place = m.place ? placeName(m.place, lang) : "";
  switch (m.id) {
    case "stuffed":
      return c.stuffed[mode];
    case "gate_in":
      return c.gate_in[sea](place || names.origin);
    case "loaded":
      return c.loaded[sea];
    case "departed":
      return mode === "road" ? c.departed.road : c.departed[sea](place || names.origin);
    case "hub_arrived":
      return c.hub_arrived[sea](place || names.hub || "");
    case "hub_loaded":
      return c.hub_loaded[sea];
    case "hub_departed":
      return c.hub_departed[sea](place || names.hub || "");
    case "arrived":
      return c.arrived(place || names.dest);
    case "discharged":
      return c.discharged[sea];
    case "gate_out":
      return c.gate_out[sea];
    case "delivered":
      return c.delivered;
  }
}

const fmtC = (v: number, lang: Lang) =>
  `${v.toLocaleString(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} °C`;

function excursionHours(s: Scenario, from = -Infinity, to = Infinity): number {
  return s.excursions.reduce((sum, e) => sum + Math.max(0, Math.min(e.to, to) - Math.max(e.from, from)), 0);
}

function useWidth<T extends HTMLElement>(): [React.RefObject<T | null>, number] {
  const ref = React.useRef<T>(null);
  const [w, setW] = React.useState(640);
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setW(el.clientWidth);
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w];
}

function niceStep(spanHours: number): number {
  const steps = [1, 2, 3, 6, 12, 24, 48, 72, 96, 168];
  return steps.find((s) => spanHours / s <= 7) ?? 336;
}

function tickLabel(t: number, step: number, lang: Lang, first: boolean): string {
  const abs = t + 6;
  const day = Math.floor(abs / 24) + 1;
  const d = lang === "es" ? `Día ${day}` : `Day ${day}`;
  if (step >= 24) return d;
  const hh = String(Math.floor(abs % 24)).padStart(2, "0");
  return first || Math.floor(abs % 24) === 0 ? `${lang === "es" ? "D" : "D"}${day} ${hh}:00` : `${hh}:00`;
}

function TimelineChart({
  scenario,
  window: win,
  names,
}: {
  scenario: Scenario;
  window: [number, number];
  names: Names;
}) {
  const { lang } = useLang();
  const c = PERSONALISE_COPY[lang].explorer;
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = React.useState<number | null>(null);
  const H = 300;
  const m = { top: 30, right: 14, bottom: 28, left: 40 };
  const iw = Math.max(120, width - m.left - m.right);
  const ih = H - m.top - m.bottom;
  const [x0, x1] = win;
  const pts = scenario.readings.filter((r) => r.t >= x0 - 1 && r.t <= x1 + 1);
  const [lo, hi] = scenario.range;
  const vals = pts.map((p) => p.c);
  const yMin = Math.floor(Math.min(lo, ...vals) - 0.6);
  const yMax = Math.ceil(Math.max(hi, ...vals) + 0.6);
  const x = (t: number) => m.left + ((t - x0) / (x1 - x0)) * iw;
  const y = (v: number) => m.top + (1 - (v - yMin) / (yMax - yMin)) * ih;
  const clip = `clip-${scenario.id}`;

  const line = pts.map((p, i) => `${i ? "L" : "M"}${x(p.t).toFixed(1)},${y(p.c).toFixed(1)}`).join("");
  // Red overlay: only the out-of-range stretches.
  const outPaths: string[] = [];
  let seg = "";
  pts.forEach((p, i) => {
    const out = p.c > hi || p.c < lo;
    const prevOut = i > 0 && (pts[i - 1].c > hi || pts[i - 1].c < lo);
    if (out) seg += `${seg ? "L" : `M${i > 0 ? `${x(pts[i - 1].t).toFixed(1)},${y(pts[i - 1].c).toFixed(1)}L` : ""}`}${x(p.t).toFixed(1)},${y(p.c).toFixed(1)}`;
    else if (prevOut && seg) {
      seg += `L${x(p.t).toFixed(1)},${y(p.c).toFixed(1)}`;
      outPaths.push(seg);
      seg = "";
    }
  });
  if (seg) outPaths.push(seg);

  const step = niceStep(x1 - x0);
  const ticks: number[] = [];
  const firstTick = Math.ceil((x0 + 6) / step) * step - 6;
  for (let t = firstTick; t <= x1; t += step) ticks.push(t);
  const yStep = yMax - yMin > 8 ? 2 : 1;
  const yTicks: number[] = [];
  for (let v = Math.ceil(yMin / yStep) * yStep; v <= yMax; v += yStep) yTicks.push(v);

  const visibleMs = scenario.milestones.map((ms, i) => ({ ms, n: i + 1 })).filter(({ ms }) => ms.t >= x0 && ms.t <= x1);
  const excursions = scenario.excursions.filter((e) => e.to >= x0 && e.from <= x1);
  const planned = scenario.plannedArrival;
  const showPlanned = scenario.actualArrival - planned > 6 && planned >= x0 && planned <= x1;

  const hovered = hover !== null ? pts.reduce((best, p) => (Math.abs(p.t - hover) < Math.abs(best.t - hover) ? p : best), pts[0]) : null;
  const hoveredMs = hovered ? [...scenario.milestones].reverse().find((ms) => ms.t <= hovered.t) : null;
  const hoveredOut = hovered ? hovered.c > hi || hovered.c < lo : false;

  const onMove = (e: React.PointerEvent<SVGRectElement>) => {
    const rect = (e.currentTarget.ownerSVGElement as SVGSVGElement).getBoundingClientRect();
    const px = e.clientX - rect.left;
    const t = x0 + ((px - m.left) / iw) * (x1 - x0);
    setHover(Math.max(x0, Math.min(x1, t)));
  };

  return (
    <div ref={ref} className="relative w-full select-none">
      <svg width={width} height={H} role="img" aria-label={`${c.agreed(String(lo), String(hi))}. ${c.badge}`} className="block overflow-visible">
        <defs>
          <clipPath id={clip}>
            <rect x={m.left} y={m.top - 2} width={iw} height={ih + 4} />
          </clipPath>
        </defs>
        {/* Agreed range band */}
        <rect x={m.left} y={y(hi)} width={iw} height={Math.max(1, y(lo) - y(hi))} fill={MINT} />
        <text x={m.left + 6} y={y(hi) - 5} fontSize={11} fill={INK} fillOpacity={0.55}>
          {c.agreed(lo.toLocaleString(lang), hi.toLocaleString(lang))}
        </text>
        {/* Grid + y axis */}
        {yTicks.map((v) => (
          <g key={v}>
            <line x1={m.left} x2={m.left + iw} y1={y(v)} y2={y(v)} stroke={INK} strokeOpacity={0.06} />
            <text x={m.left - 8} y={y(v) + 4} fontSize={11} textAnchor="end" fill={INK} fillOpacity={0.5}>
              {v}
            </text>
          </g>
        ))}
        <text x={m.left - 8} y={m.top - 14} fontSize={11} textAnchor="end" fill={INK} fillOpacity={0.5}>
          °C
        </text>
        {/* x axis */}
        <line x1={m.left} x2={m.left + iw} y1={m.top + ih} y2={m.top + ih} stroke={INK} strokeOpacity={0.15} />
        {ticks.map((t, i) => (
          <text key={t} x={x(t)} y={m.top + ih + 18} fontSize={11} textAnchor="middle" fill={INK} fillOpacity={0.5}>
            {tickLabel(t, step, lang, i === 0)}
          </text>
        ))}
        {/* Milestones: hairlines with numbered markers */}
        {visibleMs.map(({ ms, n }) => (
          <g key={ms.id}>
            <line x1={x(ms.t)} x2={x(ms.t)} y1={m.top - 8} y2={m.top + ih} stroke={INK} strokeOpacity={0.18} strokeDasharray="2 3" />
            <circle cx={x(ms.t)} cy={m.top - 16} r={8} fill={INK} />
            <text x={x(ms.t)} y={m.top - 12.5} fontSize={10} fontWeight={600} textAnchor="middle" fill="#fff">
              {n}
            </text>
          </g>
        ))}
        {showPlanned && (
          <g>
            <line x1={x(planned)} x2={x(planned)} y1={m.top} y2={m.top + ih} stroke={INK} strokeOpacity={0.5} strokeDasharray="5 4" />
            <text x={x(planned) - 4} y={m.top + ih - 8} fontSize={11} textAnchor="end" fill={INK} fillOpacity={0.7}>
              {lang === "es" ? "Llegada prevista" : "Planned arrival"}
            </text>
          </g>
        )}
        <g clipPath={`url(#${clip})`}>
          <path d={line} fill="none" stroke={INK} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          {outPaths.map((d, i) => (
            <path key={i} d={d} fill="none" stroke={CRITICAL} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
          ))}
        </g>
        {/* Excursion labels (status colour always with icon + label) */}
        {excursions.map((e, i) => {
          const cx = Math.max(m.left + 80, Math.min(m.left + iw - 80, x((Math.max(e.from, x0) + Math.min(e.to, x1)) / 2)));
          const cy = Math.max(m.top + 12, y(e.peak) - 12);
          const label = `${c.outside} · ${formatDuration(e.to - e.from, lang)}`;
          return (
            <g key={i} transform={`translate(${cx},${cy})`}>
              <rect x={-label.length * 3.2 - 16} y={-13} width={label.length * 6.4 + 26} height={20} rx={10} fill="#fff" stroke={CRITICAL} strokeWidth={1} />
              <path transform={`translate(${-label.length * 3.2 - 8},-9) scale(0.5)`} d="M12 2 1 21h22L12 2zm0 6 1 7h-2l1-7zm-1 9h2v2h-2v-2z" fill={CRITICAL} />
              <text x={8} y={1} fontSize={11} fontWeight={600} textAnchor="middle" fill={CRITICAL}>
                {label}
              </text>
            </g>
          );
        })}
        {/* Crosshair */}
        {hovered && (
          <g pointerEvents="none">
            <line x1={x(hovered.t)} x2={x(hovered.t)} y1={m.top} y2={m.top + ih} stroke={INK} strokeOpacity={0.35} />
            <circle cx={x(hovered.t)} cy={y(hovered.c)} r={4.5} fill="#fff" stroke={hoveredOut ? CRITICAL : INK} strokeWidth={2} />
          </g>
        )}
        <rect
          x={m.left}
          y={m.top}
          width={iw}
          height={ih}
          fill="transparent"
          onPointerMove={onMove}
          onPointerDown={onMove}
          onPointerLeave={() => setHover(null)}
        />
      </svg>
      {hovered && (
        <div
          className="pointer-events-none absolute z-10 rounded-[10px] bg-suply-black text-suply-white px-3 py-2 text-[12px] leading-[1.45] shadow-lg"
          style={{
            left: Math.min(Math.max(x(hovered.t) - 90, 0), width - 190),
            top: 4,
            width: 190,
          }}
        >
          <div className="text-suply-white/60">{clockLabel(hovered.t, lang)}</div>
          <div className="font-semibold">{fmtC(hovered.c, lang)}</div>
          {hoveredOut && (
            <div className="flex items-center gap-1 font-semibold" style={{ color: "#ff8a8b" }}>
              <AlertTriangle className="w-3 h-3" aria-hidden="true" /> {c.outRange}
            </div>
          )}
          {hoveredMs && <div className="text-suply-white/70 truncate">{milestoneLabel(hoveredMs, scenario.mode, lang, names)}</div>}
        </div>
      )}
    </div>
  );
}

/** Full-journey strip: milestones and the window the chart is showing. */
function JourneyStrip({ scenario, window: win, onReset }: { scenario: Scenario; window: [number, number]; onReset: (() => void) | null }) {
  const { lang } = useLang();
  const total = scenario.total;
  const pct = (t: number) => `${(t / total) * 100}%`;
  return (
    <div className="mb-4">
      <div className="relative h-[22px]">
        <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[2px] bg-suply-black/15 rounded-full" />
        <div
          className="absolute top-0 bottom-0 rounded-[6px] bg-suply-black/8 border border-suply-black/25"
          style={{ left: pct(Math.max(0, win[0])), width: `calc(${pct(Math.min(total, win[1]) - Math.max(0, win[0]))} + 2px)` }}
        />
        {scenario.excursions.map((e, i) => (
          <div key={i} className="absolute top-1/2 -translate-y-1/2 h-[4px] rounded-full" style={{ left: pct(e.from), width: `max(4px, ${pct(e.to - e.from)})`, background: CRITICAL }} />
        ))}
        {scenario.milestones.map((ms, i) => (
          <div key={ms.id} className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-[7px] h-[7px] rounded-full bg-suply-black" style={{ left: pct(ms.t) }} title={`${i + 1}`} />
        ))}
      </div>
      <div className="flex justify-between text-[11px] text-suply-black/50 mt-1">
        <span>{clockLabel(0, lang)}</span>
        {onReset && (
          <button type="button" onClick={onReset} className="underline decoration-suply-black/25 hover:text-suply-black cursor-pointer">
            {lang === "es" ? "Ver todo el trayecto" : "Show whole journey"}
          </button>
        )}
        <span>{clockLabel(total, lang)}</span>
      </div>
    </div>
  );
}

function questionText(id: ScenarioId, view: PersonalView, lang: Lang, names: Names): string {
  const q = PERSONALISE_COPY[lang].explorer.questions;
  switch (id) {
    case "preloading":
      return q.preloading();
    case "missed_connection":
      return q.missed_connection(names.hub, names.origin);
    case "transshipment_dwell":
      return q.transshipment_dwell(names.hub, names.dest);
    case "receiver_report":
      return q.receiver_report(view.preset.receiverIssue[lang]);
  }
}

function answerText(s: Scenario, lang: Lang, names: Names): string {
  const a = PERSONALISE_COPY[lang].explorer.answers;
  const dur = (h: number) => formatDuration(h, lang);
  switch (s.id) {
    case "preloading": {
      const peak = s.excursions.reduce((p, e) => (Math.abs(e.peak) > Math.abs(p) ? e.peak : p), s.excursions[0]?.peak ?? 0);
      return a.preloading(dur(excursionHours(s, s.focus.from, s.focus.to)), fmtC(peak, lang), names.origin);
    }
    case "missed_connection":
      return a.missed_connection(names.hub, names.origin, dur(s.actualArrival - s.plannedArrival));
    case "transshipment_dwell":
      return a.transshipment_dwell(
        s.dwell?.at ? placeName(s.dwell.at, lang) : names.hub ?? names.dest,
        dur(s.dwell?.actual ?? 0),
        dur(s.dwell?.planned ?? 0),
        dur(excursionHours(s, s.focus.from, s.focus.to)),
      );
    case "receiver_report":
      return a.receiver_report(dur(excursionHours(s, s.focus.from, s.focus.to)), names.dest);
  }
}

function ReadingsTable({ scenario, names }: { scenario: Scenario; names: Names }) {
  const { lang } = useLang();
  const c = PERSONALISE_COPY[lang].explorer;
  const [lo, hi] = scenario.range;
  const nearest = (t: number) => scenario.readings.reduce((b, r) => (Math.abs(r.t - t) < Math.abs(b.t - t) ? r : b), scenario.readings[0]);
  const rows: Array<{ t: number; event: string; c: number }> = scenario.milestones.map((ms, i) => ({
    t: ms.t,
    event: `${i + 1}. ${milestoneLabel(ms, scenario.mode, lang, names)}`,
    c: nearest(ms.t).c,
  }));
  for (const e of scenario.excursions) {
    rows.push({ t: e.from, event: `${c.outside} ▲`, c: nearest(e.from).c });
    rows.push({ t: e.to, event: `${c.inRange} ▼`, c: nearest(e.to).c });
  }
  rows.sort((a, b) => a.t - b.t);
  return (
    <div className="max-h-[320px] overflow-y-auto rounded-[12px] border border-suply-black/10">
      <table className="w-full text-[13px]">
        <thead className="sticky top-0 bg-suply-off-white text-left text-suply-black/60">
          <tr>
            <th className="px-3 py-2 font-semibold">{c.col.time}</th>
            <th className="px-3 py-2 font-semibold">{c.col.event}</th>
            <th className="px-3 py-2 font-semibold text-right">{c.col.temp}</th>
            <th className="px-3 py-2 font-semibold">{c.col.status}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => {
            const out = r.c > hi || r.c < lo;
            return (
              <tr key={i} className="border-t border-suply-black/6">
                <td className="px-3 py-1.5 whitespace-nowrap text-suply-black/60">{clockLabel(r.t, lang)}</td>
                <td className="px-3 py-1.5">{r.event}</td>
                <td className="px-3 py-1.5 text-right tabular-nums">{r.c.toLocaleString(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</td>
                <td className="px-3 py-1.5 whitespace-nowrap">
                  {out ? (
                    <span className="inline-flex items-center gap-1 font-semibold" style={{ color: CRITICAL }}>
                      <AlertTriangle className="w-3 h-3" aria-hidden="true" /> {c.outRange}
                    </span>
                  ) : (
                    <span className="text-suply-black/55">{c.inRange}</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function ShipmentExplorer({ view }: { view: PersonalView }) {
  const { lang } = useLang();
  const c = PERSONALISE_COPY[lang].explorer;
  const { setLane } = usePersonalisation();
  const lane = view.lane;
  const ids = scenariosFor(view.mode);
  const [selected, setSelected] = React.useState<ScenarioId>("preloading");
  const [whole, setWhole] = React.useState(false);
  const [table, setTable] = React.useState(false);
  const current = ids.includes(selected) ? selected : ids[0];

  const names: Names = {
    origin: lane ? placeName(lane.origin, lang) : c.genericOrigin,
    dest: lane ? placeName(lane.destination, lang) : c.genericDest,
    hub: view.mode !== "road" && lane?.hub ? placeName(lane.hub, lang) : null,
  };
  const scenario = React.useMemo(() => buildScenario(current, lane, view.mode, view.preset), [current, lane, view.mode, view.preset]);
  const win: [number, number] = whole ? [0, scenario.total] : [Math.max(0, scenario.focus.from), Math.min(scenario.total, scenario.focus.to)];
  const outHours = excursionHours(scenario);
  const departed = scenario.milestones.find((m) => m.id === "departed")?.t ?? 0;
  const transit = scenario.actualArrival - departed;
  const late = scenario.actualArrival - scenario.plannedArrival;

  const laneNote = lane
    ? lane.illustrative
      ? c.laneIllustrative
      : lane.documented
        ? c.laneDocumented
        : c.laneResearched
    : null;
  const others = view.laneOptions.filter((l) => l.key !== lane?.key);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 mb-6">
        <span className="inline-flex items-center rounded-full bg-suply-black text-suply-white text-[11px] font-semibold uppercase tracking-wide px-3 py-1">
          {c.badge}
        </span>
        {laneNote && <span className="rounded-full bg-suply-black/6 text-suply-black/70 text-[12px] px-3 py-1">{laneNote}</span>}
        {names.hub && lane && (
          <span className="rounded-full bg-suply-black/6 text-suply-black/70 text-[12px] px-3 py-1">
            {lane.hubNamed ? c.hubDocumented(names.hub) : c.hubTypical(names.hub)}
          </span>
        )}
      </div>
      {others.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-8">
          <span className="text-[13px] text-suply-black/55 mr-1">{c.otherLanes}</span>
          {others.map((l) => (
            <button
              key={l.key}
              type="button"
              onClick={() => setLane(l.key)}
              className="rounded-full border border-suply-black/15 hover:border-suply-black/40 text-[13px] px-3 py-1 cursor-pointer"
            >
              → {destinationLabel(l, lang)}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Questions */}
        <div className="lg:col-span-4 flex flex-col gap-5">
          {[
            { label: c.groupShipment, items: ids.slice(0, 1) },
            { label: c.groupSituations, items: ids.slice(1) },
          ]
            .filter((g) => g.items.length)
            .map((g) => (
              <div key={g.label}>
                <p className="section-label text-suply-black/60 mb-2.5">{g.label}</p>
                <div className="flex flex-col gap-2">
                  {g.items.map((id) => {
                    const on = id === current;
                    return (
                      <button
                        key={id}
                        type="button"
                        aria-pressed={on}
                        onClick={() => {
                          setSelected(id);
                          setWhole(false);
                        }}
                        className={`text-left rounded-[14px] px-4 py-3.5 text-[15px] leading-[1.4] font-semibold transition-colors cursor-pointer ${
                          on ? "bg-suply-white border-2 border-suply-black" : "bg-suply-white/60 border-2 border-transparent hover:bg-suply-white"
                        }`}
                      >
                        {questionText(id, view, lang, names)}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
        </div>

        {/* Chart + answer */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          <div className="rounded-[20px] bg-suply-white p-4 sm:p-6">
            <div className="flex flex-wrap items-start gap-x-8 gap-y-3 mb-4">
              <div>
                <p className="text-[12px] text-suply-black/55">{c.transit}</p>
                <p className="font-semibold text-[16px]">{formatDuration(transit, lang)}</p>
                <p className="text-[12px] text-suply-black/55">{late > 6 ? c.arrivalLate(formatDuration(late, lang)) : c.onTime}</p>
              </div>
              <div>
                <p className="text-[12px] text-suply-black/55">{c.agreed(view.preset.range[0].toLocaleString(lang), view.preset.range[1].toLocaleString(lang))}</p>
                {outHours > 0 ? (
                  <p className="inline-flex items-center gap-1.5 font-semibold text-[16px]" style={{ color: CRITICAL }}>
                    <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                    {c.outside} · {formatDuration(outHours, lang)}
                  </p>
                ) : (
                  <p className="inline-flex items-center gap-1.5 font-semibold text-[16px]">
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    {c.inRange}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setTable((t) => !t)}
                className="ml-auto inline-flex items-center gap-1.5 text-[13px] text-suply-black/60 hover:text-suply-black cursor-pointer"
              >
                {table ? <LineChart className="w-4 h-4" aria-hidden="true" /> : <Table2 className="w-4 h-4" aria-hidden="true" />}
                {table ? c.chart : c.table}
              </button>
            </div>
            <JourneyStrip scenario={scenario} window={win} onReset={whole ? null : () => setWhole(true)} />
            {table ? <ReadingsTable scenario={scenario} names={names} /> : <TimelineChart scenario={scenario} window={win} names={names} />}
            <ol className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-[12px] text-suply-black/70">
              {scenario.milestones.map((ms, i) => (
                <li key={ms.id} className="flex gap-2">
                  <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-suply-black text-suply-white text-[9px] font-semibold shrink-0 mt-[1px]">{i + 1}</span>
                  <span>
                    {milestoneLabel(ms, scenario.mode, lang, names)} <span className="text-suply-black/45">· {clockLabel(ms.t, lang)}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div className="rounded-[20px] bg-suply-black text-suply-white p-5 sm:p-7">
            <span className="inline-block rounded-full bg-suply-white/12 text-suply-white/80 text-[11px] font-semibold uppercase tracking-wide px-2.5 py-0.5 mb-3">
              {c.exampleIncident}
            </span>
            <p className="font-semibold text-[16px] sm:text-[17px] mb-2">{questionText(current, view, lang, names)}</p>
            <p className="text-suply-white/75 text-[15px] leading-[1.65]">{answerText(scenario, lang, names)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function explorerHeadline(view: PersonalView, lang: Lang): string {
  const c = PERSONALISE_COPY[lang].explorer;
  const load = loadNoun(view, lang);
  if (!view.lane) return c.headlineNoLane(load);
  return c.headline(load, placeName(view.lane.origin, lang), placeName(view.lane.destination, lang));
}
