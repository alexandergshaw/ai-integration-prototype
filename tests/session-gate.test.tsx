import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { SessionGate } from '../src/components/SessionGate'
import { Portfolio } from '../src/portfolio/Portfolio'

const session = (authenticated: boolean) => Response.json({ authenticated })

afterEach(() => { cleanup(); vi.unstubAllGlobals() })

it('offers Google first and retains the requested page and guest sign-in', async () => {
  const original = window.location.href
  window.history.replaceState(null, '', '/work/inquiry/?mode=example&googleSignIn=denied#rehearsal')
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ authenticated: false, googleSignIn: true })))
  try {
    render(<SessionGate>{() => <div>Private portfolio</div>}</SessionGate>)
    const google = await screen.findByRole('link', { name: 'Sign In with Google' })
    expect(google.getAttribute('href')).toBe('/api/google-sign-in?returnTo=%2Fwork%2Finquiry%2F%3Fmode%3Dexample%23rehearsal')
    expect(screen.getByRole('alert').textContent).toContain('This Google account does not have access.')
    expect(window.location.search).toBe('?mode=example')
    const disclosure = screen.getByText('Use a Demo Access Code')
    expect(disclosure.closest('details')?.open).toBe(false)
    await userEvent.click(disclosure)
    expect(disclosure.closest('details')?.open).toBe(true)
    expect(screen.getByLabelText('Demo Access Code')).toBeTruthy()
  } finally {
    window.history.replaceState(null, '', original)
  }
})

it('requires sign-in before Projects and clears the page after sign-out', async () => {
  const fetch = vi.fn()
    .mockResolvedValueOnce(session(false))
    .mockResolvedValueOnce(Response.json({ error: 'Invalid access code.' }, { status: 401 }))
    .mockResolvedValueOnce(session(true))
    .mockResolvedValueOnce(session(false))
  vi.stubGlobal('fetch', fetch)
  const user = userEvent.setup()
  render(<SessionGate>{onSignOut => <Portfolio pathname="/" onSignOut={onSignOut} />}</SessionGate>)

  expect(screen.queryByRole('heading', { name: 'Projects' })).toBeNull()
  await screen.findByRole('heading', { name: 'Sign In' })
  const code = screen.getByLabelText('Demo Access Code')
  await user.type(code, 'wrong-code')
  await user.click(screen.getByRole('button', { name: 'Sign In' }))
  expect((await screen.findByRole('alert')).textContent).toBe('Invalid access code.')
  expect(screen.queryByRole('heading', { name: 'Projects' })).toBeNull()
  await user.clear(code)
  await user.type(code, 'correct-code')
  await user.click(screen.getByRole('button', { name: 'Sign In' }))
  await screen.findByRole('heading', { name: 'Projects' })
  await user.click(screen.getByRole('button', { name: 'Sign Out' }))
  await screen.findByRole('heading', { name: 'Sign In' })
  expect(screen.queryByRole('heading', { name: 'Projects' })).toBeNull()
  expect(fetch.mock.calls.map(([url, options]) => [url, options.method ?? 'GET'])).toEqual([
    ['/api/session', 'GET'], ['/api/session', 'POST'], ['/api/session', 'POST'], ['/api/session', 'DELETE'],
  ])
})

it('rechecks a restored example page and removes the view when its session is gone', async () => {
  const fetch = vi.fn().mockResolvedValueOnce(session(true)).mockResolvedValueOnce(session(false))
  vi.stubGlobal('fetch', fetch)
  render(<SessionGate>{() => <Portfolio pathname="/work/inquiry/" />}</SessionGate>)

  await screen.findByRole('heading', { name: 'From Student Evidence to a PLC Rehearsal' })
  fireEvent(window, new PageTransitionEvent('pageshow', { persisted: true }))
  await screen.findByRole('heading', { name: 'Sign In' })
  await waitFor(() => expect(screen.queryByRole('heading', { name: 'From Student Evidence to a PLC Rehearsal' })).toBeNull())
  expect(fetch).toHaveBeenCalledTimes(2)
})

it('retains an edited walkthrough while rechecking a valid restored session', async () => {
  let finishCheck!: (response: Response) => void
  const recheck = new Promise<Response>(resolve => { finishCheck = resolve })
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(session(true)).mockReturnValueOnce(recheck))
  render(<SessionGate>{() => <Portfolio pathname="/work/inquiry/" />}</SessionGate>)

  const draft = await screen.findByRole<HTMLTextAreaElement>('textbox', { name: 'Your Interpretation Draft' })
  fireEvent.change(draft, { target: { value: 'My own draft.' } })
  fireEvent(window, new PageTransitionEvent('pageshow', { persisted: true }))
  expect(screen.queryByRole('heading', { name: 'From Student Evidence to a PLC Rehearsal' })).toBeNull()
  finishCheck(session(true))
  expect((await screen.findByRole<HTMLTextAreaElement>('textbox', { name: 'Your Interpretation Draft' })).value).toBe('My own draft.')
})
