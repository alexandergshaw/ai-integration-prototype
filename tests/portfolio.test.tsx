import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Portfolio } from '../src/portfolio/Portfolio'
import { inquiryDemoPath, publishedExamples, resolvePortfolioPage } from '../src/portfolio/catalog'
import type { PortfolioExample } from '../src/portfolio/catalog'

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

describe('Instructional practice portfolio', () => {
  it('links from the home and work index to the example and preserves direct access to the gated workspace', () => {
    const { rerender } = render(<Portfolio pathname="/" />)
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Selected work for instructional practice')
    expect(screen.getByRole('link', { name: 'Open Inquiry workspace' }).getAttribute('href')).toBe(inquiryDemoPath)
    expect(screen.getByRole('link', { name: 'From student evidence to a PLC rehearsal' }).getAttribute('href')).toBe('/work/inquiry/')

    rerender(<Portfolio pathname="/work/" />)
    expect(screen.getByRole('link', { name: 'All work' }).getAttribute('aria-current')).toBe('page')
    expect(screen.getByRole('link', { name: 'From student evidence to a PLC rehearsal' }).getAttribute('href')).toBe('/work/inquiry/')
  })

  it('reuses the card and detail layout for an illustration with no live demo, while excluding it from public routes', () => {
    const examples = [...publishedExamples, illustration]
    const { rerender } = render(<Portfolio pathname="/work/" examples={examples} />)
    expect(screen.getByRole('link', { name: illustration.title }).getAttribute('href')).toBe('/work/unpublished-layout-fixture/')
    expect(screen.getByRole('img', { name: 'Two bars of unequal length' })).toBeTruthy()

    rerender(<Portfolio pathname="/work/unpublished-layout-fixture/index.html" examples={examples} />)
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(illustration.title)
    expect(screen.getByRole('img', { name: 'Bars with labeled units' })).toBeTruthy()
    expect(screen.getByText('Scale begins at zero.')).toBeTruthy()
    expect(screen.queryByRole('link', { name: 'Open the live workspace' })).toBeNull()
    expect(resolvePortfolioPage('/work/unpublished-layout-fixture/').page).toBe('missing')
    expect(resolvePortfolioPage('/work/unknown-example/').page).toBe('missing')
    rerender(<Portfolio pathname="/work/" />)
    expect(screen.queryByRole('link', { name: illustration.title })).toBeNull()
  })

  it('lets visitors use, edit, confirm, and restore a sample interpretation without calling the model', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch')
    const user = userEvent.setup()
    render(<Portfolio pathname="/work/inquiry/" />)
    const draft = screen.getByRole<HTMLInputElement>('textbox', { name: 'Your interpretation draft' })
    await user.clear(draft)
    await user.type(draft, 'My evidence is the labeled grid.')
    const authored = draft.value
    const keep = screen.getByRole('button', { name: 'Keep my interpretation' })
    await user.click(keep)
    expect(draft.value).toBe(authored)
    await user.click(screen.getByRole('button', { name: 'Use as draft' }))
    expect(draft.value).not.toBe(authored)
    expect(screen.getByRole('status').textContent).toBe('')
    await user.type(draft, ' Ask for a drawing.')
    await user.click(screen.getByRole('button', { name: 'Confirm interpretation' }))
    expect(screen.getByRole('status').textContent).toMatch(/confirmed/)
    await user.click(keep)
    expect(draft.value).toBe(authored)
    expect(screen.getByRole('status').textContent).toBe('Your interpretation was kept.')
    expect(fetch).not.toHaveBeenCalled()
  })
})
