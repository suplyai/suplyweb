import { cn } from "@/lib/utils";
import aviancaIcon from "@/assets/compat/avianca.png";
import unitedIcon from "@/assets/compat/united-airlines.png";
import hapagIcon from "@/assets/compat/hapag-lloyd.png";
import cmaIcon from "@/assets/compat/cma-cgm.png";
import latamIcon from "@/assets/compat/latam-airlines.png";
import lufthansaIcon from "@/assets/compat/lufthansa-cargo.png";

/**
 * The carrier sites a shipper ends up on for one shipment's details, drawn as
 * small browser windows: shipping lines and airlines with their own icons and
 * addresses, a vessel or flight tracker, and the chores they mean (a search
 * still running, a session that has expired). Used for the old way, in the
 * How it works hero and at the start of the homepage journey.
 */

type Lang = "en" | "es";
type Mode = "ocean" | "air";

/** What the window shows: milestones, a table of ports, a search still running, a lapsed session, or a live map. */
export type PortalKind = "milestones" | "rows" | "searching" | "expired" | "map";

export interface Portal {
  id: string;
  name: string;
  icon: string;
  /** The address bar, as the site would show it. */
  url: string;
  kind: PortalKind;
  /** Sea or air: what its milestones, table and map are about. */
  mode: Mode;
  tab: Record<Lang, string>;
  /** The reference typed into its search box. */
  ref?: string;
}

const MAERSK: Portal = {
  id: "maersk",
  name: "Maersk",
  icon: "/maersk-favicon.png",
  url: "maersk.com/tracking/MSKU4829310",
  kind: "milestones",
  mode: "ocean",
  tab: { en: "Tracking", es: "Rastreo" },
  ref: "MSKU 482931-0",
};
const MSC: Portal = {
  id: "msc",
  name: "MSC",
  icon: "/msc-com-brandmark.svg",
  url: "msc.com/track-a-shipment",
  kind: "rows",
  mode: "ocean",
  tab: { en: "Track a shipment", es: "Rastrear un envío" },
  ref: "MEDU 731442-8",
};
const HAPAG: Portal = {
  id: "hapag",
  name: "Hapag-Lloyd",
  icon: hapagIcon,
  url: "hapag-lloyd.com/en/online-business/track",
  kind: "searching",
  mode: "ocean",
  tab: { en: "Track & Trace", es: "Rastreo" },
  ref: "HLXU 873120-4",
};
const CMA: Portal = {
  id: "cma",
  name: "CMA CGM",
  icon: cmaIcon,
  url: "cma-cgm.com/ebusiness/tracking",
  kind: "expired",
  mode: "ocean",
  tab: { en: "My shipments", es: "Mis envíos" },
};
const MARINETRAFFIC: Portal = {
  id: "marinetraffic",
  name: "MarineTraffic",
  icon: "/marinetraffic-favicon.png",
  url: "marinetraffic.com/en/ais/home",
  kind: "map",
  mode: "ocean",
  tab: { en: "Live map", es: "Mapa en vivo" },
};
const AVIANCA: Portal = {
  id: "avianca",
  name: "Avianca Cargo",
  icon: aviancaIcon,
  url: "aviancacargo.com/tracking",
  kind: "searching",
  mode: "air",
  tab: { en: "Track your AWB", es: "Rastree su guía" },
  ref: "AWB 134-2051 8842",
};
const LATAM: Portal = {
  id: "latam",
  name: "LATAM Cargo",
  icon: latamIcon,
  url: "latamcargo.com/en/trackshipment",
  kind: "rows",
  mode: "air",
  tab: { en: "Track shipment", es: "Rastrear envío" },
  ref: "045-3381 2207",
};
const LUFTHANSA: Portal = {
  id: "lufthansa",
  name: "Lufthansa Cargo",
  icon: lufthansaIcon,
  url: "lufthansa-cargo.com/track-trace",
  kind: "milestones",
  mode: "air",
  tab: { en: "Track & Trace", es: "Rastreo" },
  ref: "020-6619 4410",
};
const UNITED: Portal = {
  id: "united",
  name: "United Cargo",
  icon: unitedIcon,
  url: "unitedcargo.com/shipment-status",
  kind: "expired",
  mode: "air",
  tab: { en: "Shipment status", es: "Estado del envío" },
};
const FLIGHTRADAR: Portal = {
  id: "flightradar",
  name: "Flightradar24",
  icon: "/flightradar24-favicon.png",
  url: "flightradar24.com/data/flights",
  kind: "map",
  mode: "air",
  tab: { en: "Live flight", es: "Vuelo en vivo" },
};

