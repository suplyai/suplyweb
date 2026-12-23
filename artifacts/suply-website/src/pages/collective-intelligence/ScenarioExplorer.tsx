import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { DotMap, type MapFrame } from "@/components/maps/DotMap";
import { Button, SmartLink } from "@/components/site/primitives";
import { stickyTop, useHeaderVisible } from "@/hooks/useHeaderVisible";
import type { Pt, ViewBox } from "@/lib/mercator";
import { cn } from "@/lib/utils";
import type { CollectiveCopy, ScenarioKey } from "./copy";
import {
  BOGOTA_MIAMI_TORONTO,
  CAPE_DIVERSION,
  CLOSED_AIRSPACE,
  DETOUR_MUMBAI_LONDON,
  FEEDER_FELIXSTOWE,
  FEEDER_GDANSK,
  FEEDER_GOTHENBURG,
  FLIGHTS,
  LANES,
  PLACES,
  TRUCK_GOTHENBURG,
  along,
  at,
  box,
  laneLength,
  type Lane,
} from "./geo";
import {
  AtPx,
  Closed,
  ClosedAirspace,
  Evidence,
  Heat,
  INK,
  MapLabel,
  Movers,
  Pulse,
  Queue,
  Rain,
  Route,
  SIGNAL,
  Show,
  Skipped,
  Spot,
  Thread,
  WARN,
  WARN_DEEP,
  WarmPool,
  YourShipment,
} from "./marks";
import { LaneSet } from "./scenes";

type Stage = 0 | 1 | 2 | 3;
type Side = "r" | "l" | "t" | "b";

interface ScenarioMap {
  /** Where the camera looks at each stage. */
  focus: [ViewBox, ViewBox, ViewBox, ViewBox];
  /** The labels' places, and the side each label sits on. */
  event: [Pt, Side?];
  hub: [Pt, Side?];
  you: [Pt, Side?];
  plan: [Pt, Side?];
  draw: (f: MapFrame, stage: Stage) => ReactNode;
}

/** The camera's widest view, in map units: it sets the size of the dots. */
const BASE: ViewBox = { x: 0, y: 0, w: 100, h: 56 };
const P = PLACES;

/** Ships along a route that isn't one of the network's main lanes. */
function Extra({ lane, f, seed = 1, color = "#ffffff", opacity = 0.2 }: { lane: Lane; f: MapFrame; seed?: number; color?: string; opacity?: number }) {
  return (
    <>
      <Route lane={lane} px={f.px} color={color} opacity={opacity} />
      <Movers lane={lane} px={f.px} color={color} opacity={0.6} seed={seed} spacing={10} speed={1.6} />
    </>
  );
}

/** The recommended plan: a green route with your cargo moving along it. */
function Plan({ lane, f, spacing = 14 }: { lane: Lane; f: MapFrame; spacing?: number }) {
  return (
    <>
      <Route lane={lane} px={f.px} color={SIGNAL} opacity={0.95} width={2.2} />
      <Movers lane={lane} px={f.px} color={SIGNAL} opacity={1} size={2.8} spacing={spacing} speed={2.4} seed={9} />
    </>
  );
}

const posorja = at(P.posorja);
const balboa = at(P.balboa);
const warm = at([-99, -4]);
const rain = at([-79.6, -1.7]);
const farms = at([-79.45, -2.1]);
const bab = at(P.babElMandeb);
const cape = at(P.capeOfGoodHope);
const vessel = along(CAPE_DIVERSION, 0.045);
const rotterdam = at(P.rotterdam);
const antwerp = at(P.antwerp);
const gothenburg = at(P.gothenburg);

// The air scenarios
const miami = at(P.miami);
const florida = at([-81.6, 28.6]);
const bogota = at(P.bogota);
const toronto = at(P.toronto);
const mumbai = at(P.mumbai);
const london = at(P.london);
const closed = CLOSED_AIRSPACE.at;
const detoured = along(DETOUR_MUMBAI_LONDON, 0.42);
const nairobi = at(P.nairobi);
const amsterdam = at(P.amsterdam);
const full = along(FLIGHTS.nairobiAmsterdam, 0.4);

