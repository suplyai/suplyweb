import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { DOT_COLS, DOT_LAT_TOP, DOT_ROWS, DOT_STEP } from "@/lib/worldDots";

type LonLat = [number, number];
export type Lane = { from: LonLat; to: LonLat; duration?: number };
type View = { lonMin: number; lonMax: number; latTop: number; latBot: number };

/* Cold chain lanes Suply customers run, drawn as arcs with cargo moving along them. */
export const DEFAULT_LANES: Lane[] = [
  { from: [-77.1, -12.0], to: [4.4, 51.9] }, // Callao to Rotterdam
  { from: [-71.6, -33.0], to: [-75.2, 39.9] }, // San Antonio to Philadelphia
  { from: [36.8, -1.3], to: [4.9, 52.3], duration: 5200 }, // Nairobi to Amsterdam
  { from: [-74.1, 4.7], to: [-80.2, 25.8], duration: 4200 }, // Bogotá to Miami
  { from: [-46.3, -23.9], to: [-0.1, 51.5] }, // Santos to London
  { from: [18.4, -33.9], to: [12.6, 55.7] }, // Cape Town to Copenhagen
  { from: [39.7, -4.0], to: [55.3, 25.3], duration: 4600 }, // Mombasa to Dubai
  { from: [-79.9, -2.2], to: [-118.2, 34.0], duration: 5600 }, // Guayaquil to Los Angeles
];

const FULL: View = { lonMin: -180, lonMax: 180, latTop: DOT_LAT_TOP, latBot: -58 };

type Pt = { x: number; y: number };

function bezier(a: Pt, c: Pt, b: Pt, t: number): Pt {
  const u = 1 - t;
  return { x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y };
}

/**
 * A dotted world map on canvas with animated trade lanes. Purely decorative:
 * it is hidden from assistive technology, pauses off screen, and draws a
 * still frame when the visitor prefers reduced motion.
 */
