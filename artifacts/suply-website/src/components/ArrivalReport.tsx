import React, { useState, useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLang } from "../i18n/LangContext";

const ACCENT = "#CC2200";
const W = 540;
const H = 76;

function tx(t: number, total: number): number { return (t / total) * W; }
function ty(v: number, min: number, max: number): number { return H - ((v - min) / (max - min)) * H; }

function toPathD(points: { t: number; v: number }[], total: number, min: number, max: number): string {
  return points.map((p, i) => {
    const x = tx(p.t, total).toFixed(1);
    const y = ty(p.v, min, max).toFixed(1);
    return `${i === 0 ? "M" : "L"} ${x} ${y}`;
  }).join(" ");
}

interface ModeData {
  key: string; id: string; route: string; cargo: string; date: string; cadence: string;
  answers: { label: string; value: string }[];
  points: { t: number; v: number }[];
  total: number; unit: string; threshold: number; min: number; max: number;
  excStart: number; excEnd: number;
  segments: { label: string; pct: number; on?: boolean }[];
  sparseDots?: boolean;
}

const AIR_DATA: ModeData = {
  key: "air", id: "AWB 083-12847634", route: "Bogotá → Amsterdam",
  cargo: "Roses", date: "03 May 2026", cadence: "Near-live · 18 check-ins · 28 hours",
  answers: [
    { label: "WHAT", value: "+4.2°C excursion · 3h 40m above threshold" },
    { label: "WHERE", value: "Tarmac dwell · El Dorado Airport, origin" },
    { label: "WHO", value: "Ground handler · SLA breach documented" },
    { label: "WHEN", value: "Claim pack generated · Filing window open" },
  ],
  points: [
    { t: 0, v: -0.5 }, { t: 1, v: -0.3 }, { t: 2, v: 0.2 },
    { t: 3, v: 1.6 }, { t: 4, v: 3.2 }, { t: 5, v: 4.2 },
    { t: 5.5, v: 3.9 }, { t: 6, v: 2.4 }, { t: 7, v: 0.5 },
    { t: 8, v: -0.3 }, { t: 10, v: -0.5 }, { t: 14, v: -0.4 },
    { t: 18, v: -0.5 }, { t: 22, v: -0.3 }, { t: 25, v: -0.4 }, { t: 28, v: -0.5 },
  ],
  total: 28, unit: "hrs", threshold: 1.0, min: -2, max: 6,
  excStart: 2.5, excEnd: 7,
  segments: [
    { label: "Origin", pct: 10 }, { label: "Tarmac", pct: 22, on: true },
    { label: "Flight", pct: 38 }, { label: "Tarmac", pct: 15 }, { label: "Delivery", pct: 15 },
  ],
};

const OCEAN_DATA: ModeData = {
  key: "ocean", id: "MSCU 7892341", route: "San Vicente → Aarhus",
  cargo: "Blueberries", date: "28 Apr 2026", cadence: "Milestone-based · 8 checkpoints · 16 days",
  answers: [
    { label: "WHAT", value: "+3.8°C excursion · 14h above threshold" },
    { label: "WHERE", value: "Pre-plug delay · Rotterdam terminal" },
    { label: "WHO", value: "Terminal operator · SLA breach documented" },
    { label: "WHEN", value: "Claim pack generated · Filing window open" },
  ],
  points: [
    { t: 0, v: -0.5 }, { t: 1, v: -0.3 }, { t: 2, v: -0.6 },
    { t: 3, v: -0.5 }, { t: 4, v: -0.4 }, { t: 5, v: -0.3 },
    { t: 6, v: -0.5 }, { t: 7, v: -0.4 }, { t: 8, v: -0.3 },
    { t: 9, v: -0.2 }, { t: 10, v: 0.4 }, { t: 11, v: 1.9 },
    { t: 12, v: 3.1 }, { t: 12.5, v: 3.8 }, { t: 13, v: 3.4 },
    { t: 13.5, v: 2.0 }, { t: 14, v: 0.7 }, { t: 15, v: -0.2 }, { t: 16, v: -0.4 },
  ],
  total: 16, unit: "days", threshold: 1.0, min: -2, max: 6,
  excStart: 10.8, excEnd: 14.2,
  segments: [
    { label: "Origin", pct: 12 }, { label: "Vessel", pct: 35 },
    { label: "Transhipment", pct: 16 }, { label: "Pre-plug", pct: 22, on: true }, { label: "Arrival", pct: 15 },
  ],
  sparseDots: true,
};