/**
 * The sites, in the order they pile up. A sea shipment goes to the lines and
 * a vessel tracker; an air shipment to the airlines and a flight tracker. The
 * How it works hero mixes both, as a team shipping both ways would.
 */
export const PORTAL_SETS: Record<Mode | "mixed", Portal[]> = {
  ocean: [MAERSK, MSC, HAPAG, CMA, MARINETRAFFIC],
  air: [LUFTHANSA, LATAM, AVIANCA, UNITED, FLIGHTRADAR],
  mixed: [MAERSK, MSC, AVIANCA, UNITED, MARINETRAFFIC],
};

/** Where the shipment went, as the sites name it: the transshipment or transit stop, if there was one. */
export interface PortalPlaces {
  from: string;
  via: string | null;
  to: string;
}

/** Everything the windows say, for one shipment. */
export function portalText(lang: Lang, { from, via, to }: PortalPlaces) {
  const es = lang === "es";
  return {
    track: es ? "Rastrear" : "Track",
    searching: es ? "Buscando…" : "Searching…",
    expired: es ? "Su sesión ha expirado." : "Your session has expired.",
    again: es ? "Inicie sesión de nuevo para ver este envío." : "Sign in again to see this shipment.",
    signIn: es ? "Iniciar sesión" : "Sign in",
    /** Milestones, and not a word about the cargo's temperature. */
    events: {
      ocean: [
        [es ? `Ingreso, ${from}` : `Gate in, ${from}`, es ? "28 oct" : "28 Oct"],
        [es ? `Cargado, ${from}` : `Loaded, ${from}`, es ? "30 oct" : "30 Oct"],
        via
          ? [es ? `Descargado, ${via}` : `Discharged, ${via}`, es ? "2 nov" : "2 Nov"]
          : [es ? `Zarpó, ${from}` : `Departed, ${from}`, es ? "30 oct" : "30 Oct"],
        [es ? `Llegada, ${to}` : `Arrival, ${to}`, es ? "Pendiente" : "Pending"],
      ],
      air: via
        ? [
            [es ? `Recibido, ${from}` : `Received, ${from}`, es ? "1 nov" : "1 Nov"],
            [es ? `Despegó, ${from}` : `Departed, ${from}`, es ? "1 nov" : "1 Nov"],
            [es ? `Llegó, ${via}` : `Arrived, ${via}`, es ? "2 nov" : "2 Nov"],
            [es ? `Llegada, ${to}` : `Arrival, ${to}`, es ? "Pendiente" : "Pending"],
          ]
        : [
            [es ? `Recibido, ${from}` : `Received, ${from}`, es ? "1 nov" : "1 Nov"],
            [es ? `Despegó, ${from}` : `Departed, ${from}`, es ? "1 nov" : "1 Nov"],
            [es ? `Llegó, ${to}` : `Arrived, ${to}`, es ? "2 nov" : "2 Nov"],
            [es ? "Entregado" : "Delivered", es ? "Pendiente" : "Pending"],
          ],
    } as Record<Mode, [string, string][]>,
    /** Ports and the latest move, and again nothing about what happened to the cargo. */
    rows: {
      ocean: [
        [es ? "Puerto de carga" : "Port of loading", from],
        [es ? "Trasbordo" : "Transshipment", via ?? (es ? "Directo" : "Direct")],
        [es ? "Puerto de descarga" : "Port of discharge", to],
        [es ? "Último movimiento" : "Latest move", via ? (es ? "Descargado, 2 nov" : "Discharged, 2 Nov") : es ? "Zarpó, 30 oct" : "Departed, 30 Oct"],
      ],
      air: [
        [es ? "Origen" : "Origin", from],
        [es ? "Tránsito" : "Transit", via ?? (es ? "Directo" : "Direct")],
        [es ? "Destino" : "Destination", to],
        [es ? "Estado" : "Status", es ? "En tránsito" : "In transit"],
      ],
    } as Record<Mode, [string, string][]>,
    /** The vessel or the flight, where the tracker last saw it. */
    craft: {
      ocean: {
        name: "ANDEAN REEFER",
        status: via ? (es ? `Refrigerado · Atracado en ${via}` : `Reefer · Moored at ${via}`) : es ? `Refrigerado · Rumbo a ${to}` : `Reefer · Under way to ${to}`,
        since: es ? "Desde el 2 nov, 01:40" : "Since 2 Nov, 01:40",
      },
      air: {
        name: "LA 1453",
        status: `Boeing 777F · ${from} → ${via ?? to}`,
        since: es ? "Aterrizó el 2 nov, 02:10" : "Landed 2 Nov, 02:10",
      },
    } as Record<Mode, { name: string; status: string; since: string }>,
  };
}

