import { useEffect, type ReactNode } from "react";
import { useLocation } from "wouter";
import { useLang } from "@/i18n/LangContext";
import type { Lang } from "@/content/nav";
import { cn } from "@/lib/utils";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { SmoothScroll, getLenis } from "./SmoothScroll";
import { Reveal, SplitReveal, type SplitPart } from "./motion";
import { Eyebrow } from "./primitives";

/** Scrolls to the top on navigation, or to the #hash target when there is one. */
function ScrollManager() {
  const [location] = useLocation();
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (hash) {
      requestAnimationFrame(() => {
        const el = document.getElementById(decodeURIComponent(hash));
        if (el) el.scrollIntoView({ block: "start" });
      });
      return;
    }
    getLenis()?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [location]);
  return null;
}

/**
 * The shell for every public page: header with mega-menus, smooth scrolling,
 * a page-entry transition and the footer. Pass lang on pages that take it as
 * a prop; otherwise the LangProvider's language is used.
 */
export function Layout({
  children,
  lang,
  className,
  footer = true,
}: {
  children: ReactNode;
  lang?: Lang;
  className?: string;
  footer?: boolean;
}) {
  const ctx = useLang();
  const l = lang ?? ctx.lang;
  return (
    <div className="flex min-h-[100dvh] flex-col bg-white">
      <SmoothScroll />
      <ScrollManager />
      <SiteHeader lang={l} />
      <main id="main" className={cn("page-in flex-1", className)}>
        {children}
      </main>
      {footer && <SiteFooter lang={l} />}
    </div>
  );
}

/** The centred page opening used on inner pages, as on trustly.com. */
export function PageHero({
  eyebrow,
  title,
  intro,
  children,
  className,
  align = "center",
}: {
  eyebrow?: ReactNode;
  title: string | SplitPart[];
  intro?: ReactNode;
  children?: ReactNode;
  className?: string;
  align?: "center" | "left";
}) {
  const center = align === "center";
  return (
    <section className={cn("pb-14 pt-14 md:pb-20 md:pt-24", className)}>
      <div className={cn("container-x", center && "text-center")}>
        {eyebrow && (
          <Reveal y={12}>
            <Eyebrow dot className={cn("mb-6", center && "justify-center")}>
              {eyebrow}
            </Eyebrow>
          </Reveal>
        )}
        <SplitReveal
          as="h1"
          trigger="mount"
          text={title}
          className={cn("type-display", center ? "mx-auto max-w-[64rem]" : "max-w-[60rem]")}
        />
        {intro && (
          <Reveal delay={0.25} y={16}>
            <div className={cn("text-xl-body mt-7 text-gray-60", center ? "mx-auto max-w-[46rem]" : "max-w-[44rem]")}>
              {intro}
            </div>
          </Reveal>
        )}
        {children && (
          <Reveal delay={0.35} y={12}>
            <div className={cn("mt-9 flex flex-wrap gap-3", center && "justify-center")}>{children}</div>
          </Reveal>
        )}
      </div>
    </section>
  );
}

/** A section opening: eyebrow, headline that slides in, intro, optional action. */
export function SectionHeader({
  eyebrow,
  title,
  intro,
  action,
  className,
  align = "left",
  dark = false,
  size = "h1",
}: {
  eyebrow?: ReactNode;
  title: string | SplitPart[];
  intro?: ReactNode;
  action?: ReactNode;
  className?: string;
  align?: "left" | "center" | "split";
  dark?: boolean;
  size?: "display" | "h1" | "h2";
}) {
  const typeClass = size === "display" ? "type-display" : size === "h2" ? "type-h2" : "type-h1";
  const muted = dark ? "text-white/60" : "text-gray-60";
  if (align === "split") {
    return (
      <div className={cn("grid gap-8 lg:grid-cols-12 lg:items-end", className)}>
        <div className="lg:col-span-7">
          {eyebrow && <Eyebrow dot className={cn("mb-6", dark && "text-white/60")}>{eyebrow}</Eyebrow>}
          <SplitReveal text={title} className={typeClass} />
        </div>
        <div className="lg:col-span-5 lg:pb-2">
          {intro && (
            <Reveal delay={0.1}>
              <div className={cn("text-l-body", muted)}>{intro}</div>
            </Reveal>
          )}
          {action && (
            <Reveal delay={0.18}>
              <div className="mt-6">{action}</div>
            </Reveal>
          )}
        </div>
      </div>
    );
  }
  const center = align === "center";
  return (
    <div
      className={cn(
        center ? "mx-auto max-w-[52rem] text-center" : "flex flex-col gap-6 md:flex-row md:items-end md:justify-between",
        className,
      )}
    >
      <div className={cn(!center && "max-w-[48rem]")}>
        {eyebrow && (
          <Eyebrow dot className={cn("mb-6", center && "justify-center", dark && "text-white/60")}>
            {eyebrow}
          </Eyebrow>
        )}
        <SplitReveal text={title} className={typeClass} />
        {intro && (
          <Reveal delay={0.1}>
            <div className={cn("text-xl-body mt-6", muted, center && "mx-auto max-w-[44rem]")}>{intro}</div>
          </Reveal>
        )}
        {center && action && (
          <Reveal delay={0.18}>
            <div className="mt-8 flex flex-wrap justify-center gap-3">{action}</div>
          </Reveal>
        )}
      </div>
      {!center && action && (
        <Reveal delay={0.15} className="shrink-0 self-start md:self-auto">
          {action}
        </Reveal>
      )}
    </div>
  );
}

/** Removes a trailing arrow from copy, since buttons draw their own. */
export function stripArrow(text: string) {
  return text.replace(/\s*(→|→|->)\s*$/, "").trim();
}
