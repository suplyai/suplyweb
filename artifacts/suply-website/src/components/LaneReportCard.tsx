import React from "react";
import { motion } from "framer-motion";
import { type Lane, type Mode } from "@/data/hubble-lanes";

// ─── SVG chart helpers ────────────────────────────────────────────────────────

const ACCENT = "#CC2200";
const W = 540, H = 76;

function tx(t: number, total: number) { return (t / total) * W; }
function ty(v: number, min: number, max: number) { return H - ((v - min) / (max - min)) * H; }
function toPath(pts: { t: number; v: number }[], total: number, min: number, max: number) {
  return pts.map((p, i) => `${i === 0 ? "M" : "L"} ${tx(p.t, total).toFixed(1)} ${ty(p.v, min, max).toFixed(1)}`).join(" ");
}

// ─── Illustrative chart data (one per mode) ───────────────────────────────────

const SEA_CHART = {
  points: [
    { t: 0, v: -0.5 }, { t: 1, v: -0.3 }, { t: 2, v: -0.6 },
    { t: 3, v: -0.5 }, { t: 4, v: -0.4 }, { t: 5, v: -0.3 },
    { t: 6, v: -0.5 }, { t: 7, v: -0.4 }, { t: 8, v: -0.3 },
    { t: 9, v: -0.2 }, { t: 10, v: 0.4 }, { t: 11, v: 1.9 },
    { t: 12, v: 3.1 }, { t: 12.5, v: 3.8 }, { t: 13, v: 3.4 },
    { t: 13.5, v: 2.0 }, { t: 14, v: 0.7 }, { t: 15, v: -0.2 }, { t: 16, v: -0.4 },
  ],
  total: 16, unit: "days", threshold: 1.0, min: -2, max: 6,
  excStart: 10.8, excEnd: 14.2, sparseDots: true,
};

const AIR_CHART = {
  points: [
    { t: 0, v: -0.5 }, { t: 1, v: -0.3 }, { t: 2, v: 0.2 },
    { t: 3, v: 1.6 }, { t: 4, v: 3.2 }, { t: 5, v: 4.2 },
    { t: 5.5, v: 3.9 }, { t: 6, v: 2.4 }, { t: 7, v: 0.5 },
    { t: 8, v: -0.3 }, { t: 10, v: -0.5 }, { t: 14, v: -0.4 },
    { t: 18, v: -0.5 }, { t: 22, v: -0.3 }, { t: 25, v: -0.4 }, { t: 28, v: -0.5 },
  ],
  total: 28, unit: "hrs", threshold: 1.0, min: -2, max: 6,
  excStart: 2.5, excEnd: 7, sparseDots: false,
};

// ─── Lookup tables ────────────────────────────────────────────────────────────

const CARGO: Record<string, string> = {
  "Peru":        "Asparagus",
  "Chile":       "Blueberries",
  "Ecuador":     "Bananas",
  "Colombia":    "Roses",
  "Kenya":       "Green Beans",
  "Brazil":      "Mangoes",
  "Argentina":   "Lemons",
  "Uruguay":     "Citrus",
  "Costa Rica":  "Pineapples",
  "Guatemala":   "Bananas",
  "Mexico":      "Avocados",
  // Road origins
  "Spain":       "Citrus",
  "Italy":       "Grapes",
  "Netherlands": "Flowers",
  "California":  "Strawberries",
  "Florida":     "Tomatoes",
  "Washington":  "Apples",
  "Culiacán":    "Avocados",
  "Michoacán":   "Avocados",
  "Sinaloa":     "Tomatoes",
};

const SEA_ID: Record<string, string> = {
  "Peru":       "CMDU 4452091",
  "Chile":      "MSCU 7892341",
  "Ecuador":    "HLXU 2314807",
  "Colombia":   "TCKU 8831254",
  "Kenya":      "CSNU 5529104",
  "Brazil":     "GESU 3341207",
  "Argentina":  "MSDU 9201843",
  "Uruguay":    "CMAU 7712091",
  "Costa Rica": "HLXU 4401832",
  "Guatemala":  "TCNU 6612091",
  "Mexico":     "MSCU 1194823",
};

const AIR_ID: Record<string, string> = {
  "Peru":       "AWB 230-84712934",
  "Chile":      "AWB 083-29471823",
  "Ecuador":    "AWB 020-51824731",
  "Colombia":   "AWB 083-12847634",
  "Kenya":      "AWB 074-92847312",
  "Brazil":     "AWB 020-83741928",
  "Argentina":  "AWB 073-64719283",
  "Mexico":     "AWB 083-72948312",
  "Costa Rica": "AWB 052-84712093",
  "Guatemala":  "AWB 020-74812934",
};

