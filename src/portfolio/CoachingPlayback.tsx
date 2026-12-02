import { proceduralResponse } from '../../shared/evidence'
import { coachingFields, coachingSteps, coachingTasks } from '../features/ai-decision/steps'
import { arrowId, coachingActivities, type CoachingActivity } from '../features/ai-decision/coaching-regions'
import { coachingStory, exchangeMoment } from './coaching-story'
import type { useCoachingPlayback } from './useCoachingPlayback'
import './coaching-playback.css'

interface Props {
  id: string
  clock: ReturnType<typeof useCoachingPlayback>
  inspected: CoachingActivity | null
  onPointer: (activity: CoachingActivity | null) => void
  onFocus: (activity: CoachingActivity | null) => void
}

export function CoachingPlayback({ id, clock, inspected, onPointer, onFocus }: Props) {
  const { player, position, reduced, send } = clock
  const index = inspected ? exchangeMoment(inspected) : position.index
  const moment = coachingStory[index]
  const full = reduced || !!inspected || position.whole || !moment.write
  const chars = full ? moment.draft.length : Math.floor(Math.max(0, position.elapsed - 400) / 30)
  const writing = chars < moment.draft.length
  const exchange = moment.exchange
  const activating = !inspected && !reduced && moment.activate && position.elapsed >= moment.duration - 850
  const done = index === coachingStory.length - 1
  const previous = () => { if (index > 0) send({ type: 'show', index: index - 1 }) }
  const next = () => { if (!done) send({ type: 'show', index: index + 1 }) }

  return <div className="coaching-player" ref={player}>
    <div className="playback-bar" role="group" aria-label="Example Playback">
      <button className="playback-toggle" type="button" onClick={() => send({ type: 'toggle' })}>
        <span aria-hidden="true">{position.playing ? 'Ⅱ' : '▶'}</span>
        {position.index === coachingStory.length - 1 ? 'Replay' : position.playing ? 'Pause' : 'Play'}
      </button>
      <span className="playback-position">Moment {index + 1} of {coachingStory.length}</span>
      <div className="playback-seek">
        <button type="button" aria-label="Previous Moment" aria-disabled={index === 0} onClick={previous}>‹</button>
        <button type="button" aria-label="Next Moment" aria-disabled={done} onClick={next}>›</button>
      </div>
    </div>
    <p className="playback-sr" role="status">{position.whole && !position.playing && !inspected ? 'Moment ' + (index + 1) + '. ' + moment.caption : ''}</p>
    <div className="playback-track" aria-hidden="true">{coachingStory.map((_, i) =>
      <span key={i} data-visited={i <= index ? '' : undefined} />)}</div>
    <div id={id + '-moment'} tabIndex={-1} className="playback-scene" data-moment={index} aria-label="Coaching Example Moment" role="group">
      <p className="playback-caption">{moment.caption}</p>
      <div className="playback-screen">
        <ol className="playback-steps" aria-label="Coaching Steps">{coachingSteps.map((label, i) =>
          <li key={label} aria-current={i === moment.step ? 'step' : undefined}>{i + 1} {label}</li>)}</ol>
        <h4>{coachingTasks[moment.step]}</h4>
        {moment.step === 0
          ? <div className="playback-evidence" data-cue={exchange === 'approved-context' ? '' : undefined}>
              <strong>{exchange === 'approved-context' ? 'Draft and Approved Evidence' : 'Evidence & Lesson Context'}</strong>
              {exchange === 'approved-context'
                ? <p>Current interpretation · Learning goal · Class summary · Student work A, B and C</p>
                : <p>Work C · “{proceduralResponse.text}”</p>}
            </div>
          : <div className="playback-evidence"><strong>{moment.step === 1 ? 'Confirmed Interpretation' : 'Confirmed PLC Question'}</strong><p>{moment.context}</p></div>}
        <div className="playback-field">
          <strong>{coachingFields[moment.step]}</strong>
          <p className="playback-value" data-writing={writing && !reduced ? '' : undefined}>
            <span aria-hidden="true">{moment.draft.slice(0, chars)}</span>
            <span className="playback-sr">{moment.draft}</span>
          </p>
        </div>
        {moment.feedback && <div className="playback-feedback" data-cue={exchange === 'return-suggestion' ? '' : undefined}>
          <strong>Sample AI Suggestion</strong><p>{moment.feedback}</p>
          <small>Based on student work A and C · An explanation to investigate</small>
        </div>}
        <span className={done ? 'playback-confirmed' : 'playback-action'} data-secondary={moment.action === 'Challenge My Interpretation' ? '' : undefined}
          data-activating={activating ? '' : undefined} data-cue={exchange === 'request-feedback' || exchange === 'review' ? '' : undefined}>
          {done && <span aria-hidden="true">✓ </span>}{moment.action}
        </span>
        {moment.feedback && <span className="playback-alternative">Reject Suggestion</span>}
      </div>
    </div>
    {exchange && <a className="playback-back" href={'#' + arrowId(id, exchange)}
      onPointerEnter={e => { if (e.pointerType !== 'touch') onPointer(exchange) }} onPointerLeave={() => onPointer(null)}
      onFocus={e => { if (e.currentTarget.matches(':focus-visible')) onFocus(exchange) }} onBlur={() => onFocus(null)}
      onClick={() => { onPointer(null); onFocus(null) }}>↑ {coachingActivities[exchange]}<span className="playback-sr"> — Back to Diagram</span></a>}
    <details className="playback-transcript" onToggle={e => { if (e.currentTarget.open) send({ type: 'pause' }) }}>
      <summary>Read the Walkthrough</summary>
      <ol>{coachingStory.map(scene => <li key={scene.caption}>
        <strong>{scene.caption}</strong>{(scene.write || scene.exchange === 'return-suggestion') && <p>{scene.feedback ?? scene.draft}</p>}
      </li>)}</ol>
    </details>
  </div>
}
