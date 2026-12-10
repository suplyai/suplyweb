import React from "react";
import { motion, AnimatePresence, useInView, useMotionValue, useReducedMotion } from "framer-motion";
import { story } from "./_story";
const useLang = () => ({t: {story, s3: {
  assessLabel: "Assess your cold chain connectivity",
  assessSub: "Free personalised report in 2 minutes",
}}, lang: "en"});

const TAB_DURATION_MS = 12000;

export function ShipmentStory() {
  const { t, lang } = useLang();
  const s = t.story;
  const [active, setActive] = React.useState(0);
  const [outcome, setOutcome] = React.useState(0);
  const [userTouched, setUserTouched] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, { amount: 0.5 });
  const reduceMotion = useReducedMotion();
  const progress = useMotionValue(0);
  const elapsed = React.useRef(0);
  const stage = s.stages[active];
  const stepReveal = {
    hidden: { opacity: 0, y: 8 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduceMotion ? 0 : 0.35 },
    },
  };
  const sequenceReveal = {
    hidden: {},
    visible: {
      transition: {
        delayChildren: reduceMotion ? 0 : 0.1,
        staggerChildren: reduceMotion ? 0 : 0.45,
      },
    },
  };

  // One clock drives both the mint fill and the tab change. Preserve progress
  // offscreen, and exclude time spent in a background browser tab.
  React.useEffect(() => {
    if (userTouched || !inView || reduceMotion) return;
    let frame: number;
    let previous = performance.now();
    const resetClock = () => { previous = performance.now(); };
    const tick = (now: number) => {
      if (!document.hidden) {
        elapsed.current += now - previous;
        progress.set(Math.min(elapsed.current / TAB_DURATION_MS, 1));
        if (elapsed.current >= TAB_DURATION_MS) {
          elapsed.current = 0;
          progress.set(0);
          setActive((i) => (i + 1) % s.stages.length);
          return;
        }
      }
      previous = now;
      frame = requestAnimationFrame(tick);
    };
    document.addEventListener("visibilitychange", resetClock);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", resetClock);
    };
  }, [active, userTouched, inView, reduceMotion, progress, s.stages.length]);

  const selectStage = (i: number) => {
    setUserTouched(true);
    elapsed.current = 0;
    progress.set(1);
    setActive(i);
  };

  React.useEffect(() => {
    const id = setInterval(() => setOutcome((i) => (i + 1) % s.outcomes.length), 2200);
    return () => clearInterval(id);
  }, [s.outcomes.length]);

  return (
    <div className="w-full">
      {/* Stage selector */}
      <div ref={rootRef} className="relative grid grid-cols-1 lg:grid-cols-4 gap-3 lg:gap-6 mb-4 lg:mb-6" role="tablist" aria-label={s.headline}>
        {/* Connecting flow line (desktop) */}
        <div className="hidden lg:block absolute top-1/2 left-[8%] right-[8%] h-px bg-suply-black/15 -z-0 pointer-events-none" aria-hidden="true" />

        {s.stages.map((st, i) => {
          const isActive = active === i;
          return (
            <button
              key={st.num}
              type="button"
              role="tab"
              id={`shipment-story-tab-${i}`}
              aria-selected={isActive}
              aria-controls="shipment-story-panel"
              onClick={() => selectStage(i)}
              className={`relative z-10 overflow-hidden flex items-center gap-4 text-left rounded-[14px] border px-5 py-4 lg:px-6 lg:py-5 cursor-pointer transition-all duration-300 ${
                isActive
                  ? "bg-suply-white border-suply-mint text-suply-black"
                  : "bg-suply-white border-suply-black/10 text-suply-black hover:border-suply-black/40"
              }`}
            >
              {isActive && (
                <motion.span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 origin-left bg-suply-mint"
                  style={{ scaleX: userTouched || reduceMotion ? 1 : progress }}
                />
              )}
              <span
                aria-hidden="true"
                className={`relative z-10 flex items-center justify-center shrink-0 w-9 h-9 rounded-full font-display text-[14px] border transition-colors duration-300 ${
                  isActive ? "bg-suply-black text-suply-white border-suply-black" : "border-suply-black/20 text-suply-black/50"
                }`}
              />
              <span className="relative z-10 min-w-0">
                <span className="block font-display font-extrabold uppercase text-[18px] lg:text-[21px] leading-[1.1]">
                  {st.tab}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Detail panel */}
      <div
        id="shipment-story-panel"
        role="tabpanel"
        aria-labelledby={`shipment-story-tab-${active}`}
        className="rounded-[16px] bg-suply-mint text-suply-black p-8 lg:p-12 mb-14 lg:mb-20 overflow-hidden"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active}
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: reduceMotion ? 1 : 0, y: reduceMotion ? 0 : -8 }}
            transition={{ duration: reduceMotion ? 0 : 0.25, ease: [0.4, 0, 0.2, 1] }}
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
              {/* Left: framing */}
              <div className="lg:col-span-5">
                <h3 className="font-display font-extrabold uppercase text-[26px] lg:text-[34px] leading-[1.05] mb-4">
                  {stage.title}
                </h3>
                <p className="text-suply-black/70 text-[15px] lg:text-[16px] leading-[1.65] mb-6 max-w-[420px]">
                  {stage.short}
                </p>
                <p className="font-sans font-semibold text-[16px] lg:text-[17px] text-suply-black border-t border-suply-black/15 pt-5 max-w-[420px] mb-8">
                  {stage.takeaway}
                </p>
                <div className="flex flex-wrap gap-2">
                  {stage.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center bg-suply-black/10 text-suply-black/70 text-[12px] px-3 py-1.5 rounded-full leading-none"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Right: the story chain */}
              <motion.div
                className="lg:col-span-7"
                initial={reduceMotion ? false : "hidden"}
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                variants={sequenceReveal}
              >
                <span className="block font-display text-[12px] tracking-[0.12em] text-suply-black/50 mb-5">
                  {stage.chainLabel}
                </span>
                {active === 2 ? (
                  <div className="max-w-[480px] space-y-3">
                    {stage.chain.map((insight, j) => (
                      <motion.div
                        key={insight}
                        variants={stepReveal}
                        className={`rounded-[12px] px-5 py-3.5 ${
                          j === stage.chain.length - 1
                            ? "bg-suply-black text-suply-white"
                            : j === 0 || j === stage.chain.length - 2
                              ? "bg-suply-white text-suply-black"
                              : "bg-suply-black/10 text-suply-black/80"
                        }`}
                      >
                        <p className="flex items-center gap-3 font-sans text-[15px] font-medium leading-[1.4]">
                          {(j === 2 || j === 3) && (
                            <img
                              src={j === 2 ? "/__mockup/images/maersk-favicon.png" : "/__mockup/images/msc-favicon.png"}
                              alt=""
                              className="w-7 h-7 shrink-0 object-contain"
                            />
                          )}
                          {insight}
                        </p>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                <div>
                  {stage.chain.map((step, j) => {
                    const isFirst = j === 0;
                    const isLast = j === stage.chain.length - 1;
                    const isPivot = active === 1 && j === 2;
                    return (
                      <motion.div key={step} variants={stepReveal} className="flex items-stretch gap-4 max-w-[480px]">
                        {/* Timeline rail */}
                        <div className="relative w-6 shrink-0 flex justify-center" aria-hidden="true">
                          {/* spine segments */}
                          {!isFirst && (
                            <span className="absolute top-0 bottom-1/2 w-[2px] bg-suply-black/30" />
                          )}
                          {!isLast && (
                            <span className="absolute top-1/2 bottom-0 w-[2px] bg-suply-black/30" />
                          )}
                          {/* flow chevron between nodes */}
                          {!isLast && (
                            <svg
                              width="10"
                              height="6"
                              viewBox="0 0 10 6"
                              fill="none"
                              className="absolute left-1/2 -translate-x-1/2 bottom-[-3px] z-10 text-suply-black/40"
                            >
                              <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          )}
                          {/* node */}
                          <span
                            className={`absolute top-1/2 -translate-y-1/2 rounded-full ${
                              isLast
                                ? "w-[16px] h-[16px] bg-suply-black ring-4 ring-suply-black/15"
                                : isPivot
                                  ? "w-[14px] h-[14px] bg-suply-white border-[3px] border-suply-black"
                                  : "w-[12px] h-[12px] bg-suply-mint border-2 border-suply-black/60"
                            }`}
                          />
                        </div>
                        {/* Card */}
                        <div
                          className={`flex-1 min-w-0 flex items-center rounded-[12px] border px-5 py-3.5 ${
                            isFirst ? "" : "mt-2.5"
                          } ${isLast ? "" : "mb-2.5"} ${
                            isPivot
                              ? "border-suply-white bg-suply-white text-suply-black"
                              : isLast
                                ? "border-suply-black bg-suply-black text-suply-white"
                                : "border-transparent bg-suply-black/10 text-suply-black/80"
                          }`}
                        >
                          <span className="text-[15px] font-sans font-medium leading-[1.4]">{step}</span>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
                )}
              </motion.div>
            </div>

          </motion.div>
        </AnimatePresence>
      </div>

      {/* Rotating outcomes */}
      <div className="relative overflow-hidden rounded-[16px] bg-suply-white border border-suply-black/10 px-8 py-14 lg:px-12 lg:py-24 flex flex-col items-center text-center">
        <div className="absolute inset-0 bg-[url('/__mockup/images/outcome_bg.webp')] bg-cover bg-center" aria-hidden="true" />
        <span className="relative font-display text-[12px] lg:text-[13px] tracking-[0.18em] text-suply-white/60 mb-5 lg:mb-7">
          {s.outcomesLabel}
        </span>
        <div
          className="relative overflow-hidden w-full mb-9 lg:mb-12 h-[2.3em] lg:h-[1.15em] flex items-center justify-center"
          style={{ fontSize: "clamp(34px, 9vw, 76px)" }}
          aria-live="polite"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={s.outcomes[outcome]}
              className="block w-full text-center font-display font-extrabold uppercase leading-[1.1] text-suply-white whitespace-normal lg:whitespace-nowrap"
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: "0%", opacity: 1 }}
              exit={{ y: "-100%", opacity: 0 }}
              transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
            >
              {s.outcomes[outcome]}
            </motion.span>
          </AnimatePresence>
        </div>
        <a
              href="#"
              onClick={(event) => event.preventDefault()}
              className="relative flex flex-col items-center text-center gap-3 px-6 py-5 lg:inline-flex lg:flex-row lg:items-center lg:text-left lg:gap-3 lg:px-4 lg:py-3.5 bg-suply-black text-suply-white rounded-[12px] hover:bg-suply-black/85 transition-colors group w-full max-w-[340px] lg:w-auto lg:max-w-fit"
            >
              <div className="w-9 h-9 lg:w-8 lg:h-8 rounded-[8px] bg-suply-white/15 flex items-center justify-center shrink-0">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M2 13L6 9M6 9L8 11L13 4" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="12" cy="4" r="1.5" fill="#ffffff" />
                </svg>
              </div>
              <div className="text-center lg:text-left">
                <p className="font-sans font-semibold text-[14px] text-suply-white leading-snug lg:leading-none mb-1 lg:mb-0.5">{t.s3.assessLabel}</p>
                <p className="font-sans text-[12px] text-suply-white/60 leading-snug lg:leading-none">{t.s3.assessSub}</p>
              </div>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="hidden lg:block ml-2 text-suply-white/40 group-hover:text-suply-white/80 transition-colors">
                <path d="M3 11L11 3M11 3H6M11 3V8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
      </div>
    </div>
  );
}
