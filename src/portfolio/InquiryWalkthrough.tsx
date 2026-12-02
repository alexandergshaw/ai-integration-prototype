import { useId, useState } from 'react'
import { proceduralResponse } from '../../shared/evidence'
import { DiagramDemo } from '../components/DiagramDemo'
import { diagramDemoTarget } from '../components/diagram-demo-helpers'
import { AreaModel } from './AreaModel'

type Region = 'workspace' | 'api' | 'integration' | 'review'

const original = 'The student got the right product and described a procedure. I would ask how the area model represents hundredths.'
const sampleSuggestion = 'This response could reflect a decimal-placement procedure. A labeled area model and an oral explanation could help us check the student’s place-value reasoning.'

export function InquiryWalkthrough() {
  const id = useId()
  const regionId = (region: Region) => `${id}-${region}`
  const draftId = `${id}-draft`
  const [draft, setDraft] = useState(original)
  const [priorDraft, setPriorDraft] = useState<string | null>(null)
  const [status, setStatus] = useState<'draft' | 'kept' | 'confirmed'>('draft')

  function updateDraft(value: string) {
    setDraft(value)
    setStatus('draft')
  }

  return <DiagramDemo<Region> diagramTitle="System Architecture" viewTitle="App Walkthrough" headingLevel="h3"
    renderDiagram={(hotspot, pinned) => <div className="portfolio-architecture">
      <section className="portfolio-architecture-browser" aria-label="In the Browser">
        <span className="portfolio-label">In the Browser</span>
        <div>
          <button {...hotspot('workspace', `${regionId('workspace')} ${draftId}`)}><strong>Educator Workspace</strong><span>Read evidence and write a draft.</span></button>
          <button {...hotspot('review', regionId('review'))}><strong>Educator Review</strong><span>Compare, revise, and confirm.</span></button>
        </div>
      </section>
      <div className="portfolio-architecture-connection">
        <span><b aria-hidden="true">↓</b> Request Feedback</span>
        <span><b aria-hidden="true">↑</b> Return Checked Suggestion</span>
      </div>
      <button {...hotspot('api', regionId('api'))}><strong>Coaching API</strong><span>Check access, evidence, and responses.</span></button>
      <div className="portfolio-architecture-connection">
        <span><b aria-hidden="true">↓</b> Send Approved Context</span>
        <span><b aria-hidden="true">↑</b> Return Suggestion</span>
      </div>
      <button className="portfolio-architecture-external" {...hotspot('integration', regionId('integration'))}>
        <strong>AI Integration</strong><span>External service · Generates a suggestion.</span>
      </button>
      <a className="portfolio-text-action" href={`#${regionId(pinned ?? 'workspace')}`}>
        {pinned ? 'Go to Selected Section' : 'Go to the Walkthrough'}
      </a>
      <details>
        <summary>Read the Request and Response Flow</summary>
        <p>The educator requests feedback in the browser. The API checks the session and rebuilds approved evidence from source IDs, then sends the selected context to the external AI integration. The suggestion returns through the API, which validates the response and citations before the workspace displays it. The educator reviews and confirms their own draft. Built-in guidance is available in the workspace.</p>
      </details>
    </div>}
    renderView={active => <div className="portfolio-states">
      <section id={regionId('workspace')} tabIndex={-1} {...diagramDemoTarget('workspace', active)} className="portfolio-state">
        <h4>Student Evidence</h4>
        <div className="portfolio-state-evidence">
          <AreaModel />
          <div><blockquote>“{proceduralResponse.text}”</blockquote><p>Fictional Grade 5 response. A correct product leaves the reasoning about hundredths open.</p></div>
        </div>
      </section>
      <section id={regionId('api')} tabIndex={-1} {...diagramDemoTarget('api', active)} className="portfolio-state">
        <h4>What the Coaching API Checks</h4>
        <p>On a live request, the API checks access and uses approved evidence. Before showing a suggestion, it checks the response format and citations.</p>
      </section>
      <section id={regionId('integration')} tabIndex={-1} {...diagramDemoTarget('integration', active)} className="portfolio-state">
        <h4>Sample AI Suggestion</h4>
        <p>{sampleSuggestion}</p>
        <p className="portfolio-state-source">Walkthrough sample · <a href={`#${regionId('workspace')}`}>Student Response C</a></p>
      </section>
      <section id={regionId('review')} tabIndex={-1} {...diagramDemoTarget('review', active)} className="portfolio-state">
        <h4>Educator Review</h4>
        <p>Review the draft and decide what to bring to the team.</p>
        <div className="portfolio-actions">
          <button type="button" className="portfolio-button portfolio-button--secondary" onClick={() => {
            setPriorDraft(current => current ?? draft)
            updateDraft(sampleSuggestion)
          }}>Use as Draft</button>
          <button type="button" className="portfolio-button portfolio-button--secondary" onClick={() => {
            if (priorDraft !== null) setDraft(priorDraft)
            setPriorDraft(null)
            setStatus('kept')
          }}>Keep My Interpretation</button>
        </div>
        <div id={draftId} className="portfolio-draft" {...diagramDemoTarget('workspace', active)}>
          <label htmlFor={`${id}-interpretation`}>Your Interpretation Draft</label>
          <textarea id={`${id}-interpretation`} rows={3} value={draft} onChange={event => updateDraft(event.target.value)} />
        </div>
        <div className="portfolio-actions">
          <button type="button" className="portfolio-button portfolio-button--primary" disabled={!draft.trim() || status === 'confirmed'} onClick={() => setStatus('confirmed')}>Confirm Interpretation</button>
          <span className="portfolio-confirmation" role="status">{status === 'confirmed' ? 'Interpretation confirmed in this walkthrough.' : status === 'kept' ? 'Your interpretation was kept.' : ''}</span>
        </div>
        <details className="portfolio-guidance">
          <summary>Built-In Guidance</summary>
          <p>Which evidence supports your interpretation? Which evidence complicates it?</p>
        </details>
      </section>
      <section className="portfolio-state">
        <h4>PLC Rehearsal</h4>
        <ol className="portfolio-agenda">
          <li><strong>3 min</strong> Label the whole grid and its overlap.</li>
          <li><strong>7 min</strong> Rehearse asking why a cell represents one hundredth.</li>
          <li><strong>5 min</strong> Compare explanations and agree what student work to examine next.</li>
        </ol>
      </section>
    </div>} />
}
