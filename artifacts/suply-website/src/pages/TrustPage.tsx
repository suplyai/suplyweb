import type { ReactNode } from "react";
import { Helmet } from "react-helmet-async";
import { Layout, PageHero, SectionHeader } from "@/components/site/Layout";
import { ButtonLink, CheckIcon, SmartLink } from "@/components/site/primitives";
import { CountUp, Parallax, Reveal, Stagger, StaggerItem } from "@/components/site/motion";
import { ArrowCard, BodyCopy, EditorialSplit, GrowFrame, StatusTag, type Status } from "@/components/company/parts";
import { cn } from "@/lib/utils";

const statusLabels: Record<Status, string> = {
  active: "Active",
  "in-progress": "In progress",
  roadmap: "2027 roadmap",
};

const Badge = ({ status, dark = false }: { status: Status; dark?: boolean }) => (
  <StatusTag status={status} label={statusLabels[status]} dark={dark} />
);

const compliance: { title: string; status: Status; body: string; tone: string; span: string }[] = [
  {
    title: "SOC 2 Type 2",
    status: "in-progress",
    body: "In progress with Vanta. Audit window underway, expected completion Q3 2026. The full report will be available under NDA on request.",
    tone: "bg-ink text-white",
    span: "lg:col-span-7",
  },
  {
    title: "GDPR & UK GDPR",
    status: "active",
    body: "Suply operates as a data processor for customer-uploaded shipment, sensor, and account data. Data is hosted in EU regions. Our DPA is available on request and is signed before any production data is processed.",
    tone: "bg-sage-20",
    span: "lg:col-span-5",
  },
  {
    title: "ICO registered",
    status: "active",
    body: "Suply is registered with the UK Information Commissioner's Office. This formally recognises Suply as a data processor under UK GDPR and confirms our obligations to UK-based customers and partners. Registration number available on request.",
    tone: "bg-gray-5",
    span: "lg:col-span-5",
  },
  {
    title: "ISO 27001",
    status: "in-progress",
    body: "In progress. Expected completion 2025. Not currently certified.",
    tone: "bg-white border border-gray-20",
    span: "lg:col-span-7",
  },
];

const ownership = [
  {
    title: "Your data is yours.",
    body: "Suply does not claim any rights to use, license, or repurpose customer data beyond the operation of the service.",
  },
  {
    title: "You can leave at any time.",
    body: "On termination, you can export all of your data in machine-readable formats (CSV, JSON). Suply deletes all customer data from production systems within 30 days of termination, and from backups within 90 days.",
  },
  {
    title: "Your partners' access ends with yours.",
    body: "When you terminate, any third parties you invited into shared records — surveyors, importers, underwriters — lose access at the same moment. No residual access. No archived copies.",
  },
];

const collected = [
  "Shipment metadata (mission identifiers, routes, carrier references, AWBs, BOLs, container numbers) — to construct the journey context for each mission.",
  "Environmental sensor readings (temperature, humidity, location at checkpoint) — to produce arrival reports and excursion analysis.",
  "Account information (email, name, role, organisation) — to authenticate users and manage access.",
  "Partner contact details (email and name of parties you invite into shared records) — to enable multi-party access.",
  "Network access logs (IP addresses, timestamps, user agents) — for security monitoring and incident response.",
  "Support interactions (messages, tickets, attachments) — to provide customer support.",
];

const neverDo = [
  "We never sell customer data. To anyone. Under any circumstances.",
  "We never share customer-identified data with third parties without your written consent.",
  "We never use customer data to train our own AI models or third-party AI models.",
  "We never access your data outside operational requirements — incident response, customer-requested support, or legally required disclosure. All access is logged.",
  "We never retain data after termination beyond the deletion windows above.",
];

