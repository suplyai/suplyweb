// Connectivity heuristic — all values are tunable; replace with a live Hubble
// coverage feed in v2 without touching any UI code.
export const CONNECTIVITY_CONFIG = {
  dense_urban:    { label: "~10–15/day",   description: "Dense urban / well-connected ground leg" },
  suburban:       { label: "~3–8/day",     description: "Suburban or connected corridor" },
  sparse:         { label: "~1–2/day",     description: "Sparse / opportunistic — not guaranteed" },
  none:           { label: "None",          description: "No transmission expected" },
} as const;

export type Connectivity = "high" | "medium" | "low" | "none";
export type Mode = "air" | "sea" | "road";
export type DestStrength = "strong" | "weak";

export interface Segment {
  label: string;
  connectivity: Connectivity;
  checkInSummary: string;         // shown in timeline
  durationHours: number;          // used for proportional timeline width
  waypoints: [number, number][];  // [lat, lng] — draws the route line
  markerPoints: [number, number][]; // [lat, lng] — shows check-in dot markers
  dark?: boolean;                 // explicitly silent — highlight in timeline
}

export interface Lane {
  id: string;
  mode: Mode;
  origin: string;
  destination: string;
  destStrength: DestStrength;
  label: string;
  totalDuration: string;
  segments: Segment[];
}

// ─── Coordinate reference ─────────────────────────────────────────────────────
// Ports / airports
const CALLAO:       [number, number] = [-12.07, -77.17];
const VALPO:        [number, number] = [-33.02, -71.63];
const GUAYAQUIL:    [number, number] = [-2.25,  -79.90];
const CARTAGENA:    [number, number] = [10.39,  -75.51];
const PANAMA:       [number, number] = [8.95,   -79.57];
const MOMBASA:      [number, number] = [-4.06,   39.67];
const ROTTERDAM:    [number, number] = [51.96,    4.05];
const PHILADELPHIA: [number, number] = [39.87,  -75.24];
const PORT_EV:      [number, number] = [26.10,  -80.12];
const MIAMI:        [number, number] = [25.79,  -80.29];
const AMSTERDAM:    [number, number] = [52.31,    4.77];
const HEATHROW:     [number, number] = [51.47,   -0.46];
const NAIROBI:      [number, number] = [-1.32,   36.93];
const BOGOTA:       [number, number] = [4.70,   -74.07];
const SANTIAGO_AP:  [number, number] = [-33.38, -70.79];
const ALGECIRAS:    [number, number] = [36.14,   -5.45];
const HONG_KONG:    [number, number] = [22.31,  114.17];
const SHANGHAI:     [number, number] = [31.23,  121.47];
// Ocean waypoints
const CARIBBEAN:    [number, number] = [15.0,   -72.0];
const MID_ATL:      [number, number] = [35.0,   -35.0];
const AZORES:       [number, number] = [38.7,   -27.2];
const BAY_BISCAY:   [number, number] = [46.0,    -8.0];
const RED_SEA:      [number, number] = [12.5,    43.5];
const SUEZ:         [number, number] = [30.0,    32.6];
const MED:          [number, number] = [37.0,    15.0];
const N_ATL:        [number, number] = [50.0,   -15.0];
const PAC_MID:      [number, number] = [5.0,   -135.0];
const PAC_N:        [number, number] = [20.0,  -155.0];
// Western-approach equivalents (lng − 360) — keeps all Pacific route coords on the
// same negative-longitude side so Leaflet draws westward instead of snapping east.
const HK_W:         [number, number] = [22.31, 114.17 - 360]; // −245.83
const SHA_W:        [number, number] = [31.23, 121.47 - 360]; // −238.53
const SIN_W:        [number, number] = [1.36,  103.99 - 360]; // −256.01
const BUS_W:        [number, number] = [35.10, 129.04 - 360]; // −230.96
const TOK_W:        [number, number] = [35.77, 140.39 - 360]; // −219.61
// Additional ports / airports
const SANTOS:       [number, number] = [-23.95, -46.33];
const BUENOS_AIRES: [number, number] = [-34.58, -58.37];
const MONTEVIDEO:   [number, number] = [-34.91, -56.19];
const PUERTO_LIMON: [number, number] = [10.00,  -83.03];
const PTO_QUETZAL:  [number, number] = [13.92,  -90.80];
const VERACRUZ:     [number, number] = [19.18,  -96.13];
const MEXICO_CITY:  [number, number] = [19.43,  -99.07];
const GRU:          [number, number] = [-23.43, -46.47];
const SAN_ANTONIO:  [number, number] = [-33.58, -71.62];
const BUENAVENTURA: [number, number] = [3.89,   -77.05];
const SINGAPORE:    [number, number] = [1.36,   103.99];
const BUSAN:        [number, number] = [35.10,  129.04];
const TOKYO:        [number, number] = [35.77,  140.39];
const MADRID:       [number, number] = [40.47,   -3.56];
const LGW:          [number, number] = [51.50,    0.48]; // London Gateway port
const LAS_PALMAS:   [number, number] = [28.10,  -15.41];
const CAPE_TOWN:    [number, number] = [-34.36,  18.48];
// Additional ocean waypoints
const S_ATL:        [number, number] = [-20.0,  -20.0]; // South Atlantic
const IND_OCEAN:    [number, number] = [8.0,    67.0];  // Arabian Sea / Indian Ocean
const MALACCA:      [number, number] = [1.5,   103.5];  // Strait of Malacca
const S_CHINA_SEA:  [number, number] = [15.0,  112.0];
const GULF_MEX:     [number, number] = [24.0,  -88.0];
// Road route cities
const ALMERIA:       [number, number] = [36.84,   -2.46];
const PARIS_C:       [number, number] = [48.85,    2.35];
const BARI:          [number, number] = [41.12,   16.87];
const MUNICH:        [number, number] = [48.13,   11.58];
const RUHR:          [number, number] = [51.46,    7.01]; // Essen / Ruhr Valley
const MURCIA:        [number, number] = [37.99,   -1.13];
const LONDON_C:      [number, number] = [51.51,   -0.13];
const VALENCIA_SP:   [number, number] = [39.47,   -0.38];
const WARSAW:        [number, number] = [52.23,   21.01];
const CENTRAL_VALLEY:[number, number] = [36.60, -120.00]; // Fresno / Kings Canyon area
const NYC_C:         [number, number] = [40.71,  -74.01];
const URUAPAN:       [number, number] = [19.42, -102.06];
const CHICAGO:       [number, number] = [41.88,  -87.63];
const IMMOKALEE:     [number, number] = [26.42,  -81.42];
const CULIACAN:      [number, number] = [24.81, -107.39];
const LOS_ANGELES:   [number, number] = [34.05, -118.24];
const YAKIMA:        [number, number] = [46.60, -120.51];
const DALLAS_C:      [number, number] = [32.78,  -96.80];

