import "./_group.css";
import "./_refined.css";

const examples = [
  {
    situation: "Temperature excursion",
    reading: "A point in the record outside the expected range.",
    answer: "Assess duration and severity against the cargo profile.",
  },
  {
    situation: "Unexpected dwell",
    reading: "Time recorded at a stop.",
    answer: "Identify where journey time was lost, with facility context.",
  },
  {
    situation: "Disputed arrival",
    reading: "Conditions recorded around delivery.",
    answer: "Organize shipment records and conditions for claim review.",
  },
];

export function Refined() {
  return (
    <div className="cargo-comparison-preview cargo-comparison-refined">
      <section aria-labelledby="refined-comparison-heading" className="refined-comparison">
        <div className="refined-comparison__inner">
          <header className="refined-comparison__header">
            <div className="refined-comparison__intro">
              <h2 id="refined-comparison-heading">
                THE TEMPERATURE ROSE.
                <br />
                NOW WHAT?
              </h2>
              <p>
                A sensor records a condition. Suply assesses it against the
                cargo profile and journey, so you know what needs attention
                and what to do next.
              </p>
            </div>
            <a className="refined-comparison__talk" href="https://cal.com/suply/30min" target="_blank" rel="noopener noreferrer">
              Talk to us
              <span aria-hidden="true">↗</span>
            </a>
          </header>

          <div className="refined-comparison__table" role="table" aria-label="From cargo readings to practical answers">
            <div className="refined-comparison__columns" role="row">
              <div className="refined-comparison__column refined-comparison__column--situation" role="columnheader">
                Cargo situation
              </div>
              <div className="refined-comparison__column" role="columnheader">
                <span className="refined-comparison__column-mark" aria-hidden="true">01</span>
                What the reading shows
              </div>
              <div className="refined-comparison__column refined-comparison__column--answer" role="columnheader">
                <span className="refined-comparison__column-mark" aria-hidden="true">02</span>
                What Suply helps you work out
              </div>
            </div>

            {examples.map((example, index) => (
              <div className="refined-comparison__row" role="row" key={example.situation}>
                <div className="refined-comparison__situation" role="rowheader">
                  <span className="refined-comparison__mobile-label">Cargo situation</span>
                  <span>{example.situation}</span>
                </div>
                <div className="refined-comparison__reading" role="cell">
                  <span className="refined-comparison__mobile-label">What the reading shows</span>
                  {example.reading}
                </div>
                <div className="refined-comparison__answer" role="cell">
                  <span className="refined-comparison__mobile-label">What Suply helps you work out</span>
                  <span className="refined-comparison__answer-text">{example.answer}</span>
                  <span className="refined-comparison__step" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <footer className="refined-comparison__footer">
            <span>From recorded conditions to a clearer next action.</span>
            <a href="#refined-comparison-heading" className="refined-comparison__full">
              See the full comparison <span aria-hidden="true">→</span>
            </a>
          </footer>
        </div>
      </section>
    </div>
  );
}
