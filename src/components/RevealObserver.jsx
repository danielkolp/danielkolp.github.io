import { useEffect } from 'react'

/**
 * Mounts once near the app root and drives every element tagged with the
 * `reveal` class. New elements (e.g. after a route change) are picked up via a
 * debounced MutationObserver, so individual pages only need to add the class.
 * Honours prefers-reduced-motion by leaving elements untouched (CSS keeps them
 * fully visible in that case).
 */
export default function RevealObserver() {
  useEffect(() => {
    if (typeof window === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const intersection = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            intersection.unobserve(entry.target)
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    )

    let scheduled = false
    const scan = () => {
      scheduled = false
      document.querySelectorAll('.reveal:not(.is-visible)').forEach((el) => intersection.observe(el))
    }
    const schedule = () => {
      if (scheduled) return
      scheduled = true
      requestAnimationFrame(scan)
    }

    schedule()
    const mutation = new MutationObserver(schedule)
    mutation.observe(document.body, { childList: true, subtree: true })

    return () => {
      intersection.disconnect()
      mutation.disconnect()
    }
  }, [])

  return null
}
