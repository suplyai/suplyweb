import { useInView } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { DotMap, type MapFrame } from "@/components/maps/DotMap";
import type { Pt, ViewBox } from "@/lib/mercator";
import { cn } from "@/lib/utils";
import { CAPE_DIVERSION, PLACES, at, box } from "./geo";
import type { CollectiveCopy, LayerKey } from "./copy";
import { Closed, MapLabel, Movers, Pulse, Queue, Rain, Route, Show, Skipped, Spot, Storm, Swell, WARN, WARN_DEEP, WarmPool } from "./marks";
import { ALL_LANES, LaneSet } from "./scenes";

const CYCLE_MS = 6500;

/** The whole world, which sets the size of the dots as the camera moves between layers. */
const WORLD: ViewBox = box([-130, 66], [150, -44]);

type Side = "r" | "l" | "t" | "b";

interface LayerScene {
  focus: ViewBox;
  /** Where each of the layer's two labels sits, and on which side of its place. */
  marks: [Pt, Pt];
  sides?: [Side?, Side?];
  draw: (f: MapFrame) => ReactNode;
}

const P = PLACES;
const manzanillo = at([-104.3, 19.05]);
const swell = at([146, 33]);
const disease = at([-75.6, 5.8]);
const frost = at([-71, -34.5]);
const capeLabel = at([20, -36]);

const SCENES: Record<LayerKey, LayerScene> = {
  climate: {
    focus: box([-126, 20], [-48, -28]),
    marks: [at([-99, -4]), at([-79.6, -1.6])],
    sides: ["t", "r"],
    draw: (f) => (
      <>
        <WarmPool frame={f} at={at([-99, -4])} rx={17} ry={6} name="layer-warm" />
        <Rain at={at([-79.6, -1.6])} px={f.px} />
      </>
    ),
  },
  geopolitics: {
    focus: box([-26, 44], [86, -44]),
    marks: [at(P.babElMandeb), capeLabel],
    draw: (f) => (
      <>
        <Route lane={CAPE_DIVERSION} px={f.px} color={WARN} opacity={0.95} width={1.5} dashed />
        <Movers lane={CAPE_DIVERSION} px={f.px} color={WARN_DEEP} opacity={0.9} seed={7} spacing={20} />
        <Closed at={at(P.babElMandeb)} px={f.px} />
      </>
    ),
  },
  ports: {
    focus: box([-22, 64], [32, 42]),
    marks: [at(P.rotterdam), at(P.hamburg)],
    draw: (f) => (
      <>
        <Queue at={at([3.1, 52.3])} px={f.px} count={12} />
        <Pulse at={at(P.rotterdam)} px={f.px} from={6} to={26} />
        <Pulse at={at(P.rotterdam)} px={f.px} from={6} to={26} begin={1.4} />
        <Spot at={at(P.hamburg)} px={f.px} color={WARN_DEEP} />
        <Pulse at={at(P.hamburg)} px={f.px} from={5} to={20} begin={0.7} />
      </>
    ),
  },
  schedules: {
    focus: box([-118, 32], [-58, -8]),
    marks: [at(P.panama), manzanillo],
    draw: (f) => (
      <>
        <Spot at={at(P.panama)} px={f.px} color={WARN_DEEP} />
        <Pulse at={at(P.panama)} px={f.px} from={6} to={24} />
        <Skipped at={manzanillo} px={f.px} />
      </>
    ),
  },
  ocean: {
    focus: box([98, 48], [160, 0]),
    marks: [at([131, 19]), swell],
    draw: (f) => (
      <>
        <Storm at={at([131, 19])} px={f.px} size={26} />
        <Swell at={swell} px={f.px} />
      </>
    ),
  },
  regional: {
    focus: box([-102, 16], [-26, -50]),
    marks: [disease, frost],
    draw: (f) => (
      <>
        <Spot at={disease} px={f.px} color={WARN_DEEP} />
        <Pulse at={disease} px={f.px} from={6} to={24} />
        <Spot at={frost} px={f.px} color={WARN_DEEP} />
        <Pulse at={frost} px={f.px} from={6} to={24} begin={1.2} />
      </>
    ),
  },
};