export type PortalText = ReturnType<typeof portalText>;

/** One carrier site as a browser window: a tab with the site's icon, its address, and the page. */
export function PortalWindow({ portal, text, lang, className }: { portal: Portal; text: PortalText; lang: Lang; className?: string }) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl bg-white font-sans text-ink shadow-[0_28px_60px_-24px_rgba(7,7,7,0.8)] ring-1 ring-gray-30",
        className,
      )}
    >
      <div className="bg-gray-10 px-2.5 pt-2 sm:px-3">
        <div className="flex items-end gap-2">
          <span className="mb-2 flex gap-1" aria-hidden="true">
            <span className="h-2 w-2 rounded-full bg-gray-30" />
            <span className="h-2 w-2 rounded-full bg-gray-30" />
            <span className="h-2 w-2 rounded-full bg-gray-30" />
          </span>
          <span className="flex min-w-0 items-center gap-1.5 rounded-t-lg bg-white px-2.5 py-1.5">
            <img src={portal.icon} alt="" width={14} height={14} className="h-3.5 w-3.5 shrink-0 rounded-[3px] object-contain" />
            <span className="truncate text-[0.6875rem] font-medium sm:text-[0.75rem]">
              {portal.name} · {portal.tab[lang]}
            </span>
          </span>
        </div>
      </div>
      <div className="flex items-center gap-2 border-b border-gray-20 px-2.5 py-1.5 sm:px-3">
        <span className="truncate rounded-md bg-gray-5 px-2 py-1 font-mono text-[0.625rem] text-gray-50 sm:text-[0.6875rem]">{portal.url}</span>
      </div>
      <div className="p-2.5 text-[0.6875rem] sm:p-3 sm:text-[0.75rem]">
        <PortalBody portal={portal} text={text} />
      </div>
    </div>
  );
}

/** A search box with the reference already typed in. */
function Search({ value, button, caret }: { value: string; button: string; caret?: boolean }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="flex h-7 min-w-0 flex-1 items-center rounded-md px-2 font-mono text-[0.625rem] ring-1 ring-gray-30 sm:text-[0.6875rem]">
        <span className="truncate">{value}</span>
        {caret && <span className="ml-0.5 h-3.5 w-px animate-pulse bg-ink motion-reduce:animate-none" />}
      </span>
      <span className="flex h-7 shrink-0 items-center rounded-md bg-gray-70 px-2.5 text-[0.625rem] font-medium text-white sm:text-[0.6875rem]">{button}</span>
    </div>
  );
}

