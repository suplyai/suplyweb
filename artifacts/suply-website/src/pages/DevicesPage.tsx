/*
 * Devices: Pulse and Echo, what each one does, and which one a shipment needs.
 *
 * The page demonstrates rather than lists. The hero shows both devices
 * reaching the network their own way; a two-question chooser recommends one;
 * an illustrative journey plays the same shipment with either device; and each
 * device's drawing can be explored part by part. Specs come from the user's
 * spec sheets, and no prices appear anywhere.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import {
  BatteryFull,
  Bluetooth,
  Container,
  HardDrive,
  Plane,
  Power,
  RadioTower,
  Router,
  ShieldCheck,
  Ship,
  Smartphone,
  Thermometer,
  ThermometerSun,
  type LucideIcon,
} from "lucide-react";
import type { Lang } from "../i18n/translations";
import { Layout, PageHero } from "@/components/site/Layout";
import { ButtonLink, CheckIcon } from "@/components/site/primitives";
import { Reveal, SplitReveal, Stagger, StaggerItem } from "@/components/site/motion";
import {
  Brackets,
  ECHO_PARTS,
  ECHO_VIEW,
  EchoBack,
  PULSE_PARTS,
  PULSE_VIEW,
  PulseFront,
} from "@/components/site/DeviceArt";
import { DEVICES_COPY, type DeviceId, type DevicesCopy } from "./devices/copy";
import { Journey } from "./devices/Journey";
import { cn } from "@/lib/utils";

const CAL_URL = "https://cal.com/suply/30min";

function useSeen<T extends Element>() {
  const ref = useRef<T>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  return [ref, seen] as const;
}

/** A device drawing at its own proportions, filling the height it's given. */
function DeviceDrawing({ which, live, activate, idBrackets }: { which: DeviceId; live?: boolean; activate?: boolean; idBrackets?: boolean }) {
  const view = which === "pulse" ? PULSE_VIEW : ECHO_VIEW;
  return (
    <div className="h-full" style={{ aspectRatio: `${view.w} / ${view.h}` }}>
      {which === "pulse" ? <PulseFront live={live} activate={activate} /> : <EchoBack activate={activate} idBrackets={idBrackets} />}
    </div>
  );
}

/** A slow bob, so the devices feel present without demanding attention. */
function Float({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      animate={reduced ? undefined : { y: [0, -9, 0] }}
      transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay }}
    >
      {children}
    </motion.div>
  );
}

/**
 * What each device talks to: mobile masts for Pulse, phones and Bluetooth gateways
 * for Echo. One at a time lights up and its link to the device draws in.
 */
const NODES: Record<DeviceId, { x: number; y: number; icon: LucideIcon }[]> = {
  pulse: [
    { x: 88, y: 16, icon: RadioTower },
    { x: 10, y: 34, icon: RadioTower },
    { x: 90, y: 76, icon: RadioTower },
  ],
  echo: [
    { x: 12, y: 20, icon: Smartphone },
    { x: 88, y: 14, icon: Router },
    { x: 91, y: 62, icon: Smartphone },
    { x: 9, y: 70, icon: Smartphone },
    { x: 80, y: 92, icon: Router },
  ],
};

