import React, { useEffect, useRef, useState } from "react";

type Seg = { text: string; color: string };
type ScriptEvent =
  | { type: "char"; char: string; color: string }
  | { type: "newline" }
  | { type: "pause"; ms: number };

function buildScript(): ScriptEvent[] {
  const lines: Array<Seg[] | "newline" | { pause: number }> = [
    [
      { text: "$ ", color: "text-white/30" },
      { text: "curl", color: "text-[#7ee787]" },
      { text: " api.suply.app/api/intelligence/CGMU5754290 \\", color: "text-white/70" },
    ],
    [
      { text: "  -H ", color: "text-white/30" },
      { text: '"Authorization: Bearer sk-suply-••••••••"', color: "text-[#a5d6ff]" },
    ],
    { pause: 420 },
    "newline",
    [{ text: "→ Analyzing cold chain integrity...", color: "text-white/40" }],
    { pause: 500 },
    "newline",
    [{ text: "{", color: "text-white/50" }],
    [
      { text: '  "attention_level"', color: "text-[#a5d6ff]" },
      { text: ": ", color: "text-white/40" },
      { text: '"critical"', color: "text-[#ff7b72]" },
      { text: ",", color: "text-white/40" },
    ],
    [
      { text: '  "shipment"', color: "text-[#a5d6ff]" },
      { text: ": ", color: "text-white/40" },
      { text: '"CGMU5754290 · Avocados · CRMOB → GRPIR"', color: "text-[#a8ff78]" },
      { text: ",", color: "text-white/40" },
    ],
    [{ text: '  "signals"', color: "text-[#a5d6ff]" }, { text: ": [", color: "text-white/40" }],
    [{ text: "    {", color: "text-white/40" }],
    [
      { text: '      "type"', color: "text-[#a5d6ff]" },
      { text: ":     ", color: "text-white/40" },
      { text: '"temperature_excursion"', color: "text-[#ff7b72]" },
      { text: ",", color: "text-white/40" },
    ],
    [
      { text: '      "severity"', color: "text-[#a5d6ff]" },
      { text: ": ", color: "text-white/40" },
      { text: '"high"', color: "text-[#ff7b72]" },
      { text: ",", color: "text-white/40" },
    ],
    [
      { text: '      "label"', color: "text-[#a5d6ff]" },
      { text: ":    ", color: "text-white/40" },
      { text: '"Breach +4.2°C above limit"', color: "text-[#ffa657]" },
      { text: ",", color: "text-white/40" },
    ],
    [
      { text: '      "phase"', color: "text-[#a5d6ff]" },
      { text: ":    ", color: "text-white/40" },
      { text: '"Port dwell · Rotterdam"', color: "text-[#a8ff78]" },
    ],
    [{ text: "    },", color: "text-white/40" }],
    [{ text: "    {", color: "text-white/40" }],
    [
      { text: '      "type"', color: "text-[#a5d6ff]" },
      { text: ":     ", color: "text-white/40" },
      { text: '"shelf_life_risk"', color: "text-[#ff7b72]" },
      { text: ",", color: "text-white/40" },
    ],
    [
      { text: '      "label"', color: "text-[#a5d6ff]" },
      { text: ":    ", color: "text-white/40" },
      { text: '"48h shelf life remaining. ETA slipped 3 days."', color: "text-[#ffa657]" },
    ],
    [{ text: "    }", color: "text-white/40" }],
    [{ text: "  ],", color: "text-white/40" }],
    [
      { text: '  "blurb"', color: "text-[#a5d6ff]" },
      { text: ": ", color: "text-white/40" },
      { text: '"Excursion confirmed. Cargo at risk. Claim pack ready."', color: "text-[#a8ff78]" },
      { text: ",", color: "text-white/40" },
    ],
    [
      { text: '  "claim_pack_ready"', color: "text-[#a5d6ff]" },
      { text: ": ", color: "text-white/40" },
      { text: "true", color: "text-[#79c0ff]" },
    ],
    [{ text: "}", color: "text-white/50" }],
    { pause: 340 },
    "newline",
    [
      { text: "$ ", color: "text-white/30" },
      { text: "curl", color: "text-[#7ee787]" },
      { text: " -X POST api.suply.app/api/report/CGMU5754290/insurance", color: "text-white/70" },
    ],
    { pause: 480 },
    "newline",
    [
      { text: "→ ", color: "text-white/30" },
      { text: "✓ ", color: "text-[#7ee787]" },
      { text: "Insurance evidence report generated.", color: "text-white/60" },
    ],
    [
      { text: "  ", color: "" },
      { text: "echo-insurance-report-CGMU5754290.pdf", color: "text-[#a5d6ff]" },
    ],
    "newline",
  ];

  const events: ScriptEvent[] = [];

  for (const line of lines) {
    if (line === "newline") {
      events.push({ type: "newline" });
      continue;
    }
    if ("pause" in line) {
      events.push({ type: "pause", ms: line.pause });
      continue;
    }
    for (const seg of line as Seg[]) {
      for (const ch of seg.text) {
        events.push({ type: "char", char: ch, color: seg.color });
      }
    }
    events.push({ type: "newline" });
  }

  return events;
}

const SCRIPT = buildScript();

type RenderedChar = { char: string; color: string };
type RenderedLine = RenderedChar[];

export function TerminalTypewriter() {
  const ref = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState<RenderedLine[]>([[]]);
  const [done, setDone] = useState(false);
  const [started, setStarted] = useState(false);
  const eventIdx = useRef(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setStarted(true); obs.disconnect(); } },
      { threshold: 0.3 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;

    function tick() {
      if (eventIdx.current >= SCRIPT.length) {
        setDone(true);
        return;
      }

      const ev = SCRIPT[eventIdx.current];
      eventIdx.current++;

      if (ev.type === "pause") {
        timeoutRef.current = setTimeout(tick, ev.ms);
        return;
      }

      if (ev.type === "newline") {
        setLines(prev => [...prev, []]);
        timeoutRef.current = setTimeout(tick, 28);
        return;
      }

      setLines(prev => {
        const next = prev.map(l => [...l]);
        const last = next[next.length - 1];
        last.push({ char: ev.char, color: ev.color });
        return next;
      });

      const isSpace = ev.char === " ";
      const delay = isSpace ? 6 : 14;
      timeoutRef.current = setTimeout(tick, delay);
    }

    tick();
    return () => { if (timeoutRef.current) clearTimeout(timeoutRef.current); };
  }, [started]);

  return (
    <div ref={ref} className="rounded-[12px] overflow-hidden border border-white/10 font-mono text-[12px] leading-[1.75]">
      <div className="bg-white/5 border-b border-white/10 px-4 py-3 flex items-center gap-2">
        <span className="w-3 h-3 rounded-full bg-white/10" />
        <span className="w-3 h-3 rounded-full bg-white/10" />
        <span className="w-3 h-3 rounded-full bg-white/10" />
        <span className="text-white/30 text-[11px] ml-2 tracking-wider">suply-api</span>
      </div>
      <div className="p-6 min-h-[360px] overflow-hidden">
        {lines.map((line, li) => (
          <div key={li} className="min-h-[1.75em]">
            {line.map((ch, ci) => (
              <span key={ci} className={ch.color}>
                {ch.char}
              </span>
            ))}
            {li === lines.length - 1 && !done && (
              <span className="inline-block w-[7px] h-[13px] bg-white/50 ml-[1px] align-middle animate-pulse" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
