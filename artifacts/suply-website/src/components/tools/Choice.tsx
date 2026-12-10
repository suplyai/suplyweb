import { useRef, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

/**
 * Radio-group behaviour for option cards: one tab stop for the group, arrow
 * keys (and Home/End) move between options and select them, Space or Enter
 * selects the focused option.
 */
export function useRadioGroup<T extends string>(keys: readonly T[], value: T | null, onChange: (key: T) => void) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = value ? keys.indexOf(value) : -1;
  const tabStop = current >= 0 ? current : 0;

  return (key: T, i: number) => ({
    ref: (el: HTMLButtonElement | null) => {
      refs.current[i] = el;
    },
    type: "button" as const,
    role: "radio" as const,
    "aria-checked": value === key,
    tabIndex: i === tabStop ? 0 : -1,
    onClick: () => onChange(key),
    onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => {
      let next = -1;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % keys.length;
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + keys.length) % keys.length;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = keys.length - 1;
      if (next < 0) return;
      e.preventDefault();
      onChange(keys[next]);
      refs.current[next]?.focus();
    },
  });
}

/** The round marker on an option card: an empty ring, or ink with a signal dot when chosen. */
export function ChoiceMark({ checked, className }: { checked: boolean; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative flex h-[1.375rem] w-[1.375rem] shrink-0 items-center justify-center rounded-full border transition-[background-color,border-color] duration-300 ease-brand",
        checked ? "border-ink bg-ink" : "border-gray-30 bg-white group-hover:border-gray-50",
        className,
      )}
    >
      <span
        className={cn(
          "h-[0.45rem] w-[0.45rem] rounded-full bg-signal transition-transform duration-300 ease-brand",
          checked ? "scale-100" : "scale-0",
        )}
      />
    </span>
  );
}

/** Shared surface classes for an option card in its resting and chosen states. */
export function choiceCardClass(checked: boolean, className?: string) {
  return cn(
    "group relative rounded-[1.25rem] border bg-white text-left transition-[border-color,box-shadow,transform,background-color] duration-300 ease-brand",
    checked
      ? "border-ink shadow-[0_0_0_1px_var(--color-ink),0_14px_30px_-18px_rgb(7_7_7/0.35)]"
      : "border-gray-20 hover:-translate-y-0.5 hover:border-gray-40 hover:shadow-[0_14px_30px_-22px_rgb(7_7_7/0.35)]",
    className,
  );
}
