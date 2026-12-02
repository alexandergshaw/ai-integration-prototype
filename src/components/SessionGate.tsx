import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { changeSession } from './session'
import './session-gate.css'

function SignIn({ onAuthenticated }: { onAuthenticated: () => void }) {
  const [code, setCode] = useState('')
  const [codeVisible, setCodeVisible] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  return <main className="session-gate">
    <section className="session-card" aria-labelledby="sign-in-title">
      <p className="session-brand">Instructional Practice Portfolio</p>
      <h1 id="sign-in-title">Sign In</h1>
      <p>Enter your demo access code to open the portfolio and live coaching workspace.</p>
      <form onSubmit={async event => {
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
    </section>
  </main>
}

export function SessionGate({ children }: { children: (onLocked: () => void) => ReactNode }) {
  const [session, setSession] = useState<'checking' | 'locked' | 'open' | 'rechecking'>('checking')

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
        if (!abort.signal.aborted) setSession(response.ok && body.authenticated === true ? 'open' : 'locked')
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
  if (session === 'locked') return <SignIn onAuthenticated={() => setSession('open')} />
  return <>
    {session === 'rechecking' ? checking : null}
    <div className="session-content" hidden={session === 'rechecking'} inert={session === 'rechecking'}>
      {children(() => setSession('locked'))}
    </div>
  </>
}