export function WorldMap({
  tone = "dark",
  lanes = DEFAULT_LANES,
  view = FULL,
  className,
  dotScale = 0.3,
}: {
  tone?: "dark" | "light";
  lanes?: Lane[];
  view?: View;
  className?: string;
  dotScale?: number;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dark = tone === "dark";
    const dotColour = dark ? "rgba(255,255,255,0.16)" : "rgba(7,7,7,0.13)";
    const laneColour = dark ? "rgba(255,255,255,0.16)" : "rgba(7,7,7,0.14)";
    const accent = dark ? "69,237,125" : "12,122,61";

    let w = 0;
    let h = 0;
    let dpr = 1;
    let scale = 1;
    let ox = 0;
    let oy = 0;
    const dots = document.createElement("canvas");
    let raf = 0;
    let visible = false;
    const start = performance.now();

    const project = ([lon, lat]: LonLat): Pt => ({ x: ox + (lon - view.lonMin) * scale, y: oy + (view.latTop - lat) * scale });

    const layout = () => {
      const r = wrap.getBoundingClientRect();
      w = Math.max(1, r.width);
      h = Math.max(1, r.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      // Cover: fill the box with the view, centred.
      const vw = view.lonMax - view.lonMin;
      const vh = view.latTop - view.latBot;
      scale = Math.max(w / vw, h / vh);
      ox = (w - vw * scale) / 2;
      oy = (h - vh * scale) / 2;

      dots.width = canvas.width;
      dots.height = canvas.height;
      const d = dots.getContext("2d");
      if (!d) return;
      d.setTransform(dpr, 0, 0, dpr, 0, 0);
      d.clearRect(0, 0, w, h);
      d.fillStyle = dotColour;
      const radius = Math.max(0.6, DOT_STEP * scale * dotScale);
      for (let row = 0; row < DOT_ROWS.length; row++) {
        const hex = DOT_ROWS[row];
        const lat = DOT_LAT_TOP - (row + 0.5) * DOT_STEP;
        const off = row % 2 ? DOT_STEP / 2 : 0;
        for (let c = 0; c < DOT_COLS; c++) {
          const nib = parseInt(hex[c >> 2], 16);
          if (!((nib >> (3 - (c & 3))) & 1)) continue;
          let lon = -180 + (c + 0.5) * DOT_STEP + off;
          if (lon > 180) lon -= 360;
          if (lon < view.lonMin - 2 || lon > view.lonMax + 2) continue;
          const p = project([lon, lat]);
          d.beginPath();
          d.arc(p.x, p.y, radius, 0, Math.PI * 2);
          d.fill();
        }
      }
    };

    const arcs = () =>
      lanes.map((lane) => {
        const a = project(lane.from);
        const b = project(lane.to);
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);
        // Lift the control point perpendicular to the chord, always upwards.
        let nx = -dy / dist;
        let ny = dx / dist;
        if (ny > 0) {
          nx = -nx;
          ny = -ny;
        }
        const lift = dist * 0.28;
        const c = { x: (a.x + b.x) / 2 + nx * lift, y: (a.y + b.y) / 2 + ny * lift };
        return { a, b, c, duration: lane.duration ?? 6500 };
      });

    const draw = (now: number) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(dots, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const list = arcs();
      const elapsed = now - start;
      list.forEach((arc, i) => {
        // Lane
        ctx.beginPath();
        ctx.moveTo(arc.a.x, arc.a.y);
        ctx.quadraticCurveTo(arc.c.x, arc.c.y, arc.b.x, arc.b.y);
        ctx.strokeStyle = laneColour;
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 4]);
        ctx.stroke();
        ctx.setLineDash([]);

        const t = reduced ? 0.62 : ((elapsed / arc.duration + i * 0.37) % 1);
        // Trail
        const trail = 0.22;
        const steps = 18;
        for (let s = 0; s < steps; s++) {
          const t0 = t - trail + (trail * s) / steps;
          const t1 = t - trail + (trail * (s + 1)) / steps;
          if (t1 <= 0) continue;
          const p0 = bezier(arc.a, arc.c, arc.b, Math.max(0, t0));
          const p1 = bezier(arc.a, arc.c, arc.b, Math.max(0, t1));
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = `rgba(${accent},${((s + 1) / steps) * 0.9})`;
          ctx.lineWidth = 1.6;
          ctx.lineCap = "round";
          ctx.stroke();
        }
        const head = bezier(arc.a, arc.c, arc.b, t);
        const glow = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, 9);
        glow.addColorStop(0, `rgba(${accent},0.55)`);
        glow.addColorStop(1, `rgba(${accent},0)`);
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(head.x, head.y, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = dark ? "#fff" : "#070707";
        ctx.beginPath();
        ctx.arc(head.x, head.y, 2.2, 0, Math.PI * 2);
        ctx.fill();

        // Endpoints, with a ring that pulses as cargo arrives.
        [arc.a, arc.b].forEach((p, end) => {
          ctx.fillStyle = `rgba(${accent},1)`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 2.6, 0, Math.PI * 2);
          ctx.fill();
          if (end === 1 && !reduced) {
            const k = t;
            if (k > 0.85 || k < 0.15) {
              const phase = k > 0.85 ? (k - 0.85) / 0.3 : (k + 0.15) / 0.3;
              ctx.strokeStyle = `rgba(${accent},${0.6 * (1 - phase)})`;
              ctx.lineWidth = 1.2;
              ctx.beginPath();
              ctx.arc(p.x, p.y, 3 + phase * 12, 0, Math.PI * 2);
              ctx.stroke();
            }
          }
        });
      });
    };

    const loop = (now: number) => {
      draw(now);
      if (visible && !reduced) raf = requestAnimationFrame(loop);
    };

    layout();
    draw(performance.now());

    const ro = new ResizeObserver(() => {
      layout();
      draw(performance.now());
    });
    ro.observe(wrap);
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        cancelAnimationFrame(raf);
        if (visible && !reduced) raf = requestAnimationFrame(loop);
      },
      { rootMargin: "100px" },
    );
    io.observe(wrap);
    return () => {
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [tone, lanes, view, dotScale]);

  return (
    <div ref={wrapRef} className={cn("relative overflow-hidden", className)} aria-hidden="true">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
