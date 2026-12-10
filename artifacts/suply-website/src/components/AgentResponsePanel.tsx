import { useState } from "react";
import { AlertTriangle, Bot, Check, Clock, Copy, Database, MapPin, Snowflake, Sparkles, Terminal } from "lucide-react";
import { useLang } from "../i18n/LangContext";

const LINES = [
  'suply.list_shipments({ risk: "high" })',
  'suply.get_shipment_intelligence("CGMU5754290")',
];
const CODE = LINES.join("\n");
const base = import.meta.env.BASE_URL;

export function AgentResponsePanel() {
  const { t } = useLang();
  const d = t.developer;
  const [state, setState] = useState<"idle" | "ok" | "fail">("idle");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CODE);
      setState("ok");
    } catch {
      setState("fail");
    }
    setTimeout(() => setState("idle"), 2500);
  };

  return (
    <div className="w-full min-w-0">
      <div className="rounded-[16px] border border-suply-white/12 bg-suply-white/[0.04] overflow-hidden">
        <div className="px-5 pt-5">
          <div className="flex items-center justify-between mb-2">
            <span className="flex items-center gap-2 text-[11px] text-suply-white/45 font-mono uppercase tracking-wider">
              <Terminal className="w-3.5 h-3.5" /> {d.codeLabel}
            </span>
            <button
              type="button"
              onClick={copy}
              data-testid="button-copy-agent-commands"
              className="inline-flex items-center gap-1.5 text-[12px] text-suply-white/70 hover:text-suply-white border border-suply-white/15 rounded-[6px] px-2.5 py-1 transition-colors"
            >
              {state === "ok" ? <Check className="w-3.5 h-3.5 text-suply-mint" /> : <Copy className="w-3.5 h-3.5" />}
              {state === "ok" ? d.copied : d.copy}
            </button>
          </div>
          <pre className="rounded-[10px] bg-suply-black/70 border border-suply-white/10 p-4 font-mono text-[13px] leading-[1.7] text-suply-mint whitespace-pre-wrap break-words select-text">{CODE}</pre>
          <p role="status" aria-live="polite" className={`text-[12px] mt-2 min-h-[18px] ${state === "fail" ? "text-[#ff9b8f]" : "text-suply-mint"}`}>
            {state === "fail" ? d.copyFailed : state === "ok" ? d.copied : ""}
          </p>
        </div>

        <div className="px-5 pb-5">
          <div className="flex items-center gap-2 py-3.5 mb-4 border-y border-suply-white/10">
            <Sparkles className="w-4 h-4 text-suply-mint shrink-0" />
            <span className="font-mono text-[11px] tracking-[0.12em] text-suply-white/70">{d.panelLabel}</span>
          </div>
          <p className="flex items-center gap-2 text-[20px] font-semibold text-suply-white mb-4">
            <Bot className="w-5 h-5 text-suply-mint shrink-0" /> {d.summary}
          </p>
          <div className="rounded-[12px] bg-suply-white/[0.06] border border-suply-white/10 p-4 sm:p-5">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-1">
              <span className="font-mono text-[15px] font-semibold text-suply-white">CGMU5754290</span>
              <span className="flex items-center gap-1.5 text-[13px] text-suply-white/60"><Snowflake className="w-3.5 h-3.5" />{d.commodity}</span>
            </div>
            <p className="flex items-center gap-1.5 text-[13px] text-suply-white/60 mb-4">
              <MapPin className="w-3.5 h-3.5 shrink-0" /> {d.status}
            </p>
            <div className="space-y-3 text-[14px] leading-[1.55]">
              <p className="flex gap-2.5"><AlertTriangle className="w-4 h-4 mt-[3px] shrink-0 text-[#ffb36b]" />
                <span className="text-suply-white/80"><b className="font-mono text-[11px] tracking-wider text-[#ffb36b] mr-1.5">{d.riskLabel}</b>{d.risk}</span></p>
              <p className="flex gap-2.5"><Clock className="w-4 h-4 mt-[3px] shrink-0 text-suply-white/50" />
                <span className="text-suply-white/80"><b className="font-mono text-[11px] tracking-wider text-suply-white/50 mr-1.5">{d.etaLabel}</b>{d.eta}</span></p>
              <p className="rounded-[8px] bg-suply-mint/10 border border-suply-mint/25 p-3 text-suply-white/90">
                <b className="font-mono text-[11px] tracking-wider text-suply-mint mr-1.5">{d.recLabel}</b>{d.rec}</p>
            </div>
          </div>
          <p className="flex items-start gap-2 text-[12px] text-suply-white/50 mt-4"><Database className="w-3.5 h-3.5 mt-[2px] shrink-0" />{d.sources}</p>
          <p className="text-[12px] italic text-suply-white/40 mt-1.5">{d.illustrative}</p>
        </div>
      </div>
    </div>
  );
}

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
      <div className="max-w-[1280px] mx-auto mt-12 lg:mt-16 pt-8 border-t border-suply-white/15">
        <p className="font-mono text-[11px] tracking-[0.12em] text-suply-white/50 mb-3">{d.stackLabel}</p>
        <ul className="flex flex-wrap gap-2">
          {stack.map((s) => (
            <li key={s.name} className="flex items-center gap-2 rounded-full border border-suply-white/12 bg-suply-white/[0.04] pl-2 pr-3.5 py-1.5 text-[13px] text-suply-white/80">
              {s.src ? (
                <img src={`${base}${s.src}`} alt="" className="w-5 h-5 rounded-[4px] object-contain bg-suply-white/90 p-[2px]" />
              ) : (
                <Bot className="w-5 h-5 p-[2px] text-suply-white/70" />
              )}
              {s.name}
            </li>
          ))}
        </ul>
        <p className="text-[12px] text-suply-white/45 mt-3">{d.stackNote}</p>
        <a href={`${base}${lang === "es" ? "es/faq" : "faq"}`} className="inline-block mt-3 text-[13px] text-suply-mint underline underline-offset-4 hover:text-suply-white transition-colors">
          {d.integrationFaq}
        </a>
      </div>
  );
}
