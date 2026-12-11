import React from "react";
import { CalendarClock, Loader2 } from "lucide-react";
import { useLang } from "../i18n/LangContext";
import { looksLikeWebsite, usePersonalisation } from "../personalisation/PersonalisationContext";
import { COMMODITIES, COMMON_COMMODITIES } from "../personalisation/commodities";
import { laneArrow } from "../personalisation/labels";
import { track } from "../personalisation/activity";
import type { CommodityId } from "../personalisation/types";
import { onBooking, openCal } from "../lib/booking";
import { Arrow, buttonClass, CheckIcon } from "@/components/site/primitives";
import { Reveal, SplitReveal } from "@/components/site/motion";
import { BRIEF_COPY } from "./copy";
import { domainOf, looksLikeEmail, openLeadContext, prepareCompany, reportBooking, sendLead, tidyLane, websiteFromEmail } from "./lead";
import { timingLine } from "./seasons";
import { Confirmed, PilotSteps, Row, callWhen } from "./pilotParts";
// The select's drawn chevron.
import "@/components/tools/tools.css";

type Lang = "en" | "es";
type Status = "idle" | "preparing" | "sending" | "sent" | "fallback" | "booked" | "invalid";

/* Every product we plan for: the common ones first, then the rest by name, "other" last. */
function productOptions(lang: Lang): CommodityId[] {
  const rest = (Object.keys(COMMODITIES) as CommodityId[])
    .filter((id) => id !== "other" && !COMMON_COMMODITIES.includes(id))
    .sort((a, b) => COMMODITIES[a].label[lang].localeCompare(COMMODITIES[b].label[lang], lang));
  return [...COMMON_COMMODITIES, ...rest, ...(COMMODITIES.other ? (["other"] as CommodityId[]) : [])];
}

/**
 * The pilot for a visitor who hasn't looked their company up. They fill it in
 * themselves and the plan on the left fills in as they type. On request the
 * company is looked up behind the scenes, so it goes through exactly like a
 * drafted pilot; if the website can't be read, their details go with the
 * booking instead.
 */
