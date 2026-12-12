/*
 * Drawn illustrations for the three identifiers on How it works: where the
 * container number sits on a reefer's doors (or the number on an air waybill),
 * the Suply ID on the back of the device, and the commodity with the basic
 * conditions it needs. Each pairs the object with a card that reads out what
 * Suply takes from it. Decorative: the step list beside it carries the words.
 */
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

type Lang = "en" | "es";
export type Commodity = "roses" | "blueberries" | "avocados";

const INK = "#070707";
/** A valid ISO 6346 number: owner RFC, reefer category U, serial 204183, check digit 2. */
const CONTAINER = { owner: "RFCU", serial: "204183", check: "2", type: "45R1" };
/** An air waybill: airline prefix, serial and its mod-7 check digit. */
const AWB = { prefix: "729", serial: "2041 837", check: "0" };
const DEVICE_ID = "7K4Q-2041";

const COPY = {
  en: {
    container: "Container number",
    reefer: "Reefer, 40 ft high cube",
    awb: "Air waybill",
    awbSub: "Bogotá → Amsterdam, via Miami",
    suplyId: "Suply ID",
    paired: "Paired with",
    temperature: "Temperature",
    humidity: "Humidity",
    names: { roses: "Cut roses", blueberries: "Blueberries", avocados: "Hass avocado" },
  },
  es: {
    container: "Número de contenedor",
    reefer: "Reefer, 40 pies high cube",
    awb: "Guía aérea",
    awbSub: "Bogotá → Ámsterdam, vía Miami",
    suplyId: "ID de Suply",
    paired: "Vinculado a",
    temperature: "Temperatura",
    humidity: "Humedad",
    names: { roses: "Rosas cortadas", blueberries: "Arándanos", avocados: "Aguacate Hass" },
  },
} as const;

export interface CommoditySpec {
  temp: string;
  rh: string;
  spike: string;
  risk: string;
}

/** Signal corner brackets that draw in around a box, as if the number were being read. */
function Brackets({ x, y, w, h, delay = 0.35 }: { x: number; y: number; w: number; h: number; delay?: number }) {
  const reduced = useReducedMotion();
  const k = Math.min(7, w / 4, h / 2.5);
  const d = [
    `M${x} ${y + k}V${y}H${x + k}`,
    `M${x + w - k} ${y}H${x + w}V${y + k}`,
    `M${x + w} ${y + h - k}V${y + h}H${x + w - k}`,
    `M${x + k} ${y + h}H${x}V${y + h - k}`,
  ].join("");
  return (
    <motion.path
      d={d}
      fill="none"
      stroke="var(--color-signal)"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      initial={reduced ? false : { pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 1 }}
      transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
    />
  );
}