function PortalBody({ portal, text: t }: { portal: Portal; text: PortalText }) {
  if (portal.kind === "milestones") {
    return (
      <>
        <Search value={portal.ref ?? ""} button={t.track} />
        <ol className="mt-2.5 space-y-1.5">
          {t.events[portal.mode].map(([what, when], i) => (
            <li key={what} className="flex items-center gap-2">
              <span className={cn("h-2 w-2 shrink-0 rounded-full", i < 3 ? "bg-gray-60" : "ring-1 ring-gray-40")} />
              <span className="min-w-0 flex-1 truncate">{what}</span>
              <span className="shrink-0 tabular-nums text-gray-50">{when}</span>
            </li>
          ))}
        </ol>
      </>
    );
  }
  if (portal.kind === "rows") {
    return (
      <>
        <Search value={portal.ref ?? ""} button={t.track} />
        <dl className="mt-2.5 divide-y divide-gray-20 rounded-md ring-1 ring-gray-20">
          {t.rows[portal.mode].map(([label, value]) => (
            <div key={label} className="flex items-center justify-between gap-2 px-2 py-1">
              <dt className="truncate text-gray-50">{label}</dt>
              <dd className="shrink-0 font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      </>
    );
  }
  if (portal.kind === "searching") {
    // Still searching.
    return (
      <>
        <Search value={portal.ref ?? ""} button={t.track} caret />
        <div className="mt-3 flex items-center gap-2 text-gray-50">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-gray-20 border-t-gray-60 motion-reduce:animate-none" />
          {t.searching}
        </div>
      </>
    );
  }
  if (portal.kind === "expired") {
    // Signed out, again.
    return (
      <div>
        <p className="font-medium">{t.expired}</p>
        <p className="mt-0.5 text-gray-50">{t.again}</p>
        <div className="mt-2.5 flex items-center gap-1.5">
          <span className="h-7 flex-1 rounded-md ring-1 ring-gray-30" />
          <span className="h-7 flex-1 rounded-md ring-1 ring-gray-30" />
          <span className="flex h-7 shrink-0 items-center rounded-md bg-gray-70 px-2.5 font-medium text-white">{t.signIn}</span>
        </div>
      </div>
    );
  }
  return <LiveMap mode={portal.mode} craft={t.craft[portal.mode]} />;
}

/** A ship pointing up, and a plane. */
const SHIP = "M0 -6 L4 5 L0 3 L-4 5 Z";
const PLANE = "M0 -7 L1.1 -2.2 L7 1.2 L7 2.6 L1.1 1.1 L0.8 4.6 L2.6 6.2 L2.6 7.4 L0 6.7 L-2.6 7.4 L-2.6 6.2 L-0.8 4.6 L-1.1 1.1 L-7 2.6 L-7 1.2 L-1.1 -2.2 Z";

/** A tracker's map: the coast, other traffic about, and the ship or plane itself with its details. */
function LiveMap({ mode, craft }: { mode: Mode; craft: { name: string; status: string; since: string } }) {
  const air = mode === "air";
  const shape = air ? PLANE : SHIP;
  return (
    <div className={cn("relative -m-2.5 h-36 overflow-hidden sm:-m-3 sm:h-40", air ? "bg-[#1f2a33]" : "bg-[#dfe7ec]")}>
      <svg viewBox="0 0 400 160" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
        {/* A coast, the sea above it and below. */}
        <path
          d="M0 58 C 40 50 70 70 110 66 C 150 62 170 44 205 50 C 240 56 265 40 300 36 C 335 32 370 44 400 38 L400 92 C 368 98 336 86 300 92 C 262 98 240 112 205 106 C 172 100 150 118 110 116 C 70 114 42 100 0 108 Z"
          fill={air ? "#2f3d47" : "#cfd5cf"}
        />
        {!air && <path d="M196 50 C 200 70 204 88 208 106" stroke="#b9c7d0" strokeWidth="3" fill="none" />}
        {air && <path d="M40 140 C 120 120 170 120 222 122" stroke="#f2c14e" strokeWidth="1.5" strokeDasharray="4 4" fill="none" opacity="0.8" />}
        {/* Other traffic about. */}
        {[
          [52, 26, 30, "#8fbf98"],
          [120, 34, -20, "#d39b9b"],
          [300, 18, 110, "#8fbf98"],
          [350, 70, 200, "#8fb3d6"],
          [80, 138, 70, "#8fbf98"],
          [300, 132, 150, "#d39b9b"],
          [360, 124, -40, "#8fbf98"],
          [170, 140, 10, "#8fb3d6"],
        ].map(([x, y, r, fill], i) => (
          <path
            key={i}
            d={shape}
            fill={air ? "#f2c14e" : (fill as string)}
            opacity={air ? 0.55 : 1}
            stroke={air ? "none" : "#ffffff"}
            strokeWidth="0.8"
            transform={`translate(${x} ${y}) rotate(${r})${air ? " scale(0.8)" : ""}`}
          />
        ))}
        {/* The one being tracked. */}
        <circle cx="222" cy="122" r="11" fill={air ? "#f2c14e" : "#4f9c63"} opacity="0.18" className="animate-pulse motion-reduce:animate-none" />
        <path
          d={air ? PLANE : "M0 -8 L5.5 7 L0 4 L-5.5 7 Z"}
          fill={air ? "#f2c14e" : "#4f9c63"}
          stroke={air ? "#1f2a33" : "#ffffff"}
          strokeWidth="1.2"
          transform={`translate(222 122) rotate(${air ? 80 : 160})${air ? " scale(1.25)" : ""}`}
        />
      </svg>
      <div className="absolute left-2.5 top-2.5 max-w-[70%] rounded-lg bg-white p-2 shadow-[0_8px_24px_-12px_rgba(7,7,7,0.6)] sm:left-3 sm:top-3">
        <p className="truncate text-[0.6875rem] font-semibold tracking-[0.02em] sm:text-[0.75rem]">{craft.name}</p>
        <p className="mt-0.5 truncate text-[0.625rem] text-gray-60 sm:text-[0.6875rem]">{craft.status}</p>
        <p className="truncate text-[0.625rem] text-gray-50 sm:text-[0.6875rem]">{craft.since}</p>
      </div>
    </div>
  );
}
