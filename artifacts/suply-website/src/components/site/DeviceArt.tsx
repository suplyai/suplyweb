/*
 * Drawings of Suply's two devices, shared by the Devices page and How it works.
 *
 * Echo is the white pill with its label on the back: the QR code, the on
 * button beneath it and the Suply ID. Pulse is the larger box, drawn face on
 * at its real proportions (90 × 64 mm) from a photo of the device.
 *
 * Decorative: the text beside each drawing carries the words. With reduced
 * motion nothing moves and the LEDs show lit.
 */
import { motion, useReducedMotion } from "framer-motion";
import { WORDMARK_DOT, WORDMARK_LETTERS } from "./wordmarkPath";

const INK = "#070707";
const SIGNAL = "var(--color-signal)";
export const DEVICE_ID = "7K4Q-2041";
const PULSE_ID = "180S25000005527";

/** Signal corner brackets that draw in around a box, as if what's inside were being read. */
export function Brackets({ x, y, w, h, delay = 0.35 }: { x: number; y: number; w: number; h: number; delay?: number }) {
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
      stroke={SIGNAL}
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      initial={reduced ? false : { pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 1 }}
      transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
    />
  );
}

/** A deterministic 21 × 21 pattern that reads as a QR code. */
function qrCells(seed: number) {
  const cells: [number, number][] = [];
  const inBox = (r: number, c: number, r0: number, c0: number) => r >= r0 && r < r0 + 7 && c >= c0 && c < c0 + 7;
  for (let r = 0; r < 21; r++) {
    for (let c = 0; c < 21; c++) {
      if (inBox(r, c, 0, 0) || inBox(r, c, 0, 14) || inBox(r, c, 14, 0)) continue;
      if ((r * 7 + c * 13 + ((r * c) % 5) + seed) % 3 === 0) cells.push([r, c]);
    }
  }
  return cells;
}
const QR_CELLS = [qrCells(0), qrCells(1)];

function QrCode({ x, y, s, seed = 0 }: { x: number; y: number; s: number; seed?: 0 | 1 }) {
  const finders = [
    [0, 0],
    [0, 14],
    [14, 0],
  ];
  return (
    <g>
      <rect x={x - 3} y={y - 3} width={21 * s + 6} height={21 * s + 6} rx="3" fill="#fff" />
      {QR_CELLS[seed].map(([r, c]) => (
        <rect key={`${r}-${c}`} x={x + c * s} y={y + r * s} width={s} height={s} fill={INK} />
      ))}
      {finders.map(([r, c]) => (
        <g key={`${r}-${c}`}>
          <rect x={x + c * s + s / 2} y={y + r * s + s / 2} width={6 * s} height={6 * s} fill="none" stroke={INK} strokeWidth={s} />
          <rect x={x + (c + 2) * s} y={y + (r + 2) * s} width={3 * s} height={3 * s} fill={INK} />
        </g>
      ))}
    </g>
  );
}

