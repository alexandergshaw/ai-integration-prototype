import { useCallback, useId, useState } from 'react'
import { DiagramDemo, DiagramDemoFrame } from '../components/DiagramDemo'
import type { PreviewInput } from '../components/diagram-demo-helpers'
import { activityId, arrowId, coachingActivities, isCoachingActivity, type CoachingActivity } from '../features/ai-decision/coaching-regions'
import { inquiryEmbedPath } from './catalog'

const exchanges = [
  { region: 'request-feedback', from: 'Educator', to: 'Coaching Tool' },
  { region: 'approved-context', from: 'Coaching Tool', to: 'AI Integration' },
  { region: 'return-suggestion', from: 'AI Integration', to: 'Coaching Tool' },
  { region: 'review', from: 'Coaching Tool', to: 'Educator' },
] satisfies { region: CoachingActivity; from: string; to: string }[]

export function InquiryWalkthrough({ onSessionLocked }: { onSessionLocked?: () => void }) {
  const frameName = 'coaching-' + useId()
  const [related, setRelated] = useState<Record<PreviewInput, CoachingActivity | null>>({ pointer: null, focus: null })
  const previewArrow = useCallback((region: string, input: PreviewInput, active: boolean) => {
    if (!isCoachingActivity(region)) return
    setRelated(current => {
      if (active) return current[input] === region ? current : { ...current, [input]: region }
      return current[input] === region ? { ...current, [input]: null } : current
    })
  }, [])

  return <div className="portfolio-live-walkthrough">
    <DiagramDemo<CoachingActivity> diagramTitle="How Feedback Works"
      viewTitle="Live Coaching Workspace" headingLevel="h3" interaction="preview" relatedRegion={related.pointer ?? related.focus}
      instructions="Hover or focus a link to see its match. Follow it to move between the diagram and workspace."
      renderDiagram={(_hotspot, _pinned, linkHotspot) => <div className="portfolio-architecture">
        <ol className="portfolio-exchanges" aria-label="Feedback Request and Response">
          {exchanges.map(({ region, from, to }) => <li key={region}>
            <div className="portfolio-participant" data-actor={from}>{from}</div>
            <a className="portfolio-flow" id={arrowId(frameName, region)} href={`${inquiryEmbedPath}#${activityId(region)}`}
              target={frameName} aria-describedby={frameName + region} {...linkHotspot(region)}>
              <span className="portfolio-flow-line" aria-hidden="true" />
              <span>{coachingActivities[region]}</span>
            </a>
            <span hidden id={frameName + region}>{from} to {to}. Go to this activity in the live workspace.</span>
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
      renderView={(active, reveal) => <DiagramDemoFrame name={frameName} src={inquiryEmbedPath} title="Live AI Integrated Coaching Tool"
        activeRegion={active} reveal={reveal} onSessionLocked={onSessionLocked} onActivityPreview={previewArrow} />} />
  </div>
}
