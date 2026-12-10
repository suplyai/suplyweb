import React from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, FileSignature, MapPin, Thermometer, UserCheck } from "lucide-react";
import { useLang } from "../i18n/LangContext";
import type { PersonalView } from "../personalisation/resolve";
import { commodityNoun } from "../personalisation/labels";

/**
 * "Without Suply." The section starts dark, with the carrier's notice window counting
 * down, and turns light at "With Suply", where everything lines up into one record.
 *
 * On a tailored page it speaks of the company's own cargo. Carriers are not named here:
 * this half is about how the system works, not an accusation of anyone.
 */

type Lang = "en" | "es";

/** What the tailored page knows, in the visitor's language. */
export interface LightsPersonal {
  /** "berries"; null when all we know is "cargo". */
  noun: string | null;
}

export function lightsFor(view: PersonalView, lang: Lang): LightsPersonal {
  const noun = commodityNoun(view, lang);
  return { noun: noun === (lang === "es" ? "carga" : "cargo") ? null : noun };
}

/** "flowers" and "apples and pears" take "arrive"; "citrus", "fish" and "cargo" take "arrives". */
const plural = (noun: string) => /[^us]s$/i.test(noun.trim());

const WINDOW_SECONDS = 72 * 60 * 60;

const COPY = {
  en: {
    headline: "WITHOUT SUPLY.",
    lead: (p: LightsPersonal | null) => {
      const noun = p?.noun ?? "cargo";
      return `Your ${noun} ${plural(noun) ? "arrive" : "arrives"} damaged. You've got three days to protect your claim.`;
    },
    body: "The carrier wants written notice. You're chasing the shipment details through portals, inboxes and PDFs while you wait for the receiver's condition report. The clock's already running.",
    clock: "Time to notify carrier",
    turn: "WITH SUPLY.",
    // "Without Suply" just above has already said the cargo arrived damaged.
    litLead: (_p: LightsPersonal | null) => "The evidence is already waiting.",
    litBody: (p: LightsPersonal | null) => {
      const noun = p?.noun ?? "cargo";
      const [they, them] = plural(noun) ? ["they were", "them"] : ["it was", "it"];
      return `Our devices recorded what your ${noun} went through. Our intelligence matched it to where ${they}, who had ${them} and what your contract says. You know what happened, where, and who's responsible, and you can act straight away.`;
    },
    answer: "Ready for action.",
    recordTitle: "One clear record",
    lined: (p: LightsPersonal | null) => [
      `What your ${p?.noun ?? "cargo"} actually went through`,
      p ? "Where it was, leg by leg" : "Where it was",
      "Who had custody",
      "What the contract said should happen",
    ],
    ready: "Evidence in minutes, not days.",
    switchLabel: "Lights on with Suply",
  },
  es: {
    headline: "SIN SUPLY.",
    lead: (p: LightsPersonal | null) => `Su carga${p?.noun ? ` de ${p.noun}` : ""} llega dañada. Tiene tres días para proteger su reclamo.`,
    body: "El transportista exige un aviso por escrito. Usted está buscando los datos del envío entre portales, correos y PDF mientras espera el informe de condición del receptor. El reloj ya está corriendo.",
    clock: "Tiempo para notificar al transportista",
    turn: "CON SUPLY.",
    litLead: (_p: LightsPersonal | null) => "La evidencia ya lo está esperando.",
    litBody: (p: LightsPersonal | null) =>
      `Nuestros dispositivos registraron lo que vivió su carga${p?.noun ? ` de ${p.noun}` : ""}. Nuestra inteligencia lo cruzó con dónde estaba, quién la tenía y lo que dice su contrato. Usted sabe qué pasó, dónde y quién es responsable, y puede actuar de inmediato.`,
    answer: "Todo listo para actuar.",
    recordTitle: "Un solo registro claro",
    lined: (p: LightsPersonal | null) => [
      `Lo que realmente vivió su carga${p?.noun ? ` de ${p.noun}` : ""}`,
      p ? "Dónde estaba, tramo a tramo" : "Dónde estaba",
      "Quién tenía la custodia",
      "Lo que el contrato decía que debía pasar",
    ],
    ready: "Evidencia en minutos, no en días.",
    switchLabel: "Encender la luz con Suply",
  },
};

const RECORD_ICONS = [Thermometer, MapPin, UserCheck, FileSignature];

