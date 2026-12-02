// @vitest-environment node
import type { ServerResponse } from 'node:http'
import { OAuth2Client, type TokenPayload } from 'google-auth-library'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import googleSignIn from '../api/google-sign-in.ts'
import session from '../api/session.ts'
import type { Request } from '../server/http.ts'
import { googleSignInPath, transactionCookie } from '../server/google-sign-in.ts'

const host = 'demo.example'
const origin = 'https://' + host

beforeEach(() => {
  vi.stubEnv('DEMO_ACCESS_CODE', 'a-strong-guest-code')
  vi.stubEnv('SESSION_SECRET', 'a-strong-independent-signing-secret')
  vi.stubEnv('GOOGLE_CLIENT_ID', 'portfolio-test-client')
  vi.stubEnv('GOOGLE_CLIENT_SECRET', 'portfolio-test-client-secret')
  vi.stubEnv('GOOGLE_REDIRECT_URI', origin + googleSignInPath)
  vi.stubEnv('GOOGLE_ALLOWED_EMAILS', 'invited@gmail.com, coach@district.example')
  vi.stubEnv('GOOGLE_ALLOWED_DOMAINS', 'workspace.example')
})

afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs() })

async function request(handler: typeof googleSignIn, url: string, cookie?: string, hostname = host) {
  const result = { status: 200, headers: new Map<string, string[]>(), body: '' }
  const res = {
    statusCode: 200,
    setHeader(name: string, value: string) { result.headers.set(name.toLowerCase(), [value]) },
    appendHeader(name: string, value: string) {
      const key = name.toLowerCase()
      result.headers.set(key, [...(result.headers.get(key) ?? []), value])
    },
    writeHead(status: number, headers: Record<string, string>) {
      this.statusCode = status
      for (const [name, value] of Object.entries(headers)) this.setHeader(name, value)
    },
    end(value = '') { result.status = this.statusCode; result.body = value },
  }
  await handler({ method: 'GET', url, headers: { host: hostname, cookie } } as Request, res as unknown as ServerResponse)
  return result
}

async function begin(destination: string) {
  const result = await request(googleSignIn, googleSignInPath + '?returnTo=' + encodeURIComponent(destination))
  expect(result.status).toBe(303)
  const authorization = new URL(result.headers.get('location')![0]!)
  const header = result.headers.get('set-cookie')![0]!
  expect(header).toContain('HttpOnly; SameSite=Lax; Secure')
  expect(authorization.origin).toBe('https://accounts.google.com')
  expect(authorization.searchParams.get('scope')).toBe('openid email')
  expect(authorization.searchParams.get('code_challenge_method')).toBe('S256')
  expect(authorization.searchParams.get('redirect_uri')).toBe(origin + googleSignInPath)
  return { query: authorization.searchParams, cookie: header.split(';')[0]! }
}

function identity(claims: Partial<Pick<TokenPayload, 'nonce' | 'email' | 'email_verified' | 'hd'>>) {
  const exchange = vi.spyOn(OAuth2Client.prototype, 'getToken').mockImplementation(async () => ({
    tokens: { id_token: 'test-id-token' }, res: null,
  }) as never)
  const verify = vi.spyOn(OAuth2Client.prototype, 'verifyIdToken').mockImplementation(async () => ({
    getPayload: () => ({ sub: 'test-google-subject', email_verified: true, ...claims }),
  }) as never)
  return { exchange, verify }
}

