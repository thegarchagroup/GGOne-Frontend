import { useCallback, useRef } from 'react'

const canHover = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * 3D tilt + cursor spotlight. Writes CSS vars on the element:
 *   --rx / --ry  rotation in deg,  --mx / --my  pointer position in %
 * Spread the returned handlers onto the element.
 */
export function useTilt(max = 10) {
  const frame = useRef(0)

  const onPointerMove = useCallback(
    (e) => {
      if (!canHover()) return
      const el = e.currentTarget
      const r = el.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width
      const y = (e.clientY - r.top) / r.height
      cancelAnimationFrame(frame.current)
      frame.current = requestAnimationFrame(() => {
        el.style.setProperty('--ry', `${(x - 0.5) * max * 2}deg`)
        el.style.setProperty('--rx', `${(0.5 - y) * max * 2}deg`)
        el.style.setProperty('--mx', `${x * 100}%`)
        el.style.setProperty('--my', `${y * 100}%`)
      })
    },
    [max],
  )

  const onPointerLeave = useCallback((e) => {
    cancelAnimationFrame(frame.current)
    const el = e.currentTarget
    el.style.setProperty('--rx', '0deg')
    el.style.setProperty('--ry', '0deg')
  }, [])

  return { onPointerMove, onPointerLeave }
}
