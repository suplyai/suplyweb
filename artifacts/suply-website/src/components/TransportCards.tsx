import React, { useState } from "react";
import { motion } from "framer-motion";
import { useLang } from "../i18n/LangContext";

const CARD_IMAGES = [
  { src: "/pexels-njeromin-12378286 (1).jpg", rotateRest: -6, zBase: 1, labelSide: "left" as const, key: "ocean" },
  { src: "/pexels-ibnulharezmi-5410923.jpg",  rotateRest: 2,  zBase: 3, labelSide: "left" as const, key: "road"  },
  { src: "/pexels-nikita-grishin-128711293-10406140.jpg", rotateRest: 6, zBase: 2, labelSide: "right" as const, key: "air" },
  { src: "/pexels-kelly-20584482.jpg", rotateRest: -3, zBase: 1, labelSide: "right" as const, key: "courier" },
];

interface FlipCardProps {
  img: typeof CARD_IMAGES[0];
  label: string;
  backHeadline: string;
  backSub: string;
  points: string[];
  hovered: boolean;
  onHoverStart: () => void;
  onHoverEnd: () => void;
  onTap: () => void;
}

function FlipCard({ img, label, backHeadline, backSub, points, hovered, onHoverStart, onHoverEnd, onTap }: FlipCardProps) {
  return (
    <motion.div
      className="cursor-pointer flex-shrink-0"
      style={{ width: 284, height: 400, perspective: 1200 }}
      animate={{ rotate: hovered ? 0 : img.rotateRest, y: hovered ? -32 : 0, scale: hovered ? 1.06 : 1 }}
      transition={{ type: "spring", stiffness: 280, damping: 22 }}
      onHoverStart={onHoverStart}
      onHoverEnd={onHoverEnd}
      onClick={onTap}
      role="button"
      aria-expanded={hovered}
      aria-label={`${label} details`}
    >
      <motion.div
        style={{ width: "100%", height: "100%", transformStyle: "preserve-3d", position: "relative" }}
        animate={{ rotateY: hovered ? 180 : 0 }}
        transition={{ duration: 0.55, ease: [0.4, 0, 0.2, 1] }}
      >
        {/* Front */}
        <div style={{ backfaceVisibility: "hidden" }} className="absolute inset-0 rounded-[20px] overflow-hidden shadow-[0_8px_40px_rgba(0,0,0,0.18)]">
          <img src={img.src} alt={label} className="w-full h-full object-cover" />
          <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/80 to-transparent" />
          <span className={`absolute bottom-5 text-white font-['Anton'] text-[32px] leading-none tracking-wide ${img.labelSide === "right" ? "right-5" : "left-5"}`}>
            {label}
          </span>
        </div>

        {/* Back */}
        <div
          style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
          className="absolute inset-0 rounded-[20px] bg-[hsl(0_0%_4%)] shadow-[0_8px_40px_rgba(0,0,0,0.28)] p-7 flex flex-col justify-between overflow-hidden"
        >
          <div>
            <span className="font-display font-medium text-[10px] tracking-[0.15em] uppercase text-white/25 block mb-5">{label}</span>
            <p className="font-sans font-semibold text-white text-[18px] leading-[1.3] mb-2">{backHeadline}</p>
            <p className="font-sans text-white/45 text-[14px] leading-[1.55] mb-7">{backSub}</p>
          </div>
          <ul className="flex flex-col gap-3">
            {points.map((pt, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="w-[5px] h-[5px] rounded-full bg-white/20 mt-[7px] flex-shrink-0" />
                <span className="font-sans text-[13px] text-white/60 leading-[1.55]">{pt}</span>
              </li>
            ))}
          </ul>
        </div>
      </motion.div>
    </motion.div>
  );
}

interface MobileFlipCardProps {
  img: typeof CARD_IMAGES[0];
  idx: string;
  total: string;
  label: string;
  backHeadline: string;
  backSub: string;
  points: string[];
  flipped: boolean;
  onTap: () => void;
}