const MAPS: Record<ScenarioKey, ScenarioMap> = {
  elnino: {
    focus: [box([-124, 16], [-58, -22]), box([-104, 22], [-60, -10]), box([-100, 7], [-60, -12]), box([-98, 58], [10, -16])],
    event: [warm, "t"],
    hub: [balboa, "r"],
    you: [posorja, "b"],
    plan: [along(LANES.ecuadorEurope, 0.4), "t"],
    draw: (f, s) => (
      <>
        <LaneSet frame={f} lanes={["ecuadorEurope", "chileUsEast", "brazilEurope", "usEurope"]} dark />
        <WarmPool frame={f} at={warm} rx={17} ry={6} name="ex-warm" />
        <Rain at={rain} px={f.px} />
        <Show on={s >= 1}>
          <Evidence at={balboa} px={f.px} ring={INK} seed={11} />
          <Evidence at={posorja} px={f.px} ring={INK} count={8} spread={11} seed={12} />
        </Show>
        <Show on={s >= 2}>
          <AtPx at={farms} px={f.px}>
            {[
              [-13, -5],
              [9, -12],
              [3, 11],
            ].map(([x, y], i) => (
              <g key={i} transform={`translate(${x} ${y})`}>
                <circle r={5.5} fill={INK} />
                <circle r={4} fill={WARN} />
              </g>
            ))}
          </AtPx>
          <Thread from={warm} to={posorja} px={f.px} color="#ffffff" spark={WARN} opacity={0.35} />
          <Thread from={balboa} to={posorja} px={f.px} color="#ffffff" spark={WARN} opacity={0.35} begin={1.3} bow={-0.25} />
          <YourShipment at={posorja} px={f.px} dark />
        </Show>
        <Show on={s === 3}>
          <Plan lane={LANES.ecuadorEurope} f={f} />
          <Skipped at={balboa} px={f.px} color={SIGNAL} ring={INK} />
        </Show>
      </>
    ),
  },
  redsea: {
    focus: [box([20, 34], [82, -2]), box([-26, 56], [90, -46]), box([44, 32], [90, -6]), box([-26, 58], [90, -46])],
    event: [bab, "r"],
    hub: [cape, "r"],
    you: [vessel, "l"],
    plan: [rotterdam, "r"],
    draw: (f, s) => (
      <>
        <Show on={s < 1}>
          <LaneSet frame={f} lanes={["asiaEurope", "indiaEurope"]} dark />
        </Show>
        <Show on={s >= 1}>
          <Route lane={LANES.asiaEurope} px={f.px} color="#ffffff" opacity={0.12} dashed />
          <Route lane={LANES.indiaEurope} px={f.px} color="#ffffff" opacity={0.12} dashed />
        </Show>
        <LaneSet frame={f} lanes={["southAfricaEurope", "brazilEurope"]} dark />
        <Closed at={bab} px={f.px} />
        <Show on={s >= 1}>
          <Route lane={CAPE_DIVERSION} px={f.px} color={WARN} opacity={0.9} width={1.5} dashed />
          <Movers lane={CAPE_DIVERSION} px={f.px} color="#ffffff" opacity={0.85} spacing={13} seed={5} />
          <Evidence at={cape} px={f.px} ring={INK} spread={14} seed={21} />
        </Show>
        <Show on={s >= 2}>
          <Thread from={bab} to={vessel} px={f.px} color="#ffffff" spark={WARN} opacity={0.35} bow={-0.3} />
          <YourShipment at={vessel} px={f.px} dark />
        </Show>
        <Show on={s === 3}>
          <Plan lane={CAPE_DIVERSION} f={f} />
          <Spot at={rotterdam} px={f.px} color={SIGNAL} ring={INK} r={4.5} />
        </Show>
      </>
    ),
  },
  congestion: {
    focus: [box([-20, 64], [34, 44]), box([-18, 64], [34, 45]), box([-14, 62], [28, 46]), box([-12, 62], [30, 47])],
    event: [antwerp, "b"],
    hub: [along(FEEDER_GOTHENBURG, 0.45), "l"],
    you: [rotterdam, "l"],
    plan: [along(TRUCK_GOTHENBURG, 0.62), "r"],
    draw: (f, s) => (
      <>
        <LaneSet frame={f} lanes={["usEurope", "ecuadorEurope", "southAfricaEurope"]} dark />
        <Extra lane={FEEDER_FELIXSTOWE} f={f} seed={2} />
        <Extra lane={FEEDER_GDANSK} f={f} seed={3} />
        <Extra lane={FEEDER_GOTHENBURG} f={f} seed={4} />
        <Queue at={at([3.1, 52.3])} px={f.px} count={12} color="#ffffff" />
        <Pulse at={rotterdam} px={f.px} from={6} to={26} />
        <Pulse at={antwerp} px={f.px} from={6} to={22} begin={1.2} />
        <Spot at={antwerp} px={f.px} color={WARN_DEEP} ring={INK} />
        <Show on={s >= 1}>
          <Evidence at={rotterdam} px={f.px} ring={INK} count={12} spread={15} seed={31} />
          <Skipped at={along(FEEDER_GOTHENBURG, 0.45)} px={f.px} color={WARN} ring={INK} />
        </Show>
        <Show on={s >= 2}>
          <Thread from={antwerp} to={rotterdam} px={f.px} color="#ffffff" spark={WARN} opacity={0.35} />
          <YourShipment at={rotterdam} px={f.px} dark />
        </Show>
        <Show on={s === 3}>
          <Plan lane={TRUCK_GOTHENBURG} f={f} />
          <Spot at={gothenburg} px={f.px} color={SIGNAL} ring={INK} r={4.5} />
        </Show>
      </>
    ),
  },
  heatwave: {
    focus: [box([-100, 38], [-62, 14]), box([-94, 34], [-68, 18]), box([-92, 36], [-64, 0]), box([-98, 48], [-60, 0])],
    event: [florida, "t"],
    hub: [miami, "l"],
    you: [bogota, "b"],
    plan: [along(BOGOTA_MIAMI_TORONTO, 0.74), "r"],
    draw: (f, s) => (
      <>
        <LaneSet frame={f} lanes={["limaMiami", "quitoAmsterdam", "santiagoLosAngeles"]} dark />
        <WarmPool frame={f} at={florida} rx={6} ry={4} name="ex-heat" />
        <Heat at={miami} px={f.px} />
        <Show on={s >= 1}>
          <Evidence at={miami} px={f.px} ring={INK} count={12} spread={16} seed={41} />
        </Show>
        <Show on={s >= 2}>
          <Route lane={BOGOTA_MIAMI_TORONTO} px={f.px} color="#ffffff" opacity={0.3} width={1.4} />
          <Thread from={florida} to={bogota} px={f.px} color="#ffffff" spark={WARN} opacity={0.35} bow={0.25} />
          <Thread from={miami} to={bogota} px={f.px} color="#ffffff" spark={WARN} opacity={0.35} begin={1.3} bow={-0.25} />
          <YourShipment at={bogota} px={f.px} dark />
        </Show>
        <Show on={s === 3}>
          <Plan lane={BOGOTA_MIAMI_TORONTO} f={f} spacing={18} />
          <Spot at={miami} px={f.px} color={SIGNAL} ring={INK} r={4.5} />
          <Spot at={toronto} px={f.px} color={SIGNAL} ring={INK} r={4.5} />
        </Show>
      </>
    ),
  },
  airspace: {
    focus: [box([22, 48], [80, 12]), box([-12, 58], [84, 4]), box([44, 38], [90, 4]), box([-12, 58], [84, 4])],
    event: [closed, "t"],
    hub: [detoured, "b"],
    you: [mumbai, "r"],
    plan: [london, "r"],
    draw: (f, s) => (
      <>
        <Show on={s < 1}>
          <LaneSet frame={f} lanes={["mumbaiLondon"]} dark />
        </Show>
        <Show on={s >= 1}>
          <Route lane={FLIGHTS.mumbaiLondon} px={f.px} color="#ffffff" opacity={0.12} dashed />
        </Show>
        <LaneSet frame={f} lanes={["nairobiHongKong", "capeTownLondon", "nairobiAmsterdam"]} dark />
        <ClosedAirspace at={closed} rx={CLOSED_AIRSPACE.rx} ry={CLOSED_AIRSPACE.ry} px={f.px} />
        <Show on={s >= 1}>
          <Route lane={DETOUR_MUMBAI_LONDON} px={f.px} color={WARN} opacity={0.9} width={1.5} />
          <Movers lane={DETOUR_MUMBAI_LONDON} px={f.px} color="#ffffff" opacity={0.85} spacing={14} seed={5} />
          <Evidence at={detoured} px={f.px} ring={INK} spread={14} seed={51} />
        </Show>
        <Show on={s >= 2}>
          <Thread from={closed} to={mumbai} px={f.px} color="#ffffff" spark={WARN} opacity={0.35} bow={-0.3} />
          <YourShipment at={mumbai} px={f.px} dark />
        </Show>
        <Show on={s === 3}>
          <Plan lane={DETOUR_MUMBAI_LONDON} f={f} spacing={laneLength(DETOUR_MUMBAI_LONDON) / 2} />
          <Spot at={london} px={f.px} color={SIGNAL} ring={INK} r={4.5} />
        </Show>
      </>
    ),
  },
  valentine: {
    focus: [box([10, 24], [62, -20]), box([-8, 58], [58, -10]), box([14, 20], [58, -18]), box([-8, 58], [58, -10])],
    event: [nairobi, "r"],
    hub: [full, "r"],
    you: [nairobi, "l"],
    plan: [amsterdam, "l"],
    draw: (f, s) => (
      <>
        <LaneSet frame={f} lanes={["nairobiAmsterdam", "nairobiHongKong", "capeTownLondon"]} dark />
        <Queue at={nairobi} px={f.px} count={16} seed={13} color="#ffffff" />
        <Pulse at={nairobi} px={f.px} from={6} to={26} />
        <Pulse at={nairobi} px={f.px} from={6} to={26} begin={1.4} />
        <Show on={s >= 1}>
          <Evidence at={nairobi} px={f.px} ring={INK} count={10} spread={14} seed={61} />
          <Evidence at={amsterdam} px={f.px} ring={INK} count={8} spread={11} seed={62} />
          <Skipped at={full} px={f.px} color={WARN} ring={INK} />
        </Show>
        <Show on={s >= 2}>
          <Thread from={amsterdam} to={nairobi} px={f.px} color="#ffffff" spark={WARN} opacity={0.35} bow={0.25} />
          <YourShipment at={nairobi} px={f.px} dark />
        </Show>
        <Show on={s === 3}>
          <Plan lane={FLIGHTS.nairobiAmsterdam} f={f} spacing={laneLength(FLIGHTS.nairobiAmsterdam) / 2} />
          <Spot at={amsterdam} px={f.px} color={SIGNAL} ring={INK} r={4.5} />
        </Show>
      </>
    ),
  },
};

