import { useLang } from "../i18n/LangContext";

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

type Carrier = { name: string; icon: string };

const carriers: Carrier[] = [
  { name: "Maersk", icon: maersk },
  { name: "Emirates SkyCargo", icon: emirates },
  { name: "DSV", icon: dsv },
  { name: "Cathay Cargo", icon: cathay },
  { name: "MSC", icon: msc },
  { name: "Lufthansa Cargo", icon: lufthansa },
  { name: "FedEx Express", icon: fedex },
  { name: "Hapag-Lloyd", icon: hapag },
  { name: "Turkish Cargo", icon: turkish },
  { name: "Kuehne+Nagel", icon: kuehnenagel },
  { name: "COSCO Shipping", icon: cosco },
  { name: "Singapore Airlines Cargo", icon: singapore },
  { name: "DHL Aviation", icon: dhl },
  { name: "CMA CGM", icon: cmacgm },
  { name: "Korean Air Cargo", icon: korean },
  { name: "Expeditors", icon: expeditors },
  { name: "Ocean Network Express", icon: one },
  { name: "Air France Cargo", icon: airfrance },
  { name: "UPS Air Cargo", icon: ups },
  { name: "HMM", icon: hmm },
  { name: "British Airways Cargo", icon: british },
  { name: "GEODIS", icon: geodis },
  { name: "ZIM", icon: zim },
  { name: "United Airlines Cargo", icon: united },
  { name: "KLM Cargo", icon: klm },
  { name: "Delta Cargo", icon: delta },
  { name: "Etihad Cargo", icon: etihad },
  { name: "American Airlines Cargo", icon: american },
  { name: "Qantas Freight", icon: qantas },
  { name: "ANA Cargo", icon: ana },
  { name: "LATAM Cargo", icon: latam },
  { name: "Swiss WorldCargo", icon: swiss },
  { name: "Air Canada Cargo", icon: aircanada },
  { name: "Iberia Cargo", icon: iberia },
  { name: "Finnair Cargo", icon: finnair },
  { name: "Saudia Cargo", icon: saudia },
];

export function CarrierMarquee({ variant = "light" }: { variant?: "light" | "dark" }) {
  const { lang } = useLang();
  const doubled = [...carriers, ...carriers];
  const dark = variant === "dark";
  return (
    <div
      className={`w-full overflow-hidden select-none ${dark ? "" : "bg-suply-white py-10 lg:py-14"}`}
      role="group"
      aria-label={lang === "es" ? "Aerolíneas de carga compatibles" : "Supported cargo carriers"}
    >
      <div className={dark ? "carrier-marquee carrier-marquee--dark" : "carrier-marquee"}>
        <ul className="carrier-track">
          {doubled.map((c, i) => {
            const isDup = i >= carriers.length;
            return (
              <li
                key={i}
                className={isDup ? "carrier-item carrier-dup" : "carrier-item"}
                title={c.name}
                aria-hidden={isDup || undefined}
              >
                <img src={c.icon} alt="" loading="lazy" className="carrier-icon" />
                <span className="carrier-name">{c.name}</span>
              </li>
            );
          })}
        </ul>
      </div>
      <p
        className={`text-center font-display font-medium text-[12px] lg:text-[13px] tracking-[0.16em] uppercase px-[32px] ${
          dark ? "text-suply-white/75 mt-4" : "text-suply-black/35 mt-7"
        }`}
      >
        {lang === "es" ? "Con el respaldo de las mejores aerolíneas de carga del mundo" : "Supported by the world's best carriers"}
      </p>
    </div>
  );
}