export function OpenPilot() {
  const { lang: l } = useLang();
  const lang = l as Lang;
  const { view } = usePersonalisation();
  const c = BRIEF_COPY[lang].pilot;
  const o = c.open;
  const ids = React.useId();

  const [firstName, setFirstName] = React.useState("");
  const [lastName, setLastName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [role, setRole] = React.useState("");
  // Until they type their own, the website follows their work email, and the product and lane follow what they chose above.
  const [website, setWebsite] = React.useState<string | null>(null);
  const [product, setProduct] = React.useState<CommodityId | "" | null>(null);
  const [lane, setLane] = React.useState<string | null>(null);
  const [status, setStatus] = React.useState<Status>("idle");
  const [bookedAt, setBookedAt] = React.useState<string | null>(null);
  const token = React.useRef<string | null>(null);
  const listening = React.useRef(false);

  const site = website ?? websiteFromEmail(email) ?? "";
  const domain = looksLikeWebsite(site) ? domainOf(site) : null;
  const commodity: CommodityId | "" = product ?? view?.commodity ?? "";
  const laneText = lane ?? (view?.lane && !view.lane.illustrative ? laneArrow(view.lane, lang) : "");
  const preset = commodity ? COMMODITIES[commodity] : null;
  const mode = view && commodity === view.commodity ? view.mode : (preset?.defaultMode ?? "ocean");
  const originCountry = view && commodity === view.commodity ? view.originCountry : null;
  const timing = (commodity && timingLine(commodity, originCountry, lang)) || c.timingAny;
  const first = firstName.trim();
  const fullName = `${first} ${lastName.trim()}`.trim();
  const busy = status === "preparing" || status === "sending";

  const notes = () =>
    c.notes([domain, preset?.label[lang], laneText.trim() ? tidyLane(laneText) : null, role || null].filter(Boolean).join(" · "));

  const listenForBooking = () => {
    if (listening.current) return;
    listening.current = true;
    let done = false;
    onBooking((start) => {
      if (done) return;
      done = true;
      const t = start ? Date.parse(start) : NaN;
      setBookedAt(Number.isFinite(t) ? callWhen(new Date(t), lang) : null);
      setStatus("booked");
      track("call_booked");
      if (token.current) reportBooking(token.current, start);
    });
  };

  const bookCall = () => {
    track("call");
    openCal({ notes: notes(), name: fullName, email: email.trim() });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!first || !lastName.trim() || !looksLikeEmail(email) || !domain || !commodity) return setStatus("invalid");
    setStatus("preparing");
    let sent = false;
    if (await prepareCompany(site)) {
      setStatus("sending");
      const res = await sendLead({
        ...openLeadContext({ domain, lang, commodity, mode, lane: laneText.trim() || null, originCountry }),
        kind: "pilot",
        email: email.trim(),
        name: fullName,
        firstName: first,
        lastName: lastName.trim(),
        role: role || undefined,
      });
      if (res.ok) {
        sent = true;
        token.current = res.token;
        track("pilot_request");
      }
    }
    // Either way the call is the next step; without a request on file, the booking carries their details.
    setStatus(sent ? "sent" : "fallback");
    listenForBooking();
    bookCall();
  };

  const pending = (text: string) => <span className="text-white/35">{text}</span>;

  return (
    <section id="pilot" data-track="pilot" className="w-full bg-gray-5 py-16 sm:py-20 lg:py-28">
      <div className="container-x">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end lg:gap-12">
          <SplitReveal as="h2" text={o.title} className="type-h1 lg:col-span-8" />
          <Reveal delay={0.12} className="lg:col-span-4 lg:pb-1.5">
            <p className="text-l-body text-gray-60">{o.body}</p>
          </Reveal>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-3 sm:mt-14 lg:mt-16 lg:grid-cols-[1.15fr_1fr]">
          <Reveal y={40} duration={1.1} className="h-full">
            <div className="relative h-full overflow-hidden rounded-[1.25rem] bg-ink p-6 text-white sm:p-10 md:rounded-[2rem] lg:p-12">
              <div
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(90%_60%_at_0%_0%,rgb(255_255_255/0.08),transparent_60%)]"
                aria-hidden="true"
              />
              {/* The plan fills in from the form as they type. */}
              <dl className="relative border-b border-white/10" aria-live="polite">
                <Row label={o.company}>{domain ?? pending(o.companyPending)}</Row>
                <Row label={c.rows.product}>{preset ? preset.label[lang] : pending(o.productPending)}</Row>
                <Row label={c.rows.lane}>{laneText.trim() ? tidyLane(laneText) : c.laneAny}</Row>
                <Row label={mode === "air" ? c.carriersAir : c.rows.carriers} value={c.carriersAny} />
                <Row label={c.rows.timing} value={timing} />
                <Row label={c.rows.devices} value={c.devices} />
              </dl>
              <PilotSteps title={c.stepsTitle} steps={c.steps} focus={c.focus} />
            </div>
          </Reveal>

          <div className="flex flex-col gap-3">
            <Reveal y={40} duration={1.1} delay={0.08}>
              <div className="rounded-[1.25rem] bg-sage-20 p-6 sm:p-10 md:rounded-[2rem]">
                <h3 className="type-h4">{c.endTitle}</h3>
                <ul className="mt-6 space-y-4">
                  {c.end(mode).map((item) => (
                    <li key={item} className="flex gap-3.5 text-[1rem] leading-[1.6] text-ink/80">
                      <CheckIcon className="mt-1 text-ink" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            <Reveal y={40} duration={1.1} delay={0.16} className="flex flex-1 flex-col">
              <div className="flex-1 rounded-[1.25rem] bg-white p-6 sm:p-10 md:rounded-[2rem]">
                {status === "booked" ? (
                  <div className="space-y-4" role="status">
                    <Confirmed>{c.booked(first, bookedAt)}</Confirmed>
                    <p className="text-body text-gray-60">{token.current ? c.bookedNext(email.trim()) : o.fallbackBooked}</p>
                  </div>
                ) : status === "sent" || status === "fallback" ? (
                  <div className="space-y-4" role="status">
                    <Confirmed>{status === "sent" ? c.sent(first) : o.fallback(first)}</Confirmed>
                    <p className="text-body text-gray-60">{status === "sent" ? c.sentNext : o.fallbackNext}</p>
                    <button type="button" onClick={bookCall} className={buttonClass("primary", "w-full")}>
                      <CalendarClock className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      <span>{c.pickTime}</span>
                    </button>
                    {status === "sent" && <p className="text-[0.9375rem] leading-[1.5] text-gray-50">{c.sentBrief(email.trim())}</p>}
                  </div>
                ) : (
                  <form onSubmit={submit} noValidate className="space-y-4">
                    <h3 className="type-h3 mb-6">{o.formTitle}</h3>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
                      <div>
                        <label htmlFor={`${ids}-first`} className="field-label">{c.firstNameLabel}</label>
                        <input
                          id={`${ids}-first`}
                          className="field-input"
                          value={firstName}
                          autoComplete="given-name"
                          aria-invalid={status === "invalid" && !firstName.trim()}
                          onChange={(e) => setFirstName(e.target.value)}
                        />
                      </div>
                      <div>
                        <label htmlFor={`${ids}-last`} className="field-label">{c.lastNameLabel}</label>
                        <input
                          id={`${ids}-last`}
                          className="field-input"
                          value={lastName}
                          autoComplete="family-name"
                          aria-invalid={status === "invalid" && !lastName.trim()}
                          onChange={(e) => setLastName(e.target.value)}
                        />
                      </div>
                      <div>
                        <label htmlFor={`${ids}-email`} className="field-label">{c.emailLabel}</label>
                        <input
                          id={`${ids}-email`}
                          className="field-input"
                          type="email"
                          value={email}
                          autoComplete="email"
                          aria-invalid={status === "invalid" && !looksLikeEmail(email)}
                          onChange={(e) => setEmail(e.target.value)}
                        />
                      </div>
                      <div>
                        <label htmlFor={`${ids}-site`} className="field-label">{o.websiteLabel}</label>
                        <input
                          id={`${ids}-site`}
                          className="field-input"
                          inputMode="url"
                          autoCapitalize="none"
                          spellCheck={false}
                          placeholder={o.websitePlaceholder}
                          value={site}
                          autoComplete="url"
                          aria-invalid={status === "invalid" && !domain}
                          onChange={(e) => setWebsite(e.target.value)}
                        />
                      </div>
                      <div>
                        <label htmlFor={`${ids}-product`} className="field-label">{o.productLabel}</label>
                        <select
                          id={`${ids}-product`}
                          className="field-input tool-select"
                          data-empty={commodity === "" ? "true" : undefined}
                          value={commodity}
                          aria-invalid={status === "invalid" && !commodity}
                          onChange={(e) => setProduct(e.target.value as CommodityId | "")}
                        >
                          <option value="">{o.productChoose}</option>
                          {productOptions(lang).map((id) => (
                            <option key={id} value={id}>
                              {COMMODITIES[id].label[lang]}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor={`${ids}-lane`} className="field-label">{o.laneLabel}</label>
                        <input
                          id={`${ids}-lane`}
                          className="field-input"
                          placeholder={c.lane.placeholder}
                          value={laneText}
                          maxLength={120}
                          onChange={(e) => setLane(e.target.value)}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label htmlFor={`${ids}-role`} className="field-label">{c.roleLabel}</label>
                        <select
                          id={`${ids}-role`}
                          className="field-input tool-select"
                          data-empty={role === "" ? "true" : undefined}
                          value={role}
                          onChange={(e) => setRole(e.target.value)}
                        >
                          <option value="">—</option>
                          {c.roles.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <button type="submit" disabled={busy} className={buttonClass("primary", "mt-6 w-full")}>
                      {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                      <span>{status === "preparing" && domain ? o.preparing(domain) : status === "sending" ? c.sending : o.submit}</span>
                      {!busy && <Arrow />}
                    </button>
                    {status === "invalid" && (
                      <p className="text-[0.9375rem] text-error-deep" role="alert">
                        {o.invalid}
                      </p>
                    )}
                    <p className="flex items-start gap-2.5 pt-1 text-[0.9375rem] leading-[1.55] text-gray-60">
                      <CalendarClock className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      {c.callNote}
                    </p>
                  </form>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