/**
 * "From global complexity to individual clarity": three illustrative
 * scenarios, each in four stages. The map follows along: the event, what the
 * network has seen, your shipment, and the recommended plan.
 */
export function ScenarioExplorer({ c, reduced }: { c: CollectiveCopy["scenarios"]; reduced: boolean }) {
  const [active, setActive] = useState(0);
  const [stage, setStage] = useState<Stage>(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const headerVisible = useHeaderVisible();
  const scenario = c.items[active];
  const map = MAPS[scenario.key];

  const choose = (i: number) => {
    setActive(i);
    setStage(0);
  };
  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = c.items.length;
    const to = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (to < 0) return;
    e.preventDefault();
    choose(to);
    tabs.current[to]?.focus();
  };

  const label = (at: [Pt, Side?], on: boolean, text: string, f: MapFrame, opts: { accent?: string; strong?: boolean } = {}) => (
    <MapLabel frame={f} at={at[0]} side={at[1]} on={on} tone="dark" accent={opts.accent} strong={opts.strong} delay={0.4}>
      {text}
    </MapLabel>
  );

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div role="tablist" aria-label={c.title} className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
          {c.items.map((s, i) => (
            <button
              key={s.key}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`scenario-tab-${s.key}`}
              aria-selected={i === active}
              aria-controls={`scenario-${s.key}`}
              tabIndex={i === active ? 0 : -1}
              onClick={() => choose(i)}
              onKeyDown={(e) => onTabKey(e, i)}
              className={cn(
                "shrink-0 whitespace-nowrap rounded-full px-4 py-2.5 text-[0.9375rem] font-medium transition-colors duration-300",
                i === active ? "bg-white text-ink" : "bg-white/10 text-white/80 hover:bg-white/15 hover:text-white",
              )}
            >
              {s.tab}
            </button>
          ))}
        </div>
        <p className="text-[0.875rem] text-white/60">{c.label}</p>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:gap-8">
        <div className="z-10 lg:sticky lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:self-start max-lg:sticky" style={{ top: stickyTop(headerVisible, "0.75rem") }}>
          <div className="relative aspect-[4/3] overflow-hidden rounded-[1.5rem] bg-[#0d0e0d] ring-1 ring-inset ring-white/10 sm:aspect-[16/10] lg:aspect-auto lg:h-[min(36rem,calc(100svh-var(--header-h)-3rem))]">
            <DotMap
              focus={map.focus[stage]}
              base={BASE}
              aspect={4 / 3}
              tone="dark"
              detail
              reduced={reduced}
              duration={1.4}
              className="absolute inset-0"
              svg={(f) => map.draw(f, stage)}
              html={(f) => (
                <>
                  {/* The event's label gives way once the map turns to your shipment (on a phone) and to the plan; on a phone the plan keeps only your shipment's label beside it. */}
                  {label(map.event, stage < 2 || (stage === 2 && f.w >= 480), scenario.marks.event, f, { accent: WARN })}
                  {label(map.hub, stage >= 1 && (stage < 3 || f.w >= 480), scenario.marks.hub, f, { accent: WARN })}
                  {label(map.you, stage >= 2, scenario.marks.you, f, { strong: true })}
                  {label(map.plan, stage === 3, scenario.marks.plan, f, { accent: SIGNAL })}
                </>
              )}
            />
            <ol aria-hidden className="pointer-events-none absolute bottom-3 left-3 flex gap-1.5">
              {c.stageNames.map((_, i) => (
                <li key={i} className={cn("h-1 w-6 rounded-full transition-colors duration-500", i <= stage ? "bg-white" : "bg-white/20")} />
              ))}
            </ol>
          </div>
        </div>

        <div className="lg:col-span-5 lg:col-start-1 lg:row-start-1">
          {c.items.map((s, k) => (
            <div
              key={s.key}
              role="tabpanel"
              id={`scenario-${s.key}`}
              aria-labelledby={`scenario-tab-${s.key}`}
              style={k === active ? undefined : { display: "none" }}
            >
              <h3 className="type-h3 text-balance text-white">{s.title}</h3>
              <ol className="mt-7">
                {s.stages.map((text, i) => {
                  const open = k === active && i === stage;
                  const done = k === active && i < stage;
                  return (
                    <li key={i} className="relative pb-2 pl-12">
                      {i < 3 && <span aria-hidden className="absolute bottom-0 left-[0.9375rem] top-9 w-px bg-white/15" />}
                      <button
                        type="button"
                        aria-expanded={open}
                        aria-controls={`scenario-${s.key}-stage-${i}`}
                        onClick={() => setStage(i as Stage)}
                        className="group flex min-h-11 w-full items-center gap-3 text-left"
                      >
                        <span
                          aria-hidden
                          className={cn(
                            "absolute left-0 top-1 flex h-[1.875rem] w-[1.875rem] items-center justify-center rounded-full text-[0.875rem] font-medium tabular-nums transition-colors duration-300",
                            open ? "bg-white text-ink" : done ? "bg-white/25 text-white" : "bg-white/10 text-white/70 group-hover:bg-white/15",
                          )}
                        >
                          {i + 1}
                        </span>
                        <span className={cn("text-[1.0625rem] font-medium leading-snug transition-colors", open ? "text-white" : "text-white/70 group-hover:text-white")}>
                          {c.stageNames[i]}
                        </span>
                      </button>
                      <div
                        id={`scenario-${s.key}-stage-${i}`}
                        inert={!open}
                        className={cn("grid transition-[grid-template-rows] duration-500 ease-out", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}
                      >
                        <div className="overflow-hidden">
                          <p className="pb-4 pt-1 text-[1rem] leading-[1.65] text-white/75 md:text-[1.0625rem]">{text}</p>
                          {i === 2 && (
                            <div className="mb-5 rounded-[1rem] bg-white/[0.06] p-4 ring-1 ring-inset ring-white/10">
                              <p className="text-[2rem] leading-none tracking-[-0.03em] tabular-nums text-white md:text-[2.5rem]">{s.figure.value}</p>
                              <p className="mt-2 text-[0.9375rem] leading-snug text-white/75">{s.figure.label}</p>
                              <p className="mt-3 text-[0.8125rem] text-white/55">{c.figureLabel}</p>
                            </div>
                          )}
                          {i === 3 && (
                            <div className="mb-5">
                              <p className="flex gap-2.5 text-[1.0625rem] font-medium leading-snug text-white">
                                <span aria-hidden className="mt-[0.4rem] h-2.5 w-2.5 shrink-0 rounded-full bg-signal" />
                                {s.outcome}
                              </p>
                              {s.link && (
                                <SmartLink href={s.link.href} className="mt-4 inline-flex items-center gap-1.5 text-[0.9375rem] text-white underline decoration-white/30 underline-offset-4 hover:decoration-white">
                                  {s.link.label}
                                </SmartLink>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
              {k === active && (
                <Button
                  variant="light"
                  className="mt-4"
                  onClick={() => setStage(stage < 3 ? ((stage + 1) as Stage) : 0)}
                  arrow={stage < 3}
                >
                  {stage < 3 ? `${c.next}: ${c.stageNames[stage + 1]}` : c.again}
                </Button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