/** The rear of a reefer container: flat doors, four locking bars, and the number on the right-hand door. */
function ContainerDoor() {
  const bars = [30, 108, 132, 210];
  return (
    <svg viewBox="0 0 240 290" className="h-full w-full" aria-hidden="true">
      <ellipse cx="120" cy="281" rx="104" ry="6" fill={INK} opacity="0.08" />
      {/* Frame, header and sill */}
      <rect x="10" y="8" width="220" height="266" rx="4" fill="#d9ddda" stroke={INK} strokeWidth="1.4" />
      <rect x="10" y="8" width="220" height="16" rx="3" fill="#c8cec9" stroke={INK} strokeWidth="1.2" />
      <rect x="10" y="258" width="220" height="16" rx="3" fill="#c8cec9" stroke={INK} strokeWidth="1.2" />
      {[
        [10, 8],
        [208, 8],
        [10, 260],
        [208, 260],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <rect x={x} y={y} width="22" height="14" rx="2" fill="#b9c0bb" stroke={INK} strokeWidth="1.2" />
          <rect x={x + 7} y={y + 4} width="8" height="6" rx="1.5" fill={INK} opacity="0.7" />
        </g>
      ))}
      {/* Doors, with their gaskets */}
      {[20, 122].map((x) => (
        <g key={x}>
          <rect x={x} y="24" width="98" height="234" fill="#f1f3f1" stroke={INK} strokeWidth="1.2" />
          <rect x={x + 4} y="28" width="90" height="226" fill="none" stroke="#c3c9c4" strokeWidth="1" />
        </g>
      ))}
      {/* Locking bars, guides, cam keepers and handles */}
      {bars.map((x, i) => (
        <g key={x}>
          <rect x={x - 2.5} y="27" width="5" height="228" rx="2.5" fill="#a3aba5" stroke={INK} strokeWidth="1" />
          {[30, 248].map((y) => (
            <rect key={y} x={x - 6} y={y - 3} width="12" height="8" rx="2" fill="#8f9892" stroke={INK} strokeWidth="1" />
          ))}
          {[96, 196].map((y) => (
            <rect key={y} x={x - 5} y={y} width="10" height="6" rx="1.5" fill="#c3c9c4" stroke={INK} strokeWidth="0.9" />
          ))}
          <rect
            x={i % 2 ? x - 24 : x}
            y="164"
            width="24"
            height="6"
            rx="3"
            fill="#8f9892"
            stroke={INK}
            strokeWidth="1"
          />
        </g>
      ))}
      {/* The plate on the left door, and the weights on the right */}
      <rect x="54" y="208" width="30" height="20" rx="2" fill="#dde1de" stroke={INK} strokeWidth="0.9" />
      {[213, 218, 223].map((y) => (
        <rect key={y} x="58" y={y} width={y === 223 ? 14 : 22} height="2" rx="1" fill={INK} opacity="0.35" />
      ))}
      {[78, 84, 90].map((y, i) => (
        <rect key={y} x="160" y={y} width={[30, 24, 28][i]} height="2.4" rx="1.2" fill={INK} opacity="0.4" />
      ))}
      {/* The number, owner code first, check digit boxed, size and type beneath */}
      <text x="141" y="47" fontSize="9" fontWeight="700" textLength="51" lengthAdjust="spacingAndGlyphs" fill={INK}>
        {CONTAINER.owner} {CONTAINER.serial}
      </text>
      <rect x="195" y="38.5" width="8.5" height="10.5" fill="none" stroke={INK} strokeWidth="0.9" />
      <text x="197" y="46.8" fontSize="8.6" fontWeight="700" fill={INK}>
        {CONTAINER.check}
      </text>
      <text x="141" y="60" fontSize="8" fontWeight="700" textLength="20" lengthAdjust="spacingAndGlyphs" fill={INK}>
        {CONTAINER.type}
      </text>
      <Brackets x={137} y={34} w={70} h={32} />
    </svg>
  );
}