/**
 * "The world is constantly changing": six kinds of event, each shown where it
 * happens. The map glides from one to the next on its own while the section
 * is in view, until the visitor picks one.
 */
export function WorldLayers({ c, reduced }: { c: CollectiveCopy["world"]; reduced: boolean }) {
  const [active, setActive] = useState(0);
  const [chosen, setChosen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.45 });
  const cycling = inView && !chosen && !reduced;

  useEffect(() => {
    if (!cycling) return;
    const t = window.setTimeout(() => setActive((i) => (i + 1) % c.layers.length), CYCLE_MS);
    return () => window.clearTimeout(t);
  }, [cycling, active, c.layers.length]);

  const layer = c.layers[active];
  const scene = SCENES[layer.key];

  return (
    <div ref={ref} className="grid gap-8 lg:grid-cols-12 lg:gap-10">
      <ol className="border-t border-gray-20 lg:col-span-5">
        {c.layers.map((l, i) => {
          const open = i === active;
          return (
            <li key={l.key} className="relative border-b border-gray-20">
              <button
                type="button"
                aria-expanded={open}
                aria-controls={`layer-${l.key}`}
                onClick={() => {
                  setChosen(true);
                  setActive(i);
                }}
                className={cn(
                  "flex w-full items-center gap-4 py-4 text-left transition-colors duration-300 md:py-5",
                  open ? "text-ink" : "text-gray-50 hover:text-ink",
                )}
              >
                <span
                  aria-hidden
                  className={cn("h-2.5 w-2.5 shrink-0 rounded-full transition-colors duration-300", open ? "bg-warning" : "bg-gray-30")}
                />
                <span className="text-[1.125rem] font-medium leading-snug tracking-[-0.01em] md:text-[1.25rem]">{l.title}</span>
              </button>
              <div
                id={`layer-${l.key}`}
                inert={!open}
                className={cn("grid transition-[grid-template-rows] duration-500 ease-out", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}
              >
                <div className="overflow-hidden">
                  <p className="max-w-[32rem] pb-5 pl-[1.625rem] text-[1rem] leading-[1.65] text-gray-60 md:text-[1.0625rem]">{l.body}</p>
                </div>
              </div>
              {open && cycling && (
                <span
                  aria-hidden
                  key={`bar-${active}`}
                  className="absolute bottom-[-1px] left-0 h-px w-full origin-left bg-ink"
                  style={{ animation: `ci-grow ${CYCLE_MS}ms linear forwards` }}
                />
              )}
            </li>
          );
        })}
      </ol>

      <figure className="order-first lg:order-none lg:col-span-7">
        <div className="relative aspect-[4/3] overflow-hidden rounded-[1.5rem] bg-sage-5 ring-1 ring-inset ring-ink/5 lg:aspect-auto lg:h-full lg:min-h-[30rem]">
          <DotMap
            focus={scene.focus}
            base={WORLD}
            aspect={4 / 3}
            detail
            reduced={reduced}
            duration={1.5}
            className="absolute inset-0"
            svg={(f) => (
              <>
                <LaneSet frame={f} lanes={ALL_LANES} />
                {c.layers.map((l) => (
                  <Show key={l.key} on={l.key === layer.key} delay={0.35}>
                    {SCENES[l.key].draw(f)}
                  </Show>
                ))}
              </>
            )}
            html={(f) => (
              <>
                {c.layers.map((l) =>
                  SCENES[l.key].marks.map((p, k) => (
                    <MapLabel
                      key={`${l.key}-${k}`}
                      frame={f}
                      at={p}
                      side={SCENES[l.key].sides?.[k]}
                      on={l.key === layer.key}
                      accent={WARN}
                      delay={0.5 + k * 0.15}
                    >
                      {l.marks[k]}
                    </MapLabel>
                  )),
                )}
              </>
            )}
          />
        </div>
        <figcaption className="mt-3 text-[0.875rem] leading-snug text-gray-50">{c.caption}</figcaption>
      </figure>
    </div>
  );
}
