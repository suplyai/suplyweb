import React from "react";
import { Check, Link2, Mail, Share2 } from "lucide-react";
import { track } from "../personalisation/activity";
import { buttonClass } from "@/components/site/primitives";
import { cn } from "@/lib/utils";
import { BRIEF_COPY } from "./copy";
import { shareLink } from "./lead";

type Lang = "en" | "es";

/** "Send to a colleague": copy the tailored link, email it, or the phone's share sheet. */
export function ShareButton({
  domain,
  name,
  lang,
  tone = "light",
  className = "",
}: {
  domain: string;
  name: string;
  lang: Lang;
  tone?: "light" | "dark";
  className?: string;
}) {
  const c = BRIEF_COPY[lang];
  const [open, setOpen] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);
  const link = shareLink(domain, lang);

  React.useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const onClick = async () => {
    const nav = navigator as Navigator & { share?: (d: ShareData) => Promise<void>; canShare?: (d: ShareData) => boolean };
    const coarse = window.matchMedia?.("(pointer: coarse)").matches;
    if (coarse && nav.share) {
      try {
        await nav.share({ title: c.share.nativeTitle(name), text: c.share.subject(name), url: link });
        track("share_native");
        return;
      } catch {
        /* cancelled or unsupported: fall back to the menu */
      }
    }
    setOpen((o) => !o);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = link;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    track("share_copy");
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  const mailto = `mailto:?subject=${encodeURIComponent(c.share.subject(name))}&body=${encodeURIComponent(c.share.body(name, link))}`;
  const item =
    "flex min-h-12 w-full items-center gap-3 px-4 py-3 text-left text-[0.9375rem] text-ink transition-colors duration-200 hover:bg-gray-5 focus-visible:bg-gray-5 cursor-pointer";

  return (
    <div ref={ref} className={cn("relative inline-block", className)}>
      <button
        type="button"
        onClick={onClick}
        aria-expanded={open}
        className={buttonClass(tone === "dark" ? "ghost-sm" : "outline", "min-h-11 gap-2 px-4")}
      >
        <Share2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        <span>{c.brief.share}</span>
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 z-30 mt-2 w-[15rem] origin-top-right overflow-hidden rounded-[1rem] bg-white shadow-[0_24px_60px_-20px_rgb(7_7_7/0.4)] ring-1 ring-gray-20 animate-in fade-in-0 zoom-in-95 duration-200 motion-reduce:animate-none"
        >
          <button type="button" role="menuitem" onClick={copy} className={item}>
            {copied ? (
              <Check className="h-4 w-4 text-signal-deep" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Link2 className="h-4 w-4 text-gray-60" strokeWidth={1.75} aria-hidden="true" />
            )}
            {copied ? c.share.copied : c.share.copy}
          </button>
          <a role="menuitem" href={mailto} onClick={() => track("share_email")} className={cn(item, "border-t border-gray-10")}>
            <Mail className="h-4 w-4 text-gray-60" strokeWidth={1.75} aria-hidden="true" />
            {c.share.email}
          </a>
        </div>
      )}
    </div>
  );
}
