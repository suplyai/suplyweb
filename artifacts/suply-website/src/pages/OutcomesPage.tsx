/*
 * Outcomes: what Suply sells. The five outcomes are the calculator's own
 * lines, with their titles and explanations taken from the calculator copy
 * so the two never drift apart. The cards beside each one are built only
 * from what that copy says: no invented figures.
 */
import type { ReactNode } from "react";
import { FileMinus, Hourglass, Receipt, Scale, UsersRound, type LucideIcon } from "lucide-react";
import type { Lang } from "../i18n/translations";
import { SAVINGS_COPY } from "../savings/copy";
import type { LeverId } from "../savings/model";
import { Layout, PageHero } from "@/components/site/Layout";
import { Arrow, ButtonLink, SmartLink } from "@/components/site/primitives";
import { Reveal, ScrollFill, SplitReveal, Stagger, StaggerItem } from "@/components/site/motion";
import { Mark } from "@/components/explainers/Marks";
import { cn } from "@/lib/utils";

const CAL_URL = "https://cal.com/suply/30min";

/** The order of the calculator's lines, which is also the order of the header menu. */
const ORDER: LeverId[] = ["claims", "deductions", "time", "demurrage", "audit"];

const ICONS: Record<LeverId, LucideIcon> = {
  claims: Scale,
  deductions: FileMinus,
  time: UsersRound,
  demurrage: Hourglass,
  audit: Receipt,
};

