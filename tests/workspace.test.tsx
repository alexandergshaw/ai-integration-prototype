import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App, { Workspace } from '../src/App'
import { initialState } from '../src/features/ai-decision/state'
import { challenge, refinement, rehearsal } from './fixtures'
import type { Suggestion } from '../shared/schemas'

const fetchMock = vi.fn()
function providerFailure(status = 502) {
  fetchMock.mockResolvedValueOnce({
    ok: false, status, json: async () => ({ error: 'Sensitive provider detail', category: 'provider_failure' }),
  })
}
function modelResponse(suggestion: Suggestion) {
  fetchMock.mockImplementationOnce(async (_url, options) => ({
    ok: true, status: 200,
    json: async () => ({ id: crypto.randomUUID(), requestId: JSON.parse(options.body).requestId, model: 'gemini-2.5-flash', suggestion }),
  }))
}
beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock)
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
  fetchMock.mockReset()
})
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.useRealTimers(); vi.restoreAllMocks() })

describe('Workspace interaction and provider-idle boundaries', () => {
  it('loads signed-session gate without requesting AI', async () => {
    fetchMock.mockResolvedValue({ ok: true, json: async () => ({ authenticated: false }) })
    render(<App />)
    const code = await screen.findByLabelText('Demo Access Code') as HTMLInputElement
    expect(code.type).toBe('password')
    expect(screen.getByRole('heading', { name: 'Sign In' })).toBeTruthy()
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock.mock.calls[0][0]).toBe('/api/session')
  })

  it('shows and hides the access code without submitting the form', async () => {
    const user = userEvent.setup()
    fetchMock.mockResolvedValue({ ok: true, json: async () => ({ authenticated: false }) })
    render(<App />)
    const code = await screen.findByLabelText('Demo Access Code') as HTMLInputElement
    await user.type(code, 'demo-code')
    await user.click(screen.getByRole('button', { name: 'Show Access Code' }))
    expect(code.type).toBe('text')
    expect(code.value).toBe('demo-code')
    expect(fetchMock).toHaveBeenCalledTimes(1)
    await user.click(screen.getByRole('button', { name: 'Hide Access Code' }))
    expect(code.type).toBe('password')
    expect(code.value).toBe('demo-code')
  })

  it('frames the workspace as a prototype with optional AI and guided support', () => {
    render(<Workspace onLock={() => {}} />)
    expect(screen.getByRole('heading', { name: 'AI Integrated Coaching Tool' })).toBeTruthy()
    expect(screen.getByText('Prototype')).toBeTruthy()
    expect(screen.getByText('Fictional Grade 5 Data')).toBeTruthy()
    expect(screen.getAllByRole('textbox')).toHaveLength(1)
    expect(screen.getByRole('button', { name: 'Use Guided Planning' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Challenge My Interpretation' })).toBeTruthy()
    expect(screen.getByText('No Suggestion to Review')).toBeTruthy()
  })

  it('typing and inspecting evidence do not request AI; explicit request sends current text', async () => {
    const user = userEvent.setup()
    render(<Workspace onLock={() => {}} />)
    fireEvent.change(screen.getByLabelText('Your Interpretation'), { target: { value: 'Perhaps explanation language is a barrier.' } })
    await user.click(screen.getByText('Evidence & Lesson Context'))
    expect(fetchMock).not.toHaveBeenCalled()
    modelResponse(challenge)
    await user.click(screen.getByRole('button', { name: 'Challenge My Interpretation' }))
    expect(await screen.findByRole('button', { name: 'Accept Suggestion' })).toBeTruthy()
    const payload = JSON.parse(fetchMock.mock.calls[0][1].body)
    expect(payload.educatorInterpretation).toBe('Perhaps explanation language is a barrier.')
    expect(payload.sourceIds).toHaveLength(4)
    expect(Object.keys(payload).sort()).toEqual(['action', 'educatorInterpretation', 'requestId', 'sourceIds'])
  })

  it('maps data-flow highlights to the real request, context, and answer without sending any request', () => {
    const onLock = vi.fn()
    const { container, rerender } = render(<Workspace embedded onLock={onLock} architectureRegion="request-feedback" />)
    expect(screen.getByRole('button', { name: 'Challenge My Interpretation' }).hasAttribute('data-coaching-highlight')).toBe(true)
    expect(screen.queryByRole('link', { name: 'Back to the Case Study' })).toBeNull()
    rerender(<Workspace embedded onLock={onLock} architectureRegion="approved-context" />)
    expect(container.querySelector('.evidence-rail')?.hasAttribute('data-coaching-highlight')).toBe(true)
    expect(screen.getByRole('textbox', { name: 'Your Interpretation' }).hasAttribute('data-coaching-highlight')).toBe(true)
    rerender(<Workspace embedded onLock={onLock} architectureRegion="return-suggestion" />)
    expect(container.querySelector('.suggestion-panel')?.hasAttribute('data-coaching-highlight')).toBe(true)
    expect(screen.getByRole('button', { name: 'Challenge My Interpretation' }).hasAttribute('data-coaching-highlight')).toBe(false)
    rerender(<Workspace embedded onLock={onLock} architectureRegion="review" />)
    expect(screen.getByLabelText('Your Interpretation').hasAttribute('data-coaching-highlight')).toBe(true)
    expect(container.querySelector('.confirm-button')?.hasAttribute('data-coaching-highlight')).toBe(true)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('explicitly calls out the live model call that produced an AI suggestion', async () => {
    const user = userEvent.setup()
    render(<Workspace onLock={() => {}} />)
    modelResponse(challenge)
    await user.click(screen.getByRole('button', { name: 'Challenge My Interpretation' }))
    expect(await screen.findByRole('button', { name: 'Accept Suggestion' })).toBeTruthy()
    const callouts = screen.getAllByText(/Live Model Call/)
    expect(callouts.length).toBeGreaterThan(0)
    expect(callouts[0].textContent).toContain('gemini-2.5-flash')
    await user.click(screen.getByRole('button', { name: 'Reject Suggestion' }))
    expect(screen.getByText(/Live Model Call/).textContent).toContain('gemini-2.5-flash')
  })

  it('preserves educator work on Reject and requires separate confirmation through each step', async () => {
    const user = userEvent.setup()
    render(<Workspace onLock={() => {}} />)
    modelResponse(challenge)
    await user.click(screen.getByRole('button', { name: 'Challenge My Interpretation' }))
    await user.click(await screen.findByRole('button', { name: 'Reject Suggestion' }))
    expect((screen.getByLabelText('Your Interpretation') as HTMLTextAreaElement).value).toBe(initialState.educatorInterpretation)
    await user.click(screen.getByRole('button', { name: /Confirm Interpretation and Continue/ }))
    modelResponse(refinement)
    await user.click(screen.getByRole('button', { name: 'Suggest a Stronger PLC Question' }))
    await user.click(await screen.findByRole('button', { name: 'Reject Suggestion' }))
    expect((screen.getByLabelText('Your PLC Question') as HTMLTextAreaElement).value).toBe(initialState.inquiryDraft)
    await user.click(screen.getByRole('button', { name: 'Confirm Inquiry →' }))
    fireEvent.change(screen.getByLabelText('Activity Preview'), { target: { value: 'My custom rehearsal' } })
    modelResponse(rehearsal)
    await user.click(screen.getByRole('button', { name: 'Suggest a PLC Activity' }))
    await user.click(await screen.findByRole('button', { name: 'Reject Suggestion' }))
    expect((screen.getByLabelText('Activity Preview') as HTMLTextAreaElement).value).toBe('My custom rehearsal')
    expect(JSON.stringify(JSON.parse(fetchMock.mock.calls[2][1].body))).not.toContain('Students may understand')
  })

  it('accepts AI suggestions into editable drafts without confirmation and reviews activity alignment separately', async () => {
    const user = userEvent.setup()
    render(<Workspace onLock={() => {}} />)
    modelResponse(challenge)
    await user.click(screen.getByRole('button', { name: 'Challenge My Interpretation' }))
    await user.click(await screen.findByRole('button', { name: 'Accept Suggestion' }))
    expect((screen.getByLabelText('Your Interpretation') as HTMLTextAreaElement).value)
      .toBe(challenge.action === 'challenge' && challenge.revisedInterpretation)
    expect(screen.queryByRole('button', { name: 'Suggest a PLC Activity' })).toBeNull()
    await user.click(screen.getByRole('button', { name: /Confirm Interpretation and Continue/ }))
    modelResponse(refinement)
    await user.click(screen.getByRole('button', { name: 'Suggest a Stronger PLC Question' }))
    await user.click(await screen.findByRole('button', { name: 'Accept Suggestion' }))
    expect(screen.queryByText('Educator Confirmed · Request Context')).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Confirm Inquiry →' }))
    modelResponse(rehearsal)
    await user.click(screen.getByRole('button', { name: 'Suggest a PLC Activity' }))
    await user.click(await screen.findByRole('button', { name: 'Accept Suggestion' }))
    expect((screen.getByLabelText('Activity Preview') as HTMLTextAreaElement).value).toContain('Rehearse an area-model explanation')
    await user.click(screen.getByRole('button', { name: 'Confirm Activity' }))
    await user.click(screen.getByRole('button', { name: /Refine/ }))
    fireEvent.change(screen.getByLabelText('Your PLC Question'), { target: { value: 'How do students identify a hundredth?' } })
    await user.click(screen.getByRole('button', { name: 'Confirm Inquiry →' }))
    expect(screen.getByText('Needs Review')).toBeTruthy()
    expect((screen.getByRole('button', { name: 'Confirm Activity' }) as HTMLButtonElement).disabled).toBe(true)
  })

  it('completes all three planning steps after provider failures, preserving exact educator work', async () => {
    const user = userEvent.setup()
    render(<Workspace onLock={() => {}} />)
    const interpretation = '  Educator-authored hypothesis — preserve exactly.  '
    fireEvent.change(screen.getByLabelText('Your Interpretation'), { target: { value: interpretation } })
    providerFailure()
    await user.click(screen.getByRole('button', { name: 'Challenge My Interpretation' }))
    expect(await screen.findByText('Continue Shaping Your Interpretation')).toBeTruthy()
    expect(screen.queryByRole('alert')).toBeNull()
    expect((screen.getByLabelText('Your Interpretation') as HTMLTextAreaElement).value).toBe(interpretation)
    await user.click(screen.getByRole('button', { name: /Continue With My Interpretation/ }))

    const inquiry = '  What do learners say each overlapping cell represents?  '
    fireEvent.change(screen.getByLabelText('Your PLC Question'), { target: { value: inquiry } })
    providerFailure()
    await user.click(screen.getByRole('button', { name: 'Try AI' }))
    expect(await screen.findByText('Build Your Inquiry From the Evidence')).toBeTruthy()
    expect(screen.queryByRole('alert')).toBeNull()
    expect((screen.getByLabelText('Your PLC Question') as HTMLTextAreaElement).value).toBe(inquiry)
    await user.click(screen.getByRole('button', { name: 'Confirm Inquiry →' }))

    const activity = '  Our team-authored rehearsal, with original spacing.  '
    fireEvent.change(screen.getByLabelText('Activity Preview'), { target: { value: activity } })
    providerFailure()
    await user.click(screen.getByRole('button', { name: 'Try AI' }))
    expect(await screen.findByText('Shape Your 15-Minute Rehearsal')).toBeTruthy()
    expect(screen.queryByRole('alert')).toBeNull()
    expect((screen.getByLabelText('Activity Preview') as HTMLTextAreaElement).value).toBe(activity)
    expect(screen.getByRole('heading', { name: 'Your Decision Trail 0' })).toBeTruthy()
    expect(fetchMock).toHaveBeenCalledTimes(3)
    await user.click(screen.getByRole('button', { name: 'Confirm Activity' }))
    expect((screen.getByLabelText('Activity Preview') as HTMLTextAreaElement).value).toBe(activity)
  })

  it('keeps guide across edits and steps; local example display is explicit and never auto-accepts', async () => {
    const user = userEvent.setup()
    render(<Workspace onLock={() => {}} />)
    await user.click(screen.getByRole('button', { name: 'Use Guided Planning' }))
    expect(screen.getByText('Guided planning is ready. Your draft is unchanged.')).toBeTruthy()
    fireEvent.change(screen.getByLabelText('Your Interpretation'), { target: { value: 'Edited while using the guide.' } })
    expect(screen.getByText('Continue Shaping Your Interpretation')).toBeTruthy()
    await user.click(screen.getByRole('button', { name: /Continue With My Interpretation/ }))
    expect(screen.getByText('Build Your Inquiry From the Evidence')).toBeTruthy()
    await user.click(screen.getByRole('button', { name: 'Confirm Inquiry →' }))
    expect(screen.getByText('Shape Your 15-Minute Rehearsal')).toBeTruthy()
    fireEvent.change(screen.getByLabelText('Activity Preview'), { target: { value: 'My editable rehearsal.' } })
    expect(screen.getByText('Shape Your 15-Minute Rehearsal')).toBeTruthy()
    expect(fetchMock).not.toHaveBeenCalled()

    await user.click(screen.getByText('Example for the Fictional Scenario'))
    await user.click(screen.getByRole('button', { name: 'View Example' }))
    expect(await screen.findByText('Built-in example ready for review.')).toBeTruthy()
    expect((screen.getByLabelText('Activity Preview') as HTMLTextAreaElement).value).toBe('My editable rehearsal.')
    expect(screen.getByRole('heading', { name: 'Your Decision Trail 1' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Accept Suggestion' })).toBeTruthy()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('retains demo provenance through editing and requires separate activity alignment review', async () => {
    const user = userEvent.setup()
    render(<Workspace onLock={() => {}} />)
    await user.click(screen.getByRole('button', { name: 'Use Guided Planning' }))
    await user.click(screen.getByRole('button', { name: /Continue With My Interpretation/ }))
    await user.click(screen.getByRole('button', { name: 'Confirm Inquiry →' }))
    await user.click(screen.getByText('Example for the Fictional Scenario'))
    await user.click(screen.getByRole('button', { name: 'View Example' }))
    await user.click(await screen.findByRole('button', { name: 'Accept Suggestion' }))
    const activity = screen.getByLabelText('Activity Preview') as HTMLTextAreaElement
    expect(activity.value).toContain('Rehearse Making Hundredths Visible')
    expect(screen.getByText('Needs Review')).toBeTruthy()
    fireEvent.change(activity, { target: { value: `${activity.value}\nEducator edit.` } })
    expect(screen.getAllByText(/Started From a Built-In Example/).length).toBeGreaterThan(0)
    expect((screen.getByRole('button', { name: 'Confirm Activity' }) as HTMLButtonElement).disabled).toBe(true)
    await user.click(screen.getByRole('button', { name: 'Review Accepted Activity' }))
    await user.click(screen.getByRole('button', { name: 'Confirm Activity' }))
    expect(screen.getAllByText('Educator Confirmed').length).toBeGreaterThan(0)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it.each([429, 502, 503, 504])('moves directly to guidance for provider status %i without flashing an alert', async (status) => {
    providerFailure(status)
    render(<Workspace onLock={() => {}} />)
    const alerts: Node[] = []
    const observer = new MutationObserver((records) => {
      for (const record of records) for (const node of record.addedNodes) {
        if (node instanceof Element && (node.matches('[role="alert"]') || node.querySelector('[role="alert"]'))) alerts.push(node)
      }
    })
    observer.observe(document.body, { childList: true, subtree: true })
    fireEvent.click(screen.getByRole('button', { name: 'Challenge My Interpretation' }))
    await screen.findByText('Continue Shaping Your Interpretation')
    await act(async () => {})
    observer.disconnect()
    expect(alerts).toEqual([])
    expect(document.querySelector('.service-details')?.hasAttribute('open')).toBe(false)
    expect(screen.queryByText('Sensitive provider detail')).toBeNull()
  })

  it('starts guided planning on provider, platform, network, non-JSON, and invalid-output failures', async () => {
    const cases = ['provider', 'platform', 'network', 'non-json', 'invalid-output'] as const
    for (const kind of cases) {
      cleanup()
      fetchMock.mockReset()
      if (kind === 'provider') providerFailure()
      if (kind === 'platform') fetchMock.mockResolvedValueOnce({
        ok: false, status: 502, json: async () => ({ category: 'platform_failure', error: 'Platform detail' }),
      })
      if (kind === 'network') fetchMock.mockRejectedValueOnce(new TypeError('Network unavailable'))
      if (kind === 'non-json') fetchMock.mockResolvedValueOnce({
        ok: false, status: 503, json: async () => { throw new SyntaxError('not JSON') },
      })
      if (kind === 'invalid-output') modelResponse({ ...challenge, sourceIds: ['invented-source'] })
      render(<Workspace onLock={() => {}} />)
      fireEvent.click(screen.getByRole('button', { name: 'Challenge My Interpretation' }))
      expect(await screen.findByText('Continue Shaping Your Interpretation')).toBeTruthy()
      expect(screen.queryByRole('alert')).toBeNull()
      expect(screen.queryByRole('button', { name: 'Accept Suggestion' })).toBeNull()
      expect(screen.queryByRole('link', { name: /invented-source/ })).toBeNull()
      expect(screen.getByRole('heading', { name: 'Your Decision Trail 0' })).toBeTruthy()
    }
  })

  it.each(['malformed-success', 'empty-success', 'wrong-request-id'] as const)('guides safely after %s output', async (kind) => {
    fetchMock.mockImplementationOnce(async () => ({
      ok: true, status: 200, json: async () => {
        if (kind === 'malformed-success') throw new SyntaxError('private output')
        if (kind === 'empty-success') return null
        return { id: crypto.randomUUID(), requestId: crypto.randomUUID(), model: 'gemini-2.5-flash', suggestion: challenge }
      },
    }))
    render(<Workspace onLock={() => {}} />)
    fireEvent.click(screen.getByRole('button', { name: 'Challenge My Interpretation' }))
    await screen.findByText('Continue Shaping Your Interpretation')
    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Accept Suggestion' })).toBeNull()
    expect((screen.getByLabelText('Your Interpretation') as HTMLTextAreaElement).value).toBe(initialState.educatorInterpretation)
  })

  it('keeps a non-JSON access failure visible even while the educator edits', async () => {
    fetchMock.mockResolvedValueOnce({ ok: false, status: 401, json: async () => { throw new SyntaxError('HTML sign-in page') } })
    render(<Workspace onLock={() => {}} />)
    fireEvent.click(screen.getByRole('button', { name: 'Challenge My Interpretation' }))
    expect((await screen.findByRole('alert')).textContent).toContain('session has expired')
    fireEvent.change(screen.getByLabelText('Your Interpretation'), { target: { value: 'Keep my work.' } })
    expect(screen.getByRole('alert').textContent).toContain('session has expired')
    expect((screen.getByRole('button', { name: 'Use Guided Planning' }) as HTMLButtonElement).disabled).toBe(true)
  })

  it.each(['Use Guided Planning', 'Cancel Request'])('retires a pending call immediately through %s and ignores late output', async (control) => {
    vi.useFakeTimers()
    let finish: ((response: unknown) => void) | undefined
    let signal: AbortSignal | undefined
    fetchMock.mockImplementationOnce((_url, options) => {
      signal = options.signal
      return new Promise((resolve) => { finish = resolve })
    })
    render(<Workspace onLock={() => {}} />)
    const draft = '  My hypothesis, unchanged byte for byte.  '
    fireEvent.change(screen.getByLabelText('Your Interpretation'), { target: { value: draft } })
    fireEvent.click(screen.getByRole('button', { name: 'Challenge My Interpretation' }))
    fireEvent.click(screen.getByRole('button', { name: control }))
    expect(signal?.aborted).toBe(true)
    expect(screen.getByText('Continue Shaping Your Interpretation')).toBeTruthy()
    expect((screen.getByRole('button', { name: /Continue With My Interpretation/ }) as HTMLButtonElement).disabled).toBe(false)
    expect(document.querySelector('.service-details')).toBeNull()
    const requestId = JSON.parse(fetchMock.mock.calls[0][1].body).requestId
    await act(async () => {
      finish?.({ ok: true, json: async () => ({ id: crypto.randomUUID(), requestId, model: 'gemini-2.5-flash', suggestion: challenge }) })
      await vi.advanceTimersByTimeAsync(8_000)
    })
    expect((screen.getByLabelText('Your Interpretation') as HTMLTextAreaElement).value).toBe(draft)
    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Accept Suggestion' })).toBeNull()
    expect(screen.getByRole('heading', { name: 'Your Decision Trail 0' })).toBeTruthy()
  })

  it('uses the keyboard for local support and keeps double-clicked example decisions singular', async () => {
    const user = userEvent.setup()
    render(<Workspace onLock={() => {}} />)
    screen.getByRole('button', { name: 'Use Guided Planning' }).focus()
    await user.keyboard('{Enter}')
    expect(document.activeElement?.id).toBe('suggestion-title')
    screen.getByText('Example for the Fictional Scenario').focus()
    await user.keyboard('{Enter}')
    const example = screen.getByRole('button', { name: 'View Example' })
    act(() => { example.click(); example.click() })
    expect(screen.getByRole('heading', { name: 'Your Decision Trail 1' })).toBeTruthy()
    const reject = screen.getByRole('button', { name: 'Reject Suggestion' })
    reject.focus()
    await user.keyboard('{Enter}')
    expect((screen.getByLabelText('Your Interpretation') as HTMLTextAreaElement).value).toBe(initialState.educatorInterpretation)
    expect(screen.getByText('Rejected')).toBeTruthy()
    expect(screen.getByText('Built-In Example')).toBeTruthy()
    expect(fetchMock).not.toHaveBeenCalled()
    vi.spyOn(window, 'confirm').mockReturnValueOnce(true)
    fireEvent.click(screen.getByRole('button', { name: 'Reset Demo' }))
    expect(screen.queryByText('Built-In Guide')).toBeNull()
    expect(screen.queryByText('Built-In Example')).toBeNull()
    expect(screen.getByRole('heading', { name: 'Your Decision Trail 0' })).toBeTruthy()
  })

  it.each([400, 401, 403, 404, 405, 413, 415, 422])('keeps application/access status %i as safe alert and blocks local support', async (status) => {
    fetchMock.mockResolvedValueOnce({
      ok: false, status, json: async () => ({ error: 'Sensitive server detail', category: 'application_failure' }),
    })
    render(<Workspace onLock={() => {}} />)
    fireEvent.click(screen.getByRole('button', { name: 'Challenge My Interpretation' }))
    const alert = await screen.findByRole('alert')
    expect(alert.textContent).not.toContain('Sensitive server detail')
    if (status === 401) expect(alert.textContent).toContain('session has expired')
    else expect(alert.textContent).toContain('request is not permitted')
    expect(screen.queryByText('Continue Shaping Your Interpretation')).toBeNull()
    expect((screen.getByRole('button', { name: 'Use Guided Planning' }) as HTMLButtonElement).disabled).toBe(true)
    expect(screen.queryByRole('button', { name: 'View Example' })).toBeNull()
  })

  it('blocks structured application failures even on otherwise recoverable status', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: false, status: 503, json: async () => ({ category: 'application_failure', error: 'Raw backend detail' }),
    })
    render(<Workspace onLock={() => {}} />)
    fireEvent.click(screen.getByRole('button', { name: 'Challenge My Interpretation' }))
    expect(await screen.findByRole('alert')).toBeTruthy()
    expect(screen.queryByText('Continue Shaping Your Interpretation')).toBeNull()
    expect(screen.queryByText('Raw backend detail')).toBeNull()
    expect((screen.getByRole('button', { name: 'Use Guided Planning' }) as HTMLButtonElement).disabled).toBe(true)
  })

  it('does not steal focus on automatic guide activation; explicit guide action focuses support', async () => {
    const user = userEvent.setup()
    providerFailure()
    render(<Workspace onLock={() => {}} />)
    await user.click(screen.getByRole('button', { name: 'Challenge My Interpretation' }))
    await screen.findByText('Continue Shaping Your Interpretation')
    expect(document.activeElement?.id).not.toBe('suggestion-title')
    await user.click(screen.getByRole('button', { name: 'Use Guided Planning' }))
    expect(document.activeElement?.id).toBe('suggestion-title')
  })

  it('honors the 8000ms deadline, aborts the request, and ignores a late successful response', async () => {
    vi.useFakeTimers()
    let finish: ((response: unknown) => void) | undefined
    let signal: AbortSignal | undefined
    fetchMock.mockImplementationOnce((_url, options) => {
      signal = options.signal
      return new Promise((resolve) => { finish = resolve })
    })
    render(<Workspace onLock={() => {}} />)
    const text = 'Keep exactly this educator-authored text.'
    fireEvent.change(screen.getByLabelText('Your Interpretation'), { target: { value: text } })
    fireEvent.click(screen.getByRole('button', { name: 'Challenge My Interpretation' }))
    expect(signal?.aborted).toBe(false)
    await act(async () => { await vi.advanceTimersByTimeAsync(7_999) })
    expect(signal?.aborted).toBe(false)
    await act(async () => { await vi.advanceTimersByTimeAsync(1) })
    expect(signal?.aborted).toBe(true)
    expect(screen.getByText('The workspace waiting limit was reached; this does not establish a provider failure. Stopping the browser request does not guarantee provider processing or charges stopped.')).toBeTruthy()
    expect(screen.getByText('Guided planning is ready. Your draft is unchanged.')).toBeTruthy()
    const requestId = JSON.parse(fetchMock.mock.calls[0][1].body).requestId
    await act(async () => {
      finish?.({ ok: true, json: async () => ({ id: crypto.randomUUID(), requestId, model: 'gemini-2.5-flash', suggestion: challenge }) })
    })
    expect((screen.getByLabelText('Your Interpretation') as HTMLTextAreaElement).value).toBe(text)
    expect(screen.getByRole('heading', { name: 'Your Decision Trail 0' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Accept Suggestion' })).toBeNull()
  })

  it('ignores a late response after editing the active request', async () => {
    let finish: ((response: unknown) => void) | undefined
    fetchMock.mockImplementationOnce(() => new Promise((resolve) => { finish = resolve }))
    render(<Workspace onLock={() => {}} />)
    fireEvent.click(screen.getByRole('button', { name: 'Challenge My Interpretation' }))
    fireEvent.change(screen.getByLabelText('Your Interpretation'), { target: { value: 'Edited after request start.' } })
    const requestId = JSON.parse(fetchMock.mock.calls[0][1].body).requestId
    await act(async () => { finish?.({ ok: true, json: async () => ({ id: crypto.randomUUID(), requestId, model: 'gemini-2.5-flash', suggestion: challenge }) }) })
    expect((screen.getByLabelText('Your Interpretation') as HTMLTextAreaElement).value).toBe('Edited after request start.')
    expect(screen.queryByRole('button', { name: 'Accept Suggestion' })).toBeNull()
  })

  it('ignores a late response after navigation, reset, or lock', async () => {
    for (const transition of ['navigation', 'reset', 'lock'] as const) {
      cleanup()
      fetchMock.mockReset()
      let finish: ((response: unknown) => void) | undefined
      const onLock = vi.fn()
      fetchMock.mockImplementationOnce(() => new Promise((resolve) => { finish = resolve }))
      if (transition === 'lock') fetchMock.mockResolvedValueOnce({ ok: true })
      render(<Workspace onLock={onLock} />)

      if (transition === 'navigation') {
        fireEvent.click(screen.getByRole('button', { name: /Continue With My Interpretation/ }))
        fireEvent.click(screen.getByRole('button', { name: 'Confirm Inquiry →' }))
        fireEvent.click(screen.getByRole('button', { name: /Refine/ }))
        fireEvent.click(screen.getByRole('button', { name: 'Suggest a Stronger PLC Question' }))
        fireEvent.click(screen.getByRole('button', { name: /1Challenge/ }))
      } else {
        fireEvent.click(screen.getByRole('button', { name: 'Challenge My Interpretation' }))
        if (transition === 'reset') {
          vi.spyOn(window, 'confirm').mockReturnValueOnce(true)
          fireEvent.click(screen.getByRole('button', { name: 'Reset Demo' }))
        } else {
          fireEvent.click(screen.getByRole('button', { name: 'Lock Demo' }))
          await waitFor(() => expect(onLock).toHaveBeenCalledOnce())
        }
      }
      const requestId = JSON.parse(fetchMock.mock.calls[0][1].body).requestId
      await act(async () => {
        finish?.({ ok: true, json: async () => ({ id: crypto.randomUUID(), requestId, model: 'gemini-2.5-flash', suggestion: transition === 'navigation' ? refinement : challenge }) })
      })
      expect(screen.queryByRole('button', { name: 'Accept Suggestion' })).toBeNull()
      if (transition === 'reset') expect((screen.getByLabelText('Your Interpretation') as HTMLTextAreaElement).value).toBe(initialState.educatorInterpretation)
      if (transition === 'lock') expect(onLock).toHaveBeenCalledOnce()
    }
  })

  it('shows a loading indicator during a delayed request and sends only one request on repeated clicks', async () => {
    let finish: ((response: unknown) => void) | undefined
    fetchMock.mockImplementationOnce(() => new Promise((resolve) => { finish = resolve }))
    render(<Workspace onLock={() => {}} />)
    const button = screen.getByRole('button', { name: 'Challenge My Interpretation' })
    fireEvent.click(button)
    fireEvent.click(button)
    fireEvent.click(button)
    expect((await screen.findAllByText('Reviewing the Evidence…')).length).toBeGreaterThan(0)
    expect(document.querySelector('.suggestion-panel')?.getAttribute('aria-busy')).toBe('true')
    expect((button as HTMLButtonElement).disabled).toBe(true)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const requestId = JSON.parse(fetchMock.mock.calls[0][1].body).requestId
    await act(async () => { finish?.({ ok: true, json: async () => ({ id: crypto.randomUUID(), requestId, model: 'gemini-2.5-flash', suggestion: challenge }) }) })
    expect(screen.queryByText('Reviewing the Evidence…')).toBeNull()
    expect(await screen.findByRole('button', { name: 'Accept Suggestion' })).toBeTruthy()
  })

  it('accepts AI then restores the exact original interpretation, keeping both reversible', async () => {
    const user = userEvent.setup()
    render(<Workspace onLock={() => {}} />)
    const original = initialState.educatorInterpretation
    modelResponse(challenge)
    await user.click(screen.getByRole('button', { name: 'Challenge My Interpretation' }))
    await user.click(await screen.findByRole('button', { name: 'Accept Suggestion' }))
    expect(screen.getByText('Using AI interpretation.')).toBeTruthy()
    expect((screen.getByLabelText('Your Interpretation') as HTMLTextAreaElement).value)
      .toBe(challenge.action === 'challenge' && challenge.revisedInterpretation)
    await user.click(screen.getByRole('button', { name: 'Use My Original Interpretation' }))
    expect(screen.getByText('Using your interpretation.')).toBeTruthy()
    expect((screen.getByLabelText('Your Interpretation') as HTMLTextAreaElement).value).toBe(original)
    await user.click(screen.getByRole('button', { name: 'Use AI Interpretation' }))
    expect(screen.getByText('Using AI interpretation.')).toBeTruthy()
    expect((screen.getByLabelText('Your Interpretation') as HTMLTextAreaElement).value)
      .toBe(challenge.action === 'challenge' && challenge.revisedInterpretation)
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})
