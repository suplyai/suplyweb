import React from "react";
import { Helmet } from "react-helmet-async";
import { LegalPage } from "./LegalPage";

const P = ({ children }: { children: React.ReactNode }) => <p>{children}</p>;

interface CookieRow { name: string; purpose: string; duration: string; }
function CookieTable({ rows }: { rows: CookieRow[] }) {
  return (
    <div className="overflow-x-auto -mx-0 mt-2">
      <table className="w-full text-[13px] border-collapse">
        <thead>
          <tr className="border-b border-suply-black/10 text-left">
            <th className="py-2 pr-4 font-semibold text-suply-black/60 font-sans uppercase tracking-wide text-[11px]">Cookie</th>
            <th className="py-2 pr-4 font-semibold text-suply-black/60 font-sans uppercase tracking-wide text-[11px]">Purpose</th>
            <th className="py-2 font-semibold text-suply-black/60 font-sans uppercase tracking-wide text-[11px]">Duration</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-suply-black/[0.06]">
              <td className="py-2.5 pr-4 font-mono text-[12px] text-suply-black/70 align-top">{r.name}</td>
              <td className="py-2.5 pr-4 text-suply-black/65 align-top">{r.purpose}</td>
              <td className="py-2.5 text-suply-black/50 align-top whitespace-nowrap">{r.duration}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function CookiePage() {
  return (
    <>
      <Helmet>
        <title>Cookie Policy — Suply</title>
        <meta name="description" content="How Suply uses cookies, including strictly necessary, functional, and analytics cookies. Manage your preferences." />
        <link rel="canonical" href="https://suply.co/cookies" />
        <meta property="og:title" content="Cookie Policy — Suply" />
        <meta property="og:description" content="How Suply uses cookies and how to manage your preferences." />
        <meta property="og:url" content="https://suply.co/cookies" />
        <meta name="twitter:title" content="Cookie Policy — Suply" />
        <meta name="twitter:description" content="How Suply uses cookies and how to manage your preferences." />
      </Helmet>
      <LegalPage
        title="Cookie Policy"
      effectiveDate="9 May 2026"
      sections={[
        {
          heading: "What Are Cookies",
          content: (
            <>
              <P>Cookies are small text files placed on your device when you visit a website. They allow the website to recognise your device on subsequent visits, remember your preferences, and measure how you interact with the site.</P>
              <P>We also use similar technologies such as local storage and session storage for functional purposes on the Suply platform.</P>
            </>
          ),
        },
        {
          heading: "How We Use Cookies",
          content: (
            <P>Suply uses cookies for three purposes: to make the website and platform function correctly (strictly necessary), to remember your preferences (functional), and to understand how visitors use our site so we can improve it (analytics). We do not use cookies for advertising or for tracking you across third-party websites.</P>
          ),
        },
        {
          heading: "Strictly Necessary Cookies",
          content: (
            <>
              <P>These cookies are required for the website and platform to operate. They cannot be disabled without breaking core functionality. No consent is required for these cookies.</P>
              <CookieTable rows={[
                { name: "session", purpose: "Maintains your authenticated session on the Suply platform.", duration: "Session" },
                { name: "csrf_token", purpose: "Protects against cross-site request forgery attacks.", duration: "Session" },
              ]} />
            </>
          ),
        },
        {
          heading: "Functional Cookies",
          content: (
            <>
              <P>These cookies remember choices you make to provide a more personalised experience. You can disable them, but this may affect your experience.</P>
              <CookieTable rows={[
                { name: "suply_theme", purpose: "Remembers your display preferences.", duration: "1 year" },
                { name: "suply-lang-v1 (local storage)", purpose: "Remembers the language the site is shown in: the one you chose, or Spanish if your browser is set to Spanish or you are visiting from a Spanish-speaking country. Change it any time with the EN/ES switch or \"View in English\".", duration: "Until you change it" },
                { name: "suply-lang-switched (session storage)", purpose: "Shows the note that a page was switched to Spanish for you, until you choose a language.", duration: "Session" },
                { name: "suply-visitor-country (session storage)", purpose: "The country your visit comes from, worked out from your connection's address and kept for this visit only, so we do not look it up on every page. Used to pick the language and the examples shown.", duration: "Session" },
                { name: "suply_company", purpose: "Set only if you enter your company website on the home page. Remembers that website and the choices you made (such as what you ship), so the site stays tailored to your company when you come back. Choose Reset on the home page to clear it.", duration: "400 days" },
                { name: "suply-personalisation-v1 (local storage)", purpose: "Keeps the tailored view for your company on this device, so the page does not need to look your company up again. Cleared when you choose Reset.", duration: "Until reset" },
                { name: "suply-visit-v1 (session storage)", purpose: "Marks the start of a visit, so a return visit with a remembered company is recognised once.", duration: "Session" },
                { name: "suply-activity-session-v1 (session storage)", purpose: "A random identifier for this visit, used only while the page is tailored to a company, so what was looked at on that visit is recorded together. Not linked to your name or email address.", duration: "Session" },
              ]} />
            </>
          ),
        },
        {
          heading: "Analytics Cookies",
          content: (
            <>
              <P>We use analytics tools to understand how visitors interact with our website — for example, which pages are viewed most, how long visitors stay, and where they come from. This helps us improve the site and product.</P>
              <P>Analytics data is aggregated and does not identify you personally. Where analytics providers set cookies, we ensure they operate under appropriate data processing agreements.</P>
              <CookieTable rows={[
                { name: "_ph_*", purpose: "PostHog analytics — session recording and feature usage metrics. Data is anonymised before processing.", duration: "1 year" },
                { name: "_ga, _ga_*", purpose: "Google Analytics — aggregate website traffic measurement. IP addresses are anonymised.", duration: "2 years" },
              ]} />
              <P>You can opt out of analytics cookies at any time using the preference controls below, or by using your browser settings.</P>
            </>
          ),
        },
        {
          heading: "Third-Party Cookies",
          content: (
            <>
              <P>Our website embeds the Cal.com scheduling widget to allow you to book meetings directly. Cal.com may set cookies when you interact with the booking calendar. These cookies are governed by <a href="https://cal.com/privacy" target="_blank" rel="noopener noreferrer" className="underline">Cal.com's Privacy Policy</a>.</P>
              <P>We do not embed social media trackers, advertising pixels, or retargeting scripts.</P>
            </>
          ),
        },
        {
          heading: "Managing Cookies",
          content: (
            <>
              <P>You can control cookies in several ways:</P>
              <P><strong>Browser settings:</strong> All modern browsers allow you to view, delete, and block cookies. Consult your browser's help documentation:</P>
              <ul className="list-disc pl-5 space-y-1.5 text-[15px] text-suply-black/75">
                <li><a href="https://support.google.com/chrome/answer/95647" target="_blank" rel="noopener noreferrer" className="underline">Google Chrome</a></li>
                <li><a href="https://support.mozilla.org/en-US/kb/clear-cookies-and-site-data-firefox" target="_blank" rel="noopener noreferrer" className="underline">Mozilla Firefox</a></li>
                <li><a href="https://support.apple.com/en-gb/guide/safari/sfri11471/mac" target="_blank" rel="noopener noreferrer" className="underline">Apple Safari</a></li>
                <li><a href="https://support.microsoft.com/en-us/microsoft-edge/delete-cookies-in-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09" target="_blank" rel="noopener noreferrer" className="underline">Microsoft Edge</a></li>
              </ul>
              <P>Blocking all cookies will prevent the Suply platform from functioning correctly. We recommend allowing strictly necessary and functional cookies while selectively managing analytics cookies.</P>
              <P><strong>Opt-out links:</strong> You can opt out of Google Analytics measurement at <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer" className="underline">tools.google.com/dlpage/gaoptout</a>.</P>
            </>
          ),
        },
        {
          heading: "Changes to This Policy",
          content: (
            <P>We may update this Cookie Policy as our technology or legal requirements change. The effective date at the top of this page will reflect the latest version. Where changes are material, we will notify you via the platform or by email.</P>
          ),
        },
        {
          heading: "Contact",
          content: (
            <>
              <P>Questions about our use of cookies:</P>
              <P><strong>Suply Ltd</strong><br />London, United Kingdom<br /><a href="mailto:privacy@suply.ai" className="underline text-suply-black">privacy@suply.ai</a></P>
            </>
          ),
        },
      ]}
    />
    </>
  );
}
