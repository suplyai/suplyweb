import { forwardRef, type ButtonHTMLAttributes, type ComponentProps, type MouseEvent, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { openCal as openBooking } from "@/lib/booking";
import { getLenis } from "./SmoothScroll";

export function Arrow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden className={cn("btn-arrow h-[1em] w-[1em] shrink-0", className)}>
      <path d="M1.5 8h12.2M8.8 3.1 13.7 8l-4.9 4.9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
    </svg>
  );
}

export function DiagonalArrow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden className={cn("h-4 w-4 shrink-0", className)}>
      <path d="M4.5 11.5 11.4 4.6M5.4 4.5h6.1v6.1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
    </svg>
  );
}

export function PlusIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden className={cn("h-4 w-4 shrink-0", className)}>
      <path d="M8 2.5v11M2.5 8h11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
    </svg>
  );
}

export function CheckIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden className={cn("h-4 w-4 shrink-0", className)}>
      <path d="m3 8.5 3.2 3.2L13 4.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="square" />
    </svg>
  );
}

export type ButtonVariant =
  | "primary"
  | "primary-sm"
  | "signal"
  | "outline"
  | "outline-lg"
  | "light"
  | "light-lg"
  | "ghost"
  | "ghost-sm";

const variantClass: Record<ButtonVariant, string> = {
  primary: "btn btn-primary",
  "primary-sm": "btn btn-primary-sm",
  signal: "btn btn-signal",
  outline: "btn btn-outline",
  "outline-lg": "btn btn-outline-lg",
  light: "btn btn-light",
  "light-lg": "btn btn-light-lg",
  ghost: "btn btn-ghost",
  "ghost-sm": "btn btn-ghost-sm",
};

export function buttonClass(variant: ButtonVariant = "primary", className?: string) {
  return cn(variantClass[variant], className);
}

const isExternal = (href: string) => /^(https?:|mailto:|tel:)/.test(href);

/**
 * A pill link. Internal routes use the router; external links and downloads
 * are plain anchors.
 */
export function ButtonLink({
  href,
  variant = "primary",
  arrow = true,
  className,
  children,
  ...rest
}: {
  href: string;
  variant?: ButtonVariant;
  arrow?: boolean;
  className?: string;
  children: ReactNode;
} & Omit<ComponentProps<"a">, "href" | "className" | "children">) {
  const cls = buttonClass(variant, className);
  const content = (
    <>
      <span>{children}</span>
      {arrow && <Arrow />}
    </>
  );
  if (isExternal(href) || rest.download !== undefined || href.includes("?") || href.includes("#")) {
    return (
      <a href={href} className={cls} {...rest}>
        {content}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} {...rest}>
      {content}
    </Link>
  );
}

/** A pill button. */
export const Button = forwardRef<
  HTMLButtonElement,
  { variant?: ButtonVariant; arrow?: boolean } & ButtonHTMLAttributes<HTMLButtonElement>
>(function Button({ variant = "primary", arrow = true, className, children, type = "button", ...rest }, ref) {
  return (
    <button ref={ref} type={type} className={buttonClass(variant, className)} {...rest}>
      <span>{children}</span>
      {arrow && <Arrow />}
    </button>
  );
});

/** A plain text link that works for internal and external targets. */
export function SmartLink({
  href,
  className,
  children,
  ...rest
}: { href: string; className?: string; children: ReactNode } & Omit<ComponentProps<"a">, "href" | "className" | "children">) {
  if (!isExternal(href) && href.startsWith("/") && href.includes("#") && !href.includes("?") && rest.download === undefined) {
    return (
      <HashLink href={href} className={className} {...rest}>
        {children}
      </HashLink>
    );
  }
  if (isExternal(href) || href.includes("?") || href.includes("#") || rest.download !== undefined) {
    return (
      <a href={href} className={className} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className} {...rest}>
      {children}
    </Link>
  );
}

/**
 * An in-site link to a section of a page (/outcomes#claims). On the same page
 * it scrolls there smoothly; from another page it navigates without a reload,
 * and the layout scrolls to the section once the page has rendered.
 */
function HashLink({
  href,
  className,
  children,
  onClick,
  ...rest
}: { href: string; className?: string; children: ReactNode } & Omit<ComponentProps<"a">, "href" | "className" | "children">) {
  const [, navigate] = useLocation();
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || rest.target) return;
    const [path, hash] = href.split("#");
    e.preventDefault();
    if (path === window.location.pathname.replace(/\/$/, "") || (path === "/" && window.location.pathname === "/")) {
      window.history.pushState(null, "", `${path}#${hash}`);
      // Let an open menu close and release the page before scrolling.
      window.setTimeout(() => {
        const el = document.getElementById(decodeURIComponent(hash));
        if (!el) return;
        // Both respect the page's scroll-padding, which clears the fixed header.
        const lenis = getLenis();
        if (lenis) lenis.scrollTo(el, { duration: 1.2, force: true });
        else el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
      return;
    }
    navigate(`${path}#${hash}`);
  };
  return (
    <a href={href} className={className} onClick={handle} {...rest}>
      {children}
    </a>
  );
}

export function Eyebrow({
  children,
  className,
  dot = false,
}: {
  children: ReactNode;
  className?: string;
  dot?: boolean;
}) {
  return <p className={cn("eyebrow text-gray-60", dot && "eyebrow-dot", className)}>{children}</p>;
}

/** The framed media treatment: three hairline rings around rounded media. */
export function MediaFrame({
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
  return (
    <div className={cn("media-frame", dark && "media-frame-dark", className)}>
      <div className="media-frame-ring">
        <div className={cn("media-frame-inner", innerClassName)}>{children}</div>
      </div>
    </div>
  );
}

/** Small live signal dot, as on a sensor. */
export function SignalDot({ className, color = "bg-signal" }: { className?: string; color?: string }) {
  return (
    <span className={cn("relative inline-flex h-2 w-2 shrink-0", className)} aria-hidden>
      <span className={cn("absolute inset-0 animate-ping-slow rounded-full", color)} />
      <span className={cn("relative h-2 w-2 rounded-full", color)} />
    </span>
  );
}

/** Open the Cal.com booking modal (falls back to the booking page). */
export function openCal() {
  // Takes no arguments, so it is safe as an onClick handler.
  openBooking();
}
