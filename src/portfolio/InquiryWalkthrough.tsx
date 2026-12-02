import { useId } from 'react'
import { DiagramDemo, DiagramDemoFrame } from '../components/DiagramDemo'
import type { CoachingRegion } from '../features/ai-decision/coaching-regions'
import { inquiryEmbedPath } from './catalog'

const exchanges = [
  { label: 'You Ask for Another Perspective', region: 'request-feedback', from: 'Educator', to: 'Coaching Tool' },
  { label: 'The Tool Sends Your Draft and the Evidence', region: 'approved-context', from: 'Coaching Tool', to: 'AI Integration' },
  { label: 'AI Returns a Suggestion', region: 'return-suggestion', from: 'AI Integration', to: 'Coaching Tool' },
  { label: 'You Decide What to Keep', region: 'review', from: 'Coaching Tool', to: 'Educator' },
] satisfies { label: string; region: CoachingRegion; from: string; to: string }[]

export function InquiryWalkthrough({ onSessionLocked }: { onSessionLocked?: () => void }) {
  const frameName = 'coaching-' + useId()

  return <div className="portfolio-live-walkthrough">
    <DiagramDemo<CoachingRegion> diagramTitle="How the Coaching Tool Helps You Review Student Work"
      viewTitle="Live Coaching Workspace" headingLevel="h3" interaction="preview"
      instructions="Follow the arrows in order. Hover, tab to, or touch and hold an arrow to see its part of the workspace."
      renderDiagram={hotspot => <div className="portfolio-architecture">
        <div className="portfolio-participants">
          <span>Educator</span><span>Coaching Tool</span><span>AI Integration</span>
        </div>
        <ol className="portfolio-exchanges">
          {exchanges.map(({ label, region, from, to }, i) => <li key={region}>
            <button className="portfolio-flow" data-from={from} data-to={to} aria-describedby={frameName + region} {...hotspot(region)}>
              <span className="portfolio-flow-label"><span className="portfolio-flow-order" aria-hidden="true">{i + 1}</span>{label}</span>
              <span className="portfolio-flow-line" aria-hidden="true" />
            </button>
            <span hidden id={frameName + region}>{from} to {to}</span>
          </li>)}
        </ol>
        <p className="portfolio-review-note">Accepting a suggestion copies it into your draft. You can edit it before you confirm.</p>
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