/** An air waybill, its number in the top corner. */
function AirWaybill() {
  return (
    <svg viewBox="0 0 240 290" className="h-full w-full" aria-hidden="true">
      <ellipse cx="120" cy="281" rx="96" ry="6" fill={INK} opacity="0.08" />
      <g transform="rotate(-3 120 145)">
        <rect x="22" y="12" width="196" height="262" rx="6" fill="#fff" stroke={INK} strokeWidth="1.4" />
        <rect x="22" y="12" width="196" height="40" rx="6" fill="#eef1ef" stroke={INK} strokeWidth="1.2" />
        <text x="34" y="30" fontSize="8" fontWeight="600" fill={INK} opacity="0.55">
          AIR WAYBILL
        </text>
        <text x="34" y="44" fontSize="11" fontWeight="700" letterSpacing="0.5" fill={INK}>
          {AWB.prefix}-{AWB.serial}
          {AWB.check}
        </text>
        <Brackets x={29} y={33} w={104} h={16} />
        {/* Boxes and lines of the form */}
        {[64, 108, 152].map((y) => (
          <g key={y}>
            <rect x="32" y={y} width="84" height="36" rx="2" fill="none" stroke="#c3c9c4" strokeWidth="1" />
            <rect x="124" y={y} width="84" height="36" rx="2" fill="none" stroke="#c3c9c4" strokeWidth="1" />
            <rect x="38" y={y + 8} width="44" height="3" rx="1.5" fill={INK} opacity="0.35" />
            <rect x="38" y={y + 18} width="64" height="3" rx="1.5" fill={INK} opacity="0.2" />
            <rect x="130" y={y + 8} width="38" height="3" rx="1.5" fill={INK} opacity="0.35" />
            <rect x="130" y={y + 18} width="58" height="3" rx="1.5" fill={INK} opacity="0.2" />
          </g>
        ))}
        <rect x="32" y="198" width="176" height="56" rx="2" fill="none" stroke="#c3c9c4" strokeWidth="1" />
        {[208, 218, 228, 238].map((y, i) => (
          <rect key={y} x="38" y={y} width={[150, 120, 136, 90][i]} height="3" rx="1.5" fill={INK} opacity="0.2" />
        ))}
        {/* Barcode */}
        {Array.from({ length: 26 }, (_, i) => (
          <rect key={i} x={146 + i * 2.3} y="20" width={i % 3 ? 1 : 1.8} height="22" fill={INK} opacity="0.75" />
        ))}
      </g>
    </svg>
  );
}

/** A deterministic 21 × 21 pattern that reads as a QR code. */
function qrCells() {
  const cells: [number, number][] = [];
  const finder = (r: number, c: number) => {
    const inBox = (r0: number, c0: number) => r >= r0 && r < r0 + 7 && c >= c0 && c < c0 + 7;
    return inBox(0, 0) || inBox(0, 14) || inBox(14, 0);
  };
  for (let r = 0; r < 21; r++) {
    for (let c = 0; c < 21; c++) {
      if (finder(r, c)) continue;
      if ((r * 7 + c * 13 + ((r * c) % 5)) % 3 === 0) cells.push([r, c]);
    }
  }
  return cells;
}
const QR = qrCells();

/** The back of the Suply device: its label, with a QR code and the ID printed beneath. */
function DeviceBack() {
  const s = 2.6;
  const x0 = 72.7;
  const y0 = 92;
  const finders = [
    [0, 0],
    [0, 14],
    [14, 0],
  ];
  return (
    <svg viewBox="0 0 200 290" className="h-full w-full" aria-hidden="true">
      <ellipse cx="100" cy="281" rx="64" ry="6" fill={INK} opacity="0.08" />
      <rect x="40" y="10" width="120" height="264" rx="56" fill="#fff" stroke={INK} strokeWidth="1.4" />
      <rect x="47" y="17" width="106" height="250" rx="50" fill="none" stroke="#e1e4e2" strokeWidth="1.2" />
      {/* The label */}
      <rect x="58" y="62" width="84" height="164" rx="12" fill="#f3f4f3" stroke="#d3d8d4" strokeWidth="1" />
      <text x="100" y="80" fontSize="9" fontWeight="800" letterSpacing="0.8" textAnchor="middle" fill={INK}>
        SUPLY
      </text>
      <rect x={x0 - 3} y={y0 - 3} width={21 * s + 6} height={21 * s + 6} rx="3" fill="#fff" />
      {QR.map(([r, c]) => (
        <rect key={`${r}-${c}`} x={x0 + c * s} y={y0 + r * s} width={s} height={s} fill={INK} />
      ))}
      {finders.map(([r, c]) => (
        <g key={`${r}-${c}`}>
          <rect x={x0 + c * s + s / 2} y={y0 + r * s + s / 2} width={6 * s} height={6 * s} fill="none" stroke={INK} strokeWidth={s} />
          <rect x={x0 + (c + 2) * s} y={y0 + (r + 2) * s} width={3 * s} height={3 * s} fill={INK} />
        </g>
      ))}
      <text x="100" y="174" fontSize="7" fontWeight="600" letterSpacing="0.6" textAnchor="middle" fill={INK} opacity="0.55">
        SUPLY ID
      </text>
      <text x="100" y="188" fontSize="11" fontWeight="700" letterSpacing="0.6" textAnchor="middle" fill={INK}>
        {DEVICE_ID}
      </text>
      <Brackets x={66} y={164} w={68} h={30} />
      {[206, 212].map((y, i) => (
        <rect key={y} x={i ? 82 : 74} y={y} width={i ? 36 : 52} height="2.4" rx="1.2" fill={INK} opacity="0.25" />
      ))}
      {/* The sensor vent along the bottom */}
      {[0, 1, 2].map((i) => (
        <rect key={i} x={88 + i * 9} y="244" width="5" height="10" rx="2.5" fill="#d3d8d4" />
      ))}
    </svg>
  );
}

