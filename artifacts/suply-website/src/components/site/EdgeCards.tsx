import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";
import { Stagger, StaggerItem } from "@/components/site/motion";
import { WORLD_DOT_COLS, WORLD_DOT_ROWS } from "@/lib/voyageMap";

/*
 * Three cards that show where Suply's readings come from: our device inside the
 * shipment, the network it reports over anywhere in the world, and what the
 * readings let Suply answer. Shared by How it works ("At the edge") and the home
 * page, so the device is shown the same way wherever it appears.
 */

export type EdgeCardCopy = { title: string; body: string };
/** The photo behind the third card, and the point of it kept in view. */
export type EdgePhoto = { src: string; position: string };

const TRUCK: EdgePhoto = { src: "/truckhero.webp", position: "35% center" };

/** The third card's photo for a way of shipping: the container yard, the aircraft being loaded, or the truck. */
export const MODE_PHOTO: Record<"ocean" | "air" | "road", EdgePhoto> = {
  ocean: { src: "/pexels-kelly-6572479.jpg", position: "50% 40%" },
  air: { src: "/aircargol.webp", position: "40% center" },
  road: TRUCK,
};

export function EdgeCards({
  device,
  network,
  outcome,
  outcomePhoto = TRUCK,
  className,
}: {
  device: EdgeCardCopy;
  network: EdgeCardCopy;
  outcome: EdgeCardCopy;
  /** Defaults to the truck; the home page swaps in the visitor's own mode. */
  outcomePhoto?: EdgePhoto;
  className?: string;
}) {
  return (
    <Stagger className={cn("grid gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5", className)} stagger={0.1}>
      <StaggerItem className="md:col-span-2 lg:col-span-1">
        <DeviceCard {...device} />
      </StaggerItem>
      <StaggerItem>
        <NetworkCard {...network} />
      </StaggerItem>
      <StaggerItem>
        <QuestionsCard {...outcome} photo={outcomePhoto} />
      </StaggerItem>
    </Stagger>
  );
}

/** The Suply device, held up in a hand, rising a little as the card scrolls through. */
function DeviceCard({ title, body }: { title: string; body: string }) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduced ? ["0%", "0%"] : ["10%", "-6%"]);
  return (
    <article
      ref={ref}
      className="group relative flex h-[32rem] flex-col overflow-hidden rounded-[1.5rem] bg-gray-5 sm:h-[34rem] md:h-[26rem] md:flex-row lg:h-[36rem] lg:flex-col"
    >
      <div className="relative z-10 p-6 md:w-1/2 md:p-9 lg:w-auto">
        <h3 className="type-h3">{title}</h3>
        <p className="text-body mt-4 max-w-[30rem] text-gray-60">{body}</p>
      </div>
      <div className="relative min-h-0 flex-1">
        <motion.img
          src="/handecho.webp"
          alt=""
          loading="lazy"
          width={1395}
          height={1127}
          style={{ y }}
          className="absolute -bottom-[14%] left-1/2 w-[118%] max-w-none -translate-x-[46%] object-contain transition-transform duration-[1.4s] ease-brand group-hover:scale-[1.03] md:-bottom-[30%] md:w-[128%] md:-translate-x-[42%] lg:-bottom-[14%] lg:w-[118%] lg:-translate-x-[46%]"
        />
      </div>
    </article>
  );
}

/** Mercator position on the dot grid: one unit is two degrees of longitude, rows start at 80°N. */
const MERC = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
const gridPos = (lon: number, lat: number) => ({ x: (lon + 236) / 2, y: (MERC(80) - MERC(lat)) / ((2 * Math.PI) / 180) });

/** Ports and airports Suply readings come in from, as lit points on the map. */
const LIT: [number, number][] = [
  [-77.1, -12.05], [-79.9, -2.2], [-79.57, 8.95], [-75.5, 10.4], [-74.1, 4.7], [-71.6, -33.0], [-46.3, -23.96],
  [-80.2, 25.8], [-74.0, 40.7], [-118.2, 33.75], [4.48, 51.92], [0.48, 51.5], [9.99, 53.55], [-5.45, 36.13],
  [-0.33, 39.45], [18.42, -33.92], [31.03, -29.86], [39.67, -4.04], [55.27, 25.2], [103.8, 1.29],
];

/** The map's window: the Americas, Europe and Africa, out to the Gulf. */
const NET = { x: 59, y: 22, w: 90, h: 76 };