const mayDo = [
  {
    title: "Aggregated industry insights",
    body: "We may produce anonymised insights — for example, seasonal claim-rate patterns by commodity, average dwell times at major ports, lane-level performance benchmarks. These are produced at a level of aggregation where individual customer activity cannot be identified or reverse-engineered. We use a defined anonymisation standard and document the threshold for any insight we publish.",
  },
  {
    title: "Public network data",
    body: "We may use generic carrier, vessel, route, and port performance data in our intelligence layer. This data is sourced from public AIS feeds, carrier APIs, and similar non-customer sources, and is available to all customers equally.",
  },
  {
    title: "Customer stories and case studies",
    body: "We may use explicitly-consented customer stories, quotes, and case studies in our marketing — only with written sign-off, and only with the level of detail you approve.",
  },
];

const aiItems = [
  {
    term: "Provider",
    body: "We use Anthropic's Claude through their enterprise API, on the no-training tier. Anthropic is contractually prohibited from training on data sent through our account. Data residency is governed by our enterprise agreement.",
  },
  {
    term: "What goes to AI providers",
    body: "Shipment metadata, environmental sensor readings, dwell phase information, and journey context — the operational data needed to produce a report.",
  },
  {
    term: "What never goes to AI providers",
    body: "Customer identity, partner contact details, account credentials, billing information, or anything outside the operational scope of producing the report.",
  },
  {
    term: "No model training on customer data",
    body: "Suply does not train its own foundational models on customer data. We do not fine-tune models on customer-identified data. Any internal model improvements are based on aggregated, anonymised feedback or synthetic data we generate ourselves.",
  },
  {
    term: "Human-in-the-loop",
    body: "AI-generated outputs are produced from your data but never used as the sole basis for an irreversible decision affecting your business without review. Reports are reviewed before they are issued. Claim packs are reviewed before they are filed.",
  },
];

/** Security practices as a bento. Figures shown large are taken from the item's own text. */
const security: { title: string; body: string; figure?: string; tone: string; span: string }[] = [
  { title: "Encryption", body: "All data is encrypted in transit (TLS 1.3) and at rest (AES-256).", figure: "AES-256", tone: "bg-ink text-white", span: "lg:col-span-2" },
  { title: "Access control", body: "Customer data is accessible only to a defined set of Suply employees on a need-to-know basis. All production access is logged and reviewed monthly.", tone: "bg-gray-5", span: "" },
  { title: "Authentication", body: "All Suply employee accounts require single sign-on with multi-factor authentication. Customer accounts support SSO and MFA on request.", tone: "bg-gray-5", span: "" },
  { title: "Incident response", body: "We maintain a documented incident response plan. In the event of a security incident affecting customer data, we will notify affected customers within 72 hours of confirmation, in line with GDPR requirements.", figure: "72 hours", tone: "bg-sage-20", span: "lg:col-span-2" },
  { title: "Audit logging", body: "All data access — by Suply employees, by customers, by invited partners — is logged. Customers can request their own audit logs at any time.", tone: "bg-gray-5", span: "" },
  { title: "Vendor security", body: "Every sub-processor is reviewed before onboarding for their own security posture, certifications, and data handling practices.", tone: "bg-gray-5", span: "" },
  { title: "Employee training", body: "All Suply employees complete security and data handling training on hire and annually thereafter.", tone: "bg-gray-5", span: "md:col-span-2 lg:col-span-1" },
];

const contacts = [
  { label: "Data & Privacy", email: "privacy@suply.ai", note: "DPA requests, sub-processor lists, audit reports" },
  { label: "Security", email: "security@suply.ai", note: "Security enquiries and incident reports" },
  { label: "General", email: "hello@suply.ai", note: "Everything else" },
];

/** A cross in a ring, for the hard limits. */
function NeverMark() {
  return (
    <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/25">
      <svg width="10" height="10" viewBox="0 0 9 9" fill="none">
        <path d="M1.5 1.5L7.5 7.5M7.5 1.5L1.5 7.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    </span>
  );
}

function Section({ children, className, id }: { children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={cn("section", className)}>
      <div className="container-x">{children}</div>
    </section>
  );
}

