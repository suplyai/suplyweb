import { motion, useInView } from "framer-motion";
import { useEffect, useMemo, useRef } from "react";
import { cn } from "@/lib/utils";
import type { CollectiveCopy, Status } from "./copy";
import { seeded } from "./geo";
import { INK, SIGNAL } from "./marks";

const N = 72;
const C = 200;

interface Node {
  x: number;
  y: number;
  parent: number;
}

/** Shipments joining the network, spiralling out from yours, each linked to the closest that joined before it. */
function network() {
  const rand = seeded(42);
  const nodes: Node[] = [{ x: C, y: C, parent: -1 }];
  const edges: [number, number][] = [];
  for (let i = 1; i < N; i++) {
    const r = 21 * Math.sqrt(i) + (rand() - 0.5) * 8;
    const a = i * 2.39996 + (rand() - 0.5) * 0.3;
    // Rounded, so the server and the browser write the same numbers (their trigonometry can differ in the last digit).
    const p = { x: Math.round((C + Math.cos(a) * r) * 100) / 100, y: Math.round((C + Math.sin(a) * r) * 100) / 100 };
    const near = nodes
      .map((n, j) => ({ j, d: Math.hypot(n.x - p.x, n.y - p.y) }))
      .sort((u, v) => u.d - v.d);
    nodes.push({ ...p, parent: near[0].j });
    edges.push([near[0].j, i]);
    if (i > 5 && near[1]) edges.push([near[1].j, i]);
  }
  return { nodes, edges };
}

/** The way from a shipment back to yours, through the ones it is linked to. */
function chain(nodes: Node[], from: number) {
  const pts: string[] = [];
  for (let i = from; i >= 0; i = nodes[i].parent) {
    pts.push(`${nodes[i].x.toFixed(1)} ${nodes[i].y.toFixed(1)}`);
    if (nodes[i].parent < 0) break;
  }
  return `M${pts.join("L")}`;
}

function NetworkGrowth({ reduced }: { reduced: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  const seen = useInView(ref, { amount: 0.35, once: true });
  const onScreen = useInView(ref, { amount: 0 });
  const { nodes, edges } = useMemo(network, []);
  const sparks = useMemo(() => [N - 1, N - 6, N - 11, N - 17, N - 23, N - 30, N - 38].map((i) => chain(nodes, i)), [nodes]);
  const grown = reduced || seen;
  const step = 0.055;

  useEffect(() => {
    const s = ref.current;
    if (!s) return;
    if (reduced || !onScreen) s.pauseAnimations();
    else s.unpauseAnimations();
  }, [reduced, onScreen]);

  const appear = (i: number, grow = true) =>
    reduced
      ? {}
      : {
          initial: grow ? { opacity: 0, scale: 0.2 } : { opacity: 0 },
          animate: grown ? (grow ? { opacity: 1, scale: 1 } : { opacity: 1 }) : {},
          transition: { delay: 0.2 + i * step, duration: 0.5 },
        };

  return (
    <svg ref={ref} viewBox="0 0 400 400" className="h-full w-full" aria-hidden>
      <defs>
        <radialGradient id="ci-halo">
          <stop offset="0" stopColor="#dbe5db" stopOpacity="0.95" />
          <stop offset="0.6" stopColor="#edf2ed" stopOpacity="0.6" />
          <stop offset="1" stopColor="#edf2ed" stopOpacity="0" />
        </radialGradient>
      </defs>
      <motion.circle
        cx={C}
        cy={C}
        fill="url(#ci-halo)"
        initial={reduced ? false : { r: 30 }}
        animate={{ r: grown ? 200 : 30 }}
        transition={{ delay: 0.2, duration: N * step + 0.6, ease: "easeOut" }}
      />
      <g stroke={INK} strokeOpacity={0.16} strokeWidth={1}>
        {edges.map(([a, b], k) => (
          <motion.line key={k} x1={nodes[a].x} y1={nodes[a].y} x2={nodes[b].x} y2={nodes[b].y} {...appear(b, false)} />
        ))}
      </g>
      <g fill={INK}>
        {nodes.slice(1).map((n, k) => (
          <motion.circle key={k} cx={n.x} cy={n.y} r={3.4} fillOpacity={0.55} style={{ transformBox: "fill-box", transformOrigin: "center" }} {...appear(k + 1)} />
        ))}
      </g>
      <g style={{ opacity: grown ? 1 : 0, transition: `opacity 0.8s ease ${reduced ? 0 : N * step}s` }}>
        {sparks.map((d, i) => (
          <g key={i} fill={SIGNAL}>
            <animateMotion dur="3.2s" begin={`${-i * 0.9}s`} repeatCount="indefinite" path={d} calcMode="spline" keyPoints="0;1" keyTimes="0;1" keySplines="0.4 0 0.6 1" />
            <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.85;1" dur="3.2s" begin={`${-i * 0.9}s`} repeatCount="indefinite" />
            <circle r={3.6} />
          </g>
        ))}
      </g>
      <circle cx={C} cy={C} r={13} fill="#ffffff" />
      <circle cx={C} cy={C} r={11} fill="none" stroke={SIGNAL} strokeWidth={2.5} />
      <circle cx={C} cy={C} r={6} fill={INK} />
    </svg>
  );
}

function StatusPill({ status, label }: { status: Status; label: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[0.8125rem] font-medium leading-tight",
        status === "now" ? "bg-signal-soft text-signal-deep" : "bg-gray-10 text-gray-60",
      )}
    >
      <span aria-hidden className={cn("h-2 w-2 rounded-full", status === "now" ? "bg-signal-deep" : "ring-[1.5px] ring-inset ring-gray-50")} />
      {label}
    </span>
  );
}

/** "Stronger together": the network growing round your shipment, and what it makes possible, with what is available today. */
export function Together({ c, reduced }: { c: CollectiveCopy["together"]; reduced: boolean }) {
  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
      <div className="mx-auto aspect-square w-full max-w-[30rem] lg:col-span-6 lg:max-w-none">
        <NetworkGrowth reduced={reduced} />
      </div>
      <div className="lg:col-span-6">
        <ul className="border-b border-gray-20">
          {c.items.map((item) => (
            <li key={item.title} className="border-t border-gray-20 py-5">
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <h3 className="text-[1.125rem] font-medium leading-snug tracking-[-0.01em] text-ink md:text-[1.25rem]">{item.title}</h3>
                <StatusPill status={item.status} label={c.status[item.status]} />
              </div>
              <p className="mt-2 max-w-[34rem] text-[1rem] leading-[1.6] text-gray-60">{item.body}</p>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[0.875rem] leading-snug text-gray-50">{c.note}</p>
      </div>
    </div>
  );
}
