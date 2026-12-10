import { useEffect, useRef, useState, type ReactNode } from "react";
import { Helmet } from "react-helmet-async";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, Plane, Ship, Truck } from "lucide-react";
import {
  getLane,
  getOrigins,
  getDestinations,
  getSummaryText,
  type Lane,
  type Connectivity,
  type Mode,
} from "@/data/hubble-lanes";
import { LaneReportCard } from "@/components/LaneReportCard";
import { Layout } from "@/components/site/Layout";
import { Arrow, ButtonLink, CheckIcon } from "@/components/site/primitives";
import { CountUp, EASE, EASE_EXPO, Reveal, SplitReveal, Stagger, StaggerItem } from "@/components/site/motion";
import { SchematicRouteMap } from "@/components/network/SchematicRouteMap";
import { STATUS } from "@/components/network/status";

// ─── Colour constants ─────────────────────────────────────────────────────────

// Route colours on the light Mapbox tiles: success for live coverage, the
// paler signal for partial coverage, warning for opportunistic check-ins.
const LINE_COLOR: Record<Connectivity, string> = {
  high:   "#00bc70",
  medium: "#45ed7d",
  low:    "#ffa25b",
  none:   "#8c8988",
};

// The map needs a public (pk.*) Mapbox token. Vite inlines it at build time,
// so server and client agree on whether the live map can run.
const MAPBOX_TOKEN_READY = ((import.meta.env.VITE_MAPBOX_TOKEN as string | undefined) ?? "").trim().startsWith("pk.");

// ─── Mapbox route map ─────────────────────────────────────────────────────────

const ROUTE_SOURCE_PREFIX = "suply-route-";
const OPP_SOURCE = "suply-opp";

