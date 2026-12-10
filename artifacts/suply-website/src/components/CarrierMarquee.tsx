import { useLang } from "../i18n/LangContext";
import { cn } from "@/lib/utils";

import aircanada from "../assets/carriers/aircanada.png";
import airfrance from "../assets/carriers/airfrance.png";
import american from "../assets/carriers/american.png";
import ana from "../assets/carriers/ana.png";
import british from "../assets/carriers/british.png";
import cathay from "../assets/carriers/cathay.png";
import cmacgm from "../assets/carriers/cmacgm.png";
import cosco from "../assets/carriers/cosco.png";
import delta from "../assets/carriers/delta.png";
import dhl from "../assets/carriers/dhl.png";
import dsv from "../assets/carriers/dsv.png";
import emirates from "../assets/carriers/emirates.png";
import etihad from "../assets/carriers/etihad.png";
import expeditors from "../assets/carriers/expeditors.png";
import fedex from "../assets/carriers/fedex.png";
import finnair from "../assets/carriers/finnair.png";
import geodis from "../assets/carriers/geodis.png";
import hapag from "../assets/carriers/hapag.png";
import hmm from "../assets/carriers/hmm.png";
import iberia from "../assets/carriers/iberia.png";
import klm from "../assets/carriers/klm.png";
import korean from "../assets/carriers/korean.png";
import kuehnenagel from "../assets/carriers/kuehnenagel.png";
import latam from "../assets/carriers/latam.png";
import lufthansa from "../assets/carriers/lufthansa.png";
import maersk from "../assets/carriers/maersk.png";
import msc from "../assets/carriers/msc.png";
import one from "../assets/carriers/one.png";
import qantas from "../assets/carriers/qantas.png";
import saudia from "../assets/carriers/saudia.png";
import singapore from "../assets/carriers/singapore.png";
import swiss from "../assets/carriers/swiss.png";
import turkish from "../assets/carriers/turkish.png";
import united from "../assets/carriers/united.png";
import ups from "../assets/carriers/ups.png";
import zim from "../assets/carriers/zim.png";
import apl from "../assets/compat/apl.png";
import crowley from "../assets/compat/crowley-maritime.png";
import evergreen from "../assets/compat/evergreen-marine.png";
import grimaldi from "../assets/compat/grimaldi-group.png";
import kmtc from "../assets/compat/kmtc-line.png";
import matson from "../assets/compat/matson.png";
import samskip from "../assets/compat/samskip.png";
import sinokor from "../assets/compat/sinokor-merchant-marine.png";
import swire from "../assets/compat/swire-shipping.png";
import tslines from "../assets/compat/ts-lines.png";
import xpress from "../assets/compat/x-press-feeders.png";
import yangming from "../assets/compat/yang-ming-marine-transport.png";

type Carrier = { name: string; icon: string };

/* Ocean lines, with the multimodal forwarders spaced through them. */
const sea: Carrier[] = [
  { name: "Maersk", icon: maersk },
  { name: "MSC", icon: msc },
  { name: "Hapag-Lloyd", icon: hapag },
  { name: "CMA CGM", icon: cmacgm },
  { name: "DSV", icon: dsv },
  { name: "COSCO Shipping", icon: cosco },
  { name: "Ocean Network Express", icon: one },
  { name: "Evergreen", icon: evergreen },
  { name: "HMM", icon: hmm },
  { name: "Kuehne+Nagel", icon: kuehnenagel },
  { name: "ZIM", icon: zim },
  { name: "Yang Ming", icon: yangming },
  { name: "APL", icon: apl },
  { name: "Matson", icon: matson },
  { name: "Expeditors", icon: expeditors },
  { name: "Swire Shipping", icon: swire },
  { name: "Crowley", icon: crowley },
  { name: "KMTC Line", icon: kmtc },
  { name: "TS Lines", icon: tslines },
  { name: "Grimaldi", icon: grimaldi },
  { name: "GEODIS", icon: geodis },
  { name: "Samskip", icon: samskip },
  { name: "Sinokor", icon: sinokor },
  { name: "X-Press Feeders", icon: xpress },
];

