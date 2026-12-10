import { Link } from "wouter";
import { cn } from "@/lib/utils";
import { WORDMARK_DOT, WORDMARK_LETTERS, WORDMARK_VIEWBOX } from "./wordmarkPath";

/*
 * The SUPLY. wordmark as inline SVG, so it takes the text colour and stays
 * crisp at any size. Its full stop is a live signal dot: green, with a slow
 * sensor ping on hover.
 */
export function Wordmark({ className, live = true, title = "Suply" }: { className?: string; live?: boolean; title?: string }) {
  return (
    <svg
      viewBox={WORDMARK_VIEWBOX}
      {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}
      className={cn("group/logo block h-6 w-auto shrink-0 overflow-visible", className)}
    >
      <path d={WORDMARK_LETTERS} fill="currentColor" fillRule="evenodd" />
      <circle {...WORDMARK_DOT} className={live ? "fill-signal" : "fill-current"} />
      {live && (
        <circle
          {...WORDMARK_DOT}
          className="origin-center fill-signal opacity-0 [transform-box:fill-box] group-hover/logo:animate-ping-slow motion-reduce:hidden"
        />
      )}
    </svg>
  );
}

export function Logo({ className, href = "/", onNavigate }: { className?: string; href?: string; onNavigate?: () => void }) {
  return (
    <Link href={href} onClick={onNavigate} aria-label="Suply home" className={cn("inline-flex items-center", className)}>
      <Wordmark className="h-[1.35rem] md:h-[1.45rem]" title="" />
    </Link>
  );
}