function MapboxRouteMap({ lane, mode }: { lane: Lane | undefined; mode: Mode }) {
  const containerRef  = useRef<HTMLDivElement>(null);
  const mapRef        = useRef<mapboxgl.Map | null>(null);
  const markersRef    = useRef<mapboxgl.Marker[]>([]);
  const layerIdsRef   = useRef<string[]>([]);   // layer IDs only
  const sourceIdsRef  = useRef<string[]>([]);   // source IDs only
  const [mapUnavailable, setMapUnavailable] = useState<"webgl" | "token" | null>(null);

  // ── Initialise once ────────────────────────────────────────────────────────
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    if (!mapboxgl.supported()) {
      setMapUnavailable("webgl");
      return;
    }

    // Mapbox throws synchronously from inside the Map constructor when the
    // token is missing or secret, after it has already attached window and
    // mouse listeners. The half-built instance can't be removed, so its
    // handlers keep firing and throwing. Check the token before constructing.
    const token = ((import.meta.env.VITE_MAPBOX_TOKEN as string | undefined) ?? "").trim();
    if (!token.startsWith("pk.")) {
      if (import.meta.env.DEV) {
        console.warn("VITE_MAPBOX_TOKEN is not set to a public (pk.*) Mapbox token; route map disabled.");
      }
      setMapUnavailable("token");
      return;
    }
    (mapboxgl as unknown as { accessToken: string }).accessToken = token;

    let map: mapboxgl.Map;
    try {
      map = new mapboxgl.Map({
        container: containerRef.current,
        style: "mapbox://styles/mapbox/light-v11",
        center: [0, 20],
        zoom: 1.5,
        minZoom: 1,
        maxZoom: 10,
        attributionControl: false,
        scrollZoom: false,
      });
    } catch {
      setMapUnavailable("webgl");
      return;
    }

    map.addControl(
      new mapboxgl.NavigationControl({ showCompass: false }),
      "bottom-right",
    );
    map.addControl(
      new mapboxgl.AttributionControl({ compact: true }),
      "bottom-left",
    );

    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // ── Redraw when lane changes ───────────────────────────────────────────────
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const draw = () => {
      // Clear markers
      markersRef.current.forEach(m => m.remove());
      markersRef.current = [];

      // Remove layers FIRST, then sources (order matters — source can't be
      // removed while a layer still references it)
      layerIdsRef.current.forEach(id => { try { if (map.getLayer(id))  map.removeLayer(id);  } catch { /* ignore */ } });
      sourceIdsRef.current.forEach(id => { try { if (map.getSource(id)) map.removeSource(id); } catch { /* ignore */ } });
      layerIdsRef.current  = [];
      sourceIdsRef.current = [];

      if (!lane) {
        map.flyTo({ center: [0, 20], zoom: 1.5, duration: 800 });
        return;
      }

      // ── Route lines — one GeoJSON source per segment ─────────────────────
      lane.segments.forEach((seg, i) => {
        const coords = seg.waypoints.map(([lat, lng]) => [lng, lat] as [number, number]);
        if (coords.length < 2) return;

        const srcId = `${ROUTE_SOURCE_PREFIX}${i}`;
        map.addSource(srcId, {
          type: "geojson",
          data: {
            type: "Feature",
            geometry: { type: "LineString", coordinates: coords },
            properties: {},
          },
        });

        // Casing (white outline) for visibility on light tiles
        const casingId = `${srcId}-casing`;
        map.addLayer({
          id: casingId,
          type: "line",
          source: srcId,
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": "#ffffff",
            "line-width": seg.connectivity === "none" ? 0 : 4.5,
            "line-opacity": 0.6,
          },
        });

        const lineId = `${srcId}-line`;
        map.addLayer({
          id: lineId,
          type: "line",
          source: srcId,
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": LINE_COLOR[seg.connectivity],
            "line-width": seg.connectivity === "none" ? 1.5 : 2.5,
            "line-opacity": seg.connectivity === "none" ? 0.35 : 0.9,
            ...(seg.connectivity === "none"
              ? { "line-dasharray": [5, 5] }
              : {}),
          },
        });

        layerIdsRef.current.push(casingId, lineId);
        sourceIdsRef.current.push(srcId);
      });

      // ── Opportunistic check-in dots ───────────────────────────────────────
      const oppFeatures = lane.segments
        .filter(s => s.connectivity === "low")
        .flatMap(s => s.markerPoints)
        .map(([lat, lng]) => ({
          type: "Feature" as const,
          geometry: { type: "Point" as const, coordinates: [lng, lat] },
          properties: {},
        }));

      if (oppFeatures.length > 0) {
        map.addSource(OPP_SOURCE, {
          type: "geojson",
          data: { type: "FeatureCollection", features: oppFeatures },
        });
        map.addLayer({
          id: OPP_SOURCE,
          type: "circle",
          source: OPP_SOURCE,
          paint: {
            "circle-radius": 5,
            "circle-color": "#ffa25b",
            "circle-stroke-color": "#ffffff",
            "circle-stroke-width": 1.5,
            "circle-opacity": 0.9,
          },
        });
        layerIdsRef.current.push(OPP_SOURCE);
        sourceIdsRef.current.push(OPP_SOURCE);
      }

      // ── Origin marker — solid green ───────────────────────────────────────
      const originPt = lane.segments[0].waypoints[0];
      const originEl = Object.assign(document.createElement("div"), { style: "" });
      originEl.style.cssText =
        "width:13px;height:13px;border-radius:50%;background:#00bc70;border:2.5px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,0.25)";
      markersRef.current.push(
        new mapboxgl.Marker({ element: originEl, anchor: "center" })
          .setLngLat([originPt[1], originPt[0]])
          .addTo(map),
      );

      // ── Destination marker — ring + inner dot ─────────────────────────────
      const lastSeg  = lane.segments[lane.segments.length - 1];
      const destPt   = lastSeg.waypoints[lastSeg.waypoints.length - 1];
      const destColor = lane.destStrength === "weak" ? "#ffa25b" : "#00bc70";

      const destEl = document.createElement("div");
      destEl.style.cssText = `
        position:relative;width:13px;height:13px;border-radius:50%;
        background:transparent;border:2.5px solid ${destColor};
        box-shadow:0 1px 4px rgba(0,0,0,0.2)
      `;
      const inner = document.createElement("div");
      inner.style.cssText = `
        position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);
        width:4px;height:4px;border-radius:50%;background:${destColor}
      `;
      destEl.appendChild(inner);
      markersRef.current.push(
        new mapboxgl.Marker({ element: destEl, anchor: "center" })
          .setLngLat([destPt[1], destPt[0]])
          .addTo(map),
      );

      // ── Cinematic camera sequence ─────────────────────────────────────────
      const allPts  = lane.segments.flatMap(s => s.waypoints);
      const lngs    = allPts.map(([, lng]) => lng);
      const lats    = allPts.map(([lat]) => lat);
      const minLng  = Math.min(...lngs);
      const maxLng  = Math.max(...lngs);
      const minLat  = Math.min(...lats);
      const maxLat  = Math.max(...lats);

      // Use raw waypoint longitudes (including _W negative-extended values) so
      // Mapbox flies in the correct direction (Pacific routes stay westward).
      const originCenter: [number, number] = [originPt[1], originPt[0]];
      const destCenter: [number, number]   = [destPt[1],   destPt[0]];

      // 1 — snap to origin zoomed in (instant)
      map.jumpTo({ center: originCenter, zoom: 5.5 });

      // 2 — after a beat, travel at low altitude to the destination
      const flyTimer = setTimeout(() => {
        map.flyTo({
          center: destCenter,
          zoom: 5.5,
          curve: 0.4,       // low arc = stays zoomed in, route scrolls across
          speed: 0.7,
          essential: true,
        });

        // 3 — once at destination, pause then pull back to show everything
        map.once("moveend", () => {
          const settleTimer = setTimeout(() => {
            map.fitBounds(
              [[minLng, minLat], [maxLng, maxLat]],
              {
                padding: { top: 60, bottom: 60, left: 80, right: 80 },
                maxZoom: 6,
                duration: 1800,
                essential: true,
              },
            );
          }, 500);
          (map as unknown as Record<string, unknown>)._settleTimer = settleTimer;
        });
      }, 500);
      (map as unknown as Record<string, unknown>)._flyTimer = flyTimer;
    };

    // Cancel any in-flight animation timers from a previous lane
    const mapAny = map as unknown as Record<string, unknown>;
    clearTimeout(mapAny._flyTimer as number);
    clearTimeout(mapAny._settleTimer as number);
    map.stop();

    if (map.isStyleLoaded()) {
      draw();
    } else {
      map.once("load", draw);
    }

    return () => {
      clearTimeout(mapAny._flyTimer as number);
      clearTimeout(mapAny._settleTimer as number);
      map.stop();
    };
  }, [lane, mode]);

  const unavailable = mapUnavailable ?? (MAPBOX_TOKEN_READY ? null : "token");
  if (unavailable) {
    // Without a token or WebGL, the schematic map tells the same story.
    return (
      <SchematicRouteMap
        lane={lane}
        mode={mode}
        noteVisible={unavailable === "webgl"}
        note={
          unavailable === "webgl"
            ? "Map requires WebGL — open this page in a modern browser to see the route."
            : "The route map is unavailable right now."
        }
      />
    );
  }

  return <div ref={containerRef} className="h-full w-full bg-gray-10" />;
}

