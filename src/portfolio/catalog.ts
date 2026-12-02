type Image = { src: string; alt: string }

export interface PortfolioExample {
  slug: string
  name: string
  title: string
  summary: string
  instructionalQuestion: string
  audience: readonly string[]
  contribution: string
  status: string
  publication: 'approved'
  cover: { kind: 'area-model' } | ({ kind: 'image' } & Image)
  artifact: { kind: 'inquiry-walkthrough' } | ({ kind: 'image'; caption: string } & Image)
  discussionPrompts?: readonly { role: string; question: string }[]
  sources: readonly { title: string; href: string }[]
  limits: string
  liveDemo?: string
}

export const coachingToolName = 'AI Integrated Coaching Tool'
export const inquiryExamplePath = examplePath('inquiry')
export const inquiryDemoPath = `${inquiryExamplePath}demo/`
export const inquiryEmbedPath = `${inquiryExamplePath}embedded.html`

// This registry ships to browsers. Keep unapproved artifacts outside it.
export const publishedExamples: readonly PortfolioExample[] = [
  {
    slug: 'inquiry',
    name: coachingToolName,
    title: 'From Student Evidence to a PLC Rehearsal',
    summary: 'A fictional Grade 5 example of turning student work into a question for a professional learning community and an activity teachers can rehearse.',
    instructionalQuestion: 'What would help us tell whether students understand why multiplying tenths produces hundredths?',
    audience: ['Teachers', 'Instructional Coaches', 'School Leaders'],
    contribution: 'Alex Shaw · Prototype Design and Development',
    status: 'Independent Prototype',
    publication: 'approved',
    cover: { kind: 'area-model' },
    artifact: { kind: 'inquiry-walkthrough' },
    discussionPrompts: [
      { role: 'Teachers', question: 'What would you ask the student next to test your interpretation?' },
      { role: 'Instructional Coaches', question: 'Which step would help you facilitate a discussion about student reasoning?' },
      { role: 'School Leaders', question: 'What would a team need in place to use this during planning?' },
    ],
    sources: [
      { title: 'Leading Educators · Value Add of Technology on Teaching', href: 'https://leadingeducators.org/vatt/' },
      { title: 'Fictional Evidence and Scenarios', href: 'https://github.com/alexandergshaw/ai-integration-prototype/blob/main/shared/evidence.ts' },
    ],
    limits: 'The student responses are fictional. The walkthrough illustrates educator choices and session behavior. It provides no evidence of classroom outcomes or instructional effectiveness. This is an independent prototype without Leading Educators endorsement.',
    liveDemo: inquiryDemoPath,
  },
]

export function examplePath(slug: string) {
  return `/work/${slug}/`
}

export function resolvePortfolioPage(pathname: string, examples: readonly PortfolioExample[] = publishedExamples) {
  const path = pathname.replace(/\/index\.html$/, '/').replace(/\/?$/, '/')
  if (path === '/') return { page: 'home' } as const
  if (path === '/work/') return { page: 'index' } as const
  const example = examples.find(item => examplePath(item.slug) === path)
  return example ? { page: 'example', example } as const : { page: 'missing' } as const
}
