import React from "react";
import { Helmet } from "react-helmet-async";

const SUB_PROCESSORS = [
  {
    category: "Cloud Infrastructure",
    vendors: [
      { name: "Amazon Web Services (AWS)", country: "United States", purpose: "Cloud compute, storage, and networking" },
    ],
  },
  {
    category: "Database Hosting",
    vendors: [
      { name: "Supabase", country: "United States", purpose: "Managed PostgreSQL database hosting" },
    ],
  },
  {
    category: "Email & Notification Delivery",
    vendors: [
      { name: "Postmark", country: "United States", purpose: "Transactional email delivery" },
    ],
  },
  {
    category: "Customer Support Tooling",
    vendors: [
      { name: "Plain", country: "United Kingdom", purpose: "Customer support and ticket management" },
    ],
  },
  {
    category: "Error Monitoring",
    vendors: [
      { name: "Sentry", country: "United States", purpose: "Application error tracking and performance monitoring" },
    ],
  },
  {
    category: "Analytics",
    vendors: [
      { name: "PostHog", country: "United States", purpose: "Product analytics and session recording" },
    ],
  },
  {
    category: "AI Inference",
    vendors: [
      { name: "OpenAI", country: "United States", purpose: "AI model inference for cold chain analysis features" },
    ],
  },
];

export default function SubProcessorsPage() {
  return (
    <div className="min-h-screen bg-suply-off-white">
      <Helmet>
        <title>Sub-processors — Suply</title>
        <meta name="description" content="List of Suply's approved data sub-processors including cloud infrastructure, database hosting, email delivery, and analytics providers." />
        <link rel="canonical" href="https://suply.co/sub-processors" />
        <meta property="og:title" content="Sub-processors — Suply" />
        <meta property="og:description" content="Suply's list of approved third-party data processors." />
        <meta property="og:url" content="https://suply.co/sub-processors" />
        <meta name="twitter:title" content="Sub-processors — Suply" />
        <meta name="twitter:description" content="Suply's list of approved third-party data processors." />
      </Helmet>
      <nav className="px-6 pt-6 pb-4 flex items-center">
        <a href="/" className="flex items-center">
          <img
            src="/logo_white (1).png"
            alt="Suply"
            className="h-[22px] w-auto"
            style={{ filter: "invert(1)" }}
          />
        </a>
      </nav>

      <main className="max-w-3xl mx-auto px-6 py-12">
        <div className="mb-10">
          <p className="font-sans text-[11px] font-semibold tracking-[0.12em] uppercase text-suply-black/35 mb-3">
            Legal
          </p>
          <h1 className="font-display text-[40px] md:text-[52px] uppercase text-suply-black leading-[0.95] mb-5">
            Sub-processors
          </h1>
          <p className="font-sans text-[15px] text-suply-black/60 leading-[1.65] max-w-xl">
            Suply Ltd uses a small number of carefully selected third-party sub-processors to operate the service. This list is kept current and customers are notified of any changes at least 30 days in advance.
          </p>
          <p className="font-sans text-[13px] text-suply-black/40 mt-3">
            Last updated: June 2026
          </p>
        </div>

        <div className="flex flex-col gap-8">
          {SUB_PROCESSORS.map((group) => (
            <section key={group.category}>
              <h2 className="font-sans text-[11px] font-semibold tracking-[0.12em] uppercase text-suply-black/35 mb-3">
                {group.category}
              </h2>
              <div className="border border-suply-black/[0.08] rounded-[14px] overflow-hidden divide-y divide-suply-black/[0.06]">
                {group.vendors.map((vendor) => (
                  <div
                    key={vendor.name}
                    className="px-5 py-4 bg-suply-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4"
                  >
                    <div>
                      <p className="font-sans font-medium text-[14px] text-suply-black">{vendor.name}</p>
                      <p className="font-sans text-[12px] text-suply-black/45 mt-0.5">{vendor.purpose}</p>
                    </div>
                    <span className="font-sans text-[12px] text-suply-black/35 flex-shrink-0">{vendor.country}</span>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-suply-black/[0.07]">
          <p className="font-sans text-[13px] text-suply-black/45 leading-[1.65]">
            To subscribe to change notifications or raise a concern about any sub-processor, contact us at{" "}
            <a
              href="mailto:privacy@suply.co"
              className="text-suply-black underline underline-offset-2 hover:text-suply-black/70"
            >
              privacy@suply.co
            </a>
            .
          </p>
          <p className="font-sans text-[13px] text-suply-black/45 leading-[1.65] mt-2">
            See also our <a href="/trust" className="text-suply-black underline underline-offset-2 hover:text-suply-black/70">Trust page</a> and <a href="/privacy" className="text-suply-black underline underline-offset-2 hover:text-suply-black/70">Privacy Policy</a>.
          </p>
        </div>
      </main>
    </div>
  );
}
