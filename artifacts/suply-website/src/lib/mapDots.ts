/*
 * The land at twice the detail of the dotted world map, for maps that close in
 * on part of the world (the home journey's arrival port, the Collective
 * Intelligence scenarios). Loaded on demand and decoded once per page.
 */

type Box = { x: number; y: number; w: number; h: number };

/** One bit array per half-row, once loaded. */
let fineBits: Uint8Array[] | null = null;
let fineLoad: Promise<Uint8Array[]> | null = null;

/** The detailed land if it has already loaded, else null. */
export function fineLand(): Uint8Array[] | null {
  return fineBits;
}

export function loadFineLand(): Promise<Uint8Array[]> {
  return (fineLoad ??= import("@/lib/voyageMapFine").then(({ FINE_DOT_ROWS }) => {
    fineBits = FINE_DOT_ROWS.map((row) => Uint8Array.from(atob(row), (ch) => ch.charCodeAt(0)));
    return fineBits;
  }));
}

/**
 * The dots between the coarse ones inside part of the map: the detail that
 * appears as the map closes in. Coarse dots are left out, since the world map
 * already draws them. Columns wrap round the globe, so any stretch of map works.
 */
export function fineDots(bits: Uint8Array[], box: Box): string {
  let d = "";
  const r0 = Math.max(0, Math.floor(box.y * 2));
  const r1 = Math.min(bits.length - 1, Math.ceil((box.y + box.h) * 2));
  for (let r = r0; r <= r1; r++) {
    const off = r % 2 ? 0.25 : 0;
    const row = bits[r];
    const c1 = Math.ceil((box.x + box.w - off) * 2);
    for (let c = Math.floor((box.x - off) * 2); c <= c1; c++) {
      // On the coarse grid: even half-rows, on every other column, alternating row by row.
      if (r % 2 === 0 && (((c - r / 2) % 2) + 2) % 2 === 0) continue;
      const k = (((c - 56) % 360) + 360) % 360;
      if ((row[k >> 3] >> (7 - (k & 7))) & 1) d += `M${c / 2 + off} ${r / 2}h0`;
    }
  }
  return d;
}