const COPY = {
  en: {
    title: "Outcomes: recover claims, deductions, fees and overcharges | Suply",
    meta: "Others sell you a thermograph and a graph. Suply finds where your margin leaks in real time, on cargo claims, buyer deductions, demurrage and detention, freight bills and staff time, and helps you get it back.",
    headline: "Others give you a graph.\nWe get your margin back.",
    intro:
      "A thermograph gives you a graph. A tracker, a map if you're lucky. For Suply, that's the start. We understand the vessel, the carrier milestones, the physics of the cold chain and the biology of what you ship, so we can tell you what happened to your cargo, where, how and who's responsible. Then we find where you're leaking cash, and help you get it back.",
    calc: "See what you could recover",
    talk: "Talk to us",
    contrastTitle: "A graph is the basics.",
    usual: {
      title: "What you're usually sold",
      items: ["A thermograph in the box", "A graph, once the cargo has arrived", "A map, if you're lucky"],
      foot: "It tells you something went wrong. Not what it cost you, or who pays.",
    },
    suply: {
      title: "What Suply gives you",
      items: [
        "The condition of your cargo, in real time",
        "What happened, where, how and who's responsible",
        "Where you're leaking cash",
        "The evidence to get it back",
      ],
      foot: "On every shipment, wherever it goes.",
    },
    compoundTitle: "It all compounds.",
    compoundIntro:
      "On its own, each of these is a graph or a map. Together, they answer the questions that cost you money.",
    sources: [
      "Readings from inside the shipment",
      "The vessel",
      "Carrier milestones",
      "The physics of the cold chain",
      "The biology of what you ship",
    ],
    result: "Where your margin leaks, found in real time.",
    calcLink: "Calculate it for your shipments",
    statement:
      "Yes, we give you the condition of your cargo. Yes, what happened, where, how and who's responsible. And we find where you're leaking cash, and help you get it back.",
    ctaTitle: "What could your shipments be giving back?",
    ctaSub: "Start from conservative assumptions, then put in your own numbers.",
    ctaCalc: "Open the calculator",
    claims: {
      title: "Claim pack",
      sub: "Compiled with AI, ready in minutes",
      rows: [
        "Temperature readings",
        "Alarms",
        "Power and set-point records",
        "Port events",
        "Who had the cargo at each moment",
      ],
      foot: "Inside the carrier's notice window",
    },
    deductions: {
      title: "Buyer deduction",
      sub: "Arrival condition",
      rows: [
        "Did conditions leave the agreed range?",
        "For how long?",
        "Does the timing fit the receiver's findings?",
      ],
      foot: "Know what evidence to ask for before you accept.",
    },
    time: {
      byHand: "By hand",
      byHandItems: ["Logger PDFs", "Carrier portals", "Emails", "Survey reports"],
      byHandValue: "Days",
      withSuply: "With Suply",
      withSuplyItems: ["One claim pack, compiled for you", "No chasing for updates"],
      withSuplyValue: "Minutes",
    },
    demurrage: {
      title: "Container at port",
      rows: ["Discharged", "Free days end", "Gate out", "Empty returned"],
      tag: "Timestamped",
      foot: "The charge on your invoice, checked against what really happened.",
    },
    audit: {
      title: "Freight bill",
      lines: [
        { label: "Waiting time", ok: false },
        { label: "Storage", ok: true },
        { label: "Surcharges", ok: false },
        { label: "Re-handling", ok: true },
      ],
      match: "Matches",
      noMatch: "Doesn't match",
      perfTitle: "Performance by carrier and lane",
      perf: ["On-time", "Dwell", "Condition"],
    },
  },
  es: {
    title: "Resultados: recupere reclamos, descuentos, cargos y sobrecargos | Suply",
    meta: "Otros le venden un termógrafo y un gráfico. Suply encuentra en tiempo real dónde se escapa su margen, en reclamos de carga, descuentos del comprador, demoras y detenciones, facturas de flete y tiempo de su equipo, y le ayuda a recuperarlo.",
    headline: "Otros le dan un gráfico.\nNosotros recuperamos su margen.",
    intro:
      "Un termógrafo le da un gráfico. Un rastreador, un mapa si tiene suerte. Para Suply, ese es el punto de partida. Entendemos el buque, los hitos del transportista, la física de la cadena de frío y la biología de lo que envía, así que podemos decirle qué le pasó a su carga, dónde, cómo y quién es responsable. Después encontramos dónde está perdiendo dinero, y le ayudamos a recuperarlo.",
    calc: "Vea cuánto podría recuperar",
    talk: "Hable con nosotros",
    contrastTitle: "Un gráfico es lo básico.",
    usual: {
      title: "Lo que normalmente le venden",
      items: ["Un termógrafo en la caja", "Un gráfico, cuando la carga ya llegó", "Un mapa, si tiene suerte"],
      foot: "Le dice que algo salió mal. No cuánto le costó ni quién paga.",
    },
    suply: {
      title: "Lo que le da Suply",
      items: [
        "La condición de su carga, en tiempo real",
        "Qué pasó, dónde, cómo y quién es responsable",
        "Dónde está perdiendo dinero",
        "La evidencia para recuperarlo",
      ],
      foot: "En cada envío, vaya donde vaya.",
    },
    compoundTitle: "Todo se suma.",
    compoundIntro:
      "Por separado, cada uno es un gráfico o un mapa. Juntos, responden las preguntas que le cuestan dinero.",
    sources: [
      "Lecturas desde dentro del envío",
      "El buque",
      "Hitos del transportista",
      "La física de la cadena de frío",
      "La biología de lo que envía",
    ],
    result: "Dónde se escapa su margen, en tiempo real.",
    calcLink: "Calcúlelo para sus envíos",
    statement:
      "Sí, le damos la condición de su carga. Sí, qué pasó, dónde, cómo y quién es responsable. Y encontramos dónde está perdiendo dinero, y le ayudamos a recuperarlo.",
    ctaTitle: "¿Cuánto podrían devolverle sus envíos?",
    ctaSub: "Parta de supuestos conservadores y luego ponga sus propias cifras.",
    ctaCalc: "Abrir la calculadora",
    claims: {
      title: "Paquete de reclamo",
      sub: "Compilado con IA, listo en minutos",
      rows: [
        "Lecturas de temperatura",
        "Alarmas",
        "Registros de energía y temperatura programada",
        "Eventos portuarios",
        "Quién tenía la carga en cada momento",
      ],
      foot: "Dentro del plazo de aviso del transportista",
    },
    deductions: {
      title: "Descuento del comprador",
      sub: "Condición de llegada",
      rows: [
        "¿Las condiciones salieron del rango acordado?",
        "¿Por cuánto tiempo?",
        "¿Los tiempos coinciden con lo que encontró el receptor?",
      ],
      foot: "Sepa qué evidencia pedir antes de aceptar.",
    },
    time: {
      byHand: "A mano",
      byHandItems: ["PDF de registradores", "Portales de transportistas", "Correos", "Informes de inspección"],
      byHandValue: "Días",
      withSuply: "Con Suply",
      withSuplyItems: ["Un paquete de reclamo, armado por usted", "Sin perseguir actualizaciones"],
      withSuplyValue: "Minutos",
    },
    demurrage: {
      title: "Contenedor en puerto",
      rows: ["Descargado", "Fin de los días libres", "Salida del puerto", "Devolución del vacío"],
      tag: "Con fecha y hora",
      foot: "El cargo de su factura, comparado con lo que realmente pasó.",
    },
    audit: {
      title: "Factura de flete",
      lines: [
        { label: "Tiempo de espera", ok: false },
        { label: "Almacenaje", ok: true },
        { label: "Recargos", ok: false },
        { label: "Remanipulación", ok: true },
      ],
      match: "Cuadra",
      noMatch: "No cuadra",
      perfTitle: "Desempeño por transportista y ruta",
      perf: ["Puntualidad", "Tiempos de espera", "Condición"],
    },
  },
} as const;

