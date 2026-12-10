/*
 * Building blocks for the company pages (partners, trust, sustainability,
 * sub-processors and legal): framed media that grows on scroll, editorial
 * split sections, link cards with a round arrow button and status tags.
 *
 * Note: cn() (tailwind-merge) drops text-xl-body / text-l-body / text-body when
 * a text colour is in the same call, so those classes are kept in plain
 * className strings here.
 */
import { useRef, type ComponentProps, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";
import { DiagonalArrow, MediaFrame, SmartLink } from "@/components/site/primitives";
import { SplitReveal, useProgressFromLoad, type SplitPart } from "@/components/site/motion";

/** Wide framed media that settles from slightly inset to full size as it scrolls up, as on trustly.com. */
export function GrowFrame({
  children,
  className,
  innerClassName,
  dark = false,
}: {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  dark?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start start"] });
  const scale = useTransform(useProgressFromLoad(scrollYProgress), [0, 0.7], [0.9, 1]);
  const frame = (
    <MediaFrame dark={dark} innerClassName={innerClassName}>
      {children}
    </MediaFrame>
  );
  return (
    <div ref={ref} className={className}>
      {reduced ? (
        frame
      ) : (
        <motion.div style={{ scale }} className="origin-top will-change-transform">
          {frame}
        </motion.div>
      )}
    </div>
  );
}

/**
 * An editorial section body: the headline in a sticky column on the left,
 * long copy on the right. No eyebrow by design.
 */
export function EditorialSplit({
  title,
  titleId,
  aside,
  children,
  className,
  dark = false,
}: {
  title: string | SplitPart[];
  titleId?: string;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
  dark?: boolean;
}) {
  return (
    <div className={cn("grid gap-10 lg:grid-cols-12 lg:gap-6", className)}>
      <div className="lg:col-span-5 xl:col-span-4">
        <div className="lg:sticky lg:top-[calc(var(--header-h)+2.5rem)]">
          <SplitReveal id={titleId} text={title} className={dark ? "type-h2 max-w-[26rem] text-white" : "type-h2 max-w-[26rem]"} />
          {aside}
        </div>
      </div>
      <div className="lg:col-span-7 lg:col-start-6 xl:col-start-6">{children}</div>
    </div>
  );
}

/** Long-form body copy for editorial sections. */
export function BodyCopy({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return (
    <div className={dark ? "text-l-body space-y-5 text-white/75" : "text-l-body space-y-5 text-gray-60"}>{children}</div>
  );
}

/** The round arrow button used on link cards. Turns a quarter on hover of its card. */
export function RoundArrow({ tone = "ink", className }: { tone?: "ink" | "light" | "outline"; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "icon-btn h-11 w-11 transition-transform duration-500 ease-brand group-hover:rotate-45",
        tone === "ink" && "icon-btn-ink",
        tone === "light" && "icon-btn-light",
        tone === "outline" && "icon-btn-outline group-hover:border-ink",
        className,
      )}
    >
      <DiagonalArrow />
    </span>
  );
}

/** A card that is one link, with a round arrow button at the bottom. */
export function ArrowCard({
  href,
  children,
  className,
  tone = "gray",
  external = false,
  ...rest
}: {
  href: string;
  children: ReactNode;
  className?: string;
  tone?: "gray" | "sage" | "ink" | "white";
  external?: boolean;
} & Omit<ComponentProps<"a">, "href" | "className" | "children">) {
  const toneClass = {
    gray: "bg-gray-5 hover:bg-gray-10",
    sage: "bg-sage-10 hover:bg-sage-20",
    ink: "bg-ink text-white hover:bg-gray-100",
    white: "bg-white border border-gray-20 hover:border-gray-40",
  }[tone];
  return (
    <SmartLink
      href={href}
      className={cn(
        "group card flex min-h-[13rem] flex-col transition-colors duration-500 ease-brand",
        toneClass,
        className,
      )}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...rest}
    >
      <div className="flex-1">{children}</div>
      <RoundArrow tone={tone === "ink" ? "light" : "ink"} className="mt-8" />
    </SmartLink>
  );
}

export type Status = "active" | "in-progress" | "roadmap";

/** A small status pill with a coloured dot. */
export function StatusTag({ status, label, dark = false }: { status: Status; label: string; dark?: boolean }) {
  const dot = { active: "bg-signal", "in-progress": "bg-warning", roadmap: "bg-gray-40" }[status];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-3 py-1.5 text-sm leading-none",
        dark ? "bg-white/10 text-white" : "border border-gray-20 bg-white text-ink",
      )}
    >
      <span aria-hidden className={cn("h-1.5 w-1.5 rounded-full", dot)} />
      {label}
    </span>
  );
}

/** Slug for in-page anchors. */
export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
