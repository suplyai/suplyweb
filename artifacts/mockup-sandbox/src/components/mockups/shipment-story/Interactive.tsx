import React, { useState } from "react";
import "./Interactive.css";
import groupContext from "./_group.css?raw";

type StageKey = "analyze" | "audit" | "compare" | "claim";
type EvidenceKey = "temperature" | "dwell" | "invoice" | "handoff";

const stages: { key: StageKey; label: string; eyebrow: string; title: string; body: string; takeaway: string }[] = [
  { key: "analyze", label: "Analyze", eyebrow: "WHAT WENT WRONG. WHAT TO DO NEXT.", title: "From cargo risk to a clear next action.", body: "Suply assesses shipment events against your cargo profile, identifies what is going wrong and tells your team how to act.", takeaway: "The finding. The impact. Your next move." },
  { key: "audit", label: "Audit", eyebrow: "WHAT DID THE DELAY COST?", title: "Check every charge against what happened.", body: "Match invoices to port events and shipment records to flag charges that deserve a closer look.", takeaway: "Separate valid costs from potential overcharges." },
  { key: "compare", label: "Compare", eyebrow: "WHICH CARRIER HANDS OFF WITH LESS RISK?", title: "Put Maersk and MSC on the same route.", body: "Review the illustrative handoff and dwell records side by side. Suply gives operations teams a clearer basis for the next carrier conversation.", takeaway: "Compare the evidence—not just the logo." },
  { key: "claim", label: "Claim", eyebrow: "WHEN SOMETHING GOES WRONG, BUILD THE CASE.", title: "Give a claim reviewer the whole story.", body: "Connect the condition excursion to the custody window and freight invoice in one traceable evidence pack. A documented case supports review; recovery depends on the carrier, contract and policy.", takeaway: "Organize the facts before a claim is submitted." },
];

const evidence: Record<EvidenceKey, { title: string; kind: string; detail: Record<StageKey, string> }> = {
  temperature: {
    title: "Temperature excursion",
    kind: "Cargo condition · Logger 04",
    detail: {
      analyze: "The 7-hour excursion exceeded this example cargo’s configured 2–5°C range during transshipment.",
      audit: "A temperature event may explain downstream handling or inspection charges. Match the event to the billed service window.",
      compare: "Repeated temperature exposure at this handoff can distinguish one-off incidents from a service pattern.",
      claim: "Logger reading and timestamp establish when the condition changed. Include the source record in a claim review.",
    },
  },
  dwell: {
    title: "Port dwell",
    kind: "Journey event · Antwerp",
    detail: {
      analyze: "A 31-hour terminal delay prolonged the cargo’s exposure during a temperature-sensitive transfer.",
      audit: "Compare the invoiced dwell period with the actual arrival and departure events before approving the charge.",
      compare: "This port handoff recorded 7.2 hours above the illustrative lane baseline. Compare similar services before deciding.",
      claim: "Gate-in and gate-out records help establish custody and responsibility during the delay.",
    },
  },
  invoice: {
    title: "Freight invoice",
    kind: "Commercial record · Ref 8F-204",
    detail: {
      analyze: "The invoice bills 2 days of dwell against a recorded 31-hour stay. A potential cost discrepancy is already flagged.",
      audit: "A billed 2-day dwell period differs from the 31-hour port record. Potential discrepancy for review—not a confirmed recovery.",
      compare: "Separate accessorial costs from base freight to compare like-for-like carrier services.",
      claim: "Keep the invoice alongside the journey records to connect a documented loss to its commercial impact.",
    },
  },
  handoff: {
    title: "Carrier handoff",
    kind: "Transfer record · Vessel to terminal",
    detail: {
      analyze: "The temperature excursion overlaps the vessel-to-terminal custody window, narrowing the investigation to this handoff.",
      audit: "Handoff timestamps help validate the service period used to calculate terminal charges.",
      compare: "Compare condition changes at this handoff across carriers and routes to identify recurring exposure.",
      claim: "The custody transfer narrows the time window for reviewing responsibility.",
    },
  },
};

