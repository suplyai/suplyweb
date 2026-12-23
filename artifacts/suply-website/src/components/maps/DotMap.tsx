import { animate, type AnimationPlaybackControls } from "framer-motion";
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { worldDots } from "@/components/explainers/VoyageMap";
import { fineDots, fineLand, loadFineLand } from "@/lib/mapDots";
import { between, fit, type Pt, type ViewBox } from "@/lib/mercator";
import { WORLD_DOT_COLS, WORLD_DOT_ROWS } from "@/lib/voyageMap";
import { cn } from "@/lib/utils";

/** What the map is showing, for drawing on top of it. */
export interface MapFrame {
  /** A prefix for ids drawn on this map (gradients, clip paths), unique on the page. */
  id: string;
  /** The part of the world on screen, in map units. */
  vb: ViewBox;
  /** Map units per screen pixel: multiply a size in pixels by this to draw it at that size. */
  px: number;
  /** The frame's size in pixels. */
  w: number;
  h: number;
  /** A place's position within the frame, for HTML labels. */
  pos: (p: Pt) => { left: string; top: string };
  /** Whether a place is on screen, with a margin in pixels. */
  shows: (p: Pt, margin?: number) => boolean;
}

const same = (a: ViewBox, b: ViewBox) => a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h;
const grow = (b: ViewBox, k: number): ViewBox => ({ x: b.x - b.w * k, y: b.y - b.h * k, w: b.w * (1 + 2 * k), h: b.h * (1 + 2 * k) });

/**
 * The dotted world map, framed on a part of the world. When `focus` changes the
 * camera glides to it; closing in, the dots keep their size on screen and the
 * land between them fills in. Anything drawn on top comes from `svg` (in map
 * units, inside the same drawing) and `html` (labels, positioned with
 * `frame.pos`). Animations inside pause while the map is off screen, and stay
 * still for visitors who ask for less motion.
 */
