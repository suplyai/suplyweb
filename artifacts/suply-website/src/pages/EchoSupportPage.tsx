import React, { useId, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Layout, PageHero } from "@/components/site/Layout";
import { ButtonLink, MediaFrame } from "@/components/site/primitives";
import { ClipReveal, Parallax, Reveal, SplitReveal, Stagger, StaggerItem } from "@/components/site/motion";
import { StepCard } from "@/components/app-support/AppSupport";
import { cn } from "@/lib/utils";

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

const SUPPORT_MAILTO = "mailto:hello@suply.ai?subject=Echo%20App%20Support";

const STEPS: { title: string; body: string }[] = [
  {
    title: "Download Suply Echo",
    body: "Install the Suply Echo app from the App Store on your iPhone or iPad. Requires iOS 16 or later and Bluetooth enabled.",
  },
  {
    title: "Identify your shipment",
    body: "Scan the QR code on your shipment documentation, or manually enter the container number or airway bill number. Either will locate the shipment in the system.",
  },
  {
    title: "Position yourself near the cargo",
    body: "For sea freight, stand within approximately 10 metres of an open shipping container. For air freight, stand in front of the pallets. You do not need to locate individual devices.",
  },
  {
    title: "Let the app scan automatically",
    body: "The app will automatically detect and connect to all Suply Echo devices associated with the shipment. No manual pairing is required.",
  },
  {
    title: "Data is collected from all devices",
    body: "The app downloads the full condition log from every device in the shipment simultaneously. This covers all temperature and humidity records since departure.",
  },
  {
    title: "View and share your report",
    body: "Your condition report is displayed instantly. You can export it as a PDF or share it directly from the app.",
  },
];

const linkCls = "link-underline text-ink";

const FAQS: { q: string; a: React.ReactNode }[] = [
  {
    q: "Which devices does the app support?",
    a: "Suply Echo works exclusively with Suply Echo bluetooth data loggers. It is not compatible with third-party loggers or USB devices.",
  },
  {
    q: "How do I identify my shipment?",
    a: "You can either scan the QR code on your shipment documentation, or type in the container number (sea freight) or airway bill number (air freight). Both methods will locate the correct shipment.",
  },
  {
    q: "Do I need to find each device individually?",
    a: "No. Once you have identified your shipment and are standing near the cargo, the app scans and collects data from all Echo devices automatically. There is no manual pairing required.",
  },
  {
    q: "How close do I need to be to the cargo?",
    a: "For sea freight, stand within approximately 10 metres of an open shipping container. For air freight, stand in front of the pallets. The container or unit load device must be accessible — the app cannot read through closed, sealed metal doors.",
  },
  {
    q: "Can I use the app on multiple shipments?",
    a: "Yes. Simply enter a new container number, airway bill, or scan a new QR code to switch to a different shipment.",
  },
  {
    q: "Is an internet connection required?",
    a: "An internet connection is required to upload your report to the Suply platform and send it to your team. Downloading data from the physical device works offline.",
  },
  {
    q: "What iOS version is required?",
    a: "Suply Echo requires iOS 16.0 or later running on an iPhone with Bluetooth LE support.",
  },
  {
    q: "My download is stuck or incomplete. What should I do?",
    a: "Move closer to the device, ensure the screen stays on, and avoid switching apps during the download. If the issue persists, close and reopen the app and try again.",
  },
  {
    q: "How do I delete my data or account?",
    a: (
      <>
        Email us at{" "}
        <a href="mailto:hello@suply.ai" className={linkCls}>
          hello@suply.ai
        </a>{" "}
        with the subject line 'Delete my data' and we will process your request within 30 days in accordance with our{" "}
        <a href="/privacy" className={linkCls}>
          Privacy Policy
        </a>
        .
      </>
    ),
  },
];

/** Plus that turns into a minus when its row is open. */
function PlusMinus({ open }: { open: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors duration-500 ease-brand",
        open ? "border-gray-30 bg-white text-ink" : "border-ink bg-ink text-white group-hover:bg-gray-80",
      )}
    >
      <span className="absolute h-[1.5px] w-3 bg-current" />
      <span
        className={cn(
          "absolute h-3 w-[1.5px] bg-current transition-transform duration-500 ease-brand",
          open ? "scale-y-0" : "scale-y-100",
        )}
      />
    </span>
  );
}

/** Accordion row. Answers stay in the HTML (for search and no-JS); closed ones collapse to zero height. */
function FaqItem({ q, a, open, onToggle }: { q: string; a: React.ReactNode; open: boolean; onToggle: () => void }) {
  const id = useId();
  return (
    <div className="border-b border-gray-20">
      <h3>
        <button
          type="button"
          id={`${id}-q`}
          aria-expanded={open}
          aria-controls={`${id}-a`}
          onClick={onToggle}
          className="group flex w-full items-center justify-between gap-6 py-6 text-left md:py-7"
        >
          <span className="type-h5 font-normal">{q}</span>
          <PlusMinus open={open} />
        </button>
      </h3>
      <div
        id={`${id}-a`}
        role="region"
        aria-labelledby={`${id}-q`}
        inert={!open}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-500 ease-brand motion-reduce:transition-none",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="overflow-hidden">
          <p className="text-l-body max-w-[40rem] pb-7 pr-10 text-gray-60">{a}</p>
        </div>
      </div>
    </div>
  );
}

