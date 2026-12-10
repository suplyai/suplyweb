import React from "react";
import { Helmet } from "react-helmet-async";

const ECHO_SUPPORT_FAQ_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Which devices does the Suply Echo app support?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Suply Echo works exclusively with Suply Echo bluetooth data loggers. It is not compatible with third-party loggers or USB devices.",
      },
    },
    {
      "@type": "Question",
      name: "How do I identify my shipment in the Suply Echo app?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "You can either scan the QR code on your shipment documentation, or type in the container number (sea freight) or airway bill number (air freight). Both methods will locate the correct shipment.",
      },
    },
    {
      "@type": "Question",
      name: "Do I need to find each Suply Echo device individually?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "No. Once you have identified your shipment and are standing near the cargo, the app scans and collects data from all Echo devices automatically. There is no manual pairing required.",
      },
    },
    {
      "@type": "Question",
      name: "How close do I need to be to the cargo to use Suply Echo?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "For sea freight, stand within approximately 10 metres of an open shipping container. For air freight, stand in front of the pallets. The container or unit load device must be accessible — the app cannot read through closed, sealed metal doors.",
      },
    },
    {
      "@type": "Question",
      name: "Is an internet connection required to use Suply Echo?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "An internet connection is required to upload your report to the Suply platform and send it to your team. Downloading data from the physical device works offline.",
      },
    },
    {
      "@type": "Question",
      name: "What iOS version is required for the Suply Echo app?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Suply Echo requires iOS 16.0 or later running on an iPhone with Bluetooth LE support.",
      },
    },
    {
      "@type": "Question",
      name: "What should I do if my Suply Echo download is stuck or incomplete?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Move closer to the device, ensure the screen stays on, and avoid switching apps during the download. If the issue persists, close and reopen the app and try again.",
      },
    },
  ],
};

const SectionLabel = ({ children }: { children: React.ReactNode }) => (
  <p className="font-display font-medium text-[11px] tracking-[0.14em] uppercase text-suply-black/35 mb-5">
    {children}
  </p>
);

const H2 = ({ children }: { children: React.ReactNode }) => (
  <h2 className="font-display font-extrabold text-[28px] md:text-[36px] uppercase text-suply-black leading-[1.0] mb-8">
    {children}
  </h2>
);

const Divider = () => <div className="border-t border-suply-black/8 my-16" />;

const FaqItem = ({ q, a }: { q: string; a: React.ReactNode }) => (
  <div className="py-6 border-b border-suply-black/8 last:border-0">
    <p className="font-sans font-semibold text-[16px] text-suply-black mb-2">{q}</p>
    <p className="font-sans text-[15px] text-suply-black/60 leading-[1.65]">{a}</p>
  </div>
);

const Step = ({ n, title, body }: { n: number; title: string; body: string }) => (
  <div className="flex gap-6 items-start py-6 border-b border-suply-black/8 last:border-0">
    <span className="shrink-0 w-9 h-9 rounded-full bg-suply-black flex items-center justify-center font-display font-extrabold text-suply-white text-[14px]">
      {n}
    </span>
    <div>
      <p className="font-sans font-semibold text-[16px] text-suply-black mb-1">{title}</p>
      <p className="font-sans text-[15px] text-suply-black/60 leading-[1.65]">{body}</p>
    </div>
  </div>
);

