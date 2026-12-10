import { useEffect, useState, type FormEvent } from "react";
import { Helmet } from "react-helmet-async";
import { BellRing, LayoutDashboard, PackageCheck, Plane, Route, Thermometer, Truck, type LucideIcon } from "lucide-react";
import { useSubmitEchoPilotRequest } from "@workspace/api-client-react";
import { Layout } from "@/components/site/Layout";
import { Arrow, ButtonLink, buttonClass } from "@/components/site/primitives";
import { ClipReveal, Reveal, SplitReveal, Stagger, StaggerItem } from "@/components/site/motion";
import { getLenis } from "@/components/site/SmoothScroll";
import { Spinner } from "@/components/tools/icons";
import "@/components/tools/tools.css";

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

/** One line icon per item in the benefits list, in the same order. */
const BENEFIT_ICONS: LucideIcon[] = [PackageCheck, LayoutDashboard, Route, Thermometer, BellRing, Truck];

const copy = {
  en: {
    title: (count: number) => `${count}-device Echo air-freight pilot | Suply`,
    description: (count: number) => `Confirm delivery details for your ${count}-device Suply Echo air-freight pilot. Two complete shipments, end-to-end visibility and excursion intelligence.`,
    home: "Suply homepage",
    airFreight: "Echo · Air freight",
    onItsWay: "Your pilot is on its way.",
    thankYou: (count: number) => `Thank you for confirming where we should send your ${count} pre-activated Echo devices. We'll send your pilot pack by DHL. You'll shortly receive DHL tracking details to follow its progress, and we'll email your platform invitation closer to the time the devices arrive.`,
    devices: (count: number) => `${count} devices.`,
    answers: "Real answers.",
    intro: "Experience two complete air-freight shipments with Echo. See your cargo end to end and understand temperature excursions with clear, actionable intelligence.",
    packAlt: (count: number) => `Suply Echo pilot pack with ${count} monitoring devices`,
    packBadge: (count: number) => `${count} pre-activated Echo devices`,
    benefits: (count: number) => [
      `${count} pre-activated Echo devices, delivered to your confirmed address by DHL`,
      "A platform workspace set up for your company automatically",
      "End-to-end visibility for two complete air-freight shipments",
      "Excursion intelligence to show what happened and where",
      "A platform invitation link sent near the time your devices arrive",
      "DHL tracking details so you can follow your pilot pack",
    ],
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
    description: (count: number) => `Confirme los datos de entrega de su piloto Suply Echo con ${count} dispositivos. Dos envíos completos de carga aérea, visibilidad de principio a fin e información sobre excursiones de temperatura.`,
    home: "Inicio de Suply",
    airFreight: "Echo · Carga aérea",
    onItsWay: "Su piloto está en camino.",
    thankYou: (count: number) => `Gracias por confirmar dónde debemos enviar sus ${count} dispositivos Echo preactivados. Enviaremos su paquete piloto por DHL. Poco después del despacho recibirá los datos de seguimiento de DHL para conocer su recorrido y, cuando se acerque la llegada de los dispositivos, le enviaremos por correo la invitación a la plataforma.`,
    devices: (count: number) => `${count} dispositivos.`,
    answers: "Respuestas claras.",
    intro: "Pruebe Echo durante dos envíos completos de carga aérea. Siga su carga de principio a fin y comprenda las excursiones de temperatura con información clara y útil para tomar decisiones.",
    packAlt: (count: number) => `Paquete piloto Suply Echo con ${count} dispositivos de monitoreo`,
    packBadge: (count: number) => `${count} dispositivos Echo preactivados`,
    benefits: (count: number) => [
      `${count} dispositivos Echo preactivados, entregados por DHL en la dirección confirmada`,
      "Una cuenta en la plataforma configurada automáticamente para su empresa",
      "Visibilidad de principio a fin durante dos envíos completos de carga aérea",
      "Información sobre excursiones de temperatura: qué ocurrió y dónde",
      "Una invitación a la plataforma cuando se acerque la llegada de los dispositivos",
      "Los datos de seguimiento de DHL para que pueda rastrear su paquete piloto",
    ],
    where: "¿Dónde enviamos su piloto?",
    formIntro: (count: number) => `Confirme sus datos y prepararemos su piloto Echo de ${count} dispositivos para su entrega por DHL.`,
    company: "Nombre de la empresa",
    first: "Nombre",
    surname: "Apellido",
    address: "Dirección de entrega completa",
    addressPlaceholder: "Calle, número, edificio, ciudad, región, código postal y país",
    confirmAddress: "Confirmo que la dirección indicada es el punto de entrega de los dispositivos Echo y que allí se puede recibir un paquete de DHL.",
    phone: "Número de teléfono con código de país",
    phoneTitle: "Comience con + y el código de su país",
    phonePlaceholder: "+52 55 1234 5678",
    email: "Correo electrónico de la persona de contacto",
    emailPlaceholder: "su@empresa.com",
    submitting: "Confirmando…",
    submit: "Confirmar datos de entrega",
    privacy: "Usaremos sus datos para coordinar la entrega del piloto y enviarle la invitación a la plataforma.",
    error: "No pudimos confirmar sus datos. Inténtelo de nuevo o escríbanos a hello@suply.ai.",
  },
};

