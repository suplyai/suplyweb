/*
 * Places on the dotted world map (lib/voyageMap.ts): a Mercator projection in
 * which one map unit is one dot step, 2° of longitude. Columns run from 236°W
 * (that is, 124°E, wrapping round) to 160°E, and rows down from 80°N.
 */

export type Pt = { x: number; y: number };
export type ViewBox = { x: number; y: number; w: number; h: number };

/** Two degrees of longitude, in radians: one map unit. */
const UNIT = Math.PI / 90;
const merc = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
const TOP = merc(80);

/** A longitude and latitude, in map units. */
export function project(lon: number, lat: number): Pt {
  const l = lon > 160 ? lon - 360 : lon;
  return { x: (l + 236) / 2, y: (TOP - merc(lat)) / UNIT };
}

/** The smallest box around some places, with room around them. */
export function around(points: Pt[], pad = 0): ViewBox {
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const x = Math.min(...xs) - pad;
  const y = Math.min(...ys) - pad;
  return { x, y, w: Math.max(...xs) + pad - x, h: Math.max(...ys) + pad - y };
}

/** The smallest view of the given shape (width over height) that holds the box, centred on it. */
export function fit(box: ViewBox, aspect: number): ViewBox {
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const w = Math.max(box.w, box.h * aspect);
  const h = w / aspect;
  return { x: cx - w / 2, y: cy - h / 2, w, h };
}

/** Partway between two views: the centre moves evenly and the zoom changes at a steady rate. */
export function between(a: ViewBox, b: ViewBox, t: number): ViewBox {
  const w = a.w * Math.pow(b.w / a.w, t);
  const h = a.h * Math.pow(b.h / a.h, t);
  const cx = a.x + a.w / 2 + (b.x + b.w / 2 - a.x - a.w / 2) * t;
  const cy = a.y + a.h / 2 + (b.y + b.h / 2 - a.y - a.h / 2) * t;
  return { x: cx - w / 2, y: cy - h / 2, w, h };
}

/** A gentle arc between two places, bowed to one side, as an SVG path and its control point. */
export function arc(a: Pt, b: Pt, bow = 0.22): { d: string; c: Pt } {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  // Perpendicular to the chord, always lifted upwards (north) on the map.
  let nx = -dy / len;
  let ny = dx / len;
  if (ny > 0) {
    nx = -nx;
    ny = -ny;
  }
  const c = { x: (a.x + b.x) / 2 + nx * len * bow, y: (a.y + b.y) / 2 + ny * len * bow };
  return { d: `M${a.x.toFixed(2)} ${a.y.toFixed(2)}Q${c.x.toFixed(2)} ${c.y.toFixed(2)} ${b.x.toFixed(2)} ${b.y.toFixed(2)}`, c };
}

/** A path through several places, as straight legs. */
export function polyline(points: Pt[]): string {
  return points.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join("");
}
