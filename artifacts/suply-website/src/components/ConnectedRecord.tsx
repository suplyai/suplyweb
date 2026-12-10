import { forwardRef, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { useLang } from "../i18n/LangContext";
import { cn } from "@/lib/utils";
import { EASE_EXPO, Reveal } from "@/components/site/motion";
import { ConnectedRecordLinks } from "./home/ConnectedRecordLinks";

type Party = { role: string; company: string; action: string; time: string };

const AVATARS = [
  { initial: "A", bg: "bg-sage-20" },
  { initial: "M", bg: "bg-signal-soft" },
  { initial: "O", bg: "bg-gray-10" },
  { initial: "+2", bg: "bg-gray-5", muted: true },
];

const PartyTile = forwardRef<HTMLDivElement, Party & { isActive: boolean; className?: string }>(function PartyTile(
  { role, company, action, time, isActive, className },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cn(
        "relative rounded-2xl border bg-white p-4 transition-[border-color,box-shadow,transform] duration-500 ease-brand md:p-5",
        isActive
          ? "border-sage-40/60 shadow-[0_24px_40px_-28px_rgb(7_7_7/0.45)] motion-safe:-translate-y-0.5"
          : "border-gray-20 shadow-[0_1px_0_rgb(7_7_7/0.03)]",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-gray-50">{role}</span>
        <span className="relative flex h-2 w-2 shrink-0" aria-hidden>
          {isActive && <span className="absolute inset-0 animate-ping-slow rounded-full bg-signal" />}
          <span className={cn("relative h-2 w-2 rounded-full transition-colors duration-500", isActive ? "bg-signal" : "bg-gray-30")} />
        </span>
      </div>
      <p className="mt-3 text-[0.9375rem] font-medium leading-snug tracking-[-0.01em]">{company}</p>
      <p className="mt-1 text-sm leading-snug text-gray-60">{action}</p>
      <p className="mt-3 text-[0.8125rem] tabular-nums text-gray-50">{time}</p>
    </div>
  );
});

const CentralCard = forwardRef<HTMLDivElement, { broadcasting: boolean }>(function CentralCard({ broadcasting }, ref) {
  const { t } = useLang();
  const cr = t.connectedRecord;
  const reduce = useReducedMotion();
  return (
    <div ref={ref} className="relative">
      <AnimatePresence>
        {broadcasting && !reduce && (
          <>
            <motion.div
              key="ring1"
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-[1.5rem] border-[1.5px] border-signal"
              initial={{ opacity: 0.7, scale: 1 }}
              animate={{ opacity: 0, scale: 1.06 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
            />
            <motion.div
              key="ring2"
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-[1.5rem] border border-signal"
              initial={{ opacity: 0.4, scale: 1 }}
              animate={{ opacity: 0, scale: 1.12 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.95, ease: "easeOut", delay: 0.1 }}
            />
          </>
        )}
      </AnimatePresence>
      <div className="relative rounded-[1.5rem] bg-white p-5 shadow-[0_1px_0_rgb(7_7_7/0.04),0_40px_80px_-40px_rgb(7_7_7/0.45)] ring-1 ring-ink/[0.05] md:p-7">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[0.9375rem] font-medium text-gray-60">{cr.signedRecord}</span>
          <span className="flex items-center gap-1.5 rounded-full bg-signal-soft px-2.5 py-1">
            <span className="relative flex h-1.5 w-1.5" aria-hidden>
              <span className="absolute inset-0 animate-ping-slow rounded-full bg-signal-deep" />
              <span className="relative h-1.5 w-1.5 rounded-full bg-signal-deep" />
            </span>
            <span className="text-[0.8125rem] font-medium leading-none text-signal-deep">{cr.live}</span>
          </span>
        </div>

        <p className="mono mt-4 text-[0.8125rem] leading-snug text-gray-50">{cr.missionLine}</p>

        <dl className="mt-5 divide-y divide-gray-20 border-y border-gray-20">
          {[
            { label: cr.whatLabel, answer: cr.whatValue },
            { label: cr.whereLabel, answer: cr.whereValue },
            { label: cr.whoLabel, answer: cr.whoValue },
          ].map(({ label, answer }) => (
            <div key={label} className="grid grid-cols-[4.25rem_minmax(0,1fr)] items-baseline gap-3 py-3">
              <dt className="text-sm text-gray-50">{label}</dt>
              <dd className="text-[0.9375rem] font-medium leading-snug tracking-[-0.01em]">{answer}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-5 flex items-center gap-3">
          <div className="flex -space-x-2" aria-hidden>
            {AVATARS.map((a) => (
              <span
                key={a.initial}
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full border-2 border-white text-[0.6875rem] font-medium",
                  a.bg,
                  a.muted ? "text-gray-50" : "text-ink",
                )}
              >
                {a.initial}
              </span>
            ))}
          </div>
          <span className="text-[0.8125rem] text-gray-60">{cr.partiesAccess}</span>
        </div>
      </div>
    </div>
  );
});

/**
 * One signed record at the centre, the parties around it. The record
 * broadcasts in turn to each party: a pulse runs down the connecting line and
 * that party's card lights up. On small screens the parties follow as a feed.
 */
export function ConnectedRecord() {
  const { t } = useLang();
  const cr = t.connectedRecord;
  const parties: Party[] = cr.parties;

  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [broadcasting, setBroadcasting] = useState(false);
  const tickRef = useRef(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, { amount: 0.2 });

  const stageRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const tileRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (!inView) return;
    let inner: ReturnType<typeof setTimeout> | undefined;
    function fire() {
      setBroadcasting(true);
      inner = setTimeout(() => {
        setBroadcasting(false);
        setActiveIdx(tickRef.current);
        tickRef.current = (tickRef.current + 1) % parties.length;
      }, 500);
    }
    const init = setTimeout(fire, 700);
    const interval = setInterval(fire, 2600);
    return () => {
      clearTimeout(init);
      clearInterval(interval);
      if (inner) clearTimeout(inner);
    };
  }, [inView, parties.length]);

  const left = parties.slice(0, 3);
  const right = parties.slice(3);

  return (
    <div ref={rootRef} className="w-full">
      <Reveal className="surface-panel relative isolate overflow-hidden bg-gray-5 px-3 py-6 sm:px-6 md:px-10 md:py-12 lg:px-12 lg:py-16">
        <div aria-hidden className="dot-grid-ink absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_center,#000_30%,transparent_75%)]" />

        {/* Desktop: parties either side of the record, joined by live lines */}
        <div
          ref={stageRef}
          className="relative hidden grid-cols-[minmax(0,1fr)_minmax(0,23rem)_minmax(0,1fr)] items-center gap-x-20 lg:grid xl:gap-x-28"
        >
          <ConnectedRecordLinks
            stageRef={stageRef}
            cardRef={cardRef}
            tileRefs={tileRefs}
            count={parties.length}
            activeIdx={activeIdx}
          />
          <div className="relative flex flex-col gap-4">
            {left.map((p, i) => (
              <PartyTile
                key={p.company}
                ref={(el) => {
                  tileRefs.current[i] = el;
                }}
                {...p}
                isActive={activeIdx === i}
              />
            ))}
          </div>
          <CentralCard ref={cardRef} broadcasting={broadcasting} />
          <div className="relative flex flex-col gap-4">
            {right.map((p, i) => (
              <PartyTile
                key={p.company}
                ref={(el) => {
                  tileRefs.current[i + 3] = el;
                }}
                {...p}
                isActive={activeIdx === i + 3}
              />
            ))}
          </div>
        </div>

        {/* Mobile and tablet: the record, then the parties as a live feed */}
        <div className="lg:hidden">
          <div className="mx-auto max-w-[26rem]">
            <CentralCard broadcasting={broadcasting} />
          </div>
          <div className="mx-auto mt-6 max-w-[26rem]">
            <div className="flex items-center gap-2 px-1">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-signal" />
              <p className="text-[0.9375rem] font-medium text-gray-60">{cr.partiesLive}</p>
            </div>
            <ul className="mt-3 overflow-hidden rounded-2xl border border-gray-20 bg-white">
              {parties.map((p, i) => {
                const on = activeIdx === i;
                return (
                  <li
                    key={p.company}
                    className={cn(
                      "flex items-start gap-3 border-b border-gray-20 px-4 py-3.5 transition-colors duration-500 last:border-b-0",
                      on && "bg-sage-5",
                    )}
                  >
                    <span className="relative mt-1.5 flex h-2 w-2 shrink-0" aria-hidden>
                      {on && <span className="absolute inset-0 animate-ping-slow rounded-full bg-signal" />}
                      <span className={cn("relative h-2 w-2 rounded-full transition-colors duration-500", on ? "bg-signal" : "bg-gray-30")} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-3">
                        <span className="truncate text-[0.9375rem] font-medium tracking-[-0.01em]">{p.company}</span>
                        <span className="shrink-0 text-[0.8125rem] tabular-nums text-gray-50">{p.time}</span>
                      </span>
                      <span className="mt-0.5 block text-sm leading-snug text-gray-60">
                        <span className="mr-1.5 font-medium text-gray-50">{p.role}</span>
                        {p.action}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </Reveal>

      <motion.p
        className="mt-6 text-center text-sm text-gray-50"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1, ease: EASE_EXPO, delay: 0.2 }}
      >
        {cr.footer}
      </motion.p>
    </div>
  );
}
