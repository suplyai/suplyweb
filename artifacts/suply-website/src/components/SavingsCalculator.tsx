import React from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { useLang } from "../i18n/LangContext";
import { SavingsPanel } from "../savings/SavingsPanel";
import { SAVINGS_COPY } from "../savings/copy";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

/** The savings calculator as a dialog, opened from "Calculate savings". */
export function SavingsCalculator({ isOpen, onClose }: Props) {
  const { lang } = useLang();
  const c = SAVINGS_COPY[lang];
  const closeRef = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-6"
      style={{ backgroundColor: "rgba(10,10,10,0.65)" }}
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="savings-dialog-title"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="relative w-full sm:max-w-[1120px] rounded-t-[24px] sm:rounded-[24px] overflow-y-auto bg-suply-mint"
        style={{ maxHeight: "92vh" }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 flex items-center justify-center rounded-full hover:bg-suply-black/[0.07] transition-colors z-10 cursor-pointer"
          aria-label={c.close}
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
        <div className="p-6 md:p-10">
          <SavingsPanel surface="modal" headingId="savings-dialog-title" />
        </div>
      </motion.div>
    </div>,
    document.body,
  );
}
