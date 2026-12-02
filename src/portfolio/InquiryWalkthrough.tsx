import { useId } from 'react'
import { DiagramDemo, DiagramDemoFrame } from '../components/DiagramDemo'
import type { CoachingRegion } from '../features/ai-decision/coaching-regions'
import { inquiryEmbedPath } from './catalog'

export function InquiryWalkthrough({ onSessionLocked }: { onSessionLocked?: () => void }) {
  const frameId = useId()

  return <div className="portfolio-live-walkthrough">
    <DiagramDemo<CoachingRegion> diagramTitle="System Architecture" viewTitle="Live App Walkthrough" headingLevel="h3" interaction="preview"
      renderDiagram={hotspot => <div className="portfolio-architecture">
        <section className="portfolio-architecture-browser" aria-label="In the Browser">
          <span className="portfolio-label">In the Browser</span>
          <div>
            <button className="portfolio-architecture-node" {...hotspot('workspace')}><strong>Educator Workspace</strong><span>Review evidence and draft an interpretation.</span></button>
            <button className="portfolio-architecture-node" {...hotspot('review')}><strong>Educator Review</strong><span>Evaluate feedback and confirm a decision.</span></button>
          </div>
        </section>
        <div className="portfolio-architecture-connection">
          <button className="portfolio-flow" {...hotspot('request-feedback')}><span className="portfolio-flow-line" aria-hidden="true" />Request Feedback</button>
          <button className="portfolio-flow portfolio-flow--return" {...hotspot('checked-suggestion')}><span className="portfolio-flow-line" aria-hidden="true" />Return Checked Suggestion</button>
        </div>
        <button className="portfolio-architecture-node portfolio-architecture-api" {...hotspot('api')}><span className="portfolio-architecture-type">Application Service</span><strong>Coaching API</strong><span>Checks access, evidence, and responses.</span></button>
        <div className="portfolio-architecture-connection">
          <button className="portfolio-flow" {...hotspot('approved-context')}><span className="portfolio-flow-line" aria-hidden="true" />Send Approved Context</button>
          <button className="portfolio-flow portfolio-flow--return" {...hotspot('return-suggestion')}><span className="portfolio-flow-line" aria-hidden="true" />Return Suggestion</button>
        </div>
        <button className="portfolio-architecture-node portfolio-architecture-external" {...hotspot('integration')}>
          <span className="portfolio-architecture-type">External Service</span><strong>AI Integration</strong><span>Generates a suggestion for educator review.</span>
        </button>
        <a className="portfolio-text-action" href={`#${frameId}`}>Go to the Live Walkthrough</a>
        <details>
          <summary>Diagram Key and Data Flow</summary>
          <p>Down arrows send a request and up arrows return a response over HTTPS. The blue block is the coaching service. The dashed boundary marks the external AI service. The API validates the suggestion and citations before the educator reviews the result.</p>
        </details>
      </div>}
      renderView={active => <div id={frameId} tabIndex={-1}>
        <DiagramDemoFrame src={inquiryEmbedPath} title="Live AI Integrated Coaching Tool"
          activeRegion={active} onSessionLocked={onSessionLocked} />
      </div>} />
  </div>
}
