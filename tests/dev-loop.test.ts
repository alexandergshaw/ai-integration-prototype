// @vitest-environment node

import { execFile, execFileSync, spawn } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { expect, test } from 'vitest'

const script = fileURLToPath(new URL('../scripts/feature-lease.mjs', import.meta.url))
const leaseRef = 'refs/heads/workflow/feature-lease'
const exec = promisify(execFile)

function git(cwd: string, args: string[], input?: string) {
  return execFileSync('git', args, { cwd, input, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }).trim()
}

function feature(cwd: string, args: string[], env: NodeJS.ProcessEnv) {
  return new Promise<{ code: number | null; output: string }>((resolve, reject) => {
    const child = spawn(process.execPath, [script, ...args], { cwd, env })
    let output = ''
    child.stdout.on('data', data => { output += data.toString() })
    child.stderr.on('data', data => { output += data.toString() })
    child.on('error', reject)
    child.on('close', code => resolve({ code, output }))
  })
}

async function gitHttpServer(root: string) {
  const server = createServer((request, response) => {
    const url = new URL(request.url ?? '/', 'http://127.0.0.1')
    const backend = spawn('git', ['http-backend'], { env: {
      ...process.env,
      GIT_PROJECT_ROOT: root,
      GIT_HTTP_EXPORT_ALL: '1',
      PATH_INFO: url.pathname,
      QUERY_STRING: url.search.slice(1),
      REQUEST_METHOD: request.method,
      CONTENT_TYPE: request.headers['content-type'],
      CONTENT_LENGTH: request.headers['content-length'],
      HTTP_GIT_PROTOCOL: typeof request.headers['git-protocol'] === 'string' ? request.headers['git-protocol'] : undefined,
      REMOTE_USER: 'inquiry-test',
    } })
    const chunks: Buffer[] = []
    const errors: Buffer[] = []
    backend.stdout.on('data', chunk => chunks.push(chunk))
    backend.stderr.on('data', chunk => errors.push(chunk))
    backend.on('error', error => response.writeHead(500).end(error.message))
    backend.on('close', code => {
      if (response.writableEnded) return
      const result = Buffer.concat(chunks)
      const top = result.indexOf('\r\n\r\n')
      if (code !== 0 || top === -1) {
        response.writeHead(500).end(Buffer.concat(errors))
        return
      }
      for (const header of result.subarray(0, top).toString().split('\r\n')) {
        const colon = header.indexOf(':')
        const name = header.slice(0, colon)
        const value = header.slice(colon + 1).trim()
        if (name === 'Status') response.statusCode = Number(value.slice(0, 3))
        else response.setHeader(name, value)
      }
      response.end(result.subarray(top + 4))
    })
    request.pipe(backend.stdin)
  })
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolve)
  })
  const address = server.address()
  if (!address || typeof address === 'string') throw new Error('Expected a Git test server port.')
  return { server, url: `http://127.0.0.1:${address.port}/origin.git` }
}

test('only one competing clone can acquire the lease, and its design Markdown must match the PR body', async () => {
  const root = mkdtempSync(join(tmpdir(), 'inquiry-feature-lease-'))
  const { server, url } = await gitHttpServer(root)
  try {
    const origin = join(root, 'origin.git')
    const a = join(root, 'a')
    const b = join(root, 'b')
    const fixtureNpm = join(root, 'npm.mjs')
    const eventPath = join(root, 'event.json')
    const inherited = Object.fromEntries(Object.entries(process.env).filter(([key]) => !['npm_execpath', 'github_event_path'].includes(key.toLowerCase())))
    const env = { ...inherited, npm_execpath: fixtureNpm, GITHUB_EVENT_PATH: '' }
    writeFileSync(fixtureNpm, 'console.log(process.argv.slice(2).join(" "))\n')
    git(root, ['init', '--bare', '--initial-branch=main', origin])
    await exec('git', ['clone', url, a])
    git(a, ['config', 'user.name', 'Inquiry test'])
    git(a, ['config', 'user.email', 'test@example.invalid'])
    git(a, ['commit', '--allow-empty', '-m', 'Initial main'])
    await exec('git', ['push', 'origin', 'main'], { cwd: a })
    const state = git(a, ['hash-object', '-w', '--stdin'], '{"active":null,"claimId":null}\n')
    const config = git(a, ['hash-object', '-w', '--stdin'], '{"git":{"deploymentEnabled":false}}\n')
    const tree = git(a, ['mktree'], `100644 blob ${state}\tlease.json\n100644 blob ${config}\tvercel.json\n`)
    const commit = git(a, ['commit-tree', tree, '-p', 'HEAD', '-m', 'Initial lease'])
    await exec('git', ['push', 'origin', `${commit}:${leaseRef}`], { cwd: a })
    await exec('git', ['clone', url, b])
    git(b, ['config', 'user.name', 'Inquiry test'])
    git(b, ['config', 'user.email', 'test@example.invalid'])

    const starts = await Promise.all([
      feature(a, ['start', 'feature/first'], env),
      feature(b, ['start', 'feature/second'], env),
    ])
    expect(starts.map(result => result.code).sort(), starts.map(result => result.output).join('\n')).toEqual([0, 1])
    const winner = starts[0].code === 0 ? { cwd: a, name: 'first', loser: b } : { cwd: b, name: 'second', loser: a }
    const branch = `feature/${winner.name}`
    expect(git(winner.loser, ['branch', '--show-current'])).toBe('main')
    expect(starts.find(result => result.code === 0)?.output.replace(/\r\n/g, '\n')).toContain('run typecheck\nrun lint\ntest\nrun build')
    const path = join(winner.cwd, 'docs', 'design-decisions', `${winner.name}.md`)
    expect(readFileSync(path, 'utf8')).toContain('## Research and rationale')
    expect((await feature(winner.cwd, ['design'], env)).code).toBe(1)

    const document = '# First choice\n\n## Decision\n\nChoose a layout that wraps.\n\n## Research and rationale\n\nUse the [reflow reference](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html).'
    writeFileSync(path, `${document}\n`)
    expect((await feature(winner.cwd, ['design'], env)).code).toBe(0)
    const body = `Summary\n\n<!-- design-decision:begin -->\n\n${document}\n\n<!-- design-decision:end -->`
    const prEnv = { ...env, GITHUB_EVENT_PATH: eventPath }
    const repo = { full_name: 'local/inquiry' }
    const pr = { base: { ref: 'main' }, head: { repo, ref: branch, sha: git(winner.cwd, ['rev-parse', 'HEAD']) }, body }
    writeFileSync(eventPath, JSON.stringify({ repository: repo, pull_request: pr }))
    expect((await feature(winner.cwd, ['check-pr'], prEnv)).code).toBe(0)
    writeFileSync(eventPath, JSON.stringify({ repository: repo, pull_request: { ...pr, body: body.replace('wraps', 'scrolls') } }))
    expect((await feature(winner.cwd, ['check-pr'], prEnv)).output).toContain('Paste the complete')
    expect((await feature(winner.loser, ['cancel', 'stale-claim', 'Test cleanup'], env)).code).toBe(1)
    expect((await feature(winner.loser, ['status'], env)).output).toContain(branch)
  } finally {
    server.closeAllConnections()
    await new Promise<void>(resolve => server.close(() => resolve()))
    rmSync(root, { recursive: true, force: true })
  }
}, 90_000)