const SEA_WHERE: Record<string, string> = {
  "Europe":      "Pre-plug delay · Rotterdam terminal",
  "UK":          "Pre-plug delay · Felixstowe terminal",
  "USA":         "Pre-cooling failure · Miami cold store",
  "Hong Kong":   "Transshipment dwell · Kwai Tsing terminal",
  "China":       "Port clearance delay · Shanghai bonded zone",
  "South Korea": "Pre-cooling gap · Busan terminal",
  "Singapore":   "Transshipment dwell · PSA port",
};

const AIR_WHERE: Record<string, string> = {
  "Europe":      "Tarmac dwell · origin airport",
  "UK":          "Tarmac dwell · Heathrow cargo terminal",
  "USA":         "Tarmac dwell · Miami cargo ramp",
  "Hong Kong":   "Tarmac dwell · HKG cargo terminal",
  "China":       "Customs hold · PVG bonded terminal",
  "Japan":       "Tarmac dwell · Narita cargo terminal",
  "Singapore":   "Tarmac dwell · SIN cargo terminal",
  "South Korea": "Tarmac dwell · Incheon cargo terminal",
};

const ROAD_ID: Record<string, string> = {
  "Spain":       "CMR ES-2847-24",
  "Italy":       "CMR IT-5523-24",
  "Netherlands": "CMR NL-3312-24",
  "California":  "CMR US-8847-24",
  "Florida":     "CMR US-6631-24",
  "Washington":  "CMR US-9912-24",
  "Culiacán":    "CMR MX-7723-24",
  "Michoacán":   "CMR MX-4419-24",
  "Sinaloa":     "CMR MX-5581-24",
};

const ROAD_WHERE: Record<string, string> = {
  "France":      "Loading bay dwell · Rungis market cold store",
  "Netherlands": "Cross-dock delay · Rotterdam distribution hub",
  "Germany":     "Cold store gap · Frankfurt logistics zone",
  "UK":          "Border hold · Dover ferry terminal",
  "Poland":      "Distribution dwell · Warsaw cold chain hub",
  "New York":    "Cold store hold · Hunts Point terminal",
  "Chicago":     "Customs clearance delay · Laredo border crossing",
  "Los Angeles": "Customs clearance delay · Otay Mesa border crossing",
  "Texas":       "Distribution dwell · Dallas cold chain hub",
};

// ─── Segment type → colour ────────────────────────────────────────────────────

type SegKind = "origin" | "arrival" | "vessel" | "flight" | "port" | "tarmac" | "transit" | "excursion";

const KIND_COLOR: Record<SegKind, string> = {
  origin:    "hsl(0 0% 10%)",
  arrival:   "hsl(0 0% 10%)",
  vessel:    "hsl(0 0% 84%)",
  flight:    "hsl(0 0% 84%)",
  port:      "hsl(0 0% 68%)",
  tarmac:    "hsl(0 0% 68%)",
  transit:   "hsl(0 0% 76%)",
  excursion: ACCENT,
};

const KIND_LABEL: Record<SegKind, string> = {
  origin:    "Origin",
  arrival:   "Arrival",
  vessel:    "Vessel",
  flight:    "Flight",
  port:      "Port",
  tarmac:    "Tarmac",
  transit:   "Transit",
  excursion: "Excursion",
};

// ─── Segment label derivation ─────────────────────────────────────────────────

function deriveKind(label: string, connectivity: string, mode: Mode, isExcursion: boolean): SegKind {
  if (isExcursion) return "excursion";
  const l = label.toLowerCase();
  if (l.includes("origin")) return "origin";
  if (l.includes("destination")) return "arrival";
  if (l.includes("transit") || l.includes("transship") || l.includes("canal") || l.includes("call") || l.includes("hub")) return "transit";
  if (connectivity === "none") return mode === "sea" ? "vessel" : mode === "road" ? "transit" : "flight";
  return mode === "sea" ? "port" : mode === "road" ? "transit" : "tarmac";
}

// ─── Component ────────────────────────────────────────────────────────────────

