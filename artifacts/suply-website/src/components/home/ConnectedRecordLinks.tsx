import { useEffect, useState, type RefObject } from "react";
import { motion, useReducedMotion } from "framer-motion";

type Link = { d: string; tile: { x: number; y: number }; card: { x: number; y: number } };

/**
 * The lines joining the ConnectedRecord card to each party, drawn in an SVG
 * laid over the stage. Positions are measured after mount (and on resize), so
 * nothing here renders on the server. The active line carries a pulse from the
 * record out to the party.
 */
export function ConnectedRecordLinks({
  stageRef,
  cardRef,
  tileRefs,
  count,
  activeIdx,
}: {
  stageRef: RefObject<HTMLDivElement | null>;
  cardRef: RefObject<HTMLDivElement | null>;
  tileRefs: RefObject<(HTMLDivElement | null)[]>;
  count: number;
  activeIdx: number | null;
}) {
  const reduce = useReducedMotion();
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [links, setLinks] = useState<Link[]>([]);

  useEffect(() => {
    const stage = stageRef.current;
    const card = cardRef.current;
    if (!stage || !card) return;
    const measure = () => {
      const s = stage.getBoundingClientRect();
      const c = card.getBoundingClientRect();
      if (!s.width) return;
      const half = Math.ceil(count / 2);
      const next: Link[] = [];
      for (let i = 0; i < count; i++) {
        const el = tileRefs.current?.[i];
        if (!el) continue;
        const r = el.getBoundingClientRect();
        const isLeft = i < half;
        const row = isLeft ? i : i - half;
        const rows = isLeft ? half : count - half;
        const tile = { x: (isLeft ? r.right : r.left) - s.left, y: r.top + r.height / 2 - s.top };
        // Spread the anchors on the card edge so the lines fan in.
        const spread = rows > 1 ? row / (rows - 1) : 0.5;
        const cardY = c.top - s.top + c.height * (0.3 + spread * 0.4);
        const cardPt = { x: (isLeft ? c.left : c.right) - s.left, y: cardY };
        const dx = (tile.x - cardPt.x) * 0.55;
        // Drawn from the card out to the party, so the pulse travels outwards.
        const d = `M ${cardPt.x} ${cardPt.y} C ${cardPt.x + dx} ${cardPt.y}, ${tile.x - dx} ${tile.y}, ${tile.x} ${tile.y}`;
        next.push({ d, tile, card: cardPt });
      }
      setSize({ w: s.width, h: s.height });
      setLinks(next);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    ro.observe(card);
    tileRefs.current?.forEach((el) => el && ro.observe(el));
    return () => ro.disconnect();
  }, [stageRef, cardRef, tileRefs, count]);

  if (!size.w) return null;

  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-visible"
      width={size.w}
      height={size.h}
      viewBox={`0 0 ${size.w} ${size.h}`}
    >
      {links.map((l, i) => {
        const on = activeIdx === i;
        return (
          <g key={i}>
            <path
              d={l.d}
              fill="none"
              stroke={on ? "#748074" : "#cac6c3"}
              strokeWidth={1}
              strokeDasharray={on ? undefined : "3 4"}
              style={{ transition: "stroke 0.5s ease" }}
            />
            {on && !reduce && (
              <motion.path
                key={`pulse-${activeIdx}`}
                d={l.d}
                fill="none"
                stroke="#45ed7d"
                strokeWidth={2.5}
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray="0.16 1.2"
                initial={{ strokeDashoffset: 0.16 }}
                animate={{ strokeDashoffset: -1 }}
                transition={{ duration: 0.8, ease: [0.45, 0, 0.25, 1] }}
              />
            )}
            <circle cx={l.card.x} cy={l.card.y} r={3} fill="#fff" stroke={on ? "#070707" : "#cac6c3"} strokeWidth={1.2} />
            <circle cx={l.tile.x} cy={l.tile.y} r={on ? 4 : 3} fill={on ? "#45ed7d" : "#fff"} stroke={on ? "#0c7a3d" : "#cac6c3"} strokeWidth={1.2} style={{ transition: "all 0.4s ease" }} />
          </g>
        );
      })}
    </svg>
  );
}
