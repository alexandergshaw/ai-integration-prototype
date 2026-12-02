import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Portfolio } from '../src/portfolio/Portfolio'
import { inquiryDemoPath, inquiryEmbedPath, publishedExamples, resolvePortfolioPage } from '../src/portfolio/catalog'
import type { PortfolioExample } from '../src/portfolio/catalog'
import { frameMessage, framePreviewMessage, sessionLockedMessage } from '../src/components/diagram-demo-helpers'

afterEach(cleanup)

const illustration: PortfolioExample = {
  slug: 'unpublished-layout-fixture',
  name: 'Layout fixture',
  title: 'A static comparison chart',
  summary: 'A different artifact for exercising the portfolio template.',
  instructionalQuestion: 'Which comparison best reveals the difference?',
  audience: ['Teachers'],
  contribution: 'Test author',
  status: 'Test fixture',
  publication: 'approved',
  cover: { kind: 'image', src: '/fixture-cover.png', alt: 'Two bars of unequal length' },
  artifact: { kind: 'image', src: '/fixture-artifact.png', alt: 'Bars with labeled units', caption: 'Scale begins at zero.' },
  sources: [{ title: 'Fixture source', href: 'https://example.com/' }],
  limits: 'Uses simulated data.',
}

describe('Instructional Practice Portfolio', () => {
  it('links from the home and work index to the example and preserves direct access to the gated workspace', () => {
    const { rerender } = render(<Portfolio pathname="/" />)
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Projects')
    expect(screen.getByText('AI Integrated Coaching Tool', { exact: true })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Open the Live Demo' }).getAttribute('href')).toBe(inquiryDemoPath)
    expect(screen.getByRole('link', { name: 'Explore the Example' }).getAttribute('href')).toBe('/work/inquiry/')
    expect(screen.getByRole('heading', { name: 'From Student Evidence to a PLC Rehearsal' })).toBeTruthy()
    expect(screen.queryByRole('heading', { name: 'More Projects' })).toBeNull()

    rerender(<Portfolio pathname="/work/" />)
    expect(screen.getByRole('link', { name: 'All Work' }).getAttribute('aria-current')).toBe('page')
    expect(screen.getByRole('link', { name: 'From Student Evidence to a PLC Rehearsal' }).getAttribute('href')).toBe('/work/inquiry/')
  })

  it('reuses the card and detail layout for an illustration with no live demo, while excluding it from public routes', () => {
    const examples = [...publishedExamples, illustration]
    const { rerender } = render(<Portfolio pathname="/" examples={examples} />)
    expect(screen.getByRole('heading', { name: 'More Projects' })).toBeTruthy()
    expect(screen.getByRole('link', { name: illustration.title }).getAttribute('href')).toBe('/work/unpublished-layout-fixture/')

    rerender(<Portfolio pathname="/work/" examples={examples} />)
    expect(screen.getByRole('link', { name: illustration.title }).getAttribute('href')).toBe('/work/unpublished-layout-fixture/')
    expect(screen.getByRole('img', { name: 'Two bars of unequal length' })).toBeTruthy()

    rerender(<Portfolio pathname="/work/unpublished-layout-fixture/index.html" examples={examples} />)
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(illustration.title)
    expect(screen.getByRole('img', { name: 'Bars with labeled units' })).toBeTruthy()
    expect(screen.getByText('Scale begins at zero.')).toBeTruthy()
    expect(screen.queryByRole('link', { name: 'Open the Live Workspace' })).toBeNull()
    expect(resolvePortfolioPage('/work/unpublished-layout-fixture/').page).toBe('missing')
    expect(resolvePortfolioPage('/work/unknown-example/').page).toBe('missing')
    rerender(<Portfolio pathname="/work/" />)
    expect(screen.queryByRole('link', { name: illustration.title })).toBeNull()
  })

  it('embeds the shared workspace and sends each architecture arrow to that frame', async () => {
    const user = userEvent.setup()
    const onSignOut = vi.fn()
    render(<Portfolio pathname="/work/inquiry/" onSignOut={onSignOut} />)
    const iframe = screen.getByTitle<HTMLIFrameElement>('Live AI Integrated Coaching Tool')
    expect(iframe.getAttribute('src')).toBe(inquiryEmbedPath)
    expect(screen.getByRole('heading', { name: 'How Feedback Works', level: 3 })).toBeTruthy()
    const jump = screen.getByRole('link', { name: 'Go to Feedback' })
    expect(jump.getAttribute('target')).toBe(iframe.name)
    expect(jump.getAttribute('href')).toBe(inquiryEmbedPath + '#suggestion-title')
    const path = screen.getByRole('list', { name: 'Feedback Request and Response' })
    expect(Array.from(path.querySelectorAll('[data-actor]'), node => node.textContent)).toEqual([
      'Educator', 'Coaching Tool', 'AI Integration', 'Coaching Tool', 'Educator',
    ])
    const source = iframe.contentWindow!
    const postMessage = vi.spyOn(source, 'postMessage')
    try {
      for (const [name, region] of [
        ['Asks for Feedback', 'request-feedback'],
        ['Sends the Draft and Evidence', 'approved-context'],
        ['Returns a Suggestion', 'return-suggestion'],
        ['Shows Feedback for Review', 'review'],
      ]) {
        const arrow = screen.getByRole('link', { name })
        expect(arrow.getAttribute('target')).toBe(iframe.name)
        expect(arrow.getAttribute('href')).toBe(inquiryEmbedPath + '#coaching-activity-' + region)
        await user.hover(arrow)
        expect(postMessage).toHaveBeenLastCalledWith({ type: frameMessage, region }, window.location.origin)
        await user.click(arrow)
        await user.unhover(arrow)
        expect(arrow.hasAttribute('aria-pressed')).toBe(false)
        expect(postMessage).toHaveBeenLastCalledWith({ type: frameMessage, region: null }, window.location.origin)
      }

      const preview = (region: string, active: boolean, origin = window.location.origin, sender: Window = source) =>
        fireEvent(window, new MessageEvent('message', { origin, source: sender, data: { type: framePreviewMessage, region, active, input: 'pointer' } }))
      const related = () => document.querySelector('[data-activity-related]')
      preview('review', true, 'https://other.example')
      preview('review', true, window.location.origin, window)
      preview('unknown', true)
      expect(related()).toBeNull()
      preview('review', true)
      expect(related()?.textContent).toBe('Shows Feedback for Review')
      preview('request-feedback', true)
      preview('review', false)
      expect(related()?.textContent).toBe('Asks for Feedback')
      preview('request-feedback', false)
      expect(related()).toBeNull()

      fireEvent(window, new MessageEvent('message', { origin: 'https://other.example', source, data: sessionLockedMessage }))
      fireEvent(window, new MessageEvent('message', { origin: window.location.origin, source: window, data: sessionLockedMessage }))
      expect(onSignOut).not.toHaveBeenCalled()
      fireEvent(window, new MessageEvent('message', { origin: window.location.origin, source, data: sessionLockedMessage }))
      expect(onSignOut).toHaveBeenCalledOnce()
    } finally {
      postMessage.mockRestore()
    }
  })
})
