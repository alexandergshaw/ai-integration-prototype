import { useEffect, useId, useRef, useState } from 'react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { frameMessage, httpOrigin, readyMessage } from './diagram-demo-helpers'
import './diagram-demo.css'

type HotspotProps = Pick<ButtonHTMLAttributes<HTMLButtonElement>,
  'type' | 'aria-controls' | 'aria-pressed' | 'onPointerEnter' | 'onPointerLeave' | 'onPointerCancel' | 'onFocus' | 'onBlur' | 'onClick'>
  & { 'data-diagram-demo-hotspot': string; 'data-diagram-demo-active': string | undefined }

type DiagramDemoProps<Region extends string> = {
  diagramTitle: string
  viewTitle: string
  renderDiagram: (hotspot: (region: Region) => HotspotProps) => ReactNode
  renderView: (activeRegion: Region | null) => ReactNode
}

export function DiagramDemo<Region extends string>({ diagramTitle, viewTitle, renderDiagram, renderView }: DiagramDemoProps<Region>) {
  const diagramHeadingId = useId()
  const instructionsId = useId()
  const viewHeadingId = useId()
  const viewId = useId()
  const [hovered, setHovered] = useState<Region | null>(null)
  const [focused, setFocused] = useState<Region | null>(null)
  const [pinned, setPinned] = useState<Region | null>(null)
  const active = hovered ?? focused ?? pinned

  function hotspot(region: Region): HotspotProps {
    const clearHover = () => setHovered(current => current === region ? null : current)
    return {
      type: 'button',
      'aria-controls': viewId,
      'aria-pressed': pinned === region,
      'data-diagram-demo-hotspot': region,
      'data-diagram-demo-active': active === region ? '' : undefined,
      onPointerEnter: event => { if (event.pointerType !== 'touch') setHovered(region) },
      onPointerLeave: clearHover,
      onPointerCancel: clearHover,
      onFocus: event => {
        if (event.currentTarget.matches(':focus-visible')) setHovered(null)
        setFocused(region)
      },
      onBlur: () => setFocused(current => current === region ? null : current),
      onClick: () => {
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
        <h2 id={diagramHeadingId}>{diagramTitle}</h2>
        <p className="diagram-demo__instructions" id={instructionsId}>Hover or focus a step to see where it appears. Select it to keep the highlight.</p>
        {renderDiagram(hotspot)}
      </section>
      <section className="diagram-demo__panel" id={viewId} aria-labelledby={viewHeadingId}>
        <h2 id={viewHeadingId}>{viewTitle}</h2>
        {renderView(active)}
      </section>
    </div>
  </div>
}

function postHighlight(frame: HTMLIFrameElement | null, activeRegion: string | null) {
  const origin = frame && httpOrigin(frame.src)
  if (origin) frame?.contentWindow?.postMessage({ type: frameMessage, region: activeRegion }, origin)
}

export function DiagramDemoFrame({ src, title, activeRegion }: { src: string; title: string; activeRegion: string | null }) {
  const frame = useRef<HTMLIFrameElement>(null)
  useEffect(() => {
    const receiveReady = (event: MessageEvent<unknown>) => {
      const element = frame.current
      if (element && event.source === element.contentWindow && event.origin === httpOrigin(element.src) && event.data === readyMessage) {
        postHighlight(element, activeRegion)
      }
    }
    window.addEventListener('message', receiveReady)
    postHighlight(frame.current, activeRegion)
    return () => window.removeEventListener('message', receiveReady)
  }, [src, activeRegion])
  return <iframe ref={frame} className="diagram-demo__frame" src={src} title={title}
    onLoad={() => postHighlight(frame.current, activeRegion)} />
}

