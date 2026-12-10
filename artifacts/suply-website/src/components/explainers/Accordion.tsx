import { useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { stripArrow } from "@/components/site/Layout";
import { EASE_EXPO } from "@/components/site/motion";
import { Arrow, PlusIcon, SmartLink } from "@/components/site/primitives";

export type AccordionEntry = {
  /** Id of the answer panel; the question button controls it. */
  id: string;
  question: string;
  answer: ReactNode;
  link?: { href: string; label: string };
};

/**
 * Large question rows, as on trustly.com: a round plus that turns into a
 * cross, and an answer that eases open. One row is open at a time. Answers
 * stay in the DOM (and the prerendered HTML) while closed.
 */
export function Accordion({
  items,
  openId,
  onToggle,
  headingLevel = 3,
  className,
  dark = false,
}: {
  items: AccordionEntry[];
  /** Controlled open row. Leave out to let the accordion manage it. */
  openId?: string | null;
  onToggle?: (id: string) => void;
  headingLevel?: 2 | 3 | 4;
  className?: string;
  dark?: boolean;
}) {
  const [ownOpen, setOwnOpen] = useState<string | null>(null);
  const controlled = openId !== undefined;
  const current = controlled ? openId : ownOpen;
  const toggle = (id: string) => {
    if (onToggle) onToggle(id);
    if (!controlled) setOwnOpen((prev) => (prev === id ? null : id));
  };
  return (
    <div className={cn("border-t", dark ? "border-white/15" : "border-gray-20", className)}>
      {items.map((item) => (
        <AccordionRow
          key={item.id}
          item={item}
          open={current === item.id}
          onToggle={() => toggle(item.id)}
          headingLevel={headingLevel}
          dark={dark}
        />
      ))}
    </div>
  );
}

function AccordionRow({
  item,
  open,
  onToggle,
  headingLevel,
  dark,
}: {
  item: AccordionEntry;
  open: boolean;
  onToggle: () => void;
  headingLevel: 2 | 3 | 4;
  dark: boolean;
}) {
  const reduced = useReducedMotion();
  const Heading = `h${headingLevel}` as "h2" | "h3" | "h4";
  const buttonId = `${item.id}-question`;
  return (
    <div className={cn("border-b", dark ? "border-white/15" : "border-gray-20")}>
      <Heading className="m-0">
        <button
          type="button"
          id={buttonId}
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={item.id}
          className="group flex min-h-[4.5rem] w-full items-center justify-between gap-6 py-5 text-left md:min-h-[5.25rem] md:py-6"
        >
          <span
            className={cn(
              "text-[1.125rem] leading-[1.35] tracking-[-0.015em] transition-colors duration-300 md:text-[1.3125rem]",
              dark ? "text-white" : "text-ink",
            )}
          >
            {item.question}
          </span>
          <span
            aria-hidden
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-[background-color,color,border-color] duration-300 ease-brand",
              open
                ? dark
                  ? "border-white/40 bg-transparent text-white"
                  : "border-gray-30 bg-white text-ink"
                : dark
                  ? "border-white bg-white text-ink group-hover:border-signal group-hover:bg-signal"
                  : "border-ink bg-ink text-white group-hover:border-gray-80 group-hover:bg-gray-80",
            )}
          >
            <PlusIcon
              className={cn(
                "h-3.5 w-3.5 transition-transform duration-500 ease-brand",
                open ? "rotate-45" : "rotate-0",
              )}
            />
          </span>
        </button>
      </Heading>
      <motion.div
        id={item.id}
        role="region"
        aria-labelledby={buttonId}
        initial={false}
        animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
        transition={reduced ? { duration: 0 } : { duration: 0.55, ease: EASE_EXPO, opacity: { duration: 0.35 } }}
        aria-hidden={!open}
        inert={!open}
        className="overflow-hidden"
      >
        <div className="max-w-[46rem] pb-7 pr-12 md:pb-8 md:pr-16">
          <div className={dark ? "text-l-body text-white/70" : "text-l-body text-gray-60"}>{item.answer}</div>
          {item.link && (
            <SmartLink
              href={item.link.href}
              className={cn(
                "group/link mt-5 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-medium",
                dark ? "text-white" : "text-ink",
              )}
            >
              <span
                className={cn(
                  "underline decoration-1 underline-offset-[0.25em] transition-[text-decoration-color] duration-300 group-hover/link:decoration-current",
                  dark ? "decoration-white/30" : "decoration-gray-30",
                )}
              >
                {stripArrow(item.link.label)}
              </span>
              <Arrow className="h-3.5 w-3.5 transition-transform duration-300 ease-brand group-hover/link:translate-x-[3px]" />
            </SmartLink>
          )}
        </div>
      </motion.div>
    </div>
  );
}