function SignalNodes({ which, seen }: { which: DeviceId; seen: boolean }) {
  const reduced = useReducedMotion();
  const nodes = NODES[which];
  const [active, setActive] = useState(0);
  const [beat, setBeat] = useState(0);
  useEffect(() => {
    if (reduced || !seen) return;
    const ms = which === "pulse" ? 2400 : 900;
    const t = setInterval(() => {
      setActive((a) => (a + 1) % nodes.length);
      setBeat((b) => b + 1);
    }, ms);
    return () => clearInterval(t);
  }, [reduced, seen, which, nodes.length]);
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      <svg className="absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
        {nodes.map((n, i) => (
          <line
            key={i}
            x1={n.x}
            y1={n.y}
            x2={50}
            y2={52}
            stroke={i === active && !reduced ? "#0c7a3d" : "#8c8988"}
            strokeWidth={i === active && !reduced ? 1.6 : 1}
            strokeDasharray="2 5"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            style={{ transition: "stroke 0.4s, opacity 0.4s", opacity: i === active || reduced ? 0.9 : 0.35 }}
          />
        ))}
      </svg>
      {nodes.map((n, i) => {
        const Icon = n.icon;
        const on = i === active && !reduced && seen;
        return (
          <span
            key={i}
            className={cn(
              "absolute grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white shadow-[0_8px_20px_-12px_rgb(7_7_7/0.45)] ring-1 transition-colors duration-300",
              on ? "text-ink ring-ink/30" : "text-gray-50 ring-ink/10",
            )}
            style={{ left: `${n.x}%`, top: `${n.y}%` }}
          >
            {on && (
              <span
                key={beat}
                className="absolute inset-0 animate-ping-slow rounded-full ring-2 ring-signal"
                style={{ animationIterationCount: 1 }}
              />
            )}
            <Icon className="h-[1.1rem] w-[1.1rem]" strokeWidth={1.6} />
          </span>
        );
      })}
    </div>
  );
}

