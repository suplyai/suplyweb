import React from "react";
import PhoneInput, { isValidPhoneNumber, type Value as PhoneNumberValue } from "react-phone-number-input";
import "react-phone-number-input/style.css";

type Language = "en" | "es";

interface ProposalPilotConfirmationProps {
  slug?: string;
  accessCode?: string | null;
  deviceCount: number;
  language: Language;
}

const copy = {
  en: {
    button: (count: number) => `Commence a ${count}-device pilot`,
    eyebrow: "Pilot confirmation",
    title: "Where should we send your pilot devices?",
    name: "Your name",
    address: "Delivery address",
    phone: "Telephone number",
    phoneHint: "Choose your country code, then enter your number.",
    addressHint: "Start typing an address, and we'll find it.",
    phoneError: "Choose a country and enter a valid telephone number.",
    submit: "Confirm pilot",
    sending: "Confirming…",
    close: "Close",
    successTitle: "Your pilot is confirmed.",
    successDescription:
      "Thank you. The Suply team has received your delivery details and will contact you about the next steps.",
    alreadyTitle: "This pilot is already confirmed.",
    alreadyDescription:
      "The Suply team already has the delivery details for this pilot and will be in touch.",
    lookupError: "We could not look up addresses right now. You can still enter the full address manually.",
    submitError: "We could not confirm the pilot. Please try again or contact Suply.",
  },
  es: {
    button: (count: number) => `Iniciar un piloto de ${count} dispositivos`,
    eyebrow: "Confirmación del piloto",
    title: "¿Dónde debemos enviar los dispositivos del piloto?",
    name: "Tu nombre",
    address: "Dirección de entrega",
    phone: "Número de teléfono",
    phoneHint: "Elige el prefijo de tu país e introduce tu número.",
    addressHint: "Empieza a escribir una dirección y la encontraremos.",
    phoneError: "Elige un país e introduce un número de teléfono válido.",
    submit: "Confirmar piloto",
    sending: "Confirmando…",
    close: "Cerrar",
    successTitle: "Tu piloto está confirmado.",
    successDescription:
      "Gracias. El equipo de Suply recibió tus datos de entrega y se pondrá en contacto sobre los siguientes pasos.",
    alreadyTitle: "Este piloto ya está confirmado.",
    alreadyDescription:
      "El equipo de Suply ya cuenta con los datos de entrega de este piloto y se pondrá en contacto contigo.",
    lookupError: "No pudimos buscar direcciones ahora mismo. Puedes escribir la dirección completa manualmente.",
    submitError: "No pudimos confirmar el piloto. Inténtalo de nuevo o contacta con Suply.",
  },
} as const;