export function LaneReportCard({ lane }: { lane: Lane }) {
  const chart      = lane.mode === "sea" ? SEA_CHART : AIR_CHART;

  // Origin key: road lanes use city names like "Culiacán" — strip to first word for CARGO lookup
  const originKey  = lane.origin.split("(")[0].trim();
  const cargo      = CARGO[originKey] ?? CARGO[lane.origin] ?? "Produce";

  const id         = lane.mode === "sea"
    ? (SEA_ID[lane.origin]  ?? "MSCU 0000000")
    : lane.mode === "road"
    ? (ROAD_ID[originKey]   ?? ROAD_ID[lane.origin] ?? "CMR 000-00000000")
    : (AIR_ID[lane.origin]  ?? "AWB 000-00000000");

  const whereNote  = lane.mode === "sea"
    ? (SEA_WHERE[lane.destination] ?? "Pre-plug delay · destination terminal")
    : lane.mode === "road"
    ? (ROAD_WHERE[lane.destination] ?? "Cold store dwell · destination distribution hub")
    : (AIR_WHERE[lane.destination] ?? "Tarmac dwell · destination cargo terminal");

  const who = lane.mode === "road"
    ? "Haulier / warehouse operator · SLA breach documented"
    : "Terminal operator · SLA breach documented";

  const answers = [
    { label: "WHAT",  value: lane.mode === "sea" ? "+3.8°C excursion · 14h above threshold" : "+4.2°C excursion · 3h 40m above threshold" },
    { label: "WHERE", value: whereNote },
    { label: "WHO",   value: who },
    { label: "WHEN",  value: "Claim pack generated · Filing window open" },
  ];

  // Checkpoint count from non-silent segments
  const nonSilentSegs    = lane.segments.filter(s => s.connectivity !== "none");
  const checkInCount     = Math.max(nonSilentSegs.flatMap(s => s.markerPoints).length, nonSilentSegs.length);
  const cadence          = lane.mode === "sea"
    ? `Milestone-based · ${checkInCount} checkpoint${checkInCount !== 1 ? "s" : ""} · ${lane.totalDuration.replace("~", "")}`
    : `Near-live · ${Math.max(checkInCount * 3, 8)} check-ins · ${lane.totalDuration.replace("~", "")}`;

  // Build journey bar segments
  const totalHrs = lane.segments.reduce((s, seg) => s + seg.durationHours, 0);

  // Pick the last "low" non-final segment as the highlighted excursion moment
  const lowIdxs  = lane.segments
    .map((s, i) => ({ s, i }))
    .filter(({ s, i }) => s.connectivity === "low" && i < lane.segments.length - 1);
  const excIdx   = lowIdxs.length > 0 ? lowIdxs[lowIdxs.length - 1].i : -1;

  const rawSegs  = lane.segments.map((seg, i) => ({
    kind: deriveKind(seg.label, seg.connectivity, lane.mode, i === excIdx),
    pct:  (seg.durationHours / totalHrs) * 100,
  }));

  // Merge consecutive same-kind segments
  const barSegs  = rawSegs.reduce<{ kind: SegKind; pct: number }[]>((acc, seg) => {
    const prev = acc[acc.length - 1];
    if (prev && prev.kind === seg.kind) {
      prev.pct += seg.pct;
    } else {
      acc.push({ ...seg });
    }
    return acc;
  }, []);

  // Legend: unique kinds in order, deduped
  const legendKinds = barSegs.reduce<SegKind[]>((acc, s) => {
    if (!acc.includes(s.kind)) acc.push(s.kind);
    return acc;
  }, []);

  // SVG values
  const threshY = ty(chart.threshold, chart.min, chart.max);
  const excX1   = tx(chart.excStart, chart.total);
  const excX2   = tx(chart.excEnd,   chart.total);
  const pathD   = toPath(chart.points, chart.total, chart.min, chart.max);
  const dots    = chart.sparseDots
    ? chart.points.filter((_, i) => i % 2 === 0)
    : chart.points;

  return (
    <div className="w-full">
      <motion.div
        key={lane.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
        className="bg-suply-white border border-suply-black/[0.08] rounded-[20px] overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-start justify-between px-6 py-5 border-b border-suply-black/[0.06]">
          <div>
            <span className="font-display font-medium text-[10px] tracking-[0.12em] uppercase text-suply-black/38 block mb-1">
              {cargo} · {lane.label}
            </span>
            <span className="font-sans font-semibold text-[15px] text-suply-black tracking-tight">{id}</span>
          </div>
          <div className="flex items-center gap-3 flex-shrink-0 pt-0.5">
            <span className="font-sans text-[12px] text-suply-black/38">May 2026</span>
            <span className="bg-suply-mint rounded-full px-3 py-1 font-display font-medium text-[10px] tracking-[0.08em] uppercase text-suply-black whitespace-nowrap">
              Signed
            </span>
          </div>
        </div>

        {/* Cadence */}
        <div className="px-6 pt-3 pb-1">
          <span className="font-sans text-[11px] text-suply-black/38">{cadence}</span>
        </div>

        {/* WHAT / WHERE / WHO / WHEN */}
        <div className="px-6 pt-4 pb-6 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-5 border-b border-suply-black/[0.06]">
          {answers.map(({ label, value }, i) => (
            <motion.div
              key={lane.id + "-a-" + label}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: 0.07 * i + 0.05 }}
            >
              <span className="font-sans font-medium text-[11px] uppercase text-suply-black/40 block mb-1">{label}</span>
              <span className="font-sans font-semibold text-[14px] sm:text-[15px] text-suply-black leading-snug">{value}</span>
            </motion.div>
          ))}
        </div>

        {/* Temperature trace */}
        <div className="px-6 pt-5 pb-2">
          <span className="font-sans font-medium text-[11px] uppercase text-suply-black/40 block mb-4">TEMPERATURE TRACE</span>
          <svg viewBox={`0 0 ${W} ${H + 18}`} className="w-full h-auto" style={{ overflow: "visible" }}>
            <motion.rect
              key={lane.id + "-exc-rect"}
              x={excX1} y={0} width={Math.max(0, excX2 - excX1)} height={threshY}
              fill={ACCENT}
              initial={{ opacity: 0 }} animate={{ opacity: 0.08 }}
              transition={{ duration: 0.6, delay: 0.55 }}
            />
            <line x1={0} y1={threshY} x2={W} y2={threshY} stroke={ACCENT} strokeWidth={1} strokeDasharray="4 3" opacity={0.45} />
            <text x={2} y={threshY - 4} fontSize={8} fill={ACCENT} opacity={0.6} fontFamily="Inter, sans-serif" fontWeight={500}>1°C</text>
            <motion.path
              key={lane.id + "-path"}
              d={pathD} fill="none"
              stroke="hsl(0 0% 4%)" strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round"
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
              transition={{ duration: 1.1, ease: "easeInOut" }}
            />
            {dots.map((p, i) => {
              const exc = p.v > chart.threshold;
              return (
                <motion.circle
                  key={lane.id + "-dot-" + i}
                  cx={tx(p.t, chart.total)} cy={ty(p.v, chart.min, chart.max)} r={2.5}
                  fill={exc ? ACCENT : "white"}
                  stroke={exc ? ACCENT : "hsl(0 0% 4%)"}
                  strokeWidth={1}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  transition={{ duration: 0.2, delay: 0.2 + (p.t / chart.total) * 1.0 }}
                />
              );
            })}
            <text x={0}        y={H + 14} fontSize={8.5} fill="hsl(0 0% 4% / 0.35)" fontFamily="Inter, sans-serif">0</text>
            <text x={W / 2 - 6} y={H + 14} fontSize={8.5} fill="hsl(0 0% 4% / 0.35)" fontFamily="Inter, sans-serif">{Math.round(chart.total / 2)} {chart.unit}</text>
            <text x={W - 24}   y={H + 14} fontSize={8.5} fill="hsl(0 0% 4% / 0.35)" fontFamily="Inter, sans-serif">{chart.total} {chart.unit}</text>
          </svg>
        </div>

        {/* Journey bar */}
        <div className="px-6 pt-3 pb-6">
          <span className="font-sans font-medium text-[11px] uppercase text-suply-black/40 block mb-3">JOURNEY</span>

          {/* Colour-coded bar — proportional segments */}
          <div className="flex gap-[3px] mb-4">
            {barSegs.map((s, i) => (
              <motion.div
                key={lane.id + "-bar-" + i}
                className="h-[12px] rounded-full"
                style={{ flex: s.pct, backgroundColor: KIND_COLOR[s.kind] }}
                initial={{ scaleX: 0, originX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.35, delay: 0.06 * i, ease: "easeOut" }}
              />
            ))}
          </div>

          {/* Legend — always readable, no truncation */}
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            {legendKinds.map((kind, i) => (
              <motion.div
                key={kind}
                className="flex items-center gap-1.5"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.25, delay: 0.08 * i + 0.3 }}
              >
                <span
                  className="w-[10px] h-[10px] rounded-full flex-shrink-0"
                  style={{ backgroundColor: KIND_COLOR[kind] }}
                />
                <span
                  className="font-sans font-medium text-[11px] uppercase"
                  style={{ color: kind === "excursion" ? ACCENT : "hsl(0 0% 4% / 0.55)" }}
                >
                  {KIND_LABEL[kind]}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>

      <p className="text-center font-sans text-[12px] text-suply-black/38 mt-5 mb-4">
        Sample arrival report. Real shipments produce real records.
      </p>
    </div>
  );
}
