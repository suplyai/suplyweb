/*
 * The network scene shared by the home page band and the page's hero: lanes
 * with ships moving along them (or flights, for the air version), the events
 * that put cargo at risk, and the threads that carry what the network learns
 * to one shipment.
 */
import type { ComponentProps } from "react";
import type { MapFrame } from "@/components/maps/DotMap";
import type { Pt } from "@/lib/mercator";
import type { Mode } from "./copy";
import {
  CAPE_DIVERSION,
  CLOSED_AIRSPACE,
  DETOUR_MUMBAI_LONDON,
  FLIGHTS,
  LANES,
  PLACES,
  ROUTES,
  along,
  at,
  type FlightKey,
  type Lane,
  type LaneKey,
  type RouteKey,
} from "./geo";
import { Closed, ClosedAirspace, Heat, INK, MapLabel, Movers, Pulse, Queue, Route, Show, Storm, Thread, WARN, WARN_DEEP, WarmPool, YourShipment } from "./marks";

/** Routes that cross the Pacific are drawn twice, so they show at both edges of the map. */
const WRAPPED: RouteKey[] = ["transpacific", "seattleTokyo"];

export const ALL_LANES = Object.keys(LANES) as LaneKey[];
export const YOUR_LANES: LaneKey[] = ["ecuadorEurope", "colombiaUs"];
export const ALL_FLIGHTS = Object.keys(FLIGHTS) as FlightKey[];
export const YOUR_FLIGHTS: FlightKey[] = ["bogotaMiami", "quitoAmsterdam"];

export function LaneSet({
  frame,
  lanes,
  on = true,
  dark = false,
  stagger = 0,
  emphasis = [],
}: {
  frame: MapFrame;
  lanes: RouteKey[];
  on?: boolean;
  dark?: boolean;
  /** Seconds between lanes as they appear. */
  stagger?: number;
  /** Lanes drawn stronger than the rest. */
  emphasis?: RouteKey[];
}) {
  const ink = dark ? "#ffffff" : INK;
  const draw = (lane: Lane, i: number) => {
    const strong = emphasis.includes(lane.key as RouteKey);
    return (
      <Show key={lane.key} on={on} delay={i * stagger}>
        <Route lane={lane} px={frame.px} color={ink} opacity={strong ? 0.42 : dark ? 0.2 : 0.14} width={strong ? 1.6 : 1.2} />
        <Movers lane={lane} px={frame.px} color={ink} opacity={strong ? 0.9 : dark ? 0.6 : 0.5} seed={i + 1} size={strong ? 2.6 : 2.2} />
      </Show>
    );
  };
  return (
    <g>
      {lanes.map((k, i) => draw(ROUTES[k], i))}
      <g transform="translate(180 0)">{lanes.filter((k) => WRAPPED.includes(k)).map((k, i) => draw(ROUTES[k], i))}</g>
    </g>
  );
}

/** Where things happen in the network scene. */
export const SCENE = {
  warm: at([-99, -4]),
  rotterdam: at(PLACES.rotterdam),
  queue: at([3.1, 52.35]),
  bab: at(PLACES.babElMandeb),
  cape: at([20, -36.5]),
  storm: at([131, 19]),
  you: along(LANES.ecuadorEurope, 0.56),
};

/** Where things happen in the air version: a heatwave in Miami, a crowded hub, closed airspace, a typhoon. */
export const AIR_SCENE = {
  heat: at(PLACES.miami),
  hub: at(PLACES.amsterdam),
  closed: CLOSED_AIRSPACE.at,
  storm: at([118, 19]),
  you: along(FLIGHTS.quitoAmsterdam, 0.5),
};

export interface SceneMarks {
  weather: string;
  congestion: string;
  diversion: string;
  you?: string;
  storm?: string;
}

/** The events, and the threads that bring what they mean to your shipment. */
export function NetworkEvents({
  frame,
  on = true,
  dark = false,
  storm = false,
  threads = true,
  you = SCENE.you,
}: {
  frame: MapFrame;
  on?: boolean;
  dark?: boolean;
  storm?: boolean;
  threads?: boolean;
  you?: Pt;
}) {
  const px = frame.px;
  const ink = dark ? "#ffffff" : INK;
  const feeds: { from: Pt; spark: string; begin: number }[] = [
    { from: SCENE.warm, spark: WARN_DEEP, begin: 0 },
    { from: SCENE.rotterdam, spark: WARN_DEEP, begin: 1.1 },
    { from: SCENE.bab, spark: WARN_DEEP, begin: 2.2 },
    { from: along(LANES.brazilEurope, 0.45), spark: ink, begin: 0.6 },
    { from: along(LANES.usEurope, 0.35), spark: ink, begin: 1.7 },
    { from: along(LANES.chileUsEast, 0.7), spark: ink, begin: 2.8 },
  ];
  return (
    <g>
      <Show on={on} delay={0.5}>
        <WarmPool frame={frame} at={SCENE.warm} rx={17} ry={6} />
      </Show>
      <Show on={on} delay={0.8}>
        <Route lane={CAPE_DIVERSION} px={px} color={WARN} opacity={0.9} width={1.4} dashed />
        <Closed at={SCENE.bab} px={px} />
      </Show>
      <Show on={on} delay={1.1}>
        <Queue at={SCENE.queue} px={px} color={ink} />
        <Pulse at={SCENE.rotterdam} px={px} color={WARN} from={6} to={24} />
        <Pulse at={SCENE.rotterdam} px={px} color={WARN} from={6} to={24} begin={1.4} />
      </Show>
      {storm && (
        <>
          <Show on={on} delay={1.3}>
            <Storm at={SCENE.storm} px={px} />
          </Show>
          <g transform="translate(-180 0)">
            <Show on={on} delay={1.3}>
              <Storm at={SCENE.storm} px={px} />
            </Show>
          </g>
        </>
      )}
      {threads && (
        <Show on={on} delay={1.6}>
          {feeds.map((f, i) => (
            <Thread key={i} from={f.from} to={you} px={px} color={ink} spark={f.spark} begin={f.begin} dur={3.3} opacity={dark ? 0.32 : 0.26} />
          ))}
        </Show>
      )}
    </g>
  );
}

