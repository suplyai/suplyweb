import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion, type Variants } from "framer-motion";
import { AlertTriangle, Bot, Check, Clock, Copy, Database, MapPin, Snowflake, Sparkles, Terminal } from "lucide-react";
import { useLang } from "../i18n/LangContext";
import { cn } from "@/lib/utils";
import { EASE } from "@/components/site/motion";
import { Arrow } from "@/components/site/primitives";
import { stripArrow } from "@/components/site/Layout";
import "./home/agent-response-panel.css";

const LINES = [
  'suply.list_shipments({ risk: "high" })',
  'suply.get_shipment_intelligence("CGMU5754290")',
];
const CODE = LINES.join("\n");
const base = import.meta.env.BASE_URL;

/* Light syntax colouring for the two tool calls. */
type Token = { text: string; cls: string };
const TOKENS: Token[] = (() => {
  const out: Token[] = [];
  const re = /("[^"]*")|(\bsuply\b)|(\.[a-z_]+)|([a-z_]+(?=:))|([(){}:,.])|(\s+)|([^\s"(){}:,.]+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(CODE))) {
    const [text, str, ns, fn, key, punct] = m;
    const cls = str
      ? "text-sage-30"
      : ns
        ? "text-white/45"
        : fn
          ? "text-white"
          : key
            ? "text-white/70"
            : punct
              ? "text-white/35"
              : "text-white/85";
    out.push({ text, cls });
  }
  return out;
})();

function TypedCode({ chars }: { chars: number }) {
  let budget = chars;
  return (
    <>
      {TOKENS.map((tk, i) => {
        if (budget <= 0) return null;
        const text = tk.text.slice(0, budget);
        budget -= tk.text.length;
        return (
          <span key={i} className={tk.cls}>
            {text}
          </span>
        );
      })}
    </>
  );
}

type Phase = "done" | "waiting" | "typing" | "thinking";

const responseParent: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09 } },
};
const responseChild: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};

/**
 * The agent panel on the AI integration section: the tool calls type out when
 * the panel comes into view, the agent "thinks", then its answer arrives line
 * by line. Server-rendered and reduced-motion output show everything at once.
 */