export function DotMap({
  focus,
  base,
  aspect = 16 / 9,
  tone = "light",
  detail = false,
  reduced = false,
  duration = 1.3,
  className,
  svg,
  html,
}: {
  focus: ViewBox;
  /** The widest view this map shows, which sets the size of the dots. Defaults to `focus`. */
  base?: ViewBox;
  /** The frame's shape (width over height) before it has been measured. */
  aspect?: number;
  tone?: "light" | "dark";
  /** Fill in the coastline when the camera closes in. */
  detail?: boolean;
  reduced?: boolean;
  duration?: number;
  className?: string;
  svg?: (frame: MapFrame) => ReactNode;
  html?: (frame: MapFrame) => ReactNode;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const boxRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ w: 1000, h: 1000 / aspect });
  const [dots, setDots] = useState("");
  const [onScreen, setOnScreen] = useState(false);
  const visible = useRef(false);
  // The map and everything on it are drawn in the browser: the page's HTML stays small, and nothing moves before the visitor's motion setting is known.
  useEffect(() => setDots(worldDots()), []);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width > 0 && height > 0) setSize((s) => (s.w === width && s.h === height ? s : { w: width, h: height }));
    });
    ro.observe(el);
    const io = new IntersectionObserver(
      ([entry]) => {
        visible.current = entry.isIntersecting;
        setOnScreen(entry.isIntersecting);
      },
      { rootMargin: "120px" },
    );
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  // Moving dots and pulses run only while someone can see them.
  const paused = reduced || !onScreen;
  useEffect(() => {
    const s = svgRef.current;
    if (!s) return;
    if (paused) s.pauseAnimations();
    else s.unpauseAnimations();
  }, [paused]);

  const shape = size.w / size.h;
  const target = fit(focus, shape);
  const [vb, setVb] = useState<ViewBox>(target);
  const shown = useRef<ViewBox>(target);
  const wanted = useRef<ViewBox>(target);
  const move = useRef<AnimationPlaybackControls | null>(null);
  const lastFocus = useRef(focus);
  useEffect(() => {
    const refocused = !same(lastFocus.current, focus);
    lastFocus.current = focus;
    if (same(wanted.current, target)) return;
    wanted.current = target;
    // Glide to a new focus while the map can be seen; a resize, or a change made off screen, takes effect at once.
    // A resize during a glide sends it on to the new frame.
    const glide = !reduced && visible.current && (refocused || move.current !== null);
    if (!glide) {
      move.current?.stop();
      move.current = null;
      shown.current = target;
      setVb(target);
      return;
    }
    move.current?.stop();
    const from = shown.current;
    move.current = animate(0, 1, {
      duration,
      ease: [0.65, 0, 0.35, 1],
      onUpdate: (t) => {
        shown.current = between(from, target, t);
        setVb(shown.current);
      },
      onComplete: () => {
        move.current = null;
      },
    });
    // The target's numbers say everything about it.
  }, [focus.x, focus.y, focus.w, focus.h, target.x, target.y, target.w, target.h, reduced, duration]);
  useEffect(() => () => move.current?.stop(), []);

  const px = vb.w / size.w;
  const wide = fit(base ?? focus, shape);
  const zoom = wide.w / vb.w;
  // Dots half a map unit across at the widest view. Closing in, they grow a little while the land
  // between them fills in, so a coast still reads as land.
  const dotPx = Math.min(Math.max(((0.5 * size.w) / wide.w) * Math.pow(Math.max(zoom, 1), 0.38), 1.1), 6);

  // The coastline in finer dots, for wherever the camera closes in. Kept while it pulls back out, so it fades.
  const [fine, setFine] = useState(fineLand);
  const closesIn = detail && wide.w / target.w > 1.35;
  useEffect(() => {
    if (closesIn && !fine) loadFineLand().then(setFine, () => {});
  }, [closesIn, fine]);
  const [fineBox, setFineBox] = useState<ViewBox | null>(null);
  useEffect(() => {
    if (closesIn) setFineBox(grow(target, 0.25));
  }, [closesIn, target.x, target.y, target.w, target.h]);
  const finePath = useMemo(() => (fine && fineBox ? fineDots(fine, fineBox) : ""), [fine, fineBox]);
  const fineOpacity = Math.min(1, Math.max(0, (zoom - 1.35) / 0.9));

  const frame: MapFrame = {
    id: uid,
    vb,
    px,
    w: size.w,
    h: size.h,
    pos: (p) => ({ left: `${((p.x - vb.x) / vb.w) * 100}%`, top: `${((p.y - vb.y) / vb.h) * 100}%` }),
    shows: (p, margin = 0) =>
      p.x >= vb.x - margin * px && p.x <= vb.x + vb.w + margin * px && p.y >= vb.y - margin * px && p.y <= vb.y + vb.h + margin * px,
  };

  const ink = tone === "dark" ? "#ffffff" : "#070707";
  const wraps = vb.x < 0 || vb.x + vb.w > WORLD_DOT_COLS;
  const rows = WORLD_DOT_ROWS.length;

  return (
    <div ref={boxRef} className={cn("relative overflow-hidden", className)} data-paused={paused ? "" : undefined}>
      <svg
        ref={svgRef}
        viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
        aria-hidden
      >
        {wraps && (
          <defs>
            <clipPath id={`${uid}-w`}>
              <rect x={-400} y={-50} width={399.75} height={rows + 100} />
            </clipPath>
            <clipPath id={`${uid}-e`}>
              <rect x={WORLD_DOT_COLS - 0.25} y={-50} width={400} height={rows + 100} />
            </clipPath>
          </defs>
        )}
        <g
          className="transition-opacity duration-1000"
          style={{ opacity: dots ? 1 : 0 }}
          fill="none"
          stroke={ink}
          strokeOpacity={tone === "dark" ? 0.26 : 0.16}
          strokeWidth={dotPx * px}
          strokeLinecap="round"
        >
          <path d={dots} />
          {wraps && (
            <>
              <g clipPath={`url(#${uid}-w)`}>
                <path d={dots} transform="translate(-180 0)" />
              </g>
              <g clipPath={`url(#${uid}-e)`}>
                <path d={dots} transform="translate(180 0)" />
              </g>
            </>
          )}
          {finePath && fineOpacity > 0 && <path d={finePath} style={{ opacity: fineOpacity }} />}
        </g>
        {dots && svg?.(frame)}
      </svg>
      {dots && html && (
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          {html(frame)}
        </div>
      )}
    </div>
  );
}