export default function EchoSupportPage() {
  return (
    <div className="bg-suply-off-white min-h-screen">
      <Helmet>
        <title>Suply Echo App Support — iOS Help &amp; FAQ</title>
        <meta name="description" content="Support and getting-started guide for the Suply Echo iOS app. Learn how to scan shipments, collect Bluetooth data, and troubleshoot common issues." />
        <link rel="canonical" href="https://suply.co/echo-support" />
        <meta property="og:title" content="Suply Echo iOS App Support" />
        <meta property="og:description" content="Getting started guide and FAQ for the Suply Echo iOS app. Device setup, scanning, reports, and troubleshooting." />
        <meta property="og:url" content="https://suply.co/echo-support" />
        <meta name="twitter:title" content="Suply Echo iOS App Support" />
        <meta name="twitter:description" content="Getting started guide and FAQ for the Suply Echo iOS app." />
        <script type="application/ld+json">{JSON.stringify(ECHO_SUPPORT_FAQ_SCHEMA)}</script>
      </Helmet>
      {/* Nav */}
      <nav className="bg-suply-off-white border-b border-suply-black/8 px-6 md:px-12 py-4 flex items-center justify-between">
        <a href="/" className="flex items-center">
          <img src="/logo_white (1).png" alt="Suply" className="h-[28px] w-auto" style={{ filter: "invert(1)" }} />
        </a>
        <a
          href="mailto:hello@suply.ai"
          className="font-sans text-[14px] text-suply-black/60 hover:text-suply-black transition-colors"
        >
          hello@suply.ai
        </a>
      </nav>

      <div className="max-w-[800px] mx-auto px-6 md:px-12 py-20">

        {/* Hero */}
        <SectionLabel>SUPLY ECHO · iOS APP SUPPORT</SectionLabel>
        <h1 className="font-display font-extrabold text-[48px] md:text-[72px] uppercase text-suply-black leading-[0.95] mb-6">
          WE'RE HERE TO HELP.
        </h1>
        <p className="font-sans text-[18px] text-suply-black/60 leading-[1.65] mb-4 max-w-[560px]">
          Suply Echo is the companion app for Suply Echo bluetooth loggers. Scan a QR code or enter a shipment reference, stand near your cargo, and the app automatically collects data from every device in the shipment.
        </p>
        <a
          href="mailto:hello@suply.ai?subject=Echo%20App%20Support"
          className="inline-flex items-center gap-2 bg-suply-black text-suply-white font-sans font-medium text-[14px] px-5 py-2.5 rounded-[8px] hover:bg-suply-black/80 transition-colors mt-2"
        >
          Email support →
        </a>

        <Divider />

        {/* Getting started */}
        <SectionLabel>GETTING STARTED</SectionLabel>
        <H2>HOW TO USE THE APP</H2>
        <div>
          <Step
            n={1}
            title="Download Suply Echo"
            body="Install the Suply Echo app from the App Store on your iPhone or iPad. Requires iOS 16 or later and Bluetooth enabled."
          />
          <Step
            n={2}
            title="Identify your shipment"
            body="Scan the QR code on your shipment documentation, or manually enter the container number or airway bill number. Either will locate the shipment in the system."
          />
          <Step
            n={3}
            title="Position yourself near the cargo"
            body="For sea freight, stand within approximately 10 metres of an open shipping container. For air freight, stand in front of the pallets. You do not need to locate individual devices."
          />
          <Step
            n={4}
            title="Let the app scan automatically"
            body="The app will automatically detect and connect to all Suply Echo devices associated with the shipment. No manual pairing is required."
          />
          <Step
            n={5}
            title="Data is collected from all devices"
            body="The app downloads the full condition log from every device in the shipment simultaneously. This covers all temperature and humidity records since departure."
          />
          <Step
            n={6}
            title="View and share your report"
            body="Your condition report is displayed instantly. You can export it as a PDF or share it directly from the app."
          />
        </div>

        <Divider />

        {/* FAQ */}
        <SectionLabel>FREQUENTLY ASKED QUESTIONS</SectionLabel>
        <H2>COMMON QUESTIONS</H2>
        <div>
          <FaqItem
            q="Which devices does the app support?"
            a="Suply Echo works exclusively with Suply Echo bluetooth data loggers. It is not compatible with third-party loggers or USB devices."
          />
          <FaqItem
            q="How do I identify my shipment?"
            a="You can either scan the QR code on your shipment documentation, or type in the container number (sea freight) or airway bill number (air freight). Both methods will locate the correct shipment."
          />
          <FaqItem
            q="Do I need to find each device individually?"
            a="No. Once you have identified your shipment and are standing near the cargo, the app scans and collects data from all Echo devices automatically. There is no manual pairing required."
          />
          <FaqItem
            q="How close do I need to be to the cargo?"
            a="For sea freight, stand within approximately 10 metres of an open shipping container. For air freight, stand in front of the pallets. The container or unit load device must be accessible — the app cannot read through closed, sealed metal doors."
          />
          <FaqItem
            q="Can I use the app on multiple shipments?"
            a="Yes. Simply enter a new container number, airway bill, or scan a new QR code to switch to a different shipment."
          />
          <FaqItem
            q="Is an internet connection required?"
            a="An internet connection is required to upload your report to the Suply platform and send it to your team. Downloading data from the physical device works offline."
          />
          <FaqItem
            q="What iOS version is required?"
            a="Suply Echo requires iOS 16.0 or later running on an iPhone with Bluetooth LE support."
          />
          <FaqItem
            q="My download is stuck or incomplete. What should I do?"
            a="Move closer to the device, ensure the screen stays on, and avoid switching apps during the download. If the issue persists, close and reopen the app and try again."
          />
          <FaqItem
            q="How do I delete my data or account?"
            a={
              <>
                Email us at{" "}
                <a href="mailto:hello@suply.ai" className="underline text-suply-black">
                  hello@suply.ai
                </a>{" "}
                with the subject line 'Delete my data' and we will process your request within 30 days in accordance with our{" "}
                <a href="/privacy" className="underline text-suply-black">
                  Privacy Policy
                </a>
                .
              </>
            }
          />
        </div>

        <Divider />

        {/* Contact */}
        <SectionLabel>CONTACT</SectionLabel>
        <H2>STILL NEED HELP?</H2>
        <p className="font-sans text-[16px] text-suply-black/60 leading-[1.65] mb-8 max-w-[500px]">
          Our team typically responds within one business day. Include your device ID and a description of the issue for the fastest resolution.
        </p>
        <div className="bg-suply-black rounded-[12px] p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <p className="font-display font-extrabold text-[22px] uppercase text-suply-white mb-1">GET IN TOUCH</p>
            <p className="font-sans text-[14px] text-suply-white/50">Available Monday – Friday, 09:00 – 18:00 GMT</p>
          </div>
          <a
            href="mailto:hello@suply.ai?subject=Echo%20App%20Support"
            className="shrink-0 inline-flex items-center gap-2 bg-suply-white text-suply-black font-sans font-medium text-[14px] px-5 py-2.5 rounded-[8px] hover:bg-suply-white/85 transition-colors"
          >
            hello@suply.ai →
          </a>
        </div>

        {/* Footer strip */}
        <div className="mt-16 pt-8 border-t border-suply-black/8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <p className="font-sans text-[13px] text-suply-black/30">
            © {new Date().getFullYear()} Suply Ltd · 20 Wenlock Rd, London N1 7GU, UK
          </p>
          <div className="flex items-center gap-4">
            <a href="/privacy" className="font-sans text-[13px] text-suply-black/40 hover:text-suply-black/70 transition-colors">Privacy Policy</a>
            <a href="/terms" className="font-sans text-[13px] text-suply-black/40 hover:text-suply-black/70 transition-colors">Terms</a>
          </div>
        </div>

      </div>
    </div>
  );
}
