import { cn } from "@/lib/utils";

export type MarkKind = "yes" | "partly" | "no";

/**
 * Round check, dash and cross marks for comparisons. Decorative: the text
 * beside each mark carries the meaning.
 */
export function Mark({ kind, className, onDark = false }: { kind: MarkKind; className?: string; onDark?: boolean }) {
  const tone =
    kind === "yes"
      ? onDark
        ? "bg-signal text-ink"
        : "bg-ink text-signal"
      : kind === "partly"
        ? onDark
          ? "bg-white/10 text-warning"
          : "bg-warning-light text-warning-deep"
        : onDark
          ? "bg-white/10 text-white/60"
          : "bg-gray-10 text-gray-50";
  return (
    <span
      aria-hidden
      className={cn("inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full", tone, className)}
    >
      <svg viewBox="0 0 16 16" fill="none" className="h-3 w-3">
        {kind === "yes" && <path d="m3 8.5 3.2 3.2L13 4.8" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />}
        {kind === "partly" && <path d="M3.5 8h9" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />}
        {kind === "no" && <path d="m4 4 8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" />}
      </svg>
    </span>
  );
}
