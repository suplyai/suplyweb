import { useLang } from "@/i18n/LangContext";
import { EdgeCards, type EdgeCardCopy, type EdgePhoto } from "@/components/site/EdgeCards";
import { ButtonLink } from "@/components/site/primitives";
import { Reveal, SplitReveal } from "@/components/site/motion";
import { commodityNoun } from "@/personalisation/labels";
import type { PersonalView } from "@/personalisation/resolve";
import type { Mode } from "@/personalisation/types";

/*
 * Where the readings come from: our device, in every shipment. Sits between the
 * Without/With Suply switch and the journey map, so a buyer knows they get the
 * hardware as well as the outcomes before the map shows its readings. Uses the
 * same three cards as How it works ("At the edge").
 *
 * On a tailored page the headline and intro stay the same for everyone. The
 * device card says where the device goes for the visitor's mode and names their
 * goods (and their company, when they gave a website); an importer is told the
 * devices can go straight to their supplier. The third card names the complaint
 * their goods typically draw on arrival, and its photo follows the mode.
 */

type Lang = "en" | "es";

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

/** Where the device goes, and what it rides through, for each mode. */
const PLACE: Record<Mode, { en: string; es: string; enTail: string; esTail: string }> = {
  ocean: { en: "in the container", es: "en el contenedor", enTail: "", esTail: "" },
  air: {
    en: "on the pallet",
    es: "en el pallet",
    enTail: " through every airport handoff",
    esTail: ", también en cada traspaso en el aeropuerto",
  },
  road: { en: "in the trailer", es: "en el camión", enTail: "", esTail: "" },
};

/** The photo behind the third card: the container yard, the aircraft being loaded, or the truck. */
const PHOTO: Record<Mode, EdgePhoto> = {
  ocean: { src: "/pexels-kelly-6572479.jpg", position: "50% 40%" },
  air: { src: "/aircargol.webp", position: "40% center" },
  road: { src: "/truckhero.webp", position: "35% center" },
};

function tailored(view: PersonalView, lang: Lang): { device: EdgeCardCopy; outcome: EdgeCardCopy } {
  const base = COPY[lang];
  const noun = commodityNoun(view, lang);
  const generic = noun === (lang === "es" ? "carga" : "cargo");
  const place = PLACE[view.mode];
  const issue = view.preset.receiverIssue[lang];
  const company = view.company?.name ?? null;
  const receiving = view.role === "receiving";
  if (lang === "es") {
    const cargo = generic ? "su carga" : `su carga de ${noun}`;
    const send = receiving ? "Le enviamos los dispositivos a usted o directamente a su proveedor, y uno" : "Le enviamos los dispositivos y uno";
    const end = receiving ? "todo el trayecto hasta sus instalaciones" : "del origen a la llegada";
    return {
      device: {
        title: company ? `Nuestro dispositivo, en cada envío de ${company}` : base.device.title,
        body: `${send} viaja ${place.es} con ${cargo} desde antes del embarque. Registra la temperatura y la humedad dentro del envío, ${end}${place.esTail}.`,
      },
      outcome: {
        title: base.outcome.title,
        body: `Un termógrafo se queda en un gráfico. Suply le avisa mientras aún hay tiempo para actuar y, si aun así el receptor señala ${issue}, convierte las lecturas en un expediente de reclamo o en una respuesta al descuento.`,
      },
    };
  }
  const send = receiving ? "We send the devices to you or straight to your supplier, and one" : "We send you the devices, and one";
  const end = receiving ? "all the way to you" : "origin to arrival";
  return {
    device: {
      title: company ? `Our device, in every ${company} shipment` : base.device.title,
      body: `${send} goes ${place.en} with your ${noun} before it ships. It records temperature and humidity from inside the shipment${place.enTail}, ${end}.`,
    },
    outcome: {
      title: base.outcome.title,
      body: `A thermograph stops at a graph. Suply warns you while there's still time to act, and if a receiver still reports ${issue}, it turns the readings into a claim pack or an answer to the deduction.`,
    },
  };
}

export function DeviceBand({ view = null }: { view?: PersonalView | null }) {
  const { lang: l } = useLang();
  const lang: Lang = l === "es" ? "es" : "en";
  const c = COPY[lang];
  const own = view ? tailored(view, lang) : null;
  return (
    <section id="device" aria-labelledby="device-title" className="bg-white pt-24 lg:pt-36">
      <div className="container-x">
        <header className="max-w-[52rem]">
          <SplitReveal as="h2" id="device-title" text={c.headline} className="type-h1 whitespace-pre-line text-balance" />
          <Reveal delay={0.1}>
            <p className="text-l-body mt-6 max-w-[44rem] text-pretty text-gray-60 lg:mt-8">{c.intro}</p>
          </Reveal>
        </header>
        <EdgeCards
          className="mt-10 lg:mt-14"
          device={own?.device ?? c.device}
          network={c.network}
          outcome={own?.outcome ?? c.outcome}
          outcomePhoto={view ? PHOTO[view.mode] : undefined}
        />
        <Reveal className="mt-8 lg:mt-10">
          <ButtonLink href={c.href} variant="outline">
            {c.link}
          </ButtonLink>
        </Reveal>
      </div>
    </section>
  );
}
