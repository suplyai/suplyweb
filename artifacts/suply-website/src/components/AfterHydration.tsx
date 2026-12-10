import { useEffect, useState, type ReactNode } from "react";

/**
 * Renders its children only once the page has hydrated. The prerendered HTML
 * holds just the routed page, so the browser's first render must hold just
 * that too, or React throws the prerendered markup away.
 *
 * entry-server.tsx places the same (empty) wrappers around the page, so the
 * component tree has one shape on both sides and React's generated ids match.
 */
export function AfterHydration({ children }: { children?: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated ? <>{children}</> : null;
}
