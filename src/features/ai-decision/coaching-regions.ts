export const coachingRegions = [
  'workspace', 'review', 'api', 'integration', 'request-feedback',
  'checked-suggestion', 'approved-context', 'return-suggestion',
] as const

export type CoachingRegion = typeof coachingRegions[number]

export function isCoachingRegion(value: unknown): value is CoachingRegion {
  return coachingRegions.some(region => region === value)
}