function Faq() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  return (
    <div>
      {FAQS.map((f, i) => (
        <FaqItem key={f.q} q={f.q} a={f.a} open={openIdx === i} onToggle={() => setOpenIdx((v) => (v === i ? null : i))} />
      ))}
    </div>
  );
}

export default function EchoSupportPage() {
  return (
    <Layout lang="en">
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

      {/* Hero */}
      <PageHero
        title="We're here to help."
        intro="Suply Echo is the companion app for Suply Echo bluetooth loggers. Scan a QR code or enter a shipment reference, stand near your cargo, and the app automatically collects data from every device in the shipment."
        className="pb-12 md:pb-16"
      >
        <ButtonLink href={SUPPORT_MAILTO}>Email support</ButtonLink>
      </PageHero>

      {/* Framed scene */}
      <div className="container-x">
        <ClipReveal className="rounded-[2rem] max-md:rounded-[1.25rem]">
          <MediaFrame innerClassName="aspect-[4/3] bg-gray-10 md:aspect-[16/8]">
            <Parallax amount={40} scale={[1.12, 1]} className="absolute inset-0">
              <img
                src="/portwork_scan.webp"
                alt=""
                width={1402}
                height={1122}
                className="h-full w-full object-cover object-[50%_58%]"
              />
            </Parallax>
          </MediaFrame>
        </ClipReveal>
      </div>

      {/* Getting started */}
      <section className="section" aria-labelledby="getting-started">
        <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-[calc(var(--header-h)+2.5rem)]">
              <SplitReveal id="getting-started" text="How to use the app" className="type-h1" />
              <Reveal delay={0.1} className="mt-10 hidden lg:block">
                <div className="relative aspect-[5/4] overflow-hidden rounded-[2rem] bg-sage-20">
                  <div aria-hidden className="dot-grid-ink absolute inset-0 opacity-60" />
                  <img
                    src="/handecho.webp"
                    alt=""
                    width={1395}
                    height={1127}
                    className="absolute inset-x-0 bottom-0 mx-auto h-[92%] w-auto object-contain"
                  />
                </div>
              </Reveal>
            </div>
          </div>

          <Stagger as="ol" className="flex flex-col gap-3 lg:col-span-7">
            {STEPS.map((step, i) => (
              <StaggerItem as="li" key={step.title}>
                <StepCard n={i + 1} title={step.title}>
                  <p>{step.body}</p>
                </StepCard>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* FAQ */}
      <section className="section pt-0 lg:pt-0" aria-labelledby="common-questions">
        <div className="container-x">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <SplitReveal id="common-questions" text="Common questions" className="type-h1" />
              <Reveal delay={0.1} className="mt-10 border-t border-gray-20">
                <Faq />
              </Reveal>
            </div>
            <div className="hidden lg:col-span-5 lg:block">
              <div className="sticky top-[calc(var(--header-h)+2.5rem)]">
                <ClipReveal className="rounded-[2rem]">
                  <MediaFrame innerClassName="aspect-[4/5] bg-gray-10">
                    <Parallax amount={30} scale={[1.1, 1]} className="absolute inset-0">
                      <img
                        src="/cargopl1.webp"
                        alt=""
                        width={1536}
                        height={1024}
                        className="h-full w-full object-cover object-[62%_50%]"
                      />
                    </Parallax>
                  </MediaFrame>
                </ClipReveal>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section className="pb-4 md:pb-6" aria-labelledby="still-need-help">
        <div className="container-wide">
          <div className="surface-panel relative overflow-hidden bg-sage-20">
            <div aria-hidden className="dot-grid-ink absolute inset-0 opacity-70 mask-fade-b" />
            <div className="container-x relative grid gap-12 py-20 md:py-28 lg:grid-cols-12 lg:items-end lg:gap-16">
              <div className="lg:col-span-7">
                <SplitReveal id="still-need-help" text="Still need help?" className="type-h1" />
                <Reveal delay={0.1}>
                  <p className="text-xl-body mt-6 max-w-[34rem] text-sage-60">
                    Our team typically responds within one business day. Include your device ID and a description of the issue for the fastest resolution.
                  </p>
                </Reveal>
              </div>
              <Reveal delay={0.15} className="lg:col-span-5">
                <div className="on-dark rounded-[1.5rem] bg-ink p-6 text-white md:p-8">
                  <p className="type-h3">Get in touch</p>
                  <p className="mt-3 flex items-start gap-2.5 text-[0.9375rem] leading-snug text-white/60">
                    <span aria-hidden className="relative mt-[0.4em] flex h-2 w-2 shrink-0">
                      <span className="absolute inset-0 animate-ping-slow rounded-full bg-signal" />
                      <span className="relative h-2 w-2 rounded-full bg-signal" />
                    </span>
                    Available Monday – Friday, 09:00 – 18:00 GMT
                  </p>
                  <ButtonLink href={SUPPORT_MAILTO} variant="light-lg" className="mt-8 w-full sm:w-auto">
                    hello@suply.ai
                  </ButtonLink>
                </div>
              </Reveal>
            </div>
            <div className="container-x relative">
              <p className="border-t border-sage-30 py-6 text-[0.875rem] text-sage-60">Suply Ltd · 20 Wenlock Rd, London N1 7GU, UK</p>
            </div>
          </div>
        </div>
      </section>
      <div className="h-16 md:h-24" aria-hidden />
    </Layout>
  );
}
