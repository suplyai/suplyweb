import { LangProvider } from "@/i18n/LangContext";
import { Layout } from "@/components/site/Layout";
import { Reveal, SplitReveal } from "@/components/site/motion";
import { SavingsPanel } from "@/savings/SavingsPanel";
import { SAVINGS_COPY } from "@/savings/copy";

/** /calculator: the savings calculator as a page of its own. */
export default function CalculatorPage() {
  const c = SAVINGS_COPY.en;
  return (
    <LangProvider lang="en">
      <Layout lang="en">
        <section className="pb-12 pt-14 md:pb-16 md:pt-24">
          {/* Heading and intro share the left edge of the calculator below. */}
          <div className="container-x">
            <SplitReveal as="h1" trigger="mount" text={c.headline(null)} className="type-display max-w-[64rem]" />
            <Reveal delay={0.25} y={16}>
              <p className="text-l-body mt-7 max-w-[48rem] text-pretty text-gray-60">{c.intro}</p>
            </Reveal>
          </div>
        </section>
        <SavingsPanel surface="section" showHead={false} />
      </Layout>
    </LangProvider>
  );
}
