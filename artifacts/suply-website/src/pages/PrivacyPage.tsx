import React from "react";
import { Helmet } from "react-helmet-async";
import { LegalPage } from "./LegalPage";

const P = ({ children }: { children: React.ReactNode }) => <p>{children}</p>;
const UL = ({ items }: { items: string[] }) => (
  <ul className="list-disc pl-5 space-y-1.5">
    {items.map((item, i) => <li key={i}>{item}</li>)}
  </ul>
);

export default function PrivacyPage() {
  return (
    <>
      <Helmet>
        <title>Privacy Policy — Suply</title>
        <meta name="description" content="How Suply collects, uses, and protects your personal data. Your rights under UK GDPR. Effective 9 May 2026." />
        <link rel="canonical" href="https://suply.co/privacy" />
        <meta property="og:title" content="Privacy Policy — Suply" />
        <meta property="og:description" content="How Suply handles your personal data and your rights under UK GDPR." />
        <meta property="og:url" content="https://suply.co/privacy" />
        <meta name="twitter:title" content="Privacy Policy — Suply" />
        <meta name="twitter:description" content="How Suply handles your personal data and your rights under UK GDPR." />
      </Helmet>
      <LegalPage
        title="Privacy Policy"
      effectiveDate="9 May 2026"
      sections={[
        {
          heading: "Who We Are",
          content: (
            <>
              <P>Suply Ltd ("Suply", "we", "us") is a cold chain intelligence company registered in England and Wales. We operate the Suply platform and related services that provide temperature monitoring and evidence records for exporters and logistics operators.</P>
              <P>For the purposes of UK GDPR and the Data Protection Act 2018, Suply Ltd is the Data Controller in respect of the personal data described in this policy.</P>
              <P>Our contact details: <a href="mailto:privacy@suply.ai" className="underline">privacy@suply.ai</a> · Suply Ltd, London, United Kingdom.</P>
            </>
          ),
        },
        {
          heading: "What Data We Collect",
          content: (
            <>
              <P><strong>Account and contact data:</strong> Name, work email address, company name, job title, and telephone number when you create an account or contact us.</P>
              <P><strong>Shipment and mission data:</strong> Cargo type, route, carrier, consignment reference, and shipment parameters you configure in the platform.</P>
              <P><strong>Device telemetry data:</strong> Temperature and humidity readings captured by Suply Devices, together with timestamps, location inferences from network checkpoints, and device identifiers.</P>
              <P><strong>Platform usage data:</strong> Log data, feature usage, report access, and session information collected when you use the platform.</P>
              <P><strong>Communications data:</strong> Content of emails and support conversations you have with us.</P>
              <P><strong>Financial data:</strong> Billing address and payment reference (we do not store card numbers — payments are processed by our payment provider).</P>
            </>
          ),
        },
        {
          heading: "How We Use Your Data",
          content: (
            <>
              <P>We use the data we collect to:</P>
              <UL items={[
                "Provide, operate, and improve the Suply Service, including generating shipment reports and evidence records.",
                "Manage your account, process orders, and handle billing.",
                "Send transactional communications (report delivery, alerts, invoices).",
                "Provide customer support and respond to enquiries.",
                "Send product updates and relevant commercial communications where you have consented or where we have a legitimate interest in doing so.",
                "Detect and prevent fraud, abuse, or security incidents.",
                "Comply with our legal obligations, including record-keeping requirements.",
                "Conduct anonymised analytics to understand platform usage and improve our product.",
              ]} />
            </>
          ),
        },
        {
          heading: "Tailoring This Website to Your Company",
          content: (
            <>
              <P>If you enter your company's website on our home page, we look up public information about the company (its own website and public trade records) to tailor the page: what it ships, where, how and with which carriers. This is information about the company, not about you. We keep it so the page can be tailored again when you return, and we may use it to contact the company about Suply.</P>
              <P>While a page is tailored to a company, we record how it is used: which sections are reached, time on the page, choices made on it (such as product or volume) and steps taken (such as sharing the page). This is linked to the company and to a random identifier for your browser session, not to your name or email address. A cookie remembers the company for up to 400 days; choose Reset on the page, or clear your cookies, to remove it.</P>
              <P>We also work out roughly where you are browsing from (country, and where available region and town), using your IP address on our own server with the IP to City Lite database by <a href="https://db-ip.com" target="_blank" rel="noopener noreferrer" className="underline">DB-IP</a> (licensed under CC BY 4.0). The page uses the country to choose closer examples and to offer it in Spanish. If you choose what you ship without entering a website, it also uses the approximate area (rounded to about 10 km, sent only to your own browser) to suggest the nearest seaport or airport. We include the approximate location in our internal notice when a website is entered, a tailored page is visited or a request is made. Your IP address is not stored or shared for this.</P>
              <P>If you ask us to email you the brief or request a pilot, we use your name, email address and role to send it, to follow up with you about it, and to keep a record of the request. We rely on our legitimate interest in responding to your request and in offering our service to the company. You can ask us to delete any of this at <a href="mailto:privacy@suply.ai" className="underline">privacy@suply.ai</a>.</P>
            </>
          ),
        },
        {
          heading: "Legal Basis for Processing",
          content: (
            <>
              <P><strong>Contract performance:</strong> Processing your account data, shipment data, and device telemetry is necessary to deliver the Service you have contracted with us for.</P>
              <P><strong>Legitimate interests:</strong> We process platform usage data and certain communications data on the basis of our legitimate interests in operating a secure, reliable service and in understanding how customers use our product. We have assessed that these interests are not overridden by your privacy rights.</P>
              <P><strong>Consent:</strong> Where we send marketing communications to individuals who are not existing customers, we rely on your consent. You can withdraw consent at any time by clicking "unsubscribe" or contacting us.</P>
              <P><strong>Legal obligation:</strong> We retain certain financial and contract records to comply with applicable law.</P>
            </>
          ),
        },
        {
          heading: "Who We Share Data With",
          content: (
            <>
              <P>We share your data only where necessary:</P>
              <UL items={[
                "Authorised Parties you invite to view your shipment records (importers, surveyors, insurers, brokers, 3PLs). You control this sharing via the platform.",
                "Cloud infrastructure and hosting providers (data processed under Data Processing Agreements).",
                "Payment processors for billing.",
                "Email and communications platforms for transactional and support communications.",
                "Analytics tools (using anonymised or pseudonymised data).",
                "Law enforcement or regulatory authorities where required by law.",
              ]} />
              <P>We do not sell your personal data to third parties. We do not share Customer Data with advertisers.</P>
            </>
          ),
        },
        {
          heading: "International Data Transfers",
          content: (
            <>
              <P>Suply is based in the United Kingdom. Some of our service providers are located outside the UK and EEA. Where we transfer personal data internationally, we ensure appropriate safeguards are in place, such as UK International Data Transfer Agreements (IDTAs) or Standard Contractual Clauses.</P>
              <P>You may request details of the safeguards we rely on for specific transfers by contacting us at privacy@suply.ai.</P>
            </>
          ),
        },
        {
          heading: "How Long We Keep Your Data",
          content: (
            <>
              <P><strong>Active accounts:</strong> We retain your data for as long as your account remains active.</P>
              <P><strong>Shipment and device data:</strong> We retain shipment records for 7 years from the date of the shipment to support potential insurance and trade claims, which can arise years after delivery.</P>
              <P><strong>After termination:</strong> Following account closure, we retain data for 12 months to allow for data export requests, then delete it subject to any mandatory legal retention obligations.</P>
              <P><strong>Marketing data:</strong> We retain marketing preferences and suppression records for up to 3 years after your last interaction with us.</P>
            </>
          ),
        },
        {
          heading: "Your Rights",
          content: (
            <>
              <P>Under UK GDPR, you have the right to:</P>
              <UL items={[
                "Access — request a copy of the personal data we hold about you.",
                "Rectification — ask us to correct inaccurate or incomplete data.",
                "Erasure — request deletion of your personal data where we no longer have a lawful basis to retain it.",
                "Restriction — ask us to restrict processing of your data in certain circumstances.",
                "Portability — receive your data in a structured, machine-readable format where processing is based on consent or contract.",
                "Object — object to processing based on legitimate interests, including profiling.",
                "Withdraw consent — where processing is based on consent, withdraw it at any time without affecting prior processing.",
              ]} />
              <P>To exercise any of these rights, contact us at <a href="mailto:privacy@suply.ai" className="underline">privacy@suply.ai</a>. We will respond within one month. You also have the right to lodge a complaint with the UK Information Commissioner's Office (ICO) at <a href="https://ico.org.uk" target="_blank" rel="noopener noreferrer" className="underline">ico.org.uk</a>.</P>
            </>
          ),
        },
        {
          heading: "Security",
          content: (
            <>
              <P>We implement technical and organisational security measures appropriate to the risk, including encryption of data in transit and at rest, access controls, and regular security assessments.</P>
              <P>No system is completely secure. In the event of a personal data breach that is likely to result in a risk to your rights and freedoms, we will notify you and the ICO as required by law.</P>
            </>
          ),
        },
        {
          heading: "Cookies",
          content: (
            <P>We use cookies and similar technologies on our website. For details, please see our <a href="/cookies" className="underline">Cookie Policy</a>.</P>
          ),
        },
        {
          heading: "Changes to This Policy",
          content: (
            <>
              <P>We may update this Privacy Policy from time to time. We will notify you of material changes by email or via the platform. The effective date at the top of this page will always reflect the latest version.</P>
              <P>We encourage you to review this policy periodically.</P>
            </>
          ),
        },
        {
          heading: "Contact Us",
          content: (
            <>
              <P>For any questions, requests, or concerns about how we handle your personal data:</P>
              <P><strong>Suply Ltd</strong><br />London, United Kingdom<br /><a href="mailto:privacy@suply.ai" className="underline text-suply-black">privacy@suply.ai</a></P>
            </>
          ),
        },
      ]}
    />
    </>
  );
}
