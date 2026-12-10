import React from "react";
import { CalendarClock, Check, ChevronDown, Loader2 } from "lucide-react";
import { useLang } from "../i18n/LangContext";
import { usePersonalisation } from "../personalisation/PersonalisationContext";
import { CompanyMark } from "../personalisation/CompanyMark";
import { companyCarriers } from "../personalisation/facts";
import { commodityLabel, enquiryLine } from "../personalisation/labels";
import { track } from "../personalisation/activity";
import { onBooking, openCal } from "../lib/booking";
import { BRIEF_COPY } from "./copy";
import { LaneChooser } from "./LaneChooser";
import { leadContext, looksLikeEmail, reportBooking, sendLead, shipmentsFor } from "./lead";
import { timingLine } from "./seasons";

type Lang = "en" | "es";

function Row({ label, value, children }: { label: string; value?: string; children?: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[110px_1fr] gap-4 border-t border-suply-white/10 py-3.5 sm:grid-cols-[140px_1fr]">
      <dt className="pt-0.5 text-[13px] text-suply-white/55 sm:text-[14px]">{label}</dt>
      <dd className="text-[15px] font-medium text-suply-white sm:text-[16px]">{children ?? value}</dd>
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

  const field =
    "block h-[52px] w-full rounded-[8px] border border-suply-black/15 bg-suply-white px-4 text-[15px] text-suply-black placeholder:text-suply-black/40 focus:border-suply-black focus:outline-none";

  return (
    <section id="pilot" data-track="pilot" className="w-full scroll-mt-[112px] bg-suply-off-white px-[20px] pt-[16px] pb-[72px] sm:px-[32px] md:px-[48px] lg:px-[80px] lg:pb-[120px]">
      <div className="mx-auto max-w-[1280px]">
        <div className="mb-4 flex items-center gap-3">
          <CompanyMark favicon={company.favicon} initial={company.initial} size={40} />
          <p className="text-[16px] font-semibold text-suply-black">{company.name}</p>
        </div>
        <h2 className="mb-4 max-w-[1000px] !text-[40px] sm:!text-[56px] lg:!text-[80px]">{c.title(company.name)}</h2>
        <p className="mb-10 max-w-[680px] text-[16px] text-suply-black/65 lg:mb-14 lg:text-[18px]">{c.body}</p>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.15fr_1fr]">
          <div className="rounded-[20px] bg-suply-black p-6 text-suply-white sm:p-8 lg:p-10">
            <dl className="mb-8">
              <Row label={c.rows.product} value={commodityLabel(view, lang)} />
              <Row label={c.rows.lane}>
                <LaneChooser tone="dark" full />
              </Row>
              <Row label={view.mode === "air" ? c.carriersAir : c.rows.carriers} value={carriers.length ? carriers.join(", ") : c.carriersAny} />
              <Row label={c.rows.timing} value={timing} />
              <Row label={c.rows.devices} value={c.devices} />
            </dl>
            <p className="mb-4 font-display text-[20px] uppercase text-suply-white/90">{c.stepsTitle}</p>
            <ol className="space-y-3">
              {c.steps.map((step, i) => (
                <li key={step} className="flex gap-3.5 text-[15px] leading-[1.55] text-suply-white/80">
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-suply-mint font-display text-[14px] text-suply-black">
                    {i + 1}
                  </span>
                  <span className="pt-0.5">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="flex flex-col gap-3">
            <div className="rounded-[20px] bg-suply-mint p-6 sm:p-8">
              <p className="mb-4 font-display text-[20px] uppercase text-suply-black">{c.endTitle}</p>
              <ul className="space-y-3">
                {c.end(view.mode).map((item) => (
                  <li key={item} className="flex gap-2.5 text-[15px] leading-[1.55] text-suply-black/85">
                    <Check className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex-1 rounded-[20px] border border-suply-black/10 bg-suply-white p-6 sm:p-8">
              {status === "booked" ? (
                <div className="space-y-4" role="status">
                  <p className="flex gap-2.5 rounded-[10px] bg-suply-mint px-4 py-4 text-[16px] font-semibold leading-[1.5] text-suply-black">
                    <Check className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                    {c.booked(name.trim().split(/\s+/)[0], bookedAt)}
                  </p>
                  <p className="text-[15px] leading-[1.6] text-suply-black/75">{c.bookedNext(email.trim())}</p>
                </div>
              ) : status === "sent" ? (
                <div className="space-y-4" role="status">
                  <p className="flex gap-2.5 rounded-[10px] bg-suply-mint px-4 py-4 text-[16px] font-semibold leading-[1.5] text-suply-black">
                    <Check className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                    {c.sent(name.trim().split(/\s+/)[0])}
                  </p>
                  <p className="text-[15px] leading-[1.6] text-suply-black/75">{c.sentNext}</p>
                  <button
                    type="button"
                    onClick={bookCall}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-[10px] bg-suply-black px-6 py-4 text-[16px] font-semibold text-suply-white transition-transform hover:scale-[0.985] cursor-pointer"
                  >
                    <CalendarClock className="h-4 w-4" aria-hidden="true" />
                    {c.pickTime}
                  </button>
                  <p className="text-[13px] text-suply-black/55">{c.sentBrief(email.trim())}</p>
                </div>
              ) : (
                <form onSubmit={submit} noValidate className="space-y-3">
                  <p className="font-display text-[24px] uppercase leading-[1.05] text-suply-black lg:text-[28px]">{c.formTitle}</p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-1 block text-[13px] text-suply-black/60">{c.nameLabel}</span>
                      <input className={field} value={name} autoComplete="name" onChange={(e) => setName(e.target.value)} />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-[13px] text-suply-black/60">{c.emailLabel}</span>
                      <input className={field} type="email" value={email} autoComplete="email" onChange={(e) => setEmail(e.target.value)} />
                    </label>
                  </div>
                  <label className="block">
                    <span className="mb-1 block text-[13px] text-suply-black/60">{c.roleLabel}</span>
                    <span className="relative block">
                    {/* Drawn by us: a native select ignores its padding on a Mac and sits shorter than the fields above. */}
                    <select className={`${field} appearance-none pr-11 cursor-pointer`} value={role} onChange={(e) => setRole(e.target.value)}>
                      <option value="">—</option>
                      {c.roles.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-suply-black/50" aria-hidden="true" />
                    </span>
                  </label>
                  <button
                    type="submit"
                    disabled={status === "sending"}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-[10px] bg-suply-black px-6 py-4 text-[16px] font-semibold text-suply-white transition-transform hover:scale-[0.985] disabled:opacity-80 cursor-pointer"
                  >
                    {status === "sending" && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                    {status === "sending" ? c.sending : c.submit}
                  </button>
                  {(status === "invalid" || status === "failed") && (
                    <p className="text-[13px] text-red-700" role="alert">
                      {status === "invalid" ? c.invalid : c.failed}
                    </p>
                  )}
                  <p className="flex items-start gap-2 pt-1 text-[14px] leading-[1.5] text-suply-black/65">
                    <CalendarClock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    {c.callNote}
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
