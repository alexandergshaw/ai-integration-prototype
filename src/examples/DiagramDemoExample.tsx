import { DiagramDemo, DiagramDemoFrame } from '../components/DiagramDemo'
import { diagramDemoTarget, useDiagramDemoFrameHighlight } from '../components/diagram-demo-helpers'
import { inquiryExamplePath } from '../portfolio/catalog'
import './diagram-example.css'

const steps = [
  { id: 'evidence', title: 'Review the evidence', description: 'Read the sample student thinking.' },
  { id: 'inquiry', title: 'Shape an inquiry', description: 'Write a question for the PLC.' },
  { id: 'rehearsal', title: 'Plan a rehearsal', description: 'Capture what teachers will practice.' },
] as const

type Region = typeof steps[number]['id']

function isRegion(value: unknown): value is Region {
  return steps.some(step => step.id === value)
}

function SampleView({ active }: { active: Region | null }) {
  return <div className="diagram-example-view">
    <section {...diagramDemoTarget<Region>('evidence', active)}>
      <h3>Fictional student evidence</h3>
      <p>“I shaded three columns and four rows. The overlap was twelve squares.”</p>
    </section>
    <section {...diagramDemoTarget<Region>('inquiry', active)}>
      <label htmlFor="sample-inquiry">PLC question</label>
      <textarea id="sample-inquiry" rows={3} defaultValue="How do students explain what one square in the overlap represents?" />
    </section>
    <details {...diagramDemoTarget<Region>('rehearsal', active)}>
      <summary>Rehearsal activity</summary>
      <p>Ask a partner to label the whole grid and explain why one overlap square is a hundredth.</p>
    </details>
  </div>
}

function FramedView() {
  const active = useDiagramDemoFrameHighlight(window.location.origin, isRegion)
  return <main className="diagram-example-frame"><SampleView active={active} /></main>
}

export function DiagramDemoExample({ framed, child }: { framed: boolean; child: boolean }) {
  if (child) return <FramedView />
  return <main className="diagram-example">
    <a href={inquiryExamplePath}>Inquiry example</a>
    <h1>From evidence to rehearsal</h1>
    <DiagramDemo<Region> diagramTitle="Coaching workflow" viewTitle="Workspace demonstration"
      renderDiagram={hotspot => <ol className="diagram-example-steps">
        {steps.map(step => <li key={step.id}>
          <button {...hotspot(step.id)}><strong>{step.title}</strong><span>{step.description}</span></button>
        </li>)}
      </ol>}
      renderView={active => framed
        ? <DiagramDemoFrame title="Fictional coaching workspace" src="/diagram-demo.html?view=frame" activeRegion={active} />
        : <SampleView active={active} />} />
  </main>
}

