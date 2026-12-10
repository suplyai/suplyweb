/*
 * Building blocks for the app pages (/scan, /install/android, /echo-support):
 * the framed app icon, big store buttons, download option rows, numbered
 * step cards and the small language control those pages carry.
 */
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Arrow, DiagonalArrow } from "@/components/site/primitives";

/** The Echo app icon on a white tile with hairline rings, like framed media. */
export function AppIcon({ size = "lg", className }: { size?: "lg" | "md"; className?: string }) {
  const lg = size === "lg";
  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 rounded-[1.9rem] border border-gray-20 bg-white p-[5px] shadow-[0_24px_48px_-28px_rgba(7,7,7,0.55)]",
        !lg && "rounded-[1.45rem] p-1",
        className,
      )}
    >
      <span className={cn("block rounded-[1.6rem] border border-gray-10 p-px", !lg && "rounded-[1.2rem]")}>
        <img
          src="/android-chrome-192x192.png"
          alt="Echo by Suply"
          width={192}
          height={192}
          className={cn("block rounded-[1.5rem]", lg ? "h-[5.5rem] w-[5.5rem]" : "h-16 w-16 rounded-[1.1rem]")}
        />
      </span>
    </span>
  );
}

type StoreButtonProps = {
  href?: string;
  icon: ReactNode;
  top?: string;
  label: string;
  /** Opens in a new tab (store pages). */
  newTab?: boolean;
  disabled?: boolean;
  size?: "lg" | "md";
  /** Draw a diagonal arrow (leaves the site) instead of a straight one. */
  outbound?: boolean;
  /** With an href, renders a button that runs this instead of a link. */
  onClick?: () => void;
  className?: string;
};

/** A big ink store button: icon, small caps label and the store name. */
export function StoreButton({
  href,
  icon,
  top,
  label,
  newTab = false,
  disabled = false,
  size = "lg",
  outbound = false,
  onClick,
  className,
}: StoreButtonProps) {
  const lg = size === "lg";
  const cls = cn(
    "group relative flex w-full items-center rounded-full text-left transition-[background-color,transform,box-shadow] duration-300 ease-brand",
    lg ? "min-h-[4.5rem] gap-4 py-3 pl-3 pr-6" : "min-h-[3.75rem] gap-3 py-2.5 pl-2.5 pr-5",
    disabled
      ? "cursor-not-allowed border border-gray-20 bg-gray-5 text-gray-40"
      : "bg-ink text-white shadow-[0_14px_30px_-20px_rgba(7,7,7,0.75)] hover:bg-gray-80 active:scale-[0.985]",
    className,
  );
  const inner = (
    <>
      <span
        className={cn(
          "flex shrink-0 items-center justify-center rounded-full",
          lg ? "h-12 w-12" : "h-10 w-10",
          disabled ? "bg-gray-10" : "bg-white/10",
        )}
      >
        {icon}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        {top && (
          <span
            className={cn(
              "whitespace-nowrap text-[0.75rem] leading-tight tracking-[0.04em]",
              disabled ? "text-gray-40" : "text-white/55",
            )}
          >
            {top}
          </span>
        )}
        <span
          className={cn(
            "leading-tight tracking-[-0.015em]",
            top && "mt-0.5",
            lg ? "text-[1.1875rem]" : "text-[1.0625rem]",
          )}
        >
          {label}
        </span>
      </span>
      {!disabled &&
        (outbound ? (
          <DiagonalArrow className="h-4 w-4 text-signal transition-transform duration-300 ease-brand group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        ) : (
          <Arrow className="h-[1.15rem] w-[1.15rem] text-signal" />
        ))}
    </>
  );
  if (disabled || !href) return <div className={cls}>{inner}</div>;
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={cls}>
        {inner}
      </button>
    );
  }
  return (
    <a href={href} className={cls} {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {inner}
    </a>
  );
}

/** A row in the "other download options" list. */
export function StoreRow({
  href,
  img,
  imgClassName,
  imgStyle,
  imgAlt,
  title,
  sub,
  newTab = false,
}: {
  href: string;
  img: string;
  imgClassName?: string;
  imgStyle?: CSSProperties;
  imgAlt: string;
  title: string;
  sub: string;
  newTab?: boolean;
}) {
  return (
    <a
      href={href}
      {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="group flex min-h-[4.25rem] items-center gap-3.5 px-4 py-3 transition-colors duration-300 hover:bg-gray-2"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gray-10 bg-gray-5">
        <img src={img} alt={imgAlt} className={cn("h-[1.125rem] w-[1.125rem] object-contain", imgClassName)} style={imgStyle} />
      </span>
      <span className="min-w-0 flex-1 text-left">
        <span className="block text-[0.9375rem] font-medium leading-snug">{title}</span>
        <span className="mt-0.5 block text-[0.8125rem] leading-snug text-gray-50">{sub}</span>
      </span>
      <Arrow className="h-4 w-4 text-gray-40 transition-colors duration-300 group-hover:text-ink" />
    </a>
  );
}

/** A small segmented language control (aria-pressed buttons). */
export function LangSegmented<T extends string>({
  value,
  options,
  onChange,
  label = "Language",
  className,
}: {
  value: T;
  options: { code: T; label: string; htmlLang?: string }[];
  onChange: (v: T) => void;
  label?: string;
  className?: string;
}) {
  return (
    <div role="group" aria-label={label} className={cn("segmented", className)}>
      {options.map((o) => (
        <button
          key={o.code}
          type="button"
          lang={o.htmlLang}
          aria-pressed={value === o.code}
          onClick={() => onChange(o.code)}
          className="inline-flex h-11 min-w-11 items-center justify-center px-3.5 text-[0.875rem] hover:text-ink"
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** A numbered step card. */
export function StepCard({
  n,
  title,
  children,
  className,
  tone = "gray",
  headingAs: Heading = "h3",
}: {
  n: number | string;
  title: ReactNode;
  children: ReactNode;
  className?: string;
  tone?: "gray" | "white";
  /** The step title's heading level: h2 where the steps follow the page's h1 directly. */
  headingAs?: "h2" | "h3";
}) {
  const num = String(n);
  return (
    <div
      className={cn(
        "card group relative flex flex-col gap-4 transition-colors duration-500 ease-brand sm:flex-row sm:gap-6 md:p-8",
        tone === "gray" ? "bg-gray-5 hover:bg-sage-10" : "border border-gray-20 bg-white hover:border-gray-30",
        className,
      )}
    >
      <span
        aria-hidden
        className="tabular flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink text-[0.9375rem] font-medium text-white sm:h-11 sm:w-11"
      >
        {num}
      </span>
      <div className="min-w-0 sm:pt-2">
        <Heading className="type-h5">
          <span className="sr-only">{num}. </span>
          {title}
        </Heading>
        <div className="text-body mt-2 text-gray-60">{children}</div>
      </div>
    </div>
  );
}

/** A tiny QR glyph for the "scan the sticker" prompt. */
export function QrGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={cn("h-5 w-5", className)}>
      <rect x="3" y="3" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M14 14h3v3h-3zM18 18h3v3h-3zM14 20h2M20 14v2" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}
