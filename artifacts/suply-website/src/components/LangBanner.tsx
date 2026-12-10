import React from "react";
import { useLocation } from "wouter";
import { useLang } from "../i18n/LangContext";

const STORAGE_KEY = "suply-lang-banner-v1";

function isBrowserSpanish(): boolean {
  const langs = navigator.languages ?? [navigator.language];
  return langs.some((l) => l.toLowerCase().startsWith("es"));
}

export function LangBanner() {
  const { lang } = useLang();
  const [, navigate] = useLocation();
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    if (lang !== "en" || !isBrowserSpanish()) return;
    const dismissed = localStorage.getItem(STORAGE_KEY);
    if (dismissed) return;
    const t = setTimeout(() => setVisible(true), 1200);
    return () => clearTimeout(t);
  }, [lang]);

  const dismiss = () => {
    setVisible(false);
    localStorage.setItem(STORAGE_KEY, "dismissed");
  };

  const goSpanish = () => {
    localStorage.setItem(STORAGE_KEY, "accepted");
    navigate("/es");
  };

  if (!visible) return null;

  return (
    <div
      role="alert"
      aria-live="polite"
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 200,
        backgroundColor: "#0a0a0a",
        borderTop: "1px solid rgba(255,255,255,0.10)",
        padding: "20px 28px 24px",
        animation: "slideUp 0.35s ease-out both",
      }}
    >
      <style>{`@keyframes slideUp { from { transform: translateY(100%); opacity: 0; } to { transform: translateY(0); opacity: 1; } }`}</style>

      <p style={{
        color: "rgba(255,255,255,0.70)",
        fontFamily: "Inter, sans-serif",
        fontSize: "15px",
        lineHeight: "1.6",
        margin: "0 0 16px 0",
      }}>
        Hemos detectado que tu navegador está configurado en español.
        ¿Quieres ver esta página en español?
      </p>

      <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
        <button
          onClick={goSpanish}
          style={{
            backgroundColor: "#fff",
            color: "#0a0a0a",
            border: "none",
            borderRadius: "10px",
            padding: "11px 22px",
            fontFamily: "Inter, sans-serif",
            fontSize: "14px",
            fontWeight: 500,
            cursor: "pointer",
            whiteSpace: "nowrap",
          }}
        >
          Ver en español →
        </button>
        <button
          onClick={dismiss}
          aria-label="Dismiss"
          style={{
            background: "none",
            border: "none",
            color: "rgba(255,255,255,0.40)",
            fontFamily: "Inter, sans-serif",
            fontSize: "13px",
            cursor: "pointer",
            padding: "8px 4px",
            whiteSpace: "nowrap",
          }}
        >
          Stay in English
        </button>
      </div>
    </div>
  );
}
