export const coachingRegions = [
  'workspace', 'review', 'api', 'integration', 'request-feedback',
  'checked-suggestion', 'approved-context', 'return-suggestion',
] as const

export type CoachingRegion = typeof coachingRegions[number]

export const coachingActivities = {
  'request-feedback': 'Asks for Feedback',
  'approved-context': 'Sends the Draft and Evidence',
  'return-suggestion': 'Returns a Suggestion',
  review: 'Shows Feedback for Review',
} as const satisfies Partial<Record<CoachingRegion, string>>

export type CoachingActivity = keyof typeof coachingActivities
export function isCoachingActivity(region: string): region is CoachingActivity { return Object.hasOwn(coachingActivities, region) }
export const activityId = (activity: CoachingActivity) => 'coaching-activity-' + activity
export const arrowId = (frameName: string, activity: CoachingActivity) => frameName + '-arrow-' + activity

export function isCoachingRegion(value: unknown): value is CoachingRegion {
  return coachingRegions.some(region => region === value)
}
