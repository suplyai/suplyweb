import React from "react";
import { Helmet } from "react-helmet-async";

const Badge = ({ status }: { status: "active" | "in-progress" | "roadmap" }) => {
  const styles = {
    active:      "bg-suply-mint text-suply-black",
    "in-progress": "bg-suply-cream text-suply-black",
    roadmap:     "bg-suply-black/8 text-suply-black/50",
  };
  const labels = {
    active: "Active",
    "in-progress": "In Progress",
    roadmap: "2027 Roadmap",
  };
  return (
    <span className={`inline-block font-sans font-medium text-[11px] tracking-[0.10em] uppercase px-2.5 py-1 rounded-full ${styles[status]}`}>
      {labels[status]}
    </span>
  );
};

const SectionLabel = ({ children }: { children: React.ReactNode }) => (
  <p className="font-display font-medium text-[11px] tracking-[0.14em] uppercase text-suply-black/35 mb-5">{children}</p>
);

const H2 = ({ children }: { children: React.ReactNode }) => (
  <h2 className="font-display font-extrabold text-[28px] md:text-[36px] uppercase text-suply-black leading-[1.0] mb-8">{children}</h2>
);

const Divider = () => <div className="border-t border-suply-black/8 my-16" />;

const NeverItem = ({ children }: { children: React.ReactNode }) => (
  <div className="flex gap-4 items-start py-5 border-b border-suply-white/10 last:border-0">
    <span className="mt-1 shrink-0 w-5 h-5 rounded-full border border-suply-white/30 flex items-center justify-center">
      <svg width="9" height="9" viewBox="0 0 9 9" fill="none">
        <path d="M1.5 1.5L7.5 7.5M7.5 1.5L1.5 7.5" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    </span>
    <p className="font-sans text-[16px] text-suply-white/85 leading-[1.6]">{children}</p>
  </div>
);

const SecurityItem = ({ title, body }: { title: string; body: string }) => (
  <div className="border border-suply-black/8 rounded-[14px] p-6">
    <p className="font-display font-extrabold text-[14px] uppercase tracking-wide text-suply-black mb-2">{title}</p>
    <p className="font-sans text-[15px] text-suply-black/65 leading-[1.65]">{body}</p>
  </div>
);

const BulletList = ({ items }: { items: string[] }) => (
  <ul className="space-y-3">
    {items.map((item, i) => (
      <li key={i} className="flex gap-3 items-start text-[15px] text-suply-black/70 leading-[1.65]">
        <span className="mt-[6px] shrink-0 w-1.5 h-1.5 rounded-full bg-suply-black/25" />
        {item}
      </li>
    ))}
  </ul>
);

