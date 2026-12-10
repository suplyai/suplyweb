import React from "react";
import { Check, Link2, Mail, Share2 } from "lucide-react";
import { track } from "../personalisation/activity";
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
  const btn =
    tone === "dark"
      ? "border-suply-white/30 text-suply-white hover:border-suply-white/70"
      : "border-suply-black/20 text-suply-black hover:border-suply-black/50";
  const menu = tone === "dark" ? "bg-suply-white text-suply-black" : "bg-suply-black text-suply-white";

  return (
    <div ref={ref} className={`relative inline-block ${className}`}>
      <button
        type="button"
        onClick={onClick}
        aria-expanded={open}
        className={`inline-flex items-center gap-2 rounded-[8px] border px-4 py-[11px] text-[14px] font-medium transition-colors cursor-pointer ${btn}`}
      >
        <Share2 className="h-4 w-4" aria-hidden="true" />
        {c.brief.share}
      </button>
      {open && (
        <div role="menu" className={`absolute right-0 z-30 mt-2 w-[220px] overflow-hidden rounded-[10px] shadow-xl ${menu}`}>
          <button type="button" role="menuitem" onClick={copy} className="flex w-full items-center gap-2.5 px-4 py-3 text-left text-[14px] hover:bg-current/5 cursor-pointer">
            {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Link2 className="h-4 w-4" aria-hidden="true" />}
            {copied ? c.share.copied : c.share.copy}
          </button>
          <a
            role="menuitem"
            href={mailto}
            onClick={() => track("share_email")}
            className="flex w-full items-center gap-2.5 border-t border-current/10 px-4 py-3 text-[14px]"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            {c.share.email}
          </a>
        </div>
      )}
    </div>
  );
}