/** A Hass avocado, halved, with a whole one behind it. */
function Avocado() {
  return (
    <svg viewBox="0 0 240 290" className="h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id="avo-flesh" cx="50%" cy="58%" r="60%">
          <stop offset="0" stopColor="#f3f2b5" />
          <stop offset="0.6" stopColor="#d9e48f" />
          <stop offset="1" stopColor="#a9c35a" />
        </radialGradient>
        <radialGradient id="avo-pit" cx="38%" cy="34%" r="70%">
          <stop offset="0" stopColor="#b07a4f" />
          <stop offset="1" stopColor="#6b4027" />
        </radialGradient>
      </defs>
      <ellipse cx="124" cy="281" rx="96" ry="6" fill={INK} opacity="0.08" />
      {/* The whole one, behind */}
      <g transform="rotate(18 170 150)">
        <path
          d="M170 40c22 0 34 28 40 62 9 50 6 104-40 108s-52-56-44-104c6-36 22-66 44-66z"
          fill="#2c3a24"
          stroke={INK}
          strokeWidth="1.3"
        />
        {Array.from({ length: 22 }, (_, i) => (
          <circle key={i} cx={150 + ((i * 37) % 44)} cy={70 + ((i * 53) % 120)} r="1.6" fill="#45573a" />
        ))}
        <path d="M170 40c2-8 6-14 12-16" fill="none" stroke="#5a4630" strokeWidth="3" strokeLinecap="round" />
      </g>
      {/* The half, in front */}
      <g transform="rotate(-10 96 170)">
        <path
          d="M96 58c26 0 40 30 46 66 10 56 2 120-46 122S40 186 50 128c6-38 20-70 46-70z"
          fill="#33452b"
          stroke={INK}
          strokeWidth="1.3"
        />
        <path d="M96 68c21 0 33 26 38 58 8 50 2 108-38 110S50 184 58 132c5-34 17-64 38-64z" fill="url(#avo-flesh)" />
        <circle cx="96" cy="176" r="30" fill="url(#avo-pit)" stroke={INK} strokeWidth="1.2" />
        <ellipse cx="86" cy="164" rx="9" ry="6" fill="#fff" opacity="0.18" />
      </g>
    </svg>
  );
}

/** Three blueberries, each with its crown. */
function Blueberries() {
  const berries: [number, number, number][] = [
    [88, 176, 52],
    [160, 186, 44],
    [124, 118, 40],
  ];
  return (
    <svg viewBox="0 0 240 290" className="h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id="berry" cx="36%" cy="32%" r="70%">
          <stop offset="0" stopColor="#8a9cd0" />
          <stop offset="0.55" stopColor="#4a5d9c" />
          <stop offset="1" stopColor="#2c3768" />
        </radialGradient>
      </defs>
      <ellipse cx="122" cy="262" rx="96" ry="6" fill={INK} opacity="0.08" />
      {berries.map(([cx, cy, r]) => (
        <g key={`${cx}-${cy}`}>
          <circle cx={cx} cy={cy} r={r} fill="url(#berry)" stroke={INK} strokeWidth="1.3" />
          <circle cx={cx} cy={cy} r={r} fill="#fff" opacity="0.08" />
          {/* Crown: a small five-pointed opening */}
          <g transform={`translate(${cx + r * 0.18} ${cy - r * 0.42})`}>
            <circle r={r * 0.2} fill="#253058" stroke={INK} strokeWidth="1" />
            {[0, 72, 144, 216, 288].map((a) => (
              <path
                key={a}
                d={`M0 0L${(Math.cos((a * Math.PI) / 180) * r * 0.26).toFixed(2)} ${(Math.sin((a * Math.PI) / 180) * r * 0.26).toFixed(2)}`}
                stroke="#8a9cd0"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            ))}
          </g>
        </g>
      ))}
    </svg>
  );
}