const analysis: Record<EvidenceKey, { impact: string; action: string; steps: string[] }> = {
  temperature: {
    impact: "Cargo quality is at risk. This shipment needs a quality decision before release.",
    action: "Hold the affected lot for quality assessment and notify the receiving team.",
    steps: ["Ask the receiving team to isolate the affected lot pending a quality decision.", "Share the assessed exposure and logger record with the quality lead.", "Preserve the condition and custody evidence if damage is confirmed."],
  },
  dwell: {
    impact: "Additional terminal time increased cargo exposure and may create avoidable costs.",
    action: "Escalate the delayed transfer to the carrier and confirm the cargo’s current condition.",
    steps: ["Send the delay and exposure finding to the carrier’s operations team.", "Request the next confirmed transfer time and current cargo condition.", "Retain the terminal timestamps for the cost and custody investigation."],
  },
  invoice: {
    impact: "The billed period may overstate the terminal stay. The charge needs resolution before approval.",
    action: "Route the flagged dwell charge to freight audit with the supporting timestamps.",
    steps: ["Open a freight-audit review of the flagged dwell line.", "Attach the 31-hour arrival and departure record.", "Request a billing explanation or correction under the applicable charging terms."],
  },
  handoff: {
    impact: "The custody window is identified, so the team can investigate the relevant transfer rather than the entire journey.",
    action: "Request the terminal handoff record and preserve the evidence for a potential claim.",
    steps: ["Request the carrier and terminal handoff records for the identified window.", "Connect those records to the assessed temperature event.", "Prepare the evidence pack for responsibility review if a loss is confirmed."],
  },
};

function StageIcon({ stage }: { stage: StageKey }) {
  if (stage === "analyze") return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 3a2 2 0 0 1 4 0v9.2a5 5 0 1 1-4 0V3Z"/><path d="M12 7v9"/></svg>;
  if (stage === "audit") return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10l3 3v15H4V3h3Z"/><path d="M8 9h8M8 13h8M8 17h5"/></svg>;
  if (stage === "compare") return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V12h4v8H4Zm6 0V5h4v15h-4Zm6 0V9h4v11h-4Z"/></svg>;
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 8 3v5c0 5-3.4 8.2-8 10-4.6-1.8-8-5-8-10V6l8-3Z"/><path d="m8.5 12 2.2 2.2 4.8-5"/></svg>;
}

