import "./_group.css";
import { currentCopy as copy } from "./_copy";

// Extracted from HomeComparison.tsx. External navigation and booking are
// intentionally inert in this isolated, source-faithful baseline.
export function Current() {
  return (
    <div className="cargo-comparison-preview min-h-screen">
      <section
        aria-labelledby="home-comparison-heading"
        className="w-full bg-suply-off-white px-[22px] sm:px-[32px] md:px-[48px] lg:px-[80px] py-[40px] lg:py-[56px]"
      >
        <div className="mx-auto max-w-[1280px]">
          <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:gap-8">
            <div>
              <h2
                id="home-comparison-heading"
                className="mb-3 max-w-[760px] scroll-mt-32 !text-[36px] leading-[0.98] sm:!text-[46px] lg:!text-[56px]"
              >
                {copy.headline}
              </h2>
              <p className="max-w-[700px] text-[14px] leading-[1.6] text-suply-black/65 lg:text-[15px]">
                {copy.intro}
              </p>
            </div>
            <button
              type="button"
              className="inline-flex min-h-[44px] w-fit items-center justify-center rounded-[8px] bg-suply-black px-5 py-3 font-sans text-[13px] font-semibold text-suply-white transition-colors hover:bg-suply-black/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-suply-black"
            >
              {copy.talkToUs}
            </button>
          </div>
          <div className="overflow-hidden rounded-[14px] bg-suply-black text-suply-white shadow-[0_8px_24px_rgba(0,0,0,0.10)]">
            <table className="w-full table-fixed border-collapse text-left">
              <caption className="sr-only">{copy.headline}</caption>
              <thead className="hidden sm:table-header-group">
                <tr className="border-b border-suply-white/15">
                  <th scope="col" className="w-[24%] px-5 py-4 text-[10px] font-semibold uppercase tracking-[0.1em] text-suply-white/45 md:px-7">
                    <span className="sr-only">{copy.label}</span>
                  </th>
                  <th scope="col" className="w-[35%] px-5 py-4 text-[10px] font-semibold uppercase tracking-[0.1em] text-suply-white/55 md:px-7">{copy.collecting}</th>
                  <th scope="col" className="w-[41%] px-5 py-4 text-[10px] font-semibold uppercase tracking-[0.1em] text-suply-mint md:px-7">{copy.intelligence}</th>
                </tr>
              </thead>
              <tbody>
                {copy.rows.map((row) => (
                  <tr key={row.subject} className="block border-b border-suply-white/10 last:border-0 sm:table-row">
                    <th scope="row" className="block px-5 pt-4 text-[11px] font-semibold uppercase leading-[1.35] tracking-[0.06em] text-suply-white/75 sm:table-cell sm:w-[24%] sm:px-5 sm:py-4 sm:text-[12px] md:px-7">{row.subject}</th>
                    <td className="block px-5 pb-3 pt-2 text-[13px] leading-[1.5] text-suply-white/60 sm:table-cell sm:w-[35%] sm:px-5 sm:py-4 md:px-7">
                      <span className="mb-1 block font-sans text-[9px] font-semibold uppercase tracking-[0.1em] text-suply-white/40 sm:hidden">{copy.collecting}</span>
                      {row.collecting}
                    </td>
                    <td className="block px-5 pb-4 text-[13px] leading-[1.5] text-suply-white sm:table-cell sm:w-[41%] sm:px-5 sm:py-4 md:px-7">
                      <span className="mb-1 block font-sans text-[9px] font-semibold uppercase tracking-[0.1em] text-suply-mint sm:hidden">{copy.intelligence}</span>
                      {row.intelligence}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <a href="#home-comparison-heading" className="mt-4 inline-flex min-h-[40px] items-center gap-2 text-[12px] font-semibold text-suply-black/65 underline decoration-suply-black/25 underline-offset-4">
            {copy.comparisonLink}<span aria-hidden="true">→</span>
          </a>
        </div>
      </section>
    </div>
  );
}
