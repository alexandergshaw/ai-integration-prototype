import { useId } from 'react'
import { DiagramDemo, DiagramDemoFrame } from '../components/DiagramDemo'
import type { CoachingRegion } from '../features/ai-decision/coaching-regions'
import { inquiryEmbedPath } from './catalog'

export function InquiryWalkthrough({ onSessionLocked }: { onSessionLocked?: () => void }) {
  const frameId = useId()

  return <div className="portfolio-live-walkthrough">
    <DiagramDemo<CoachingRegion> diagramTitle="System Architecture" viewTitle="Live App Walkthrough" headingLevel="h3"
      renderDiagram={hotspot => <div className="portfolio-architecture">
        <section className="portfolio-architecture-browser" aria-label="In the Browser">
          <span className="portfolio-label">In the Browser</span>
          <div>
            <button {...hotspot('workspace')}><strong>Educator Workspace</strong><span>Read evidence and write a draft.</span></button>
            <button {...hotspot('review')}><strong>Educator Review</strong><span>Compare, revise, and confirm.</span></button>
          </div>
        </section>
        <div className="portfolio-architecture-connection">
          <button {...hotspot('request-feedback')}><b aria-hidden="true">↓</b> Request Feedback</button>
          <button {...hotspot('checked-suggestion')}><b aria-hidden="true">↑</b> Return Checked Suggestion</button>
        </div>
        <button {...hotspot('api')}><strong>Coaching API</strong><span>Check access, evidence, and responses.</span></button>
        <div className="portfolio-architecture-connection">
          <button {...hotspot('approved-context')}><b aria-hidden="true">↓</b> Send Approved Context</button>
          <button {...hotspot('return-suggestion')}><b aria-hidden="true">↑</b> Return Suggestion</button>
        </div>
        <button className="portfolio-architecture-external" {...hotspot('integration')}>
          <strong>AI Integration</strong><span>External service · Generates a suggestion.</span>
        </button>
        <a className="portfolio-text-action" href={`#${frameId}`}>Go to the Live Walkthrough</a>
        <details>
          <summary>Read the Request and Response Flow</summary>
          <p>The educator requests feedback in the browser. The API checks the session and rebuilds approved evidence from source IDs, then sends the selected context to the external AI integration. The suggestion returns through the API, which validates the response and citations before the workspace displays it. The educator reviews and confirms their own draft. Built-in guidance is available in the workspace.</p>
        </details>
      </div>}
      renderView={active => <div id={frameId} tabIndex={-1}>
        <DiagramDemoFrame src={inquiryEmbedPath} title="Live AI Integrated Coaching Tool"
          activeRegion={active} onSessionLocked={onSessionLocked} />
      </div>} />
  </div>
}
