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
    headline: "Without Suply.",
    lead: (p: LightsPersonal | null) => {
      const noun = p?.noun ?? "cargo";
      return `Your ${noun} ${plural(noun) ? "arrive" : "arrives"} damaged. You've got three days to protect your claim.`;
    },
    body: "The carrier wants written notice. You're chasing the shipment details through portals, inboxes and PDFs while you wait for the receiver's condition report. The clock's already running.",
    clock: "Time to notify carrier",
    turn: "With Suply.",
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
    headline: "Sin Suply.",
    lead: (p: LightsPersonal | null) => `Su carga${p?.noun ? ` de ${p.noun}` : ""} llega dañada. Tiene tres días para proteger su reclamo.`,
    body: "El transportista exige un aviso por escrito. Usted está buscando los datos del envío entre portales, correos y PDF mientras espera el informe de condición del receptor. El reloj ya está corriendo.",
    clock: "Tiempo para notificar al transportista",
    turn: "Con Suply.",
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

/** The clock's colour on ink: the error token, light enough to read at AA on black. */
const RED = "var(--color-error)";

/** One digit on its own tile, rolling down when it changes, like a departure board. */
function Digit({ d, still }: { d: string; still: boolean }) {
  return (
    <span className="relative inline-block h-[1.12em] w-[0.68em] overflow-hidden rounded-[0.1em] bg-white/[0.06] ring-1 ring-inset ring-white/[0.07]">
      <span className="absolute inset-x-0 top-1/2 h-px bg-ink/70" aria-hidden="true" />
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
      className="rounded-[1.5rem] bg-white/[0.04] p-5 ring-1 ring-white/10 sm:p-8"
      role="timer"
      aria-label={`${label}: ${parts.join(":")}`}
    >
      <p className="mb-6 flex items-start gap-3 text-[1.0625rem] leading-[1.4] text-white/80 lg:text-lg">
        <span className="relative mt-[0.45em] flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
          {!reduce && <span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60" style={{ background: RED }} />}
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full" style={{ background: RED }} />
        </span>
        {label}
      </p>
      <div
        className="flex items-start text-[3.25rem] leading-none tracking-[-0.02em] tabular-nums sm:text-[5rem] lg:text-[5.25rem] xl:text-[6rem]"
        style={{ color: RED }}
        aria-hidden="true"
      >
        {parts.map((pair, i) => (
          <React.Fragment key={i}>
            {i > 0 && <span className="flex h-[1.12em] w-[0.34em] items-center justify-center opacity-60">:</span>}
            <span className="flex gap-[0.05em]">
              <Digit d={pair[0]} still={reduce || i < 2} />
              <Digit d={pair[1]} still={reduce} />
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
      className={`relative flex h-20 w-[7.75rem] cursor-pointer flex-row items-center justify-between rounded-[1.125rem] px-2.5 transition-[background-color,box-shadow] duration-500 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal ${
        on
          ? "bg-white shadow-[0_14px_40px_rgba(7,7,7,0.22),0_0_0_1px_rgba(7,7,7,0.06)]"
          : "bg-gray-100 shadow-[0_10px_30px_rgba(0,0,0,0.6),inset_0_0_0_1px_rgba(255,255,255,0.1)]"
      }`}
    >
      {/* Screw, slot with the lever (off to the left, on to the right), light */}
      <span className={`h-1.5 w-1.5 rounded-full ${on ? "bg-ink/15" : "bg-white/15"}`} aria-hidden="true" />
      <span
        className={`relative h-10 w-[4.5rem] rounded-[0.625rem] transition-colors duration-500 ${
          on ? "bg-ink/[0.06] shadow-[inset_0_1px_3px_rgba(7,7,7,0.18)]" : "bg-black/60 shadow-[inset_0_2px_5px_rgba(0,0,0,0.8)]"
        }`}
        aria-hidden="true"
      >
        <motion.span
          className={`absolute inset-y-1 w-8 rounded-lg ${
            on ? "bg-gradient-to-b from-white to-gray-10 shadow-[0_3px_6px_rgba(7,7,7,0.22)]" : "bg-gradient-to-b from-gray-70 to-gray-90 shadow-[0_-2px_5px_rgba(0,0,0,0.5)]"
          }`}
          initial={false}
          animate={{ left: on ? 36 : 4 }}
          transition={{ type: "spring", stiffness: 700, damping: 30 }}
        >
          <span className={`absolute left-1/2 top-1/2 h-3.5 w-[3px] -translate-x-1/2 -translate-y-1/2 rounded-full ${on ? "bg-ink/15" : "bg-white/10"}`} />
        </motion.span>
      </span>
      <span
        className={`h-1.5 w-1.5 rounded-full transition-all duration-500 ${on ? "bg-signal shadow-[0_0_10px_3px_rgb(69_237_125/0.55)]" : "bg-white/15"}`}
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
  const fade = "transition-colors duration-[900ms] ease-out";

  return (
    <section data-track="lights-on" aria-labelledby="lights-on-title" className="w-full">
      {/* The dark: the clock runs */}
      <div className="w-full bg-ink pb-20 pt-24 text-white md:pb-28 md:pt-32 lg:pb-36 lg:pt-40">
        <div className="container-x">
          <h2 id="lights-on-title" className="type-display mb-10 whitespace-pre-line text-white lg:mb-16">
            {c.headline}
          </h2>
          {/* Phones read lead, clock, body; wide screens centre the text beside the clock. */}
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:grid-rows-[1fr_auto_auto_1fr] lg:gap-x-16 lg:gap-y-0">
            <p className="type-h4 text-balance text-white lg:col-span-6 lg:col-start-1 lg:row-start-2 lg:text-[1.75rem]">{c.lead(personal)}</p>
            <div className="lg:col-span-6 lg:col-start-7 lg:row-span-4 lg:row-start-1">
              <ClaimsClock label={c.clock} />
            </div>
            <p className="text-l-body max-w-[35rem] text-white/65 lg:col-span-6 lg:col-start-1 lg:row-start-3 lg:mt-6">{c.body}</p>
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
        className={`relative w-full overflow-hidden pb-20 pt-24 md:pb-28 md:pt-32 lg:pb-32 lg:pt-36 ${fade} ${lit ? "bg-sage-20 text-ink" : "bg-ink text-white"}`}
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
        {/* A soft pool of light under the switch while it's on. */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-0 h-[28rem] bg-[radial-gradient(ellipse_60%_70%_at_50%_0%,rgba(255,255,255,0.6),transparent_70%)] transition-opacity duration-[900ms] ${lit ? "opacity-100" : "opacity-0"}`}
        />
        <div className="container-x relative">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:items-center lg:gap-x-16">
            <div className="lg:col-span-6">
              <p className={`type-display mb-6 text-balance lg:mb-8 ${fade} ${lit ? "text-ink" : "text-gray-80"}`}>{c.turn}</p>
              <p className={`type-h4 mb-5 max-w-[35rem] text-balance lg:text-[1.75rem] ${fade} ${lit ? "text-ink" : "text-gray-70"}`}>
                {c.litLead(personal)}
              </p>
              <p className={`text-l-body mb-8 max-w-[35rem] ${fade} ${lit ? "text-sage-70" : "text-gray-70"}`}>{c.litBody(personal)}</p>
              <p className={`type-h3 max-w-[35rem] text-balance ${fade} ${lit ? "text-ink" : "text-gray-70"}`}>{c.answer}</p>
            </div>
            <div className="lg:col-span-6 lg:col-start-7">
              <div
                className={`rounded-[1.5rem] p-6 transition-all duration-[900ms] lg:p-8 ${
                  lit ? "bg-white shadow-[0_32px_64px_-32px_rgba(7,7,7,0.3)]" : "bg-white/[0.03] ring-1 ring-white/[0.04]"
                }`}
              >
                <p className={`type-h4 mb-6 ${fade} ${lit ? "text-ink" : "text-gray-70"}`}>{c.recordTitle}</p>
                <ul className="flex flex-col">
                  {c.lined(personal).map((line, i) => {
                    const Icon = RECORD_ICONS[i];
                    return (
                      <li
                        key={line}
                        className={`flex items-start gap-3.5 border-t py-3.5 first:border-t-0 first:pt-0 ${fade} ${lit ? "border-gray-10" : "border-white/[0.05]"}`}
                      >
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${fade} ${lit ? "bg-sage-10 text-sage-60" : "bg-white/[0.03] text-gray-80"}`}
                          aria-hidden="true"
                        >
                          <Icon className="h-4 w-4" strokeWidth={1.8} />
                        </span>
                        <span className={`flex-1 pt-1 text-base leading-[1.45] ${fade} ${lit ? "text-ink" : "text-gray-70"}`}>{line}</span>
                        <Check
                          className={`mt-1.5 h-[1.125rem] w-[1.125rem] shrink-0 text-sage-50 transition-opacity duration-500 ${lit ? "opacity-100" : "opacity-0"}`}
                          strokeWidth={2.25}
                          aria-hidden="true"
                        />
                      </li>
                    );
                  })}
                </ul>
                <p
                  className={`mt-5 flex items-center gap-2.5 rounded-xl px-4 py-3 text-[0.9375rem] font-medium leading-[1.4] ${fade} ${
                    lit ? "bg-ink text-white" : "bg-white/[0.03] text-gray-70"
                  }`}
                >
                  <span className={`h-2 w-2 shrink-0 rounded-full transition-colors duration-500 ${lit ? "bg-signal" : "bg-gray-80"}`} aria-hidden="true" />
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
