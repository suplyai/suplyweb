import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { CONTACT_EMAIL, appLinks, footerColumns, href as hrefFor, legalLinks, type Lang } from "@/content/nav";
import { Wordmark } from "./Logo";
import { Arrow, DiagonalArrow, SmartLink, openCal } from "./primitives";

const copy = {
  tagline: { en: "Cold chain, understood.", es: "Cadena de frío, comprendida." },
  pitch: {
    en: "Protect your cargo. Recover your margin.",
    es: "Protege tu carga. Recupera tu margen.",
  },
  talk: { en: "Talk to us", es: "Habla con nosotros" },
  device: { en: "Received a device?", es: "¿Has recibido un dispositivo?" },
  deviceBody: {
    en: "Download the Suply app to sync data from devices placed in the shipment.",
    es: "Descarga la app de Suply para sincronizar los datos de los dispositivos del envío.",
  },
  trust: { en: "Trust", es: "Confianza" },
  offices: { en: "London · Copenhagen · Nairobi · Santiago", es: "Londres · Copenhague · Nairobi · Santiago" },
};

function StoreBadge({ href, icon, small, big, external = true }: { href: string; icon: string; small: string; big: string; external?: boolean }) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="group flex items-center gap-3 rounded-2xl border border-white/12 bg-white/[0.04] px-4 py-3 transition-colors hover:border-white/30 hover:bg-white/[0.08]"
    >
      <img src={icon} alt="" className="h-5 w-5 shrink-0 object-contain" />
      <span className="flex-1">
        <span className="block text-[0.625rem] uppercase tracking-[0.08em] text-white/50">{small}</span>
        <span className="block text-sm text-white">{big}</span>
      </span>
      <DiagonalArrow className="h-3.5 w-3.5 text-white/35 transition-colors group-hover:text-signal" />
    </a>
  );
}

export function SiteFooter({ lang = "en" }: { lang?: Lang }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const markY = useTransform(scrollYProgress, [0, 1], ["35%", "0%"]);

  return (
    <footer className="on-dark relative overflow-hidden bg-ink text-white" aria-labelledby="footer-title">
      <h2 id="footer-title" className="sr-only">
        Suply
      </h2>
      <div className="container-x pt-20 md:pt-28">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="type-h2 max-w-[22rem]">{copy.pitch[lang]}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button type="button" onClick={openCal} className="btn btn-signal">
                <span>{copy.talk[lang]}</span>
                <Arrow />
              </button>
              <a href={`mailto:${CONTACT_EMAIL}`} className="link-draw text-white/70 hover:text-white">
                {CONTACT_EMAIL}
              </a>
            </div>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-4 lg:col-span-8">
            {footerColumns.map((col) => (
              <div key={col.title.en}>
                <p className="border-b border-white/10 pb-3 text-sm text-white/45">{col.title[lang]}</p>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <SmartLink
                        href={hrefFor(l, lang)}
                        className="link-draw text-[0.9375rem] text-white/80 transition-colors hover:text-white"
                      >
                        {l.label[lang]}
                      </SmartLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="col-span-2 md:col-span-1">
              <p className="border-b border-white/10 pb-3 text-sm text-white/45">{copy.device[lang]}</p>
              <p className="mt-4 text-sm leading-relaxed text-white/60">{copy.deviceBody[lang]}</p>
              <div className="mt-4 grid gap-2">
                <StoreBadge href={appLinks.googlePlay} icon="/Google_Play_2022_icon.svg.png" small="Get it on" big="Google Play" />
                <StoreBadge href={appLinks.appStore} icon="/Apple_logo_white.svg.png" small="Download on the" big="App Store" />
                <StoreBadge href={appLinks.apk} icon="/apk.png" small="Download" big="Android APK" external={false} />
              </div>
            </div>
          </nav>
        </div>

        <div className="mt-20 flex flex-col gap-6 border-t border-white/10 py-8 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-white/45">
            <span>&copy; {new Date().getFullYear()} Suply Ltd</span>
            <span>{copy.tagline[lang]}</span>
            <span>{copy.offices[lang]}</span>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/12 px-3 py-1 text-xs">
              D-U-N-S® <span className="text-white/70">231537078</span>
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
            {legalLinks.map((l) => (
              <SmartLink key={l.href} href={l.href} className="text-white/45 transition-colors hover:text-white">
                {l.label[lang]}
              </SmartLink>
            ))}
            <SmartLink
              href="/trust"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1 text-white/70 transition-colors hover:border-white/40 hover:text-white"
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
                <path
                  d="M6 1L10.5 3V6.5C10.5 8.8 8.5 10.7 6 11C3.5 10.7 1.5 8.8 1.5 6.5V3L6 1Z"
                  stroke="currentColor"
                  strokeWidth="1.1"
                  strokeLinejoin="round"
                />
              </svg>
              {copy.trust[lang]}
            </SmartLink>
          </div>
        </div>
      </div>

      {/* The wordmark rises into place as the page ends. */}
      <div ref={ref} className="container-x overflow-hidden pb-6 md:pb-10" aria-hidden>
        <motion.div style={reduced ? undefined : { y: markY }}>
          <Wordmark className="h-auto w-full text-white" title="" />
        </motion.div>
      </div>
    </footer>
  );
}