export default function TrustPage() {
  return (
    <Layout>
      <Helmet>
        <title>Trust &amp; Security — Suply</title>
        <meta name="description" content="Suply's security practices, compliance status, and data ownership policy. SOC 2 Type 2 in progress. GDPR compliant. Your data is always yours." />
        <link rel="canonical" href="https://suply.co/trust" />
        <meta property="og:title" content="Trust &amp; Security at Suply" />
        <meta property="og:description" content="SOC 2 Type 2 in progress. GDPR compliant. End-to-end encryption. No AI training on customer data. Your shipment data is always yours." />
        <meta property="og:url" content="https://suply.co/trust" />
        <meta name="twitter:title" content="Trust &amp; Security at Suply" />
        <meta name="twitter:description" content="SOC 2 Type 2 in progress. GDPR compliant. Your shipment data is always yours." />
      </Helmet>

      <PageHero
        title="Trust at Suply."
        intro={<p className="text-xl-body text-balance">Your data is yours. We protect it like our business depends on it — because it does.</p>}
        className="pb-12 md:pb-16"
      />

      {/* Framed media with the compliance status laid over it */}
      <Reveal y={40} className="container-wide">
        <GrowFrame>
          <div className="relative aspect-[4/5] sm:aspect-[16/10] lg:aspect-[16/7]">
            <Parallax amount={40} scale={[1.12, 1]} className="absolute inset-0">
              <img src="/aircargol.webp" alt="" className="h-full w-full object-cover" fetchPriority="high" />
            </Parallax>
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/40 via-ink/0 to-transparent" />
            <div aria-hidden className="glass-light absolute bottom-4 left-4 right-4 rounded-[1.25rem] p-4 sm:right-auto sm:w-[22rem] md:bottom-8 md:left-8 md:p-5">
              <ul className="divide-y divide-gray-20">
                {compliance.map((item) => (
                  <li key={item.title} className="flex items-center justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
                    <span className="text-[0.9375rem]">{item.title}</span>
                    <Badge status={item.status} />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </GrowFrame>
      </Reveal>

      {/* Compliance & certifications */}
      <Section>
        <SectionHeader title="Where we stand." />
        <Stagger className="mt-12 grid gap-4 md:mt-16 md:grid-cols-2 lg:grid-cols-12" stagger={0.08}>
          {compliance.map((item) => {
            const dark = item.tone.includes("bg-ink");
            return (
              // Wider screens: three shared rows per card, so titles in a row line up whatever the body length.
              <StaggerItem
                key={item.title}
                className={cn("card flex min-h-[17rem] flex-col md:row-span-3 md:grid md:min-h-0 md:grid-rows-subgrid md:gap-y-0 lg:p-9", item.tone, item.span)}
              >
                <div>
                  <Badge status={item.status} dark={dark} />
                </div>
                <h3 className="type-h2 mt-auto pt-12 md:mt-0 md:pt-28">{item.title}</h3>
                <p className={dark ? "text-body mt-4 max-w-[34rem] text-white/75" : "text-body mt-4 max-w-[34rem] text-gray-60"}>{item.body}</p>
              </StaggerItem>
            );
          })}
        </Stagger>
      </Section>

      {/* Data ownership */}
      <Section className="pt-0">
        <EditorialSplit title="Your data, your rules.">
          <ul className="border-t border-gray-20">
            {ownership.map((item, i) => (
              <Reveal as="li" key={item.title} delay={i * 0.06} className="flex gap-4 border-b border-gray-20 py-8 md:gap-6 md:py-10">
                <span aria-hidden className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sage-20 text-sage-60">
                  <CheckIcon />
                </span>
                <div>
                  <h3 className="type-h4">{item.title}</h3>
                  <p className="text-l-body mt-3 text-gray-60">{item.body}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </EditorialSplit>
      </Section>

      {/* What we collect */}
      <Section className="bg-gray-5">
        <EditorialSplit
          title="What we collect, and why."
          aside={<p className="text-l-body mt-6 max-w-[24rem] text-gray-60">We collect only what's needed to operate the service.</p>}
        >
          <Reveal>
            <ul className="overflow-hidden rounded-[1.5rem] bg-white">
              {collected.map((item) => {
                const [what, why] = item.split(" — ");
                return (
                  <li key={item} className="grid gap-2 border-b border-gray-10 px-5 py-5 last:border-0 md:grid-cols-2 md:gap-8 md:px-7 md:py-6">
                    <span className="text-[1.0625rem] leading-snug text-ink">{what}</span>
                    <span className="flex gap-3 text-[0.9375rem] leading-relaxed text-gray-60">
                      <span aria-hidden className="mt-[0.55rem] h-1.5 w-1.5 shrink-0 rounded-full bg-signal" />
                      <span>
                        <span className="sr-only"> — </span>
                        {why}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="type-h4 mt-10">That's the full list. We don't collect anything else.</p>
          </Reveal>
        </EditorialSplit>
      </Section>

      {/* Hard limits: sage band with dark translucent cards */}
      <section className="relative overflow-hidden bg-sage-20 py-24 md:py-32">
        <div aria-hidden className="pointer-events-none absolute -left-40 top-1/2 h-[42rem] w-[42rem] -translate-y-1/2 rounded-full bg-sage-30/50 blur-3xl" />
        <div className="container-x relative">
          <SectionHeader align="center" title="What we never do." />
          <Stagger className="mt-14 grid gap-3 sm:grid-cols-2 md:mt-20 lg:grid-cols-5" stagger={0.07}>
            {neverDo.map((item, i) => (
              <StaggerItem
                key={item}
                className={cn(
                  "card flex flex-col justify-between gap-8 bg-sage-50/90 text-white backdrop-blur-md sm:min-h-[15rem] md:min-h-[18rem]",
                  i === 0 && "bg-ink/90 sm:col-span-2 lg:col-span-1",
                )}
              >
                <NeverMark />
                <p className={i === 0 ? "text-[1.1875rem] leading-snug" : "text-[0.9375rem] leading-relaxed text-white/90"}>{item}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Permitted uses */}
      <Section>
        <SectionHeader title="What we may do, with care." />
        <Stagger className="mt-12 grid gap-4 md:mt-16 lg:grid-cols-3" stagger={0.08}>
          {mayDo.map((item) => (
            <StaggerItem key={item.title} className="card flex flex-col bg-gray-5 lg:p-8">
              <span aria-hidden className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-signal-deep">
                <CheckIcon />
              </span>
              <h3 className="type-h4 mt-10">{item.title}</h3>
              <p className="text-body mt-3 text-gray-60">{item.body}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </Section>

      {/* How we use AI */}
      <section className="section on-dark bg-ink text-white">
        <div className="container-x">
          <EditorialSplit
            dark
            title="How we use AI."
            aside={
              <p className="text-l-body mt-6 max-w-[26rem] text-white/70">
                Suply uses AI to generate parts of arrival reports, excursion analyses, claim pack narratives, and operational intelligence summaries. We are specific about how this works.
              </p>
            }
          >
            <dl className="border-t border-white/15">
              {aiItems.map((item, i) => (
                <Reveal key={item.term} delay={i * 0.05} className="grid gap-3 border-b border-white/15 py-8 md:grid-cols-[14rem_1fr] md:gap-8">
                  <dt className="flex items-center gap-3 text-[1.0625rem]">
                    <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-signal" />
                    {item.term}
                  </dt>
                  <dd className="text-[1.0625rem] leading-relaxed text-white/70">{item.body}</dd>
                </Reveal>
              ))}
            </dl>
          </EditorialSplit>
        </div>
      </section>

      {/* Sub-processors */}
      <Section>
        <EditorialSplit title="Who else touches your data.">
          <BodyCopy>
            <p>
              We use a small number of carefully selected sub-processors to operate the service. The current list is maintained at{" "}
              <SmartLink href="/sub-processors" className="link-underline text-ink">suply.co/sub-processors</SmartLink>. We notify customers of changes 30 days in advance, and any customer can subscribe to the change feed.
            </p>
            <p>Categories include: cloud infrastructure, database hosting, email and notification delivery, customer support tooling, error monitoring, analytics, and AI inference.</p>
          </BodyCopy>
          <Reveal delay={0.1} className="mt-10">
            <ArrowCard href="/sub-processors" tone="sage" className="min-h-[12rem] lg:p-8">
              <p className="type-h3 break-words">suply.co/sub-processors</p>
            </ArrowCard>
          </Reveal>
        </EditorialSplit>
      </Section>

      {/* Security practices */}
      <Section className="pt-0">
        <SectionHeader title="How we protect your data." />
        <Stagger className="mt-12 grid gap-4 md:mt-16 md:grid-cols-2 lg:grid-cols-3" stagger={0.06}>
          {security.map((item) => {
            const dark = item.tone.includes("bg-ink");
            return (
              <StaggerItem key={item.title} className={cn("card flex flex-col md:min-h-[15rem] lg:p-8", item.tone, item.span, item.figure && "md:col-span-2")}>
                <h3 className="type-h4">{item.title}</h3>
                {item.figure && (
                  <p className={cn("mt-8 text-[3.5rem] leading-none tracking-[-0.04em] md:text-[4.5rem]", dark ? "text-white" : "text-ink")} aria-hidden>
                    <CountUp value={item.figure} />
                  </p>
                )}
                <p className={dark ? "text-body mt-auto max-w-[36rem] pt-6 text-white/75 md:pt-8" : "text-body mt-auto max-w-[36rem] pt-6 text-gray-60 md:pt-8"}>{item.body}</p>
              </StaggerItem>
            );
          })}
        </Stagger>
      </Section>

      {/* Vulnerability reporting */}
      <section className="pb-24 md:pb-36">
        <div className="container-x">
          <Reveal>
            <div className="surface-panel on-dark relative grid gap-10 overflow-hidden bg-ink p-7 text-white md:p-12 lg:grid-cols-12 lg:gap-6 lg:p-16">
              <div aria-hidden className="dot-grid pointer-events-none absolute inset-0 opacity-50 mask-fade-b" />
              <div className="relative lg:col-span-7">
                <h2 className="type-h1">Reporting a vulnerability</h2>
                <p className="text-l-body mt-6 max-w-[36rem] text-white/75">
                  If you believe you've found a security vulnerability in Suply, please email{" "}
                  <a href="mailto:security@suply.ai" className="link-underline text-white">security@suply.ai</a>. We respond to all reports within 48 hours and work in good faith with researchers who report responsibly.
                </p>
                <ButtonLink href="mailto:security@suply.ai" variant="signal" className="mt-8">security@suply.ai</ButtonLink>
              </div>
              <div className="relative flex items-end lg:col-span-4 lg:col-start-9 lg:justify-end">
                <p aria-hidden className="text-[5rem] leading-none tracking-[-0.05em] md:text-[7rem]">
                  <CountUp value="48 hours" className="whitespace-nowrap" />
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Contact */}
      <Section className="pt-0">
        <SectionHeader title="Get in touch." />
        <Stagger className="mt-12 grid gap-4 md:mt-16 md:grid-cols-3" stagger={0.08}>
          {contacts.map((item) => (
            <StaggerItem key={item.email}>
              <ArrowCard href={`mailto:${item.email}`} tone="gray" className="h-full lg:p-8">
                <p className="text-sm font-medium text-gray-60">{item.label}</p>
                <p className="type-h4 mt-4 break-words">{item.email}</p>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-gray-60">{item.note}</p>
              </ArrowCard>
            </StaggerItem>
          ))}
        </Stagger>
        <p className="mt-10 text-sm text-gray-50">Suply Ltd is registered in England and Wales. Registered office: 20 Wenlock Road, London N1 7GU.</p>
      </Section>
    </Layout>
  );
}