// ─── Controls ─────────────────────────────────────────────────────────────────

const MODES: { id: Mode; label: string; Icon: typeof Ship }[] = [
  { id: "sea", label: "Sea", Icon: Ship },
  { id: "air", label: "Air", Icon: Plane },
  { id: "road", label: "Road", Icon: Truck },
];

/** Sea / Air / Road, with a pill that slides to the chosen mode. */
function ModeSwitch({ mode, onChange }: { mode: Mode; onChange: (m: Mode) => void }) {
  const reduced = useReducedMotion();
  return (
    <div
      role="group"
      aria-label="Freight mode"
      className="grid grid-cols-3 gap-1 rounded-[1.25rem] bg-white p-1.5 ring-1 ring-inset ring-gray-20 lg:flex lg:rounded-full"
    >
      {MODES.map(({ id, label, Icon }) => {
        const active = mode === id;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(id)}
            className={`relative flex min-h-[3rem] items-center justify-center gap-2 rounded-[0.9rem] px-5 text-[0.9375rem] transition-colors duration-300 lg:rounded-full ${
              active ? "text-white" : "text-gray-60 hover:text-ink"
            }`}
          >
            {active && (
              <motion.span
                layoutId="hubble-mode-pill"
                className="absolute inset-0 rounded-[0.9rem] bg-ink lg:rounded-full"
                transition={reduced ? { duration: 0 } : { duration: 0.5, ease: EASE_EXPO }}
              />
            )}
            <Icon className={`relative h-4 w-4 ${active ? "text-signal" : ""}`} strokeWidth={1.6} aria-hidden />
            <span className="relative">{label}</span>
          </button>
        );
      })}
    </div>
  );
}

