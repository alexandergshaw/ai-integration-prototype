import type { CoachingActivity } from '../features/ai-decision/coaching-regions'

const observation = 'Both students found 0.12. Work C describes moving the decimal, so I want to hear how the student explains the overlap.'
const suggestion = 'The student may understand hundredths on a grid. Ask what one overlapping square represents.'
const revision = 'I’ll ask the student to label one overlapping square before drawing a conclusion about their reasoning.'
const inquiry = 'How do students explain why each overlapping square represents one hundredth of the whole?'
const rehearsal = '3 min · Label the whole grid and the overlap.\n7 min · In pairs, rehearse asking what one square represents.\n5 min · Compare explanations and choose a follow-up question.'

export interface CoachingMoment {
  step: 0 | 1 | 2
  caption: string
  draft: string
  action: string
  duration: number
  write?: boolean
  activate?: boolean
  exchange?: CoachingActivity
  context?: string
  feedback?: string
}

export const coachingStory: readonly CoachingMoment[] = [
  { step: 0, caption: 'The coach compares two correct answers and writes what they want to investigate.',
    draft: observation, write: true, action: 'Continue With My Interpretation', duration: 7200 },
  { step: 0, caption: 'Before drawing a conclusion, the coach asks for a second reading.',
    draft: observation, action: 'Challenge My Interpretation', exchange: 'request-feedback', activate: true, duration: 4200 },
  { step: 0, caption: 'The tool sends the coach’s draft with the learning goal, class summary, and fictional student work.',
    draft: observation, action: 'Challenge My Interpretation', exchange: 'approved-context', duration: 5200 },
  { step: 0, caption: 'The tool returns a possible explanation for the coach to check against the student work.',
    draft: observation, feedback: suggestion, action: 'Accept Suggestion', exchange: 'return-suggestion', duration: 7000 },
  { step: 0, caption: 'The coach reviews the suggestion and accepts it as a starting point for revision.',
    draft: observation, feedback: suggestion, action: 'Accept Suggestion', exchange: 'review', activate: true, duration: 5200 },
  { step: 0, caption: 'The suggestion appears in Your Interpretation. The coach can still change it before confirming.',
    draft: suggestion, action: 'Confirm Interpretation and Continue', duration: 4000 },
  { step: 0, caption: 'The coach rewrites the accepted idea in their own words, then confirms the interpretation.',
    draft: revision, write: true, activate: true, action: 'Confirm Interpretation and Continue', duration: 7000 },
  { step: 1, caption: 'The coach turns the interpretation into a question the teaching team can investigate.',
    draft: inquiry, write: true, activate: true, context: revision, action: 'Confirm Inquiry', duration: 7200 },
  { step: 2, caption: 'With the question confirmed, the coach drafts a short rehearsal for the team.',
    draft: rehearsal, write: true, activate: true, context: inquiry, action: 'Confirm Activity', duration: 9500 },
  { step: 2, caption: 'The coach confirms the rehearsal. The team now has a question, a plan, and a follow-up to practice.',
    draft: rehearsal, context: inquiry, action: 'Educator Confirmed', duration: 0 },
]

export function exchangeMoment(exchange: CoachingActivity) {
  return coachingStory.findIndex(moment => moment.exchange === exchange)
}
