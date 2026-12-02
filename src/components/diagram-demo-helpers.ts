import { useEffect, useState } from 'react'

export const frameMessage = 'inquiry:diagram-demo:highlight'
export const readyMessage = 'inquiry:diagram-demo:ready'
export const sessionLockedMessage = 'inquiry:diagram-demo:session-locked'

export function diagramDemoTarget<Region extends string>(region: Region, active: Region | null) {
  return { 'data-diagram-demo-target': region, 'data-diagram-demo-highlight': active === region ? '' : undefined }
}

export function httpOrigin(url: string) {
  if (!URL.canParse(url)) return null
  const target = new URL(url)
  return target.protocol === 'https:' || target.protocol === 'http:' ? target.origin : null
}

export function useDiagramDemoFrameHighlight<Region extends string>(parentOrigin: string, isRegion: (value: unknown) => value is Region) {
  const [active, setActive] = useState<Region | null>(null)
  useEffect(() => {
    if (window.parent === window || httpOrigin(parentOrigin) !== parentOrigin) return
    const receive = (event: MessageEvent<unknown>) => {
      if (event.origin !== parentOrigin || event.source !== window.parent) return
      const data = event.data
      if (!data || typeof data !== 'object' || !('type' in data) || data.type !== frameMessage || !('region' in data)) return
      if (data.region === null || isRegion(data.region)) setActive(data.region)
    }
    window.addEventListener('message', receive)
    window.parent.postMessage(readyMessage, parentOrigin)
    return () => window.removeEventListener('message', receive)
  }, [parentOrigin, isRegion])
  return active
}