function TempChart({ d, animKey, unit }: { d: ModeData; animKey: string; unit: string }) {
  const threshY = ty(d.threshold, d.min, d.max);
  const excX1 = tx(d.excStart, d.total);
  const excX2 = tx(d.excEnd, d.total);
  const dotsToShow = d.sparseDots ? d.points.filter((p, i) => i % 2 === 0 || p.v > d.threshold) : d.points;
  const pathD = toPathD(d.points, d.total, d.min, d.max);

  return (
    <svg viewBox={`0 0 ${W} ${H + 18}`} className="w-full h-auto" style={{ overflow: "visible" }}>
      <motion.rect
        key={animKey + "-exc"}
        x={excX1} y={0} width={Math.max(0, excX2 - excX1)} height={threshY}
        fill={ACCENT}
        initial={{ opacity: 0 }} animate={{ opacity: 0.08 }} transition={{ duration: 0.6, delay: 0.55 }}
      />
      <line x1={0} y1={threshY} x2={W} y2={threshY} stroke={ACCENT} strokeWidth={1} strokeDasharray="4 3" opacity={0.45} />
      <text x={2} y={threshY - 4} fontSize={8} fill={ACCENT} opacity={0.6} fontFamily="Inter, sans-serif" fontWeight={500}>1°C</text>
      <motion.path
        key={animKey + "-line"}
        d={pathD}
        fill="none"
        stroke="hsl(0 0% 4%)"
        strokeWidth={1.5}
        strokeLinejoin="round"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.1, ease: "easeInOut" }}
      />
      {dotsToShow.map((p, i) => {
        const cx = tx(p.t, d.total);
        const cy = ty(p.v, d.min, d.max);
        const excursion = p.v > d.threshold;
        const approxProgress = p.t / d.total;
        return (
          <motion.circle
            key={animKey + "-dot-" + i}
            cx={cx} cy={cy} r={2.5}
            fill={excursion ? ACCENT : "white"}
            stroke={excursion ? ACCENT : "hsl(0 0% 4%)"}
            strokeWidth={1}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2, delay: 0.2 + approxProgress * 1.0 }}
          />
        );
      })}
      <text x={0} y={H + 14} fontSize={8.5} fill="hsl(0 0% 4% / 0.35)" fontFamily="Inter, sans-serif">0</text>
      <text x={W / 2 - 6} y={H + 14} fontSize={8.5} fill="hsl(0 0% 4% / 0.35)" fontFamily="Inter, sans-serif">{Math.round(d.total / 2)} {unit}</text>
      <text x={W - 24} y={H + 14} fontSize={8.5} fill="hsl(0 0% 4% / 0.35)" fontFamily="Inter, sans-serif">{d.total} {unit}</text>
    </svg>
  );
}

