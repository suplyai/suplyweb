/*
 * Places, sea routes and flights for the Collective Intelligence maps, in the
 * units of the dotted world map (lib/mercator.ts). Sea routes follow real sea
 * lanes through waypoints (the Panama and Suez canals, the Malacca Strait,
 * round the Cape) and are drawn as smooth curves through them; flights arc
 * between airports, leg by leg. Everything here is drawn for illustration: no
 * route is a real vessel's or aircraft's track.
 */
import { project, type Pt, type ViewBox } from "@/lib/mercator";

/** [longitude, latitude] */
export type LL = readonly [number, number];

/**
 * A place in map units. The map starts at 124°E, so the western Pacific appears
 * at both edges: `west` puts a place east of 124°E on the left-hand copy, for
 * routes that cross the Pacific.
 */
export function at([lon, lat]: LL, west = false): Pt {
  return project(west && lon > 124 ? lon - 360 : lon, lat);
}

export const PLACES = {
  posorja: [-80.25, -2.7],
  callao: [-77.15, -12.05],
  sanAntonio: [-71.62, -33.59],
  balboa: [-79.57, 8.95],
  philadelphia: [-75.13, 39.9],
  newYork: [-74.05, 40.6],
  losAngeles: [-118.26, 33.73],
  santos: [-46.3, -23.97],
  rotterdam: [4.05, 51.95],
  antwerp: [4.4, 51.25],
  felixstowe: [1.33, 51.95],
  hamburg: [9.95, 53.53],
  gothenburg: [11.85, 57.69],
  gdansk: [18.65, 54.4],
  algeciras: [-5.44, 36.13],
  capeTown: [18.43, -33.91],
  nhavaSheva: [72.95, 18.95],
  singapore: [103.82, 1.26],
  hongKong: [114.17, 22.3],
  shanghai: [121.8, 31.2],
  tokyo: [139.8, 35.5],
  melbourne: [144.93, -37.84],
  bogota: [-74.15, 4.7],
  miami: [-80.29, 25.8],
  nairobi: [36.93, -1.32],
  amsterdam: [4.76, 52.31],
  babElMandeb: [43.4, 12.6],
  panama: [-79.7, 9.15],
  capeOfGoodHope: [18.47, -34.36],
  // Airports
  quito: [-78.36, -0.13],
  lima: [-77.11, -12.02],
  santiago: [-70.79, -33.39],
  saoPaulo: [-46.47, -23.43],
  toronto: [-79.63, 43.68],
  seattle: [-122.31, 47.45],
  london: [-0.45, 51.47],
  frankfurt: [8.57, 50.03],
  madrid: [-3.57, 40.47],
  dubai: [55.36, 25.25],
  mumbai: [72.87, 19.09],
} as const satisfies Record<string, LL>;

// Shared stretches of sea, so routes that meet run together.
const CHANNEL_IN: LL[] = [[-10, 43.5], [-6, 48.6], [-1, 50.2], [2, 51.15]];
const CARIBBEAN_OUT: LL[] = [[-79.9, 9.6], [-77.5, 12.5], [-74.5, 16.5], [-73.8, 19.9]];
const PACIFIC_SA_NORTH: LL[] = [[-81.6, -4.5], [-81.2, -1], [-80.8, 1], [-79.9, 5.5], [-79.5, 8.6]];
const WEST_AFRICA_NORTH: LL[] = [[2, -5], [-12, 3], [-19, 12], [-19, 22], [-14, 30], [-11, 37]];
const MED_WEST: LL[] = [[32.3, 31.3], [28, 33.6], [20, 35], [12.5, 37.2], [8.5, 38], [1, 37.4], [-5.6, 35.95], [-9.5, 37]];
const RED_SEA_NORTH: LL[] = [[45, 12.2], [43.4, 12.6], [41, 15.5], [38.5, 19.5], [35.5, 25], [33.6, 27.8], [32.55, 29.9]];

export interface Lane {
  key: string;
  points: Pt[];
  /** Flown, not sailed: drawn dashed, as an arc from each airport to the next. */
  air?: boolean;
  /** A flight that goes round something, through waypoints: drawn as a smooth curve through them. */
  via?: boolean;
}

function lane(key: string, lls: LL[], west = false): Lane {
  return { key, points: lls.map((ll) => at(ll, west)) };
}

const P = PLACES;

