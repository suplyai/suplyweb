import React, { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useLocation } from "wouter";
import { getFaqCategories } from "../data/faq";
import type { Lang } from "../i18n/translations";
import { Wordmark } from "@/components/site/Logo";
import { stripArrow } from "@/components/site/Layout";
import { Arrow, CheckIcon, DiagonalArrow, PlusIcon } from "@/components/site/primitives";
import { EASE_EXPO } from "@/components/site/motion";
import { setScrollLocked } from "@/components/site/SmoothScroll";
import { cn } from "@/lib/utils";

type Tab = "talk" | "faq";
type FormState = "idle" | "sending" | "sent" | "error";

const CAL_URL = "https://cal.com/suply/30min";

const UI = {
  en: {
    tagline: "Cold chain, understood.",
    tabs: { talk: "Talk to us", faq: "FAQ" },
    talk: {
      intro: "We're a small team, so you'll talk directly to the people who built this.",
      assessLabel: "Assess your cold chain intelligence",
      assessSub: "Free personalised report in 2 minutes",
      bookLabel: "Book in a meeting with us",
      bookSub: "Pick a time that works for you",
      messageLabel: "Send a message",
      messageSub: "Typical response time: 2 hours",
      namePlaceholder: "Your name",
      emailPlaceholder: "Email",
      messagePlaceholder: "What's on your mind?",
      send: "Send message",
      sending: "Sending...",
      cancel: "Cancel",
      successTitle: "Message sent.",
      successSub: (email: string) => `We'll reply to ${email} shortly.`,
      sendAnother: "Send another message",
      errorNote: "Something went wrong. Try again or email hello@suply.ai directly.",
      faqLink: "Have a quick question? Browse the FAQ →",
    },
    faq: {
      stillHave: "Not finding what you need?",
      talkLink: "Talk to us →",
    },
    footer: { full: "Full FAQ", email: "hello@suply.ai" },
    button: { open: "Talk to us", close: "Close" },
  },
  es: {
    tagline: "Cadena de frío, comprendida.",
    tabs: { talk: "Hable con nosotros", faq: "FAQ" },
    talk: {
      intro: "Somos un equipo pequeño, así que hablará directamente con las personas que construyeron esto.",
      assessLabel: "Evalúe la inteligencia de su cadena de frío",
      assessSub: "Informe personalizado gratuito en 2 minutos",
      bookLabel: "Reserve una reunión con nosotros",
      bookSub: "Elija el momento que mejor le convenga",
      messageLabel: "Envíe un mensaje",
      messageSub: "Tiempo de respuesta habitual: 2 horas",
      namePlaceholder: "Su nombre",
      emailPlaceholder: "Correo electrónico",
      messagePlaceholder: "¿En qué podemos ayudarle?",
      send: "Enviar mensaje",
      sending: "Enviando...",
      cancel: "Cancelar",
      successTitle: "Mensaje enviado.",
      successSub: (email: string) => `Le responderemos en ${email} pronto.`,
      sendAnother: "Enviar otro mensaje",
      errorNote: "Algo salió mal. Inténtelo de nuevo o escríbanos a hello@suply.ai.",
      faqLink: "¿Tiene una pregunta rápida? Consulte las FAQ →",
    },
    faq: {
      stillHave: "¿No encuentra lo que busca?",
      talkLink: "Hable con nosotros →",
    },
    footer: { full: "FAQ completo", email: "hello@suply.ai" },
    button: { open: "Hable con nosotros", close: "Cerrar" },
  },
} as const;

