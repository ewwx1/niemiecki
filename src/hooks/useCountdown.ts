import { useCallback, useEffect, useRef, useState } from 'react'

const TICK_MS = 100

/**
 * Odliczanie oparte na rzeczywistym czasie (performance.now), odporne na
 * nieregularne ticki. `running=false` wstrzymuje licznik (np. podczas informacji zwrotnej).
 */
export function useCountdown(initialMs: number, running: boolean, onExpire: () => void) {
  const [remaining, setRemaining] = useState(initialMs)
  const remainingRef = useRef(initialMs)
  const onExpireRef = useRef(onExpire)
  onExpireRef.current = onExpire

  useEffect(() => {
    if (!running) return
    let last = performance.now()
    const id = window.setInterval(() => {
      const now = performance.now()
      const next = Math.max(0, remainingRef.current - (now - last))
      last = now
      remainingRef.current = next
      setRemaining(next)
      if (next <= 0) {
        window.clearInterval(id)
        onExpireRef.current()
      }
    }, TICK_MS)
    return () => window.clearInterval(id)
  }, [running])

  const add = useCallback((ms: number) => {
    remainingRef.current += ms
    setRemaining(remainingRef.current)
  }, [])

  const reset = useCallback((ms: number) => {
    remainingRef.current = ms
    setRemaining(ms)
  }, [])

  return { remaining, add, reset }
}