export const LANES = {
  ecuadorEurope: lane("ecuadorEurope", [P.posorja, [-81.2, -2.8], ...PACIFIC_SA_NORTH, P.balboa, ...CARIBBEAN_OUT, [-60, 30], [-40, 38], [-25, 45], ...CHANNEL_IN, P.rotterdam]),
  chileUsEast: lane("chileUsEast", [
    P.sanAntonio, [-72.5, -30], [-71.6, -24], [-71.2, -18.5], [-76, -14], P.callao, [-79, -8], ...PACIFIC_SA_NORTH, P.balboa,
    ...CARIBBEAN_OUT, [-72.5, 24], [-74, 30], [-74.5, 36.5], [-74.8, 38.8], P.philadelphia,
  ]),
  brazilEurope: lane("brazilEurope", [P.santos, [-44, -24.8], [-38.5, -18], [-34.3, -8], [-30, 2], [-24, 15], [-18, 28], [-12, 38], ...CHANNEL_IN, P.rotterdam]),
  southAfricaEurope: lane("southAfricaEurope", [P.capeTown, [16, -30], [10, -18], ...WEST_AFRICA_NORTH, ...CHANNEL_IN, P.rotterdam]),
  indiaEurope: lane("indiaEurope", [P.nhavaSheva, [70, 17.5], [62, 14.5], [52, 12.8], ...RED_SEA_NORTH, ...MED_WEST, ...CHANNEL_IN, P.rotterdam]),
  asiaEurope: lane("asiaEurope", [
    P.singapore, [101, 2.8], [98, 5.5], [94, 6.2], [86, 5.8], [81, 5.6], [75, 9], [65, 12.5], [52, 12.8],
    ...RED_SEA_NORTH, ...MED_WEST, ...CHANNEL_IN, P.rotterdam,
  ]),
  intraAsia: lane("intraAsia", [P.singapore, [105.5, 3], [109.5, 8.5], [112, 14], [114.6, 19.5], P.hongKong, [117.5, 23.3], [120, 25.5], [122.4, 28.5], [122.6, 30.6], P.shanghai]),
  transpacific: lane("transpacific", [P.tokyo, [141, 34.5], [150, 37.5], [160, 41], [175, 45], [-170, 46.5], [-155, 45.5], [-140, 42], [-127, 36.5], [-120.5, 34.2], P.losAngeles], true),
  usEurope: lane("usEurope", [P.newYork, [-70, 40.5], [-60, 42], [-45, 45.5], [-30, 48], [-15, 49.5], [-6, 49.2], [-1, 50.2], [2, 51.15], P.rotterdam]),
  australiaAsia: lane("australiaAsia", [P.melbourne, [141, -39.5], [130, -36.5], [117, -36], [113, -29], [110.5, -15], [107.5, -8.5], [105.8, -6.2], [106.5, -3], [104.5, 0.5], P.singapore]),
  colombiaUs: { key: "colombiaUs", points: [at(P.bogota), at(P.miami)], air: true },
  kenyaEurope: { key: "kenyaEurope", points: [at(P.nairobi), at(P.amsterdam)], air: true },
} satisfies Record<string, Lane>;

export type LaneKey = keyof typeof LANES;

function fly(key: string, lls: LL[], west = false): Lane {
  return { key, points: lls.map((ll) => at(ll, west)), air: true };
}

/** Flights for the air version of the page: perishables that travel by air, from the farms to the markets. */
export const FLIGHTS = {
  bogotaMiami: fly("bogotaMiami", [P.bogota, P.miami]),
  quitoAmsterdam: fly("quitoAmsterdam", [P.quito, P.amsterdam]),
  limaMiami: fly("limaMiami", [P.lima, P.miami]),
  santiagoLosAngeles: fly("santiagoLosAngeles", [P.santiago, P.losAngeles]),
  saoPauloFrankfurt: fly("saoPauloFrankfurt", [P.saoPaulo, P.frankfurt]),
  nairobiAmsterdam: fly("nairobiAmsterdam", [P.nairobi, P.amsterdam]),
  capeTownLondon: fly("capeTownLondon", [P.capeTown, P.london]),
  mumbaiLondon: fly("mumbaiLondon", [P.mumbai, P.london]),
  nairobiHongKong: fly("nairobiHongKong", [P.nairobi, P.dubai, P.hongKong]),
  melbourneHongKong: fly("melbourneHongKong", [P.melbourne, P.hongKong]),
  seattleTokyo: fly("seattleTokyo", [P.seattle, P.tokyo], true),
} satisfies Record<string, Lane>;

export type FlightKey = keyof typeof FLIGHTS;

/** Every sea lane and flight, by key. */
export const ROUTES: Record<LaneKey | FlightKey, Lane> = { ...LANES, ...FLIGHTS };
export type RouteKey = LaneKey | FlightKey;

/** Where the airspace is closed over the Middle East, and how far it reaches (in map units). */
export const CLOSED_AIRSPACE = { at: at([51, 34]), rx: 7, ry: 4 };

/** Mumbai to London the long way: south of the closed airspace, over Arabia, Egypt and the Mediterranean. */
export const DETOUR_MUMBAI_LONDON: Lane = {
  ...lane("detourMumbaiLondon", [P.mumbai, [66, 17.6], [58.5, 19.8], [51, 21.6], [43, 24.2], [36.5, 27.6], [31.5, 31.2], [25, 35.2], [16, 40.2], [8, 44.8], [2.5, 48.8], P.london]),
  air: true,
  via: true,
};

