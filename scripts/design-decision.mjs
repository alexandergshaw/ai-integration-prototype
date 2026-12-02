import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const folder = 'docs/design-decisions'
const heading = ['Decision', 'Research and rationale']
const begin = '<!-- design-decision:begin -->'
const end = '<!-- design-decision:end -->'

function normalize(text) {
  return text.replace(/\r\n/g, '\n').trim()
}

export function decisionPath(branch) {
  const match = /^feature\/([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(branch)
  if (!match) throw new Error('A feature branch name is required for its design decision.')
  return `${folder}/${match[1]}.md`
}

export function createDecision(branch) {
  const path = decisionPath(branch)
  const title = branch.slice('feature/'.length).replaceAll('-', ' ')
  mkdirSync(folder, { recursive: true })
  writeFileSync(path, `# ${title}\n\n## Decision\n\n<!-- Describe the design choice and tradeoffs. -->\n\n## Research and rationale\n\n<!-- Explain how the research informed the choice. Link the source next to the claim it supports. -->\n`, { flag: 'wx' })
  return path
}

export function verifyDecisionFile(branch, prBody) {
  const path = decisionPath(branch)
  const document = normalize(readFileSync(path, 'utf8'))
  if (!/^# \S+/.test(document)) throw new Error(`${path} needs a title.`)
  if (document.includes(begin) || document.includes(end)) throw new Error(`Keep PR boundary markers outside ${path}.`)
  const sections = new Map()
  for (const section of document.split(/^## /m).slice(1)) {
    const [title, ...lines] = section.split('\n')
    if (sections.has(title)) throw new Error(`${path} repeats a section heading.`)
    sections.set(title, lines.join('\n').replace(/<!--[\s\S]*?-->/g, '').trim())
  }
  if (heading.some(title => !sections.get(title))) throw new Error(`${path} needs completed Decision and Research and rationale sections.`)
  const rationale = sections.get('Research and rationale')
  const citations = [...rationale.matchAll(/\[[^\]\n]+\]\((https:\/\/[^\s)]+)\)/g)]
  if (!citations.some(([, url]) => URL.canParse(url))) throw new Error(`${path} needs at least one HTTPS source citation in the rationale.`)

  if (prBody !== undefined) {
    const before = typeof prBody === 'string' ? normalize(prBody).split(begin) : []
    const after = before[1]?.split(end)
    if (before.length !== 2 || after?.length !== 2 || before[0].includes(end) || normalize(after[0]) !== document) {
      throw new Error(`Paste the complete ${path} into the PR body between ${begin} and ${end}.`)
    }
  }
  return path
}
