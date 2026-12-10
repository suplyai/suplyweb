import { Helmet } from "react-helmet-async";
import { Layout, PageHero } from "@/components/site/Layout";
import { SmartLink } from "@/components/site/primitives";
import { Reveal } from "@/components/site/motion";
import { slugify } from "@/components/company/parts";

const SUB_PROCESSORS = [
  {
    category: "Cloud infrastructure",
    vendors: [
      { name: "Amazon Web Services (AWS)", country: "United States", purpose: "Cloud compute, storage, and networking" },
    ],
  },
  {
    category: "Database hosting",
    vendors: [
      { name: "Supabase", country: "United States", purpose: "Managed PostgreSQL database hosting" },
    ],
  },
  {
    category: "Email & notification delivery",
    vendors: [
      { name: "Postmark", country: "United States", purpose: "Transactional email delivery" },
    ],
  },
  {
    category: "Customer support tooling",
    vendors: [
      { name: "Plain", country: "United Kingdom", purpose: "Customer support and ticket management" },
    ],
  },
  {
    category: "Error monitoring",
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
    category: "AI inference",
    vendors: [
      { name: "OpenAI", country: "United States", purpose: "AI model inference for cold chain analysis features" },
    ],
  },
];

export default function SubProcessorsPage() {
  return (
    <Layout lang="en">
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

      <PageHero
        align="left"
        title="Sub-processors"
        intro={
          <>
            <p className="text-xl-body text-pretty">
              Suply Ltd uses a small number of carefully selected third-party sub-processors to operate the service. This list is kept current and customers are notified of any changes at least 30 days in advance.
            </p>
            <p className="text-body mt-4 text-gray-60">Last updated: June 2026</p>
          </>
        }
        className="pb-10 md:pb-14"
      />

      <div className="container-x pb-24 md:pb-36">
        <Reveal y={16}>
          <div className="max-w-[64rem] overflow-hidden rounded-[1.5rem] border border-gray-20 bg-white">
            {SUB_PROCESSORS.map((group) => {
              const id = `sp-${slugify(group.category)}`;
              return (
                <section
                  key={group.category}
                  aria-labelledby={id}
                  className="grid gap-4 border-b border-gray-20 px-5 py-6 last:border-0 md:grid-cols-12 md:gap-6 md:px-8 md:py-7"
                >
                  <h2 id={id} className="text-[0.9375rem] font-medium text-gray-60 md:col-span-4 md:pt-0.5">
                    {group.category}
                  </h2>
                  <ul className="space-y-5 md:col-span-8">
                    {group.vendors.map((vendor) => (
                      <li key={vendor.name} className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
                        <div>
                          <p className="text-[1.0625rem] font-medium leading-snug text-ink">{vendor.name}</p>
                          <p className="mt-1 text-[0.9375rem] leading-relaxed text-gray-60">{vendor.purpose}</p>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-gray-5 px-3 py-1.5 text-sm text-gray-70">
                          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-sage-50" />
                          {vendor.country}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        </Reveal>

        <div className="mt-12 max-w-[46rem] space-y-2 text-[0.9375rem] leading-relaxed text-gray-60">
          <p>
            To subscribe to change notifications or raise a concern about any sub-processor, contact us at{" "}
            <a href="mailto:privacy@suply.co" className="link-underline text-ink">
              privacy@suply.co
            </a>
            .
          </p>
          <p>
            See also our{" "}
            <SmartLink href="/trust" className="link-underline text-ink">
              Trust page
            </SmartLink>{" "}
            and{" "}
            <SmartLink href="/privacy" className="link-underline text-ink">
              Privacy Policy
            </SmartLink>
            .
          </p>
        </div>
      </div>
    </Layout>
  );
}