/** Land dots with at least one neighbour, so lone islands don't sit as stray dots in the sea. Built once, in the browser. */
let netDotsPath: string | null = null;
function netDots() {
  if (netDotsPath) return netDotsPath;
  const on = (row: number, col: number) => {
    const hex = WORLD_DOT_ROWS[row];
    if (!hex || col < 0 || col >= WORLD_DOT_COLS) return false;
    return ((parseInt(hex[col >> 2], 16) >> (3 - (col & 3))) & 1) === 1;
  };
  let d = "";
  WORLD_DOT_ROWS.forEach((_, row) => {
    const off = row % 2 ? 0.5 : 0;
    for (let col = 0; col < WORLD_DOT_COLS; col++) {
      if (!on(row, col)) continue;
      if ([-1, 0, 1].some((dr) => [-1, 0, 1].some((dc) => (dr || dc) && on(row + dr, col + dc)))) d += `M${col + off} ${row}h0`;
    }
  });
  return (netDotsPath = d);
}

/** A dark dotted map with Suply's lit points pulsing on it, and the words along the bottom. */
function NetworkCard({ title, body }: { title: string; body: string }) {
  const reduced = useReducedMotion();
  const [dots, setDots] = useState("");
  useEffect(() => setDots(netDots()), []);
  return (
    <article className="relative isolate flex h-[32rem] flex-col justify-end overflow-hidden rounded-[1.5rem] bg-ink text-white sm:h-[34rem] md:h-[30rem] lg:h-[36rem]">
      <svg
        aria-hidden="true"
        viewBox={`${NET.x} ${NET.y} ${NET.w} ${NET.h}`}
        preserveAspectRatio="xMidYMin meet"
        className="absolute inset-x-0 top-0 -z-10 h-[78%] w-full md:h-[82%]"
      >
        <path
          d={dots}
          fill="none"
          stroke="#fff"
          strokeOpacity={0.42}
          strokeWidth={0.62}
          strokeLinecap="round"
          className="transition-opacity duration-1000"
          style={{ opacity: dots ? 1 : 0 }}
        />
        {LIT.map(([lon, lat], i) => {
          const { x, y } = gridPos(lon, lat);
          return (
            <g key={i}>
              {!reduced && (
                <circle cx={x} cy={y} r={0.6} fill="var(--color-signal)">
                  <animate attributeName="r" values="0.6;2.6" dur="2.8s" begin={`${(i * 0.37) % 2.8}s`} repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.55;0" dur="2.8s" begin={`${(i * 0.37) % 2.8}s`} repeatCount="indefinite" />
                </circle>
              )}
              <circle cx={x} cy={y} r={0.62} fill="var(--color-signal)" />
            </g>
          );
        })}
      </svg>
      {/* Dark only behind the words, so the map above stays clear. */}
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-[42%] bg-gradient-to-t from-ink via-ink/90 to-transparent" />
      <div className="p-6 md:p-9">
        <h3 className="type-h3">{title}</h3>
        <p className="text-body mt-4 max-w-[30rem] text-white/75">{body}</p>
      </div>
    </article>
  );
}

/** The photo fills the card, set low so it clears the words; its top fades into the ink behind them. */
function QuestionsCard({ title, body, photo }: { title: string; body: string; photo: EdgePhoto }) {
  return (
    <article className="group relative isolate flex h-[32rem] flex-col overflow-hidden rounded-[1.5rem] bg-ink text-white sm:h-[34rem] md:h-[30rem] lg:h-[36rem]">
      <img
        key={photo.src}
        src={photo.src}
        alt=""
        loading="lazy"
        style={{ objectPosition: photo.position }}
        className="absolute inset-x-0 top-[34%] -z-10 h-[80%] w-full object-cover transition-transform duration-[1.4s] ease-brand [-webkit-mask-image:linear-gradient(to_bottom,transparent,#000_32%)] [mask-image:linear-gradient(to_bottom,transparent,#000_32%)] group-hover:scale-[1.04] md:top-[40%] md:h-[66%] lg:top-[38%] lg:h-[68%]"
      />
      <div className="p-6 md:p-9">
        <h3 className="type-h3">{title}</h3>
        <p className="text-body mt-4 max-w-[30rem] text-white/80">{body}</p>
      </div>
    </article>
  );
}
