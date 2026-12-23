import { useReducedMotion } from "framer-motion";
import { DotMap } from "@/components/maps/DotMap";
import { Reveal } from "@/components/site/motion";
import { ButtonLink } from "@/components/site/primitives";
import { useMediaQuery } from "@/hooks/useHeaderVisible";
import { useLang } from "@/i18n/LangContext";
import { box } from "./geo";
import { CI_COPY, CI_PATH } from "./copy";
import { ALL_LANES, LaneSet, NetworkEvents, NetworkLabels, SCENE, YourShipment } from "./scenes";

/** From the eastern Pacific to the Arabian Sea: El Niño, the Atlantic lanes, Europe's ports and the Red Sea. */
const FOCUS = box([-138, 65], [76, -42]);
/** On a phone the map is square: a little closer in, so the labels have room. */
const FOCUS_NARROW = box([-116, 64], [60, -40]);

/**
 * Collective Intelligence on the home page: a short pitch beside a map of the
 * network, where ships move along their lanes and what the network sees (El
 * Niño, congested ports, a closed sea route) runs along threads to one
 * shipment.
 */
export function CollectiveBand() {
  const { lang } = useLang();
  const c = CI_COPY[lang].band;
  const reduced = useReducedMotion() ?? false;
  const wide = useMediaQuery("(min-width: 640px)");
  return (
    <section aria-labelledby="collective-band" data-track="collective" className="bg-gray-5">
      <div className="container-x">
        <Reveal>
          <div className="grid overflow-hidden rounded-[1.75rem] bg-white lg:grid-cols-12 lg:rounded-[2rem]">
            <div className="flex flex-col p-6 sm:p-8 md:p-10 lg:col-span-5 lg:justify-center lg:py-14 lg:pl-12 lg:pr-4">
              <h2 id="collective-band" className="type-h2 text-balance">
                {c.title}
              </h2>
              <p className="text-l-body mt-5 text-pretty text-gray-60">{c.body}</p>
              <p className="mt-5 text-[1.125rem] font-medium leading-snug text-ink">{c.line}</p>
              <ButtonLink href={CI_PATH[lang]} className="mt-8 max-w-full self-start whitespace-normal text-left max-sm:px-5 max-sm:text-[0.9375rem]">
                {c.cta}
              </ButtonLink>
            </div>
            <div className="relative aspect-square sm:aspect-[16/10] lg:col-span-7 lg:aspect-auto lg:min-h-[30rem]">
              <DotMap
                focus={wide ? FOCUS : FOCUS_NARROW}
                aspect={wide ? 1.6 : 1}
                reduced={reduced}
                className="absolute inset-0 lg:[mask-image:linear-gradient(to_right,transparent,#000_10%)]"
                svg={(f) => (
                  <>
                    <LaneSet frame={f} lanes={ALL_LANES} emphasis={["ecuadorEurope"]} />
                    <NetworkEvents frame={f} />
                    <YourShipment at={SCENE.you} px={f.px} />
                  </>
                )}
                html={(f) => <NetworkLabels frame={f} marks={c.marks} />}
              />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
