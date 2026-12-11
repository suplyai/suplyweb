/*
 * Illustrations for the header menus' feature cards, drawn in the site's own
 * palette instead of photography. Decorative: the card's text carries the meaning.
 * Each is drawn in a 320×200 box and kept whole at any panel size: its
 * background runs past the box, so a taller panel just shows more of it.
 */
import { useId } from "react";
import { useReducedMotion } from "framer-motion";
import type { MenuArtKind } from "@/content/nav";

const INK = "#070707";
const SIGNAL = "#45ed7d";
const SAGE_10 = "#edf2ed";
const SAGE_20 = "#dbe5db";
const SAGE_30 = "#bed0be";
const GRAY_20 = "#e8e5e3";

function DotGrid({ id }: { id: string }) {
  return (
    <>
      <defs>
        <pattern id={id} width="10" height="10" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.8" fill={INK} opacity="0.09" />
        </pattern>
      </defs>
      <rect x="-320" y="-200" width="960" height="600" fill={`url(#${id})`} />
    </>
  );
}

/** The calculator's breakdown: five lines of value, largest first, and money coming back. */
function Calculator({ uid, still }: { uid: string; still: boolean }) {
  const bars = [112, 84, 62, 46, 32];
  return (
    <>
      <rect x="-320" y="-200" width="960" height="600" fill={SAGE_10} />
      <DotGrid id={`${uid}-dots`} />
      <g style={{ filter: "drop-shadow(0 14px 18px rgb(7 7 7 / 0.14))" }}>
        <rect x="64" y="28" width="192" height="148" rx="16" fill="#fff" />
      </g>
      <rect x="82" y="46" width="54" height="6" rx="3" fill={GRAY_20} />
      <rect x="82" y="58" width="86" height="12" rx="4" fill={INK} />
      {bars.map((w, i) => {
        const y = 90 + i * 16;
        return (
          <g key={w}>
            <circle cx="88" cy={y} r="4.5" fill={i === 0 ? INK : SAGE_20} />
            <rect
              x="100"
              y={y - 3}
              width={w}
              height="6"
              rx="3"
              fill={i === 0 ? SIGNAL : SAGE_30}
              className={still ? undefined : "menu-art-bar"}
              style={still ? undefined : { animationDelay: `${0.12 + i * 0.07}s` }}
            />
          </g>
        );
      })}
      {/* Returning value: an arrow that curves back into the card. It sits on the
          left so the card's corner button never covers it. */}
      <path d="M34 160 C 20 110, 28 62, 68 44" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M58 38 L 69 44 L 60 53" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="34" cy="160" r="9" fill={SIGNAL} />
      <circle cx="34" cy="160" r="3" fill={INK} />
    </>
  );
}

/** The annual report: an ink cover with the year, a trend line and pages behind. */
function Report({ still }: { still: boolean }) {
  return (
    <>
      <rect x="-320" y="-200" width="960" height="600" fill={SAGE_20} />
      <g transform="rotate(-9 160 100)">
        <rect x="104" y="26" width="112" height="152" rx="10" fill={SAGE_30} />
      </g>
      <g transform="rotate(-3 160 100)">
        <rect x="104" y="24" width="112" height="152" rx="10" fill="#fff" />
        <rect x="118" y="44" width="60" height="5" rx="2.5" fill={GRAY_20} />
        <rect x="118" y="55" width="80" height="5" rx="2.5" fill={GRAY_20} />
      </g>
      <g transform="rotate(5 168 100)" style={{ filter: "drop-shadow(0 16px 20px rgb(7 7 7 / 0.22))" }}>
        <rect x="112" y="20" width="116" height="158" rx="10" fill={INK} />
        <rect x="126" y="36" width="48" height="4" rx="2" fill="#fff" opacity="0.45" />
        <rect x="126" y="46" width="72" height="4" rx="2" fill="#fff" opacity="0.25" />
        <polyline
          points="126,112 142,104 156,108 170,92 184,96 198,78 212,82"
          fill="none"
          stroke={SIGNAL}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          className={still ? undefined : "menu-art-draw"}
        />
        <circle cx="212" cy="82" r="3.5" fill={SIGNAL} />
        <text x="125" y="160" fill="#fff" fontSize="30" letterSpacing="-1.2" style={{ fontFamily: "inherit" }}>
          2026
        </text>
      </g>
    </>
  );
}

/** A partner at the centre, exporters around it, value flowing along each connection. */
function Partners({ uid, still }: { uid: string; still: boolean }) {
  const nodes: Array<[number, number]> = [
    [70, 56],
    [74, 146],
    [250, 50],
    [244, 132],
    [160, 176],
  ];
  return (
    <>
      <rect x="-320" y="-200" width="960" height="600" fill={SAGE_10} />
      <DotGrid id={`${uid}-dots`} />
      {nodes.map(([x, y], i) => (
        <g key={i}>
          <path id={`${uid}-l${i}`} d={`M160 96 L ${x} ${y}`} stroke={INK} strokeOpacity="0.22" strokeWidth="1.5" strokeDasharray="3 4" />
          {!still && (
            <circle r="3" fill={SIGNAL}>
              <animateMotion dur={`${2.4 + i * 0.35}s`} begin={`${i * 0.4}s`} repeatCount="indefinite" keyPoints="1;0" keyTimes="0;1" calcMode="linear">
                <mpath href={`#${uid}-l${i}`} />
              </animateMotion>
            </circle>
          )}
        </g>
      ))}
      {nodes.map(([x, y], i) => (
        <g key={`n${i}`} style={{ filter: "drop-shadow(0 6px 8px rgb(7 7 7 / 0.12))" }}>
          <circle cx={x} cy={y} r="15" fill="#fff" />
          <circle cx={x} cy={y} r="4" fill={i % 2 ? SAGE_30 : INK} />
        </g>
      ))}
      <circle cx="160" cy="96" r="30" fill={SIGNAL} opacity="0.18" />
      <circle cx="160" cy="96" r="22" fill={INK} />
      <circle cx="160" cy="96" r="6" fill={SIGNAL} />
    </>
  );
}

export function MenuArt({ kind, className }: { kind: MenuArtKind; className?: string }) {
  const uid = useId().replace(/:/g, "");
  const still = Boolean(useReducedMotion());
  return (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid meet" overflow="visible" className={className} aria-hidden focusable="false">
      {kind === "calculator" && <Calculator uid={uid} still={still} />}
      {kind === "report" && <Report still={still} />}
      {kind === "partners" && <Partners uid={uid} still={still} />}
    </svg>
  );
}
