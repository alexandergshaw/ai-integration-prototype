import { useEffect, useReducer, useRef, useState } from 'react'
import { coachingStory } from './coaching-story'

const last = coachingStory.length - 1
const motionQuery = '(prefers-reduced-motion: reduce)'
const prefersStill = () => window.matchMedia?.(motionQuery).matches ?? false

interface Position { index: number; elapsed: number; playing: boolean; whole: boolean }
type Command = { type: 'advance'; ms: number } | { type: 'show'; index: number } |
  { type: 'pause' | 'toggle' | 'reduce' }

function transition(position: Position, command: Command): Position {
  switch (command.type) {
    case 'pause': return position.playing ? { ...position, playing: false } : position
    case 'reduce': return { ...position, playing: false, whole: true }
    case 'show': return { index: Math.max(0, Math.min(last, command.index)), elapsed: 0, playing: false, whole: true }
    case 'toggle':
      if (position.index === last) return { index: 0, elapsed: 0, playing: true, whole: false }
      return { ...position, playing: !position.playing }
    case 'advance': {
      if (!position.playing) return position
      const elapsed = position.elapsed + command.ms
      if (elapsed < coachingStory[position.index].duration) return { ...position, elapsed }
      const index = Math.min(position.index + 1, last)
      return { index, elapsed: 0, whole: false, playing: index < last }
    }
  }
}

export function useCoachingPlayback(inspecting: boolean) {
  const player = useRef<HTMLDivElement>(null)
  const [reduced, setReduced] = useState(prefersStill)
  const [inView, setInView] = useState(false)
  const [foreground, setForeground] = useState(() => !document.hidden)
  const [position, send] = useReducer(transition, null, (): Position => ({
    index: 0, elapsed: 0, playing: !prefersStill() && typeof IntersectionObserver !== 'undefined', whole: prefersStill() || typeof IntersectionObserver === 'undefined',
  }))
  useEffect(() => {
    const media = window.matchMedia?.(motionQuery)
    const changed = () => {
      setReduced(!!media?.matches)
      if (media?.matches) send({ type: 'reduce' })
    }
    media?.addEventListener('change', changed)
    const visibility = () => setForeground(!document.hidden)
    document.addEventListener('visibilitychange', visibility)
    const observer = typeof IntersectionObserver === 'undefined' ? undefined :
      new IntersectionObserver(([entry]) => setInView(entry.isIntersecting && entry.intersectionRatio >= 0.15), { threshold: 0.15 })
    if (observer && player.current) observer.observe(player.current)
    else setInView(true)
    return () => {
      observer?.disconnect()
      document.removeEventListener('visibilitychange', visibility)
      media?.removeEventListener('change', changed)
    }
  }, [])

  const running = position.playing && inView && foreground && !inspecting
  useEffect(() => {
    if (!running) return
    let previous = performance.now()
    const timer = window.setInterval(() => {
      const now = performance.now()
      if (!document.hidden) send({ type: 'advance', ms: Math.min(now - previous, 250) })
      previous = now
    }, 100)
    return () => window.clearInterval(timer)
  }, [running])
  return { player, position, reduced, running, send }
}
