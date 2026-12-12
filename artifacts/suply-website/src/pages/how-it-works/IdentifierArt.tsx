/*
 * Drawn illustrations for the three identifiers on How it works: where the
 * container number sits on a reefer's doors (or the number on an air waybill),
 * the Suply ID on the back of the device, and the commodity with the basic
 * conditions it needs. Each pairs the object with a card that reads out what
 * Suply takes from it; the commodity is shown as a photo behind its card (see
 * COMMODITY_PHOTO). Decorative: the step list beside it carries the words.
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

/** Full-frame photos of each commodity, shown behind its card on the third step. */
export const COMMODITY_PHOTO: Record<Commodity, string> = {
  avocados: "/commodity-avocados.webp",
  blueberries: "/commodity-blueberries.webp",
  roses: "/commodity-roses.webp",
};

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
  large = false,
  className,
}: {
  step: number;
  air: boolean;
  commodity: Commodity;
  spec: CommoditySpec;
  lang: Lang;
  /** The single pinned frame on wide screens, which has the room for bigger drawings. */
  large?: boolean;
  className?: string;
}) {
  const c = COPY[lang];
  const number = air ? `${AWB.prefix}-${AWB.serial}${AWB.check}` : `${CONTAINER.owner} ${CONTAINER.serial} ${CONTAINER.check}`;
  const object =
    step === 0 ? (air ? <AirWaybill /> : <ContainerDoor />) : <DeviceBack />;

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

  if (step === 2) {
    // The photo sits behind (the parent draws it), so only the card is placed here.
    return (
      <div className={cn("flex w-full justify-center sm:h-full sm:items-center sm:justify-end", className)}>
        <div className={cn("w-full max-w-[20rem]", large ? "sm:max-w-[20rem]" : "sm:max-w-[18rem]")}>{card}</div>
      </div>
    );
  }

  return (
    <div className={cn("flex w-full flex-col items-center justify-center gap-4 sm:h-full sm:flex-row", large ? "sm:gap-6" : "sm:gap-8", className)}>
      <div
        className={cn(
          "h-[10rem] w-[11rem] shrink-0 sm:h-full sm:min-h-0",
          large ? "sm:max-h-[28rem] sm:w-[46%] sm:max-w-[21rem]" : "sm:max-h-[20rem] sm:w-[40%] sm:max-w-[15rem]",
        )}
      >
        {object}
      </div>
      <div className={cn("w-full max-w-[20rem]", large ? "sm:w-[50%] sm:max-w-[19.5rem]" : "sm:w-[56%] sm:max-w-[17.5rem]")}>{card}</div>
    </div>
  );
}
