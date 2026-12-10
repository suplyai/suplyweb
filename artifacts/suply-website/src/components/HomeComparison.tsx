import "./home-comparison.css";

type ComparisonCopy = {
  label: string;
  headline: string;
  intro: string;
  collecting: string;
  intelligence: string;
  rows: { subject: string; collecting: string; intelligence: string }[];
  footer: string;
  comparisonLink: string;
  talkToUs: string;
};

export function HomeComparison({
  copy,
  comparisonHref,
  onTalk,
}: {
  copy: ComparisonCopy;
  comparisonHref: string;
  onTalk: () => void;
}) {
  return (
    <section className="home-comparison" aria-labelledby="home-comparison-heading">
      <div className="home-comparison__inner">
        <header className="home-comparison__header">
          <div className="home-comparison__intro">
            <h2 id="home-comparison-heading">{copy.headline}</h2>
            <p>{copy.intro}</p>
          </div>
          <button
            type="button"
            className="home-comparison__talk"
            data-testid="button-talk-to-us-comparison"
            onClick={onTalk}
          >
            {copy.talkToUs}<span aria-hidden="true">↗</span>
          </button>
        </header>

        <div className="home-comparison__table" role="table" aria-labelledby="home-comparison-heading">
          <div className="home-comparison__columns" role="row">
            <div className="home-comparison__column" role="columnheader">{copy.label}</div>
            <div className="home-comparison__column" role="columnheader">
              <span className="home-comparison__column-mark" aria-hidden="true">01</span>
              {copy.collecting}
            </div>
            <div className="home-comparison__column home-comparison__column--answer" role="columnheader">
              <span className="home-comparison__column-mark" aria-hidden="true">02</span>
              {copy.intelligence}
            </div>
          </div>
          {copy.rows.map((row, index) => (
            <div className="home-comparison__row" role="row" key={row.subject}>
              <div className="home-comparison__situation" role="rowheader">
                <span className="home-comparison__mobile-label" aria-hidden="true">{copy.label}</span>
                <span>{row.subject}</span>
              </div>
              <div className="home-comparison__reading" role="cell">
                <span className="home-comparison__mobile-label">{copy.collecting}</span>
                {row.collecting}
              </div>
              <div className="home-comparison__answer" role="cell">
                <span className="home-comparison__mobile-label">{copy.intelligence}</span>
                <span className="home-comparison__answer-text">{row.intelligence}</span>
                <span className="home-comparison__step" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
            </div>
          ))}
        </div>

        <footer className="home-comparison__footer">
          <span>{copy.footer}</span>
          <a href={comparisonHref} className="home-comparison__full" data-testid="link-full-comparison">
            {copy.comparisonLink}<span aria-hidden="true">→</span>
          </a>
        </footer>
      </div>
    </section>
  );
}
