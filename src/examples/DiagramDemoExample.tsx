import { DiagramDemo, DiagramDemoFrame } from '../components/DiagramDemo'
import { diagramDemoTarget, useDiagramDemoFrameHighlight } from '../components/diagram-demo-helpers'
import { inquiryExamplePath } from '../portfolio/catalog'
import './diagram-example.css'

const steps = [
  { id: 'evidence', title: 'Review the Evidence', description: 'Read the sample student thinking.' },
  { id: 'inquiry', title: 'Shape an Inquiry', description: 'Write a question for the PLC.' },
  { id: 'rehearsal', title: 'Plan a Rehearsal', description: 'Capture what teachers will practice.' },
] as const

type Region = typeof steps[number]['id']

function isRegion(value: unknown): value is Region {
  return steps.some(step => step.id === value)
}

function SampleView({ active }: { active: Region | null }) {
  return <div className="diagram-example-view">
    <section {...diagramDemoTarget<Region>('evidence', active)}>
      <h3>Fictional Student Evidence</h3>
      <p>“I shaded three columns and four rows. The overlap was twelve squares.”</p>
    </section>
    <section {...diagramDemoTarget<Region>('inquiry', active)}>
      <label htmlFor="sample-inquiry">PLC Question</label>
      <textarea id="sample-inquiry" rows={3} defaultValue="How do students explain what one square in the overlap represents?" />
    </section>
    <details {...diagramDemoTarget<Region>('rehearsal', active)}>
      <summary>Rehearsal Activity</summary>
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
    <a href={inquiryExamplePath}>Back to the Case Study</a>
    <h1>From Evidence to Rehearsal</h1>
    <DiagramDemo<Region> diagramTitle="Coaching Workflow" viewTitle="Workspace Demonstration"
      renderDiagram={hotspot => <ol className="diagram-example-steps">
        {steps.map(step => <li key={step.id}>
          <button {...hotspot(step.id)}><strong>{step.title}</strong><span>{step.description}</span></button>
        </li>)}
      </ol>}
      renderView={active => framed
        ? <DiagramDemoFrame title="Fictional Coaching Workspace" src="/diagram-demo.html?view=frame" activeRegion={active} />
        : <SampleView active={active} />} />
  </main>
}

