import { useEffect, useState } from 'react'

/** Animates a number from 0 to `value`. */
export default function CountUp({ value, duration = 900, delay = 0 }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return setN(value)
    let raf
    let start
    const t = setTimeout(() => {
      const tick = (ts) => {
        start ??= ts
        const p = Math.min(1, (ts - start) / duration)
        setN(Math.round(value * (1 - Math.pow(1 - p, 3))))
        if (p < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }, delay)
    return () => { clearTimeout(t); cancelAnimationFrame(raf) }
  }, [value, duration, delay])
  return n
}
