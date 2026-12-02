import { useEffect, useId, useRef, useState } from 'react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { frameMessage, httpOrigin, readyMessage, sessionLockedMessage } from './diagram-demo-helpers'
import './diagram-demo.css'

type HotspotProps = Pick<ButtonHTMLAttributes<HTMLButtonElement>,
  'type' | 'aria-controls' | 'aria-pressed' | 'onPointerEnter' | 'onPointerLeave' | 'onPointerDown' | 'onPointerUp' |
  'onPointerCancel' | 'onFocus' | 'onBlur' | 'onClick'>
  & { 'data-diagram-demo-hotspot': string; 'data-diagram-demo-active': string | undefined }

type DiagramDemoProps<Region extends string> = {
  diagramTitle: string
  viewTitle: string
  instructions?: string
  headingLevel?: 'h2' | 'h3'
  interaction?: 'select' | 'preview'
  renderDiagram: (hotspot: (region: Region, targetIds?: string) => HotspotProps, pinnedRegion: Region | null) => ReactNode
  renderView: (activeRegion: Region | null) => ReactNode
}

export function DiagramDemo<Region extends string>({
  diagramTitle, viewTitle, instructions, headingLevel: Heading = 'h2', interaction = 'select', renderDiagram, renderView,
}: DiagramDemoProps<Region>) {
  const diagramHeadingId = useId()
  const instructionsId = useId()
  const viewHeadingId = useId()
  const viewId = useId()
  const [hovered, setHovered] = useState<Region | null>(null)
  const [focused, setFocused] = useState<Region | null>(null)
  const [pinned, setPinned] = useState<Region | null>(null)
  const previewOnly = interaction === 'preview'
  const active = hovered ?? focused ?? (previewOnly ? null : pinned)

  function hotspot(region: Region, targetIds = viewId): HotspotProps {
    const clearHover = () => setHovered(current => current === region ? null : current)
    return {
      type: 'button',
      'aria-controls': targetIds,
      'aria-pressed': previewOnly ? undefined : pinned === region,
      'data-diagram-demo-hotspot': region,
      'data-diagram-demo-active': active === region ? '' : undefined,
      onPointerEnter: event => { if (event.pointerType !== 'touch') setHovered(region) },
      onPointerLeave: clearHover,
      onPointerDown: previewOnly ? event => {
        setFocused(null)
        if (event.pointerType === 'touch') setHovered(region)
      } : undefined,
      onPointerUp: previewOnly ? event => { if (event.pointerType === 'touch') clearHover() } : undefined,
      onPointerCancel: clearHover,
      onFocus: event => {
        const keyboardFocus = event.currentTarget.matches(':focus-visible')
        if (previewOnly && !keyboardFocus) return
        if (keyboardFocus) setHovered(null)
        setFocused(region)
      },
      onBlur: () => setFocused(current => current === region ? null : current),
      onClick: event => {
        if (previewOnly) {
          if (event.detail > 0) setFocused(null)
          return
        }
        setFocused(null)
        setPinned(current => current === region ? null : region)
      },
    }
  }

  return <div className="diagram-demo" onKeyDown={event => {
    if (event.key !== 'Escape' || active === null || event.defaultPrevented) return
    setHovered(null)
    setFocused(null)
    setPinned(null)
  }}>
    <div className="diagram-demo__grid">
      <section className="diagram-demo__panel" aria-labelledby={diagramHeadingId} aria-describedby={instructionsId}>
        <Heading id={diagramHeadingId}>{diagramTitle}</Heading>
        <p className="diagram-demo__instructions" id={instructionsId}>{instructions ?? (previewOnly
          ? 'Hover, tab to, or touch and hold a node or arrow to preview its matching app region.'
          : 'Hover or focus a step to see where it appears. Select it to keep the highlight.')}</p>
        {renderDiagram(hotspot, pinned)}
      </section>
      <section className="diagram-demo__panel" id={viewId} aria-labelledby={viewHeadingId}>
        <Heading id={viewHeadingId}>{viewTitle}</Heading>
        {renderView(active)}
      </section>
    </div>
  </div>
}

function postHighlight(frame: HTMLIFrameElement | null, activeRegion: string | null) {
  const origin = frame && httpOrigin(frame.src)
  if (origin) frame?.contentWindow?.postMessage({ type: frameMessage, region: activeRegion }, origin)
}

export function DiagramDemoFrame({ src, title, name, activeRegion, onSessionLocked }: {
  src: string; title: string; name?: string; activeRegion: string | null; onSessionLocked?: () => void
}) {
  const frame = useRef<HTMLIFrameElement>(null)
  useEffect(() => {
    const receiveFrameMessage = (event: MessageEvent<unknown>) => {
      const element = frame.current
      if (!element || event.source !== element.contentWindow || event.origin !== httpOrigin(element.src)) return
      if (event.data === readyMessage) postHighlight(element, activeRegion)
      if (event.data === sessionLockedMessage && event.origin === window.location.origin) onSessionLocked?.()
    }
    window.addEventListener('message', receiveFrameMessage)
    postHighlight(frame.current, activeRegion)
    return () => window.removeEventListener('message', receiveFrameMessage)
  }, [src, activeRegion, onSessionLocked])
  return <iframe ref={frame} className="diagram-demo__frame" src={src} title={title} name={name}
    onLoad={() => postHighlight(frame.current, activeRegion)} />
}

