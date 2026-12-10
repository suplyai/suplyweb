import React from "react";

interface Section {
  heading: string;
  content: React.ReactNode;
}

interface Props {
  title: string;
  effectiveDate: string;
  sections: Section[];
}

export function LegalPage({ title, effectiveDate, sections }: Props) {
  return (
    <div className="min-h-screen bg-suply-white font-sans">
      <nav className="sticky top-0 z-10 bg-suply-white border-b border-suply-black/[0.08] px-6 md:px-12 py-4 flex items-center justify-between">
        <a href="/">
          <img src="/logo_white (1).png" alt="Suply" className="h-[26px] w-auto" style={{ filter: "invert(1)" }} />
        </a>
        <a href="/" className="text-[13px] text-suply-black/45 hover:text-suply-black transition-colors">
          ← Back to Suply.co
        </a>
      </nav>

      <div className="max-w-[760px] mx-auto px-6 md:px-12 pt-14 pb-6">
        <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-suply-black/35 mb-4">Legal</p>
        <h1 className="font-display font-extrabold text-[48px] md:text-[64px] uppercase text-suply-black leading-[1.0] mb-5">
          {title}
        </h1>
        <p className="text-[14px] text-suply-black/40">Effective date: {effectiveDate}</p>
      </div>

      <div className="max-w-[760px] mx-auto px-6 md:px-12 pb-24">
        <div className="border-t border-suply-black/10 pt-10">
          {sections.map((s, i) => (
            <div key={i} className="mb-12">
              <h2 className="font-display font-extrabold text-[22px] uppercase text-suply-black mb-4 leading-tight">
                {i + 1}. {s.heading}
              </h2>
              <div className="text-[15px] text-suply-black/75 leading-[1.75] space-y-3">
                {s.content}
              </div>
            </div>
          ))}
        </div>
      </div>

      <footer className="border-t border-suply-black/10 px-6 md:px-12 py-8 max-w-[760px] mx-auto flex flex-wrap gap-6 items-center justify-between">
        <p className="text-[13px] text-suply-black/35">&copy; {new Date().getFullYear()} Suply Ltd. All rights reserved.</p>
        <div className="flex gap-5">
          <a href="/terms" className="text-[13px] text-suply-black/40 hover:text-suply-black transition-colors">Terms</a>
          <a href="/privacy" className="text-[13px] text-suply-black/40 hover:text-suply-black transition-colors">Privacy</a>
          <a href="/cookies" className="text-[13px] text-suply-black/40 hover:text-suply-black transition-colors">Cookies</a>
        </div>
      </footer>
    </div>
  );
}