it('returns an invited Google account to its requested page with the same app session', async () => {
  const path = '/work/inquiry/demo/?mode=example#inquiry'
  const { query, cookie } = await begin(path)
  const { exchange, verify } = identity({ nonce: query.get('nonce')!, email: 'Invited@gmail.com' })
  const result = await request(googleSignIn, googleSignInPath + '?code=google-code&state=' + query.get('state'), cookie)
  expect(result.headers.get('location')).toEqual([path])
  const [appCookie, expiredCookie] = result.headers.get('set-cookie')!
  expect(appCookie).toContain('HttpOnly; SameSite=Strict')
  expect(expiredCookie).toContain(transactionCookie + '=;')
  expect(expiredCookie).toContain('Max-Age=0')
  expect(exchange).toHaveBeenCalledWith({ code: 'google-code', codeVerifier: expect.any(String) })
  expect(verify).toHaveBeenCalledWith({ idToken: 'test-id-token', audience: 'portfolio-test-client' })
  const signedIn = await request(session, '/api/session', appCookie!.split(';')[0])
  expect(JSON.parse(signedIn.body)).toEqual({ authenticated: true, googleSignIn: true })
})

it.each([
  { email: 'uninvited@gmail.com', outcome: 'denied' },
  { email: 'coach@district.example', outcome: 'denied' },
  { email: 'invited@gmail.com', email_verified: false, outcome: 'denied' },
  { email: 'invited@gmail.com', nonce: 'wrong-nonce', outcome: 'failed' },
])('rejects a callback with invalid claims ($email $outcome)', async ({ outcome, ...claims }) => {
  const { query, cookie } = await begin('/work/inquiry/')
  identity({ nonce: query.get('nonce')!, ...claims })
  const result = await request(googleSignIn, googleSignInPath + '?code=google-code&state=' + query.get('state'), cookie)
  expect(result.headers.get('location')).toEqual(['/work/inquiry/?googleSignIn=' + outcome])
  expect(result.headers.get('set-cookie')).toHaveLength(1)
})

it('rejects unbound and expired callbacks before asking Google for an identity', async () => {
  const { query, cookie } = await begin('/work/inquiry/')
  const { exchange } = identity({ email: 'invited@gmail.com' })
  const wrongState = await request(googleSignIn, googleSignInPath + '?code=google-code&state=wrong', cookie)
  expect(wrongState.headers.get('location')).toEqual(['/?googleSignIn=failed'])
  expect(wrongState.headers.get('set-cookie')).toBeUndefined()
  vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 11 * 60 * 1000)
  const expired = await request(googleSignIn, googleSignInPath + '?code=google-code&state=' + query.get('state'), cookie)
  expect(expired.headers.get('location')).toEqual(['/?googleSignIn=failed'])
  expect(exchange).not.toHaveBeenCalled()
})

it('accepts a matching hosted domain for a named Workspace account', async () => {
  const { query, cookie } = await begin('/')
  identity({ nonce: query.get('nonce')!, email: 'coach@district.example', hd: 'district.example' })
  const result = await request(googleSignIn, googleSignInPath + '?code=google-code&state=' + query.get('state'), cookie)
  expect(result.headers.get('location')).toEqual(['/'])
  expect(result.headers.get('set-cookie')).toHaveLength(2)
})

it.each(['//elsewhere.example/', '/%2Felsewhere.example', '/api/session', '/work/../..//elsewhere.example'])(
  'returns cancellation to the portfolio for an unsafe destination (%s)', async (destination) => {
    const { query, cookie } = await begin(destination)
    const result = await request(googleSignIn, googleSignInPath + '?error=access_denied&state=' + query.get('state'), cookie)
    expect(result.headers.get('location')).toEqual(['/?googleSignIn=cancelled'])
  },
)

it('leaves the demo code available when Google is incomplete or the hostname does not match', async () => {
  const differentHost = await request(session, '/api/session', undefined, 'preview.example')
  expect(JSON.parse(differentHost.body)).toEqual({ authenticated: false })
  vi.stubEnv('GOOGLE_ALLOWED_EMAILS', '')
  vi.stubEnv('GOOGLE_ALLOWED_DOMAINS', '')
  const unconfigured = await request(session, '/api/session')
  expect(JSON.parse(unconfigured.body)).toEqual({ authenticated: false })
  expect((await request(googleSignIn, googleSignInPath)).status).toBe(503)
})