export default function TrustPage() {
  return (
    <div className="min-h-screen bg-suply-white font-sans">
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

      {/* Nav */}
      <nav className="sticky top-0 z-10 bg-suply-white border-b border-suply-black/[0.08] px-6 md:px-12 py-4 flex items-center justify-between">
        <a href="/">
          <img src="/logo_white (1).png" alt="Suply" className="h-[26px] w-auto" style={{ filter: "invert(1)" }} />
        </a>
        <a href="/" className="text-[13px] text-suply-black/45 hover:text-suply-black transition-colors">
          ← Back to Suply.co
        </a>
      </nav>

      {/* Page header */}
      <div className="bg-suply-black px-6 md:px-12 lg:px-20 pt-20 pb-16">
        <div className="max-w-[1000px] mx-auto">
          <SectionLabel><span className="text-suply-white/30">Trust & Security</span></SectionLabel>
          <h1 className="font-display font-extrabold text-[56px] md:text-[80px] lg:text-[100px] uppercase text-suply-white leading-[1.0] mb-6">
            Trust at<br />Suply.
          </h1>
          <p className="font-sans text-[18px] md:text-[20px] text-suply-white/60 max-w-[600px] leading-[1.6]">
            Your data is yours. We protect it like our business depends on it — because it does.
          </p>
        </div>
      </div>

      <div className="max-w-[1000px] mx-auto px-6 md:px-12 lg:px-20 pt-16 pb-24">

        {/* Compliance & Certifications */}
        <section>
          <SectionLabel>Compliance & Certifications</SectionLabel>
          <H2>Where we stand.</H2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            <div className="border border-suply-black/8 rounded-[16px] p-7">
              <div className="flex items-start justify-between gap-3 mb-4">
                <p className="font-display font-extrabold text-[18px] uppercase text-suply-black leading-tight">SOC 2 Type 2</p>
                <Badge status="in-progress" />
              </div>
              <p className="text-[15px] text-suply-black/65 leading-[1.65]">In progress with Vanta. Audit window underway, expected completion Q3 2026. The full report will be available under NDA on request.</p>
            </div>

            <div className="border border-suply-black/8 rounded-[16px] p-7">
              <div className="flex items-start justify-between gap-3 mb-4">
                <p className="font-display font-extrabold text-[18px] uppercase text-suply-black leading-tight">GDPR & UK GDPR</p>
                <Badge status="active" />
              </div>
              <p className="text-[15px] text-suply-black/65 leading-[1.65]">Suply operates as a data processor for customer-uploaded shipment, sensor, and account data. Data is hosted in EU regions. Our DPA is available on request and is signed before any production data is processed.</p>
            </div>

            <div className="border border-suply-black/8 rounded-[16px] p-7">
              <div className="flex items-start justify-between gap-3 mb-4">
                <p className="font-display font-extrabold text-[18px] uppercase text-suply-black leading-tight">ICO Registered</p>
                <Badge status="active" />
              </div>
              <p className="text-[15px] text-suply-black/65 leading-[1.65]">Suply is registered with the UK Information Commissioner's Office. This formally recognises Suply as a data processor under UK GDPR and confirms our obligations to UK-based customers and partners. Registration number available on request.</p>
            </div>

            <div className="border border-suply-black/8 rounded-[16px] p-7">
              <div className="flex items-start justify-between gap-3 mb-4">
                <p className="font-display font-extrabold text-[18px] uppercase text-suply-black leading-tight">ISO 27001</p>
                <Badge status="in-progress" />
              </div>
              <p className="text-[15px] text-suply-black/65 leading-[1.65]">In progress. Expected completion 2025. Not currently certified.</p>
            </div>

          </div>
        </section>

        <Divider />

        {/* Data Ownership */}
        <section>
          <SectionLabel>Data Ownership</SectionLabel>
          <H2>Your data, your rules.</H2>
          <div className="space-y-6">
            <div className="flex gap-5 items-start">
              <span className="shrink-0 font-display font-extrabold text-[13px] text-suply-black/25 mt-1 w-6">01</span>
              <div>
                <p className="font-sans font-semibold text-[16px] text-suply-black mb-1">Your data is yours.</p>
                <p className="text-[15px] text-suply-black/65 leading-[1.65]">Suply does not claim any rights to use, license, or repurpose customer data beyond the operation of the service.</p>
              </div>
            </div>
            <div className="flex gap-5 items-start">
              <span className="shrink-0 font-display font-extrabold text-[13px] text-suply-black/25 mt-1 w-6">02</span>
              <div>
                <p className="font-sans font-semibold text-[16px] text-suply-black mb-1">You can leave at any time.</p>
                <p className="text-[15px] text-suply-black/65 leading-[1.65]">On termination, you can export all of your data in machine-readable formats (CSV, JSON). Suply deletes all customer data from production systems within 30 days of termination, and from backups within 90 days.</p>
              </div>
            </div>
            <div className="flex gap-5 items-start">
              <span className="shrink-0 font-display font-extrabold text-[13px] text-suply-black/25 mt-1 w-6">03</span>
              <div>
                <p className="font-sans font-semibold text-[16px] text-suply-black mb-1">Your partners' access ends with yours.</p>
                <p className="text-[15px] text-suply-black/65 leading-[1.65]">When you terminate, any third parties you invited into shared records — surveyors, importers, underwriters — lose access at the same moment. No residual access. No archived copies.</p>
              </div>
            </div>
          </div>
        </section>

        <Divider />

        {/* What we collect */}
        <section>
          <SectionLabel>Data Collection</SectionLabel>
          <H2>What we collect, and why.</H2>
          <p className="text-[15px] text-suply-black/65 mb-8 leading-[1.65]">We collect only what's needed to operate the service.</p>
          <BulletList items={[
            "Shipment metadata (mission identifiers, routes, carrier references, AWBs, BOLs, container numbers) — to construct the journey context for each mission.",
            "Environmental sensor readings (temperature, humidity, location at checkpoint) — to produce arrival reports and excursion analysis.",
            "Account information (email, name, role, organisation) — to authenticate users and manage access.",
            "Partner contact details (email and name of parties you invite into shared records) — to enable multi-party access.",
            "Network access logs (IP addresses, timestamps, user agents) — for security monitoring and incident response.",
            "Support interactions (messages, tickets, attachments) — to provide customer support.",
          ]} />
          <p className="text-[15px] font-semibold text-suply-black mt-8">That's the full list. We don't collect anything else.</p>
        </section>

        <Divider />

        {/* What we never do */}
        <section>
          <SectionLabel>Hard limits</SectionLabel>
          <H2>What we never do.</H2>
          <div className="bg-suply-black rounded-[20px] px-8 md:px-10 py-2">
            <NeverItem>We never sell customer data. To anyone. Under any circumstances.</NeverItem>
            <NeverItem>We never share customer-identified data with third parties without your written consent.</NeverItem>
            <NeverItem>We never use customer data to train our own AI models or third-party AI models.</NeverItem>
            <NeverItem>We never access your data outside operational requirements — incident response, customer-requested support, or legally required disclosure. All access is logged.</NeverItem>
            <NeverItem>We never retain data after termination beyond the deletion windows above.</NeverItem>
          </div>
        </section>

        <Divider />

        {/* What we may do */}
        <section>
          <SectionLabel>Permitted uses</SectionLabel>
          <H2>What we may do, with care.</H2>
          <div className="space-y-6">
            <div className="bg-suply-off-white rounded-[14px] p-6">
              <p className="font-sans font-semibold text-[15px] text-suply-black mb-2">Aggregated industry insights</p>
              <p className="text-[15px] text-suply-black/65 leading-[1.65]">We may produce anonymised insights — for example, seasonal claim-rate patterns by commodity, average dwell times at major ports, lane-level performance benchmarks. These are produced at a level of aggregation where individual customer activity cannot be identified or reverse-engineered. We use a defined anonymisation standard and document the threshold for any insight we publish.</p>
            </div>
            <div className="bg-suply-off-white rounded-[14px] p-6">
              <p className="font-sans font-semibold text-[15px] text-suply-black mb-2">Public network data</p>
              <p className="text-[15px] text-suply-black/65 leading-[1.65]">We may use generic carrier, vessel, route, and port performance data in our intelligence layer. This data is sourced from public AIS feeds, carrier APIs, and similar non-customer sources, and is available to all customers equally.</p>
            </div>
            <div className="bg-suply-off-white rounded-[14px] p-6">
              <p className="font-sans font-semibold text-[15px] text-suply-black mb-2">Customer stories and case studies</p>
              <p className="text-[15px] text-suply-black/65 leading-[1.65]">We may use explicitly-consented customer stories, quotes, and case studies in our marketing — only with written sign-off, and only with the level of detail you approve.</p>
            </div>
          </div>
        </section>

        <Divider />

        {/* How we use AI */}
        <section>
          <SectionLabel>Artificial intelligence</SectionLabel>
          <H2>How we use AI.</H2>
          <p className="text-[15px] text-suply-black/65 mb-8 leading-[1.65]">Suply uses AI to generate parts of arrival reports, excursion analyses, claim pack narratives, and operational intelligence summaries. We are specific about how this works.</p>

          <div className="border-l-2 border-suply-mint pl-6 mb-10 space-y-6">
            <div>
              <p className="font-sans font-semibold text-[15px] text-suply-black mb-1">Provider</p>
              <p className="text-[15px] text-suply-black/65 leading-[1.65]">We use Anthropic's Claude through their enterprise API, on the no-training tier. Anthropic is contractually prohibited from training on data sent through our account. Data residency is governed by our enterprise agreement.</p>
            </div>
            <div>
              <p className="font-sans font-semibold text-[15px] text-suply-black mb-1">What goes to AI providers</p>
              <p className="text-[15px] text-suply-black/65 leading-[1.65]">Shipment metadata, environmental sensor readings, dwell phase information, and journey context — the operational data needed to produce a report.</p>
            </div>
            <div>
              <p className="font-sans font-semibold text-[15px] text-suply-black mb-1">What never goes to AI providers</p>
              <p className="text-[15px] text-suply-black/65 leading-[1.65]">Customer identity, partner contact details, account credentials, billing information, or anything outside the operational scope of producing the report.</p>
            </div>
            <div>
              <p className="font-sans font-semibold text-[15px] text-suply-black mb-1">No model training on customer data</p>
              <p className="text-[15px] text-suply-black/65 leading-[1.65]">Suply does not train its own foundational models on customer data. We do not fine-tune models on customer-identified data. Any internal model improvements are based on aggregated, anonymised feedback or synthetic data we generate ourselves.</p>
            </div>
            <div>
              <p className="font-sans font-semibold text-[15px] text-suply-black mb-1">Human-in-the-loop</p>
              <p className="text-[15px] text-suply-black/65 leading-[1.65]">AI-generated outputs are produced from your data but never used as the sole basis for an irreversible decision affecting your business without review. Reports are reviewed before they are issued. Claim packs are reviewed before they are filed.</p>
            </div>
          </div>
        </section>

        <Divider />

        {/* Sub-processors */}
        <section>
          <SectionLabel>Sub-processors</SectionLabel>
          <H2>Who else touches your data.</H2>
          <p className="text-[15px] text-suply-black/65 leading-[1.65] mb-4">We use a small number of carefully selected sub-processors to operate the service. The current list is maintained at <a href="/sub-processors" className="text-suply-black underline underline-offset-2">suply.co/sub-processors</a>. We notify customers of changes 30 days in advance, and any customer can subscribe to the change feed.</p>
          <p className="text-[15px] text-suply-black/65 leading-[1.65]">Categories include: cloud infrastructure, database hosting, email and notification delivery, customer support tooling, error monitoring, analytics, and AI inference.</p>
        </section>

        <Divider />

        {/* Security practices */}
        <section>
          <SectionLabel>Security</SectionLabel>
          <H2>How we protect your data.</H2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <SecurityItem title="Encryption" body="All data is encrypted in transit (TLS 1.3) and at rest (AES-256)." />
            <SecurityItem title="Access control" body="Customer data is accessible only to a defined set of Suply employees on a need-to-know basis. All production access is logged and reviewed monthly." />
            <SecurityItem title="Authentication" body="All Suply employee accounts require single sign-on with multi-factor authentication. Customer accounts support SSO and MFA on request." />
            <SecurityItem title="Audit logging" body="All data access — by Suply employees, by customers, by invited partners — is logged. Customers can request their own audit logs at any time." />
            <SecurityItem title="Incident response" body="We maintain a documented incident response plan. In the event of a security incident affecting customer data, we will notify affected customers within 72 hours of confirmation, in line with GDPR requirements." />
            <SecurityItem title="Vendor security" body="Every sub-processor is reviewed before onboarding for their own security posture, certifications, and data handling practices." />
            <SecurityItem title="Employee training" body="All Suply employees complete security and data handling training on hire and annually thereafter." />
          </div>
        </section>

        <Divider />

        {/* Vulnerability reporting */}
        <section>
          <div className="bg-suply-cream rounded-[16px] p-8 md:p-10">
            <SectionLabel>Security research</SectionLabel>
            <p className="font-display font-extrabold text-[22px] uppercase text-suply-black mb-4 leading-tight">Reporting a vulnerability</p>
            <p className="text-[15px] text-suply-black/70 leading-[1.65]">If you believe you've found a security vulnerability in Suply, please email <a href="mailto:security@suply.ai" className="text-suply-black font-semibold underline underline-offset-2">security@suply.ai</a>. We respond to all reports within 48 hours and work in good faith with researchers who report responsibly.</p>
          </div>
        </section>

        <Divider />

        {/* Contact */}
        <section>
          <SectionLabel>Contact</SectionLabel>
          <H2>Get in touch.</H2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border border-suply-black/8 rounded-[14px] p-6">
              <p className="font-display font-extrabold text-[13px] uppercase tracking-wide text-suply-black/40 mb-3">Data & Privacy</p>
              <a href="mailto:privacy@suply.ai" className="font-sans font-medium text-[15px] text-suply-black hover:text-suply-black/60 transition-colors">privacy@suply.ai</a>
              <p className="text-[13px] text-suply-black/45 mt-2 leading-[1.5]">DPA requests, sub-processor lists, audit reports</p>
            </div>
            <div className="border border-suply-black/8 rounded-[14px] p-6">
              <p className="font-display font-extrabold text-[13px] uppercase tracking-wide text-suply-black/40 mb-3">Security</p>
              <a href="mailto:security@suply.ai" className="font-sans font-medium text-[15px] text-suply-black hover:text-suply-black/60 transition-colors">security@suply.ai</a>
              <p className="text-[13px] text-suply-black/45 mt-2 leading-[1.5]">Security enquiries and incident reports</p>
            </div>
            <div className="border border-suply-black/8 rounded-[14px] p-6">
              <p className="font-display font-extrabold text-[13px] uppercase tracking-wide text-suply-black/40 mb-3">General</p>
              <a href="mailto:hello@suply.ai" className="font-sans font-medium text-[15px] text-suply-black hover:text-suply-black/60 transition-colors">hello@suply.ai</a>
              <p className="text-[13px] text-suply-black/45 mt-2 leading-[1.5]">Everything else</p>
            </div>
          </div>
          <p className="text-[13px] text-suply-black/35 mt-8">Suply Ltd is registered in England and Wales. Registered office: 20 Wenlock Road, London N1 7GU.</p>
        </section>

      </div>

      {/* Footer */}
      <footer className="border-t border-suply-black/10 px-6 md:px-12 py-8 max-w-[1000px] mx-auto flex flex-wrap gap-6 items-center justify-between">
        <p className="text-[13px] text-suply-black/35">&copy; {new Date().getFullYear()} Suply Ltd. All rights reserved.</p>
        <div className="flex gap-5 flex-wrap">
          <a href="/trust" className="text-[13px] text-suply-black/60 hover:text-suply-black transition-colors">Trust</a>
          <a href="/terms" className="text-[13px] text-suply-black/40 hover:text-suply-black transition-colors">Terms</a>
          <a href="/privacy" className="text-[13px] text-suply-black/40 hover:text-suply-black transition-colors">Privacy</a>
          <a href="/cookies" className="text-[13px] text-suply-black/40 hover:text-suply-black transition-colors">Cookies</a>
        </div>
      </footer>

    </div>
  );
}
