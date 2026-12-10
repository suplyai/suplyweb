import React, { useEffect, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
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

// ─── Colour constants ─────────────────────────────────────────────────────────

const LINE_COLOR: Record<Connectivity, string> = {
  high:   "#22c55e",
  medium: "#34d399",
  low:    "#f59e0b",
  none:   "#94a3b8",
};

const BADGE_STYLE: Record<Connectivity, string> = {
  high:   "bg-green-400 text-black",
  medium: "bg-emerald-500 text-black",
  low:    "bg-amber-400 text-black",
  none:   "bg-slate-800 text-slate-400",
};

const BADGE_LABEL: Record<Connectivity, string> = {
  high:   "Well connected",
  medium: "Connected",
  low:    "Opportunistic",
  none:   "No transmission",
};

// ─── Mapbox route map ─────────────────────────────────────────────────────────

const ROUTE_SOURCE_PREFIX = "suply-route-";
const OPP_SOURCE = "suply-opp";

function MapboxRouteMap({ lane, mode }: { lane: Lane | undefined; mode: Mode }) {
  if (typeof window === "undefined") return null;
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
            "circle-color": "#f59e0b",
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
        "width:13px;height:13px;border-radius:50%;background:#22c55e;border:2.5px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,0.25)";
      markersRef.current.push(
        new mapboxgl.Marker({ element: originEl, anchor: "center" })
          .setLngLat([originPt[1], originPt[0]])
          .addTo(map),
      );

      // ── Destination marker — ring + inner dot ─────────────────────────────
      const lastSeg  = lane.segments[lane.segments.length - 1];
      const destPt   = lastSeg.waypoints[lastSeg.waypoints.length - 1];
      const destColor = lane.destStrength === "weak" ? "#f59e0b" : "#22c55e";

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

  if (mapUnavailable) {
    return (
      <div className="h-full w-full flex items-center justify-center bg-[#f0efeb]">
        <p className="font-sans text-[13px] text-suply-black/40 text-center px-6">
          {mapUnavailable === "webgl"
            ? "Map requires WebGL — open this page in a modern browser to see the route."
            : "The route map is unavailable right now."}
        </p>
      </div>
    );
  }

  return <div ref={containerRef} className="h-full w-full" />;
}

// ─── Select wrapper ───────────────────────────────────────────────────────────

function Select({ value, onChange, disabled, placeholder, children }: {
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
  placeholder: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative w-full sm:w-auto">
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        disabled={disabled}
        className="appearance-none w-full sm:min-w-[148px] bg-suply-white border border-suply-black/12 rounded-[10px] px-4 pr-9 py-2.5 font-sans text-[14px] text-suply-black cursor-pointer focus:outline-none focus:border-suply-black/30 disabled:opacity-35 disabled:cursor-not-allowed"
      >
        <option value="">{placeholder}</option>
        {children}
      </select>
      <svg className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-suply-black/40" width="12" height="12" viewBox="0 0 12 12">
        <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      </svg>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function HubblePage() {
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

  return (
    <div className="min-h-screen bg-suply-off-white">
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

      {/* Nav */}
      <div className="w-full px-4 pt-[28px] pb-0 flex justify-center">
        <nav className="w-full max-w-[1320px] rounded-[14px] bg-suply-white border border-suply-black/[0.08] px-6 py-3 flex items-center justify-between shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <a href="/" className="flex items-center">
            <img src="/logo_white (1).png" alt="Suply" className="h-[28px] w-auto" style={{ filter: "invert(1)" }} />
          </a>
          <a
            href="/"
            className="md:hidden flex items-center gap-1.5 font-sans text-[13px] font-medium text-suply-black/45 hover:text-suply-black transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M10 13L5 8L10 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Back
          </a>
        </nav>
      </div>

      <div className="w-[96%] max-w-[1320px] mx-auto px-4 sm:px-0 py-10 md:py-20">

        {/* Header — two-column on desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-20 mb-10 lg:mb-14">

          {/* Left: eyebrow + headline */}
          <div className="flex flex-col justify-between">
            <div>
              <p className="font-display font-medium text-[11px] tracking-[0.14em] uppercase text-suply-black/35 mb-4">
                SUPLY NETWORK
              </p>
              <h1 className="font-display font-extrabold text-[38px] md:text-[60px] lg:text-[80px] uppercase text-suply-black leading-[0.92]">
                ROUTE<br />CONNECTIVITY<br />SIMULATOR
              </h1>
            </div>
            {/* Caption + controls anchor copy — hidden on mobile, shown on desktop */}
            <div className="hidden lg:block mt-8">
              <p className="font-sans text-[14px] text-suply-black/38 mb-1">
                Pick a route below to see where ECHO will check in — and where the network can't reach.
              </p>
              <p className="font-sans text-[13px] text-suply-black/28">
                ECHO works on any route, worldwide. These are a handful of examples to show connectivity in detail.
              </p>
            </div>
          </div>

          {/* Right: lead + stats + body columns */}
          <div className="flex flex-col justify-end gap-7">
            <p className="font-sans text-[17px] text-suply-black/70 leading-[1.65]">
              ECHO connects to the Suply Network — every smartphone and Wi-Fi access point is a potential check-in.
            </p>

            {/* Stat strip */}
            <div className="flex flex-wrap gap-3">
              {[
                { stat: "100M+",     label: "Gateways worldwide" },
                { stat: "2-layer",   label: "Wi-Fi + Bluetooth" },
                { stat: "Always on", label: "Records when offline, syncs on contact" },
              ].map(({ stat, label }) => (
                <div key={stat} className="flex items-center gap-3 bg-suply-white border border-suply-black/[0.08] rounded-[12px] px-4 py-3">
                  <span className="font-display font-extrabold text-[18px] uppercase text-suply-black leading-none">{stat}</span>
                  <span className="font-sans text-[12px] text-suply-black/45 leading-tight max-w-[90px]">{label}</span>
                </div>
              ))}
            </div>

            {/* Two-col body */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-5">
              <div>
                <p className="font-display font-bold text-[11px] tracking-[0.12em] uppercase text-suply-black/35 mb-2">Early warning</p>
                <p className="font-sans text-[14px] text-suply-black/55 leading-[1.65]">
                  Every check-in mid-journey is a chance to catch a temperature excursion before the cargo arrives. That window to intervene, reroute, or pre-notify a buyer is what separates a managed incident from a silent write-off.
                </p>
              </div>
              <div>
                <p className="font-display font-bold text-[11px] tracking-[0.12em] uppercase text-suply-black/35 mb-2">Why not real-time?</p>
                <p className="font-sans text-[14px] text-suply-black/55 leading-[1.65]">
                  Real-time devices are expensive, classified as dangerous goods, and rarely connect inside a sealed container. You pay for live coverage and get a datalogger outcome. ECHO is built for this reality — it records everything and transmits the moment it finds a gateway.
                </p>
              </div>
            </div>
          </div>

        </div>

        {/* Closing caption — mobile only (desktop version is in left column above) */}
        <p className="lg:hidden font-sans text-[14px] text-suply-black/38 mb-1">
          Pick a route below to see where ECHO will check in — and where the network can't reach.
        </p>
        <p className="lg:hidden font-sans text-[13px] text-suply-black/28 mb-5">
          ECHO works on any route, worldwide. These are a handful of examples to show connectivity in detail.
        </p>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 mb-3">

          {/* Mode toggle */}
          <div className="flex rounded-[10px] border border-suply-black/12 overflow-hidden bg-suply-white w-full sm:w-auto">
            {(["sea", "air", "road"] as Mode[]).map(m => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`flex-1 sm:flex-none px-5 py-2.5 font-sans font-medium text-[14px] transition-colors cursor-pointer ${
                  mode === m ? "bg-suply-black text-suply-white" : "text-suply-black/50 hover:text-suply-black"
                }`}
              >
                {m === "sea" ? "Sea" : m === "air" ? "Air" : "Road"}
              </button>
            ))}
          </div>

          {/* Selects */}
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center gap-3 flex-1">
            <Select value={origin} onChange={setOrigin} placeholder="Origin…">
              {origins.map(o => <option key={o} value={o}>{o}</option>)}
            </Select>
            <Select value={destination} onChange={v => setDestination(v)} disabled={!origin} placeholder="Destination…">
              {destinations.map(d => <option key={d} value={d}>{d}</option>)}
            </Select>
          </div>

        </div>

        {/* Route summary strip */}
        {lane ? (
          <div className="flex items-center justify-between gap-4 bg-suply-white border border-suply-black/[0.08] rounded-[14px] px-5 py-4 mb-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="font-display font-extrabold text-[20px] md:text-[26px] uppercase text-suply-black leading-none tracking-tight truncate">
                {lane.label}
              </span>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="font-sans text-[12px] font-medium text-suply-black/45 uppercase tracking-wide">
                {mode === "sea" ? "Sea freight" : mode === "air" ? "Air freight" : "Road freight"}
              </span>
              <span className="text-suply-black/20">·</span>
              <span className="font-display font-extrabold text-[18px] md:text-[22px] uppercase text-suply-black leading-none">
                {lane.totalDuration}
              </span>
            </div>
          </div>
        ) : null}

        {/* Map */}
        <div className="rounded-[16px] overflow-hidden border border-suply-black/10 mb-4 h-[300px] md:h-[460px]">
          <MapboxRouteMap lane={lane} mode={mode} />
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-x-5 gap-y-2 mb-8 px-1">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-400" />
            <span className="font-sans text-[12px] text-suply-black/50">Origin / destination</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-amber-400" />
            <span className="font-sans text-[12px] text-suply-black/50">Opportunistic check-in</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-5 border-t-2 border-dashed border-slate-400" />
            <span className="font-sans text-[12px] text-suply-black/50">Silent — {mode === "sea" ? "vessel" : mode === "road" ? "vehicle" : "aircraft"} tracked, no ECHO check-in</span>
          </div>
        </div>

        {/* Reframe */}
        <div className="bg-suply-black rounded-[14px] px-6 md:px-8 py-6 mb-8">
          <p className="font-display font-extrabold text-[13px] tracking-[0.1em] uppercase text-suply-mint mb-3">
            MORE THAN A CHECK-IN
          </p>
          <p className="font-sans text-[15px] text-suply-white/70 leading-[1.75] max-w-[720px]">
            Suply monitors the {mode === "sea" ? "vessel" : mode === "road" ? "vehicle" : "aircraft"} throughout the journey — tracking
            position and logistics milestones from the {mode === "sea" ? "Bill of Lading" : mode === "road" ? "CMR waybill" : "air waybill"}.
            When ECHO checks in, we layer the physical condition record — temperature and humidity — on
            top of that logistics picture, giving you a complete, timestamped view of where your cargo is
            and what it's been through. Check-ins are the moments we can assess the current situation
            as the produce moves through the network. A gap in check-ins is a gap in{" "}
            <em>transmission</em>, not in <em>data</em> — the full condition record syncs at the next contact.
          </p>
        </div>

        {/* Timeline + summary */}
        {lane && (
          <>
            <div className="mb-8">
              <p className="font-display font-medium text-[11px] tracking-[0.14em] uppercase text-suply-black/35 mb-4">
                JOURNEY TIMELINE — {lane.label.toUpperCase()}
              </p>

              {/* Progress bar */}
              <div className="flex w-full rounded-[8px] overflow-hidden mb-5" style={{ height: 10 }}>
                {lane.segments.map((seg, i) => (
                  <div
                    key={i}
                    style={{
                      flex: seg.durationHours / totalHours,
                      backgroundColor: LINE_COLOR[seg.connectivity],
                      opacity: seg.connectivity === "none" ? 0.2 : 0.85,
                    }}
                  />
                ))}
              </div>

              {/* Segment cards */}
              <div className="grid gap-2.5">
                {lane.segments.map((seg, i) => (
                  <div
                    key={i}
                    className={`flex items-start gap-3 rounded-[10px] px-4 py-3.5 border ${
                      seg.connectivity === "none"
                        ? "bg-suply-black/4 border-suply-black/8"
                        : "bg-suply-white border-suply-black/8"
                    }`}
                  >
                    <div
                      className="w-2 h-2 rounded-full flex-shrink-0 mt-1.5"
                      style={{ backgroundColor: seg.connectivity === "none" ? "#94a3b8" : LINE_COLOR[seg.connectivity] }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <p className="font-sans font-semibold text-[13px] md:text-[14px] text-suply-black leading-tight">{seg.label}</p>
                        <span className={`font-sans text-[10px] font-medium px-2 py-0.5 rounded-full flex-shrink-0 ${BADGE_STYLE[seg.connectivity]}`}>
                          {BADGE_LABEL[seg.connectivity]}
                        </span>
                      </div>
                      <p className="font-sans text-[13px] text-suply-black/55 leading-[1.55]">{seg.checkInSummary}</p>
                      {seg.connectivity === "none" && (
                        <p className="font-sans text-[11px] text-suply-black/35 mt-1">{trackingNote}</p>
                      )}
                    </div>
                    <span className="font-sans text-[12px] text-suply-black/30 flex-shrink-0 pt-0.5 ml-2">
                      {seg.durationHours >= 24
                        ? `${Math.round(seg.durationHours / 24)}d`
                        : `${seg.durationHours}h`}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Summary */}
            {summary && (
              <div className="border-t border-suply-black/10 pt-8 pb-10">
                <p className="font-display font-extrabold text-[11px] tracking-[0.14em] uppercase text-suply-black/35 mb-3">
                  HONEST SUMMARY
                </p>
                <p className="font-display font-extrabold text-[22px] md:text-[28px] uppercase text-suply-black leading-[1.05] mb-4">
                  {summary.headline.toUpperCase()}
                </p>
                <p className="font-sans text-[15px] text-suply-black/60 leading-[1.7] max-w-[640px]">
                  {summary.body}
                </p>
                {summary.weakNote && (
                  <div className="mt-4 flex gap-3 bg-amber-50 border border-amber-200 rounded-[10px] px-4 py-3.5 max-w-[640px]">
                    <span className="text-amber-500 flex-shrink-0">⚠</span>
                    <p className="font-sans text-[13px] text-amber-800 leading-[1.6]">{summary.weakNote}</p>
                  </div>
                )}
                <div className="mt-4 flex gap-3 bg-emerald-50 border border-emerald-200 rounded-[10px] px-4 py-3.5 max-w-[640px]">
                  <span className="text-emerald-500 flex-shrink-0 mt-px">
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="6.5" stroke="currentColor"/><path d="M4.5 7.5L6.5 9.5L9.5 5.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </span>
                  <p className="font-sans text-[13px] text-emerald-800 leading-[1.6]">
                    <span className="font-semibold">Arrival scan available.</span> If ECHO flags a concern mid-journey — or whenever you want a manual confirmation — a receiver can scan the logger from up to 100 metres away using a simple app. No unpacking required.
                  </p>
                </div>
              </div>
            )}

            {/* Sample arrival report */}
            <div className="border-t border-suply-black/10 pt-10 pb-12">
              <p className="font-display font-medium text-[11px] tracking-[0.14em] uppercase text-suply-black/35 mb-2">
                WHAT THE DATA LOOKS LIKE
              </p>
              <p className="font-sans text-[15px] text-suply-black/55 leading-[1.65] mb-8">
                Based on the check-ins expected for this route, here's an example of what an ECHO arrival report looks like.
              </p>
              <LaneReportCard lane={lane} />
            </div>
          </>
        )}

        {/* Empty state */}
        {!lane && (
          <div className="border border-dashed border-suply-black/15 rounded-[14px] px-6 py-12 text-center">
            <p className="font-sans text-[15px] text-suply-black/35">
              Select an origin and destination to see the connectivity picture for that route.
            </p>
          </div>
        )}

      </div>

      {/* CTA */}
      <div className="w-full bg-suply-black mt-16 py-20 px-8 md:px-12 lg:px-20">
        <div className="max-w-[720px] mx-auto text-center">
          <p className="font-display font-extrabold text-[11px] tracking-[0.14em] uppercase text-suply-white/35 mb-5">
            SUPLY ECHO
          </p>
          <h2 className="font-display font-extrabold text-[36px] md:text-[48px] uppercase text-suply-white leading-[1.0] mb-6">
            SEE HOW YOUR ROUTE PERFORMS.
          </h2>
          <p className="font-sans text-[16px] text-suply-white/65 max-w-[480px] mx-auto mb-10 leading-[1.7]">
            We'll walk you through connectivity on your specific lanes and show you what an ECHO report looks like for your cargo.
          </p>
          <a
            href="https://cal.com/suply/30min"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block bg-suply-white text-suply-black font-sans font-semibold text-[15px] px-8 py-4 rounded-[10px] hover:bg-suply-white/90 transition-colors duration-200 mb-5"
          >
            Book a call
          </a>
          <div>
            <a
              href="mailto:hello@suply.ai"
              className="font-sans text-[13px] text-suply-white/40 hover:text-suply-white/70 transition-colors duration-200"
            >
              hello@suply.ai
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