export const LANES: Lane[] = [

  // ── SEA ──────────────────────────────────────────────────────────────────

  {
    id: "sea-peru-europe",
    mode: "sea",
    origin: "Peru",
    destination: "Europe",
    destStrength: "strong",
    label: "Callao → Rotterdam",
    totalDuration: "~25 days",
    segments: [
      {
        label: "Origin — Callao port, pre-load",
        connectivity: "low",
        checkInSummary: "Possibly 1–2 check-ins if a handler passes near the container",
        durationHours: 24,
        waypoints: [CALLAO],
        markerPoints: [CALLAO],
      },
      {
        label: "Voyage — Callao to Panama",
        connectivity: "none",
        checkInSummary: "No transmission — container sealed, no app-carrying people nearby",
        durationHours: 48,
        waypoints: [CALLAO, PANAMA],
        markerPoints: [],
        dark: true,
      },
      {
        label: "Panama Canal — transit call",
        connectivity: "low",
        checkInSummary: "A possible single check-in while the box is handled at the canal",
        durationHours: 24,
        waypoints: [PANAMA],
        markerPoints: [PANAMA],
      },
      {
        label: "Atlantic voyage",
        connectivity: "none",
        checkInSummary: "No transmission — open ocean, crew-only proximity",
        durationHours: 408,
        waypoints: [PANAMA, CARIBBEAN, MID_ATL, AZORES, BAY_BISCAY, ROTTERDAM],
        markerPoints: [],
        dark: true,
      },
      {
        label: "Destination — Rotterdam, post-discharge",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day once on the ground leg",
        durationHours: 24,
        waypoints: [ROTTERDAM],
        markerPoints: [ROTTERDAM, [52.05, 4.15], [51.88, 3.94]],
      },
    ],
  },

  {
    id: "sea-chile-usa",
    mode: "sea",
    origin: "Chile",
    destination: "USA",
    destStrength: "strong",
    label: "Valparaíso → Philadelphia",
    totalDuration: "~18 days",
    segments: [
      {
        label: "Origin — Valparaíso port, pre-load",
        connectivity: "low",
        checkInSummary: "Possibly 1–2 check-ins while container is ground-side",
        durationHours: 24,
        waypoints: [VALPO],
        markerPoints: [VALPO],
      },
      {
        label: "Voyage — Valparaíso to Panama",
        connectivity: "none",
        checkInSummary: "No transmission — container sealed and stacked",
        durationHours: 72,
        waypoints: [VALPO, CALLAO, PANAMA],
        markerPoints: [],
        dark: true,
      },
      {
        label: "Panama Canal — transit call",
        connectivity: "low",
        checkInSummary: "A possible check-in during canal handling",
        durationHours: 24,
        waypoints: [PANAMA],
        markerPoints: [PANAMA],
      },
      {
        label: "Caribbean / Atlantic voyage",
        connectivity: "none",
        checkInSummary: "No transmission",
        durationHours: 240,
        waypoints: [PANAMA, CARIBBEAN, [32.0, -72.0], PHILADELPHIA],
        markerPoints: [],
        dark: true,
      },
      {
        label: "Destination — Philadelphia, post-discharge",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day on the ground leg",
        durationHours: 24,
        waypoints: [PHILADELPHIA],
        markerPoints: [PHILADELPHIA, [39.95, -75.10], [40.05, -75.30]],
      },
    ],
  },

  {
    id: "sea-colombia-usa",
    mode: "sea",
    origin: "Colombia",
    destination: "USA",
    destStrength: "strong",
    label: "Cartagena → Port Everglades",
    totalDuration: "~10 days",
    segments: [
      {
        label: "Origin — Cartagena port, pre-load",
        connectivity: "low",
        checkInSummary: "Possibly 1–2 check-ins while ground-side",
        durationHours: 24,
        waypoints: [CARTAGENA],
        markerPoints: [CARTAGENA],
      },
      {
        label: "Caribbean voyage",
        connectivity: "none",
        checkInSummary: "No transmission — open sea",
        durationHours: 192,
        waypoints: [CARTAGENA, [17.0, -76.0], [22.0, -79.0], PORT_EV],
        markerPoints: [],
        dark: true,
      },
      {
        label: "Destination — Port Everglades, post-discharge",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day once on the ground",
        durationHours: 24,
        waypoints: [PORT_EV],
        markerPoints: [PORT_EV, [26.2, -80.0], [26.0, -80.2]],
      },
    ],
  },

  {
    id: "sea-ecuador-usa",
    mode: "sea",
    origin: "Ecuador",
    destination: "USA",
    destStrength: "strong",
    label: "Guayaquil → Port Everglades",
    totalDuration: "~15 days",
    segments: [
      {
        label: "Origin — Guayaquil port, pre-load",
        connectivity: "low",
        checkInSummary: "Possibly 1–2 check-ins while ground-side",
        durationHours: 24,
        waypoints: [GUAYAQUIL],
        markerPoints: [GUAYAQUIL],
      },
      {
        label: "Voyage — Guayaquil to Panama",
        connectivity: "none",
        checkInSummary: "No transmission",
        durationHours: 48,
        waypoints: [GUAYAQUIL, PANAMA],
        markerPoints: [],
        dark: true,
      },
      {
        label: "Panama Canal — transit call",
        connectivity: "low",
        checkInSummary: "A possible check-in during canal handling",
        durationHours: 24,
        waypoints: [PANAMA],
        markerPoints: [PANAMA],
      },
      {
        label: "Caribbean / Gulf voyage",
        connectivity: "none",
        checkInSummary: "No transmission",
        durationHours: 240,
        waypoints: [PANAMA, [18.0, -78.0], [23.0, -80.0], PORT_EV],
        markerPoints: [],
        dark: true,
      },
      {
        label: "Destination — Port Everglades, post-discharge",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day on the ground",
        durationHours: 24,
        waypoints: [PORT_EV],
        markerPoints: [PORT_EV, [26.2, -80.0]],
      },
    ],
  },

  {
    id: "sea-kenya-europe",
    mode: "sea",
    origin: "Kenya",
    destination: "Europe",
    destStrength: "strong",
    label: "Mombasa → Rotterdam",
    totalDuration: "~21 days",
    segments: [
      {
        label: "Origin — Mombasa port, pre-load",
        connectivity: "low",
        checkInSummary: "Possibly 1–2 check-ins while ground-side",
        durationHours: 24,
        waypoints: [MOMBASA],
        markerPoints: [MOMBASA],
      },
      {
        label: "Voyage — Mombasa to Suez",
        connectivity: "none",
        checkInSummary: "No transmission — Indian Ocean / Red Sea",
        durationHours: 144,
        waypoints: [MOMBASA, RED_SEA, SUEZ],
        markerPoints: [],
        dark: true,
      },
      {
        label: "Suez Canal — transit call",
        connectivity: "low",
        checkInSummary: "A possible check-in during canal transit",
        durationHours: 24,
        waypoints: [SUEZ],
        markerPoints: [SUEZ],
      },
      {
        label: "Mediterranean voyage",
        connectivity: "none",
        checkInSummary: "No transmission",
        durationHours: 120,
        waypoints: [SUEZ, MED, ALGECIRAS],
        markerPoints: [],
        dark: true,
      },
      {
        label: "Algeciras — transshipment call",
        connectivity: "low",
        checkInSummary: "Possible check-in during transshipment handling",
        durationHours: 12,
        waypoints: [ALGECIRAS],
        markerPoints: [ALGECIRAS],
      },
      {
        label: "Atlantic voyage — Bay of Biscay to Rotterdam",
        connectivity: "none",
        checkInSummary: "No transmission",
        durationHours: 168,
        waypoints: [ALGECIRAS, BAY_BISCAY, ROTTERDAM],
        markerPoints: [],
        dark: true,
      },
      {
        label: "Destination — Rotterdam, post-discharge",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day on the ground",
        durationHours: 24,
        waypoints: [ROTTERDAM],
        markerPoints: [ROTTERDAM, [52.05, 4.15]],
      },
    ],
  },

  {
    id: "sea-kenya-uk",
    mode: "sea",
    origin: "Kenya",
    destination: "UK",
    destStrength: "strong",
    label: "Mombasa → Felixstowe",
    totalDuration: "~22 days",
    segments: [
      {
        label: "Origin — Mombasa port, pre-load",
        connectivity: "low",
        checkInSummary: "Possibly 1–2 check-ins while ground-side",
        durationHours: 24,
        waypoints: [MOMBASA],
        markerPoints: [MOMBASA],
      },
      {
        label: "Voyage — Mombasa to Suez",
        connectivity: "none",
        checkInSummary: "No transmission — Indian Ocean / Red Sea",
        durationHours: 144,
        waypoints: [MOMBASA, RED_SEA, SUEZ],
        markerPoints: [],
        dark: true,
      },
      {
        label: "Suez Canal — transit call",
        connectivity: "low",
        checkInSummary: "A possible check-in during canal transit",
        durationHours: 24,
        waypoints: [SUEZ],
        markerPoints: [SUEZ],
      },
      {
        label: "Mediterranean to Algeciras",
        connectivity: "none",
        checkInSummary: "No transmission",
        durationHours: 120,
        waypoints: [SUEZ, MED, ALGECIRAS],
        markerPoints: [],
        dark: true,
      },
      {
        label: "Algeciras — transshipment call",
        connectivity: "low",
        checkInSummary: "Possible check-in during handling",
        durationHours: 12,
        waypoints: [ALGECIRAS],
        markerPoints: [ALGECIRAS],
      },
      {
        label: "Atlantic — Biscay to UK",
        connectivity: "none",
        checkInSummary: "No transmission",
        durationHours: 192,
        waypoints: [ALGECIRAS, BAY_BISCAY, [51.5, 1.5]],
        markerPoints: [],
        dark: true,
      },
      {
        label: "Destination — Felixstowe, post-discharge",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day on the ground",
        durationHours: 24,
        waypoints: [[51.96, 1.35]],
        markerPoints: [[51.96, 1.35], [52.0, 1.5]],
      },
    ],
  },

  {
    id: "sea-peru-hk",
    mode: "sea",
    origin: "Peru",
    destination: "Hong Kong",
    destStrength: "strong",
    label: "Callao → Hong Kong",
    totalDuration: "~30 days",
    segments: [
      {
        label: "Origin — Callao port, pre-load",
        connectivity: "low",
        checkInSummary: "Possibly 1–2 check-ins while ground-side",
        durationHours: 24,
        waypoints: [CALLAO],
        markerPoints: [CALLAO],
      },
      {
        label: "Pacific voyage",
        connectivity: "none",
        checkInSummary: "No transmission — open ocean for ~28 days",
        durationHours: 672,
        waypoints: [CALLAO, PAC_MID, PAC_N, [22.0, -225.0], HK_W],
        markerPoints: [],
        dark: true,
      },
      {
        label: "Destination — Hong Kong, post-discharge",
        connectivity: "high",
        checkInSummary: "10–15 check-ins/day — well-connected destination",
        durationHours: 24,
        waypoints: [HONG_KONG],
        markerPoints: [HONG_KONG, [22.4, 114.1], [22.2, 114.3]],
      },
    ],
  },

  {
    id: "sea-peru-shanghai",
    mode: "sea",
    origin: "Peru",
    destination: "China",
    destStrength: "weak",
    label: "Callao → Shanghai",
    totalDuration: "~32 days",
    segments: [
      {
        label: "Origin — Callao port, pre-load",
        connectivity: "low",
        checkInSummary: "Possibly 1–2 check-ins while ground-side",
        durationHours: 24,
        waypoints: [CALLAO],
        markerPoints: [CALLAO],
      },
      {
        label: "Pacific voyage",
        connectivity: "none",
        checkInSummary: "No transmission — open ocean for ~30 days",
        durationHours: 720,
        waypoints: [CALLAO, PAC_MID, PAC_N, [28.0, -222.0], SHA_W],
        markerPoints: [],
        dark: true,
      },
      {
        label: "Destination — Shanghai, post-discharge",
        connectivity: "low",
        checkInSummary: "Coverage is sparse and patchy — check-ins may be delayed or not occur at all",
        durationHours: 24,
        waypoints: [SHANGHAI],
        markerPoints: [SHANGHAI],
      },
    ],
  },

  // ── AIR ──────────────────────────────────────────────────────────────────

  {
    id: "air-peru-usa",
    mode: "air",
    origin: "Peru",
    destination: "USA",
    destStrength: "strong",
    label: "Lima → Miami",
    totalDuration: "~6h",
    segments: [
      {
        label: "Origin — Lima ground leg + LIM airport",
        connectivity: "high",
        checkInSummary: "10–15 check-ins/day during ground handling and airport dwell",
        durationHours: 2,
        waypoints: [CALLAO],
        markerPoints: [CALLAO, [-12.2, -77.0], [-11.9, -77.1]],
      },
      {
        label: "In-flight — Lima to Miami",
        connectivity: "low",
        checkInSummary: "Occasional — possible only if connected passengers are near the cargo hold",
        durationHours: 3,
        waypoints: [CALLAO, [4.0, -76.0], [13.0, -77.0], MIAMI],
        markerPoints: [],
        dark: false,
      },
      {
        label: "Destination — MIA airport + Miami ground leg",
        connectivity: "high",
        checkInSummary: "10–15 check-ins/day during ground handling",
        durationHours: 1,
        waypoints: [MIAMI],
        markerPoints: [MIAMI, [25.9, -80.2], [25.7, -80.4]],
      },
    ],
  },

  {
    id: "air-peru-europe",
    mode: "air",
    origin: "Peru",
    destination: "Europe",
    destStrength: "strong",
    label: "Lima → Amsterdam (via Bogotá)",
    totalDuration: "~13h",
    segments: [
      {
        label: "Origin — Lima ground leg + LIM airport",
        connectivity: "high",
        checkInSummary: "10–15 check-ins/day during ground handling and airport dwell",
        durationHours: 2,
        waypoints: [CALLAO],
        markerPoints: [CALLAO, [-12.2, -77.0]],
      },
      {
        label: "In-flight — Lima to Bogotá",
        connectivity: "low",
        checkInSummary: "Occasional — possible if connected passengers nearby",
        durationHours: 1.5,
        waypoints: [CALLAO, BOGOTA],
        markerPoints: [],
      },
      {
        label: "Transit — Bogotá hub (BOG)",
        connectivity: "medium",
        checkInSummary: "Several check-ins likely during layover and ground handling",
        durationHours: 1.5,
        waypoints: [BOGOTA],
        markerPoints: [BOGOTA, [4.8, -74.0]],
      },
      {
        label: "In-flight — Bogotá to Amsterdam (Atlantic)",
        connectivity: "low",
        checkInSummary: "Occasional — possible if connected passengers nearby",
        durationHours: 9,
        waypoints: [BOGOTA, [15.0, -60.0], N_ATL, AMSTERDAM],
        markerPoints: [],
      },
      {
        label: "Destination — AMS airport + Amsterdam ground leg",
        connectivity: "high",
        checkInSummary: "10–15 check-ins/day during ground handling",
        durationHours: 1,
        waypoints: [AMSTERDAM],
        markerPoints: [AMSTERDAM, [52.4, 4.9], [52.2, 4.7]],
      },
    ],
  },

  {
    id: "air-colombia-usa",
    mode: "air",
    origin: "Colombia",
    destination: "USA",
    destStrength: "strong",
    label: "Bogotá → Miami",
    totalDuration: "~4h",
    segments: [
      {
        label: "Origin — Bogotá ground leg + BOG airport",
        connectivity: "high",
        checkInSummary: "10–15 check-ins/day during ground handling and airport dwell",
        durationHours: 1.5,
        waypoints: [BOGOTA],
        markerPoints: [BOGOTA, [4.8, -74.0], [4.6, -74.2]],
      },
      {
        label: "In-flight — Bogotá to Miami",
        connectivity: "low",
        checkInSummary: "Occasional — possible if connected passengers nearby",
        durationHours: 2,
        waypoints: [BOGOTA, [12.0, -75.0], [18.0, -77.0], MIAMI],
        markerPoints: [],
      },
      {
        label: "Destination — MIA airport + Miami ground",
        connectivity: "high",
        checkInSummary: "10–15 check-ins/day during ground handling",
        durationHours: 0.5,
        waypoints: [MIAMI],
        markerPoints: [MIAMI, [25.9, -80.2]],
      },
    ],
  },

  {
    id: "air-chile-usa",
    mode: "air",
    origin: "Chile",
    destination: "USA",
    destStrength: "strong",
    label: "Santiago → Miami",
    totalDuration: "~9h",
    segments: [
      {
        label: "Origin — Santiago ground leg + SCL airport",
        connectivity: "high",
        checkInSummary: "10–15 check-ins/day during ground handling and airport dwell",
        durationHours: 1.5,
        waypoints: [SANTIAGO_AP],
        markerPoints: [SANTIAGO_AP, [-33.3, -70.7]],
      },
      {
        label: "In-flight — Santiago to Miami",
        connectivity: "low",
        checkInSummary: "Occasional — possible if connected passengers nearby",
        durationHours: 7,
        waypoints: [SANTIAGO_AP, [-20.0, -72.0], [-5.0, -75.0], [8.0, -76.0], MIAMI],
        markerPoints: [],
      },
      {
        label: "Destination — MIA airport + Miami ground",
        connectivity: "high",
        checkInSummary: "10–15 check-ins/day during ground handling",
        durationHours: 0.5,
        waypoints: [MIAMI],
        markerPoints: [MIAMI, [25.9, -80.2]],
      },
    ],
  },

  {
    id: "air-kenya-europe",
    mode: "air",
    origin: "Kenya",
    destination: "Europe",
    destStrength: "strong",
    label: "Nairobi → Amsterdam",
    totalDuration: "~9h",
    segments: [
      {
        label: "Origin — Nairobi ground leg + NBO airport",
        connectivity: "high",
        checkInSummary: "10–15 check-ins/day during ground handling and airport dwell",
        durationHours: 1.5,
        waypoints: [NAIROBI],
        markerPoints: [NAIROBI, [-1.2, 37.0]],
      },
      {
        label: "In-flight — Nairobi to Amsterdam",
        connectivity: "low",
        checkInSummary: "Occasional — possible if connected passengers nearby",
        durationHours: 7,
        waypoints: [NAIROBI, [12.0, 30.0], [25.0, 20.0], [38.0, 10.0], AMSTERDAM],
        markerPoints: [],
      },
      {
        label: "Destination — AMS airport + Amsterdam ground",
        connectivity: "high",
        checkInSummary: "10–15 check-ins/day during ground handling",
        durationHours: 0.5,
        waypoints: [AMSTERDAM],
        markerPoints: [AMSTERDAM, [52.4, 4.9]],
      },
    ],
  },

  {
    id: "air-kenya-uk",
    mode: "air",
    origin: "Kenya",
    destination: "UK",
    destStrength: "strong",
    label: "Nairobi → London Heathrow",
    totalDuration: "~9h",
    segments: [
      {
        label: "Origin — Nairobi ground leg + NBO airport",
        connectivity: "high",
        checkInSummary: "10–15 check-ins/day during ground handling and airport dwell",
        durationHours: 1.5,
        waypoints: [NAIROBI],
        markerPoints: [NAIROBI, [-1.2, 37.0]],
      },
      {
        label: "In-flight — Nairobi to London",
        connectivity: "low",
        checkInSummary: "Occasional — possible if connected passengers nearby",
        durationHours: 7,
        waypoints: [NAIROBI, [12.0, 28.0], [28.0, 18.0], [40.0, 5.0], HEATHROW],
        markerPoints: [],
      },
      {
        label: "Destination — LHR airport + London ground",
        connectivity: "high",
        checkInSummary: "10–15 check-ins/day during ground handling",
        durationHours: 0.5,
        waypoints: [HEATHROW],
        markerPoints: [HEATHROW, [51.5, -0.3]],
      },
    ],
  },

  {
    id: "air-peru-hk",
    mode: "air",
    origin: "Peru",
    destination: "Hong Kong",
    destStrength: "strong",
    label: "Lima → Hong Kong",
    totalDuration: "~18h",
    segments: [
      {
        label: "Origin — Lima ground leg + LIM airport",
        connectivity: "high",
        checkInSummary: "10–15 check-ins/day during ground handling and airport dwell",
        durationHours: 2,
        waypoints: [CALLAO],
        markerPoints: [CALLAO, [-12.2, -77.0]],
      },
      {
        label: "In-flight — Lima to Hong Kong (Pacific)",
        connectivity: "low",
        checkInSummary: "Occasional — possible if connected passengers nearby",
        durationHours: 15,
        waypoints: [CALLAO, PAC_MID, PAC_N, [22.0, -230.0], HK_W],
        markerPoints: [],
      },
      {
        label: "Destination — HKG airport + Hong Kong ground",
        connectivity: "high",
        checkInSummary: "10–15 check-ins/day — well-connected destination",
        durationHours: 1,
        waypoints: [HONG_KONG],
        markerPoints: [HONG_KONG, [22.4, 114.1], [22.2, 114.3]],
      },
    ],
  },

  {
    id: "air-peru-china",
    mode: "air",
    origin: "Peru",
    destination: "China",
    destStrength: "weak",
    label: "Lima → Guangzhou",
    totalDuration: "~20h",
    segments: [
      {
        label: "Origin — Lima ground leg + LIM airport",
        connectivity: "high",
        checkInSummary: "10–15 check-ins/day during ground handling and airport dwell",
        durationHours: 2,
        waypoints: [CALLAO],
        markerPoints: [CALLAO, [-12.2, -77.0]],
      },
      {
        label: "In-flight — Lima to Guangzhou (Pacific)",
        connectivity: "low",
        checkInSummary: "Occasional — possible if connected passengers nearby",
        durationHours: 16,
        waypoints: [CALLAO, PAC_MID, PAC_N, [25.0, -235.0], [23.13, -246.87]],
        markerPoints: [],
      },
      {
        label: "Destination — CAN airport + Guangzhou ground",
        connectivity: "low",
        checkInSummary: "Coverage is sparse and patchy — check-ins may be limited or delayed",
        durationHours: 2,
        waypoints: [[23.13, 113.26]],
        markerPoints: [[23.13, 113.26]],
      },
    ],
  },

  // ── SEA — additional LatAm → Europe ────────────────────────────────────────

  {
    id: "sea-brazil-europe",
    mode: "sea",
    origin: "Brazil",
    destination: "Europe",
    destStrength: "strong",
    label: "Santos → Rotterdam",
    totalDuration: "~22 days",
    segments: [
      {
        label: "Origin — Santos port, pre-load",
        connectivity: "low",
        checkInSummary: "Possibly 1–2 check-ins while ground-side",
        durationHours: 24,
        waypoints: [SANTOS],
        markerPoints: [SANTOS],
      },
      {
        label: "South Atlantic voyage — Santos to Las Palmas",
        connectivity: "none",
        checkInSummary: "No transmission — open ocean",
        durationHours: 312,
        waypoints: [SANTOS, [0.0, -28.0], LAS_PALMAS],
        markerPoints: [],
        dark: true,
      },
      {
        label: "Algeciras — transshipment call",
        connectivity: "low",
        checkInSummary: "Possible check-in during transshipment handling",
        durationHours: 12,
        waypoints: [LAS_PALMAS, ALGECIRAS],
        markerPoints: [ALGECIRAS],
      },
      {
        label: "Atlantic voyage — Biscay to Rotterdam",
        connectivity: "none",
        checkInSummary: "No transmission",
        durationHours: 168,
        waypoints: [ALGECIRAS, BAY_BISCAY, ROTTERDAM],
        markerPoints: [],
        dark: true,
      },
      {
        label: "Destination — Rotterdam, post-discharge",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day once on the ground",
        durationHours: 24,
        waypoints: [ROTTERDAM],
        markerPoints: [ROTTERDAM, [52.05, 4.15]],
      },
    ],
  },

  {
    id: "sea-brazil-uk",
    mode: "sea",
    origin: "Brazil",
    destination: "UK",
    destStrength: "strong",
    label: "Santos → London Gateway",
    totalDuration: "~23 days",
    segments: [
      {
        label: "Origin — Santos port, pre-load",
        connectivity: "low",
        checkInSummary: "Possibly 1–2 check-ins while ground-side",
        durationHours: 24,
        waypoints: [SANTOS],
        markerPoints: [SANTOS],
      },
      {
        label: "South Atlantic to Las Palmas",
        connectivity: "none",
        checkInSummary: "No transmission — open ocean",
        durationHours: 312,
        waypoints: [SANTOS, [0.0, -28.0], LAS_PALMAS],
        markerPoints: [],
        dark: true,
      },
      {
        label: "Algeciras — transshipment call",
        connectivity: "low",
        checkInSummary: "Possible check-in during transshipment handling",
        durationHours: 12,
        waypoints: [LAS_PALMAS, ALGECIRAS],
        markerPoints: [ALGECIRAS],
      },
      {
        label: "Atlantic — Biscay to UK",
        connectivity: "none",
        checkInSummary: "No transmission",
        durationHours: 192,
        waypoints: [ALGECIRAS, BAY_BISCAY, [51.5, 1.0], LGW],
        markerPoints: [],
        dark: true,
      },
      {
        label: "Destination — London Gateway, post-discharge",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day once on the ground",
        durationHours: 24,
        waypoints: [LGW],
        markerPoints: [LGW, [51.55, 0.55]],
      },
    ],
  },

  {
    id: "sea-argentina-europe",
    mode: "sea",
    origin: "Argentina",
    destination: "Europe",
    destStrength: "strong",
    label: "Buenos Aires → Rotterdam",
    totalDuration: "~25 days",
    segments: [
      {
        label: "Origin — Buenos Aires port, pre-load",
        connectivity: "low",
        checkInSummary: "Possibly 1–2 check-ins while ground-side",
        durationHours: 24,
        waypoints: [BUENOS_AIRES],
        markerPoints: [BUENOS_AIRES],
      },
      {
        label: "South Atlantic — Buenos Aires to Las Palmas",
        connectivity: "none",
        checkInSummary: "No transmission — open ocean",
        durationHours: 360,
        waypoints: [BUENOS_AIRES, MONTEVIDEO, [-10.0, -35.0], LAS_PALMAS],
        markerPoints: [],
        dark: true,
      },
      {
        label: "Las Palmas — transshipment call",
        connectivity: "low",
        checkInSummary: "Possible check-in during transshipment handling",
        durationHours: 12,
        waypoints: [LAS_PALMAS],
        markerPoints: [LAS_PALMAS],
      },
      {
        label: "Algeciras — transshipment call",
        connectivity: "low",
        checkInSummary: "Possible check-in during handling",
        durationHours: 12,
        waypoints: [LAS_PALMAS, ALGECIRAS],
        markerPoints: [ALGECIRAS],
      },
      {
        label: "Atlantic — Biscay to Rotterdam",
        connectivity: "none",
        checkInSummary: "No transmission",
        durationHours: 168,
        waypoints: [ALGECIRAS, BAY_BISCAY, ROTTERDAM],
        markerPoints: [],
        dark: true,
      },
      {
        label: "Destination — Rotterdam, post-discharge",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day once on the ground",
        durationHours: 24,
        waypoints: [ROTTERDAM],
        markerPoints: [ROTTERDAM, [52.05, 4.15]],
      },
    ],
  },

  {
    id: "sea-uruguay-europe",
    mode: "sea",
    origin: "Uruguay",
    destination: "Europe",
    destStrength: "strong",
    label: "Montevideo → Rotterdam",
    totalDuration: "~24 days",
    segments: [
      {
        label: "Origin — Montevideo port, pre-load",
        connectivity: "low",
        checkInSummary: "Possibly 1–2 check-ins while ground-side",
        durationHours: 24,
        waypoints: [MONTEVIDEO],
        markerPoints: [MONTEVIDEO],
      },
      {
        label: "South Atlantic to Las Palmas",
        connectivity: "none",
        checkInSummary: "No transmission — open ocean",
        durationHours: 336,
        waypoints: [MONTEVIDEO, [-10.0, -35.0], LAS_PALMAS],
        markerPoints: [],
        dark: true,
      },
      {
        label: "Algeciras — transshipment call",
        connectivity: "low",
        checkInSummary: "Possible check-in during transshipment handling",
        durationHours: 12,
        waypoints: [LAS_PALMAS, ALGECIRAS],
        markerPoints: [ALGECIRAS],
      },
      {
        label: "Atlantic — Biscay to Rotterdam",
        connectivity: "none",
        checkInSummary: "No transmission",
        durationHours: 168,
        waypoints: [ALGECIRAS, BAY_BISCAY, ROTTERDAM],
        markerPoints: [],
        dark: true,
      },
      {
        label: "Destination — Rotterdam, post-discharge",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day once on the ground",
        durationHours: 24,
        waypoints: [ROTTERDAM],
        markerPoints: [ROTTERDAM, [52.05, 4.15]],
      },
    ],
  },

  {
    id: "sea-costarica-europe",
    mode: "sea",
    origin: "Costa Rica",
    destination: "Europe",
    destStrength: "strong",
    label: "Puerto Limón → Rotterdam",
    totalDuration: "~18 days",
    segments: [
      {
        label: "Origin — Puerto Limón port, pre-load",
        connectivity: "low",
        checkInSummary: "Possibly 1–2 check-ins while ground-side",
        durationHours: 24,
        waypoints: [PUERTO_LIMON],
        markerPoints: [PUERTO_LIMON],
      },
      {
        label: "Voyage — Puerto Limón to Cartagena",
        connectivity: "none",
        checkInSummary: "No transmission",
        durationHours: 24,
        waypoints: [PUERTO_LIMON, CARTAGENA],
        markerPoints: [],
        dark: true,
      },
      {
        label: "Cartagena — transshipment call",
        connectivity: "low",
        checkInSummary: "Possible check-in during transshipment handling",
        durationHours: 12,
        waypoints: [CARTAGENA],
        markerPoints: [CARTAGENA],
      },
      {
        label: "Atlantic voyage — Caribbean to Rotterdam",
        connectivity: "none",
        checkInSummary: "No transmission — open ocean",
        durationHours: 312,
        waypoints: [CARTAGENA, CARIBBEAN, MID_ATL, AZORES, BAY_BISCAY, ROTTERDAM],
        markerPoints: [],
        dark: true,
      },
      {
        label: "Destination — Rotterdam, post-discharge",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day once on the ground",
        durationHours: 24,
        waypoints: [ROTTERDAM],
        markerPoints: [ROTTERDAM, [52.05, 4.15]],
      },
    ],
  },

  {
    id: "sea-guatemala-europe",
    mode: "sea",
    origin: "Guatemala",
    destination: "Europe",
    destStrength: "strong",
    label: "Puerto Quetzal → Rotterdam",
    totalDuration: "~20 days",
    segments: [
      {
        label: "Origin — Puerto Quetzal port, pre-load",
        connectivity: "low",
        checkInSummary: "Possibly 1–2 check-ins while ground-side",
        durationHours: 24,
        waypoints: [PTO_QUETZAL],
        markerPoints: [PTO_QUETZAL],
      },
      {
        label: "Voyage — Puerto Quetzal to Panama",
        connectivity: "none",
        checkInSummary: "No transmission",
        durationHours: 36,
        waypoints: [PTO_QUETZAL, PANAMA],
        markerPoints: [],
        dark: true,
      },
      {
        label: "Panama Canal — transit call",
        connectivity: "low",
        checkInSummary: "Possible check-in during canal handling",
        durationHours: 24,
        waypoints: [PANAMA],
        markerPoints: [PANAMA],
      },
      {
        label: "Cartagena — transshipment call",
        connectivity: "low",
        checkInSummary: "Possible check-in during transshipment",
        durationHours: 12,
        waypoints: [PANAMA, CARTAGENA],
        markerPoints: [CARTAGENA],
      },
      {
        label: "Atlantic voyage — Caribbean to Rotterdam",
        connectivity: "none",
        checkInSummary: "No transmission — open ocean",
        durationHours: 312,
        waypoints: [CARTAGENA, CARIBBEAN, MID_ATL, AZORES, BAY_BISCAY, ROTTERDAM],
        markerPoints: [],
        dark: true,
      },
      {
        label: "Destination — Rotterdam, post-discharge",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day once on the ground",
        durationHours: 24,
        waypoints: [ROTTERDAM],
        markerPoints: [ROTTERDAM, [52.05, 4.15]],
      },
    ],
  },

  {
    id: "sea-mexico-europe",
    mode: "sea",
    origin: "Mexico",
    destination: "Europe",
    destStrength: "strong",
    label: "Veracruz → Rotterdam",
    totalDuration: "~18 days",
    segments: [
      {
        label: "Origin — Veracruz port, pre-load",
        connectivity: "low",
        checkInSummary: "Possibly 1–2 check-ins while ground-side",
        durationHours: 24,
        waypoints: [VERACRUZ],
        markerPoints: [VERACRUZ],
      },
      {
        label: "Gulf of Mexico to Atlantic",
        connectivity: "none",
        checkInSummary: "No transmission — Gulf crossing",
        durationHours: 72,
        waypoints: [VERACRUZ, GULF_MEX, [25.0, -80.0], CARIBBEAN],
        markerPoints: [],
        dark: true,
      },
      {
        label: "Atlantic voyage — Caribbean to Algeciras",
        connectivity: "none",
        checkInSummary: "No transmission — open ocean",
        durationHours: 240,
        waypoints: [CARIBBEAN, MID_ATL, AZORES, ALGECIRAS],
        markerPoints: [],
        dark: true,
      },
      {
        label: "Algeciras — transshipment call",
        connectivity: "low",
        checkInSummary: "Possible check-in during transshipment handling",
        durationHours: 12,
        waypoints: [ALGECIRAS],
        markerPoints: [ALGECIRAS],
      },
      {
        label: "Atlantic — Biscay to Rotterdam",
        connectivity: "none",
        checkInSummary: "No transmission",
        durationHours: 72,
        waypoints: [ALGECIRAS, BAY_BISCAY, ROTTERDAM],
        markerPoints: [],
        dark: true,
      },
      {
        label: "Destination — Rotterdam, post-discharge",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day once on the ground",
        durationHours: 24,
        waypoints: [ROTTERDAM],
        markerPoints: [ROTTERDAM, [52.05, 4.15]],
      },
    ],
  },

  // ── SEA — additional LatAm → Asia ───────────────────────────────────────────

  {
    id: "sea-brazil-hk",
    mode: "sea",
    origin: "Brazil",
    destination: "Hong Kong",
    destStrength: "strong",
    label: "Santos → Hong Kong (via Cape)",
    totalDuration: "~32 days",
    segments: [
      {
        label: "Origin — Santos port, pre-load",
        connectivity: "low",
        checkInSummary: "Possibly 1–2 check-ins while ground-side",
        durationHours: 24,
        waypoints: [SANTOS],
        markerPoints: [SANTOS],
      },
      {
        label: "South Atlantic — Santos to Cape Town",
        connectivity: "none",
        checkInSummary: "No transmission — open ocean",
        durationHours: 264,
        waypoints: [SANTOS, S_ATL, CAPE_TOWN],
        markerPoints: [],
        dark: true,
      },
      {
        label: "Cape Town — port call",
        connectivity: "low",
        checkInSummary: "Possible check-in while handled at Cape Town",
        durationHours: 12,
        waypoints: [CAPE_TOWN],
        markerPoints: [CAPE_TOWN],
      },
      {
        label: "Indian Ocean — Cape Town to Malacca",
        connectivity: "none",
        checkInSummary: "No transmission — open ocean",
        durationHours: 312,
        waypoints: [CAPE_TOWN, IND_OCEAN, MALACCA],
        markerPoints: [],
        dark: true,
      },
      {
        label: "South China Sea to Hong Kong",
        connectivity: "none",
        checkInSummary: "No transmission",
        durationHours: 96,
        waypoints: [MALACCA, S_CHINA_SEA, HONG_KONG],
        markerPoints: [],
        dark: true,
      },
      {
        label: "Destination — Hong Kong, post-discharge",
        connectivity: "high",
        checkInSummary: "10–15 check-ins/day — well-connected destination",
        durationHours: 24,
        waypoints: [HONG_KONG],
        markerPoints: [HONG_KONG, [22.4, 114.1], [22.2, 114.3]],
      },
    ],
  },

  {
    id: "sea-brazil-shanghai",
    mode: "sea",
    origin: "Brazil",
    destination: "China",
    destStrength: "weak",
    label: "Santos → Shanghai (via Cape)",
    totalDuration: "~35 days",
    segments: [
      {
        label: "Origin — Santos port, pre-load",
        connectivity: "low",
        checkInSummary: "Possibly 1–2 check-ins while ground-side",
        durationHours: 24,
        waypoints: [SANTOS],
        markerPoints: [SANTOS],
      },
      {
        label: "South Atlantic — Santos to Cape Town",
        connectivity: "none",
        checkInSummary: "No transmission — open ocean",
        durationHours: 264,
        waypoints: [SANTOS, S_ATL, CAPE_TOWN],
        markerPoints: [],
        dark: true,
      },
      {
        label: "Cape Town — port call",
        connectivity: "low",
        checkInSummary: "Possible check-in while handled at Cape Town",
        durationHours: 12,
        waypoints: [CAPE_TOWN],
        markerPoints: [CAPE_TOWN],
      },
      {
        label: "Indian Ocean to South China Sea",
        connectivity: "none",
        checkInSummary: "No transmission — open ocean",
        durationHours: 408,
        waypoints: [CAPE_TOWN, IND_OCEAN, MALACCA, S_CHINA_SEA, SHANGHAI],
        markerPoints: [],
        dark: true,
      },
      {
        label: "Destination — Shanghai, post-discharge",
        connectivity: "low",
        checkInSummary: "Coverage is sparse and patchy — check-ins may be delayed or not occur",
        durationHours: 24,
        waypoints: [SHANGHAI],
        markerPoints: [SHANGHAI],
      },
    ],
  },

  {
    id: "sea-ecuador-hk",
    mode: "sea",
    origin: "Ecuador",
    destination: "Hong Kong",
    destStrength: "strong",
    label: "Guayaquil → Hong Kong",
    totalDuration: "~30 days",
    segments: [
      {
        label: "Origin — Guayaquil port, pre-load",
        connectivity: "low",
        checkInSummary: "Possibly 1–2 check-ins while ground-side",
        durationHours: 24,
        waypoints: [GUAYAQUIL],
        markerPoints: [GUAYAQUIL],
      },
      {
        label: "Pacific voyage",
        connectivity: "none",
        checkInSummary: "No transmission — open ocean for ~28 days",
        durationHours: 672,
        waypoints: [GUAYAQUIL, PAC_MID, PAC_N, [22.0, -225.0], HK_W],
        markerPoints: [],
        dark: true,
      },
      {
        label: "Destination — Hong Kong, post-discharge",
        connectivity: "high",
        checkInSummary: "10–15 check-ins/day — well-connected destination",
        durationHours: 24,
        waypoints: [HONG_KONG],
        markerPoints: [HONG_KONG, [22.4, 114.1]],
      },
    ],
  },

  {
    id: "sea-chile-busan",
    mode: "sea",
    origin: "Chile",
    destination: "South Korea",
    destStrength: "strong",
    label: "San Antonio → Busan",
    totalDuration: "~28 days",
    segments: [
      {
        label: "Origin — San Antonio port, pre-load",
        connectivity: "low",
        checkInSummary: "Possibly 1–2 check-ins while ground-side",
        durationHours: 24,
        waypoints: [SAN_ANTONIO],
        markerPoints: [SAN_ANTONIO],
      },
      {
        label: "Pacific voyage — San Antonio to Busan",
        connectivity: "none",
        checkInSummary: "No transmission — open Pacific for ~26 days",
        durationHours: 624,
        waypoints: [SAN_ANTONIO, [-25.0, -115.0], PAC_MID, [25.0, -155.0], [35.0, -205.0], BUS_W],
        markerPoints: [],
        dark: true,
      },
      {
        label: "Destination — Busan, post-discharge",
        connectivity: "high",
        checkInSummary: "10–15 check-ins/day — well-connected destination",
        durationHours: 24,
        waypoints: [BUSAN],
        markerPoints: [BUSAN, [35.2, 129.1]],
      },
    ],
  },

  {
    id: "sea-peru-singapore",
    mode: "sea",
    origin: "Peru",
    destination: "Singapore",
    destStrength: "strong",
    label: "Callao → Singapore",
    totalDuration: "~30 days",
    segments: [
      {
        label: "Origin — Callao port, pre-load",
        connectivity: "low",
        checkInSummary: "Possibly 1–2 check-ins while ground-side",
        durationHours: 24,
        waypoints: [CALLAO],
        markerPoints: [CALLAO],
      },
      {
        label: "Pacific voyage — Callao to Singapore",
        connectivity: "none",
        checkInSummary: "No transmission — open Pacific for ~28 days",
        durationHours: 672,
        waypoints: [CALLAO, [0.0, -145.0], [5.0, -205.0], SIN_W],
        markerPoints: [],
        dark: true,
      },
      {
        label: "Destination — Singapore, post-discharge",
        connectivity: "high",
        checkInSummary: "10–15 check-ins/day — well-connected destination",
        durationHours: 24,
        waypoints: [SINGAPORE],
        markerPoints: [SINGAPORE, [1.4, 104.1]],
      },
    ],
  },

  {
    id: "sea-colombia-shanghai",
    mode: "sea",
    origin: "Colombia",
    destination: "China",
    destStrength: "weak",
    label: "Buenaventura → Shanghai",
    totalDuration: "~32 days",
    segments: [
      {
        label: "Origin — Buenaventura port, pre-load",
        connectivity: "low",
        checkInSummary: "Possibly 1–2 check-ins while ground-side",
        durationHours: 24,
        waypoints: [BUENAVENTURA],
        markerPoints: [BUENAVENTURA],
      },
      {
        label: "Pacific voyage — Buenaventura to Shanghai",
        connectivity: "none",
        checkInSummary: "No transmission — open Pacific for ~30 days",
        durationHours: 720,
        waypoints: [BUENAVENTURA, [5.0, -110.0], PAC_MID, [15.0, -155.0], [28.0, -222.0], SHA_W],
        markerPoints: [],
        dark: true,
      },
      {
        label: "Destination — Shanghai, post-discharge",
        connectivity: "low",
        checkInSummary: "Coverage is sparse and patchy — check-ins may be delayed or not occur",
        durationHours: 24,
        waypoints: [SHANGHAI],
        markerPoints: [SHANGHAI],
      },
    ],
  },

  // ── AIR — additional LatAm → Europe ────────────────────────────────────────

  {
    id: "air-colombia-europe",
    mode: "air",
    origin: "Colombia",
    destination: "Europe",
    destStrength: "strong",
    label: "Bogotá → Amsterdam",
    totalDuration: "~11h",
    segments: [
      {
        label: "Origin — Bogotá ground leg + BOG airport",
        connectivity: "high",
        checkInSummary: "10–15 check-ins/day during ground handling and airport dwell",
        durationHours: 1.5,
        waypoints: [BOGOTA],
        markerPoints: [BOGOTA, [4.8, -74.0]],
      },
      {
        label: "In-flight — Bogotá to Amsterdam (Atlantic)",
        connectivity: "low",
        checkInSummary: "Occasional — possible if connected passengers nearby",
        durationHours: 9,
        waypoints: [BOGOTA, [12.0, -60.0], N_ATL, AMSTERDAM],
        markerPoints: [],
      },
      {
        label: "Destination — AMS airport + Amsterdam ground",
        connectivity: "high",
        checkInSummary: "10–15 check-ins/day during ground handling",
        durationHours: 0.5,
        waypoints: [AMSTERDAM],
        markerPoints: [AMSTERDAM, [52.4, 4.9]],
      },
    ],
  },

  {
    id: "air-chile-europe",
    mode: "air",
    origin: "Chile",
    destination: "Europe",
    destStrength: "strong",
    label: "Santiago → Madrid",
    totalDuration: "~14h",
    segments: [
      {
        label: "Origin — Santiago ground leg + SCL airport",
        connectivity: "high",
        checkInSummary: "10–15 check-ins/day during ground handling and airport dwell",
        durationHours: 1.5,
        waypoints: [SANTIAGO_AP],
        markerPoints: [SANTIAGO_AP, [-33.3, -70.7]],
      },
      {
        label: "In-flight — Santiago to Madrid",
        connectivity: "low",
        checkInSummary: "Occasional — possible if connected passengers nearby",
        durationHours: 12,
        waypoints: [SANTIAGO_AP, [-20.0, -60.0], [5.0, -50.0], [20.0, -35.0], MADRID],
        markerPoints: [],
      },
      {
        label: "Destination — MAD airport + Madrid ground",
        connectivity: "high",
        checkInSummary: "10–15 check-ins/day during ground handling",
        durationHours: 0.5,
        waypoints: [MADRID],
        markerPoints: [MADRID, [40.5, -3.4]],
      },
    ],
  },

  {
    id: "air-brazil-europe",
    mode: "air",
    origin: "Brazil",
    destination: "Europe",
    destStrength: "strong",
    label: "São Paulo → Amsterdam",
    totalDuration: "~12h",
    segments: [
      {
        label: "Origin — São Paulo (GRU) ground leg + airport",
        connectivity: "high",
        checkInSummary: "10–15 check-ins/day during ground handling and airport dwell",
        durationHours: 1.5,
        waypoints: [GRU],
        markerPoints: [GRU, [-23.3, -46.4]],
      },
      {
        label: "In-flight — São Paulo to Amsterdam (Atlantic)",
        connectivity: "low",
        checkInSummary: "Occasional — possible if connected passengers nearby",
        durationHours: 10,
        waypoints: [GRU, [0.0, -30.0], [20.0, -20.0], N_ATL, AMSTERDAM],
        markerPoints: [],
      },
      {
        label: "Destination — AMS airport + Amsterdam ground",
        connectivity: "high",
        checkInSummary: "10–15 check-ins/day during ground handling",
        durationHours: 0.5,
        waypoints: [AMSTERDAM],
        markerPoints: [AMSTERDAM, [52.4, 4.9]],
      },
    ],
  },

  {
    id: "air-mexico-europe",
    mode: "air",
    origin: "Mexico",
    destination: "Europe",
    destStrength: "strong",
    label: "Mexico City → Amsterdam",
    totalDuration: "~12h",
    segments: [
      {
        label: "Origin — Mexico City ground leg + MEX airport",
        connectivity: "high",
        checkInSummary: "10–15 check-ins/day during ground handling and airport dwell",
        durationHours: 1.5,
        waypoints: [MEXICO_CITY],
        markerPoints: [MEXICO_CITY, [19.5, -99.0]],
      },
      {
        label: "In-flight — Mexico City to Amsterdam",
        connectivity: "low",
        checkInSummary: "Occasional — possible if connected passengers nearby",
        durationHours: 10,
        waypoints: [MEXICO_CITY, [25.0, -75.0], [35.0, -50.0], N_ATL, AMSTERDAM],
        markerPoints: [],
      },
      {
        label: "Destination — AMS airport + Amsterdam ground",
        connectivity: "high",
        checkInSummary: "10–15 check-ins/day during ground handling",
        durationHours: 0.5,
        waypoints: [AMSTERDAM],
        markerPoints: [AMSTERDAM, [52.4, 4.9]],
      },
    ],
  },

  {
    id: "air-peru-uk",
    mode: "air",
    origin: "Peru",
    destination: "UK",
    destStrength: "strong",
    label: "Lima → London Heathrow",
    totalDuration: "~14h",
    segments: [
      {
        label: "Origin — Lima ground leg + LIM airport",
        connectivity: "high",
        checkInSummary: "10–15 check-ins/day during ground handling and airport dwell",
        durationHours: 2,
        waypoints: [CALLAO],
        markerPoints: [CALLAO, [-12.2, -77.0]],
      },
      {
        label: "In-flight — Lima to Bogotá",
        connectivity: "low",
        checkInSummary: "Occasional — possible if connected passengers nearby",
        durationHours: 1.5,
        waypoints: [CALLAO, BOGOTA],
        markerPoints: [],
      },
      {
        label: "Transit — Bogotá hub (BOG)",
        connectivity: "medium",
        checkInSummary: "Several check-ins likely during layover and ground handling",
        durationHours: 1.5,
        waypoints: [BOGOTA],
        markerPoints: [BOGOTA, [4.8, -74.0]],
      },
      {
        label: "In-flight — Bogotá to London (Atlantic)",
        connectivity: "low",
        checkInSummary: "Occasional — possible if connected passengers nearby",
        durationHours: 9,
        waypoints: [BOGOTA, [12.0, -55.0], N_ATL, HEATHROW],
        markerPoints: [],
      },
      {
        label: "Destination — LHR airport + London ground",
        connectivity: "high",
        checkInSummary: "10–15 check-ins/day during ground handling",
        durationHours: 0.5,
        waypoints: [HEATHROW],
        markerPoints: [HEATHROW, [51.5, -0.3]],
      },
    ],
  },

  // ── AIR — additional LatAm → Asia ───────────────────────────────────────────

  {
    id: "air-chile-hk",
    mode: "air",
    origin: "Chile",
    destination: "Hong Kong",
    destStrength: "strong",
    label: "Santiago → Hong Kong",
    totalDuration: "~17h",
    segments: [
      {
        label: "Origin — Santiago ground leg + SCL airport",
        connectivity: "high",
        checkInSummary: "10–15 check-ins/day during ground handling and airport dwell",
        durationHours: 1.5,
        waypoints: [SANTIAGO_AP],
        markerPoints: [SANTIAGO_AP, [-33.3, -70.7]],
      },
      {
        label: "In-flight — Santiago to Hong Kong (Pacific)",
        connectivity: "low",
        checkInSummary: "Occasional — possible if connected passengers nearby",
        durationHours: 15,
        waypoints: [SANTIAGO_AP, [-15.0, -110.0], [0.0, -145.0], PAC_N, [22.0, -230.0], HK_W],
        markerPoints: [],
      },
      {
        label: "Destination — HKG airport + Hong Kong ground",
        connectivity: "high",
        checkInSummary: "10–15 check-ins/day — well-connected destination",
        durationHours: 0.5,
        waypoints: [HONG_KONG],
        markerPoints: [HONG_KONG, [22.4, 114.1]],
      },
    ],
  },

  {
    id: "air-colombia-tokyo",
    mode: "air",
    origin: "Colombia",
    destination: "Japan",
    destStrength: "strong",
    label: "Bogotá → Tokyo",
    totalDuration: "~18h",
    segments: [
      {
        label: "Origin — Bogotá ground leg + BOG airport",
        connectivity: "high",
        checkInSummary: "10–15 check-ins/day during ground handling and airport dwell",
        durationHours: 1.5,
        waypoints: [BOGOTA],
        markerPoints: [BOGOTA, [4.8, -74.0]],
      },
      {
        label: "In-flight — Bogotá to Tokyo (Pacific)",
        connectivity: "low",
        checkInSummary: "Occasional — possible if connected passengers nearby",
        durationHours: 16,
        waypoints: [BOGOTA, [10.0, -100.0], [15.0, -135.0], [30.0, -160.0], [35.0, -175.0], TOK_W],
        markerPoints: [],
      },
      {
        label: "Destination — NRT airport + Tokyo ground",
        connectivity: "high",
        checkInSummary: "10–15 check-ins/day — well-connected destination",
        durationHours: 0.5,
        waypoints: [TOKYO],
        markerPoints: [TOKYO, [35.9, 140.5]],
      },
    ],
  },

  {
    id: "air-brazil-china",
    mode: "air",
    origin: "Brazil",
    destination: "China",
    destStrength: "weak",
    label: "São Paulo → Shanghai",
    totalDuration: "~22h",
    segments: [
      {
        label: "Origin — São Paulo (GRU) ground leg + airport",
        connectivity: "high",
        checkInSummary: "10–15 check-ins/day during ground handling and airport dwell",
        durationHours: 1.5,
        waypoints: [GRU],
        markerPoints: [GRU, [-23.3, -46.4]],
      },
      {
        label: "In-flight — São Paulo to Shanghai",
        connectivity: "low",
        checkInSummary: "Occasional — possible if connected passengers nearby",
        durationHours: 20,
        waypoints: [GRU, [0.0, -20.0], [20.0, 10.0], [30.0, 40.0], [25.0, 70.0], [15.0, 100.0], SHANGHAI],
        markerPoints: [],
      },
      {
        label: "Destination — PVG airport + Shanghai ground",
        connectivity: "low",
        checkInSummary: "Coverage is sparse and patchy — check-ins may be limited or delayed",
        durationHours: 2,
        waypoints: [SHANGHAI],
        markerPoints: [SHANGHAI],
      },
    ],
  },

  {
    id: "air-peru-singapore",
    mode: "air",
    origin: "Peru",
    destination: "Singapore",
    destStrength: "strong",
    label: "Lima → Singapore",
    totalDuration: "~19h",
    segments: [
      {
        label: "Origin — Lima ground leg + LIM airport",
        connectivity: "high",
        checkInSummary: "10–15 check-ins/day during ground handling and airport dwell",
        durationHours: 2,
        waypoints: [CALLAO],
        markerPoints: [CALLAO, [-12.2, -77.0]],
      },
      {
        label: "In-flight — Lima to Singapore (Pacific)",
        connectivity: "low",
        checkInSummary: "Occasional — possible if connected passengers nearby",
        durationHours: 16,
        waypoints: [CALLAO, [0.0, -130.0], [5.0, -205.0], SIN_W],
        markerPoints: [],
      },
      {
        label: "Destination — SIN airport + Singapore ground",
        connectivity: "high",
        checkInSummary: "10–15 check-ins/day — well-connected destination",
        durationHours: 1,
        waypoints: [SINGAPORE],
        markerPoints: [SINGAPORE, [1.4, 104.1]],
      },
    ],
  },

  // ── ROAD — EUROPE ─────────────────────────────────────────────────────────

  {
    id: "road-spain-france",
    mode: "road",
    origin: "Spain",
    destination: "France",
    destStrength: "strong",
    label: "Almería → Paris",
    totalDuration: "~20h",
    segments: [
      {
        label: "Origin — Almería loading & departure",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day — dense port and urban area",
        durationHours: 2,
        waypoints: [ALMERIA],
        markerPoints: [ALMERIA, [36.9, -2.4]],
      },
      {
        label: "Motorway transit — Almería to Barcelona",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day through Mediterranean coastal corridor",
        durationHours: 7,
        waypoints: [ALMERIA, MURCIA, VALENCIA_SP, [41.39, 2.17]],
        markerPoints: [[38.3, -0.5], [40.1, -0.2]],
      },
      {
        label: "Cross-border — Barcelona to Paris via Perpignan & Lyon",
        connectivity: "high",
        checkInSummary: "15–25 check-ins/day — French motorway, border crossing, Lyon hub",
        durationHours: 9,
        waypoints: [[41.39, 2.17], [42.70, 2.90], [45.75, 4.85], PARIS_C],
        markerPoints: [[42.7, 2.9], [45.75, 4.85]],
      },
      {
        label: "Destination — Paris delivery",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day — dense urban delivery area",
        durationHours: 2,
        waypoints: [PARIS_C],
        markerPoints: [PARIS_C, [48.9, 2.4]],
      },
    ],
  },

  {
    id: "road-spain-netherlands",
    mode: "road",
    origin: "Spain",
    destination: "Netherlands",
    destStrength: "strong",
    label: "Almería → Rotterdam",
    totalDuration: "~24h",
    segments: [
      {
        label: "Origin — Almería loading & departure",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day — dense port area",
        durationHours: 2,
        waypoints: [ALMERIA],
        markerPoints: [ALMERIA, [36.9, -2.4]],
      },
      {
        label: "Iberian motorway — Almería to the French border",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day through Spanish coastal corridor",
        durationHours: 8,
        waypoints: [ALMERIA, MURCIA, VALENCIA_SP, [41.39, 2.17], [42.70, 2.90]],
        markerPoints: [[39.5, -0.4], [41.4, 2.2]],
      },
      {
        label: "France & Belgium transit — Perpignan to Brussels",
        connectivity: "high",
        checkInSummary: "15–25 check-ins/day — French and Belgian motorway network",
        durationHours: 10,
        waypoints: [[42.70, 2.90], [45.75, 4.85], PARIS_C, [50.85, 4.35]],
        markerPoints: [[45.75, 4.85], [50.85, 4.35]],
      },
      {
        label: "Destination — Rotterdam port delivery",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day — major port logistics hub",
        durationHours: 4,
        waypoints: [[50.85, 4.35], ROTTERDAM],
        markerPoints: [ROTTERDAM, [51.9, 4.1]],
      },
    ],
  },

  {
    id: "road-italy-germany",
    mode: "road",
    origin: "Italy",
    destination: "Germany",
    destStrength: "strong",
    label: "Bari → Munich",
    totalDuration: "~14h",
    segments: [
      {
        label: "Origin — Bari urban loading",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day — urban port area",
        durationHours: 1.5,
        waypoints: [BARI],
        markerPoints: [BARI, [41.1, 16.9]],
      },
      {
        label: "Italian motorway — Bari to Brenner Pass via Bologna",
        connectivity: "high",
        checkInSummary: "15–25 check-ins/day — A1/A22 motorway, dense Italian corridor",
        durationHours: 8.5,
        waypoints: [BARI, [44.49, 11.34], [46.51, 11.46]],
        markerPoints: [[44.5, 11.3], [46.1, 11.4]],
      },
      {
        label: "Austria & Bavaria — Brenner to Munich",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day — Innsbruck to Munich motorway",
        durationHours: 2.5,
        waypoints: [[46.51, 11.46], [47.27, 11.39], MUNICH],
        markerPoints: [[47.3, 11.4]],
      },
      {
        label: "Destination — Munich distribution",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day — dense Munich metro area",
        durationHours: 1.5,
        waypoints: [MUNICH],
        markerPoints: [MUNICH, [48.2, 11.6]],
      },
    ],
  },

  {
    id: "road-netherlands-germany",
    mode: "road",
    origin: "Netherlands",
    destination: "Germany",
    destStrength: "strong",
    label: "Rotterdam → Ruhr Valley",
    totalDuration: "~3h",
    segments: [
      {
        label: "Rotterdam port loading",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day — Europe's busiest port hub",
        durationHours: 1,
        waypoints: [ROTTERDAM],
        markerPoints: [ROTTERDAM, [51.9, 4.2]],
      },
      {
        label: "A12/A3 motorway — Rotterdam to Ruhr Valley",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day — continuously urbanised Randstad–Ruhr corridor",
        durationHours: 2,
        waypoints: [ROTTERDAM, [51.72, 5.25], RUHR],
        markerPoints: [[51.7, 5.3]],
      },
    ],
  },

  {
    id: "road-spain-uk",
    mode: "road",
    origin: "Spain",
    destination: "United Kingdom",
    destStrength: "strong",
    label: "Murcia → London",
    totalDuration: "~28h",
    segments: [
      {
        label: "Origin — Murcia loading",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day — urban loading area",
        durationHours: 2,
        waypoints: [MURCIA],
        markerPoints: [MURCIA, [38.0, -1.1]],
      },
      {
        label: "Iberian motorway — Murcia to San Sebastián",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day — dense coastal and inland Spanish corridors",
        durationHours: 7,
        waypoints: [MURCIA, MADRID, [43.31, -1.98]],
        markerPoints: [MADRID, [41.7, -1.5]],
      },
      {
        label: "France transit — Biarritz to Paris to Calais",
        connectivity: "high",
        checkInSummary: "15–25 check-ins/day — French motorway network",
        durationHours: 8,
        waypoints: [[43.31, -1.98], [44.84, -0.58], PARIS_C, [50.95, 1.87]],
        markerPoints: [[45.0, -0.6], [50.0, 2.0]],
      },
      {
        label: "Channel crossing & UK motorway to London",
        connectivity: "medium",
        checkInSummary: "8–15 check-ins/day — Eurotunnel transit + M20/M25 to London",
        durationHours: 5,
        waypoints: [[50.95, 1.87], [51.12, 1.30], LONDON_C],
        markerPoints: [[51.1, 1.3], [51.3, -0.4]],
      },
      {
        label: "Destination — London delivery",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day — dense Greater London area",
        durationHours: 2,
        waypoints: [LONDON_C],
        markerPoints: [LONDON_C, [51.5, -0.1]],
      },
    ],
  },

  {
    id: "road-spain-poland",
    mode: "road",
    origin: "Spain",
    destination: "Poland",
    destStrength: "strong",
    label: "Valencia → Warsaw",
    totalDuration: "~32h",
    segments: [
      {
        label: "Origin — Valencia loading",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day — major Spanish port city",
        durationHours: 2,
        waypoints: [VALENCIA_SP],
        markerPoints: [VALENCIA_SP, [39.5, -0.4]],
      },
      {
        label: "Northeast Spain to France — Barcelona & Perpignan",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day — coastal motorway",
        durationHours: 5,
        waypoints: [VALENCIA_SP, [41.39, 2.17], [42.70, 2.90]],
        markerPoints: [[41.4, 2.2]],
      },
      {
        label: "France transit — Lyon to Frankfurt",
        connectivity: "high",
        checkInSummary: "15–25 check-ins/day — French and German motorway network",
        durationHours: 10,
        waypoints: [[42.70, 2.90], [45.75, 4.85], [50.11, 8.68]],
        markerPoints: [[45.8, 4.9], [48.9, 8.0]],
      },
      {
        label: "Germany to Poland — Frankfurt to Warsaw",
        connectivity: "high",
        checkInSummary: "15–25 check-ins/day — A12/A2 European corridor",
        durationHours: 11,
        waypoints: [[50.11, 8.68], [52.52, 13.41], WARSAW],
        markerPoints: [[52.5, 13.4], [52.3, 18.0]],
      },
      {
        label: "Destination — Warsaw delivery",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day — dense Warsaw metro area",
        durationHours: 2,
        waypoints: [WARSAW],
        markerPoints: [WARSAW, [52.2, 21.0]],
      },
    ],
  },

  // ── ROAD — NORTH AMERICA ───────────────────────────────────────────────────

  {
    id: "road-california-newyork",
    mode: "road",
    origin: "California",
    destination: "New York",
    destStrength: "strong",
    label: "Central Valley → New York",
    totalDuration: "~40h",
    segments: [
      {
        label: "Origin — Central Valley packing & loading",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day — Fresno / Kings Canyon area",
        durationHours: 3,
        waypoints: [CENTRAL_VALLEY],
        markerPoints: [CENTRAL_VALLEY, [36.7, -119.8]],
      },
      {
        label: "Western transit — California to Nevada & Utah",
        connectivity: "medium",
        checkInSummary: "8–15 check-ins/day — I-15 through Las Vegas and Salt Lake City",
        durationHours: 10,
        waypoints: [CENTRAL_VALLEY, [36.17, -115.14], [40.76, -111.89]],
        markerPoints: [[36.2, -115.2], [40.8, -111.9]],
      },
      {
        label: "Mountain & Plains — Utah to Missouri",
        connectivity: "medium",
        checkInSummary: "8–15 check-ins/day — I-70 through Denver and Kansas City",
        durationHours: 14,
        waypoints: [[40.76, -111.89], [39.74, -104.98], [39.10, -94.58], [38.63, -90.19]],
        markerPoints: [[39.7, -105.0], [39.1, -94.6]],
      },
      {
        label: "Eastern corridor — Ohio to New York City",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day — I-70/I-76 through dense northeast",
        durationHours: 10,
        waypoints: [[38.63, -90.19], [39.96, -82.99], [40.44, -79.99], NYC_C],
        markerPoints: [[40.0, -83.0], [40.4, -80.0]],
      },
      {
        label: "Destination — New York City delivery",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day — dense metro New York",
        durationHours: 3,
        waypoints: [NYC_C],
        markerPoints: [NYC_C, [40.7, -74.0]],
      },
    ],
  },

  {
    id: "road-mexico-chicago",
    mode: "road",
    origin: "Mexico (Michoacán)",
    destination: "Chicago",
    destStrength: "strong",
    label: "Uruapan → Chicago",
    totalDuration: "~38h",
    segments: [
      {
        label: "Origin — Uruapan packhouse loading",
        connectivity: "high",
        checkInSummary: "15–25 check-ins/day — city centre and main roads",
        durationHours: 3,
        waypoints: [URUAPAN],
        markerPoints: [URUAPAN, [19.4, -102.1]],
      },
      {
        label: "Mexican transit — Uruapan to Laredo border",
        connectivity: "medium",
        checkInSummary: "8–15 check-ins/day — Guadalajara corridor then Nuevo León",
        durationHours: 12,
        waypoints: [URUAPAN, [20.66, -103.35], [25.67, -100.31], [27.50, -99.51]],
        markerPoints: [[20.7, -103.4], [25.7, -100.3]],
      },
      {
        label: "US border crossing — Laredo to San Antonio",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day — busy US–Mexico crossing, San Antonio metro",
        durationHours: 3,
        waypoints: [[27.50, -99.51], [29.42, -98.49]],
        markerPoints: [[28.0, -99.0]],
      },
      {
        label: "Interstate — San Antonio to Chicago via Dallas",
        connectivity: "high",
        checkInSummary: "15–25 check-ins/day — I-35/I-55 through Dallas and St. Louis",
        durationHours: 16,
        waypoints: [[29.42, -98.49], DALLAS_C, [38.63, -90.19], CHICAGO],
        markerPoints: [DALLAS_C, [38.6, -90.2]],
      },
      {
        label: "Destination — Chicago metro delivery",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day — dense Chicago metro",
        durationHours: 2,
        waypoints: [CHICAGO],
        markerPoints: [CHICAGO, [41.9, -87.6]],
      },
    ],
  },

  {
    id: "road-florida-newyork",
    mode: "road",
    origin: "Florida",
    destination: "New York",
    destStrength: "strong",
    label: "Immokalee → New York",
    totalDuration: "~22h",
    segments: [
      {
        label: "Origin — Immokalee packhouse loading",
        connectivity: "high",
        checkInSummary: "15–25 check-ins/day — South Florida area",
        durationHours: 2,
        waypoints: [IMMOKALEE],
        markerPoints: [IMMOKALEE, [26.4, -81.4]],
      },
      {
        label: "Florida to Georgia — I-75/I-95 north",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day — dense Florida and Georgia interstate",
        durationHours: 6,
        waypoints: [IMMOKALEE, [28.54, -81.38], [30.33, -81.66]],
        markerPoints: [[28.5, -81.4], [30.3, -81.7]],
      },
      {
        label: "Southeast to Mid-Atlantic — Carolinas & Virginia",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day — continuous I-95 urban corridor",
        durationHours: 8,
        waypoints: [[30.33, -81.66], [35.05, -78.88], [37.54, -77.44]],
        markerPoints: [[35.1, -78.9], [37.5, -77.4]],
      },
      {
        label: "Destination — New York City delivery",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day — I-95 NJ to dense NYC metro",
        durationHours: 4,
        waypoints: [[37.54, -77.44], [39.10, -77.20], NYC_C],
        markerPoints: [[39.1, -77.2]],
      },
    ],
  },

  {
    id: "road-mexico-la",
    mode: "road",
    origin: "Mexico (Sinaloa)",
    destination: "Los Angeles",
    destStrength: "strong",
    label: "Culiacán → Los Angeles",
    totalDuration: "~26h",
    segments: [
      {
        label: "Origin — Culiacán packing & loading",
        connectivity: "high",
        checkInSummary: "15–25 check-ins/day — city and main roads",
        durationHours: 3,
        waypoints: [CULIACAN],
        markerPoints: [CULIACAN, [24.8, -107.4]],
      },
      {
        label: "Northern Mexico — Culiacán to Nogales border",
        connectivity: "medium",
        checkInSummary: "8–15 check-ins/day — Highway 15 through Sonora",
        durationHours: 9,
        waypoints: [CULIACAN, [27.47, -110.00], [31.30, -110.95]],
        markerPoints: [[27.5, -110.0]],
      },
      {
        label: "US border crossing — Nogales to Phoenix",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day — border crossing hub and Phoenix metro",
        durationHours: 3,
        waypoints: [[31.30, -110.95], [33.45, -112.07]],
        markerPoints: [[32.5, -111.5]],
      },
      {
        label: "Interstate — Phoenix to Los Angeles",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day — I-10 through continuously urbanised Southern California",
        durationHours: 7,
        waypoints: [[33.45, -112.07], [34.07, -117.80], LOS_ANGELES],
        markerPoints: [[34.1, -117.8]],
      },
      {
        label: "Destination — LA metro delivery",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day — dense Los Angeles basin",
        durationHours: 2,
        waypoints: [LOS_ANGELES],
        markerPoints: [LOS_ANGELES, [34.1, -118.2]],
      },
    ],
  },

  {
    id: "road-washington-texas",
    mode: "road",
    origin: "Washington",
    destination: "Texas",
    destStrength: "strong",
    label: "Yakima → Dallas",
    totalDuration: "~30h",
    segments: [
      {
        label: "Origin — Yakima Valley packhouse loading",
        connectivity: "high",
        checkInSummary: "15–25 check-ins/day — Yakima area",
        durationHours: 2,
        waypoints: [YAKIMA],
        markerPoints: [YAKIMA, [46.6, -120.5]],
      },
      {
        label: "Pacific Northwest — Yakima to Boise",
        connectivity: "medium",
        checkInSummary: "8–15 check-ins/day — I-82/I-84 through Oregon high desert",
        durationHours: 5,
        waypoints: [YAKIMA, [45.52, -122.68], [43.61, -116.20]],
        markerPoints: [[45.5, -122.7]],
      },
      {
        label: "Mountain West — Boise to Salt Lake City to Denver",
        connectivity: "medium",
        checkInSummary: "8–15 check-ins/day — I-84/I-15/I-70 through intermountain towns",
        durationHours: 12,
        waypoints: [[43.61, -116.20], [40.76, -111.89], [39.74, -104.98]],
        markerPoints: [[40.8, -111.9], [39.7, -105.0]],
      },
      {
        label: "Southern Plains — Denver to Dallas via Amarillo",
        connectivity: "high",
        checkInSummary: "15–25 check-ins/day — I-25/I-40/I-27 through Texas panhandle",
        durationHours: 9,
        waypoints: [[39.74, -104.98], [35.22, -101.83], DALLAS_C],
        markerPoints: [[35.2, -101.8]],
      },
      {
        label: "Destination — Dallas metro delivery",
        connectivity: "high",
        checkInSummary: "20–30 check-ins/day — DFW metroplex",
        durationHours: 2,
        waypoints: [DALLAS_C],
        markerPoints: [DALLAS_C, [32.8, -96.8]],
      },
    ],
  },

];

