import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * The reports' contents rail: a line beside the entries that fills as the reader
 * moves down the page. Sticky beside the text on desktop; on smaller screens a
 * grey block, or nothing where `desktopOnly` is set.
 */
export function ContentsRail({
  label,
  items,
  active,
  top,
  desktopOnly,
}: {
  label: string;
  items: { id: string; label: ReactNode }[];
  active: string;
  /** Shown above the entries, such as a link back. */
  top?: ReactNode;
  desktopOnly?: boolean;
}) {
  const index = Math.max(0, items.findIndex((i) => i.id === active));
  return (
    <nav
      aria-label={label}
      className={cn(
        "lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:bg-transparent lg:p-0",
        desktopOnly ? "hidden lg:block" : "rounded-[1.25rem] bg-gray-5 p-4 sm:p-6",
      )}
    >
      {top}
      <div className="relative lg:pl-4">
        <span className="absolute inset-y-0 left-0 hidden w-px bg-gray-20 lg:block" aria-hidden />
        <span
          className="absolute left-0 top-0 hidden h-full w-px origin-top bg-ink transition-transform duration-500 ease-brand lg:block"
          style={{ transform: `scaleY(${(index + 1) / items.length})` }}
          aria-hidden
        />
        <ol className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-1">
          {items.map((item) => {
            const isActive = active === item.id;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  aria-current={isActive ? "location" : undefined}
                  className={cn(
                    "flex min-h-11 items-center py-1.5 text-[0.9375rem] leading-snug transition-colors lg:min-h-0 lg:text-[0.875rem]",
                    isActive ? "text-ink lg:font-medium" : "text-gray-60 hover:text-ink lg:text-gray-50",
                  )}
                >
                  {item.label}
                </a>
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
