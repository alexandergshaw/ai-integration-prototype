import { useId } from 'react'
import { DiagramDemo, DiagramDemoFrame } from '../components/DiagramDemo'
import type { CoachingRegion } from '../features/ai-decision/coaching-regions'
import { inquiryEmbedPath } from './catalog'

const exchanges = [
  { label: 'Asks for Feedback', region: 'request-feedback', from: 'Educator', to: 'Coaching Tool' },
  { label: 'Sends the Draft and Evidence', region: 'approved-context', from: 'Coaching Tool', to: 'AI Integration' },
  { label: 'Returns a Suggestion', region: 'return-suggestion', from: 'AI Integration', to: 'Coaching Tool' },
  { label: 'Shows Feedback for Review', region: 'review', from: 'Coaching Tool', to: 'Educator' },
] satisfies { label: string; region: CoachingRegion; from: string; to: string }[]

export function InquiryWalkthrough({ onSessionLocked }: { onSessionLocked?: () => void }) {
  const frameName = 'coaching-' + useId()

  return <div className="portfolio-live-walkthrough">
    <DiagramDemo<CoachingRegion> diagramTitle="How Feedback Works"
      viewTitle="Live Coaching Workspace" headingLevel="h3" interaction="preview"
      instructions="Hover, tab to, or hold an arrow to find that step in the live workspace."
      renderDiagram={hotspot => <div className="portfolio-architecture">
        <ol className="portfolio-exchanges" aria-label="Feedback Request and Response">
          {exchanges.map(({ label, region, from, to }) => <li key={region}>
            <div className="portfolio-participant" data-actor={from}>{from}</div>
            <button className="portfolio-flow" aria-describedby={frameName + region} {...hotspot(region)}>
              <span className="portfolio-flow-line" aria-hidden="true" />
              <span>{label}</span>
            </button>
            <span hidden id={frameName + region}>{from} to {to}</span>
          </li>)}
          <li>
            <div className="portfolio-participant" data-actor="Educator">Educator</div>
            <p className="portfolio-review-note"><strong>You Decide What to Keep</strong>
              Accept or reject the suggestion. Accepting copies it into your draft, which you can edit before you confirm.</p>
          </li>
        </ol>
        <a className="portfolio-text-action" href={`${inquiryEmbedPath}#suggestion-title`} target={frameName}>Go to Feedback</a>
        <details>
          <summary>How the Tool Handles Data</summary>
          <p>When you choose <strong>Challenge My Interpretation</strong>, the coaching service checks your access and looks up the approved sources. It sends AI Integration your draft, the learning goal, the class summary, and three fictional student responses.</p>
          <p>The tool checks the response format and verifies that the cited sources belong to this request. You decide whether the suggestion fits the student work.</p>
        </details>
      </div>}
      renderView={active => <DiagramDemoFrame name={frameName} src={inquiryEmbedPath} title="Live AI Integrated Coaching Tool"
        activeRegion={active} onSessionLocked={onSessionLocked} />} />
  </div>
}
