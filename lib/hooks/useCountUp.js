import { useEffect, useRef, useState } from 'react'

// Animate a number from 0 → `value` once the element scrolls into view.
// Handles numeric strings ("75"), suffixes ("23+", "24hr") and plain
// numbers. Used by the homepage stats strip so each stat counts up
// when it enters the viewport rather than appearing as a static
// number.
//
// Returns [ref, display] — attach `ref` to the element you want to
// watch, and render `display` as the animated value.
export function useCountUp(value, { duration = 1400, suffix = '', once = true } = {}) {
  const ref = useRef(null)
  const [display, setDisplay] = useState(suffix ? `0${suffix}` : '0')
  const started = useRef(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    // Pull the leading number out of the value (e.g. "75" from 75,
    // "23+" -> 23, "24hr" -> 24). Non-numeric prefixes count as 0.
    const match = String(value).match(/^-?\d+/)
    const target = match ? parseInt(match[0], 10) : 0
    const tail = match ? String(value).slice(match[0].length) : String(value)

    const startAnim = () => {
      if (started.current && once) return
      started.current = true
      const t0 = performance.now()
      const step = (now) => {
        const p = Math.min((now - t0) / duration, 1)
        // easeOutCubic for a natural deceleration
        const eased = 1 - Math.pow(1 - p, 3)
        const cur = Math.round(target * eased)
        setDisplay(tail ? `${cur}${tail}` : `${cur}`)
        if (p < 1) requestAnimationFrame(step)
      }
      requestAnimationFrame(step)
    }

    // Use IntersectionObserver to trigger on scroll into view, with
    // a fallback to immediate run for old browsers.
    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          startAnim()
          if (once) obs.disconnect()
        }
      }, { threshold: 0.4 })
      obs.observe(el)
      return () => obs.disconnect()
    }
    startAnim()
  }, [value, duration, suffix, once])

  return [ref, display]
}
