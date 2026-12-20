// Shared, render-free scroll/pointer state read by the 3D scene every frame.
// Keeping it outside React avoids re-rendering the page on every scroll tick.
export const scrollState = {
  y: 0,
  progress: 0,
  velocity: 0,
  pointerX: 0,
  pointerY: 0,
  orbit: 0,
  section: 0,
}

let started = false

export function initScrollTracking() {
  if (started) return () => {}
  started = true

  let lastY = window.scrollY
  let lastT = performance.now()

  const onScroll = () => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
    const y = window.scrollY
    const now = performance.now()
    const dt = Math.max(16, now - lastT)
    scrollState.velocity = (y - lastY) / dt
    scrollState.y = y
    scrollState.progress = Math.min(1, Math.max(0, y / max))
    lastY = y
    lastT = now
  }

  const onPointer = (event) => {
    scrollState.pointerX = (event.clientX / window.innerWidth) * 2 - 1
    scrollState.pointerY = (event.clientY / window.innerHeight) * 2 - 1
  }

  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('pointermove', onPointer, { passive: true })
  onScroll()

  return () => {
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('pointermove', onPointer)
    started = false
  }
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches
