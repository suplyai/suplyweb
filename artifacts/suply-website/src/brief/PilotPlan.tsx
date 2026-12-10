import React from "react";
import { CalendarClock, Loader2 } from "lucide-react";
import { useLang } from "../i18n/LangContext";
import { usePersonalisation } from "../personalisation/PersonalisationContext";
import { companyCarriers } from "../personalisation/facts";
import { commodityLabel, enquiryLine } from "../personalisation/labels";
import { track } from "../personalisation/activity";
import { onBooking, openCal } from "../lib/booking";
import { Arrow, buttonClass, CheckIcon } from "@/components/site/primitives";
import { Reveal, SplitReveal, Stagger, StaggerItem } from "@/components/site/motion";
import { BRIEF_COPY } from "./copy";
import { LaneChooser } from "./LaneChooser";
import { leadContext, looksLikeEmail, reportBooking, sendLead, shipmentsFor } from "./lead";
import { timingLine } from "./seasons";
import { FramedMark, Tick } from "./ui";
// The role select's drawn chevron.
import "@/components/tools/tools.css";

type Lang = "en" | "es";

function Row({ label, value, children }: { label: string; value?: string; children?: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-1.5 border-t border-white/10 py-4 sm:grid-cols-[9rem_1fr] sm:gap-6 sm:py-5">
      <dt className="text-[0.9375rem] leading-[1.5] text-white/50 sm:pt-px">{label}</dt>
      <dd className="text-[1.0625rem] leading-[1.45] text-white">{children ?? value}</dd>
    </div>
  );
}

