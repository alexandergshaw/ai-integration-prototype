import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test } from 'vitest'
import { DiagramDemo } from '../src/components/DiagramDemo'
import { diagramDemoTarget } from '../src/components/diagram-demo-helpers'

type Region = 'source' | 'draft'

afterEach(cleanup)

function Pair({ name, interaction }: { name: string; interaction?: 'select' | 'preview' }) {
  return <DiagramDemo<Region> diagramTitle={`${name} diagram`} viewTitle={`${name} workspace`} interaction={interaction}
    renderDiagram={hotspot => <>
      <button {...hotspot('source')}>Source</button>
      <button {...hotspot('draft')}>Draft</button>
    </>}
    renderView={active => <>
      <span {...diagramDemoTarget<Region>('source', active)}>Source region</span>
      <label {...diagramDemoTarget<Region>('draft', active)}>Draft entry<input /></label>
      <span {...diagramDemoTarget<Region>('draft', active)}>Draft note</span>
    </>} />
}

test('previews the matching regions by pointer and focus independently in each pair', async () => {
  const user = userEvent.setup()
  render(<><Pair name="First" /><Pair name="Second" /></>)
  const diagram = within(screen.getByRole('region', { name: 'First diagram' }))
  const first = screen.getByRole('region', { name: 'First workspace' })
  const second = screen.getByRole('region', { name: 'Second workspace' })
  const highlights = () => [...first.querySelectorAll('[data-diagram-demo-highlight]')].map(node => node.textContent)
  const source = diagram.getByRole('button', { name: 'Source' })
  const draft = diagram.getByRole('button', { name: 'Draft' })

  await user.tab()
  expect(document.activeElement).toBe(source)
  expect(highlights()).toEqual(['Source region'])
  await user.hover(draft)
  expect(highlights()).toEqual(['Draft entry', 'Draft note'])
  expect(second.querySelector('[data-diagram-demo-highlight]')).toBeNull()
  await user.unhover(draft)
  expect(highlights()).toEqual(['Source region'])
  await user.hover(source)
  await user.tab()
  expect(document.activeElement).toBe(draft)
  expect(highlights()).toEqual(['Draft entry', 'Draft note'])
  await user.keyboard('{Escape}')
  expect(highlights()).toEqual([])
  expect(document.activeElement).toBe(draft)
})

test('pins a selection without disabling the view and can clear it without leaving a touch preview', async () => {
  const user = userEvent.setup()
  render(<Pair name="Test" />)
  const draft = screen.getByRole('button', { name: 'Draft' })
  const field = screen.getByRole('textbox')
  const targets = () => document.querySelectorAll('[data-diagram-demo-highlight]')

  fireEvent.pointerOver(draft, { pointerType: 'touch' })
  expect(targets()).toHaveLength(0)
  await user.tab()
  await user.tab()
  await user.keyboard(' ')
  expect(draft.getAttribute('aria-pressed')).toBe('true')
  await user.tab()
  await user.type(field, 'Keep this draft')
  expect((field as HTMLInputElement).value).toBe('Keep this draft')
  expect(targets()).toHaveLength(2)
  await user.tab({ shift: true })
  await user.keyboard('{Enter}')
  expect(draft.getAttribute('aria-pressed')).toBe('false')
  expect(targets()).toHaveLength(0)
})

test('preview mode highlights only during hover, keyboard focus, or a touch hold', async () => {
  const user = userEvent.setup()
  render(<Pair name="Preview" interaction="preview" />)
  const source = screen.getByRole('button', { name: 'Source' })
  const highlights = () => document.querySelectorAll('[data-diagram-demo-highlight]')

  await user.hover(source)
  await user.click(source)
  expect(highlights()).toHaveLength(1)
  expect(source.hasAttribute('aria-pressed')).toBe(false)
  await user.unhover(source)
  expect(highlights()).toHaveLength(0)

  fireEvent.pointerDown(source, { pointerType: 'touch' })
  expect(highlights()).toHaveLength(1)
  fireEvent.pointerUp(source, { pointerType: 'touch' })
  expect(highlights()).toHaveLength(0)

  await user.tab()
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Draft' }))
  expect(highlights()).toHaveLength(2)
  await user.tab()
  expect(highlights()).toHaveLength(0)
})
