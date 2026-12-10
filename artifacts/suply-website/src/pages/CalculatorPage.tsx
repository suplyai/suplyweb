import { LangProvider } from "@/i18n/LangContext";
import { SavingsPanel } from "@/savings/SavingsPanel";

/** /calculator: the savings calculator as a page of its own. */
export default function CalculatorPage() {
  return (
    <LangProvider lang="en">
      <main className="min-h-screen bg-suply-white pb-[56px] lg:pb-[80px]">
        <header className="px-[32px] md:px-[48px] lg:px-[80px] pt-8">
          <div className="max-w-[1280px] mx-auto">
            <a href="/" aria-label="Suply home" className="inline-block">
              <img src="/logo_white (1).png" alt="Suply" className="h-[28px] w-auto" style={{ filter: "invert(1)" }} />
            </a>
          </div>
        </header>
        <SavingsPanel surface="section" />
      </main>
    </LangProvider>
  );
}