/** The on button: a raised disc with the power mark. */
function PowerButton({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  const g = r * 0.46;
  return (
    <g>
      <circle cx={cx} cy={cy + 1} r={r} fill={INK} opacity="0.12" />
      <circle cx={cx} cy={cy} r={r} fill="#fff" stroke={INK} strokeWidth="1.3" />
      <path
        d={`M${cx - g * 0.72} ${cy - g * 0.62}A${g} ${g} 0 1 0 ${cx + g * 0.72} ${cy - g * 0.62}`}
        fill="none"
        stroke={INK}
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path d={`M${cx} ${cy - g * 1.15}V${cy - g * 0.1}`} stroke={INK} strokeWidth="1.3" strokeLinecap="round" />
    </g>
  );
}

/**
 * Echo, from the back: its label with the QR code, the on button and the Suply ID.
 * `activate` plays the start-up in a loop: the button held for three seconds (a ring
 * fills around it), then the LED flashes.
 */
export function EchoBack({ idBrackets = false, activate = false }: { idBrackets?: boolean; activate?: boolean }) {
  const reduced = useReducedMotion();
  const play = activate && !reduced;
  const btn = { cx: 100, cy: 157, r: 8.5 };
  const ring = 13;
  // One cycle: hold for 3 s, two flashes, then a rest.
  const CYCLE = 6.4;
  const held = 3 / CYCLE;
  return (
    <svg viewBox="0 0 200 290" className="h-full w-full" aria-hidden="true">
      <ellipse cx="100" cy="281" rx="64" ry="6" fill={INK} opacity="0.08" />
      <rect x="40" y="10" width="120" height="264" rx="56" fill="#fff" stroke={INK} strokeWidth="1.4" />
      <rect x="47" y="17" width="106" height="250" rx="50" fill="none" stroke="#e1e4e2" strokeWidth="1.2" />
      {/* The label */}
      <rect x="58" y="56" width="84" height="178" rx="12" fill="#f3f4f3" stroke="#d3d8d4" strokeWidth="1" />
      <g transform="translate(75 63.5) scale(0.058)" fill={INK}>
        <path d={WORDMARK_LETTERS} fillRule="evenodd" />
        <circle {...WORDMARK_DOT} />
      </g>
      <QrCode x={74.8} y={84} s={2.4} />
      {/* The on button, between the QR code and the ID, with its LED beside it */}
      {play && (
        <motion.circle
          cx={btn.cx}
          cy={btn.cy}
          r={ring}
          fill="none"
          stroke={SIGNAL}
          strokeWidth="2"
          strokeLinecap="round"
          transform={`rotate(-90 ${btn.cx} ${btn.cy})`}
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: [0, 1, 1, 1], opacity: [1, 1, 1, 0] }}
          transition={{ duration: CYCLE, times: [0, held, held + 0.2, held + 0.28], repeat: Infinity, ease: "linear", delay: 0.6 }}
        />
      )}
      <PowerButton {...btn} />
      <circle cx={btn.cx + 17} cy={btn.cy} r="2.6" fill="#d3d8d4" />
      {play ? (
        <motion.circle
          cx={btn.cx + 17}
          cy={btn.cy}
          r="2.6"
          fill={SIGNAL}
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0, 1, 0, 1, 0, 0] }}
          transition={{
            duration: CYCLE,
            times: [0, held + 0.02, held + 0.05, held + 0.1, held + 0.13, held + 0.18, 1],
            repeat: Infinity,
            ease: "linear",
            delay: 0.6,
          }}
        />
      ) : (
        reduced && activate && <circle cx={btn.cx + 17} cy={btn.cy} r="2.6" fill={SIGNAL} />
      )}
      <text x="100" y="185" fontSize="7" fontWeight="600" letterSpacing="0.6" textAnchor="middle" fill={INK} opacity="0.55">
        SUPLY ID
      </text>
      <text x="100" y="199" fontSize="11" fontWeight="700" letterSpacing="0.6" textAnchor="middle" fill={INK}>
        {DEVICE_ID}
      </text>
      {idBrackets && <Brackets x={66} y={175} w={68} h={30} />}
      {[214, 220].map((y, i) => (
        <rect key={y} x={i ? 82 : 74} y={y} width={i ? 36 : 52} height="2.4" rx="1.2" fill={INK} opacity="0.25" />
      ))}
      {/* The sensor vent along the bottom */}
      {[0, 1, 2].map((i) => (
        <rect key={i} x={88 + i * 9} y="246" width="5" height="10" rx="2.5" fill="#d3d8d4" />
      ))}
    </svg>
  );
}

/** Where the parts that the Devices page points at sit, in each drawing's own units. */
export const ECHO_VIEW = { w: 200, h: 290 };
export const ECHO_PARTS = {
  qr: { x: 100, y: 109 },
  button: { x: 100, y: 157 },
  id: { x: 100, y: 192 },
};
export const PULSE_VIEW = { w: 230, h: 305 };
export const PULSE_PARTS = {
  qr: { x: 157.5, y: 60 },
  /** The on button, on the edge of the case below the face, beside the USB flap. */
  button: { x: 84, y: 277.5 },
  /** The status light under the tick, which flashes green when Pulse switches on. */
  status: { x: 61, y: 222 },
  alarm: { x: 91, y: 222 },
  light: { x: 163, y: 222 },
};

