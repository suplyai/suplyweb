import { useState, type FormEvent } from "react";
import { Helmet } from "react-helmet-async";
import { Check, ArrowRight, PackageCheck } from "lucide-react";
import { useSubmitEchoPilotRequest } from "@workspace/api-client-react";

type PilotForm = {
  companyName: string;
  firstName: string;
  surname: string;
  deliveryAddress: string;
  phone: string;
  email: string;
  deliveryPointConfirmed: boolean;
};

const initialForm: PilotForm = {
  companyName: "",
  firstName: "",
  surname: "",
  deliveryAddress: "",
  phone: "",
  email: "",
  deliveryPointConfirmed: false,
};

const fieldClass = "w-full rounded-xl border border-suply-black/15 bg-white px-4 py-3 font-sans text-[15px] text-suply-black outline-none transition-colors placeholder:text-suply-black/30 focus:border-suply-black";

const copy = {
  en: {
    title: (count: number) => `${count}-device Echo air-freight pilot | Suply`,
    description: (count: number) => `Confirm delivery details for your ${count}-device Suply Echo air-freight pilot. Two complete shipments, end-to-end visibility and excursion intelligence.`,
    home: "Suply homepage",
    airFreight: "Echo · Air freight",
    received: "Delivery details received",
    onItsWay: "Your pilot is on its way.",
    thankYou: (count: number) => `Thank you for confirming where we should send your ${count} pre-activated Echo devices. We'll send your pilot pack by DHL. You'll shortly receive DHL tracking details to follow its progress, and we'll email your platform invitation closer to the time the devices arrive.`,
    eyebrow: "Your Suply Echo pilot",
    devices: (count: number) => `${count} devices.`,
    answers: "Real answers.",
    intro: "Experience two complete air-freight shipments with Echo. See your cargo end to end and understand temperature excursions with clear, actionable intelligence.",
    packAlt: (count: number) => `Suply Echo pilot pack with ${count} monitoring devices`,
    packBadge: (count: number) => `${count} pre-activated Echo devices`,
    receive: "What you'll receive",
    benefits: (count: number) => [
      `${count} pre-activated Echo devices, delivered to your confirmed address by DHL`,
      "A platform workspace set up for your company automatically",
      "End-to-end visibility for two complete air-freight shipments",
      "Excursion intelligence to show what happened and where",
      "A platform invitation link sent near the time your devices arrive",
      "DHL tracking details so you can follow your pilot pack",
    ],
    lastStep: "One last step",
    where: "Where should we send your pilot?",
    formIntro: (count: number) => `Confirm your details below and we'll prepare your ${count}-device Echo pilot for DHL delivery.`,
    company: "Company name",
    first: "First name",
    surname: "Surname",
    address: "Full delivery address",
    addressPlaceholder: "Street, building, city, region, postcode and country",
    confirmAddress: "I confirm the address above is the delivery point for the Echo devices and can receive a DHL parcel.",
    phone: "Telephone number with country code",
    phoneTitle: "Start with + and your country code",
    phonePlaceholder: "+44 20 1234 5678",
    email: "Point-of-contact email address",
    emailPlaceholder: "you@company.com",
    submitting: "Confirming…",
    submit: "Confirm delivery details",
    privacy: "Your details are used to arrange your pilot delivery and platform invitation.",
    error: "We couldn't confirm your details. Please try again or contact us at hello@suply.ai.",
  },
  es: {
    title: (count: number) => `Piloto Echo de carga aérea con ${count} dispositivos | Suply`,
    description: (count: number) => `Confirma los datos de entrega de tu piloto Suply Echo con ${count} dispositivos. Dos envíos completos de carga aérea, visibilidad de principio a fin e información sobre excursiones de temperatura.`,
    home: "Inicio de Suply",
    airFreight: "Echo · Carga aérea",
    received: "Recibimos tus datos de entrega",
    onItsWay: "Tu piloto está en camino.",
    thankYou: (count: number) => `Gracias por confirmar dónde debemos enviar tus ${count} dispositivos Echo preactivados. Enviaremos tu paquete piloto por DHL. Poco después del despacho recibirás los datos de seguimiento de DHL para conocer su recorrido y, cuando se acerque la llegada de los dispositivos, te enviaremos por correo la invitación a la plataforma.`,
    eyebrow: "Tu piloto Suply Echo",
    devices: (count: number) => `${count} dispositivos.`,
    answers: "Respuestas claras.",
    intro: "Prueba Echo durante dos envíos completos de carga aérea. Sigue tu carga de principio a fin y comprende las excursiones de temperatura con información clara y útil para tomar decisiones.",
    packAlt: (count: number) => `Paquete piloto Suply Echo con ${count} dispositivos de monitoreo`,
    packBadge: (count: number) => `${count} dispositivos Echo preactivados`,
    receive: "Qué recibirás",
    benefits: (count: number) => [
      `${count} dispositivos Echo preactivados, entregados por DHL en la dirección confirmada`,
      "Una cuenta en la plataforma configurada automáticamente para tu empresa",
      "Visibilidad de principio a fin durante dos envíos completos de carga aérea",
      "Información sobre excursiones de temperatura: qué ocurrió y dónde",
      "Una invitación a la plataforma cuando se acerque la llegada de los dispositivos",
      "Los datos de seguimiento de DHL para que puedas rastrear tu paquete piloto",
    ],
    lastStep: "Un último paso",
    where: "¿Dónde enviamos tu piloto?",
    formIntro: (count: number) => `Confirma tus datos y prepararemos tu piloto Echo de ${count} dispositivos para su entrega por DHL.`,
    company: "Nombre de la empresa",
    first: "Nombre",
    surname: "Apellido",
    address: "Dirección de entrega completa",
    addressPlaceholder: "Calle, número, edificio, ciudad, región, código postal y país",
    confirmAddress: "Confirmo que la dirección indicada es el punto de entrega de los dispositivos Echo y que allí se puede recibir un paquete de DHL.",
    phone: "Número de teléfono con código de país",
    phoneTitle: "Comienza con + y el código de tu país",
    phonePlaceholder: "+52 55 1234 5678",
    email: "Correo electrónico de la persona de contacto",
    emailPlaceholder: "tu@empresa.com",
    submitting: "Confirmando…",
    submit: "Confirmar datos de entrega",
    privacy: "Usaremos tus datos para coordinar la entrega del piloto y enviarte la invitación a la plataforma.",
    error: "No pudimos confirmar tus datos. Inténtalo de nuevo o escríbenos a hello@suply.ai.",
  },
};