type Copy = (typeof COPY)[Lang];

/** The product-style card that stands in a sage panel beside each outcome. */
function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("surface-panel relative overflow-hidden bg-sage-10 p-5 sm:p-8 lg:p-12", className)}>
      <div className="dot-grid-ink pointer-events-none absolute inset-0 opacity-50 mask-fade-b" aria-hidden />
      <div className="relative mx-auto w-full max-w-[30rem]">{children}</div>
    </div>
  );
}

function ClaimsCard({ c }: { c: Copy }) {
  return (
    <div className="rounded-[1.5rem] bg-ink p-6 text-white shadow-[0_30px_60px_-30px_rgb(7_7_7/0.45)] sm:p-7">
      <div className="flex items-center justify-between gap-4">
        <span className="type-h5">{c.claims.title}</span>
        <span aria-hidden className="h-2 w-2 rounded-full bg-signal shadow-[0_0_0_4px_rgb(69_237_125/0.2)]" />
      </div>
      <p className="mt-1 text-[0.9375rem] text-white/60">{c.claims.sub}</p>
      <Stagger as="ul" className="mt-6 divide-y divide-white/10 border-y border-white/10" stagger={0.12} delay={0.2}>
        {c.claims.rows.map((r) => (
          <StaggerItem as="li" key={r} y={8} className="flex items-center gap-3 py-3.5">
            <Mark kind="yes" onDark />
            <span className="text-[0.9375rem]">{r}</span>
          </StaggerItem>
        ))}
      </Stagger>
      <p className="mt-5 text-[0.9375rem] text-white/60">{c.claims.foot}</p>
    </div>
  );
}

function DeductionsCard({ c }: { c: Copy }) {
  return (
    <div className="rounded-[1.5rem] bg-white p-6 shadow-[0_30px_60px_-30px_rgb(7_7_7/0.25)] sm:p-7">
      <div className="flex items-baseline justify-between gap-4">
        <span className="type-h5">{c.deductions.title}</span>
        <span className="text-[0.9375rem] text-gray-50">{c.deductions.sub}</span>
      </div>
      <Stagger as="ul" className="mt-6 grid gap-2.5" stagger={0.12} delay={0.2}>
        {c.deductions.rows.map((r) => (
          <StaggerItem as="li" key={r} y={8} className="flex items-start gap-3 rounded-[1rem] bg-gray-5 px-4 py-3.5">
            <Mark kind="yes" className="mt-px" />
            <span className="text-[0.9375rem] text-ink">{r}</span>
          </StaggerItem>
        ))}
      </Stagger>
      <p className="mt-5 text-[0.9375rem] text-gray-60">{c.deductions.foot}</p>
    </div>
  );
}