const RED = "#ff5a4e";

/** One digit on its own tile, rolling down when it changes, like a departure board. */
function Digit({ d, still }: { d: string; still: boolean }) {
  return (
    <span className="relative inline-block h-[1.12em] w-[0.66em] overflow-hidden rounded-[0.09em] bg-white/[0.07] ring-1 ring-inset ring-white/[0.06]">
      <span className="absolute inset-x-0 top-1/2 h-px bg-black/50" aria-hidden="true" />
      {still ? (
        <span className="absolute inset-0 flex items-center justify-center">{d}</span>
      ) : (
        <AnimatePresence initial={false}>
          <motion.span
            key={d}
            className="absolute inset-0 flex items-center justify-center"
            initial={{ y: "-100%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            exit={{ y: "100%", opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            {d}
          </motion.span>
        </AnimatePresence>
      )}
    </span>
  );
}

/**
 * The notice window, counting down from three days once it's on screen: under Hague-Visby,
 * written notice of damage that wasn't apparent on delivery is due to the carrier within three days.
 */
function ClaimsClock({ label }: { label: string }) {
  const reduce = Boolean(useReducedMotion());
  const [running, setRunning] = React.useState(false);
  const [left, setLeft] = React.useState(WINDOW_SECONDS);
  React.useEffect(() => {
    if (!running) return undefined;
    const id = window.setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [running]);
  const parts = [Math.floor(left / 3600), Math.floor((left % 3600) / 60), left % 60].map((n) => String(n).padStart(2, "0"));
  return (
    <motion.div
      data-testid="claims-clock"
      onViewportEnter={() => setRunning(true)}
      viewport={{ once: true, amount: 0.6 }}
      className="rounded-[24px] border border-white/10 bg-white/[0.03] p-5 sm:p-8"
      role="timer"
      aria-label={`${label}: ${parts.join(":")}`}
    >
      <p className="mb-5 flex items-start gap-2.5 font-sans text-[17px] font-semibold leading-[1.4] text-white/80 lg:text-[19px]">
        <span className="relative mt-[0.42em] flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
          {!reduce && <span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60" style={{ background: RED }} />}
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full" style={{ background: RED }} />
        </span>
        {label}
      </p>
      <div className="flex items-start font-display font-extrabold leading-none text-[56px] sm:text-[84px] lg:text-[88px] xl:text-[100px]" style={{ color: RED }} aria-hidden="true">
        {parts.map((pair, i) => (
          <React.Fragment key={i}>
            {i > 0 && <span className="flex h-[1.12em] w-[0.34em] items-center justify-center opacity-60">:</span>}
            <span className="flex flex-col items-center">
              <span className="flex gap-[0.05em]">
                <Digit d={pair[0]} still={reduce || i < 2} />
                <Digit d={pair[1]} still={reduce} />
              </span>
            </span>
          </React.Fragment>
        ))}
      </div>
    </motion.div>
  );
}

/**
 * A wall switch on the seam between the dark and the light. It flips itself on as it
 * scrolls up the screen, and the panel below lights a moment later. It can be flipped by hand too.
 */
function LightSwitch({ on, label, onToggle }: { on: boolean; label: string; onToggle: () => void }) {
  return (
    <motion.button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onToggle}
      whileTap={{ scale: 0.96 }}
      className={`relative flex h-[80px] w-[124px] cursor-pointer flex-row items-center justify-between rounded-[18px] px-[10px] transition-[background-color,box-shadow] duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-suply-mint focus-visible:ring-offset-2 focus-visible:ring-offset-suply-black ${
        on
          ? "bg-suply-white shadow-[0_14px_40px_rgba(10,10,10,0.25),0_0_0_1px_rgba(10,10,10,0.06)]"
          : "bg-[#1c1c1c] shadow-[0_10px_30px_rgba(0,0,0,0.6),inset_0_0_0_1px_rgba(255,255,255,0.10)]"
      }`}
    >
      {/* Screw, slot with the lever (off to the left, on to the right), light */}
      <span className={`h-[6px] w-[6px] rounded-full ${on ? "bg-suply-black/15" : "bg-white/15"}`} aria-hidden="true" />
      <span
        className={`relative h-[40px] w-[72px] rounded-[10px] transition-colors duration-500 ${
          on ? "bg-suply-black/[0.07] shadow-[inset_0_1px_3px_rgba(10,10,10,0.18)]" : "bg-black/60 shadow-[inset_0_2px_5px_rgba(0,0,0,0.8)]"
        }`}
        aria-hidden="true"
      >
        <motion.span
          className={`absolute inset-y-[4px] w-[32px] rounded-[8px] ${
            on
              ? "bg-gradient-to-b from-white to-[#e9e9e4] shadow-[0_3px_6px_rgba(10,10,10,0.22)]"
              : "bg-gradient-to-b from-[#3a3a3a] to-[#262626] shadow-[0_-2px_5px_rgba(0,0,0,0.5)]"
          }`}
          initial={false}
          animate={{ left: on ? 36 : 4 }}
          transition={{ type: "spring", stiffness: 700, damping: 30 }}
        >
          <span className={`absolute left-1/2 top-1/2 h-[14px] w-[3px] -translate-x-1/2 -translate-y-1/2 rounded-full ${on ? "bg-suply-black/15" : "bg-white/10"}`} />
        </motion.span>
      </span>
      <span
        className={`h-[6px] w-[6px] rounded-full transition-all duration-500 ${on ? "bg-[hsl(157_58%_45%)] shadow-[0_0_10px_3px_rgba(60,190,140,0.55)]" : "bg-white/15"}`}
        aria-hidden="true"
      />
    </motion.button>
  );
}

export function LightsOn({ personal = null }: { personal?: LightsPersonal | null }) {
  const { lang } = useLang();
  const c = COPY[lang as Lang] ?? COPY.en;
  const reduce = useReducedMotion();
  // The switch moves first; the light follows it.
  const [on, setOn] = React.useState(false);
  const [lit, setLit] = React.useState(false);
  const flipped = React.useRef(false);
  React.useEffect(() => {
    if (reduce) {
      flipped.current = true;
      setOn(true);
    }
  }, [reduce]);
  React.useEffect(() => {
    if (reduce) {
      setLit(on);
      return undefined;
    }
    const id = window.setTimeout(() => setLit(on), on ? 260 : 120);
    return () => window.clearTimeout(id);
  }, [on, reduce]);
  // Scrolling turns it on once; after that it's the visitor's switch.
  // It flips once the switch is wholly in the top 52% of the screen (its centre a little above
  // the middle), or as soon as it's found already past that line: a fast flick or a page
  // reopened further down. Measured on scroll rather than by visibility ratio, which some
  // browsers never report as complete for the scaled-up switch.
  const switchRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (reduce) return undefined;
    let frame = 0;
    const stop = () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
    const check = () => {
      frame = 0;
      if (flipped.current) return stop();
      const el = switchRef.current;
      if (!el || el.getBoundingClientRect().bottom > window.innerHeight * 0.52) return undefined;
      flipped.current = true;
      setOn(true);
      return stop();
    };
    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(check);
    }
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    check();
    return stop;
  }, [reduce]);
  const toggle = () => {
    flipped.current = true;
    setOn((v) => !v);
  };
  const fade = "transition-colors duration-[900ms]";

  return (
    <section data-track="lights-on" aria-labelledby="lights-on-title" className="w-full">
      {/* The dark: the clock runs */}
      <div className="w-full bg-suply-black px-[32px] pb-[72px] pt-[96px] md:px-[48px] lg:px-[80px] lg:pb-[120px] lg:pt-[160px]">
        <div className="mx-auto max-w-[1280px]">
          <h2 id="lights-on-title" className="mb-12 whitespace-pre-line text-white !text-[44px] sm:!text-[60px] lg:mb-16 lg:!text-[96px]">
            {c.headline}
          </h2>
          {/* Phones read lead, clock, body; wide screens centre the text beside the clock. */}
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:grid-rows-[1fr_auto_auto_1fr] lg:gap-x-16 lg:gap-y-0">
            <p className="font-sans text-[22px] font-semibold leading-[1.35] text-white lg:col-span-6 lg:col-start-1 lg:row-start-2 lg:text-[26px]">{c.lead(personal)}</p>
            <div className="lg:col-span-6 lg:col-start-7 lg:row-span-4 lg:row-start-1">
              <ClaimsClock label={c.clock} />
            </div>
            <p className="max-w-[560px] text-[17px] leading-[1.7] text-white/65 lg:col-span-6 lg:col-start-1 lg:row-start-3 lg:mt-6">{c.body}</p>
          </div>
        </div>
      </div>

      {/* The switch, on the seam: it flips as it comes up the screen, and the panel below lights. */}
      <div className="relative z-10 h-0">
        <div ref={switchRef} className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 lg:scale-[1.3]">
          <LightSwitch on={on} label={c.switchLabel} onToggle={toggle} />
        </div>
      </div>

      {/* The light: heading and text sit together in one block beside the record card, which lines up under the clock. */}
      <div
        className={`relative w-full overflow-hidden px-[32px] pb-[80px] pt-[88px] ${fade} ease-out md:px-[48px] lg:px-[80px] lg:pb-[112px] lg:pt-[128px] ${
          lit ? "bg-suply-mint text-suply-black" : "bg-suply-black text-white"
        }`}
        data-lit={lit ? "on" : "off"}
      >
        {/* The moment the light comes on: a flash from the switch that settles. */}
        <AnimatePresence>
          {lit && !reduce && (
            <motion.div
              key="flash"
              className="pointer-events-none absolute inset-0"
              style={{ background: "radial-gradient(ellipse 70% 60% at 50% 0%, rgba(255,255,255,0.95), rgba(255,255,255,0) 70%)" }}
              initial={{ opacity: 0.9 }}
              animate={{ opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.4, ease: "easeOut" }}
              aria-hidden="true"
            />
          )}
        </AnimatePresence>
        <div className="relative mx-auto max-w-[1280px]">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:items-center lg:gap-x-16">
            <div className="lg:col-span-6">
              <p
                className={`mb-6 font-display text-[44px] font-extrabold uppercase leading-[0.94] [text-wrap:balance] sm:text-[60px] lg:mb-8 lg:text-[96px] ${fade} ${
                  lit ? "text-suply-black" : "text-[#2e2e2e]"
                }`}
              >
                {c.turn}
              </p>
              <p className={`mb-5 max-w-[560px] font-sans text-[22px] font-semibold leading-[1.35] lg:text-[26px] ${fade} ${lit ? "text-suply-black" : "text-[#4a4a4a]"}`}>
                {c.litLead(personal)}
              </p>
              <p className={`mb-7 max-w-[560px] text-[17px] leading-[1.7] ${fade} ${lit ? "text-suply-black/75" : "text-[#444444]"}`}>{c.litBody(personal)}</p>
              <p className={`max-w-[560px] text-[26px] font-semibold leading-[1.25] [text-wrap:balance] lg:text-[34px] ${fade} ${lit ? "text-suply-black" : "text-[#4a4a4a]"}`}>
                {c.answer}
              </p>
            </div>
            <div className="lg:col-span-6 lg:col-start-7">
              <div className={`rounded-[20px] p-6 transition-all duration-[900ms] lg:p-7 ${lit ? "bg-suply-white shadow-[0_18px_40px_rgba(10,10,10,0.10)]" : "bg-white/[0.03]"}`}>
                <p className={`mb-5 font-display text-[22px] font-extrabold uppercase leading-none ${fade} ${lit ? "text-suply-black" : "text-[#444444]"}`}>{c.recordTitle}</p>
                <ul className="flex flex-col gap-3">
                  {c.lined(personal).map((line, i) => {
                    const Icon = RECORD_ICONS[i];
                    return (
                      <li key={line} className={`flex items-start gap-3 border-b pb-3 last:border-b-0 last:pb-0 ${fade} ${lit ? "border-suply-black/10" : "border-white/[0.06]"}`}>
                        <Icon className={`mt-[2px] h-[18px] w-[18px] shrink-0 ${fade} ${lit ? "text-suply-black/70" : "text-[#3a3a3a]"}`} aria-hidden="true" />
                        <span className={`flex-1 text-[15px] leading-[1.45] ${fade} ${lit ? "text-suply-black/85" : "text-[#444444]"}`}>{line}</span>
                        <Check className={`mt-[2px] h-[18px] w-[18px] shrink-0 transition-opacity duration-500 ${lit ? "text-suply-black opacity-100" : "opacity-0"}`} aria-hidden="true" />
                      </li>
                    );
                  })}
                </ul>
                <p className={`mt-5 rounded-[10px] px-3 py-2 text-[14px] font-semibold leading-[1.4] ${fade} ${lit ? "bg-suply-mint text-suply-black" : "bg-white/[0.04] text-[#444444]"}`}>
                  {c.ready}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