/** Roses from Bogotá to Toronto, changing planes in Miami. */
export const BOGOTA_MIAMI_TORONTO = fly("bogotaMiamiToronto", [P.bogota, P.miami, P.toronto]);

/** Asia–Europe the long way: India round the Cape of Good Hope when the Red Sea is closed. */
export const CAPE_DIVERSION = lane("capeDiversion", [
  P.nhavaSheva, [68, 12], [60, 2], [53, -12], [49, -27], [40, -33], [31, -35.5], [22, -36.8], [16, -33], [10, -18], ...WEST_AFRICA_NORTH,
  ...CHANNEL_IN, P.rotterdam,
]);

/** Rotterdam to Gothenburg: the feeder by sea, and by road through Denmark. */
export const FEEDER_GOTHENBURG = lane("feederGothenburg", [P.rotterdam, [4.6, 53.2], [7.5, 55], [8, 57.2], [10.5, 57.9], P.gothenburg]);
export const TRUCK_GOTHENBURG = lane("truckGothenburg", [P.rotterdam, [6.2, 52.3], [8.8, 53.1], P.hamburg, [9.6, 55.4], [12.3, 55.6], [12.95, 55.65], [12.6, 56.5], P.gothenburg]);
export const FEEDER_FELIXSTOWE = lane("feederFelixstowe", [P.rotterdam, [2.6, 52.0], P.felixstowe]);
export const FEEDER_GDANSK = lane("feederGdansk", [P.rotterdam, [4.6, 53.2], [7.5, 55], [8, 57.2], [10.5, 57.9], [11.2, 56.6], [12.6, 55.9], [13, 55.2], [15, 55], P.gdansk]);

const f = (n: number) => n.toFixed(2);

/** A smooth curve through the points (Catmull-Rom, drawn as cubic Béziers). */
export function smooth(points: Pt[]): string {
  if (points.length < 2) return "";
  let d = `M${f(points[0].x)} ${f(points[0].y)}`;
  if (points.length === 2) return `${d}L${f(points[1].x)} ${f(points[1].y)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += `C${f(c1.x)} ${f(c1.y)} ${f(c2.x)} ${f(c2.y)} ${f(p2.x)} ${f(p2.y)}`;
  }
  return d;
}

/** Where a flight's arc between two airports bends: a gentle lift to the north. */
function lift(a: Pt, b: Pt): Pt {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  let nx = -dy / len;
  let ny = dx / len;
  if (ny > 0) {
    nx = -nx;
    ny = -ny;
  }
  return { x: (a.x + b.x) / 2 + nx * len * 0.18, y: (a.y + b.y) / 2 + ny * len * 0.18 };
}

/** A flight: one arc for each leg, from airport to airport. */
export function flight(points: Pt[]): string {
  let d = `M${f(points[0].x)} ${f(points[0].y)}`;
  for (let i = 1; i < points.length; i++) {
    const c = lift(points[i - 1], points[i]);
    d += `Q${f(c.x)} ${f(c.y)} ${f(points[i].x)} ${f(points[i].y)}`;
  }
  return d;
}

export function lanePath(l: Lane): string {
  return l.air && !l.via ? flight(l.points) : smooth(l.points);
}

const traced = new WeakMap<Lane, Pt[]>();
/** The route as short straight steps: a flight's arcs traced closely, a sea route through its waypoints. */
function trace(l: Lane): Pt[] {
  if (!l.air || l.via) return l.points;
  let pts = traced.get(l);
  if (pts) return pts;
  pts = [l.points[0]];
  for (let i = 1; i < l.points.length; i++) {
    const a = l.points[i - 1];
    const b = l.points[i];
    const c = lift(a, b);
    for (let k = 1; k <= 24; k++) {
      const t = k / 24;
      const u = 1 - t;
      pts.push({ x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y });
    }
  }
  traced.set(l, pts);
  return pts;
}

/** The length of the route, in map units: enough to pace the moving dots. */
export function laneLength(l: Lane): number {
  const pts = trace(l);
  let s = 0;
  for (let i = 1; i < pts.length; i++) s += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
  return s;
}

/** A point partway along the route (t from 0 to 1): on a flight's arc, or on a sea route's straight legs. */
export function along(l: Lane, t: number): Pt {
  const pts = trace(l);
  let goal = Math.max(0, Math.min(1, t)) * laneLength(l);
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const seg = Math.hypot(b.x - a.x, b.y - a.y);
    if (goal <= seg || i === pts.length - 1) {
      const k = seg ? Math.min(1, goal / seg) : 0;
      return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
    }
    goal -= seg;
  }
  return pts[pts.length - 1];
}

/** A box in map units from two corners given as [lon, lat]. */
export function box(a: LL, b: LL, west = false): ViewBox {
  const p = at(a, west);
  const q = at(b, west);
  return { x: Math.min(p.x, q.x), y: Math.min(p.y, q.y), w: Math.abs(q.x - p.x), h: Math.abs(q.y - p.y) };
}

/** A small, repeatable scatter: the same "random" numbers on the server and in the browser. */
export function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
