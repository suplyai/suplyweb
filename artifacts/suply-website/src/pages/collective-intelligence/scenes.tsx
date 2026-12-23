/*
 * The network scene shared by the home page band and the page's hero: lanes
 * with ships moving along them, the events that put cargo at risk, and the
 * threads that carry what the network learns to one shipment.
 */
import type { MapFrame } from "@/components/maps/DotMap";
import type { Pt } from "@/lib/mercator";
import { CAPE_DIVERSION, LANES, PLACES, along, at, type Lane, type LaneKey } from "./geo";
import { Closed, INK, MapLabel, Movers, Pulse, Queue, Route, Show, Storm, Thread, WARN, WARN_DEEP, WarmPool, YourShipment } from "./marks";

/** The lane that crosses the Pacific is drawn twice, so it shows at both edges of the map. */
const WRAPPED: LaneKey[] = ["transpacific"];

export const ALL_LANES = Object.keys(LANES) as LaneKey[];
export const YOUR_LANES: LaneKey[] = ["ecuadorEurope", "colombiaUs"];

export function LaneSet({
  frame,
  lanes,
  on = true,
  dark = false,
  stagger = 0,
  emphasis = [],
}: {
  frame: MapFrame;
  lanes: LaneKey[];
  on?: boolean;
  dark?: boolean;
  /** Seconds between lanes as they appear. */
  stagger?: number;
  /** Lanes drawn stronger than the rest. */
  emphasis?: LaneKey[];
}) {
  const ink = dark ? "#ffffff" : INK;
  const draw = (lane: Lane, i: number) => {
    const strong = emphasis.includes(lane.key as LaneKey);
    return (
      <Show key={lane.key} on={on} delay={i * stagger}>
        <Route lane={lane} px={frame.px} color={ink} opacity={strong ? 0.42 : dark ? 0.2 : 0.14} width={strong ? 1.6 : 1.2} />
        <Movers lane={lane} px={frame.px} color={ink} opacity={strong ? 0.9 : dark ? 0.6 : 0.5} seed={i + 1} size={strong ? 2.6 : 2.2} />
      </Show>
    );
  };
  return (
    <g>
      {lanes.map((k, i) => draw(LANES[k], i))}
      <g transform="translate(180 0)">{lanes.filter((k) => WRAPPED.includes(k)).map((k, i) => draw(LANES[k], i))}</g>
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

export function NetworkLabels({
  frame,
  marks,
  on = true,
  dark = false,
  storm = false,
  you = SCENE.you,
}: {
  frame: MapFrame;
  marks: SceneMarks;
  on?: boolean;
  dark?: boolean;
  storm?: boolean;
  you?: Pt;
}) {
  const tone = dark ? "dark" : "light";
  return (
    <>
      <MapLabel frame={frame} at={SCENE.warm} side="t" on={on} tone={tone} accent={WARN} delay={0.6}>
        {marks.weather}
      </MapLabel>
      <MapLabel frame={frame} at={SCENE.rotterdam} on={on} tone={tone} accent={WARN} delay={1.2}>
        {marks.congestion}
      </MapLabel>
      <MapLabel frame={frame} at={SCENE.bab} on={on} tone={tone} accent={WARN} delay={0.9}>
        {marks.diversion}
      </MapLabel>
      {storm && marks.storm && (
        <MapLabel frame={frame} at={SCENE.storm} side="l" on={on} tone={tone} accent={WARN} delay={1.4}>
          {marks.storm}
        </MapLabel>
      )}
      {marks.you && (
        <MapLabel frame={frame} at={you} side="b" tone={tone} strong>
          {marks.you}
        </MapLabel>
      )}
    </>
  );
}

export { YourShipment };