/** The pilot, drafted from the research, and a request that takes a name and an email. */
/** "Tuesday, December 15 at 3:30 PM" / "martes, 15 de diciembre a las 3:30 p.m.", in the visitor's own time. */
function callWhen(d: Date, lang: Lang): string {
  if (lang !== "es") return new Intl.DateTimeFormat("en-US", { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" }).format(d);
  const day = new Intl.DateTimeFormat("es-419", { weekday: "long", day: "numeric", month: "long" }).format(d);
  const time = new Intl.DateTimeFormat("es-419", { hour: "numeric", minute: "2-digit" }).format(d);
  return `${day} a las ${time}`;
}

/** The green-ticked confirmation once the request is in. */
function Confirmed({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-start gap-3 rounded-[1rem] bg-gray-5 px-4 py-4 text-[1.0625rem] font-medium leading-[1.5] text-ink">
      <Tick tone="success" className="mt-0.5" />
      <span>{children}</span>
    </p>
  );
}

export function PilotPlan() {
  const { lang: l } = useLang();
  const lang = l as Lang;
  const { view, state } = usePersonalisation();
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [role, setRole] = React.useState("");
  const [status, setStatus] = React.useState<"idle" | "sending" | "sent" | "booked" | "failed" | "invalid">("idle");
  // The booked call, as the visitor's own clock shows it; null if the calendar didn't say when.
  const [bookedAt, setBookedAt] = React.useState<string | null>(null);
  const token = React.useRef<string | null>(null);
  const listening = React.useRef(false);
  const ids = React.useId();
  if (!view?.company) return null;
  const c = BRIEF_COPY[lang].pilot;
  const company = view.company;
  const carriers = companyCarriers(state.profile, view.mode).names.slice(0, 3);
  const timing = timingLine(view.commodity, view.originCountry, lang) ?? c.timingAny;
  const shipments = shipmentsFor(view, state.overrides.shipments);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !looksLikeEmail(email)) return setStatus("invalid");
    const ctx = leadContext(view, lang, shipments, state.overrides);
    if (!ctx) return;
    setStatus("sending");
    const res = await sendLead({ ...ctx, kind: "pilot", email: email.trim(), name: name.trim(), role: role || undefined });
    setStatus(res.ok ? "sent" : "failed");
    if (res.ok) {
      token.current = res.token;
      track("pilot_request");
      listenForBooking();
      bookCall();
    }
  };

  // Their email waits for the booking, so it can say when the call is instead of asking them to pick a time again.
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

  // The request goes with a 30-minute call: the calendar opens with their details filled in.
  const bookCall = () => {
    track("call");
    openCal({ notes: c.notes(enquiryLine(view, lang, state.overrides.laneText)), name: name.trim(), email: email.trim() });
  };

  return (
    <section id="pilot" data-track="pilot" className="w-full bg-gray-5 py-16 sm:py-20 lg:py-28">
      <div className="container-x">
        <Reveal y={16}>
          <div className="flex items-center gap-4">
            <FramedMark favicon={company.favicon} initial={company.initial} size={40} />
            <p className="type-h5 break-words">{company.name}</p>
          </div>
        </Reveal>
        <div className="mt-8 grid grid-cols-1 gap-6 sm:mt-10 lg:grid-cols-12 lg:items-end lg:gap-12">
          <SplitReveal as="h2" text={c.title(company.name)} className="type-h1 lg:col-span-8" />
          <Reveal delay={0.12} className="lg:col-span-4 lg:pb-1.5">
            <p className="text-l-body text-gray-60">{c.body}</p>
          </Reveal>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-3 sm:mt-14 lg:mt-16 lg:grid-cols-[1.15fr_1fr]">
          <Reveal y={40} duration={1.1} className="h-full">
            <div className="relative h-full overflow-hidden rounded-[1.25rem] bg-ink p-6 text-white sm:p-10 md:rounded-[2rem] lg:p-12">
              <div
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(90%_60%_at_0%_0%,rgb(255_255_255/0.08),transparent_60%)]"
                aria-hidden="true"
              />
              <dl className="relative border-b border-white/10">
                <Row label={c.rows.product} value={commodityLabel(view, lang)} />
                <Row label={c.rows.lane}>
                  <LaneChooser tone="dark" full />
                </Row>
                <Row label={view.mode === "air" ? c.carriersAir : c.rows.carriers} value={carriers.length ? carriers.join(", ") : c.carriersAny} />
                <Row label={c.rows.timing} value={timing} />
                <Row label={c.rows.devices} value={c.devices} />
              </dl>
              <h3 className="type-h4 relative mt-10 sm:mt-12">{c.stepsTitle}</h3>
              <Stagger as="ol" className="relative mt-6" stagger={0.09}>
                {c.steps.map((step, i) => (
                  <StaggerItem as="li" key={step} className="relative flex gap-4 pb-6 last:pb-0">
                    {/* The thread between steps. */}
                    {i < c.steps.length - 1 && <span className="absolute bottom-0 left-4 top-9 w-px bg-white/15" aria-hidden="true" />}
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/25 text-[0.9375rem] tabular-nums text-white">
                      {i + 1}
                    </span>
                    <span className="pt-1 text-[1rem] leading-[1.6] text-white/75">{step}</span>
                  </StaggerItem>
                ))}
              </Stagger>
            </div>
          </Reveal>

          <div className="flex flex-col gap-3">
            <Reveal y={40} duration={1.1} delay={0.08}>
              <div className="rounded-[1.25rem] bg-sage-20 p-6 sm:p-10 md:rounded-[2rem]">
                <h3 className="type-h4">{c.endTitle}</h3>
                <ul className="mt-6 space-y-4">
                  {c.end(view.mode).map((item) => (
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
                    <Confirmed>{c.booked(name.trim().split(/\s+/)[0], bookedAt)}</Confirmed>
                    <p className="text-body text-gray-60">{c.bookedNext(email.trim())}</p>
                  </div>
                ) : status === "sent" ? (
                  <div className="space-y-4" role="status">
                    <Confirmed>{c.sent(name.trim().split(/\s+/)[0])}</Confirmed>
                    <p className="text-body text-gray-60">{c.sentNext}</p>
                    <button type="button" onClick={bookCall} className={buttonClass("primary", "w-full")}>
                      <CalendarClock className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      <span>{c.pickTime}</span>
                    </button>
                    <p className="text-[0.9375rem] leading-[1.5] text-gray-50">{c.sentBrief(email.trim())}</p>
                  </div>
                ) : (
                  <form onSubmit={submit} noValidate className="space-y-4">
                    <h3 className="type-h3 mb-6">{c.formTitle}</h3>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
                      <div>
                        <label htmlFor={`${ids}-name`} className="field-label">{c.nameLabel}</label>
                        <input
                          id={`${ids}-name`}
                          className="field-input"
                          value={name}
                          autoComplete="name"
                          aria-invalid={status === "invalid" && !name.trim()}
                          onChange={(e) => setName(e.target.value)}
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
                    </div>
                    <div>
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
                    <button type="submit" disabled={status === "sending"} className={buttonClass("primary", "mt-6 w-full")}>
                      {status === "sending" && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                      <span>{status === "sending" ? c.sending : c.submit}</span>
                      {status !== "sending" && <Arrow />}
                    </button>
                    {(status === "invalid" || status === "failed") && (
                      <p className="text-[0.9375rem] text-error-deep" role="alert">
                        {status === "invalid" ? c.invalid : c.failed}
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