function HeroDevices({ c }: { c: DevicesCopy }) {
  const [ref, seen] = useSeen<HTMLDivElement>();
  return (
    <section className="pb-20 md:pb-28">
      <div className="container-x">
        <Reveal y={24}>
          <div ref={ref} className="surface-panel relative overflow-hidden bg-sage-10">
            <div className="dot-grid pointer-events-none absolute inset-0 opacity-50 mask-fade-b" aria-hidden />
            <div className="relative grid md:grid-cols-2">
              {(["pulse", "echo"] as const).map((d, i) => {
                const Best = d === "pulse" ? Ship : Plane;
                return (
                  <div
                    key={d}
                    className={cn(
                      "flex flex-col items-center px-6 pb-12 pt-12 text-center md:pb-16 md:pt-16",
                      i === 1 && "border-t border-sage-20 md:border-l md:border-t-0",
                    )}
                  >
                    <div className="relative h-[19rem] w-full max-w-[24rem] md:h-[24rem]">
                      <SignalNodes which={d} seen={seen} />
                      <Float delay={i * 1.6} className="absolute inset-x-0 inset-y-8 flex justify-center">
                        <DeviceDrawing which={d} live={d === "pulse"} />
                      </Float>
                    </div>
                    <h2 className="type-h2 mt-6">{c.devices[d].name}</h2>
                    <p className="text-l-body mt-2 text-gray-60">{c.devices[d].how}</p>
                    <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-[0.9375rem] ring-1 ring-ink/10">
                      <Best className="h-4 w-4" strokeWidth={1.6} aria-hidden />
                      {c.devices[d].best}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Option({
  on,
  onClick,
  icon: Icon,
  children,
  className,
}: {
  on: boolean;
  onClick: () => void;
  icon?: LucideIcon;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 rounded-[1.25rem] border px-5 py-4 text-left text-[1.0625rem] transition-colors duration-300",
        on ? "border-ink bg-ink text-white" : "border-gray-20 bg-white text-ink hover:border-gray-40",
        className,
      )}
    >
      {Icon && <Icon className="h-5 w-5 shrink-0" strokeWidth={1.6} aria-hidden />}
      <span className="flex-1">{children}</span>
      <span
        className={cn(
          "grid h-5 w-5 shrink-0 place-items-center rounded-full border transition-colors",
          on ? "border-signal bg-signal text-ink" : "border-gray-30",
        )}
        aria-hidden
      >
        {on && <CheckIcon className="h-3 w-3" />}
      </span>
    </button>
  );
}

function Chooser({ c }: { c: DevicesCopy }) {
  const reduced = useReducedMotion();
  const [mode, setMode] = useState<"sea" | "air">("sea");
  const [early, setEarly] = useState(true);
  const key = mode === "air" ? "air" : early ? "seaLive" : "seaLater";
  const r = c.chooser.results[key];
  const name = c.devices[r.device].name;
  return (
    <section id="choose" className="section scroll-mt-20">
      <div className="container-x">
        <div className="max-w-[48rem]">
          <SplitReveal as="h2" text={c.chooser.title} className="type-h1" />
          <Reveal delay={0.1}>
            <p className="text-xl-body mt-6 text-gray-60">{c.chooser.intro}</p>
          </Reveal>
        </div>
        <div className="mt-12 grid items-start gap-8 md:mt-16 lg:grid-cols-12 lg:gap-10">
          <Reveal className="flex flex-col gap-9 lg:col-span-5">
            <div role="radiogroup" aria-labelledby="choose-q1">
              <p id="choose-q1" className="text-[1.125rem] font-medium">
                {c.chooser.q1}
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <Option on={mode === "sea"} onClick={() => setMode("sea")} icon={Ship}>
                  {c.chooser.sea}
                </Option>
                <Option on={mode === "air"} onClick={() => setMode("air")} icon={Plane}>
                  {c.chooser.air}
                </Option>
              </div>
            </div>
            <AnimatePresence initial={false}>
              {mode === "sea" && (
                <motion.div
                  key="q2"
                  role="radiogroup"
                  aria-labelledby="choose-q2"
                  initial={reduced ? false : { opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
                  className="overflow-hidden"
                >
                  <p id="choose-q2" className="text-[1.125rem] font-medium">
                    {c.chooser.q2}
                  </p>
                  <div className="mt-4 grid gap-3">
                    <Option on={early} onClick={() => setEarly(true)}>
                      {c.chooser.yes}
                    </Option>
                    <Option on={!early} onClick={() => setEarly(false)}>
                      {c.chooser.no}
                    </Option>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-7">
            <div className="surface-panel relative overflow-hidden bg-sage-10 p-6 sm:p-8 md:p-10" aria-live="polite">
              <div className="grid items-center gap-8 sm:grid-cols-[11rem_1fr] md:grid-cols-[13rem_1fr] md:gap-10">
                <div className="relative mx-auto h-[14rem] md:h-[17rem]">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={r.device}
                      className="h-full"
                      initial={reduced ? false : { opacity: 0, y: 16, rotate: -4, scale: 0.94 }}
                      animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
                      exit={reduced ? undefined : { opacity: 0, y: -10, rotate: 3, scale: 0.96 }}
                      transition={{ type: "spring", stiffness: 300, damping: 26 }}
                    >
                      <DeviceDrawing which={r.device} live={r.device === "pulse"} />
                    </motion.div>
                  </AnimatePresence>
                </div>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={key}
                    initial={reduced ? false : { opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={reduced ? undefined : { opacity: 0, x: -8 }}
                    transition={{ duration: 0.3 }}
                  >
                    <h3 className="type-h2">{c.chooser.send(name)}</h3>
                    <ul className="mt-6 grid gap-3.5">
                      {r.why.map((w, i) => (
                        <motion.li
                          key={w}
                          className="flex gap-3 text-[1.0625rem] leading-snug"
                          initial={reduced ? false : { opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.12 + i * 0.08, duration: 0.35 }}
                        >
                          <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-ink text-signal">
                            <CheckIcon className="h-3 w-3" />
                          </span>
                          <span>{w}</span>
                        </motion.li>
                      ))}
                    </ul>
                    <p className="mt-6 border-t border-sage-20 pt-5 text-[0.9375rem] leading-snug text-gray-60">{r.other}</p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/** The parts of each drawing that can be explored, with where their markers sit. */
type PartKey = "button" | "status" | "qr" | "light" | "id";
interface PartGeom {
  key: PartKey;
  marker: { x: number; y: number };
  ring?: { x: number; y: number; r: number };
  box?: { x: number; y: number; w: number; h: number };
}
const PART_GEOM: Record<DeviceId, PartGeom[]> = {
  pulse: [
    { key: "button", marker: { x: -22, y: PULSE_PARTS.button.y }, ring: { ...PULSE_PARTS.button, r: 9.5 } },
    { key: "status", marker: { x: -22, y: PULSE_PARTS.status.y }, ring: { ...PULSE_PARTS.status, r: 12.5 } },
    { key: "qr", marker: { x: 252, y: 61 }, box: { x: 134, y: 31, w: 47, h: 60 } },
    { key: "light", marker: { x: 252, y: PULSE_PARTS.light.y }, ring: { ...PULSE_PARTS.light, r: 12.5 } },
  ],
  echo: [
    { key: "qr", marker: { x: 196, y: ECHO_PARTS.qr.y }, box: { x: 71.8, y: 81, w: 56.4, h: 56.4 } },
    { key: "button", marker: { x: 4, y: ECHO_PARTS.button.y }, ring: { x: ECHO_PARTS.button.x, y: ECHO_PARTS.button.y, r: 12 } },
    { key: "id", marker: { x: 196, y: 190 }, box: { x: 66, y: 175, w: 68, h: 30 } },
  ],
};

function PartsFigure({
  which,
  parts,
  label,
}: {
  which: DeviceId;
  parts: Record<string, { title: string; body: string }>;
  label: string;
}) {
  const reduced = useReducedMotion();
  const view = which === "pulse" ? PULSE_VIEW : ECHO_VIEW;
  const geoms = PART_GEOM[which];
  const [active, setActive] = useState<PartKey>("button");
  const g = geoms.find((x) => x.key === active)!;
  return (
    <div>
      <div className="relative mx-auto h-[18rem] sm:h-[22rem] md:h-[26rem]" style={{ aspectRatio: `${view.w} / ${view.h}` }}>
        <DeviceDrawing which={which} activate={active === "button" || active === "status"} />
        <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" viewBox={`0 0 ${view.w} ${view.h}`} aria-hidden>
          {geoms.map((p) => {
            const on = p.key === active;
            const right = p.marker.x > view.w / 2;
            const end = p.ring ? (right ? p.ring.x + p.ring.r : p.ring.x - p.ring.r) : right ? p.box!.x + p.box!.w + 3 : p.box!.x - 3;
            return (
              <line
                key={p.key}
                x1={p.marker.x}
                y1={p.marker.y}
                x2={end}
                y2={p.marker.y}
                stroke={on ? "#070707" : "#8c8988"}
                strokeWidth={on ? 1.2 : 0.9}
                strokeDasharray={on ? undefined : "2 3"}
                style={{ transition: "stroke 0.3s" }}
              />
            );
          })}
          {g.ring && (
            <motion.circle
              key={`${which}-${g.key}`}
              cx={g.ring.x}
              cy={g.ring.y}
              r={g.ring.r + 3}
              fill="none"
              stroke="#0c7a3d"
              strokeWidth="1.6"
              initial={reduced ? false : { opacity: 0, scale: 0.6 }}
              animate={reduced ? { opacity: 1 } : { opacity: [0, 1, 0.5, 1], scale: 1 }}
              transition={{ duration: 1.2 }}
              style={{ transformOrigin: `${g.ring.x}px ${g.ring.y}px` }}
            />
          )}
          {g.box && <Brackets key={`${which}-${g.key}`} x={g.box.x - 4} y={g.box.y - 4} w={g.box.w + 8} h={g.box.h + 8} delay={0} />}
        </svg>
        {geoms.map((p, i) => {
          const on = p.key === active;
          return (
            <button
              key={p.key}
              type="button"
              onClick={() => setActive(p.key)}
              onMouseEnter={() => setActive(p.key)}
              onFocus={() => setActive(p.key)}
              aria-pressed={on}
              aria-label={parts[p.key].title}
              className={cn(
                "absolute grid h-8 w-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-[0.875rem] font-medium transition-all duration-300",
                on ? "scale-110 bg-ink text-white shadow-[0_8px_18px_-8px_rgb(7_7_7/0.7)]" : "bg-white text-ink ring-1 ring-ink/20 hover:ring-ink/50",
              )}
              style={{ left: `${(p.marker.x / view.w) * 100}%`, top: `${(p.marker.y / view.h) * 100}%` }}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
      <ol className="mt-8 grid gap-2" aria-label={label}>
        {geoms.map((p, i) => {
          const on = p.key === active;
          return (
            <li key={p.key}>
              <button
                type="button"
                onClick={() => setActive(p.key)}
                aria-pressed={on}
                className={cn(
                  "flex w-full gap-4 rounded-[1.25rem] px-4 py-3.5 text-left transition-colors duration-300",
                  on ? "bg-white shadow-[0_12px_28px_-20px_rgb(7_7_7/0.4)]" : "hover:bg-white/60",
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full text-[0.8125rem] font-medium transition-colors",
                    on ? "bg-ink text-white" : "bg-white text-ink ring-1 ring-ink/15",
                  )}
                >
                  {i + 1}
                </span>
                <span>
                  <span className="block text-[1.0625rem] font-medium">{parts[p.key].title}</span>
                  <span className="mt-0.5 block text-[0.9375rem] leading-snug text-gray-60">{parts[p.key].body}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Specs({ title, rows }: { title: string; rows: [string, string][] }) {
  return (
    <Reveal className="mt-12 rounded-[1.5rem] bg-gray-5 p-6 sm:p-8">
      <h3 className="type-h3">{title}</h3>
      <dl className="mt-5">
        {rows.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] gap-4 border-t border-gray-20 py-3 text-[0.9375rem]">
            <dt className="text-gray-60">{k}</dt>
            <dd className="text-ink">{v}</dd>
          </div>
        ))}
      </dl>
    </Reveal>
  );
}

const FEATURE_ICONS: Record<DeviceId, LucideIcon[]> = {
  pulse: [RadioTower, Container, HardDrive, Thermometer, BatteryFull],
  echo: [Bluetooth, Plane, ThermometerSun, ShieldCheck, BatteryFull, Power],
};

function DeviceSection({ which, c }: { which: DeviceId; c: DevicesCopy }) {
  const d = which === "pulse" ? c.pulse : c.echo;
  const flip = which === "echo";
  return (
    <section id={which} className="section scroll-mt-20 border-t border-gray-20">
      <div className="container-x grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
        <div className={cn("lg:sticky lg:top-28 lg:col-span-6", flip && "lg:order-2")}>
          <Reveal>
            <div className="surface-panel bg-sage-10 px-5 py-10 sm:px-10 md:py-14">
              <PartsFigure which={which} parts={d.parts} label={c.partsLabel(c.devices[which].name)} />
            </div>
          </Reveal>
        </div>
        <div className={cn("lg:col-span-6", flip ? "lg:order-1 lg:pr-4" : "lg:pl-4")}>
          <SplitReveal as="h2" text={d.title} className="type-h1" />
          <Reveal delay={0.1}>
            <p className="text-xl-body mt-6 text-gray-60">{d.intro}</p>
          </Reveal>
          <Stagger as="ul" className="mt-10 grid gap-1">
            {d.features.map((f, i) => {
              const Icon = FEATURE_ICONS[which][i];
              return (
                <StaggerItem as="li" key={f.title} className="flex gap-4 border-t border-gray-20 py-5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gray-5">
                    <Icon className="h-[1.15rem] w-[1.15rem]" strokeWidth={1.6} aria-hidden />
                  </span>
                  <span>
                    <span className="block text-[1.125rem] font-medium">{f.title}</span>
                    <span className="mt-1 block text-[1rem] leading-snug text-gray-60">{f.body}</span>
                  </span>
                </StaggerItem>
              );
            })}
          </Stagger>
          {which === "echo" && (
            <Reveal className="mt-8 rounded-[1.25rem] border border-gray-20 p-5 sm:p-6">
              <p className="text-[1.0625rem] font-medium">{c.echo.limit.title}</p>
              <p className="mt-2 text-[0.9375rem] leading-snug text-gray-60">{c.echo.limit.body}</p>
            </Reveal>
          )}
          <Specs title={d.specsTitle} rows={d.specs} />
        </div>
      </div>
    </section>
  );
}

function Compare({ c }: { c: DevicesCopy }) {
  return (
    <section className="section border-t border-gray-20">
      <div className="container-x">
        <SplitReveal as="h2" text={c.compare.title} className="type-h1 max-w-[48rem]" />
        <Reveal delay={0.1} className="-mx-4 mt-12 overflow-x-auto px-4 md:mt-16">
          <table className="w-full min-w-[40rem] border-collapse text-left">
            <thead>
              <tr>
                <td className="w-[26%]" />
                {(["pulse", "echo"] as const).map((d) => (
                  <th key={d} scope="col" className="w-[37%] pb-6 pr-6 align-bottom font-normal">
                    <span className="flex items-end gap-4">
                      <span className="block h-20">
                        <DeviceDrawing which={d} />
                      </span>
                      <span className="type-h3 pb-1">{c.devices[d].name}</span>
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {c.compare.rows.map(([k, a, b], i) => (
                <tr key={k} className="border-t border-gray-20">
                  <th scope="row" className="py-4 pr-6 align-top text-[0.9375rem] font-normal text-gray-60">
                    {k}
                  </th>
                  <td className={cn("py-4 pr-6 align-top text-[1rem] leading-snug", i === 0 && "font-medium")}>{a}</td>
                  <td className={cn("py-4 pr-6 align-top text-[1rem] leading-snug", i === 0 && "font-medium")}>{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>
      </div>
    </section>
  );
}

/** Raw readings flow into the device's chip and leave as one clean line. */
function EdgeFlow() {
  const reduced = useReducedMotion();
  const [ref, seen] = useSeen<HTMLDivElement>();
  const play = seen && !reduced;
  const dots = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        x: 24 + ((i * 53) % 210),
        y: 112 + Math.sin(i * 1.7) * 42 + Math.cos(i * 3.1) * 16,
        delay: (i * 0.137) % 2.4,
      })),
    [],
  );
  const out = "M372 112C404 112 418 92 446 92S490 128 522 124S576 98 612 104";
  return (
    <div ref={ref} className="w-full">
      <svg viewBox="0 0 640 224" className="h-auto w-full" aria-hidden>
        {dots.map((d, i) =>
          play ? (
            <motion.circle
              key={i}
              r="3.2"
              fill="#8c8988"
              initial={{ cx: d.x, cy: d.y, opacity: 0 }}
              animate={{ cx: [d.x, 288], cy: [d.y, 112], opacity: [0, 0.9, 0.9, 0] }}
              transition={{ duration: 2.4, times: [0, 0.15, 0.8, 1], repeat: Infinity, delay: d.delay, ease: "easeIn" }}
            />
          ) : (
            <circle key={i} cx={d.x} cy={d.y} r="3.2" fill="#8c8988" opacity="0.8" />
          ),
        )}
        {/* The chip */}
        {[0, 1, 2, 3].map((k) => (
          <g key={k} stroke="#070707" strokeWidth="2" strokeLinecap="round">
            <line x1={300 + k * 13} y1="70" x2={300 + k * 13} y2="60" />
            <line x1={300 + k * 13} y1="154" x2={300 + k * 13} y2="164" />
          </g>
        ))}
        <rect x="286" y="70" width="68" height="84" rx="14" fill="#070707" />
        <rect x="302" y="88" width="36" height="48" rx="7" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="1.5" />
        {play ? (
          <motion.circle
            cx="320"
            cy="112"
            r="5"
            fill="var(--color-signal)"
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
          />
        ) : (
          <circle cx="320" cy="112" r="5" fill="var(--color-signal)" />
        )}
        <line x1="354" y1="112" x2="372" y2="112" stroke="#070707" strokeWidth="2.4" strokeLinecap="round" />
        {play ? (
          <motion.path
            d={out}
            fill="none"
            stroke="#070707"
            strokeWidth="2.6"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: [0, 1, 1], opacity: [1, 1, 0] }}
            transition={{ duration: 2.4, times: [0, 0.7, 1], repeat: Infinity, ease: "easeInOut" }}
          />
        ) : (
          <path d={out} fill="none" stroke="#070707" strokeWidth="2.6" strokeLinecap="round" />
        )}
        {play ? (
          <motion.circle
            cx="612"
            cy="104"
            r="5"
            fill="#070707"
            animate={{ opacity: [0, 0, 1, 1, 0] }}
            transition={{ duration: 2.4, times: [0, 0.66, 0.7, 0.9, 1], repeat: Infinity, ease: "linear" }}
          />
        ) : (
          <circle cx="612" cy="104" r="5" fill="#070707" />
        )}
      </svg>
    </div>
  );
}

function Edge({ c }: { c: DevicesCopy }) {
  return (
    <section className="section border-t border-gray-20">
      <div className="container-x grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <SplitReveal as="h2" text={c.edge.title} className="type-h1" />
          <Reveal delay={0.1}>
            <p className="text-xl-body mt-6 text-gray-60">{c.edge.body}</p>
          </Reveal>
        </div>
        <Reveal delay={0.1} className="lg:col-span-7">
          <div className="surface-panel bg-sage-10 px-6 py-10 sm:px-10 md:py-14">
            <EdgeFlow />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Start({ c }: { c: DevicesCopy }) {
  return (
    <section className="section border-t border-gray-20">
      <div className="container-x">
        <SplitReveal as="h2" text={c.start.title} className="type-h1 max-w-[48rem]" />
        <Stagger as="ol" className="mt-12 grid gap-4 md:mt-16 md:grid-cols-3">
          {c.start.steps.map((s, i) => (
            <StaggerItem as="li" key={s.title} className="card flex flex-col bg-gray-5">
              <span
                className={cn(
                  "grid h-11 w-11 place-items-center rounded-full border text-[1rem] font-medium",
                  i === 2 ? "border-ink bg-ink text-white" : "border-ink text-ink",
                )}
              >
                {i + 1}
              </span>
              <h3 className="type-h3 mt-8">{s.title}</h3>
              <p className="mt-2 text-[1rem] leading-snug text-gray-60">{s.body}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

export default function DevicesPage({ lang = "en" }: { lang?: Lang }) {
  const c = DEVICES_COPY[lang];
  return (
    <Layout lang={lang}>
      <PageHero title={c.hero.title} intro={c.hero.intro}>
        <ButtonLink href="#choose">{c.hero.choose}</ButtonLink>
        <ButtonLink href={CAL_URL} variant="outline-lg" target="_blank" rel="noopener noreferrer">
          {c.hero.talk}
        </ButtonLink>
      </PageHero>

      <HeroDevices c={c} />
      <Chooser c={c} />

      <section id="journey" className="scroll-mt-20 bg-gray-5">
        <div className="container-x section">
          <div className="max-w-[48rem]">
            <SplitReveal as="h2" text={c.journey.title} className="type-h1" />
            <Reveal delay={0.1}>
              <p className="text-xl-body mt-6 text-gray-60">{c.journey.intro}</p>
            </Reveal>
          </div>
          <Reveal delay={0.1} className="mt-12 md:mt-16">
            <Journey c={c.journey} lang={lang} />
          </Reveal>
        </div>
      </section>

      <DeviceSection which="pulse" c={c} />
      <DeviceSection which="echo" c={c} />
      <Compare c={c} />
      <Edge c={c} />
      <Start c={c} />

      <section className="pb-24 md:pb-32">
        <div className="container-x">
          <div className="surface-panel relative overflow-hidden bg-ink px-6 py-20 text-center text-white md:py-28">
            <div className="dot-grid pointer-events-none absolute inset-0 opacity-20 mask-fade-b" aria-hidden />
            <div className="relative mx-auto max-w-[46rem]">
              <SplitReveal as="h2" text={c.cta.title} className="type-h1" />
              <Reveal delay={0.1}>
                <p className="text-xl-body mx-auto mt-6 max-w-[34rem] text-white/60">{c.cta.sub}</p>
              </Reveal>
              <Reveal delay={0.18}>
                <div className="mt-9 flex flex-wrap justify-center gap-3">
                  <ButtonLink href={CAL_URL} variant="light-lg" target="_blank" rel="noopener noreferrer">
                    {c.cta.talk}
                  </ButtonLink>
                  <ButtonLink href={lang === "es" ? "/es/outcomes" : "/outcomes"} variant="ghost">
                    {c.cta.outcomes}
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
