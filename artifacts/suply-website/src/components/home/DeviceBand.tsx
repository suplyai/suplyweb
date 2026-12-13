import { useLang } from "@/i18n/LangContext";
import { EdgeCards } from "@/components/site/EdgeCards";
import { ButtonLink } from "@/components/site/primitives";
import { Reveal, SplitReveal } from "@/components/site/motion";

/*
 * Where the readings come from: our device, in every shipment. Sits between the
 * Without/With Suply switch and the journey map, so a buyer knows they get the
 * hardware as well as the outcomes before the map shows its readings. Uses the
 * same three cards as How it works ("At the edge").
 */

const COPY = {
  en: {
    headline: "Our device goes in.\nYour margin comes back.",
    intro:
      "We supply the device as well as the intelligence. It goes in with your cargo, records temperature and humidity from inside the shipment the whole way, and connects in any country. Suply turns its readings into money back.",
    device: {
      title: "Our device, in every shipment",
      body: "We send you the devices. One goes in with your cargo before it ships, in the container or on the pallet, and records temperature and humidity from inside the shipment, origin to arrival.",
    },
    network: {
      title: "Connected in any country",
      body: "Suply connects globally, wherever your shipment goes. Readings reach us on the way, so if one drifts you know while there's still time to react.",
    },
    outcome: {
      title: "More than a graph",
      body: "A thermograph stops at a graph. Suply turns the readings into what you need: a warning while there's time to act, a claim pack, an answer to a deduction, a fee recovered.",
    },
    link: "See how it works",
    href: "/how-it-works#hiw-paths",
  },
  es: {
    headline: "Nuestro dispositivo va en su envío.\nSu margen vuelve.",
    intro:
      "Le suministramos el dispositivo además de la inteligencia. Viaja con su carga, registra la temperatura y la humedad desde dentro del envío durante todo el trayecto y se conecta en cualquier país. Suply convierte sus lecturas en dinero recuperado.",
    device: {
      title: "Nuestro dispositivo, en cada envío",
      body: "Le enviamos los dispositivos. Uno viaja con su carga desde antes del embarque, en el contenedor o en el pallet, y registra la temperatura y la humedad dentro del envío, del origen a la llegada.",
    },
    network: {
      title: "Conectado en cualquier país",
      body: "Suply se conecta en todo el mundo, vaya donde vaya su envío. Las lecturas nos llegan durante el trayecto, así que si una se desvía, usted lo sabe mientras aún hay tiempo para reaccionar.",
    },
    outcome: {
      title: "Más que un gráfico",
      body: "Un termógrafo se queda en un gráfico. Suply convierte las lecturas en lo que usted necesita: una alerta a tiempo para actuar, un expediente de reclamo, una respuesta a un descuento, un cargo recuperado.",
    },
    link: "Vea cómo funciona",
    href: "/es/how-it-works#hiw-paths",
  },
} as const;

export function DeviceBand() {
  const { lang } = useLang();
  const c = COPY[lang === "es" ? "es" : "en"];
  return (
    <section id="device" aria-labelledby="device-title" className="bg-white pt-24 lg:pt-36">
      <div className="container-x">
        <header className="max-w-[52rem]">
          <SplitReveal as="h2" id="device-title" text={c.headline} className="type-h1 whitespace-pre-line text-balance" />
          <Reveal delay={0.1}>
            <p className="text-l-body mt-6 max-w-[44rem] text-pretty text-gray-60 lg:mt-8">{c.intro}</p>
          </Reveal>
        </header>
        <EdgeCards className="mt-10 lg:mt-14" device={c.device} network={c.network} outcome={c.outcome} />
        <Reveal className="mt-8 lg:mt-10">
          <ButtonLink href={c.href} variant="outline">
            {c.link}
          </ButtonLink>
        </Reveal>
      </div>
    </section>
  );
}