// ─── Select wrapper ───────────────────────────────────────────────────────────

function Select({ id, label, value, onChange, disabled, placeholder, children }: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
  placeholder: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`group relative min-w-0 flex-1 rounded-[1rem] transition-colors duration-300 focus-within:bg-white ${
        disabled ? "opacity-45" : "hover:bg-gray-5"
      }`}
    >
      <label htmlFor={id} className="pointer-events-none absolute left-4 top-2.5 text-[0.6875rem] text-gray-50">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={e => onChange(e.target.value)}
        disabled={disabled}
        className="peer h-[3.75rem] w-full cursor-pointer appearance-none truncate rounded-[1rem] bg-transparent pb-2 pl-4 pr-10 pt-6 text-[1rem] text-ink outline-none transition-shadow duration-300 focus-visible:shadow-[0_0_0_2px_#070707,0_0_0_5px_rgb(69_237_125/0.35)] disabled:cursor-not-allowed"
      >
        <option value="">{placeholder}</option>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-50" strokeWidth={1.6} aria-hidden />
    </div>
  );
}

function StatusChip({ c }: { c: Connectivity }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.75rem] leading-none ${STATUS[c].chip}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${STATUS[c].dot}`} aria-hidden />
      {STATUS[c].label}
    </span>
  );
}

function formatHours(h: number) {
  return h >= 24 ? `${Math.round(h / 24)}d` : `${h}h`;
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function HubblePage() {
  const reduced = useReducedMotion();
  const [mode, setMode]               = useState<Mode>("sea");
  const [origin, setOrigin]           = useState("");
  const [destination, setDestination] = useState("");

  const origins      = getOrigins(mode);
  const destinations = origin ? getDestinations(mode, origin) : [];
  const lane         = origin && destination ? getLane(mode, origin, destination) : undefined;
  const summary      = lane ? getSummaryText(lane) : undefined;
  const totalHours   = lane ? lane.segments.reduce((s, seg) => s + seg.durationHours, 0) : 0;

  useEffect(() => { setOrigin(""); setDestination(""); }, [mode]);
  useEffect(() => { setDestination(""); }, [origin]);

  const trackingNote = mode === "sea"
    ? "Vessel position and Bill of Lading milestones are monitored throughout."
    : mode === "air"
    ? "Aircraft position and air waybill milestones are monitored throughout."
    : "Road position and CMR waybill milestones are monitored throughout.";

  const vehicle = mode === "sea" ? "vessel" : mode === "road" ? "vehicle" : "aircraft";
  const freight = mode === "sea" ? "Sea freight" : mode === "air" ? "Air freight" : "Road freight";
  const swap = reduced ? { duration: 0 } : { duration: 0.6, ease: EASE };

  return (
    <Layout lang="en">
      <Helmet>
        <title>Route Connectivity Simulator — Suply</title>
        <meta name="description" content="Explore Suply Echo tracker connectivity across global sea, air, and road lanes. See live transmission coverage on your specific trade routes." />
        <link rel="canonical" href="https://suply.co/connectivity" />
        <meta property="og:title" content="Route Connectivity Simulator — Suply" />
        <meta property="og:description" content="Check Echo tracker connectivity on your sea, air, or road freight lanes. 100 M+ gateways worldwide." />
        <meta property="og:url" content="https://suply.co/connectivity" />
        <meta name="twitter:title" content="Route Connectivity Simulator — Suply" />
        <meta name="twitter:description" content="Check Echo tracker connectivity on your freight lanes. 100 M+ gateways worldwide." />
      </Helmet>

      {/* Hero */}
      <section className="pb-12 pt-14 md:pb-16 md:pt-24">
        <div className="container-x text-center">
          <SplitReveal
            as="h1"
            trigger="mount"
            text={"Route connectivity\nsimulator"}
            className="type-display mx-auto max-w-[64rem]"
          />
          <Reveal delay={0.25} y={16}>
            <p className="text-xl-body mx-auto mt-7 max-w-[40rem] text-gray-60">
              ECHO connects to the Suply Network — every smartphone and Wi-Fi access point is a potential check-in.
            </p>
          </Reveal>

          {/* Stat strip */}
          <Stagger className="mx-auto mt-12 grid max-w-[56rem] grid-cols-1 divide-y divide-gray-20 border-y border-gray-20 text-left sm:grid-cols-3 sm:divide-x sm:divide-y-0" delay={0.35}>
            {[
              { stat: "100M+",     label: "Gateways worldwide" },
              { stat: "2-layer",   label: "Wi-Fi + Bluetooth" },
              { stat: "Always on", label: "Records when offline, syncs on contact" },
            ].map(({ stat, label }) => (
              <StaggerItem key={stat} className="flex items-baseline justify-between gap-4 px-1 py-5 sm:block sm:px-6 sm:py-6 sm:text-center">
                <p className="type-h3 whitespace-nowrap">
                  {stat === "100M+" ? <CountUp value={stat} /> : stat}
                </p>
                <p className="text-right text-[0.875rem] leading-snug text-gray-60 sm:mt-2 sm:text-center">{label}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Simulator */}
      <section aria-label="Route connectivity simulator" className="pb-20 md:pb-28">
        <div className="container-x">
          <Reveal className="mb-6 flex flex-col gap-1.5 md:mb-8">
            <p className="text-l-body text-ink">
              Pick a route below to see where ECHO will check in — and where the network can't reach.
            </p>
            <p className="text-[0.875rem] text-gray-50">
              ECHO works on any route, worldwide. These are a handful of examples to show connectivity in detail.
            </p>
          </Reveal>

          <Reveal className="surface-panel bg-gray-5 p-2 ring-1 ring-inset ring-gray-10 md:p-3" y={20}>
            {/* Controls */}
            <div className="flex flex-col gap-2 lg:flex-row lg:items-stretch">
              <ModeSwitch mode={mode} onChange={setMode} />

              <div className="flex flex-1 items-center gap-1 rounded-[1.25rem] bg-white p-1 ring-1 ring-inset ring-gray-20">
                <Select id="route-origin" label="Origin" value={origin} onChange={setOrigin} placeholder="Origin…">
                  {origins.map(o => <option key={o} value={o}>{o}</option>)}
                </Select>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-5 text-gray-50" aria-hidden>
                  <Arrow className="h-3.5 w-3.5" />
                </span>
                <Select id="route-destination" label="Destination" value={destination} onChange={v => setDestination(v)} disabled={!origin} placeholder="Destination…">
                  {destinations.map(d => <option key={d} value={d}>{d}</option>)}
                </Select>
              </div>
            </div>

            {/* Map */}
            <div className="relative mt-2 h-[22rem] overflow-hidden rounded-[1.5rem] md:mt-3 md:h-[34rem]">
              <MapboxRouteMap lane={lane} mode={mode} />
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-x-5 gap-y-2.5 px-3 pb-2 pt-4 md:px-4">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-signal ring-2 ring-white" />
                <span className="text-[0.8125rem] text-gray-60">Origin / destination</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-warning ring-2 ring-white" />
                <span className="text-[0.8125rem] text-gray-60">Opportunistic check-in</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-5 border-t-2 border-dashed border-gray-40" />
                <span className="text-[0.8125rem] text-gray-60">Silent — {vehicle} tracked, no ECHO check-in</span>
              </div>
            </div>
          </Reveal>

          {/* Results */}
          <AnimatePresence mode="wait" initial={false}>
            {lane ? (
              <motion.div
                key={lane.id}
                initial={reduced ? false : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: -12, transition: { duration: 0.25 } }}
                transition={swap}
                className="mt-6 grid gap-6 lg:mt-8 lg:grid-cols-12 lg:gap-8"
              >
                <div className="flex flex-col gap-6 lg:col-span-7">
                  {/* Route summary + timeline */}
                  <div className="card border border-gray-20 bg-white md:p-8">
                    <div className="flex flex-col gap-4 border-b border-gray-10 pb-6 sm:flex-row sm:items-end sm:justify-between">
                      <h2 className="type-h2 min-w-0">{lane.label}</h2>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="tag bg-gray-5 text-gray-60">{freight}</span>
                        <span className="tag bg-ink font-medium text-white tabular-nums">{lane.totalDuration}</span>
                      </div>
                    </div>

                    {/* Progress bar */}
                    <div className="mb-7 mt-6 flex h-2.5 w-full gap-[3px]">
                      {lane.segments.map((seg, i) => (
                        <motion.div
                          key={i}
                          className={`h-full rounded-full ${STATUS[seg.connectivity].bar}`}
                          style={{ flex: seg.durationHours / totalHours, originX: 0, minWidth: 6 }}
                          initial={reduced ? false : { scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={reduced ? { duration: 0 } : { duration: 0.6, delay: 0.15 + i * 0.06, ease: EASE }}
                        />
                      ))}
                    </div>

                    {/* Segment list */}
                    <ol className="relative">
                      {lane.segments.map((seg, i) => (
                        <motion.li
                          key={i}
                          initial={reduced ? false : { opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={reduced ? { duration: 0 } : { duration: 0.5, delay: 0.2 + i * 0.07, ease: EASE }}
                          className="relative flex gap-4 pb-6 last:pb-0"
                        >
                          {/* Rail */}
                          {i < lane.segments.length - 1 && (
                            <span className="absolute left-[0.4375rem] top-[1.375rem] h-[calc(100%-1.125rem)] w-px bg-gray-30" aria-hidden />
                          )}
                          <span
                            className={`relative mt-1 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full ${
                              seg.connectivity === "none" ? "border border-gray-30 bg-white" : "bg-white ring-1 ring-gray-20"
                            }`}
                            aria-hidden
                          >
                            {seg.connectivity !== "none" && <span className={`h-2 w-2 rounded-full ${STATUS[seg.connectivity].dot}`} />}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                              <p className="text-[0.9375rem] font-medium leading-snug text-ink">{seg.label}</p>
                              <StatusChip c={seg.connectivity} />
                            </div>
                            <p className="mt-1.5 text-[0.875rem] leading-relaxed text-gray-60">{seg.checkInSummary}</p>
                            {seg.connectivity === "none" && (
                              <p className="mt-1 text-[0.75rem] text-gray-50">{trackingNote}</p>
                            )}
                          </div>
                          <span className="mono shrink-0 pt-0.5 text-[0.75rem] text-gray-50">
                            {formatHours(seg.durationHours)}
                          </span>
                        </motion.li>
                      ))}
                    </ol>
                  </div>

                  {/* Summary */}
                  {summary && (
                    <div className="card bg-sage-10 md:p-8">
                      <h3 className="type-h3 max-w-[32rem]">{summary.headline}</h3>
                      <p className="text-body mt-4 max-w-[38rem] text-gray-70">{summary.body}</p>
                      {summary.weakNote && (
                        <div className="mt-6 flex gap-3 rounded-[1rem] bg-warning-light px-4 py-3.5">
                          <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-warning" aria-hidden />
                          <p className="text-[0.875rem] leading-relaxed text-warning-deep">{summary.weakNote}</p>
                        </div>
                      )}
                      <div className="mt-3 flex gap-3 rounded-[1rem] bg-white px-4 py-3.5">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-signal-soft text-signal-deep" aria-hidden>
                          <CheckIcon className="h-3 w-3" />
                        </span>
                        <p className="text-[0.875rem] leading-relaxed text-gray-70">
                          <span className="font-medium text-ink">Arrival scan available.</span> If ECHO flags a concern mid-journey — or whenever you want a manual confirmation — a receiver can scan the logger from up to 100 metres away using a simple app. No unpacking required.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Sample arrival report */}
                <div className="lg:col-span-5">
                  <div className="lg:sticky lg:top-[calc(var(--header-h)+1.5rem)]">
                    <p className="text-body mb-6 text-gray-60">
                      Based on the check-ins expected for this route, here's an example of what an ECHO arrival report looks like.
                    </p>
                    <LaneReportCard lane={lane} />
                  </div>
                </div>
              </motion.div>
            ) : (
              /* Empty state */
              <motion.div
                key="empty"
                initial={reduced ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, transition: { duration: 0.2 } }}
                transition={swap}
                className="mt-6 flex flex-col items-center rounded-[1.5rem] border border-dashed border-gray-30 px-6 py-14 text-center lg:mt-8"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-5" aria-hidden>
                  <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5 text-gray-60">
                    <circle cx="5" cy="18" r="2.2" stroke="currentColor" strokeWidth="1.5" />
                    <circle cx="19" cy="6" r="2.2" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M7 17.2c4-1 3-6.4 6-8.6 1.4-1 2.8-1.4 4-1.6" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 2.5" strokeLinecap="round" />
                  </svg>
                </span>
                <p className="text-l-body mt-5 max-w-[30rem] text-gray-60">
                  Select an origin and destination to see the connectivity picture for that route.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Why check-ins matter */}
      <section className="pb-20 md:pb-28">
        <div className="container-x">
          <Stagger className="grid gap-3 md:gap-4 lg:grid-cols-12">
            <StaggerItem className="lg:col-span-7">
              <div className="card relative flex h-full flex-col overflow-hidden bg-ink text-white md:p-10">
                <div className="dot-grid pointer-events-none absolute inset-0 opacity-60 mask-fade-b" aria-hidden />
                <p className="relative mt-auto max-w-[40rem] pt-10 text-[1.0625rem] leading-[1.65] text-white/75 md:text-[1.1875rem]">
                  Suply monitors the {vehicle} throughout the journey — tracking
                  position and logistics milestones from the {mode === "sea" ? "Bill of Lading" : mode === "road" ? "CMR waybill" : "air waybill"}.
                  When ECHO checks in, we layer the physical condition record — temperature and humidity — on
                  top of that logistics picture, giving you a complete, timestamped view of where your cargo is
                  and what it's been through. Check-ins are the moments we can assess the current situation
                  as the produce moves through the network. A gap in check-ins is a gap in{" "}
                  <em className="not-italic text-white">transmission</em>, not in <em className="not-italic text-white">data</em> — the full condition record syncs at the next contact.
                </p>
              </div>
            </StaggerItem>
            <StaggerItem className="lg:col-span-5">
              <div className="relative h-full min-h-[18rem] overflow-hidden rounded-[1.5rem] bg-gray-10">
                <AnimatePresence initial={false}>
                  <motion.img
                    key={mode}
                    src={mode === "sea" ? "/pexels-kelly-6572479.jpg" : mode === "air" ? "/aircargol.webp" : "/truckhero.webp"}
                    alt=""
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover"
                    initial={reduced ? false : { opacity: 0, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={reduced ? { duration: 0 } : { duration: 0.9, ease: EASE }}
                  />
                </AnimatePresence>
                <div className="absolute inset-0 bg-gradient-to-t from-ink/50 via-transparent to-transparent" aria-hidden />
                <span className="glass absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[0.8125rem] text-white">
                  {(() => {
                    const Icon = MODES.find((m) => m.id === mode)!.Icon;
                    return <Icon className="h-3.5 w-3.5 text-signal" strokeWidth={1.6} aria-hidden />;
                  })()}
                  {freight}
                </span>
              </div>
            </StaggerItem>
            <StaggerItem className="lg:col-span-6">
              <div className="card h-full bg-sage-10 md:p-10">
                <p className="text-l-body text-ink">
                  Every check-in mid-journey is a chance to catch a temperature excursion before the cargo arrives. That window to intervene, reroute, or pre-notify a buyer is what separates a managed incident from a silent write-off.
                </p>
              </div>
            </StaggerItem>
            <StaggerItem className="lg:col-span-6">
              <div className="card h-full bg-gray-5 md:p-10">
                <p className="text-l-body text-ink">
                  Real-time devices are expensive, classified as dangerous goods, and rarely connect inside a sealed container. You pay for live coverage and get a datalogger outcome. ECHO is built for this reality — it records everything and transmits the moment it finds a gateway.
                </p>
              </div>
            </StaggerItem>
          </Stagger>
        </div>
      </section>

      {/* CTA */}
      <section className="section bg-gray-5">
        <div className="container-x mx-auto max-w-[52rem] text-center">
          <SplitReveal as="h2" text="See how your route performs." className="type-h1" />
          <Reveal delay={0.1}>
            <p className="text-xl-body mx-auto mt-6 max-w-[34rem] text-gray-60">
              We'll walk you through connectivity on your specific lanes and show you what an ECHO report looks like for your cargo.
            </p>
          </Reveal>
          <Reveal delay={0.18}>
            <div className="mt-9 flex flex-col items-center gap-5">
              <ButtonLink href="https://cal.com/suply/30min" target="_blank" rel="noopener noreferrer">
                Book a call
              </ButtonLink>
              <a href="mailto:hello@suply.ai" className="link-draw text-[0.9375rem] text-gray-60 hover:text-ink">
                hello@suply.ai
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </Layout>
  );
}
