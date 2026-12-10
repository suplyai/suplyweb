import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLang } from "../i18n/LangContext";

const GREEN = "hsl(157 58% 45%)";
const GREEN_LIGHT = "hsl(157 58% 92%)";

function PartyTile({
  role, company, action, time, isActive,
}: {
  role: string; company: string; action: string; time: string; isActive: boolean;
}) {
  return (
    <motion.div
      animate={isActive ? { scale: 1.025, borderColor: "hsl(157 58% 45% / 0.5)" } : { scale: 1, borderColor: "hsl(0 0% 4% / 0.08)" }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="bg-suply-white border rounded-[14px] p-4 flex flex-col gap-1 relative overflow-hidden"
      style={{ borderWidth: 1 }}
    >
      <AnimatePresence>
        {isActive && (
          <motion.div
            key="glow"
            className="absolute inset-0 rounded-[14px] pointer-events-none"
            style={{ background: `radial-gradient(ellipse at 50% 0%, ${GREEN_LIGHT} 0%, transparent 70%)` }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          />
        )}
      </AnimatePresence>
      <div className="flex items-center gap-2 mb-0.5 relative">
        <span className="relative flex w-2 h-2 flex-shrink-0">
          <span
            className="relative inline-flex rounded-full w-2 h-2 transition-colors duration-300"
            style={{ backgroundColor: isActive ? GREEN : "hsl(0 0% 4% / 0.20)" }}
          />
          {isActive && (
            <span
              className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-60"
              style={{ backgroundColor: GREEN }}
            />
          )}
        </span>
        <span className="font-display font-medium text-[10px] tracking-[0.12em] uppercase text-suply-black/40">{role}</span>
      </div>
      <p className="font-sans font-semibold text-[13px] text-suply-black leading-snug relative">{company}</p>
      <p className="font-sans text-[12px] text-suply-black/60 leading-snug relative">{action}</p>
      <p className="font-sans text-[11px] text-suply-black/35 mt-0.5 relative">{time}</p>
    </motion.div>
  );
}

const AVATARS = [
  { initial: "A", bg: "bg-suply-mint" },
  { initial: "M", bg: "bg-suply-peach" },
  { initial: "O", bg: "bg-suply-cream" },
  { initial: "+2", bg: "bg-[hsl(0_0%_90%)]", muted: true },
];

function CentralCard({ broadcasting }: { broadcasting: boolean }) {
  const { t } = useLang();
  const cr = t.connectedRecord;
  return (
    <div className="relative">
      {broadcasting && (
        <>
          <motion.div
            key="ring1"
            className="absolute inset-0 rounded-[24px] pointer-events-none"
            style={{ border: `1.5px solid ${GREEN}` }}
            initial={{ opacity: 0.7, scale: 1 }}
            animate={{ opacity: 0, scale: 1.06 }}
            transition={{ duration: 0.65, ease: "easeOut" }}
          />
          <motion.div
            key="ring2"
            className="absolute inset-0 rounded-[24px] pointer-events-none"
            style={{ border: `1px solid ${GREEN}` }}
            initial={{ opacity: 0.4, scale: 1 }}
            animate={{ opacity: 0, scale: 1.12 }}
            transition={{ duration: 0.9, ease: "easeOut", delay: 0.1 }}
          />
        </>
      )}
      <div className="bg-suply-off-white rounded-[20px] p-6 border border-suply-black/[0.06]">
        <div className="flex items-center justify-between mb-5">
          <span className="font-display font-medium text-[10px] tracking-[0.12em] uppercase text-suply-black/40">{cr.signedRecord}</span>
          <span className="flex items-center gap-1.5 bg-suply-mint rounded-full px-2.5 py-1">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[hsl(157_58%_45%)] opacity-50" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[hsl(157_58%_40%)]" />
            </span>
            <span className="font-display font-medium text-[10px] tracking-[0.12em] uppercase text-suply-black">{cr.live}</span>
          </span>
        </div>

        <p className="font-sans text-[12px] font-medium text-suply-black/50 mb-5 leading-snug">
          {cr.missionLine}
        </p>

        <div className="flex flex-col gap-3.5 mb-5">
          {[
            { label: cr.whatLabel, answer: cr.whatValue },
            { label: cr.whereLabel, answer: cr.whereValue },
            { label: cr.whoLabel, answer: cr.whoValue },
          ].map(({ label, answer }) => (
            <div key={label}>
              <span className="font-display font-medium text-[9px] tracking-[0.12em] uppercase text-suply-black/35 block mb-0.5">{label}</span>
              <span className="font-sans font-semibold text-[13px] text-suply-black leading-snug">{answer}</span>
            </div>
          ))}
        </div>

        <div className="border-t border-suply-black/[0.08] pt-4 flex items-center gap-3">
          <div className="flex -space-x-2">
            {AVATARS.map((a, i) => (
              <div key={i} className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold border-2 border-[hsl(36_13%_95%)] ${a.bg} ${a.muted ? "text-suply-black/40" : "text-suply-black"}`}>
                {a.initial}
              </div>
            ))}
          </div>
          <span className="font-sans text-[12px] text-suply-black/50">{cr.partiesAccess}</span>
        </div>
      </div>
    </div>
  );
}

function ConnectorCol({ side, activeRow }: { side: "left" | "right"; activeRow: number | null }) {
  return (
    <div className="hidden lg:flex flex-col justify-around self-stretch py-1 gap-3">
      {[0, 1, 2].map((row) => {
        const isActive = activeRow === row;
        return (
          <div key={row} className="flex-1 flex items-center">
            <div className="relative w-10 flex items-center">
              <div className="w-full h-px bg-suply-black/[0.08]" />
              <AnimatePresence>
                {isActive && (
                  <motion.div
                    key="pulse"
                    className="absolute w-2 h-2 rounded-full"
                    style={{ backgroundColor: GREEN }}
                    initial={{
                      x: side === "left" ? 40 : -8,
                      opacity: 0,
                      scale: 0.5,
                    }}
                    animate={{
                      x: side === "left" ? -8 : 40,
                      opacity: [0, 1, 1, 0],
                      scale: [0.5, 1, 1, 0.5],
                    }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.55, ease: "easeInOut" }}
                  />
                )}
              </AnimatePresence>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function ConnectedRecord() {
  const { t } = useLang();
  const cr = t.connectedRecord;
  const parties = cr.parties;

  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [broadcasting, setBroadcasting] = useState(false);
  const tickRef = useRef(0);

  useEffect(() => {
    function fire() {
      setBroadcasting(true);
      setTimeout(() => {
        setBroadcasting(false);
        setActiveIdx(tickRef.current);
        tickRef.current = (tickRef.current + 1) % 6;
      }, 500);
    }

    const init = setTimeout(fire, 1200);
    const interval = setInterval(fire, 2600);
    return () => { clearTimeout(init); clearInterval(interval); };
  }, []);

  const leftActiveRow = activeIdx !== null && activeIdx < 3 ? activeIdx : null;
  const rightActiveRow = activeIdx !== null && activeIdx >= 3 ? activeIdx - 3 : null;

  return (
    <div className="w-full max-w-[1000px] mx-auto">
      <div className="hidden lg:grid grid-cols-[1fr_40px_320px_40px_1fr] gap-x-1 items-stretch">
        <div className="flex flex-col gap-3">
          {parties.slice(0, 3).map((p, i) => (
            <PartyTile key={i} {...p} isActive={activeIdx === i} />
          ))}
        </div>
        <ConnectorCol side="left" activeRow={leftActiveRow} />
        <CentralCard broadcasting={broadcasting} />
        <ConnectorCol side="right" activeRow={rightActiveRow} />
        <div className="flex flex-col gap-3">
          {parties.slice(3).map((p, i) => (
            <PartyTile key={i} {...p} isActive={activeIdx === i + 3} />
          ))}
        </div>
      </div>

      <div className="lg:hidden flex flex-col gap-5">
        <div className="max-w-[420px] mx-auto w-full">
          <CentralCard broadcasting={broadcasting} />
        </div>
        <div>
          <p className="font-display font-medium text-[10px] tracking-[0.14em] uppercase text-suply-black/35 mb-3">{cr.partiesLive}</p>
          <div className="-mx-8 sm:-mx-12">
            <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory px-8 sm:px-12 scrollbar-hide pb-1">
              {parties.map((p, i) => (
                <div key={i} className="snap-start flex-shrink-0 w-[62vw] sm:w-[220px]">
                  <PartyTile {...p} isActive={activeIdx === i} />
                </div>
              ))}
              <div className="flex-shrink-0 w-4" />
            </div>
          </div>
        </div>
      </div>

      <p className="text-center font-sans text-[12px] text-suply-black/38 mt-6">
        {cr.footer}
      </p>
    </div>
  );
}