// ─── Helpers ─────────────────────────────────────────────────────────────────

export function getOrigins(mode: Mode): string[] {
  return [...new Set(LANES.filter(l => l.mode === mode).map(l => l.origin))].sort();
}

export function getDestinations(mode: Mode, origin: string): string[] {
  return LANES.filter(l => l.mode === mode && l.origin === origin).map(l => l.destination);
}

export function getLane(mode: Mode, origin: string, destination: string): Lane | undefined {
  return LANES.find(l => l.mode === mode && l.origin === origin && l.destination === destination);
}

export function getSummaryText(lane: Lane): { headline: string; body: string; weakNote?: string } {
  if (lane.mode === "road") {
    return {
      headline: "Continuous visibility through populated corridors.",
      body: "Road transport moves through towns, service areas, border crossings, and logistics hubs — all rich sources of connectivity. ECHO checks in frequently throughout the journey, typically 20–30 times a day through dense areas and 8–15 times a day on rural motorway stretches. The full temperature and condition record is available at destination.",
    };
  }
  if (lane.mode === "air") {
    if (lane.destStrength === "strong") {
      return {
        headline: "Well connected at both ends.",
        body: "Good coverage during ground handling at origin and destination, with 10–15 check-ins/day on the ground legs. In-flight updates are occasional and possible only when connected passengers are near the cargo — flag these as a bonus, not a guarantee.",
      };
    } else {
      return {
        headline: "Well connected at origin. Sparse on arrival.",
        body: "Good coverage at the origin airport and ground leg. In-flight updates are occasional. Coverage at this destination is currently limited — check-ins on arrival may be sparse or delayed until the shipment reaches a better-connected area.",
        weakNote: "Coverage at this destination is currently limited. Check-ins on arrival may be sparse or not occur until cargo moves to a better-connected zone.",
      };
    }
  } else {
    if (lane.destStrength === "strong") {
      return {
        headline: "Updates arrive at contact points — the voyage is silent.",
        body: "Check-ins are only possible when your container is handled ground-side: possibly at origin before loading, possibly at a transshipment call, and reliably at destination after discharge. The entire voyage is silent. ECHO logs continuously throughout, and the full temperature and condition record syncs at the next contact.",
      };
    } else {
      return {
        headline: "Updates arrive at contact points — destination coverage is limited.",
        body: "Check-ins are only possible at ground-side handling moments. The voyage itself is silent. At this destination, coverage is currently sparse — the record may not sync immediately after discharge.",
        weakNote: "Coverage at this destination is currently limited. The full data record may surface later, once the container reaches a better-connected area.",
      };
    }
  }
}