function TimeCard({ c }: { c: Copy }) {
  const t = c.time;
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Reveal y={12} className="flex flex-col rounded-[1.5rem] bg-white p-6 shadow-[0_30px_60px_-30px_rgb(7_7_7/0.2)]">
        <span className="text-[0.9375rem] text-gray-50">{t.byHand}</span>
        <span className="type-h2 mt-2 text-gray-40 line-through decoration-2">{t.byHandValue}</span>
        <ul className="mt-5 grid gap-2 text-[0.9375rem] text-gray-60">
          {t.byHandItems.map((i) => (
            <li key={i} className="flex items-center gap-2.5">
              <span aria-hidden className="h-1 w-1 rounded-full bg-gray-40" />
              {i}
            </li>
          ))}
        </ul>
      </Reveal>
      <Reveal y={12} delay={0.15} className="flex flex-col rounded-[1.5rem] bg-ink p-6 text-white shadow-[0_30px_60px_-30px_rgb(7_7_7/0.45)]">
        <span className="text-[0.9375rem] text-white/60">{t.withSuply}</span>
        <span className="type-h2 mt-2">{t.withSuplyValue}</span>
        <ul className="mt-5 grid gap-2.5 text-[0.9375rem]">
          {t.withSuplyItems.map((i) => (
            <li key={i} className="flex items-start gap-2.5">
              <Mark kind="yes" onDark className="h-5 w-5" />
              {i}
            </li>
          ))}
        </ul>
      </Reveal>
    </div>
  );
}

function DemurrageCard({ c }: { c: Copy }) {
  const d = c.demurrage;
  return (
    <div className="rounded-[1.5rem] bg-white p-6 shadow-[0_30px_60px_-30px_rgb(7_7_7/0.25)] sm:p-7">
      <span className="type-h5">{d.title}</span>
      <Stagger
        as="ol"
        className="relative mt-6 before:absolute before:bottom-6 before:left-[0.6875rem] before:top-6 before:w-px before:bg-gray-20"
        stagger={0.14}
        delay={0.2}
      >
        {d.rows.map((r, i) => (
          <StaggerItem as="li" key={r} y={8} className="relative flex items-center justify-between gap-4 py-3">
            <span className="flex items-center gap-4">
              <span
                aria-hidden
                className={cn(
                  "relative z-10 grid h-6 w-6 place-items-center rounded-full border-2 bg-white",
                  i === d.rows.length - 1 ? "border-ink" : "border-gray-30",
                )}
              >
                <span className={cn("h-2 w-2 rounded-full", i === d.rows.length - 1 ? "bg-signal" : "bg-ink")} />
              </span>
              <span className="text-[0.9375rem] text-ink">{r}</span>
            </span>
            <span className="rounded-full bg-gray-5 px-2.5 py-1 text-[0.8125rem] text-gray-60">{d.tag}</span>
          </StaggerItem>
        ))}
      </Stagger>
      <p className="mt-4 border-t border-gray-20 pt-5 text-[0.9375rem] text-gray-60">{d.foot}</p>
    </div>
  );
}