const air: Carrier[] = [
  { name: "Emirates SkyCargo", icon: emirates },
  { name: "Cathay Cargo", icon: cathay },
  { name: "Lufthansa Cargo", icon: lufthansa },
  { name: "FedEx Express", icon: fedex },
  { name: "Turkish Cargo", icon: turkish },
  { name: "Singapore Airlines Cargo", icon: singapore },
  { name: "Korean Air Cargo", icon: korean },
  { name: "DHL Aviation", icon: dhl },
  { name: "Air France Cargo", icon: airfrance },
  { name: "British Airways Cargo", icon: british },
  { name: "KLM Cargo", icon: klm },
  { name: "UPS Air Cargo", icon: ups },
  { name: "LATAM Cargo", icon: latam },
  { name: "Etihad Cargo", icon: etihad },
  { name: "ANA Cargo", icon: ana },
  { name: "Qantas Freight", icon: qantas },
  { name: "United Airlines Cargo", icon: united },
  { name: "Delta Cargo", icon: delta },
  { name: "American Airlines Cargo", icon: american },
  { name: "Swiss WorldCargo", icon: swiss },
  { name: "Air Canada Cargo", icon: aircanada },
  { name: "Iberia Cargo", icon: iberia },
  { name: "Finnair Cargo", icon: finnair },
  { name: "Saudia Cargo", icon: saudia },
];

/* Spread the two lists evenly through each other, so ocean and air alternate
   along the whole strip rather than bunching up. */
function interleave<T>(a: T[], b: T[]): T[] {
  const out: T[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    const takeA = j >= b.length || (i < a.length && (i + 0.5) / a.length <= (j + 0.5) / b.length);
    out.push(takeA ? a[i++] : b[j++]);
  }
  return out;
}

const carriers = interleave(sea, air);

/* Wide, soft edge fades, as on the reference logo strip. */
const FADE = "linear-gradient(to right, transparent, #000 12%, #000 88%, transparent)";

function CarrierList({ dark, hidden = false }: { dark: boolean; hidden?: boolean }) {
  return (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {carriers.map((c) => (
        <li key={c.name} className="group/carrier flex shrink-0 items-center gap-3 px-5 py-2 md:px-8" title={c.name}>
          <img
            src={c.icon}
            alt=""
            loading="lazy"
            decoding="async"
            draggable={false}
            className={cn(
              "h-7 w-7 shrink-0 rounded-[0.3rem] object-contain transition-[filter,opacity] duration-500 ease-brand",
              dark
                ? "opacity-80 [filter:grayscale(1)_invert(1)_brightness(1.6)] group-hover/carrier:opacity-100 group-hover/carrier:[filter:none]"
                : "opacity-55 grayscale group-hover/carrier:opacity-100 group-hover/carrier:grayscale-0",
            )}
          />
          <span
            className={cn(
              "whitespace-nowrap text-[0.9375rem] font-medium tracking-[-0.015em] transition-colors duration-500 ease-brand",
              dark ? "text-white/70 group-hover/carrier:text-white" : "text-gray-50 group-hover/carrier:text-ink",
            )}
          >
            {c.name}
          </span>
        </li>
      ))}
    </ul>
  );
}

/**
 * The carrier logo strip: muted greyscale marks that take their colour on
 * hover, drifting slowly behind soft edge fades. Hovering pauses the drift.
 * "light" (default) sits on white with its own vertical spacing; "dark" sits
 * on ink or photography and leaves spacing to its parent.
 */
export function CarrierMarquee({ variant = "light" }: { variant?: "light" | "dark" }) {
  const { lang } = useLang();
  const dark = variant === "dark";
  return (
    <div
      className={cn("w-full select-none", dark ? "text-white" : "bg-white py-12 text-ink md:py-16")}
      role="group"
      aria-label={lang === "es" ? "Navieras y aerolíneas de carga compatibles" : "Supported ocean and air carriers"}
    >
      <p className={cn("px-6 text-center text-[0.9375rem] lg:text-base", dark ? "text-white/70" : "text-gray-60")}>
        {lang === "es" ? "Con el respaldo de las mejores navieras y aerolíneas de carga del mundo" : "Supported by the world's best carriers"}
      </p>
      <div
        className="group/strip mt-7 overflow-hidden md:mt-9"
        style={{ maskImage: FADE, WebkitMaskImage: FADE }}
      >
        <div
          className="flex w-max animate-marquee will-change-transform group-hover/strip:[animation-play-state:paused]"
          style={{ animationDuration: "140s" }}
        >
          <CarrierList dark={dark} />
          <CarrierList dark={dark} hidden />
        </div>
      </div>
    </div>
  );
}