/** A cut rose on its stem. */
function Rose() {
  const petal = { stroke: INK, strokeWidth: 1.2, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 240 290" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="rose-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9566a" />
          <stop offset="1" stopColor="#a8344a" />
        </linearGradient>
        <linearGradient id="rose-back" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b83f53" />
          <stop offset="1" stopColor="#8a2638" />
        </linearGradient>
      </defs>
      <ellipse cx="120" cy="281" rx="62" ry="5" fill={INK} opacity="0.08" />
      {/* stem, thorns and leaves */}
      <path d="M120 140C117 180 123 228 120 276" fill="none" stroke="#3d5a35" strokeWidth="4" strokeLinecap="round" />
      <path d="M119 170l-7-3 6.5-2.5M121 214l7-3-6.5-2.5M119 250l-6-3 5.5-2" fill="#3d5a35" stroke="#3d5a35" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M119 196L102 186M121 234L138 224" stroke="#3d5a35" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M102 186C90 170 66 170 54 180C66 196 90 198 102 186Z" fill="#5d7f4f" {...petal} />
      <path d="M138 224C150 208 174 208 186 218C174 234 150 236 138 224Z" fill="#6a8d5b" {...petal} />
      <path d="M100 186C86 181 70 179 57 180M140 224C154 219 170 217 183 218" fill="none" stroke={INK} strokeWidth="0.9" opacity="0.55" />
      {/* sepals */}
      <path d="M120 128C108 130 98 138 92 150C104 146 112 142 118 136ZM120 128C132 130 142 138 148 150C136 146 128 142 122 136ZM114 132L120 156L126 132Z" fill="#4c6e40" {...petal} strokeWidth={1.1} />
      {/* bloom: back petals, the bud at the centre, then the petals that wrap it */}
      <path d="M84 92C76 70 84 52 98 48C102 38 112 34 120 38C128 34 138 38 142 48C156 52 164 70 156 92C150 112 136 124 120 124C104 124 90 112 84 92Z" fill="url(#rose-back)" {...petal} />
      <path d="M98 48C106 56 114 58 120 52C126 58 134 56 142 48" fill="none" stroke={INK} strokeWidth="1" strokeLinecap="round" opacity="0.6" />
      <path d="M101 66C102 54 138 54 139 66C135 76 105 76 101 66Z" fill="#c74a5e" stroke={INK} strokeWidth="1" />
      <path d="M110 66C111 60 129 60 130 66C128 70 115 71 114 67C114 64 124 63 125 66" fill="none" stroke={INK} strokeWidth="1" strokeLinecap="round" />
      <path d="M114 134C90 128 72 108 72 82C71 74 66 70 61 71C65 63 75 62 81 67C88 73 97 75 104 73C100 97 104 118 114 134Z" fill="url(#rose-front)" {...petal} />
      <path d="M126 134C150 128 168 108 168 82C169 74 174 70 179 71C175 63 165 62 159 67C152 73 143 75 136 73C140 97 136 118 126 134Z" fill="url(#rose-front)" {...petal} />
      <path d="M96 80C94 106 104 128 120 136C136 128 146 106 144 80C130 88 110 88 96 80Z" fill="url(#rose-front)" {...petal} />
      <path d="M96 80C110 86 130 86 144 80C132 74 108 74 96 80Z" fill="#e8798a" {...petal} strokeWidth={1.1} />
      <path d="M110 96C111 112 114 122 120 129" fill="none" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" opacity="0.35" />
    </svg>
  );
}

