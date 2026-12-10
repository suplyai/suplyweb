import { useEffect, useState } from "react";

/**
 * Mirrors the site header's hide-on-scroll rule (SiteHeader.tsx): visible near
 * the top and when scrolling up, hidden when scrolling down. Sticky elements
 * use it to sit just under the header while it shows, and at the very top
 * while it is away.
 */
export function useHeaderVisible() {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - last;
      if (y < 400) setVisible(true);
      else if (delta > 6) setVisible(false);
      else if (delta < -6) setVisible(true);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return visible;
}

/** The `top` for a sticky element that follows the header. */
export function stickyTop(headerVisible: boolean, gap = "0rem") {
  return headerVisible ? `calc(var(--header-h) + ${gap})` : gap;
}

/** True once the viewport matches the query (always false on the server). */
export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [query]);
  return matches;
}