function AuditCard({ c }: { c: Copy }) {
  const a = c.audit;
  return (
    <div className="grid gap-3">
      <div className="rounded-[1.5rem] bg-white p-6 shadow-[0_30px_60px_-30px_rgb(7_7_7/0.25)] sm:p-7">
        <span className="type-h5">{a.title}</span>
        <Stagger as="ul" className="mt-5 divide-y divide-gray-20 border-y border-gray-20" stagger={0.12} delay={0.2}>
          {a.lines.map((l) => (
            <StaggerItem as="li" key={l.label} y={8} className="flex items-center justify-between gap-4 py-3.5">
              <span className="text-[0.9375rem] text-ink">{l.label}</span>
              <span
                className={cn(
                  "inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-[0.8125rem]",
                  l.ok ? "bg-gray-5 text-gray-60" : "bg-ink text-white",
                )}
              >
                {!l.ok && <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-signal" />}
                {l.ok ? a.match : a.noMatch}
              </span>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
      <Reveal y={12} delay={0.3} className="rounded-[1.5rem] bg-ink p-6 text-white sm:px-7">
        <span className="text-[0.9375rem] text-white/60">{a.perfTitle}</span>
        <div className="mt-3 flex flex-wrap gap-2">
          {a.perf.map((p) => (
            <span key={p} className="rounded-full border border-white/15 px-3 py-1.5 text-[0.9375rem]">
              {p}
            </span>
          ))}
        </div>
      </Reveal>
    </div>
  );
}

const VISUALS: Record<LeverId, (props: { c: Copy }) => ReactNode> = {
  claims: ClaimsCard,
  deductions: DeductionsCard,
  time: TimeCard,
  demurrage: DemurrageCard,
  audit: AuditCard,
};

function Outcome({ id, index, lang, c }: { id: LeverId; index: number; lang: Lang; c: Copy }) {
  const lever = SAVINGS_COPY[lang].levers[id];
  const Icon = ICONS[id];
  const Visual = VISUALS[id];
  const flip = index % 2 === 1;
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="border-t border-gray-20">
      <div className="container-x grid items-center gap-10 py-20 md:py-28 lg:grid-cols-12 lg:gap-8">
        <div className={cn("lg:col-span-5", flip && "lg:order-2 lg:col-start-8")}>
          <Reveal y={12}>
            <span className="icon-btn h-12 w-12 bg-ink text-signal" aria-hidden>
              <Icon className="h-5 w-5" strokeWidth={1.75} />
            </span>
          </Reveal>
          <SplitReveal as="h2" id={`${id}-title`} text={lever.title("ocean")} className="type-h2 mt-7" />
          <Reveal delay={0.1}>
            <p className="text-xl-body mt-6 text-ink">{lever.what("ocean")}</p>
            <p className="text-l-body mt-5 text-gray-60">{lever.how("ocean")}</p>
            <SmartLink
              href="/calculator"
              className="group mt-8 inline-flex items-center gap-2 border-b border-ink pb-1 text-[1rem] font-medium"
            >
              {c.calcLink}
              <Arrow className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </SmartLink>
          </Reveal>
        </div>
        <Reveal y={24} className={cn("lg:col-span-6", flip ? "lg:order-1 lg:col-start-1" : "lg:col-start-7")}>
          <Panel>
            <Visual c={c} />
          </Panel>
        </Reveal>
      </div>
    </section>
  );
}

export default function OutcomesPage({ lang = "en" }: { lang?: Lang }) {
  const c = COPY[lang];
  return (
    <Layout lang={lang}>
      <title>{c.title}</title>
      <meta name="description" content={c.meta} />

      <PageHero title={c.headline} intro={c.intro}>
        <ButtonLink href="/calculator">{c.calc}</ButtonLink>
        <ButtonLink href={CAL_URL} variant="outline-lg" target="_blank" rel="noopener noreferrer">
          {c.talk}
        </ButtonLink>
      </PageHero>

      {/* The basics, against what Suply gives you */}
      <section className="pb-20 md:pb-28">
        <div className="container-x">
          <SplitReveal as="h2" text={c.contrastTitle} className="type-h1 max-w-[40rem]" />
          <Stagger className="mt-10 grid gap-4 md:mt-14 lg:grid-cols-12" stagger={0.12}>
            <StaggerItem as="article" className="card flex flex-col bg-gray-5 lg:col-span-5">
              <h3 className="type-h3 text-gray-60">{c.usual.title}</h3>
              <ul className="mt-8 grid gap-3.5">
                {c.usual.items.map((i) => (
                  <li key={i} className="flex items-start gap-3 text-l-body text-gray-60">
                    <span aria-hidden className="mt-[0.7rem] h-px w-4 shrink-0 bg-gray-40" />
                    {i}
                  </li>
                ))}
              </ul>
              <p className="text-l-body mt-auto pt-10 text-gray-50">{c.usual.foot}</p>
            </StaggerItem>
            <StaggerItem as="article" className="card relative flex flex-col overflow-hidden bg-ink text-white lg:col-span-7">
              <div className="dot-grid pointer-events-none absolute inset-0 opacity-20 mask-fade-b" aria-hidden />
              <h3 className="type-h3 relative">{c.suply.title}</h3>
              <ul className="relative mt-8 grid gap-3.5">
                {c.suply.items.map((i) => (
                  <li key={i} className="flex items-start gap-3 text-l-body">
                    <Mark kind="yes" onDark className="mt-0.5" />
                    {i}
                  </li>
                ))}
              </ul>
              <p className="text-l-body relative mt-auto pt-10 text-white/60">{c.suply.foot}</p>
            </StaggerItem>
          </Stagger>
        </div>
      </section>

      {/* Why Suply can answer it: everything compounds */}
      <section className="bg-sage-5 py-20 md:py-28">
        <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <SplitReveal as="h2" text={c.compoundTitle} className="type-h1" />
            <Reveal delay={0.1}>
              <p className="text-xl-body mt-6 text-gray-60">{c.compoundIntro}</p>
            </Reveal>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <Stagger as="ul" className="grid gap-2.5" stagger={0.1}>
              {c.sources.map((s, i) => (
                <StaggerItem as="li" key={s} y={10}>
                  <span className="flex items-center gap-4 rounded-[1rem] border border-sage-20 bg-white px-5 py-4 text-l-body">
                    <span aria-hidden className="w-4 text-center text-gray-40">
                      {i === 0 ? "" : "+"}
                    </span>
                    {s}
                  </span>
                </StaggerItem>
              ))}
              <StaggerItem as="li" y={10}>
                <span className="mt-2 flex items-center gap-4 rounded-[1rem] bg-ink px-5 py-5 text-l-body text-white">
                  <span aria-hidden className="w-4 text-center text-signal">=</span>
                  {c.result}
                </span>
              </StaggerItem>
            </Stagger>
          </div>
        </div>
      </section>

      {ORDER.map((id, i) => (
        <Outcome key={id} id={id} index={i} lang={lang} c={c} />
      ))}

      <section className="border-t border-gray-20">
        <div className="container-x section">
          <ScrollFill text={c.statement} className="type-h2 max-w-[66rem]" />
        </div>
      </section>

      <section className="pb-24 md:pb-32">
        <div className="container-x">
          <div className="surface-panel relative overflow-hidden bg-ink px-6 py-20 text-center text-white md:py-28">
            <div className="dot-grid pointer-events-none absolute inset-0 opacity-20 mask-fade-b" aria-hidden />
            <div className="relative mx-auto max-w-[46rem]">
              <SplitReveal as="h2" text={c.ctaTitle} className="type-h1" />
              <Reveal delay={0.1}>
                <p className="text-xl-body mx-auto mt-6 max-w-[34rem] text-white/60">{c.ctaSub}</p>
              </Reveal>
              <Reveal delay={0.18}>
                <div className="mt-9 flex flex-wrap justify-center gap-3">
                  <ButtonLink href="/calculator" variant="light-lg">
                    {c.ctaCalc}
                  </ButtonLink>
                  <ButtonLink href={CAL_URL} variant="ghost" target="_blank" rel="noopener noreferrer">
                    {c.talk}
                  </ButtonLink>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