function MobileFlipCard({ img, idx, total, label, backHeadline, backSub, points, flipped, onTap }: MobileFlipCardProps) {
  return (
    <div
      className="snap-center flex-shrink-0 relative cursor-pointer"
      style={{ width: "78vw", aspectRatio: "3/4", perspective: 1200 }}
      onClick={onTap}
      role="button"
      aria-expanded={flipped}
      aria-label={`${label} details`}
    >
      <motion.div
        style={{ width: "100%", height: "100%", transformStyle: "preserve-3d", position: "relative" }}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.55, ease: [0.4, 0, 0.2, 1] }}
      >
        {/* Front */}
        <div style={{ backfaceVisibility: "hidden" }} className="absolute inset-0 rounded-[20px] overflow-hidden">
          <img src={img.src} alt={label} className="w-full h-full object-cover" />
          <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/75 to-transparent" />
          <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between">
            <span className="text-white font-['Anton'] text-[34px] leading-none tracking-wide">{label}</span>
            <span className="text-white/50 font-['Anton'] text-[11px] tracking-[0.2em]">{idx} / {total}</span>
          </div>
          <span className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/15 backdrop-blur-sm flex items-center justify-center text-white text-[16px] leading-none">+</span>
        </div>

        {/* Back */}
        <div
          style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
          className="absolute inset-0 rounded-[20px] bg-[hsl(0_0%_4%)] p-6 flex flex-col justify-between overflow-hidden"
        >
          <div>
            <span className="font-display font-medium text-[10px] tracking-[0.15em] uppercase text-white/25 block mb-4">{label}</span>
            <p className="font-sans font-semibold text-white text-[18px] leading-[1.3] mb-2">{backHeadline}</p>
            <p className="font-sans text-white/45 text-[14px] leading-[1.55]">{backSub}</p>
          </div>
          <ul className="flex flex-col gap-3">
            {points.map((pt, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="w-[5px] h-[5px] rounded-full bg-white/20 mt-[7px] flex-shrink-0" />
                <span className="font-sans text-[13px] text-white/60 leading-[1.55]">{pt}</span>
              </li>
            ))}
          </ul>
        </div>
      </motion.div>
    </div>
  );
}

export function TransportCards() {
  const { t, lang } = useLang();
  const tc = t.transportCards;
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [flippedIdx, setFlippedIdx] = useState<number | null>(null);
  // On touch devices (no hover), taps drive the flip; on mouse devices hover does.
  const canHover = React.useMemo(
    () => typeof window !== "undefined" && window.matchMedia("(hover: hover)").matches,
    []
  );

  const cards = [tc.ocean, tc.road, tc.air, tc.courier];

  return (
    <>
      {/* Mobile: swipeable carousel with tap-to-flip cards */}
      <div className="md:hidden -mx-8">
        <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory px-8 scrollbar-hide pb-1">
          {CARD_IMAGES.map((img, i) => (
            <MobileFlipCard
              key={img.key}
              img={img}
              idx={String(i + 1).padStart(2, "0")}
              total={String(CARD_IMAGES.length).padStart(2, "0")}
              label={cards[i].label}
              backHeadline={cards[i].backHeadline}
              backSub={cards[i].backSub}
              points={cards[i].points}
              flipped={flippedIdx === i}
              onTap={() => setFlippedIdx(flippedIdx === i ? null : i)}
            />
          ))}
          <div className="flex-shrink-0 w-4" />
        </div>
        <p className="px-8 mt-3 text-[12px] text-suply-black/40 font-sans">
          {lang === "es" ? "Toca una tarjeta para ver los detalles. Desliza para ver más." : "Tap a card to see details. Swipe for more."}
        </p>
      </div>

      {/* Desktop: fanned stack with hover-to-flip */}
      <div className="hidden md:flex items-end justify-center py-12">
        {CARD_IMAGES.map((img, i) => (
          <div key={img.key} style={{ marginLeft: i === 0 ? 0 : -52, zIndex: activeIdx === i ? 20 : img.zBase, position: "relative" }}>
            <FlipCard
              img={img}
              label={cards[i].label}
              backHeadline={cards[i].backHeadline}
              backSub={cards[i].backSub}
              points={cards[i].points}
              hovered={activeIdx === i}
              onHoverStart={() => {
                if (canHover) setActiveIdx(i);
              }}
              onHoverEnd={() => {
                if (canHover) setActiveIdx(null);
              }}
              onTap={() => {
                if (!canHover) setActiveIdx(activeIdx === i ? null : i);
              }}
            />
          </div>
        ))}
      </div>
    </>
  );
}
