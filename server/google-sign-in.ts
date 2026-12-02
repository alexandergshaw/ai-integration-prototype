import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { CodeChallengeMethod, OAuth2Client } from 'google-auth-library'
import { z } from 'zod'
import type { Request } from './http.ts'

export const googleSignInPath = '/api/google-sign-in'
export const transactionCookie = 'inquiry_google'
export const transactionSeconds = 10 * 60

function list(value: string | undefined) {
  return new Set((value ?? '').toLowerCase().split(',').map(entry => entry.trim()).filter(Boolean))
}

export function googleConfiguration(req: Request) {
  const { GOOGLE_CLIENT_ID: clientId, GOOGLE_CLIENT_SECRET: clientSecret, GOOGLE_REDIRECT_URI: redirectUri } = process.env
  const emails = list(process.env.GOOGLE_ALLOWED_EMAILS)
  const domains = list(process.env.GOOGLE_ALLOWED_DOMAINS)
  if (!clientId?.trim() || !clientSecret?.trim() || !redirectUri || !process.env.SESSION_SECRET?.trim() ||
    !process.env.DEMO_ACCESS_CODE?.trim() || (!emails.size && !domains.size)) return null
  try {
    const callback = new URL(redirectUri)
    const local = process.env.NODE_ENV !== 'production' && callback.protocol === 'http:' &&
      ['localhost', '127.0.0.1', '[::1]'].includes(callback.hostname)
    if ((!local && callback.protocol !== 'https:') || callback.host !== req.headers.host ||
      redirectUri !== callback.origin + googleSignInPath) return null
    return { clientId, clientSecret, redirectUri, origin: callback.origin, secure: !local, emails, domains }
  } catch {
    return null
  }
}

type GoogleConfiguration = NonNullable<ReturnType<typeof googleConfiguration>>

export function googleClient(config: GoogleConfiguration) {
  return new OAuth2Client({ clientId: config.clientId, clientSecret: config.clientSecret, redirectUri: config.redirectUri })
}

export function returnPath(value: string | null, origin: string) {
  if (!value?.startsWith('/') || value.startsWith('//') || value.length > 1000) return '/'
  // Reject characters the URL parser can normalize into a different path.
  // oxlint-disable-next-line no-control-regex
  if (/[\\\u0000-\u001f\u007f]/.test(value)) return '/'
  try {
    const target = new URL(value, origin)
    const path = target.pathname
    if (target.origin !== origin || path.includes('%') ||
      !(/^\/(?:index\.html|diagram-demo\.html)?$/.test(path) || path === '/work' || path.startsWith('/work/'))) return '/'
    const destination = path + target.search + target.hash
    return destination.length <= 1000 ? destination : '/'
  } catch {
    return '/'
  }
}

const randomToken = z.string().regex(/^[A-Za-z0-9_-]{43}$/)
const transactionSchema = z.object({
  state: randomToken,
  nonce: randomToken,
  verifier: z.string().regex(/^[A-Za-z0-9._~-]{43,128}$/),
  returnTo: z.string().max(1000),
  expires: z.number().int(),
})
type Transaction = z.infer<typeof transactionSchema>

function signature(payload: string) {
  return createHmac('sha256', process.env.SESSION_SECRET!).update('google-oauth:' + payload).digest()
}

export function signedTransaction(transaction: Transaction) {
  const payload = Buffer.from(JSON.stringify(transaction)).toString('base64url')
  return payload + '.' + signature(payload).toString('base64url')
}

export function readTransaction(req: Request, state: string | null) {
  const cookies = (req.headers.cookie ?? '').split(';').map(part => part.trim())
    .filter(part => part.startsWith(transactionCookie + '='))
  if (cookies.length !== 1 || !state) return null
  const encoded = cookies[0]!.slice(transactionCookie.length + 1)
  if (encoded.length > 1800 || !/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]{43}$/.test(encoded)) return null
  const [payload, signed] = encoded.split('.') as [string, string]
  if (!timingSafeEqual(Buffer.from(signed, 'base64url'), signature(payload))) return null
  try {
    const result = transactionSchema.safeParse(JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')))
    if (!result.success || result.data.expires <= Date.now() || result.data.state !== state) return null
    return result.data
  } catch {
    return null
  }
}

export async function beginGoogleSignIn(config: GoogleConfiguration, returnTo: string) {
  const client = googleClient(config)
  const { codeVerifier, codeChallenge } = await client.generateCodeVerifierAsync()
  const transaction = {
    state: randomBytes(32).toString('base64url'), nonce: randomBytes(32).toString('base64url'),
    verifier: codeVerifier, returnTo, expires: Date.now() + transactionSeconds * 1000,
  }
  const url = new URL(client.generateAuthUrl({
    scope: ['openid', 'email'], prompt: 'select_account', state: transaction.state,
    code_challenge: codeChallenge, code_challenge_method: CodeChallengeMethod.S256,
  }))
  url.searchParams.set('nonce', transaction.nonce)
  return { transaction, url }
}

export async function verifyGoogleIdentity(config: GoogleConfiguration, code: string, transaction: Transaction) {
  const client = googleClient(config)
  const { tokens } = await client.getToken({ code, codeVerifier: transaction.verifier })
  if (!tokens.id_token) throw new Error('Missing Google identity token')
  const ticket = await client.verifyIdToken({ idToken: tokens.id_token, audience: config.clientId })
  const identity = ticket.getPayload()
  if (identity?.nonce !== transaction.nonce || !identity.sub) throw new Error('Invalid Google identity')
  const email = identity.email?.toLowerCase()
  if (!identity.email_verified || !email) return false
  const domain = identity.hd?.toLowerCase()
  if (domain && config.domains.has(domain)) return true
  return config.emails.has(email) && (email.endsWith('@gmail.com') || !!domain)
}
