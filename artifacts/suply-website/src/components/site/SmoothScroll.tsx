import { useEffect } from "react";
import Lenis from "lenis";

let instance: Lenis | null = null;

/** The running Lenis instance, if smooth scrolling is on. */
export function getLenis() {
  return instance;
}

/** Pause page scrolling (for open menus and dialogs), or resume it. */
export function setScrollLocked(locked: boolean) {
  if (instance) {
    if (locked) instance.stop();
    else instance.start();
  }
  document.documentElement.style.overflow = locked ? "hidden" : "";
}

/** Scroll to an element or position, smoothly where Lenis is running. */
export function scrollToTarget(target: HTMLElement | number, offset = 0) {
  if (instance) {
    instance.scrollTo(target, { offset, duration: 1.2 });
    return;
  }
  const top = typeof target === "number" ? target : target.getBoundingClientRect().top + window.scrollY + offset;
  window.scrollTo({ top, behavior: "smooth" });
}

/**
 * Inertial smooth scrolling for wheel and trackpad, as on trustly.com.
 * Touch keeps the native feel. Off when the visitor prefers reduced motion.
 * Scrollable panels scroll on their own; add data-lenis-prevent to opt a
 * region out entirely.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      autoRaf: true,
      allowNestedScroll: true,
      anchors: { offset: -88 },
      stopInertiaOnNavigate: true,
    });
    instance = lenis;
    return () => {
      lenis.destroy();
      if (instance === lenis) instance = null;
    };
  }, []);
  return null;
}