export default function ProposalPilotConfirmation({
  slug,
  accessCode,
  deviceCount,
  language,
}: ProposalPilotConfirmationProps) {
  const [open, setOpen] = React.useState(false);
  const [contactName, setContactName] = React.useState("");
  const [deliveryAddress, setDeliveryAddress] = React.useState("");
  const [phone, setPhone] = React.useState<PhoneNumberValue | undefined>();
  const [suggestions, setSuggestions] = React.useState<string[]>([]);
  const [addressLookupEnabled, setAddressLookupEnabled] = React.useState(false);
  const [lookupError, setLookupError] = React.useState(false);
  const [phoneError, setPhoneError] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [result, setResult] = React.useState<"confirmed" | "already" | null>(null);
  const [submitError, setSubmitError] = React.useState("");
  const c = copy[language];

  React.useEffect(() => {
    if (!open || !slug || !accessCode || !addressLookupEnabled || deliveryAddress.trim().length < 3) {
      setSuggestions([]);
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      void (async () => {
        try {
          const response = await fetch(`/api/presentations/${encodeURIComponent(slug)}/address-suggestions`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              password: accessCode,
              query: deliveryAddress,
              language,
            }),
            signal: controller.signal,
          });
          const data = await response.json();
          if (!response.ok) {
            setLookupError(true);
            setSuggestions([]);
            return;
          }
          setLookupError(false);
          setSuggestions(Array.isArray(data.suggestions) ? data.suggestions : []);
        } catch (error) {
          if ((error as Error).name !== "AbortError") {
            setLookupError(true);
            setSuggestions([]);
          }
        }
      })();
    }, 320);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [accessCode, addressLookupEnabled, deliveryAddress, language, open, slug]);

  const close = () => {
    if (submitting) return;
    setOpen(false);
    setSuggestions([]);
    setLookupError(false);
    setPhoneError("");
    setSubmitError("");
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!slug || !accessCode || submitting) return;
    if (!phone || !isValidPhoneNumber(phone)) {
      setPhoneError(c.phoneError);
      return;
    }
    setSubmitting(true);
    setSubmitError("");
    setPhoneError("");
    try {
      const response = await fetch(`/api/presentations/${encodeURIComponent(slug)}/confirm-pilot`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          password: accessCode,
          contactName,
          deliveryAddress,
          phone,
          language,
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.ok) {
        setSubmitError(data.error ?? c.submitError);
        return;
      }
      setResult(data.alreadyConfirmed ? "already" : "confirmed");
    } catch {
      setSubmitError(c.submitError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex self-start items-center gap-3 rounded-[12px] bg-blue-600 px-6 py-4 font-sans text-[15px] font-bold text-white shadow-[0_10px_24px_rgba(37,99,235,0.28)] transition-colors hover:bg-blue-700"
        data-testid="button-commence-pilot"
      >
        {c.button(deviceCount)}
        <span aria-hidden="true">→</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-suply-black/70 p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={c.title}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <div className="my-auto w-full max-w-[580px] overflow-visible rounded-[20px] bg-suply-white p-6 shadow-2xl sm:p-8">
            {result ? (
              <div className="py-4">
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-suply-mint text-[24px]">✓</div>
                <p className="mb-3 font-display text-[12px] uppercase tracking-[0.16em] text-suply-black/50">{c.eyebrow}</p>
                <h3 className="font-display text-[clamp(30px,5vw,44px)] font-extrabold uppercase leading-[0.98]">
                  {result === "already" ? c.alreadyTitle : c.successTitle}
                </h3>
                <p className="mt-5 max-w-[460px] font-sans text-[16px] leading-[1.6] text-suply-black/65">
                  {result === "already" ? c.alreadyDescription : c.successDescription}
                </p>
                <button
                  type="button"
                  className="mt-8 rounded-[10px] bg-suply-black px-5 py-3 font-sans text-[14px] font-semibold text-suply-white"
                  onClick={() => {
                    setResult(null);
                    close();
                  }}
                >
                  {c.close}
                </button>
              </div>
            ) : (
              <form onSubmit={submit}>
                <div className="mb-7 flex items-start justify-between gap-4">
                  <div>
                    <p className="mb-3 font-display text-[12px] uppercase tracking-[0.16em] text-suply-black/50">{c.eyebrow}</p>
                    <h3 className="font-display text-[clamp(28px,5vw,42px)] font-extrabold uppercase leading-[0.98]">{c.title}</h3>
                  </div>
                  <button type="button" onClick={close} className="font-sans text-[14px] text-suply-black/50 hover:text-suply-black">
                    {c.close}
                  </button>
                </div>

                <div className="space-y-4">
                  <label className="block">
                    <span className="mb-1.5 block font-sans text-[13px] font-medium text-suply-black/70">{c.name}</span>
                    <input
                      required
                      value={contactName}
                      onChange={(event) => setContactName(event.target.value)}
                      className="w-full rounded-[10px] border border-suply-black/15 px-4 py-3 font-sans text-[16px] outline-none focus:border-suply-black"
                      autoComplete="name"
                    />
                  </label>
                  <label className="relative block">
                    <span className="mb-1.5 block font-sans text-[13px] font-medium text-suply-black/70">{c.address}</span>
                    <input
                      required
                      value={deliveryAddress}
                      onChange={(event) => {
                        setAddressLookupEnabled(true);
                        setDeliveryAddress(event.target.value);
                      }}
                      placeholder={c.addressHint}
                      className="w-full rounded-[10px] border border-suply-black/15 px-4 py-3 font-sans text-[16px] outline-none focus:border-suply-black"
                      autoComplete="street-address"
                    />
                    {suggestions.length > 0 && (
                      <div className="absolute left-0 top-full z-[120] mt-2 max-h-56 w-full overflow-y-auto rounded-[10px] border border-suply-black/10 bg-suply-white shadow-lg">
                        {suggestions.map((suggestion) => (
                          <button
                            type="button"
                            key={suggestion}
                            onClick={() => {
                              setAddressLookupEnabled(false);
                              setDeliveryAddress(suggestion);
                              setSuggestions([]);
                            }}
                            className="block w-full border-b border-suply-black/5 px-4 py-3 text-left font-sans text-[14px] text-suply-black/75 last:border-0 hover:bg-suply-mint/35"
                          >
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    )}
                    {lookupError && <span className="mt-1.5 block font-sans text-[12px] text-suply-black/50">{c.lookupError}</span>}
                  </label>
                  <div className="block">
                    <span className="mb-1.5 block font-sans text-[13px] font-medium text-suply-black/70">{c.phone}</span>
                    <span className="mb-2 block font-sans text-[12px] leading-[1.4] text-suply-black/50">{c.phoneHint}</span>
                    <PhoneInput
                      defaultCountry="GB"
                      international
                      countryCallingCodeEditable={false}
                      value={phone}
                      onChange={(value) => {
                        setPhone(value);
                        if (phoneError) setPhoneError("");
                      }}
                      className="flex w-full items-center gap-3 rounded-[10px] border border-suply-black/15 px-4 py-3 font-sans text-[16px] transition-colors focus-within:border-suply-black"
                      countrySelectProps={{ "aria-label": c.phone }}
                      numberInputProps={{
                        required: true,
                        autoComplete: "tel",
                        className: "min-w-0 flex-1 bg-transparent outline-none",
                      }}
                    />
                    {phoneError && <span role="alert" className="mt-1.5 block font-sans text-[12px] text-red-600">{phoneError}</span>}
                  </div>
                </div>
                {submitError && <p role="alert" className="mt-4 font-sans text-[14px] text-red-600">{submitError}</p>}
                <button
                  type="submit"
                  disabled={submitting || !slug || !accessCode}
                  className="mt-7 w-full rounded-[12px] bg-suply-black px-6 py-4 font-sans text-[15px] font-bold text-suply-white transition-colors hover:bg-suply-black/85 disabled:opacity-40"
                >
                  {submitting ? c.sending : c.submit}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}