import { useState } from 'react'
import { proceduralResponse } from '../../shared/evidence'
import { DiagramDemo } from '../components/DiagramDemo'
import { diagramDemoTarget } from '../components/diagram-demo-helpers'
import { AreaModel } from './AreaModel'

const stages = [
  { id: 'evidence', title: 'Student Evidence', description: 'Look at what the response shows.' },
  { id: 'judgment', title: 'Educator Judgment', description: 'Compare interpretations and choose a draft.' },
  { id: 'rehearsal', title: 'PLC Rehearsal', description: 'Practice how to elicit an explanation.' },
] as const

type Region = typeof stages[number]['id']

const original = 'The student got the right product and described a procedure. I would ask how the area model represents hundredths.'
const builtIn = 'This response could reflect a decimal-placement procedure. A labeled area model and an oral explanation could help us check the student’s place-value reasoning.'

export function InquiryWalkthrough() {
  const [draft, setDraft] = useState(original)
  const [priorDraft, setPriorDraft] = useState<string | null>(null)
  const [status, setStatus] = useState<'draft' | 'kept' | 'confirmed'>('draft')

  function updateDraft(value: string) {
    setDraft(value)
    setStatus('draft')
  }

  return <DiagramDemo<Region> diagramTitle="Coaching Workflow" viewTitle="Walkthrough"
    renderDiagram={hotspot => <ol className="portfolio-steps">
      {stages.map(({ id, title, description }) => <li key={id}>
        <button {...hotspot(id)}><strong>{title}</strong><span>{description}</span></button>
      </li>)}
    </ol>}
    renderView={active => <div className="portfolio-states">
      <section {...diagramDemoTarget('evidence', active)} className="portfolio-state">
        <h3>Student Evidence</h3>
        <div className="portfolio-state-evidence">
          <AreaModel />
          <div><blockquote>“{proceduralResponse.text}”</blockquote><p>Fictional Grade 5 response. A correct product leaves the reasoning about hundredths open.</p></div>
        </div>
      </section>
      <section {...diagramDemoTarget('judgment', active)} className="portfolio-state">
        <h3>Educator Judgment</h3>
        <p><strong>Built-In Example.</strong> {builtIn}</p>
        <p>Guided planning prompt: Which evidence supports your interpretation? Which evidence complicates it?</p>
        <div className="portfolio-actions">
          <button type="button" className="portfolio-button portfolio-button--secondary" onClick={() => {
            setPriorDraft(current => current ?? draft)
            updateDraft(builtIn)
          }}>Use as Draft</button>
          <button type="button" className="portfolio-button portfolio-button--secondary" onClick={() => {
            if (priorDraft !== null) setDraft(priorDraft)
            setPriorDraft(null)
            setStatus('kept')
          }}>Keep My Interpretation</button>
        </div>
        <label htmlFor="portfolio-interpretation">Your Interpretation Draft</label>
        <textarea id="portfolio-interpretation" rows={3} value={draft} onChange={event => updateDraft(event.target.value)} />
        <div className="portfolio-actions">
          <button type="button" className="portfolio-button portfolio-button--primary" disabled={!draft.trim() || status === 'confirmed'} onClick={() => setStatus('confirmed')}>Confirm Interpretation</button>
          <span className="portfolio-confirmation" role="status">{status === 'confirmed' ? 'Interpretation confirmed in this walkthrough.' : status === 'kept' ? 'Your interpretation was kept.' : ''}</span>
        </div>
      </section>
      <section {...diagramDemoTarget('rehearsal', active)} className="portfolio-state">
        <h3>PLC Rehearsal</h3>
        <ol className="portfolio-agenda">
          <li><strong>3 min</strong> Label the whole grid and its overlap.</li>
          <li><strong>7 min</strong> Rehearse asking why a cell represents one hundredth.</li>
          <li><strong>5 min</strong> Compare explanations and agree what student work to examine next.</li>
        </ol>
      </section>
    </div>} />
}
