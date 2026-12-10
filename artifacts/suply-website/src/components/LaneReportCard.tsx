import { motion, useReducedMotion } from "framer-motion";
import { type Lane, type Mode } from "@/data/hubble-lanes";

// ─── SVG chart helpers ────────────────────────────────────────────────────────

// Excursions use the error state colour; ACCENT_DEEP is for text.
const ACCENT = "#ff7373";
const ACCENT_DEEP = "#b83232";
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
  origin:    "#070707",
  arrival:   "#070707",
  vessel:    "#e8e5e3",
  flight:    "#e8e5e3",
  port:      "#8c8988",
  tarmac:    "#8c8988",
  transit:   "#cac6c3",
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
  const reduced      = useReducedMotion();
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
    { label: "What",  value: lane.mode === "sea" ? "+3.8°C excursion · 14h above threshold" : "+4.2°C excursion · 3h 40m above threshold" },
    { label: "Where", value: whereNote },
    { label: "Who",   value: who },
    { label: "When",  value: "Claim pack generated · Filing window open" },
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
  const areaD   = `${pathD} L ${W} ${H} L 0 ${H} Z`;
  const dots    = chart.sparseDots
    ? chart.points.filter((_, i) => i % 2 === 0)
    : chart.points;

  // With reduced motion everything renders in its final state.
  const enter = (delay: number, duration = 0.5) =>
    reduced ? { duration: 0 } : { duration, delay, ease: [0.2, 0.8, 0.2, 1] as const };
  const from = <T,>(v: T) => (reduced ? false : v);

  return (
    <div className="w-full">
      <motion.div
        key={lane.id}
        initial={from({ opacity: 0, y: 14 })}
        animate={{ opacity: 1, y: 0 }}
        transition={enter(0, 0.6)}
        className="overflow-hidden rounded-[1.5rem] border border-gray-20 bg-white shadow-[0_30px_60px_-40px_rgb(7_7_7/0.35)]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-gray-10 px-5 py-5 md:px-6">
          <div className="min-w-0">
            <span className="mb-1 block text-[0.875rem] leading-snug text-gray-60">
              {cargo} · {lane.label}
            </span>
            <span className="mono block text-[0.9375rem] text-ink">{id}</span>
          </div>
          <div className="flex shrink-0 flex-col-reverse items-end gap-1.5 pt-0.5 sm:flex-row sm:items-center sm:gap-3">
            <span className="text-[0.75rem] text-gray-50 sm:text-[0.8125rem]">May 2026</span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-signal-soft px-2.5 py-1 text-[0.75rem] font-medium text-signal-deep">
              <svg viewBox="0 0 16 16" fill="none" aria-hidden className="h-3.5 w-3.5">
                <path d="m3 8.5 3.2 3.2L13 4.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" />
              </svg>
              Signed
            </span>
          </div>
        </div>

        {/* Cadence */}
        <div className="flex items-center gap-2 px-5 pt-4 md:px-6">
          <span className="h-1.5 w-1.5 rounded-full bg-signal" aria-hidden />
          <span className="text-[0.75rem] text-gray-50">{cadence}</span>
        </div>

        {/* What / where / who / when */}
        <dl className="grid grid-cols-1 gap-x-8 gap-y-4 border-b border-gray-10 px-5 pb-6 pt-4 sm:grid-cols-2 md:px-6">
          {answers.map(({ label, value }, i) => (
            <motion.div
              key={lane.id + "-a-" + label}
              initial={from({ opacity: 0, y: 6 })}
              animate={{ opacity: 1, y: 0 }}
              transition={enter(0.08 * i + 0.1, 0.45)}
            >
              <dt className="mb-0.5 text-[0.875rem] text-gray-50">{label}</dt>
              <dd className={`text-[0.9375rem] leading-snug ${label === "What" ? "text-error-deep" : "text-ink"}`}>{value}</dd>
            </motion.div>
          ))}
        </dl>

        {/* Temperature trace */}
        <div className="px-5 pt-5 md:px-6">
          <div className="mb-3 flex items-center justify-between gap-3">
            <span className="text-[0.875rem] font-medium text-ink">Temperature trace</span>
            <span className="inline-flex items-center gap-1.5 text-[0.6875rem] font-medium" style={{ color: ACCENT_DEEP }}>
              <span className="h-px w-4 border-t border-dashed" style={{ borderColor: ACCENT }} aria-hidden />
              1°C
            </span>
          </div>
          <div className="rounded-[1rem] bg-gray-2 px-3 pb-2 pt-3 ring-1 ring-inset ring-gray-10">
            <svg viewBox={`0 -4 ${W} ${H + 8}`} className="h-auto w-full" style={{ overflow: "visible" }} aria-hidden>
              <defs>
                <linearGradient id={`trace-fill-${lane.id}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#070707" stopOpacity="0.08" />
                  <stop offset="100%" stopColor="#070707" stopOpacity="0" />
                </linearGradient>
              </defs>
              <motion.rect
                key={lane.id + "-exc-rect"}
                x={excX1} y={-4} width={Math.max(0, excX2 - excX1)} height={threshY + 4}
                rx={4}
                fill={ACCENT}
                initial={from({ opacity: 0 })} animate={{ opacity: 0.16 }}
                transition={enter(0.55, 0.6)}
              />
              <line x1={0} y1={threshY} x2={W} y2={threshY} stroke={ACCENT} strokeWidth={1} strokeDasharray="4 3" />
              <motion.path
                key={lane.id + "-area"}
                d={areaD}
                fill={`url(#trace-fill-${lane.id})`}
                initial={from({ opacity: 0 })} animate={{ opacity: 1 }}
                transition={enter(0.7, 0.8)}
              />
              <motion.path
                key={lane.id + "-path"}
                d={pathD} fill="none"
                stroke="#070707" strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round"
                initial={from({ pathLength: 0 })} animate={{ pathLength: 1 }}
                transition={reduced ? { duration: 0 } : { duration: 1.2, ease: [0.65, 0, 0.35, 1] }}
              />
              {dots.map((p, i) => {
                const exc = p.v > chart.threshold;
                return (
                  <motion.circle
                    key={lane.id + "-dot-" + i}
                    cx={tx(p.t, chart.total)} cy={ty(p.v, chart.min, chart.max)} r={exc ? 3.2 : 2.6}
                    fill={exc ? ACCENT_DEEP : "#ffffff"}
                    stroke={exc ? ACCENT_DEEP : "#070707"}
                    strokeWidth={1.2}
                    initial={from({ opacity: 0 })} animate={{ opacity: 1 }}
                    transition={enter(0.2 + (p.t / chart.total) * 1.0, 0.2)}
                  />
                );
              })}
            </svg>
            <div className="mt-1.5 flex justify-between text-[0.6875rem] tabular-nums text-gray-50" aria-hidden>
              <span>0</span>
              <span>{Math.round(chart.total / 2)} {chart.unit}</span>
              <span>{chart.total} {chart.unit}</span>
            </div>
          </div>
        </div>

        {/* Journey bar */}
        <div className="px-5 pb-6 pt-5 md:px-6">
          <span className="mb-3 block text-[0.875rem] font-medium text-ink">Journey</span>

          {/* Colour-coded bar — proportional segments */}
          <div className="mb-4 flex gap-[3px]">
            {barSegs.map((s, i) => (
              <motion.div
                key={lane.id + "-bar-" + i}
                className="h-2.5 rounded-full"
                style={{ flex: s.pct, backgroundColor: KIND_COLOR[s.kind], originX: 0 }}
                initial={from({ scaleX: 0 })}
                animate={{ scaleX: 1 }}
                transition={enter(0.06 * i + 0.2, 0.5)}
              />
            ))}
          </div>

          {/* Legend — always readable, no truncation */}
          <ul className="flex flex-wrap gap-x-4 gap-y-2">
            {legendKinds.map((kind, i) => (
              <motion.li
                key={kind}
                className="flex items-center gap-1.5"
                initial={from({ opacity: 0 })}
                animate={{ opacity: 1 }}
                transition={enter(0.08 * i + 0.4, 0.35)}
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-full ring-1 ring-inset ring-ink/5"
                  style={{ backgroundColor: KIND_COLOR[kind] }}
                  aria-hidden
                />
                <span
                  className="text-[0.75rem]"
                  style={{ color: kind === "excursion" ? ACCENT_DEEP : "#474747" }}
                >
                  {KIND_LABEL[kind]}
                </span>
              </motion.li>
            ))}
          </ul>
        </div>
      </motion.div>

      <p className="mt-4 text-center text-[0.8125rem] text-gray-50">
        Sample arrival report. Real shipments produce real records.
      </p>
    </div>
  );
}