export default function EchoPilotPage({ deviceCount, lang = "en" }: { deviceCount: 2 | 5 | 10; lang?: "en" | "es" }) {
  const t = copy[lang];
  const storageKey = `suply-echo-pilot-confirmed-${deviceCount}`;
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState<PilotForm>(initialForm);
  const [error, setError] = useState("");
  const request = useSubmitEchoPilotRequest();

  // A confirmation earlier in this tab: read after hydration, so the prerendered form matches.
  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(storageKey) === "true") setSubmitted(true);
    } catch {
      // Storage blocked: show the form.
    }
  }, [storageKey]);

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
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(0);
      else window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError(t.error);
    }
  }

  const packImage = `${import.meta.env.BASE_URL}echo-pilot-${deviceCount}.webp`;
  const pending = request.isPending;

  return (
    <Layout lang={lang}>
      <Helmet>
        <title>{t.title(deviceCount)}</title>
        <meta name="description" content={t.description(deviceCount)} />
      </Helmet>

      {submitted ? (
        <section className="pb-24 pt-14 md:pb-32 md:pt-24" aria-live="polite">
          <div className="container-x">
            <div className="mx-auto max-w-[48rem] text-center">
              <Reveal y={12}>
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-ink text-signal">
                  <PackageCheck className="h-7 w-7" strokeWidth={1.5} aria-hidden="true" />
                </span>
              </Reveal>
              <SplitReveal as="h1" trigger="mount" text={t.onItsWay} className="type-h1 mx-auto mt-8 max-w-[40rem]" />
              <Reveal delay={0.25} y={16}>
                <p className="text-l-body mx-auto mt-6 max-w-[36rem] text-gray-60">{t.thankYou(deviceCount)}</p>
              </Reveal>
            </div>
            <ClipReveal className="media-frame mx-auto mt-14 max-w-[56rem]">
              <div className="media-frame-ring">
                <div className="media-frame-inner bg-white">
                  <img src={packImage} alt={t.packAlt(deviceCount)} width={1536} height={1024} className="aspect-[3/2] w-full object-contain" />
                </div>
              </div>
            </ClipReveal>
          </div>
        </section>
      ) : (
        <>
          {/* Offer */}
          <section className="pb-16 pt-12 md:pb-24 md:pt-20">
            <div className="container-x grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-6">
                <SplitReveal
                  as="h1"
                  trigger="mount"
                  text={[`${t.devices(deviceCount)}\n`, { text: t.answers, className: "text-gray-50" }]}
                  className="type-display"
                />
                <Reveal delay={0.25} y={16}>
                  <p className="text-xl-body mt-7 max-w-[34rem] text-gray-60">{t.intro}</p>
                </Reveal>
                <Reveal delay={0.35} y={12}>
                  <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-4">
                    <ButtonLink href="#delivery" variant="primary">
                      {t.submit}
                    </ButtonLink>
                    <span className="inline-flex items-center gap-2 text-[0.9375rem] text-gray-60">
                      <Plane className="h-4 w-4 text-ink" strokeWidth={1.5} aria-hidden="true" />
                      {t.airFreight}
                    </span>
                  </div>
                </Reveal>
              </div>
              <div className="lg:col-span-6">
                <ClipReveal className="media-frame">
                  <div className="media-frame-ring">
                    <div className="media-frame-inner relative bg-white">
                      <img
                        src={packImage}
                        alt={t.packAlt(deviceCount)}
                        width={1536}
                        height={1024}
                        fetchPriority="high"
                        className="aspect-[3/2] w-full object-contain"
                      />
                      <span className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full border border-gray-20 bg-white/90 px-3.5 py-2 text-sm text-ink backdrop-blur md:bottom-5 md:left-5">
                        <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-signal" />
                        {t.packBadge(deviceCount)}
                      </span>
                    </div>
                  </div>
                </ClipReveal>
              </div>
            </div>
          </section>

          {/* What's in the pilot */}
          <section className="bg-sage-10 py-16 md:py-24">
            <div className="container-x">
              <Stagger as="ul" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" stagger={0.07}>
                {t.benefits(deviceCount).map((item, i) => {
                  const Icon = BENEFIT_ICONS[i] ?? PackageCheck;
                  return (
                    <StaggerItem key={item} as="li" className="card flex min-h-[12rem] flex-col justify-between gap-8 bg-white">
                      <span aria-hidden className="flex h-11 w-11 items-center justify-center rounded-[0.875rem] bg-sage-10 text-ink">
                        <Icon className="h-5 w-5" strokeWidth={1.5} />
                      </span>
                      <span className="text-l-body text-ink">{item}</span>
                    </StaggerItem>
                  );
                })}
              </Stagger>
            </div>
          </section>

          {/* Delivery details */}
          <section id="delivery" className="section scroll-mt-[var(--header-h)]" aria-labelledby="delivery-heading">
            <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-5">
                <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
                  <SplitReveal as="h2" id="delivery-heading" text={t.where} className="type-h1 max-w-[30rem]" />
                  <Reveal delay={0.15} y={14}>
                    <p className="text-l-body mt-5 max-w-[28rem] text-gray-60">{t.formIntro(deviceCount)}</p>
                  </Reveal>
                  <ClipReveal className="mt-10 hidden rounded-[1.5rem] lg:block" delay={0.1}>
                    <img src="/aircargol.webp" alt="" width={1536} height={1024} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                  </ClipReveal>
                </div>
              </div>

              <div className="lg:col-span-7">
                <Reveal y={20}>
                  <form onSubmit={submit} className="surface-panel flex flex-col gap-5 border border-gray-20 bg-white p-6 md:p-10">
                    <div>
                      <label htmlFor="pilot-company" className="field-label">{t.company}</label>
                      <input id="pilot-company" className="field-input" autoComplete="organization" required maxLength={160} value={form.companyName} onChange={(e) => update("companyName", e.target.value)} />
                    </div>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="pilot-first" className="field-label">{t.first}</label>
                        <input id="pilot-first" className="field-input" autoComplete="given-name" required maxLength={100} value={form.firstName} onChange={(e) => update("firstName", e.target.value)} />
                      </div>
                      <div>
                        <label htmlFor="pilot-surname" className="field-label">{t.surname}</label>
                        <input id="pilot-surname" className="field-input" autoComplete="family-name" required maxLength={100} value={form.surname} onChange={(e) => update("surname", e.target.value)} />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="pilot-address" className="field-label">{t.address}</label>
                      <textarea id="pilot-address" className="field-input min-h-[8rem] resize-y" autoComplete="street-address" placeholder={t.addressPlaceholder} required minLength={10} maxLength={800} value={form.deliveryAddress} onChange={(e) => update("deliveryAddress", e.target.value)} />
                    </div>
                    <label htmlFor="pilot-confirm" className="flex cursor-pointer items-start gap-3.5 rounded-[1.25rem] bg-gray-5 p-4 text-[0.9375rem] leading-relaxed text-gray-70 transition-colors hover:bg-gray-10 md:p-5">
                      <input id="pilot-confirm" type="checkbox" required checked={form.deliveryPointConfirmed} onChange={(e) => update("deliveryPointConfirmed", e.target.checked)} className="tool-check mt-0.5" />
                      <span>{t.confirmAddress}</span>
                    </label>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="pilot-phone" className="field-label">{t.phone}</label>
                        <input id="pilot-phone" className="field-input" type="tel" autoComplete="tel" placeholder={t.phonePlaceholder} required pattern="\+[1-9][0-9 ()\-]{6,24}" title={t.phoneTitle} value={form.phone} onChange={(e) => update("phone", e.target.value)} />
                      </div>
                      <div>
                        <label htmlFor="pilot-email" className="field-label">{t.email}</label>
                        <input id="pilot-email" className="field-input" type="email" autoComplete="email" placeholder={t.emailPlaceholder} required maxLength={254} value={form.email} onChange={(e) => update("email", e.target.value)} />
                      </div>
                    </div>
                    {error && <p role="alert" className="field-error">{error}</p>}
                    <button type="submit" disabled={pending} className={buttonClass("primary", "mt-2 w-full justify-center disabled:cursor-wait")}>
                      {pending && <Spinner />}
                      <span>{pending ? t.submitting : t.submit}</span>
                      {!pending && <Arrow />}
                    </button>
                    <p className="text-center text-xs leading-relaxed text-gray-50">{t.privacy}</p>
                  </form>
                </Reveal>
              </div>
            </div>
          </section>
        </>
      )}
    </Layout>
  );
}