/** Tiny line icons printed on Pulse's face: the button's tick, the alarm bell and the light sensor's sun. */
function FaceIcon({ kind, cx, cy }: { kind: "tick" | "bell" | "sun"; cx: number; cy: number }) {
  const stroke = { fill: "none", stroke: INK, strokeWidth: 1.15, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (kind === "tick") return <path d={`M${cx - 3.4} ${cy + 0.2}l2.3 2.3 4.6-4.8`} {...stroke} />;
  if (kind === "bell")
    return (
      <g {...stroke}>
        <path d={`M${cx - 3.9} ${cy + 2.4}h7.8l-1.1-1.5v-2.4a2.8 2.8 0 0 0-5.6 0v2.4z`} />
        <path d={`M${cx - 1} ${cy + 3.9}a1 1 0 0 0 2 0`} />
      </g>
    );
  const rays = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    return `M${cx + Math.cos(a) * 3.7} ${cy + Math.sin(a) * 3.7}L${cx + Math.cos(a) * 5.2} ${cy + Math.sin(a) * 5.2}`;
  }).join("");
  return (
    <g {...stroke}>
      <circle cx={cx} cy={cy} r="2.1" />
      <path d={rays} />
    </g>
  );
}

/**
 * Pulse, face on and seen a little from below, at its real proportions (64 mm wide,
 * 90 mm tall), drawn from photos of the device: a pale grey case with grip slots down
 * both sides; a dark panel at the top with the instructions and the QR label; a larger
 * one below with the wordmark, the status light (the tick), the alarm light and the
 * light sensor; and, on the edge below the face, the grey rubber strip with the on
 * button and the USB flap.
 *
 * `live` sends signal arcs out to the mobile network. `activate` plays the start-up
 * in a loop: the on button held for three seconds, then the green light flashes.
 */
