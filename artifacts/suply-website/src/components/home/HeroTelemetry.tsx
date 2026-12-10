import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { EASE, EASE_EXPO } from "@/components/site/motion";

/* Floating product UI over the hero photograph. Decorative, built from the
   page's own copy: the connected record's signals and an excursion trace. */

function Float({ children, delay = 0, drift = 8 }: { children: React.ReactNode; delay?: number; drift?: number }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 28, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 1.1, ease: EASE_EXPO, delay: 0.6 + delay }}
    >
      <motion.div
        animate={reduced ? undefined : { y: [0, -drift, 0] }}
        transition={{ duration: 7 + delay * 2, repeat: Infinity, ease: "easeInOut" }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

export function RecordCard({ label, signals }: { label: string; signals: string[] }) {
  const reduced = useReducedMotion();
  const [done, setDone] = useState(signals.length);
  useEffect(() => {
    if (reduced) return;
    setDone(0);
    let n = 0;
    const id = window.setInterval(() => {
      n = (n + 1) % (signals.length + 3);
      setDone(Math.min(n, signals.length));
    }, 900);
    return () => window.clearInterval(id);
  }, [reduced, signals.length]);

  return (
    <Float>
      <div className="w-[19rem] rounded-[1.25rem] bg-white/90 p-4 text-ink shadow-[0_30px_60px_-25px_rgba(7,7,7,0.55)] backdrop-blur-xl" aria-hidden="true">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-[0.9375rem] font-medium text-ink">{label}</span>
        </div>
        <ul className="flex flex-col gap-1.5">
          {signals.map((s, i) => {
            const on = i < done;
            return (
              <li key={s} className="flex items-center gap-2.5 rounded-[0.75rem] bg-gray-5 px-3 py-2 text-[0.875rem]">
                <span
                  className={`grid h-4 w-4 place-items-center rounded-full transition-colors duration-500 ${on ? "bg-ink" : "bg-gray-20"}`}
                >
                  <svg viewBox="0 0 12 12" className={`h-2.5 w-2.5 transition-opacity duration-300 ${on ? "opacity-100" : "opacity-0"}`} fill="none">
                    <path d="M2.5 6.2 5 8.6 9.6 3.6" stroke="#45ed7d" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <span className={on ? "text-ink" : "text-gray-50"}>{s}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </Float>
  );
}

const TRACE =
  "M0 52 C 18 50, 30 54, 46 51 S 74 47, 90 49 S 116 55, 132 50 S 150 30, 162 18 S 178 14, 186 26 S 200 47, 214 50 S 246 52, 262 49 S 290 51, 300 50";

export function TraceCard({ label, caption, live }: { label: string; caption: string; live: string }) {
  const reduced = useReducedMotion();
  return (
    <Float delay={0.25} drift={10}>
      <div className="w-[21rem] rounded-[1.25rem] bg-ink/80 p-4 text-white shadow-[0_30px_60px_-25px_rgba(7,7,7,0.7)] backdrop-blur-xl ring-1 ring-white/10" aria-hidden="true">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[0.9375rem] font-medium text-white">{label}</span>
          <span className="flex items-center gap-1.5 text-[0.8125rem] text-white/60">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-signal" />
            </span>
            {live}
          </span>
        </div>
        <svg viewBox="0 0 300 70" className="h-[4.5rem] w-full overflow-visible">
          <rect x="0" y="34" width="300" height="24" fill="rgba(69,237,125,0.08)" />
          <line x1="0" x2="300" y1="34" y2="34" stroke="rgba(255,255,255,0.25)" strokeDasharray="3 4" />
          <rect x="146" y="8" width="52" height="56" rx="6" fill="rgba(255,115,115,0.12)" />
          <motion.path
            d={TRACE}
            fill="none"
            stroke="#fff"
            strokeWidth="1.8"
            strokeLinecap="round"
            initial={reduced ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 2.4, ease: EASE, delay: 1 }}
          />
          <motion.circle
            cx="162"
            cy="18"
            r="4"
            fill="#ff7373"
            initial={reduced ? false : { scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, delay: 2.4 }}
          />
        </svg>
        <p className="mt-2 text-[0.875rem] leading-[1.45] text-white/85">{caption}</p>
      </div>
    </Float>
  );
}
