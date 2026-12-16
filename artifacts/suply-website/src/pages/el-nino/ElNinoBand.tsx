import { useLang } from "@/i18n/LangContext";
import { ButtonLink } from "@/components/site/primitives";
import { Reveal } from "@/components/site/motion";
import { latinAmerica, useVisitorCountry } from "@/personalisation/countryHint";
import { EL_NINO_COPY, EL_NINO_PATH } from "./copy";

/**
 * The El Niño briefing on the home page, for visitors browsing from Latin
 * America only (their country comes from their IP address, as for the example
 * brief). Nothing is shown until the country is known, and nothing at all to
 * anyone else, so the page reads the same as before for them.
 */
export function ElNinoBand() {
  const { lang } = useLang();
  const country = useVisitorCountry(true);
  if (!latinAmerica(country)) return null;
  const c = EL_NINO_COPY[lang].band;
  return (
    <section aria-labelledby="el-nino-band" data-track="el-nino" className="section-sm">
      <div className="container-x">
        <Reveal>
          <div className="grid gap-8 rounded-[1.75rem] bg-sage-10 p-6 sm:p-8 md:p-10 lg:grid-cols-12 lg:items-end lg:gap-10 lg:p-12">
            <div className="lg:col-span-8">
              <h2 id="el-nino-band" className="type-h2 text-balance">
                {c.title}
              </h2>
              <p className="text-l-body mt-4 max-w-[42rem] text-pretty text-gray-60">{c.body}</p>
              <ButtonLink href={EL_NINO_PATH[lang]} className="mt-7">
                {c.cta}
              </ButtonLink>
            </div>
            <div className="border-t border-sage-20 pt-6 lg:col-span-4 lg:border-0 lg:pt-0 lg:text-right">
              <p className="text-[3rem] leading-none tracking-[-0.035em] tabular-nums text-ink md:text-[4rem]">{c.figure}</p>
              <p className="mt-3 text-[0.875rem] leading-snug text-gray-60 lg:ml-auto lg:max-w-[18rem]">{c.figureLabel}</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