export function AgentResponsePanel() {
  const { t } = useLang();
  const d = t.developer;
  const [state, setState] = useState<"idle" | "ok" | "fail">("idle");
  const reduce = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const inView = useInView(panelRef, { once: true, amount: 0.3 });
  const [phase, setPhase] = useState<Phase>("done");
  const [chars, setChars] = useState(CODE.length);

  // Hide the answer until the panel is seen (this runs after hydration, so the
  // prerendered page still carries the full text).
  useEffect(() => {
    if (reduce) return;
    setPhase("waiting");
    setChars(0);
  }, [reduce]);

  useEffect(() => {
    if (reduce || !inView) return;
    setPhase("typing");
    let n = 0;
    let timer: ReturnType<typeof setTimeout>;
    const step = () => {
      n += 1;
      setChars(n);
      if (n >= CODE.length) {
        setPhase("thinking");
        timer = setTimeout(() => setPhase("done"), 900);
        return;
      }
      timer = setTimeout(step, CODE[n - 1] === "\n" ? 380 : 26 + Math.random() * 30);
    };
    timer = setTimeout(step, 450);
    return () => clearTimeout(timer);
  }, [inView, reduce]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CODE);
      setState("ok");
    } catch {
      setState("fail");
    }
    setTimeout(() => setState("idle"), 2500);
  };

  const showAnswer = phase === "done";
  const typing = phase === "typing" || phase === "waiting";

  return (
    <div ref={panelRef} className="w-full min-w-0">
      <div className="overflow-hidden rounded-[1.5rem] border border-white/10 bg-gray-100 shadow-[0_50px_90px_-50px_rgb(0_0_0/0.9)]">
        {/* Window bar */}
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] py-2.5 pl-4 pr-2.5 md:pl-5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="hidden gap-1.5 sm:flex" aria-hidden>
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            </span>
            <span className="mono flex min-w-0 items-center gap-2 truncate text-xs text-white/55">
              <Terminal className="h-3.5 w-3.5 shrink-0" aria-hidden /> {d.codeLabel}
            </span>
          </div>
          <button
            type="button"
            onClick={copy}
            data-testid="button-copy-agent-commands"
            className="relative inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-white/15 px-3.5 text-xs text-white/75 transition-colors duration-300 after:absolute after:-inset-1 after:content-[''] hover:border-white/40 hover:text-white"
          >
            {state === "ok" ? <Check className="h-3.5 w-3.5 text-signal" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
            {state === "ok" ? d.copied : d.copy}
          </button>
        </div>

        {/* Tool calls */}
        <div className="px-4 pt-4 md:px-5 md:pt-5">
          <pre className="mono min-h-[5.75rem] select-text whitespace-pre-wrap break-words rounded-xl border border-white/[0.06] bg-ink/80 p-4 text-[0.8125rem] leading-[1.75] text-white/85 md:min-h-[6rem]">
            <span className="mr-2 select-none text-white/25" aria-hidden>
              &gt;
            </span>
            <TypedCode chars={chars} />
            {typing && (
              <span
                aria-hidden
                className="agent-panel-caret ml-px inline-block h-[1.05em] w-[0.5em] translate-y-[0.18em] bg-signal"
              />
            )}
          </pre>
          <p
            role="status"
            aria-live="polite"
            className={cn("mt-2 min-h-[1.125rem] text-xs", state === "fail" ? "text-error" : "text-signal")}
          >
            {state === "fail" ? d.copyFailed : state === "ok" ? d.copied : ""}
          </p>
        </div>

        {/* Agent response */}
        <div className="px-4 pb-5 md:px-5 md:pb-6">
          <div className="mt-1 flex items-center gap-2 border-y border-white/[0.08] py-3">
            <Sparkles className={cn("h-4 w-4 shrink-0 text-signal", phase === "thinking" && "motion-safe:animate-pulse")} aria-hidden />
            <span className={cn("text-sm text-white/65", phase === "thinking" && "agent-panel-shimmer")}>
              {d.panelLabel}
            </span>
          </div>

          <motion.div
            variants={responseParent}
            initial={false}
            animate={showAnswer ? "show" : "hidden"}
            aria-busy={!showAnswer}
          >
            <motion.p variants={responseChild} className="mt-5 flex items-center gap-2.5 text-xl tracking-[-0.02em] text-white">
              <Bot className="h-5 w-5 shrink-0 text-white/60" aria-hidden /> {d.summary}
            </motion.p>

            <motion.div variants={responseChild} className="mt-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4 sm:p-5">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="mono text-[0.9375rem] text-white">CGMU5754290</span>
                <span className="flex items-center gap-1.5 text-[0.8125rem] text-white/60">
                  <Snowflake className="h-3.5 w-3.5" aria-hidden />
                  {d.commodity}
                </span>
              </div>
              <p className="mt-1 flex items-center gap-1.5 text-[0.8125rem] text-white/60">
                <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden /> {d.status}
              </p>
              <div className="mt-4 space-y-3 text-sm leading-[1.55]">
                <p className="flex gap-2.5">
                  <AlertTriangle className="mt-[3px] h-4 w-4 shrink-0 text-warning" aria-hidden />
                  <span className="text-white/80">
                    <b className="mr-1.5 font-medium text-warning">{d.riskLabel}</b>
                    {d.risk}
                  </span>
                </p>
                <p className="flex gap-2.5">
                  <Clock className="mt-[3px] h-4 w-4 shrink-0 text-white/45" aria-hidden />
                  <span className="text-white/80">
                    <b className="mr-1.5 font-medium text-white">{d.etaLabel}</b>
                    {d.eta}
                  </span>
                </p>
                <p className="rounded-xl border border-white/10 bg-white/[0.05] p-3.5 text-white/90">
                  <b className="mr-1.5 inline-flex items-center gap-1.5 font-medium text-signal">
                    <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-signal" />
                    {d.recLabel}
                  </b>
                  {d.rec}
                </p>
              </div>
            </motion.div>

            <motion.p variants={responseChild} className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-white/50">
              <Database className="mt-[2px] h-3.5 w-3.5 shrink-0" aria-hidden />
              {d.sources}
            </motion.p>
            <motion.p variants={responseChild} className="mt-1.5 text-xs italic text-white/40">
              {d.illustrative}
            </motion.p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

/** The integrations strip under the AI section: a hairline logo wall, the note and the FAQ link. */
export function AiStackStrip() {
  const { t, lang } = useLang();
  const d = t.developer;
  const stack = [
    { name: "ChatGPT", src: "integration-icons/chatgpt.png" },
    { name: "Claude", src: "integration-icons/claude.png" },
    { name: "Microsoft Copilot", src: "integration-icons/copilot.jpg" },
    { name: "SAP", src: "integration-icons/sap.png" },
    { name: "Snowflake", src: "integration-icons/snowflake.png" },
    { name: d.ownAgents, src: null },
  ];
  return (
    <div className="mt-16 border-t border-white/12 pt-10 md:mt-24 md:pt-12">
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between md:gap-8">
        <h3 className="type-h4 text-white">{d.stackLabel}</h3>
        <p className="text-[0.9375rem] text-white/60">{d.stackNote}</p>
      </div>
      <ul className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-3 lg:grid-cols-6">
        {stack.map((s) => (
          <li
            key={s.name}
            className="group flex min-h-[5.5rem] items-center justify-center gap-3 bg-ink px-4 py-5 text-center text-[0.9375rem] text-white/70 transition-colors duration-500 ease-brand hover:bg-gray-100 hover:text-white md:min-h-[7rem]"
          >
            {s.src ? (
              <img
                src={`${base}${s.src}`}
                alt=""
                loading="lazy"
                decoding="async"
                className="h-8 w-8 shrink-0 rounded-lg bg-white object-contain p-1 opacity-80 grayscale transition-[filter,opacity] duration-500 ease-brand group-hover:opacity-100 group-hover:grayscale-0"
              />
            ) : (
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/20">
                <Bot className="h-4 w-4 text-white/70" aria-hidden />
              </span>
            )}
            <span className="text-left leading-tight">{s.name}</span>
          </li>
        ))}
      </ul>
      <a
        href={`${base}${lang === "es" ? "es/faq" : "faq"}`}
        className="link-draw mt-6 inline-flex items-center gap-2 py-1 text-sm text-white"
      >
        {stripArrow(d.integrationFaq)}
        <Arrow className="h-3.5 w-3.5 text-signal" />
      </a>
    </div>
  );
}
