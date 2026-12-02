import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Portfolio } from '../src/portfolio/Portfolio'
import { inquiryDemoPath, publishedExamples, resolvePortfolioPage } from '../src/portfolio/catalog'
import type { PortfolioExample } from '../src/portfolio/catalog'
import { coachingStory } from '../src/portfolio/coaching-story'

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

  it('previews each diagram exchange and opens its read-only moment', async () => {
    const user = userEvent.setup()
    render(<Portfolio pathname="/work/inquiry/" />)
    const player = screen.getByRole('region', { name: 'Coaching Walkthrough' })
    const path = screen.getByRole('list', { name: 'Feedback Request and Response' })
    expect(Array.from(path.querySelectorAll('[data-actor]'), node => node.textContent)).toEqual([
      'Educator', 'Coaching Tool', 'AI Integration', 'Coaching Tool', 'Educator',
    ])
    const before = player.querySelector('.playback-caption')!.textContent
    for (const [i, arrow] of within(path).getAllByRole('link').entries()) {
      await user.hover(arrow)
      expect(player.querySelector('.playback-caption')!.textContent).toBe(coachingStory[i + 1].caption)
      expect(player.querySelectorAll('[data-cue]')).toHaveLength(1)
      await user.unhover(arrow)
      expect(player.querySelector('.playback-caption')!.textContent).toBe(before)
    }
    const feedback = within(path).getByRole('link', { name: 'Returns a Suggestion' })
    await user.click(feedback)
    await user.unhover(feedback)
    expect(player.querySelector('.playback-caption')!.textContent).toBe(coachingStory[3].caption)
    expect(within(player).getByRole('link', { name: /Back to Diagram/ }).getAttribute('href')).toBe('#' + feedback.id)
    expect(path.querySelector('[data-diagram-demo-active]')).toBeNull()
    expect(screen.getByRole('link', { name: 'Open the Live Workspace' }).getAttribute('href')).toBe(inquiryDemoPath)
  })

  it('allows only playback navigation throughout the example and holds its final confirmation', async () => {
    const user = userEvent.setup()
    render(<Portfolio pathname="/work/inquiry/" />)
    const player = screen.getByRole('region', { name: 'Coaching Walkthrough' })
    for (let index = 0; index < coachingStory.length; index++) {
      expect(player.querySelector('input, textarea, select, [contenteditable], iframe, form')).toBeNull()
      expect(within(player).queryByRole('textbox')).toBeNull()
      expect(player.querySelector('.playback-value [aria-hidden]')!.textContent).toBe(coachingStory[index].draft)
      if (index < coachingStory.length - 1) await user.click(within(player).getByRole('button', { name: 'Next Moment' }))
    }
    expect(within(player.querySelector<HTMLElement>('.playback-scene')!).getByText('Educator Confirmed')).toBeTruthy()
    expect(within(player).getByRole('button', { name: 'Replay' })).toBeTruthy()
    await user.click(within(player).getByRole('button', { name: 'Previous Moment' }))
    expect(within(player).getByText('Moment 9 of 10')).toBeTruthy()
  })

  it('freezes partial text on pause and keeps automatic movement out of reduced motion', () => {
    vi.useFakeTimers()
    let visible!: (entries: { isIntersecting: boolean; intersectionRatio: number }[]) => void
    const media = new EventTarget() as EventTarget & { matches: boolean }
    media.matches = false
    vi.stubGlobal('matchMedia', () => media)
    vi.stubGlobal('IntersectionObserver', class {
      constructor(callback: typeof visible) { visible = callback }
      observe() {}
      disconnect() {}
    })
    try {
      render(<Portfolio pathname="/work/inquiry/" />)
      const player = screen.getByRole('region', { name: 'Coaching Walkthrough' })
      const value = () => player.querySelector('.playback-value [aria-hidden]')!.textContent
      act(() => vi.advanceTimersByTime(2400))
      expect(value()).toBe('')
      act(() => visible([{ isIntersecting: true, intersectionRatio: 1 }]))
      act(() => vi.advanceTimersByTime(1300))
      const partial = value()
      expect(partial?.length).toBeGreaterThan(0)
      expect(partial).not.toBe(coachingStory[0].draft)
      act(() => visible([{ isIntersecting: false, intersectionRatio: 0 }]))
      act(() => vi.advanceTimersByTime(8000))
      expect(value()).toBe(partial)
      act(() => visible([{ isIntersecting: true, intersectionRatio: 1 }]))
      const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true)
      fireEvent(document, new Event('visibilitychange'))
      act(() => vi.advanceTimersByTime(8000))
      expect(value()).toBe(partial)
      hidden.mockRestore()
      fireEvent(document, new Event('visibilitychange'))
      fireEvent.click(within(player).getByRole('button', { name: 'Pause' }))
      act(() => vi.advanceTimersByTime(8000))
      expect(value()).toBe(partial)
      fireEvent.click(within(player).getByRole('button', { name: 'Play' }))
      act(() => vi.advanceTimersByTime(6500))
      expect(within(player).getByText('Moment 2 of 10')).toBeTruthy()
      act(() => { media.matches = true; media.dispatchEvent(new Event('change')) })
      act(() => vi.advanceTimersByTime(15000))
      expect(within(player).getByText('Moment 2 of 10')).toBeTruthy()
      expect(within(player).getByRole('button', { name: 'Play' })).toBeTruthy()
    } finally {
      cleanup()
      vi.unstubAllGlobals()
      vi.useRealTimers()
    }
  })
})