function JourneyBar({ segs, animKey }: { segs: ModeData["segments"]; animKey: string }) {
  return (
    <div className="flex gap-1.5">
      {segs.map((s, i) => (
        <div key={i} className="flex flex-col gap-1.5 min-w-0" style={{ flex: s.pct }}>
          <motion.div
            key={animKey + "-seg-" + i}
            className="h-[7px] rounded-full"
            style={{ backgroundColor: s.on ? ACCENT : "hsl(0 0% 4% / 0.10)" }}
            initial={{ scaleX: 0, originX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.35, delay: 0.08 * i, ease: "easeOut" }}
          />
          <motion.span
            key={animKey + "-seglabel-" + i}
            className="font-sans font-medium text-[11px] uppercase leading-none truncate"
            style={{ color: s.on ? ACCENT : "hsl(0 0% 4% / 0.40)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.08 * i + 0.2 }}
          >
            {s.label}
          </motion.span>
        </div>
      ))}
    </div>
  );
}

export function ArrivalReport() {
  const { t } = useLang();
  const ar = t.arrivalReport;
  const [mode, setMode] = useState<"ocean" | "air">("ocean");
  const [manualMode, setManualMode] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const cycleRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const d = mode === "ocean" ? OCEAN_DATA : AIR_DATA;

  const dText = {
    cadence: mode === "ocean" ? ar.oceanCadence : ar.airCadence,
    unit:    mode === "ocean" ? ar.oceanUnit    : ar.airUnit,
    answers: [
      { label: ar.whatLabel,  value: mode === "ocean" ? ar.oceanWhat  : ar.airWhat  },
      { label: ar.whereLabel, value: mode === "ocean" ? ar.oceanWhere : ar.airWhere },
      { label: ar.whoLabel,   value: mode === "ocean" ? ar.oceanWho   : ar.airWho   },
      { label: ar.whenLabel,  value: mode === "ocean" ? ar.oceanWhen  : ar.airWhen  },
    ],
    segments: d.segments.map((seg, i) => ({
      ...seg,
      label: (mode === "ocean" ? ar.oceanSegments : ar.airSegments)[i] ?? seg.label,
    })),
  };

  useEffect(() => {
    if (manualMode) return;

    const startCycle = () => {
      if (cycleRef.current) clearInterval(cycleRef.current);
      cycleRef.current = setInterval(() => {
        setMode(m => m === "ocean" ? "air" : "ocean");
      }, 4200);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          startCycle();
        } else {
          if (cycleRef.current) clearInterval(cycleRef.current);
        }
      },
      { threshold: 0.4 }
    );

    if (containerRef.current) observer.observe(containerRef.current);
    return () => {
      observer.disconnect();
      if (cycleRef.current) clearInterval(cycleRef.current);
    };
  }, [manualMode]);

  const handleTabClick = (m: "ocean" | "air") => {
    setManualMode(true);
    setMode(m);
    if (cycleRef.current) clearInterval(cycleRef.current);
  };

  return (
    <div ref={containerRef} className="w-full mx-auto">
      <div className="flex justify-center mb-8">
        <div className="inline-flex items-center bg-suply-white border border-suply-black/[0.08] rounded-full p-1 gap-1">
          {(["ocean", "air"] as const).map((m) => (
            <button key={m} onClick={() => handleTabClick(m)}
              className={`px-4 py-1.5 rounded-full font-sans text-[13px] font-medium transition-all duration-200 cursor-pointer outline-none ${mode === m ? "bg-suply-black text-suply-white" : "text-suply-black/45 hover:text-suply-black/70"}`}>
              {m === "ocean" ? ar.ocean : ar.air}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={mode} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.22 }}
          className="bg-suply-white border border-suply-black/[0.08] rounded-[20px] overflow-hidden">
          <div className="flex items-start justify-between px-6 py-5 border-b border-suply-black/[0.06]">
            <div>
              <span className="font-display font-medium text-[10px] tracking-[0.12em] uppercase text-suply-black/38 block mb-1">
                {d.cargo} · {d.route}
              </span>
              <span className="font-sans font-semibold text-[15px] text-suply-black tracking-tight">{d.id}</span>
            </div>
            <div className="flex items-center gap-3 pt-0.5">
              <span className="font-sans text-[12px] text-suply-black/38">{d.date}</span>
              <motion.span
                key={mode + "-badge"}
                className="bg-suply-mint rounded-full px-3 py-1 font-display font-medium text-[10px] tracking-[0.08em] uppercase text-suply-black"
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.1, type: "spring", stiffness: 260, damping: 20 }}
              >
                {ar.signed}
              </motion.span>
            </div>
          </div>

          <div className="px-6 pt-3 pb-1">
            <span className="font-sans text-[11px] text-suply-black/38">{dText.cadence}</span>
          </div>

          <div className="px-6 pt-4 pb-6 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-5 border-b border-suply-black/[0.06]">
            {dText.answers.map(({ label, value }, i) => (
              <motion.div
                key={mode + "-answer-" + label}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, delay: 0.06 * i + 0.05 }}
              >
                <span className="font-sans font-medium text-[11px] uppercase text-suply-black/40 block mb-1">{label}</span>
                <span className="font-sans font-semibold text-[14px] sm:text-[15px] text-suply-black leading-snug">{value}</span>
              </motion.div>
            ))}
          </div>

          <div className="px-6 pt-5 pb-2">
            <span className="font-sans font-medium text-[11px] uppercase text-suply-black/40 block mb-4">{ar.temperatureTrace}</span>
            <TempChart d={d} animKey={mode} unit={dText.unit} />
          </div>

          <div className="px-6 pt-3 pb-6">
            <span className="font-sans font-medium text-[11px] uppercase text-suply-black/40 block mb-3">{ar.journey}</span>
            <JourneyBar segs={dText.segments} animKey={mode} />
          </div>
        </motion.div>
      </AnimatePresence>

      <p className="text-center font-sans text-[12px] text-suply-black/38 mt-5">{ar.sampleNote}</p>
    </div>
  );
}