function useLangFromPath(): Lang {
  const [location] = useLocation();
  const pathLang: Lang = location.startsWith("/es") ? "es" : "en";
  const [lang, setLang] = useState<Lang>(pathLang);

  useEffect(() => {
    setLang(document.documentElement.lang === "es" ? "es" : pathLang);
    const handleLanguageChange = (event: Event) => {
      const nextLanguage = (event as CustomEvent<Lang>).detail;
      if (nextLanguage === "en" || nextLanguage === "es") {
        setLang(nextLanguage);
      }
    };
    window.addEventListener("suply-language-change", handleLanguageChange);
    return () => {
      window.removeEventListener("suply-language-change", handleLanguageChange);
    };
  }, [pathLang]);

  return lang;
}

/** Context carried in from the personalised home page. */
export interface EngagePrefill {
  message: string;
  context: Record<string, string>;
  nonce: number;
}

// ─── Icons ───────────────────────────────────────────────────────────────────

function ChatIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden className={className}>
      <path
        d="M3.5 5.5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2V12a2 2 0 0 1-2 2H9.25L6 16.5V14h-.5a2 2 0 0 1-2-2V5.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M7 8.5h6M7 11h3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function CloseIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden className={className}>
      <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function AssessIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="M2 13L6 9M6 9L8 11L13 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12.5" cy="4" r="1.6" fill="var(--color-signal)" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden>
      <rect x="2" y="3" width="12" height="11" rx="2" stroke="currentColor" strokeWidth="1.3" />
      <path d="M5 1.5V4M11 1.5V4M2 7H14" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

function MessageIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M2 3.5C2 2.67 2.67 2 3.5 2H12.5C13.33 2 14 2.67 14 3.5V10C14 10.83 13.33 11.5 12.5 11.5H5L2 14V3.5Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function AlertIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden className="mt-px shrink-0">
      <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth="1.4" />
      <path d="M8 4.75v3.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="8" cy="11" r="0.85" fill="currentColor" />
    </svg>
  );
}

function Spinner() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden className="h-4 w-4 animate-spin motion-reduce:animate-none">
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
      <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** Plus that turns into a minus when its row is open. */
function PlusMinus({ open }: { open: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors duration-300",
        open ? "border-gray-30 text-ink" : "border-ink bg-ink text-white",
      )}
    >
      <span className="absolute h-[1.5px] w-2.5 bg-current" />
      <span
        className={cn(
          "absolute h-2.5 w-[1.5px] bg-current transition-transform duration-300 ease-brand",
          open ? "scale-y-0" : "scale-y-100",
        )}
      />
    </span>
  );
}

const rowBase =
  "group flex w-full items-center gap-3.5 rounded-[1.125rem] p-3 pr-4 text-left transition-colors duration-300 ease-brand";
const tileBase = "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl";

// ─── Talk tab ────────────────────────────────────────────────────────────────

