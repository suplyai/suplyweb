import { Link } from "wouter";
import { cn } from "@/lib/utils";
import { WORDMARK_DOT, WORDMARK_LETTERS, WORDMARK_VIEWBOX } from "./wordmarkPath";

/*
 * The SUPLY. wordmark as inline SVG, so it takes the text colour and stays
 * crisp at any size. It is always one colour: black on light backgrounds,
 * white on dark ones. The full stop matches the letters.
 */
export function Wordmark({ className, title = "Suply" }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox={WORDMARK_VIEWBOX}
      {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}
      className={cn("block h-6 w-auto shrink-0", className)}
      fill="currentColor"
    >
      <path d={WORDMARK_LETTERS} fillRule="evenodd" />
      <circle {...WORDMARK_DOT} />
    </svg>
  );
}

export function Logo({ className, href = "/", onNavigate }: { className?: string; href?: string; onNavigate?: () => void }) {
  return (
    <Link href={href} onClick={onNavigate} aria-label="Suply home" className={cn("inline-flex items-center text-ink", className)}>
      <Wordmark className="h-[1.35rem] md:h-[1.45rem]" title="" />
    </Link>
  );
}