/** The events of the air version: heat on the tarmac, a crowded hub, closed airspace and the detour round it. */
export function AirEvents({
  frame,
  on = true,
  dark = false,
  storm = false,
  threads = true,
  you = AIR_SCENE.you,
}: {
  frame: MapFrame;
  on?: boolean;
  dark?: boolean;
  storm?: boolean;
  threads?: boolean;
  you?: Pt;
}) {
  const px = frame.px;
  const ink = dark ? "#ffffff" : INK;
  const feeds: { from: Pt; spark: string; begin: number }[] = [
    { from: AIR_SCENE.heat, spark: WARN_DEEP, begin: 0 },
    { from: AIR_SCENE.hub, spark: WARN_DEEP, begin: 1.1 },
    { from: AIR_SCENE.closed, spark: WARN_DEEP, begin: 2.2 },
    { from: along(FLIGHTS.limaMiami, 0.5), spark: ink, begin: 0.6 },
    { from: along(FLIGHTS.saoPauloFrankfurt, 0.45), spark: ink, begin: 1.7 },
    { from: along(FLIGHTS.nairobiAmsterdam, 0.55), spark: ink, begin: 2.8 },
  ];
  return (
    <g>
      <Show on={on} delay={0.5}>
        <Heat at={AIR_SCENE.heat} px={px} />
      </Show>
      <Show on={on} delay={0.8}>
        <ClosedAirspace at={CLOSED_AIRSPACE.at} rx={CLOSED_AIRSPACE.rx} ry={CLOSED_AIRSPACE.ry} px={px} />
        <Route lane={DETOUR_MUMBAI_LONDON} px={px} color={WARN} opacity={0.9} width={1.4} />
      </Show>
      <Show on={on} delay={1.1}>
        <Queue at={AIR_SCENE.hub} px={px} color={ink} />
        <Pulse at={AIR_SCENE.hub} px={px} color={WARN} from={6} to={24} />
        <Pulse at={AIR_SCENE.hub} px={px} color={WARN} from={6} to={24} begin={1.4} />
      </Show>
      {storm && (
        <Show on={on} delay={1.3}>
          <Storm at={AIR_SCENE.storm} px={px} />
        </Show>
      )}
      {threads && (
        <Show on={on} delay={1.6}>
          {feeds.map((f, i) => (
            <Thread key={i} from={f.from} to={you} px={px} color={ink} spark={f.spark} begin={f.begin} dur={3.3} opacity={dark ? 0.32 : 0.26} />
          ))}
        </Show>
      )}
    </g>
  );
}

type Side = ComponentProps<typeof MapLabel>["side"];

/** Where each event's label sits, in each version. */
const LABELS: Record<Mode, { weather: [Pt, Side]; congestion: [Pt, Side]; diversion: [Pt, Side]; storm: [Pt, Side]; you: Pt }> = {
  ocean: { weather: [SCENE.warm, "t"], congestion: [SCENE.rotterdam, "auto"], diversion: [SCENE.bab, "auto"], storm: [SCENE.storm, "l"], you: SCENE.you },
  air: { weather: [AIR_SCENE.heat, "l"], congestion: [AIR_SCENE.hub, "auto"], diversion: [AIR_SCENE.closed, "t"], storm: [AIR_SCENE.storm, "l"], you: AIR_SCENE.you },
};

export function NetworkLabels({
  frame,
  marks,
  mode = "ocean",
  on = true,
  shown = true,
  dark = false,
  storm = false,
  you,
}: {
  frame: MapFrame;
  marks: SceneMarks;
  mode?: Mode;
  /** Whether the network's events are showing. */
  on?: boolean;
  /** Whether this version's labels show at all: the hero fades one version out as the other comes in. */
  shown?: boolean;
  dark?: boolean;
  storm?: boolean;
  you?: Pt;
}) {
  const tone = dark ? "dark" : "light";
  const at = LABELS[mode];
  const events = on && shown;
  return (
    <>
      <MapLabel frame={frame} at={at.weather[0]} side={at.weather[1]} on={events} tone={tone} accent={WARN} delay={0.6}>
        {marks.weather}
      </MapLabel>
      <MapLabel frame={frame} at={at.congestion[0]} side={at.congestion[1]} on={events} tone={tone} accent={WARN} delay={1.2}>
        {marks.congestion}
      </MapLabel>
      <MapLabel frame={frame} at={at.diversion[0]} side={at.diversion[1]} on={events} tone={tone} accent={WARN} delay={0.9}>
        {marks.diversion}
      </MapLabel>
      {storm && marks.storm && (
        <MapLabel frame={frame} at={at.storm[0]} side={at.storm[1]} on={events} tone={tone} accent={WARN} delay={1.4}>
          {marks.storm}
        </MapLabel>
      )}
      {marks.you && (
        <MapLabel frame={frame} at={you ?? at.you} side="b" on={shown} tone={tone} strong>
          {marks.you}
        </MapLabel>
      )}
    </>
  );
}

export { YourShipment };