/** The card beside each object: what Suply reads from it. */
function ReadOut({ label, value, sub, children }: { label: string; value?: React.ReactNode; sub?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="w-full rounded-[1.25rem] bg-white p-4 shadow-[0_24px_50px_-28px_rgba(7,7,7,0.4)] ring-1 ring-gray-10 sm:p-5">
      <p className="text-[0.8125rem] text-gray-60 sm:text-[0.875rem]">{label}</p>
      {value && <p className="mt-1.5 whitespace-nowrap text-[1.125rem] font-semibold tracking-[0.02em] tabular-nums text-ink sm:text-[1.375rem]">{value}</p>}
      {sub && <p className="mt-1.5 text-[0.8125rem] leading-snug text-gray-60 sm:text-[0.875rem]">{sub}</p>}
      {children}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-t border-gray-10 py-2 first:border-t-0 first:pt-0 last:pb-0">
      <span className="text-[0.8125rem] text-gray-60 sm:text-[0.875rem]">{label}</span>
      <span className="whitespace-nowrap text-right text-[0.875rem] font-medium tabular-nums text-ink sm:text-[0.9375rem]">{value}</span>
    </div>
  );
}

export function IdentifierArt({
  step,
  air,
  commodity,
  spec,
  lang,
  className,
}: {
  step: number;
  air: boolean;
  commodity: Commodity;
  spec: CommoditySpec;
  lang: Lang;
  className?: string;
}) {
  const c = COPY[lang];
  const number = air ? `${AWB.prefix}-${AWB.serial}${AWB.check}` : `${CONTAINER.owner} ${CONTAINER.serial} ${CONTAINER.check}`;
  const object =
    step === 0 ? (air ? <AirWaybill /> : <ContainerDoor />) : step === 1 ? <DeviceBack /> : commodity === "roses" ? <Rose /> : commodity === "blueberries" ? <Blueberries /> : <Avocado />;

  let card: React.ReactNode;
  if (step === 0) {
    card = air ? (
      <ReadOut label={c.awb} value={number} sub={c.awbSub} />
    ) : (
      <ReadOut
        label={c.container}
        value={
          <>
            {CONTAINER.owner} {CONTAINER.serial}{" "}
            <span className="inline-block border border-ink px-[0.2em] leading-[1.1]">{CONTAINER.check}</span>
          </>
        }
        sub={`${c.reefer} · ${CONTAINER.type}`}
      />
    );
  } else if (step === 1) {
    card = <ReadOut label={c.suplyId} value={DEVICE_ID} sub={`${c.paired} ${number}`} />;
  } else {
    card = (
      <ReadOut label={c.names[commodity]}>
        <div className="mt-3">
          <Row label={c.temperature} value={spec.temp} />
          <Row label={c.humidity} value={spec.rh} />
          <p className="border-t border-gray-10 pt-2 text-[0.8125rem] text-ink sm:text-[0.875rem]">{spec.spike}</p>
          <p className="mt-1 text-[0.8125rem] text-gray-60 sm:text-[0.875rem]">{spec.risk}</p>
        </div>
      </ReadOut>
    );
  }

  return (
    <div className={cn("flex w-full flex-col items-center justify-center gap-4 sm:h-full sm:flex-row sm:gap-8", className)}>
      <div className="h-[10rem] w-[11rem] shrink-0 sm:h-full sm:max-h-[20rem] sm:min-h-0 sm:w-[40%] sm:max-w-[15rem]">{object}</div>
      <div className="w-full max-w-[20rem] sm:w-[56%] sm:max-w-[17.5rem]">{card}</div>
    </div>
  );
}
