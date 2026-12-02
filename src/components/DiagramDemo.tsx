import { useEffect, useId, useRef, useState } from 'react'
import type { HTMLAttributes, ReactNode } from 'react'
import { frameMessage, framePreviewMessage, httpOrigin, readyMessage, sessionLockedMessage } from './diagram-demo-helpers'
import type { PreviewInput } from './diagram-demo-helpers'
import './diagram-demo.css'

type PreviewProps = Pick<HTMLAttributes<HTMLElement>,
  'aria-controls' | 'onPointerEnter' | 'onPointerLeave' | 'onPointerDown' | 'onPointerUp' |
  'onPointerCancel' | 'onFocus' | 'onBlur' | 'onClick'>
  & { 'data-diagram-demo-hotspot': string; 'data-diagram-demo-active': string | undefined; 'data-activity-related': string | undefined }
type HotspotProps = PreviewProps & { type: 'button'; 'aria-pressed'?: boolean }

type DiagramDemoProps<Region extends string> = {
  diagramTitle: string
  viewTitle: string
  instructions?: string
  headingLevel?: 'h2' | 'h3'
  interaction?: 'select' | 'preview'
  playbackRegion?: Region | null
  onPreviewChange?: (region: Region | null) => void
  relatedRegion?: Region | null
  renderDiagram: (hotspot: (region: Region, targetIds?: string) => HotspotProps, pinnedRegion: Region | null,
    linkHotspot: (region: Region) => PreviewProps) => ReactNode
  renderView: (activeRegion: Region | null, reveal: boolean) => ReactNode
}

export function DiagramDemo<Region extends string>({
  diagramTitle, viewTitle, instructions, headingLevel: Heading = 'h2', interaction = 'select', relatedRegion, playbackRegion, onPreviewChange, renderDiagram, renderView,
}: DiagramDemoProps<Region>) {
  const diagramHeadingId = useId()
  const instructionsId = useId()
  const viewHeadingId = useId()
  const viewId = useId()
  const [hovered, setHovered] = useState<Region | null>(null)
  const [focused, setFocused] = useState<Region | null>(null)
  const [pinned, setPinned] = useState<Region | null>(null)
  const touchStart = useRef<number | null>(null)
  const previewOnly = interaction === 'preview'
  const fromActivity = hovered === null && relatedRegion != null
  const active = hovered ?? relatedRegion ?? focused ?? (previewOnly ? null : pinned)

  useEffect(() => { onPreviewChange?.(active) }, [active, onPreviewChange])

  function preview(region: Region, targetIds = viewId): PreviewProps {
    const clearHover = () => setHovered(current => current === region ? null : current)
    return {
      'aria-controls': targetIds,
      'data-diagram-demo-hotspot': region,
      'data-diagram-demo-active': (active ?? playbackRegion) === region ? '' : undefined,
      'data-activity-related': fromActivity && active === region ? '' : undefined,
      onPointerEnter: event => { if (event.pointerType !== 'touch') setHovered(region) },
      onPointerLeave: clearHover,
      onPointerDown: previewOnly ? event => {
        setFocused(null)
        touchStart.current = event.pointerType === 'touch' ? performance.now() : null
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
    }
  }
  function linkHotspot(region: Region): PreviewProps {
    return {
      ...preview(region),
      onClick: event => {
        if (event.detail > 0 && touchStart.current !== null && performance.now() - touchStart.current >= 450) event.preventDefault()
        touchStart.current = null
        setHovered(null)
        setFocused(null)
      },
    }
  }
  function hotspot(region: Region, targetIds = viewId): HotspotProps {
    return {
      ...preview(region, targetIds), type: 'button', 'aria-pressed': previewOnly ? undefined : pinned === region,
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
        {renderDiagram(hotspot, pinned, linkHotspot)}
      </section>
      <section className="diagram-demo__panel" id={viewId} aria-labelledby={viewHeadingId}>
        <Heading id={viewHeadingId}>{viewTitle}</Heading>
        {renderView(active, !fromActivity)}
      </section>
    </div>
  </div>
}

function postHighlight(frame: HTMLIFrameElement | null, activeRegion: string | null, reveal: boolean) {
  const origin = frame && httpOrigin(frame.src)
  if (origin) frame?.contentWindow?.postMessage({ type: frameMessage, region: activeRegion, ...(reveal ? {} : { reveal: false }) }, origin)
}

export function DiagramDemoFrame({ src, title, name, activeRegion, reveal = true, onSessionLocked, onActivityPreview }: {
  src: string; title: string; name?: string; activeRegion: string | null; onSessionLocked?: () => void
  reveal?: boolean
  onActivityPreview?: (region: string, input: PreviewInput, active: boolean) => void
}) {
  const frame = useRef<HTMLIFrameElement>(null)
  useEffect(() => {
    const receiveFrameMessage = (event: MessageEvent<unknown>) => {
      const element = frame.current
      if (!element || event.source !== element.contentWindow || event.origin !== httpOrigin(element.src)) return
      if (event.data === readyMessage) postHighlight(element, activeRegion, reveal)
      if (event.data === sessionLockedMessage && event.origin === window.location.origin) onSessionLocked?.()
      const data = event.data
      if (data && typeof data === 'object' && 'type' in data && data.type === framePreviewMessage
        && 'region' in data && typeof data.region === 'string' && 'active' in data && typeof data.active === 'boolean'
        && 'input' in data && (data.input === 'pointer' || data.input === 'focus')) {
        onActivityPreview?.(data.region, data.input, data.active)
      }
    }
    window.addEventListener('message', receiveFrameMessage)
    postHighlight(frame.current, activeRegion, reveal)
    return () => window.removeEventListener('message', receiveFrameMessage)
  }, [src, activeRegion, reveal, onSessionLocked, onActivityPreview])
  return <iframe ref={frame} className="diagram-demo__frame" src={src} title={title} name={name}
    onLoad={() => postHighlight(frame.current, activeRegion, reveal)} />
}