export default function EchoPilotPage({ deviceCount, lang = "en" }: { deviceCount: 2 | 5 | 10; lang?: "en" | "es" }) {
  const t = copy[lang];
  const storageKey = `suply-echo-pilot-confirmed-${deviceCount}`;
  const [submitted, setSubmitted] = useState(() =>
    typeof window !== "undefined" && window.sessionStorage.getItem(storageKey) === "true"
  );
  const [form, setForm] = useState<PilotForm>(initialForm);
  const [error, setError] = useState("");
  const request = useSubmitEchoPilotRequest();

  function update<K extends keyof PilotForm>(key: K, value: PilotForm[K]) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    try {
      const result = await request.mutateAsync({ data: { ...form, deviceCount } });
      if (!result.success) throw new Error("Confirmation was not accepted");
      window.sessionStorage.setItem(storageKey, "true");
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError(t.error);
    }
  }

  return (
    <main className="min-h-screen bg-suply-off-white text-suply-black">
      <Helmet>
        <title>{t.title(deviceCount)}</title>
        <meta name="description" content={t.description(deviceCount)} />
      </Helmet>

      <header className="mx-auto flex max-w-[1120px] items-center justify-between px-6 py-7 md:px-10">
        <a href={`${import.meta.env.BASE_URL}${lang === "es" ? "es" : ""}`} aria-label={t.home}>
          <img src={`${import.meta.env.BASE_URL}logo_white (1).png`} alt="Suply" className="h-7 w-auto" style={{ filter: "invert(1)" }} />
        </a>
        <div className="flex items-center gap-4">
          <span className="hidden font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-suply-black/45 sm:inline">{t.airFreight}</span>
          <a href={`${import.meta.env.BASE_URL}${lang === "es" ? "pilot" : "es/pilot"}/${deviceCount}`} hrefLang={lang === "es" ? "en" : "es"} className="rounded-full border border-suply-black/20 px-3 py-1.5 font-sans text-xs font-semibold hover:bg-white">
            {lang === "es" ? "English" : "Español"}
          </a>
        </div>
      </header>

      <div className="mx-auto max-w-[1120px] px-6 pb-24 pt-8 md:px-10 md:pt-16">
        {submitted ? (
          <section className="mx-auto max-w-[720px] rounded-[24px] bg-white px-7 py-14 text-center shadow-sm md:px-14 md:py-20" aria-live="polite">
            <div className="mx-auto mb-8 flex h-16 w-16 items-center justify-center rounded-full bg-suply-mint">
              <PackageCheck size={30} strokeWidth={1.8} />
            </div>
            <p className="mb-4 font-sans text-xs font-semibold uppercase tracking-[0.18em] text-suply-black/50">{t.received}</p>
            <h1 className="mb-6 font-display text-[42px] font-extrabold uppercase leading-[0.95] md:text-[64px]">{t.onItsWay}</h1>
            <p className="mx-auto max-w-[510px] font-sans text-[16px] leading-relaxed text-suply-black/65">
              {t.thankYou(deviceCount)}
            </p>
          </section>
        ) : (
          <>
            <div className="grid gap-10 lg:grid-cols-[1fr_0.9fr] lg:items-center lg:gap-16">
              <div>
                <p className="mb-5 font-sans text-xs font-semibold uppercase tracking-[0.18em] text-suply-black/50">{t.eyebrow}</p>
                <h1 className="max-w-[640px] font-display text-[52px] font-extrabold uppercase leading-[0.92] tracking-tight sm:text-[70px] lg:text-[84px]">
                  {t.devices(deviceCount)}<br /><span className="text-suply-black/45">{t.answers}</span>
                </h1>
                <p className="mt-8 max-w-[560px] font-sans text-[17px] leading-[1.65] text-suply-black/65">
                  {t.intro}
                </p>
              </div>
              <div className="relative flex min-h-[320px] items-center justify-center overflow-hidden rounded-[24px] bg-white p-4 md:min-h-[440px]">
                <img
                  src={`${import.meta.env.BASE_URL}echo-pilot-${deviceCount}.webp`}
                  alt={t.packAlt(deviceCount)}
                  className="w-full object-contain"
                />
                <span className="absolute bottom-5 left-5 rounded-full bg-white px-4 py-2 font-sans text-xs font-semibold shadow-sm">
                  {t.packBadge(deviceCount)}
                </span>
              </div>
            </div>

            <section className="mt-12 rounded-[24px] bg-white p-7 md:p-10">
              <p className="mb-6 font-sans text-xs font-semibold uppercase tracking-[0.17em] text-suply-black/45">{t.receive}</p>
              <div className="grid gap-5 md:grid-cols-2">
                {t.benefits(deviceCount).map((item) => (
                  <div key={item} className="flex items-start gap-3 font-sans text-[15px] leading-relaxed text-suply-black/75">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-suply-mint"><Check size={13} strokeWidth={2.5} /></span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="mx-auto mt-16 max-w-[720px]" aria-labelledby="delivery-heading">
              <p className="mb-3 font-sans text-xs font-semibold uppercase tracking-[0.17em] text-suply-black/45">{t.lastStep}</p>
              <h2 id="delivery-heading" className="mb-3 font-display text-[36px] font-extrabold uppercase leading-none md:text-[48px]">{t.where}</h2>
              <p className="mb-8 font-sans text-[15px] leading-relaxed text-suply-black/60">{t.formIntro(deviceCount)}</p>
              <form onSubmit={submit} className="space-y-5 rounded-[24px] bg-white p-6 md:p-10">
                <label className="block font-sans text-sm font-medium">{t.company}
                  <input className={`${fieldClass} mt-2`} autoComplete="organization" required maxLength={160} value={form.companyName} onChange={(e) => update("companyName", e.target.value)} />
                </label>
                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="block font-sans text-sm font-medium">{t.first}
                    <input className={`${fieldClass} mt-2`} autoComplete="given-name" required maxLength={100} value={form.firstName} onChange={(e) => update("firstName", e.target.value)} />
                  </label>
                  <label className="block font-sans text-sm font-medium">{t.surname}
                    <input className={`${fieldClass} mt-2`} autoComplete="family-name" required maxLength={100} value={form.surname} onChange={(e) => update("surname", e.target.value)} />
                  </label>
                </div>
                <label className="block font-sans text-sm font-medium">{t.address}
                  <textarea className={`${fieldClass} mt-2 min-h-[120px] resize-y`} autoComplete="street-address" placeholder={t.addressPlaceholder} required minLength={10} maxLength={800} value={form.deliveryAddress} onChange={(e) => update("deliveryAddress", e.target.value)} />
                </label>
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-suply-black/10 bg-suply-off-white p-4 font-sans text-sm leading-relaxed">
                  <input type="checkbox" required checked={form.deliveryPointConfirmed} onChange={(e) => update("deliveryPointConfirmed", e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-black" />
                  <span>{t.confirmAddress}</span>
                </label>
                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="block font-sans text-sm font-medium">{t.phone}
                    <input className={`${fieldClass} mt-2`} type="tel" autoComplete="tel" placeholder={t.phonePlaceholder} required pattern="\+[1-9][0-9 ()\-]{6,24}" title={t.phoneTitle} value={form.phone} onChange={(e) => update("phone", e.target.value)} />
                  </label>
                  <label className="block font-sans text-sm font-medium">{t.email}
                    <input className={`${fieldClass} mt-2`} type="email" autoComplete="email" placeholder={t.emailPlaceholder} required maxLength={254} value={form.email} onChange={(e) => update("email", e.target.value)} />
                  </label>
                </div>
                {error && <p role="alert" className="font-sans text-sm text-red-700">{error}</p>}
                <button type="submit" disabled={request.isPending} className="flex w-full items-center justify-center gap-2 rounded-xl bg-suply-black px-6 py-4 font-sans text-[15px] font-semibold text-white transition-colors hover:bg-suply-black/85 disabled:cursor-wait disabled:opacity-50">
                  {request.isPending ? t.submitting : t.submit} {!request.isPending && <ArrowRight size={17} />}
                </button>
                <p className="text-center font-sans text-xs text-suply-black/45">{t.privacy}</p>
              </form>
            </section>
          </>
        )}
      </div>
    </main>
  );
}