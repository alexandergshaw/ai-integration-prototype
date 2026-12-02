import { execFileSync, spawnSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { createDecision, decisionPath, verifyDecisionFile } from './design-decision.mjs'

const leaseRef = 'refs/heads/workflow/feature-lease'
const branchPattern = /^feature\/[a-z0-9]+(?:-[a-z0-9]+)*$/
const shaPattern = /^[a-f0-9]{40}$/
const logPath = 'docs/PULL_REQUESTS.md'

function git(args, input) {
  return execFileSync('git', args, { encoding: 'utf8', input, stdio: ['pipe', 'pipe', 'pipe'] }).trim()
}

function remoteTip(ref) {
  const result = git(['ls-remote', '--refs', 'origin', ref])
  if (!result) return null
  const [sha, matchedRef] = result.split('\t')
  if (!shaPattern.test(sha) || matchedRef !== ref) throw new Error(`Unexpected origin response for ${ref}.`)
  return sha
}

function readLease() {
  const sha = remoteTip(leaseRef)
  if (!sha) throw new Error('The feature lease ref is missing on origin.')
  git(['fetch', '--quiet', '--no-tags', 'origin', sha])
  const state = JSON.parse(git(['show', `${sha}:lease.json`]))
  const idle = state?.active === null && state.claimId === null
  const held = typeof state?.active === 'string' && branchPattern.test(state.active)
    && typeof state.claimId === 'string' && /^[\w-]+$/.test(state.claimId)
  if (!idle && !held) throw new Error('The feature lease record is invalid.')
  return { sha, active: state.active, claimId: state.claimId }
}

function writeLease(previous, active, claimId, message) {
  const state = `${JSON.stringify({ active, claimId }, null, 2)}\n`
  const leaseBlob = git(['hash-object', '-w', '--stdin'], state)
  const configBlob = git(['rev-parse', `${previous.sha}:vercel.json`])
  const tree = git(['mktree'], `100644 blob ${leaseBlob}\tlease.json\n100644 blob ${configBlob}\tvercel.json\n`)
  const commit = git(['commit-tree', tree, '-p', previous.sha, '-m', message])
  try {
    git(['push', '--porcelain', 'origin', `${commit}:${leaseRef}`])
  } catch (error) {
    throw new Error('The lease update did not return success. Run status to inspect the current claim before proceeding.', { cause: error })
  }
}

function currentBranch() {
  return git(['branch', '--show-current'])
}

function requireCleanTree() {
  if (git(['status', '--porcelain'])) throw new Error('The working tree must be clean.')
}

function assertOwner(lease, branch) {
  if (lease.active !== branch || !branchPattern.test(branch)) {
    throw new Error(`${branch || 'This worktree'} does not own the feature lease. Current owner: ${lease.active ?? 'none'}.`)
  }
}

function runBaseline(npm) {
  for (const args of [['run', 'typecheck'], ['run', 'lint'], ['test'], ['run', 'build']]) {
    const result = spawnSync(process.execPath, [npm, ...args], { stdio: 'inherit' })
    if (result.status !== 0) throw new Error(`Baseline failed at npm ${args.join(' ')}. The feature lease is still held.`)
  }
}

function start(lease, branch) {
  if (lease.active) throw new Error(`Cannot start ${branch ?? 'a feature'}. ${lease.active} already owns the feature lease.`)
  if (!branchPattern.test(branch ?? '')) throw new Error('Use the branch format feature/lowercase-name.')
  const npm = process.env.npm_execpath
  if (!npm || !existsSync(npm)) throw new Error('Run start with npm so it can execute the baseline.')
  requireCleanTree()
  if (currentBranch() !== 'main') throw new Error('Start from a clean main branch.')
  const head = git(['rev-parse', 'HEAD'])
  if (head !== remoteTip('refs/heads/main')) throw new Error('Update main from origin before starting a feature.')
  if (git(['branch', '--list', branch]) || remoteTip(`refs/heads/${branch}`) || existsSync(decisionPath(branch))) {
    throw new Error('Choose an unused feature branch name.')
  }
  const claimId = randomUUID()
  writeLease(lease, branch, claimId, `Claim feature lease for ${branch}`)
  console.log(`Feature lease acquired for ${branch} (${claimId}). Baseline: ${head}`)
  git(['switch', '-c', branch])
  runBaseline(npm)
  console.log(`Design decision scaffold: ${createDecision(branch)}`)
}

async function readGitHub(path) {
  const response = await fetch(new URL(path, 'https://api.github.com'), { signal: AbortSignal.timeout(10000) })
  if (!response.ok) throw new Error(`GitHub verification returned HTTP ${response.status}. The feature lease is still held.`)
  return response.json()
}

function releaseMessage(branch, sha, url) {
  return `Release feature lease for ${branch} at ${sha} after ${url}`
}

function checkPullRequest(lease) {
  const eventPath = process.env.GITHUB_EVENT_PATH
  if (!eventPath) throw new Error('The pull request event is required.')
  const { pull_request: pr, repository } = JSON.parse(readFileSync(eventPath, 'utf8'))
  if (!pr || pr.base?.ref !== 'main' || !repository?.full_name || pr.head?.repo?.full_name !== repository.full_name
    || !branchPattern.test(pr.head.ref) || !shaPattern.test(pr.head.sha)) throw new Error('Use a same-repository feature branch targeting main.')
  const { ref, sha } = pr.head
  if (lease.active !== ref) {
    const history = git(['log', '--format=%s', lease.sha])
    const wasReleased = history.split('\n').includes(releaseMessage(ref, sha, pr.html_url))
    if (!wasReleased || remoteTip(`refs/heads/${ref}`) !== sha) assertOwner(lease, ref)
  }
  console.log(`Pull request design decision verified: ${verifyDecisionFile(ref, pr.body ?? null)}`)
}

async function release(lease, branch, prUrl) {
  assertOwner(lease, branch)
  requireCleanTree()
  const remote = git(['remote', 'get-url', 'origin'])
  const repo = remote.match(/^(?:https:\/\/github\.com\/|git@github\.com:)([^/]+\/[^/]+?)(?:\.git)?$/i)?.[1]
  if (!URL.canParse(prUrl)) throw new Error('Supply the verified GitHub pull request URL.')
  const parsed = new URL(prUrl)
  if (!repo || parsed.origin !== 'https://github.com' || parsed.search || parsed.hash
    || !/^\d+$/.test(parsed.pathname.split('/').at(-1)) || parsed.pathname.split('/').slice(0, -1).join('/') !== `/${repo}/pull`) {
    throw new Error('Supply a GitHub pull request URL for origin.')
  }
  const published = remoteTip(`refs/heads/${branch}`)
  if (!published || published !== git(['rev-parse', 'HEAD'])) throw new Error('Push the verified PR log commit before releasing the lease.')
  if (!git(['show', `HEAD:${logPath}`]).includes(`](${prUrl})`)) throw new Error(`Record the verified PR in ${logPath} before release.`)

  const api = `/repos/${repo}`
  const number = parsed.pathname.split('/').at(-1)
  const [pr, actions, statuses] = await Promise.all([
    readGitHub(`${api}/pulls/${number}`),
    readGitHub(`${api}/actions/workflows/ci.yml/runs?event=pull_request&head_sha=${published}`),
    readGitHub(`${api}/commits/${published}/status`),
  ])
  if (pr.draft || (pr.state !== 'open' && !pr.merged) || pr.base.ref !== 'main'
    || pr.head.repo?.full_name !== repo || pr.head.ref !== branch || pr.head.sha !== published) {
    throw new Error('The PR does not match the published feature head into main.')
  }
  if (actions.workflow_runs[0]?.conclusion !== 'success' || !statuses.statuses.some(status => status.context === 'Vercel' && status.state === 'success')) {
    throw new Error('The final PR head needs successful Inquiry checks and a ready Vercel preview before release.')
  }
  verifyDecisionFile(branch, pr.body ?? null)
  if (remoteTip(`refs/heads/${branch}`) !== published) throw new Error('The PR head moved. Verify the replacement head before release.')
  writeLease(lease, null, null, releaseMessage(branch, published, prUrl))
  console.log(`Feature lease released for ${branch}.`)
}

try {
  const [command, first, ...rest] = process.argv.slice(2)
  if (!['status', 'start', 'assert', 'design', 'check-pr', 'release', 'cancel'].includes(command)) {
    throw new Error('Usage: feature status | start feature/name | assert [branch] | design [branch] | release <claim-id> <PR URL> | cancel <claim-id> <reason>')
  }
  const lease = readLease()
  if (command === 'status') console.log(lease.active ? `${lease.active} (${lease.claimId})` : 'No feature in flight.')
  if (command === 'start') start(lease, first)
  if (command === 'assert' || command === 'design') {
    const branch = first ?? currentBranch()
    assertOwner(lease, branch)
    if (command === 'assert') console.log(`Feature lease verified for ${branch} (${lease.claimId}).`)
    if (command === 'design') console.log(`Design decision verified: ${verifyDecisionFile(branch)}`)
  }
  if (command === 'check-pr') checkPullRequest(lease)
  if (command === 'release' || command === 'cancel') {
    if (!lease.active || !first || first !== lease.claimId) throw new Error('Supply the current feature claim ID shown by status.')
    if (command === 'release') await release(lease, currentBranch(), rest[0])
    if (command === 'cancel') {
      const reason = rest.join(' ').trim()
      if (!reason) throw new Error('Supply the owner-authorized cancellation reason.')
      writeLease(lease, null, null, `Cancel feature lease for ${lease.active}: ${reason}`)
      console.log(`Feature lease canceled for ${lease.active}.`)
    }
  }
} catch (error) {
  console.error(error.message)
  if (error.cause?.stderr) console.error(error.cause.stderr.trim())
  process.exitCode = 1
}