function TalkTab({ lang, onSwitchToFaq, prefill }: { lang: Lang; onSwitchToFaq: () => void; prefill: EngagePrefill | null }) {
  const u = UI[lang].talk;
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [formState, setFormState] = useState<FormState>("idle");
  const [showForm, setShowForm] = useState(false);
  const [context, setContext] = useState<Record<string, string> | null>(null);
  const reduced = useReducedMotion();
  const uid = useId();
  const nameRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const openFormRef = useRef<HTMLButtonElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!prefill) return;
    setShowForm(true);
    setFormState((s) => (s === "sent" ? "idle" : s));
    setContext(prefill.context);
    setForm((f) => ({ ...f, message: f.message.trim() ? f.message : `${prefill.message}\n\n` }));
    // Put the caret at the end of the prefilled message once the panel is in.
    const timer = window.setTimeout(() => {
      const el = messageRef.current;
      if (!el) return;
      el.focus({ preventScroll: true });
      el.setSelectionRange(el.value.length, el.value.length);
    }, 120);
    return () => window.clearTimeout(timer);
  }, [prefill]);

  useEffect(() => {
    if (formState === "sent") statusRef.current?.focus({ preventScroll: true });
  }, [formState]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormState("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(context ? { ...form, context } : form),
      });
      setFormState(res.ok ? "sent" : "error");
    } catch {
      setFormState("error");
    }
  }

  function openForm() {
    setShowForm(true);
    requestAnimationFrame(() => nameRef.current?.focus({ preventScroll: true }));
  }

  function cancelForm() {
    setShowForm(false);
    requestAnimationFrame(() => openFormRef.current?.focus({ preventScroll: true }));
  }

  if (formState === "sent") {
    return (
      <div
        ref={statusRef}
        tabIndex={-1}
        role="status"
        className="flex flex-col items-center px-2 py-10 text-center outline-none"
      >
        <motion.span
          initial={reduced ? false : { scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: EASE_EXPO }}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-ink text-signal"
        >
          <CheckIcon className="h-6 w-6" />
        </motion.span>
        <p className="type-h4 mt-6">{u.successTitle}</p>
        <p className="mt-2 max-w-[18rem] text-[0.9375rem] leading-relaxed text-gray-60">{u.successSub(form.email)}</p>
        <button
          type="button"
          onClick={() => { setFormState("idle"); setForm({ name: "", email: "", message: "" }); setShowForm(false); }}
          className="btn btn-outline mt-7 h-11 px-5"
        >
          {u.sendAnother}
        </button>
      </div>
    );
  }

  const sending = formState === "sending";

  return (
    <div className="flex flex-col gap-2.5">
      <p className="mb-2 text-[0.9375rem] leading-relaxed text-gray-60">{u.intro}</p>

      {/* Assess CTA */}
      <a
        href={lang === "es" ? "/assessment?lang=es" : "/assessment"}
        className={cn(rowBase, "bg-sage-10 hover:bg-sage-20")}
      >
        <span className={cn(tileBase, "bg-white text-ink")}>
          <AssessIcon />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[0.9375rem] font-medium leading-snug">{u.assessLabel}</span>
          <span className="mt-0.5 block text-[0.8125rem] leading-snug text-sage-50">{u.assessSub}</span>
        </span>
        <Arrow className="h-4 w-4 text-sage-50 transition-colors group-hover:text-ink" />
      </a>

      <a
        href={prefill?.message ? `${CAL_URL}?notes=${encodeURIComponent(prefill.message)}` : CAL_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(rowBase, "bg-ink text-white hover:bg-gray-80")}
      >
        <span className={cn(tileBase, "bg-white/10 text-white")}>
          <CalendarIcon />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[0.9375rem] font-medium leading-snug">{u.bookLabel}</span>
          <span className="mt-0.5 block text-[0.8125rem] leading-snug text-white/55">{u.bookSub}</span>
        </span>
        <DiagonalArrow className="h-4 w-4 text-white/45 transition-[color,transform] duration-300 ease-brand group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-signal" />
      </a>

      {!showForm ? (
        <button
          ref={openFormRef}
          type="button"
          onClick={openForm}
          className={cn(rowBase, "border border-gray-20 bg-white hover:border-ink")}
        >
          <span className={cn(tileBase, "bg-gray-5 text-ink")}>
            <MessageIcon />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[0.9375rem] font-medium leading-snug">{u.messageLabel}</span>
            <span className="mt-0.5 block text-[0.8125rem] leading-snug text-gray-50">{u.messageSub}</span>
          </span>
          <span aria-hidden className="flex h-6 w-6 items-center justify-center rounded-full border border-gray-30 transition-colors group-hover:border-ink">
            <PlusIcon className="h-3 w-3" />
          </span>
        </button>
      ) : (
        <AnimatePresence>
          <motion.form
            initial={reduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE_EXPO }}
            onSubmit={handleSubmit}
            aria-label={u.messageLabel}
            className="flex flex-col gap-3.5 rounded-[1.25rem] border border-gray-20 bg-gray-2 p-4"
          >
            {/* Name and email each on their own line */}
            <div>
              <label htmlFor={`${uid}-name`} className="field-label">{u.namePlaceholder}</label>
              <input
                ref={nameRef}
                id={`${uid}-name`}
                required type="text" autoComplete="name" value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                className="field-input"
              />
            </div>
            <div>
              <label htmlFor={`${uid}-email`} className="field-label">{u.emailPlaceholder}</label>
              <input
                id={`${uid}-email`}
                required type="email" autoComplete="email" inputMode="email" value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                className="field-input"
              />
            </div>
            <div>
              <label htmlFor={`${uid}-message`} className="field-label">{u.messagePlaceholder}</label>
              <textarea
                ref={messageRef}
                id={`${uid}-message`}
                required rows={4} value={form.message}
                onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                className="field-input min-h-[6.5rem] resize-none"
              />
            </div>
            {formState === "error" && (
              <div role="alert" className="flex items-start gap-2.5 rounded-xl bg-error-light px-3.5 py-3 text-[0.8125rem] leading-snug text-error-deep">
                <AlertIcon />
                <span>{u.errorNote}</span>
              </div>
            )}
            <div className="flex items-center gap-2 pt-1">
              <button
                type="submit" disabled={sending}
                className="btn btn-primary-sm h-11 flex-1"
                aria-busy={sending || undefined}
              >
                {sending ? (
                  <>
                    <Spinner />
                    <span>{u.sending}</span>
                  </>
                ) : (
                  <>
                    <span>{u.send}</span>
                    <Arrow />
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={cancelForm}
                className="h-11 rounded-full px-4 text-[0.875rem] text-gray-60 transition-colors hover:bg-gray-10 hover:text-ink"
              >
                {u.cancel}
              </button>
            </div>
            <p className="flex items-center justify-center gap-2 text-[0.8125rem] text-gray-50">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-signal" />
              {u.messageSub}
            </p>
          </motion.form>
        </AnimatePresence>
      )}

      <div className="mt-2 border-t border-gray-10 pt-2">
        <button
          type="button"
          onClick={onSwitchToFaq}
          className="group inline-flex min-h-10 items-center gap-1.5 text-[0.875rem] text-gray-60 transition-colors hover:text-ink"
        >
          {stripArrow(u.faqLink)}
          <Arrow className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

// ─── FAQ tab ─────────────────────────────────────────────────────────────────

function FaqTab({ lang, onSwitchToTalk }: { lang: Lang; onSwitchToTalk: () => void }) {
  const u = UI[lang].faq;
  const categories = getFaqCategories(lang);
  const [activeCat, setActiveCat] = useState(0);
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const reduced = useReducedMotion();
  const uid = useId();

  const cat = categories[activeCat];

  return (
    <div className="flex flex-col gap-4">
      <div
        role="group"
        aria-label={UI[lang].tabs.faq}
        className="no-scrollbar -mx-5 flex gap-1.5 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:overflow-visible md:px-0"
      >
        {categories.map((c, i) => (
          <button
            key={c.slug}
            type="button"
            aria-pressed={i === activeCat}
            onClick={() => { setActiveCat(i); setOpenIdx(null); }}
            className="chip min-h-10 shrink-0 whitespace-nowrap px-3.5 py-2 text-[0.8125rem] md:min-h-9 md:py-1.5"
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="border-t border-gray-10">
        {cat.items.map((item, idx) => {
          const open = openIdx === idx;
          return (
            <div key={`${cat.slug}-${idx}`} className="border-b border-gray-10">
              <button
                type="button"
                aria-expanded={open}
                aria-controls={`${uid}-a-${idx}`}
                onClick={() => setOpenIdx(prev => (prev === idx ? null : idx))}
                className="flex w-full items-start justify-between gap-4 py-3.5 text-left"
              >
                <span className="text-[0.9375rem] leading-snug">{item.q}</span>
                <PlusMinus open={open} />
              </button>
              <AnimatePresence initial={false}>
                {open && (
                  <motion.div
                    id={`${uid}-a-${idx}`}
                    initial={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                    transition={{ duration: reduced ? 0 : 0.35, ease: EASE_EXPO }}
                    className="overflow-hidden"
                  >
                    <p className="pb-4 pr-8 text-[0.875rem] leading-relaxed text-gray-60">{item.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-3">
        <p className="text-[0.875rem] text-gray-50">{u.stillHave}</p>
        <button
          type="button"
          onClick={onSwitchToTalk}
          className="group inline-flex min-h-10 shrink-0 items-center gap-1.5 text-[0.875rem] font-medium transition-colors hover:text-gray-60"
        >
          {stripArrow(u.talkLink)}
          <Arrow className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

// ─── Panel ───────────────────────────────────────────────────────────────────

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]';

function WidgetPanel({
  lang,
  isOpen,
  onClose,
  prefill,
  isMobile,
  panelRef,
}: {
  lang: Lang;
  isOpen: boolean;
  onClose: () => void;
  prefill: EngagePrefill | null;
  isMobile: boolean;
  panelRef: React.RefObject<HTMLDivElement | null>;
}) {
  const u = UI[lang];
  const [activeTab, setActiveTab] = useState<Tab>("talk");
  useEffect(() => {
    if (prefill) setActiveTab("talk");
  }, [prefill]);
  const faqPath = lang === "es" ? "/es/faq" : "/faq";
  const reduced = useReducedMotion();
  const tabRefs = useRef<Record<Tab, HTMLButtonElement | null>>({ talk: null, faq: null });

  const tabs: { id: Tab; label: string }[] = [
    { id: "talk", label: u.tabs.talk },
    { id: "faq", label: u.tabs.faq },
  ];

  // Move focus into the panel when it opens.
  useEffect(() => {
    if (!isOpen) return;
    const id = requestAnimationFrame(() => tabRefs.current[activeTab]?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  function selectTab(id: Tab, focus = false) {
    setActiveTab(id);
    if (focus) tabRefs.current[id]?.focus();
  }

  function onTabKeyDown(e: React.KeyboardEvent, i: number) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft" && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    const next =
      e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : (i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
    selectTab(tabs[next].id, true);
  }

  // On phones the panel is a modal sheet: keep Tab inside it.
  function onPanelKeyDown(e: React.KeyboardEvent) {
    if (e.key !== "Tab" || !isMobile || !panelRef.current) return;
    const nodes = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
      (el) => el.tabIndex >= 0 && el.getClientRects().length > 0,
    );
    if (!nodes.length) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  const sheet = reduced
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : isMobile
      ? { initial: { y: "100%" }, animate: { y: 0 }, exit: { y: "100%" } }
      : {
          initial: { opacity: 0, y: 16, scale: 0.97 },
          animate: { opacity: 1, y: 0, scale: 1 },
          exit: { opacity: 0, y: 12, scale: 0.98 },
        };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="engage-backdrop"
          aria-hidden
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[37] bg-ink/35 backdrop-blur-[2px] md:hidden"
          onClick={onClose}
        />
      )}
      {isOpen && (
        <motion.div
          key="engage-panel"
          ref={panelRef}
          id="engage-panel"
          role="dialog"
          aria-modal={isMobile || undefined}
          aria-label={u.button.open}
          onKeyDown={onPanelKeyDown}
          {...sheet}
          transition={{ duration: reduced ? 0.2 : isMobile ? 0.55 : 0.45, ease: EASE_EXPO }}
          className={cn(
            "fixed z-[38] flex flex-col overflow-hidden bg-white",
            // Phone: a sheet from the bottom that stops short of the header.
            "inset-x-0 bottom-0 max-h-[calc(100dvh-var(--header-h)-0.75rem)] rounded-t-[1.5rem] shadow-[0_-24px_60px_-24px_rgba(7,7,7,0.4)]",
            // Tablet and up: a card above the launcher.
            "md:inset-x-auto md:bottom-[5.5rem] md:right-6 md:max-h-[min(40rem,calc(100dvh-var(--header-h)-7.5rem))] md:w-[25.5rem] md:origin-bottom-right md:rounded-[1.5rem] md:border md:border-gray-20 md:shadow-[0_40px_100px_-30px_rgba(7,7,7,0.45),0_2px_8px_rgba(7,7,7,0.05)]",
          )}
        >
          <span aria-hidden className="mx-auto mt-2.5 block h-1 w-10 shrink-0 rounded-full bg-gray-20 md:hidden" />

          {/* Header */}
          <div className="flex shrink-0 items-center justify-between gap-3 px-5 pb-3 pt-3 md:pt-5">
            <div className="flex min-w-0 items-center gap-3">
              <Wordmark className="h-[1.05rem]" title="Suply" />
              <span className="truncate text-[0.8125rem] text-gray-50">{u.tagline}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={u.button.close}
              className="icon-btn icon-btn-outline h-11 w-11 md:h-9 md:w-9"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </div>

          {/* Tabs */}
          <div className="shrink-0 px-5 pb-4">
            <div role="tablist" aria-label={u.button.open} className="segmented flex w-full">
              {tabs.map((tab, i) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    ref={(el) => { tabRefs.current[tab.id] = el; }}
                    type="button"
                    role="tab"
                    id={`engage-tab-${tab.id}`}
                    aria-selected={active}
                    aria-controls="engage-tabpanel"
                    tabIndex={active ? 0 : -1}
                    data-active={active}
                    onClick={() => selectTab(tab.id)}
                    onKeyDown={(e) => onTabKeyDown(e, i)}
                    className="h-10 flex-1 text-[0.875rem] hover:text-ink"
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Content */}
          <div
            role="tabpanel"
            id="engage-tabpanel"
            aria-labelledby={`engage-tab-${activeTab}`}
            data-lenis-prevent
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain border-t border-gray-10 px-5 py-5"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeTab}
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={{ duration: reduced ? 0 : 0.25, ease: EASE_EXPO }}
              >
                {activeTab === "talk" && <TalkTab lang={lang} onSwitchToFaq={() => setActiveTab("faq")} prefill={prefill} />}
                {activeTab === "faq" && <FaqTab lang={lang} onSwitchToTalk={() => setActiveTab("talk")} />}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Footer */}
          <div className="flex shrink-0 items-center justify-between border-t border-gray-10 px-5 pb-[env(safe-area-inset-bottom)] text-[0.8125rem] md:pb-0">
            <a href={faqPath} className="inline-flex min-h-11 items-center text-gray-50 transition-colors hover:text-ink">
              {u.footer.full}
            </a>
            <a href="mailto:hello@suply.ai" className="inline-flex min-h-11 items-center text-gray-50 transition-colors hover:text-ink">
              {u.footer.email}
            </a>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── Launcher ────────────────────────────────────────────────────────────────

export function EngageWidget() {
  const lang = useLangFromPath();
  const [isOpen, setIsOpen] = useState(false);
  const [hasBeenOpened, setHasBeenOpened] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);
  const reduced = useReducedMotion();
  const u = UI[lang];

  function open() { setIsOpen(true); setHasBeenOpened(true); }
  function close() { setIsOpen(false); }
  function toggle() { if (isOpen) close(); else open(); }

  // Portal target and breakpoint only exist in the browser.
  useEffect(() => {
    setMounted(true);
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const [prefill, setPrefill] = useState<EngagePrefill | null>(null);
  useEffect(() => {
    function handleOpen(e: Event) {
      const detail = (e as CustomEvent<{ message?: unknown; context?: unknown }>).detail;
      const message = typeof detail?.message === "string" ? detail.message.slice(0, 500) : "";
      const context: Record<string, string> = {};
      if (detail?.context && typeof detail.context === "object") {
        for (const [k, v] of Object.entries(detail.context as Record<string, unknown>).slice(0, 8)) {
          if (typeof v === "string") context[k.slice(0, 40)] = v.slice(0, 200);
        }
      }
      setPrefill({ message, context, nonce: Date.now() });
      open();
    }
    window.addEventListener("suply-engage-open", handleOpen);
    return () => window.removeEventListener("suply-engage-open", handleOpen);
  }, []);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) { if (e.key === "Escape" && isOpen) close(); }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen]);

  // On close, hand focus back to the launcher if it was inside the panel.
  useEffect(() => {
    if (wasOpen.current && !isOpen) {
      const active = document.activeElement;
      if (!active || active === document.body || panelRef.current?.contains(active)) {
        launcherRef.current?.focus({ preventScroll: true });
      }
    }
    wasOpen.current = isOpen;
  }, [isOpen]);

  // The phone sheet is modal: hold the page still behind it.
  useEffect(() => {
    if (!isOpen || !isMobile) return;
    setScrollLocked(true);
    return () => setScrollLocked(false);
  }, [isOpen, isMobile]);

  if (!mounted) return null;

  return createPortal(
    // data-engage-widget lets a full-screen deck hide it (html[data-deck]).
    <div data-engage-widget>
      <WidgetPanel lang={lang} isOpen={isOpen} onClose={close} prefill={prefill} isMobile={isMobile} panelRef={panelRef} />

      <button
        ref={launcherRef}
        type="button"
        onClick={toggle}
        aria-label={isOpen ? u.button.close : u.button.open}
        aria-expanded={isOpen}
        aria-controls="engage-panel"
        aria-haspopup="dialog"
        tabIndex={isOpen && isMobile ? -1 : undefined}
        className={cn(
          "group fixed z-[38] flex items-center justify-center rounded-full bg-ink text-white",
          "bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 h-[3.25rem] w-[3.25rem]",
          "md:bottom-6 md:right-6 md:w-auto md:gap-2 md:pl-2 md:pr-5",
          "shadow-[0_18px_40px_-14px_rgba(7,7,7,0.55),0_2px_6px_rgba(7,7,7,0.12)] ring-1 ring-white/15",
          "transition-[background-color,transform,opacity] duration-500 ease-brand hover:bg-gray-80 active:scale-95",
          isOpen && "max-md:pointer-events-none max-md:scale-90 max-md:opacity-0",
        )}
      >
        <span className="relative flex h-9 w-9 items-center justify-center rounded-full md:bg-white/10">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={isOpen ? "close" : "chat"}
              initial={reduced ? { opacity: 0 } : { rotate: isOpen ? -90 : 90, opacity: 0, scale: 0.8 }}
              animate={{ rotate: 0, opacity: 1, scale: 1 }}
              exit={reduced ? { opacity: 0 } : { rotate: isOpen ? 90 : -90, opacity: 0, scale: 0.8 }}
              transition={{ duration: reduced ? 0 : 0.25, ease: EASE_EXPO }}
              className="flex"
            >
              {isOpen ? <CloseIcon className="h-[1.05rem] w-[1.05rem]" /> : <ChatIcon className="h-5 w-5" />}
            </motion.span>
          </AnimatePresence>

          {/* Signal dot until the visitor first opens it. */}
          {!hasBeenOpened && !isOpen && (
            <span aria-hidden className="absolute right-0.5 top-0.5 flex h-2.5 w-2.5">
              <span className="absolute inset-0 animate-ping-slow rounded-full bg-signal" />
              <span className="relative h-2.5 w-2.5 rounded-full bg-signal ring-2 ring-ink" />
            </span>
          )}
        </span>

        <span className="hidden whitespace-nowrap text-[0.9375rem] font-medium md:block">
          {isOpen ? u.button.close : u.button.open}
        </span>
      </button>
    </div>,
    document.body,
  );
}
