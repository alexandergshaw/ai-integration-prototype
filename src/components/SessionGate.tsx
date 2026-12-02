import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { changeSession } from './session'
import googleButton from './google-sign-in.png'
import './session-gate.css'

function SignIn({ googleAvailable, onAuthenticated }: { googleAvailable: boolean; onAuthenticated: () => void }) {
  const [googleError] = useState(() => new URLSearchParams(window.location.search).get('googleSignIn'))
  useEffect(() => {
    const url = new URL(window.location.href)
    if (url.searchParams.has('googleSignIn')) {
      url.searchParams.delete('googleSignIn')
      window.history.replaceState(window.history.state, '', url)
    }
  }, [])
  const destination = new URL(window.location.href)
  destination.searchParams.delete('googleSignIn')
  const googleHref = `/api/google-sign-in?returnTo=${encodeURIComponent(destination.pathname + destination.search + destination.hash)}`
  const googleMessage = googleError === 'denied'
    ? 'This Google account does not have access. Try an invited account or use your demo access code.'
    : googleError === 'cancelled' ? 'Google sign-in was canceled. You can try again or use your demo access code.'
    : googleError === 'failed' ? 'Google sign-in could not be completed. Please try again.' : ''

  return <main className="session-gate">
    <section className="session-card" aria-labelledby="sign-in-title">
      <p className="session-brand">Instructional Practice Portfolio</p>
      <h1 id="sign-in-title">Sign In</h1>
      <p>Explore classroom, coaching, and professional learning demonstrations.</p>
      {googleMessage && <p role="alert" className="session-error session-google-error">{googleMessage}</p>}
      {googleAvailable ? <>
        <a className="session-google" href={googleHref}>
          <img src={googleButton} width="180" height="40" alt="Sign In with Google" />
        </a>
        <details className="session-guest">
          <summary>Use a Demo Access Code</summary>
          <DemoCodeForm onAuthenticated={onAuthenticated} />
        </details>
      </> : <DemoCodeForm onAuthenticated={onAuthenticated} />}
    </section>
  </main>
}

function DemoCodeForm({ onAuthenticated }: { onAuthenticated: () => void }) {
  const [code, setCode] = useState('')
  const [codeVisible, setCodeVisible] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  return <form onSubmit={async event => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const response = await changeSession('POST', { code })
      const body = await response.json().catch(() => null)
      if (!response.ok || body?.authenticated !== true) {
        throw new Error(typeof body?.error === 'string' ? body.error : 'Unable to sign in. Please try again.')
      }
      onAuthenticated()
    } catch (cause) {
      setError(cause instanceof Error && cause.name !== 'TimeoutError' ? cause.message : 'Connection timed out. Please try again.')
    } finally {
      setBusy(false)
    }
  }}>
    <label htmlFor="demo-code">Demo Access Code</label>
    <div className="session-password">
      <input id="demo-code" type={codeVisible ? 'text' : 'password'} autoComplete="current-password" maxLength={200}
        value={code} onChange={event => setCode(event.target.value)} required />
      <button className="session-visibility" type="button" aria-label={codeVisible ? 'Hide Access Code' : 'Show Access Code'}
        aria-pressed={codeVisible} onClick={() => setCodeVisible(visible => !visible)}>{codeVisible ? 'Hide' : 'Show'}</button>
    </div>
    <button className="session-submit" disabled={busy || !code.trim()}>{busy ? 'Signing In…' : 'Sign In'}</button>
    {error && <p role="alert" className="session-error">{error}</p>}
  </form>
}

export function SessionGate({ children }: { children: (onLocked: () => void) => ReactNode }) {
  const [session, setSession] = useState<'checking' | 'locked' | 'open' | 'rechecking'>('checking')
  const [googleAvailable, setGoogleAvailable] = useState(false)

  useEffect(() => {
    let request: AbortController | undefined
    const check = async () => {
      request?.abort()
      const abort = new AbortController()
      request = abort
      setSession(current => current === 'open' || current === 'rechecking' ? 'rechecking' : 'checking')
      try {
        const signal = AbortSignal.any([abort.signal, AbortSignal.timeout(10000)])
        const response = await fetch('/api/session', { signal })
        const body = await response.json()
        if (!abort.signal.aborted) {
          setGoogleAvailable(response.ok && body.googleSignIn === true)
          setSession(response.ok && body.authenticated === true ? 'open' : 'locked')
        }
      } catch {
        if (!abort.signal.aborted) setSession('locked')
      }
    }
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) void check()
    }
    void check()
    window.addEventListener('pageshow', restore)
    return () => {
      request?.abort()
      window.removeEventListener('pageshow', restore)
    }
  }, [])

  const checking = <main className="session-gate" role="status">Checking Session…</main>
  if (session === 'checking') return checking
  if (session === 'locked') return <SignIn googleAvailable={googleAvailable} onAuthenticated={() => setSession('open')} />
  return <>
    {session === 'rechecking' ? checking : null}
    <div className="session-content" hidden={session === 'rechecking'} inert={session === 'rechecking'}>
      {children(() => setSession('locked'))}
    </div>
  </>
}