export function PulseFront({ live = false, activate = false }: { live?: boolean; activate?: boolean }) {
  const reduced = useReducedMotion();
  const playLive = live && !reduced;
  const playOn = activate && !reduced;
  const btn = PULSE_PARTS.button;
  const led = PULSE_PARTS.status;
  const CYCLE = 6.4;
  const held = 3 / CYCLE;
  const panel = "#161817";
  const slots = [48, 92, 136, 180, 224];
  const g = 4.4;
  return (
    <svg viewBox={`0 0 ${PULSE_VIEW.w} ${PULSE_VIEW.h}`} className="h-full w-full" aria-hidden="true">
      <ellipse cx="112" cy="297" rx="92" ry="6" fill={INK} opacity="0.08" />
      {/* The case: its lower edge shows beneath the face */}
      <rect x="22" y="12" width="180" height="279" rx="22" fill="#d6dad7" stroke={INK} strokeWidth="1.4" />
      {/* The rubber strip on that edge: the on button and the USB flap */}
      <rect x="64" y="270" width="96" height="15" rx="3.5" fill="#c3c7c4" />
      {playOn && (
        <motion.circle
          cx={btn.x}
          cy={btn.y}
          r="9.5"
          fill="none"
          stroke={SIGNAL}
          strokeWidth="2"
          strokeLinecap="round"
          transform={`rotate(-90 ${btn.x} ${btn.y})`}
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: [0, 1, 1, 1], opacity: [1, 1, 1, 0] }}
          transition={{ duration: CYCLE, times: [0, held, held + 0.2, held + 0.28], repeat: Infinity, ease: "linear", delay: 0.6 }}
        />
      )}
      <motion.circle
        cx={btn.x}
        cy={btn.y}
        r="6.2"
        fill="#b5bab6"
        animate={playOn ? { fill: ["#b5bab6", "#9da39f", "#9da39f", "#b5bab6", "#b5bab6"] } : undefined}
        transition={playOn ? { duration: CYCLE, times: [0, 0.03, held, held + 0.03, 1], repeat: Infinity, delay: 0.6 } : undefined}
      />
      <path
        d={`M${btn.x - g * 0.72} ${btn.y - g * 0.62}A${g} ${g} 0 1 0 ${btn.x + g * 0.72} ${btn.y - g * 0.62}M${btn.x} ${btn.y - g * 1.15}V${btn.y - g * 0.1}`}
        fill="none"
        stroke="#f2f3f2"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <g fill="none" stroke="#e9ebea" strokeWidth="1.1" strokeLinecap="round">
        <path d="M131 276.5h14M141.5 276.5l3.5-2.6M136 276.5l2.6 3" />
        <circle cx="130" cy="276.5" r="1.4" fill="#e9ebea" />
      </g>
      <rect x="112" y="282" width="10" height="13" rx="2.2" fill="#d6dad7" stroke="#aeb3af" strokeWidth="1" />
      {/* The face */}
      <rect x="22" y="12" width="180" height="253" rx="22" fill="#eef0ef" stroke={INK} strokeWidth="1.4" />
      <rect x="27" y="17" width="170" height="243" rx="18" fill="none" stroke="#fff" strokeWidth="1.2" opacity="0.8" />
      {/* Grip slots down both sides */}
      {slots.map((y) => (
        <g key={y}>
          <rect x="25" y={y} width="5" height="22" rx="2.5" fill="#d6dad7" />
          <rect x="194" y={y} width="5" height="22" rx="2.5" fill="#d6dad7" />
        </g>
      ))}
      {/* The top panel: instructions and the QR label */}
      <rect x="37" y="26" width="150" height="70" rx="11" fill={panel} />
      <text x="46" y="43" fontSize="5.6" fill="#fff">
        Press and hold the button
      </text>
      <text x="46" y="50.5" fontSize="5.6" fill="#fff">
        for at least 3 seconds.
      </text>
      <text x="46" y="82" fontSize="5.6" fill="#fff" opacity="0.85">
        Scan to view shipment
      </text>
      <rect x="134" y="31" width="47" height="60" rx="4.5" fill="#fff" />
      <QrCode x={142} y={35} s={1.48} seed={1} />
      <text x="157.5" y="77.5" fontSize="4.8" textAnchor="middle" fill={INK} opacity="0.7">
        Device ID
      </text>
      <text x="157.5" y="85.5" fontSize="4.5" fontWeight="600" textAnchor="middle" fill={INK}>
        {PULSE_ID}
      </text>
      {/* The main panel: wordmark, status light, alarm light and light sensor */}
      <rect x="37" y="103" width="150" height="150" rx="13" fill={panel} />
      <g transform="translate(47 118) scale(0.0835)" fill="#fff">
        <path d={WORDMARK_LETTERS} fillRule="evenodd" />
        <circle {...WORDMARK_DOT} />
      </g>
      <text x="47" y="148" fontSize="7" fill="#fff" opacity="0.88">
        Shipment intelligence
      </text>
      {[led, PULSE_PARTS.alarm, PULSE_PARTS.light].map((p) => (
        <circle key={p.x} cx={p.x} cy={p.y} r="8.5" fill="#f2f3f2" />
      ))}
      {playOn ? (
        <motion.circle
          cx={led.x}
          cy={led.y}
          r="8.5"
          fill={SIGNAL}
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0, 1, 0, 1, 0, 0] }}
          transition={{
            duration: CYCLE,
            times: [0, held + 0.02, held + 0.05, held + 0.1, held + 0.13, held + 0.18, 1],
            repeat: Infinity,
            ease: "linear",
            delay: 0.6,
          }}
        />
      ) : (
        reduced && activate && <circle cx={led.x} cy={led.y} r="8.5" fill={SIGNAL} />
      )}
      <FaceIcon kind="tick" cx={led.x} cy={led.y} />
      <FaceIcon kind="bell" cx={PULSE_PARTS.alarm.x} cy={PULSE_PARTS.alarm.y} />
      <FaceIcon kind="sun" cx={PULSE_PARTS.light.x} cy={PULSE_PARTS.light.y} />
      <text x="180" y="244" fontSize="6.6" textAnchor="end" fill="#fff" opacity="0.85">
        suply.ai
      </text>
      {/* Signal arcs going out to the mobile network, from the top corner */}
      {(playLive || (reduced && live)) &&
        [9, 16, 23].map((r, i) => (
          <motion.path
            key={r}
            d={`M${206 + r * 0.7} ${16 - r * 0.7}A${r} ${r} 0 0 1 ${206 + r * 0.7} ${16 + r * 0.7}`}
            transform="rotate(-45 206 16)"
            fill="none"
            stroke={INK}
            strokeWidth="1.5"
            strokeLinecap="round"
            initial={reduced ? false : { opacity: 0 }}
            animate={reduced ? { opacity: 0.45 } : { opacity: [0, 0.6, 0] }}
            transition={reduced ? undefined : { duration: 2.4, times: [0, 0.3, 0.7], repeat: Infinity, delay: 0.12 + i * 0.16, ease: "easeOut" }}
          />
        ))}
    </svg>
  );
}
