import type { ServerResponse } from 'node:http'
import { beginGoogleSignIn, googleConfiguration, googleSignInPath, readTransaction, returnPath, signedTransaction, transactionCookie, transactionSeconds, verifyGoogleIdentity } from '../server/google-sign-in.ts'
import { headers, json, type Request } from '../server/http.ts'
import { setSession } from '../server/session.ts'

function redirect(res: ServerResponse, destination: string) {
  res.writeHead(303, { Location: destination })
  res.end()
}

export default async function googleSignIn(req: Request, res: ServerResponse) {
  headers(res)
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return json(res, 405, { error: 'Method not allowed.' })
  }
  const config = googleConfiguration(req)
  if (!config) return json(res, 503, { error: 'Google sign-in is unavailable. Use your demo access code.' })
  const query = new URL(req.url ?? googleSignInPath, config.origin).searchParams
  const cookieAttributes = `; Path=${googleSignInPath}; HttpOnly; SameSite=Lax${config.secure ? '; Secure' : ''}`
  const callback = query.has('state') || query.has('code') || query.has('error')
  if (!callback) {
    const destination = returnPath(query.get('returnTo'), config.origin)
    try {
      const { transaction, url } = await beginGoogleSignIn(config, destination)
      res.setHeader('Set-Cookie', `${transactionCookie}=${signedTransaction(transaction)}${cookieAttributes}; Max-Age=${transactionSeconds}`)
      return redirect(res, url.toString())
    } catch {
      const failure = new URL(destination, config.origin)
      failure.searchParams.set('googleSignIn', 'failed')
      return redirect(res, failure.pathname + failure.search + failure.hash)
    }
  }

  const transaction = readTransaction(req, query.get('state'))
  const destination = new URL(returnPath(transaction?.returnTo ?? null, config.origin), config.origin)
  let error: 'failed' | 'cancelled' | 'denied' | undefined = 'failed'
  const code = query.get('code')
  if (transaction && query.get('error') === 'access_denied') error = 'cancelled'
  else if (transaction && code && code.length <= 2048 && !query.has('error')) {
    try {
      if (await verifyGoogleIdentity(config, code, transaction)) {
        setSession(res, true)
        error = undefined
      } else error = 'denied'
    } catch {
      // Provider and token errors share a recoverable message. Never log Google tokens or codes.
    }
  }
  if (transaction) res.appendHeader('Set-Cookie', `${transactionCookie}=${cookieAttributes}; Max-Age=0`)
  if (error) destination.searchParams.set('googleSignIn', error)
  return redirect(res, destination.pathname + destination.search + destination.hash)
}
