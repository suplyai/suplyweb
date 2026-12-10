import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { getFaqCategories } from "../data/faq";
import type { Lang } from "../i18n/translations";

type Tab = "talk" | "faq";
type FormState = "idle" | "sending" | "sent" | "error";

const CAL_URL = "https://cal.com/suply/30min";

const UI = {
  en: {
    tagline: "Cold chain, understood.",
    tabs: { talk: "Talk to us", faq: "FAQ" },
    talk: {
      intro: "We're a small team, so you'll talk directly to the people who built this.",
      assessLabel: "Assess your cold chain connectivity",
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
    tabs: { talk: "Habla con nosotros", faq: "FAQ" },
    talk: {
      intro: "Somos un equipo pequeño, así que hablarás directamente con las personas que construyeron esto.",
      assessLabel: "Evalúa la conectividad de tu cadena de frío",
      assessSub: "Informe personalizado gratuito en 2 minutos",
      bookLabel: "Reserva una reunión con nosotros",
      bookSub: "Elige el momento que mejor te venga",
      messageLabel: "Envía un mensaje",
      messageSub: "Tiempo de respuesta habitual: 2 horas",
      namePlaceholder: "Tu nombre",
      emailPlaceholder: "Correo electrónico",
      messagePlaceholder: "¿En qué podemos ayudarte?",
      send: "Enviar mensaje",
      sending: "Enviando...",
      cancel: "Cancelar",
      successTitle: "Mensaje enviado.",
      successSub: (email: string) => `Te responderemos en ${email} pronto.`,
      sendAnother: "Enviar otro mensaje",
      errorNote: "Algo salió mal. Inténtalo de nuevo o escríbenos a hello@suply.ai.",
      faqLink: "¿Tienes una pregunta rápida? Consulta las FAQ →",
    },
    faq: {
      stillHave: "¿No encuentras lo que buscas?",
      talkLink: "Habla con nosotros →",
    },
    footer: { full: "FAQ completo", email: "hello@suply.ai" },
    button: { open: "Habla con nosotros", close: "Cerrar" },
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

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="14" height="14" viewBox="0 0 14 14" fill="none"
      className={`shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
    >
      <path d="M3 5L7 9L11 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Context carried in from the personalised home page. */
export interface EngagePrefill {
  message: string;
  context: Record<string, string>;
  nonce: number;
}

function TalkTab({ lang, onSwitchToFaq, prefill }: { lang: Lang; onSwitchToFaq: () => void; prefill: EngagePrefill | null }) {
  const u = UI[lang].talk;
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [formState, setFormState] = useState<FormState>("idle");
  const [showForm, setShowForm] = useState(false);
  const [context, setContext] = useState<Record<string, string> | null>(null);

  useEffect(() => {
    if (!prefill) return;
    setShowForm(true);
    setFormState((s) => (s === "sent" ? "idle" : s));
    setContext(prefill.context);
    setForm((f) => ({ ...f, message: f.message.trim() ? f.message : `${prefill.message}\n\n` }));
  }, [prefill]);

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

  if (formState === "sent") {
    return (
      <div className="flex flex-col items-center justify-center py-10 gap-4 text-center">
        <div className="w-12 h-12 rounded-full bg-suply-mint/20 flex items-center justify-center">
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <path d="M5 11L9 15L17 7" stroke="#3ecf8e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <p className="font-display font-extrabold text-[20px] uppercase text-suply-black">
          {u.successTitle}
        </p>
        <p className="text-suply-black/55 text-[14px] leading-[1.6]">{u.successSub(form.email)}</p>
        <button
          onClick={() => { setFormState("idle"); setForm({ name: "", email: "", message: "" }); setShowForm(false); }}
          className="text-[13px] text-suply-black/40 hover:text-suply-black transition-colors mt-2"
        >
          {u.sendAnother}
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-suply-black/60 text-[14px] leading-[1.6]">{u.intro}</p>

      {/* Assess CTA */}
      <a
        href={lang === "es" ? "/assessment?lang=es" : "/assessment"}
        className="flex items-center gap-3 w-full bg-suply-mint text-suply-black rounded-[12px] px-4 py-3.5 hover:bg-suply-mint/85 transition-colors group"
      >
        <div className="w-8 h-8 rounded-[8px] bg-suply-black/10 flex items-center justify-center shrink-0">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M2 13L6 9M6 9L8 11L13 4" stroke="#0a0a0a" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="12" cy="4" r="1.5" fill="#0a0a0a" />
          </svg>
        </div>
        <div className="text-left">
          <p className="font-sans font-semibold text-[14px] text-suply-black leading-none mb-0.5">{u.assessLabel}</p>
          <p className="font-sans text-[12px] text-suply-black/50 leading-none">{u.assessSub}</p>
        </div>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="ml-auto text-suply-black/30 group-hover:text-suply-black/60 transition-colors">
          <path d="M3 11L11 3M11 3H6M11 3V8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </a>

      <a
        href={prefill?.message ? `${CAL_URL}?notes=${encodeURIComponent(prefill.message)}` : CAL_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-3 w-full bg-suply-black text-suply-white rounded-[12px] px-4 py-3.5 hover:bg-suply-black/85 transition-colors group"
      >
        <div className="w-8 h-8 rounded-[8px] bg-suply-white/10 flex items-center justify-center shrink-0">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="2" y="3" width="12" height="11" rx="2" stroke="white" strokeWidth="1.3" />
            <path d="M5 1.5V4M11 1.5V4M2 7H14" stroke="white" strokeWidth="1.3" strokeLinecap="round" />
          </svg>
        </div>
        <div className="text-left">
          <p className="font-sans font-semibold text-[14px] text-suply-white leading-none mb-0.5">{u.bookLabel}</p>
          <p className="font-sans text-[12px] text-suply-white/50 leading-none">{u.bookSub}</p>
        </div>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="ml-auto text-suply-white/30 group-hover:text-suply-white/70 transition-colors">
          <path d="M3 11L11 3M11 3H6M11 3V8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </a>

      {!showForm ? (
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-3 w-full border border-suply-black/12 hover:border-suply-black/25 rounded-[12px] px-4 py-3.5 transition-colors text-left"
        >
          <div className="w-8 h-8 rounded-[8px] bg-suply-black/5 flex items-center justify-center shrink-0">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M2 3.5C2 2.67 2.67 2 3.5 2H12.5C13.33 2 14 2.67 14 3.5V10C14 10.83 13.33 11.5 12.5 11.5H5L2 14V3.5Z" stroke="#0a0a0a" strokeWidth="1.3" strokeLinejoin="round" />
            </svg>
          </div>
          <div>
            <p className="font-sans font-semibold text-[14px] text-suply-black leading-none mb-0.5">{u.messageLabel}</p>
            <p className="font-sans text-[12px] text-suply-black/45 leading-none">{u.messageSub}</p>
          </div>
        </button>
      ) : (
        <AnimatePresence>
          <motion.form
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            onSubmit={handleSubmit}
            className="flex flex-col gap-3 border border-suply-black/10 rounded-[12px] p-4 bg-suply-off-white/40"
          >
            {/* Name and email each on their own line */}
            <input
              required type="text" placeholder={u.namePlaceholder} value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              className="w-full text-[13px] rounded-[8px] border border-suply-black/15 bg-suply-white px-3 py-2 focus:outline-none focus:border-suply-black/40 placeholder:text-suply-black/30"
            />
            <input
              required type="email" placeholder={u.emailPlaceholder} value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              className="w-full text-[13px] rounded-[8px] border border-suply-black/15 bg-suply-white px-3 py-2 focus:outline-none focus:border-suply-black/40 placeholder:text-suply-black/30"
            />
            <textarea
              required placeholder={u.messagePlaceholder} rows={3} value={form.message}
              onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
              className="text-[13px] rounded-[8px] border border-suply-black/15 bg-suply-white px-3 py-2 focus:outline-none focus:border-suply-black/40 placeholder:text-suply-black/30 resize-none"
            />
            {formState === "error" && (
              <p className="text-[12px] text-red-500">{u.errorNote}</p>
            )}
            <div className="flex items-center gap-3">
              <button
                type="submit" disabled={formState === "sending"}
                className="flex-1 bg-suply-black text-suply-white text-[13px] font-semibold rounded-[8px] py-2 hover:bg-suply-black/80 transition-colors disabled:opacity-50"
              >
                {formState === "sending" ? u.sending : u.send}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="text-[12px] text-suply-black/35 hover:text-suply-black/70 transition-colors">
                {u.cancel}
              </button>
            </div>
            <p className="text-[11px] text-suply-black/30 text-center">{u.messageSub}</p>
          </motion.form>
        </AnimatePresence>
      )}

      <div className="border-t border-suply-black/8 pt-3">
        <button onClick={onSwitchToFaq} className="text-[13px] text-suply-black/40 hover:text-suply-black/70 transition-colors">
          {u.faqLink}
        </button>
      </div>
    </div>
  );
}

function FaqTab({ lang, onSwitchToTalk }: { lang: Lang; onSwitchToTalk: () => void }) {
  const u = UI[lang].faq;
  const categories = getFaqCategories(lang);
  const [activeCat, setActiveCat] = useState(0);
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  const cat = categories[activeCat];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-1.5 flex-wrap">
        {categories.map((c, i) => (
          <button
            key={c.slug}
            onClick={() => { setActiveCat(i); setOpenIdx(null); }}
            className={`text-[11px] font-sans font-semibold tracking-[0.04em] rounded-full px-3 py-1 transition-colors ${
              i === activeCat
                ? "bg-suply-black text-suply-white"
                : "bg-suply-black/7 text-suply-black/55 hover:bg-suply-black/12 hover:text-suply-black"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="flex flex-col divide-y divide-suply-black/8">
        {cat.items.map((item, idx) => (
          <div key={idx}>
            <button
              onClick={() => setOpenIdx(prev => (prev === idx ? null : idx))}
              className="w-full flex items-start justify-between gap-3 py-3 text-left"
            >
              <span className="text-[13px] font-sans font-medium text-suply-black leading-[1.5]">{item.q}</span>
              <ChevronIcon open={openIdx === idx} />
            </button>
            <AnimatePresence>
              {openIdx === idx && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                  className="overflow-hidden"
                >
                  <p className="text-[13px] text-suply-black/60 leading-[1.65] pb-3">{item.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>

      <div className="border-t border-suply-black/8 pt-3 flex items-center justify-between">
        <p className="text-[12px] text-suply-black/40">{u.stillHave}</p>
        <button onClick={onSwitchToTalk} className="text-[13px] font-medium text-suply-black hover:text-suply-black/60 transition-colors">
          {u.talkLink}
        </button>
      </div>
    </div>
  );
}

function WidgetPanel({ lang, isOpen, onClose, prefill }: { lang: Lang; isOpen: boolean; onClose: () => void; prefill: EngagePrefill | null }) {
  const u = UI[lang];
  const [activeTab, setActiveTab] = useState<Tab>("talk");
  useEffect(() => {
    if (prefill) setActiveTab("talk");
  }, [prefill]);
  const faqPath = lang === "es" ? "/es/faq" : "/faq";

  const tabs: { id: Tab; label: string }[] = [
    { id: "talk", label: u.tabs.talk },
    { id: "faq", label: u.tabs.faq },
  ];

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/30 z-[9998] md:hidden"
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className={[
              "fixed z-[9999] bg-suply-white shadow-2xl overflow-hidden flex flex-col",
              "md:bottom-[88px] md:right-6 md:w-[400px] md:max-h-[600px] md:rounded-[20px]",
              "bottom-0 left-0 right-0 rounded-t-[20px] max-h-[90dvh] md:left-auto",
            ].join(" ")}
            style={{ boxShadow: "0 8px 60px rgba(0,0,0,0.18), 0 2px 12px rgba(0,0,0,0.08)" }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-suply-black/8 shrink-0">
              <div className="flex items-center gap-2.5">
                <img src="/logo_white (1).png" alt="Suply" className="h-[18px] w-auto" style={{ filter: "invert(1)" }} />
                <span className="text-[11px] font-sans text-suply-black/30 font-medium tracking-[0.04em]">
                  {u.tagline}
                </span>
              </div>
              <button
                onClick={onClose}
                className="w-7 h-7 rounded-full bg-suply-black/6 hover:bg-suply-black/12 flex items-center justify-center transition-colors"
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M2 2L10 10M10 2L2 10" stroke="#0a0a0a" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            {/* Tabs — pill style so both are clearly visible */}
            <div className="flex gap-2 px-5 py-3 border-b border-suply-black/8 shrink-0">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-1.5 rounded-full text-[13px] font-sans font-semibold transition-colors ${
                    activeTab === tab.id
                      ? "bg-suply-black text-suply-white"
                      : "bg-suply-black/8 text-suply-black hover:bg-suply-black/14"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Content */}
            <div className="overflow-y-auto overscroll-contain flex-1 px-5 py-5">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.15, ease: "easeOut" }}
                >
                  {activeTab === "talk" && <TalkTab lang={lang} onSwitchToFaq={() => setActiveTab("faq")} prefill={prefill} />}
                  {activeTab === "faq" && <FaqTab lang={lang} onSwitchToTalk={() => setActiveTab("talk")} />}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Footer */}
            <div className="shrink-0 px-5 py-3 border-t border-suply-black/6 flex items-center justify-between">
              <a href={faqPath} className="text-[11px] text-suply-black/30 hover:text-suply-black/60 transition-colors">
                {u.footer.full}
              </a>
              <a href="mailto:hello@suply.ai" className="text-[11px] text-suply-black/30 hover:text-suply-black/60 transition-colors">
                {u.footer.email}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function EngageWidget() {
  const lang = useLangFromPath();
  const [isOpen, setIsOpen] = useState(false);
  const [hasBeenOpened, setHasBeenOpened] = useState(false);
  const u = UI[lang];

  function open() { setIsOpen(true); setHasBeenOpened(true); }
  function close() { setIsOpen(false); }
  function toggle() { if (isOpen) close(); else open(); }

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

  return createPortal(
    <>
      <WidgetPanel lang={lang} isOpen={isOpen} onClose={close} prefill={prefill} />

      <motion.button
        onClick={toggle}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        aria-label={isOpen ? u.button.close : u.button.open}
        className={[
          "fixed bottom-5 right-5 z-[10000]",
          "flex items-center justify-center",
          "bg-suply-black text-suply-white shadow-lg transition-colors",
          "md:rounded-full md:pl-5 md:pr-4 md:gap-2.5 md:h-[52px] md:min-w-[148px]",
          "rounded-full w-[48px] h-[48px]",
        ].join(" ")}
        style={{ boxShadow: "0 4px 24px rgba(0,0,0,0.22), 0 1px 4px rgba(0,0,0,0.1)" }}
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.svg key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }} width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M4 4L14 14M14 4L4 14" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
            </motion.svg>
          ) : (
            <motion.svg key="chat" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.15 }} width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M3 4.5C3 3.4 3.9 2.5 5 2.5H15C16.1 2.5 17 3.4 17 4.5V12C17 13.1 16.1 14 15 14H7.5L4 17V14H3V4.5Z" fill="white" fillOpacity="0.15" stroke="white" strokeWidth="1.4" strokeLinejoin="round" />
              <circle cx="7" cy="8.25" r="1" fill="white" />
              <circle cx="10" cy="8.25" r="1" fill="white" />
              <circle cx="13" cy="8.25" r="1" fill="white" />
            </motion.svg>
          )}
        </AnimatePresence>

        <span className="hidden md:block font-sans font-semibold text-[14px] whitespace-nowrap">
          {isOpen ? u.button.close : u.button.open}
        </span>

        {/* Green live indicator — ping ring + solid core for clear visibility */}
        {!hasBeenOpened && !isOpen && (
          <span className="absolute -top-1 -right-1">
            <span className="absolute inline-flex h-4 w-4 rounded-full bg-suply-mint opacity-70 animate-ping" />
            <span className="relative inline-flex h-4 w-4 rounded-full bg-suply-mint border-2 border-suply-black" />
          </span>
        )}
      </motion.button>
    </>,
    document.body,
  );
}