export function Interactive() {
  void groupContext;
  const [active, setActive] = useState<StageKey>("analyze");
  const [selected, setSelected] = useState<EvidenceKey>("temperature");
  const [claimExpanded, setClaimExpanded] = useState(false);
  const [actionExpanded, setActionExpanded] = useState(false);
  const stage = stages.find((item) => item.key === active)!;
  const detail = evidence[selected];

  const selectStageByIndex = (index: number) => {
    const next = stages[(index + stages.length) % stages.length];
    setActive(next.key);
    setActionExpanded(false);
    const defaults: Record<StageKey, EvidenceKey> = { analyze: "temperature", audit: "invoice", compare: "dwell", claim: "handoff" };
    setSelected(defaults[next.key]);
  };

  return (
    <section className="ship-story" aria-labelledby="ship-story-heading">
      <div className="ship-story__inner">
        <header className="ship-story__header">
          <div className="ship-story__brandline"><span className="ship-story__brand">suply</span><span className="ship-story__rule" /><span>SHIPMENT INTELLIGENCE</span></div>
          <h2 id="ship-story-heading">ONE SHIPMENT.<br />FOUR WAYS TO PROTECT YOUR MARGIN.</h2>
          <p>Turn real shipment evidence into clearer costs, stronger carrier decisions and claims ready for review.</p>
        </header>

        <div className="ship-story__stages" role="tablist" aria-label="Shipment value stages">
          {stages.map((item, index) => (
            <button
              key={item.key}
              type="button"
              role="tab"
              id={`ship-stage-${item.key}`}
              aria-selected={active === item.key}
              aria-controls="ship-story-panel"
              tabIndex={active === item.key ? 0 : -1}
              onClick={() => selectStageByIndex(index)}
              onKeyDown={(event) => {
                if (event.key === "ArrowRight") { event.preventDefault(); selectStageByIndex(index + 1); document.getElementById(`ship-stage-${stages[(index + 1) % stages.length].key}`)?.focus(); }
                if (event.key === "ArrowLeft") { event.preventDefault(); selectStageByIndex(index - 1); document.getElementById(`ship-stage-${stages[(index + stages.length - 1) % stages.length].key}`)?.focus(); }
              }}
            >
              <span className="ship-story__stage-icon"><StageIcon stage={item.key} /></span><span>{item.label}</span>
            </button>
          ))}
        </div>

        <div className="ship-story__scene" id="ship-story-panel" role="tabpanel" aria-labelledby={`ship-stage-${active}`}>
          <div className="ship-story__photo" role="img" aria-label="Refrigerated container ship crossing open water">
            <img className="ship-story__photo-image" src="/__mockup/images/shipment-scene-vivid.jpg" alt="" />
            <div className="ship-story__image-wash" />
            <div className="ship-story__scene-caption"><span className="ship-story__live-dot" /> LIVE SHIPMENT RECORD <span>·</span> Reefer 8F-204</div>
            <div className="ship-story__risk-flag"><span className="ship-story__warning">!</span><div><b>Condition event</b><small>+3.2°C for 7h during transfer</small></div></div>
            <div className="ship-story__route-end">ANTWERP <span>→</span> ROTTERDAM</div>
          </div>

          <div className="ship-story__info">
            <div className="ship-story__narrative">
              <span className="ship-story__eyebrow">{stage.eyebrow}</span>
              <h3>{stage.title}</h3>
              <p>{stage.body}</p>
              <div className="ship-story__takeaway"><span className="ship-story__spark" aria-hidden="true">✳</span><strong>{stage.takeaway}</strong></div>
              <div className="ship-story__illustrative">ILLUSTRATIVE SHIPMENT · EXAMPLE RECORDS, NOT ACTUAL RESULTS</div>
            </div>
            <aside className="ship-story__evidence" aria-live="polite">
              <div className="ship-story__evidence-head">
                <div><span className="ship-story__evidence-label">{active === "analyze" ? "ASSESSED FINDING" : "SELECTED EVIDENCE"}</span><h4>{detail.title}</h4><p>{detail.kind}</p></div>
                <span className={`ship-story__status ship-story__status--${active}`}>{active === "analyze" ? "AT RISK" : active === "audit" ? "REVIEW" : active === "compare" ? "PATTERN" : "RECORD"}</span>
              </div>
              {active === "compare" && <div className="ship-story__carrier-comparison" aria-label="Illustrative Maersk and MSC shipment comparison">
                <div className="ship-story__comparison-heading"><span>CARRIER HANDOFF · ANTWERP–ROTTERDAM</span><span>ILLUSTRATIVE</span></div>
                <div className="ship-story__carrier-row">
                  <div className="ship-story__carrier-name"><img src="/__mockup/images/maersk-favicon.png" alt="" /><strong>Maersk</strong></div>
                  <div className="ship-story__carrier-result"><strong>24h</strong><span>port dwell</span></div>
                  <div className="ship-story__carrier-track"><span style={{ width: "68%" }} /></div>
                  <span className="ship-story__carrier-note">In example</span>
                </div>
                <div className="ship-story__carrier-row">
                  <div className="ship-story__carrier-name"><img src="/__mockup/images/msc-favicon.png" alt="" /><strong>MSC</strong></div>
                  <div className="ship-story__carrier-result"><strong>31h</strong><span>port dwell</span></div>
                  <div className="ship-story__carrier-track"><span style={{ width: "88%" }} /></div>
                  <span className="ship-story__carrier-note">In example</span>
                </div>
                <p className="ship-story__comparison-disclaimer">Illustrative lane records only—not a carrier ranking or actual service result.</p>
              </div>}
              {active === "claim" && <div className="ship-story__claim-pack">
                <div className="ship-story__claim-pack-head">
                  <span className="ship-story__claim-icon" aria-hidden="true"><StageIcon stage="claim" /></span>
                  <span><strong>Claim evidence pack</strong><small>Reefer 8F-204 · Ready for review</small></span>
                  <span className="ship-story__claim-count">03</span>
                </div>
                <div className="ship-story__claim-strip"><span /><span /><span /></div>
                <button className="ship-story__claim-toggle" type="button" aria-expanded={claimExpanded} onClick={() => setClaimExpanded((expanded) => !expanded)}>
                  {claimExpanded ? "Hide supporting evidence" : "See what supports the claim"}<span aria-hidden="true">{claimExpanded ? "−" : "+"}</span>
                </button>
                {claimExpanded && <div className="ship-story__claim-documents">
                  <div><span>01</span><span><strong>Condition logger</strong><small>7-hour temperature excursion</small></span><b>READY</b></div>
                  <div><span>02</span><span><strong>Custody handoff</strong><small>Transfer time and carrier record</small></span><b>READY</b></div>
                  <div><span>03</span><span><strong>Freight invoice</strong><small>Commercial reference for review</small></span><b>READY</b></div>
                </div>}
                <p className="ship-story__claim-caveat">Evidence organized for review. Responsibility and recovery are not guaranteed.</p>
              </div>}
              {active === "analyze" && <div className="ship-story__temp-chart" aria-label="Illustrative cargo temperature chart">
                <div className="ship-story__chart-scale"><span>8°</span><span>6°</span><span>4°</span><span>2°</span></div>
                <svg viewBox="0 0 320 66" preserveAspectRatio="none" aria-hidden="true"><path className="ship-story__chart-grid" d="M0 10H320M0 27H320M0 44H320M0 61H320"/><path className="ship-story__chart-line" d="M0 49 C25 45 34 53 57 47 S87 44 105 47 S127 45 140 37 S165 5 184 9 S212 45 231 44 S270 47 287 42 S307 47 320 43"/></svg>
                <div className="ship-story__chart-caption"><span>JAN 18 · 03:17</span><span>Logger reading · illustrative</span></div>
              </div>}
              <div className="ship-story__evidence-copy">{detail.detail[active]}</div>
              {active === "analyze" && <div className="ship-story__analysis-action">
                <div><strong>WHAT IT MEANS</strong><p>{analysis[selected].impact}</p></div>
                <div><strong>RECOMMENDED NEXT ACTION</strong><p>{analysis[selected].action}</p></div>
                <button type="button" aria-expanded={actionExpanded} aria-controls="shipment-action-steps" onClick={() => setActionExpanded(!actionExpanded)}>
                  {actionExpanded ? "Hide action steps" : "See how to act"} <span aria-hidden="true">{actionExpanded ? "−" : "→"}</span>
                </button>
                {actionExpanded && <div id="shipment-action-steps">
                  <ol>{analysis[selected].steps.map(step => <li key={step}>{step}</li>)}</ol>
                  <small>Illustrative recommendation · no notifications or operational actions have been sent.</small>
                </div>}
              </div>}
              <div className="ship-story__event-list">
                <button type="button" onClick={() => setSelected("handoff")} className={selected === "handoff" ? "is-active" : ""}><i className="ship-story__event-dot" /><span>Loaded on vessel</span><time>Jan 12 · 10:24</time></button>
                <button type="button" onClick={() => setSelected("dwell")} className={selected === "dwell" ? "is-active" : ""}><i className="ship-story__event-dot" /><span>Transshipment · 31h dwell</span><time>Jan 18 · 03:17</time></button>
                <button type="button" onClick={() => setSelected("temperature")} className={selected === "temperature" ? "is-active" : ""}><i className="ship-story__event-dot" /><span>Temperature excursion</span><time>Jan 18 · 05:03</time></button>
                <button type="button" onClick={() => setSelected("invoice")} className={selected === "invoice" ? "is-active" : ""}><i className="ship-story__event-dot" /><span>Freight invoice recorded</span><time>Jan 21 · 14:26</time></button>
              </div>
            </aside>
          </div>
        </div>
        <footer className="ship-story__footer"><span>One record. Connected evidence.</span><span>Local interactive demo <i /> No live shipment data</span></footer>
      </div>
    </section>
  );
}

export default Interactive;
