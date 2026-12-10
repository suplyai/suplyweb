import { cn } from "@/lib/utils";

/** A plus whose upright folds away into a minus when open. */
export function PlusMinus({ open, className }: { open: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden className={cn("h-3.5 w-3.5 shrink-0", className)}>
      <path d="M2.5 8h11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
      <path
        d="M8 2.5v11"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="square"
        className="origin-center transition-transform duration-300 ease-brand"
        style={{ transform: open ? "scaleY(0)" : "scaleY(1)", transformBox: "fill-box" }}
      />
    </svg>
  );
}

/** Arrow pointing back, for "Back" buttons; it nudges left on hover. */
export function BackArrow({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden
      className={cn(
        "h-[1em] w-[1em] shrink-0 transition-transform duration-300 ease-brand group-hover:-translate-x-[3px]",
        className,
      )}
    >
      <path d="M14.5 8H2.3M7.2 3.1 2.3 8l4.9 4.9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
    </svg>
  );
}

/** Small spinner for buttons while work runs. */
export function Spinner({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent", className)}
    />
  );
}
