import { useId, useState } from 'react'
import { DiagramDemo } from '../components/DiagramDemo'
import { arrowId, coachingActivities, type CoachingActivity } from '../features/ai-decision/coaching-regions'
import { CoachingPlayback } from './CoachingPlayback'
import { coachingStory, exchangeMoment } from './coaching-story'
import { useCoachingPlayback } from './useCoachingPlayback'

const exchanges = [
  { region: 'request-feedback', from: 'Educator', to: 'Coaching Tool' },
  { region: 'approved-context', from: 'Coaching Tool', to: 'AI Integration' },
  { region: 'return-suggestion', from: 'AI Integration', to: 'Coaching Tool' },
  { region: 'review', from: 'Coaching Tool', to: 'Educator' },
] satisfies { region: CoachingActivity; from: string; to: string }[]

export function InquiryWalkthrough() {
  const id = 'coaching-' + useId()
  const [pointer, setPointer] = useState<CoachingActivity | null>(null)
  const [focus, setFocus] = useState<CoachingActivity | null>(null)
  const [inspected, setInspected] = useState<CoachingActivity | null>(null)
  const clock = useCoachingPlayback(inspected !== null)
  return <div className="portfolio-live-walkthrough" onKeyDownCapture={event => {
    if (event.key === 'Escape') { setPointer(null); setFocus(null) }
  }} onFocusCapture={event => {
    if (event.target.matches(':focus-visible') && !event.currentTarget.contains(event.relatedTarget as Node | null))
      clock.send({ type: 'pause' })
  }}>
    <DiagramDemo<CoachingActivity> diagramTitle="How Feedback Works"
      viewTitle="Coaching Walkthrough" headingLevel="h3" interaction="preview" relatedRegion={pointer ?? focus}
      playbackRegion={clock.running ? coachingStory[clock.position.index].exchange : null} onPreviewChange={setInspected}
      instructions="This watch-only example follows a coach using fictional student work. Hover or focus an arrow to see the matching action, or follow it to pause there."
      renderDiagram={(_hotspot, _pinned, linkHotspot) => <div className="portfolio-architecture">
        <ol className="portfolio-exchanges" aria-label="Feedback Request and Response">
          {exchanges.map(({ region, from, to }) => {
            const link = linkHotspot(region)
            return <li key={region}>
              <div className="portfolio-participant" data-actor={from}>{from}</div>
              <a className="portfolio-flow" id={arrowId(id, region)} href={'#' + id + '-moment'}
                aria-describedby={id + region} {...link} onClick={event => {
                  link.onClick?.(event)
                  if (!event.defaultPrevented) clock.send({ type: 'show', index: exchangeMoment(region) })
                }}>
                <span className="portfolio-flow-line" aria-hidden="true" />
                <span>{coachingActivities[region]}</span>
              </a>
              <span hidden id={id + region}>{from} to {to}. Go to this moment in the example.</span>
            </li>
          })}
          <li>
            <div className="portfolio-participant" data-actor="Educator">Educator</div>
            <p className="portfolio-review-note"><strong>You Decide What to Keep</strong>
              Accept or reject the suggestion. Accepting copies it into your draft, which you can edit before you confirm.</p>
          </li>
        </ol>
        <details>
          <summary>How the Tool Handles Data</summary>
          <p>When you choose <strong>Challenge My Interpretation</strong>, the coaching service checks your access and looks up the approved sources. It sends AI Integration your draft, the learning goal, the class summary, and three fictional student responses.</p>
          <p>The tool checks the response format and verifies that the cited sources belong to this request. You decide whether the suggestion fits the student work.</p>
        </details>
      </div>}
      renderView={active => <CoachingPlayback id={id} clock={clock} inspected={active} onPointer={setPointer} onFocus={setFocus} />} />
  </div>
}
