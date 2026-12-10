import React from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { useLang } from "../i18n/LangContext";
import { SavingsPanel } from "../savings/SavingsPanel";
import { SAVINGS_COPY } from "../savings/copy";
import { setScrollLocked } from "@/components/site/SmoothScroll";
import { EASE_EXPO } from "@/components/site/motion";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** The savings calculator as a dialog, opened from "Calculate savings". */
export function SavingsCalculator({ isOpen, onClose }: Props) {
  const { lang } = useLang();
  const c = SAVINGS_COPY[lang];
  const reduced = useReducedMotion();
  const panelRef = React.useRef<HTMLDivElement>(null);
  const closeRef = React.useRef<HTMLButtonElement>(null);
  const onCloseRef = React.useRef(onClose);
  onCloseRef.current = onClose;

  // The portal needs document: only after hydration.
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  React.useEffect(() => {
    if (!isOpen) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setScrollLocked(true);
    const raf = requestAnimationFrame(() => closeRef.current?.focus({ preventScroll: true }));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      const panel = panelRef.current;
      if (e.key !== "Tab" || !panel) return;
      // Keep focus inside the dialog.
      const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.getClientRects().length > 0);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || !panel.contains(active))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !panel.contains(active))) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKey);
      setScrollLocked(false);
      opener?.focus({ preventScroll: true });
    };
  }, [isOpen]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="savings-dialog"
          className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0.15 : 0.35 }}
        >
          <div aria-hidden="true" className="absolute inset-0 bg-ink/45 backdrop-blur-md" onClick={onClose} />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="savings-dialog-title"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 56, scale: 0.98 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 28, scale: 0.99 }}
            transition={{ duration: reduced ? 0.15 : 0.6, ease: EASE_EXPO }}
            className="relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[1.75rem] bg-white shadow-[0_60px_120px_-40px_rgb(7_7_7/0.55)] sm:max-w-[76rem] sm:rounded-[2rem]"
          >
            <span aria-hidden="true" className="mx-auto mt-3 h-1 w-10 shrink-0 rounded-full bg-gray-20 sm:hidden" />
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label={c.close}
              className="icon-btn absolute right-4 top-4 z-10 h-11 w-11 border border-gray-20 bg-white/90 text-ink backdrop-blur transition-colors duration-300 hover:border-ink md:right-6 md:top-6"
            >
              <X className="h-[1.1rem] w-[1.1rem]" strokeWidth={1.5} aria-hidden="true" />
            </button>
            <div data-lenis-prevent className="overflow-y-auto overscroll-contain px-5 pb-8 pt-5 sm:p-8 md:p-12">
              <SavingsPanel surface="modal" headingId="savings-dialog-title" />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
