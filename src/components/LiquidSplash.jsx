import { useEffect, useRef } from 'react'

const MAX_ACTIVE = 8
const TAU = Math.PI * 2

/**
 * A global liquid splash that fires on any left-click anywhere on the page. One
 * delegated pointerup listener spawns a tiny orange "plip" — a quick central
 * pop and a couple of small crisp droplets that flick out a very short distance
 * and fall. A micro feedback cue, not a big expanding ring. Droplets are
 * imperative DOM (no React churn), self-removing, and capped. No-op under
 * reduced motion.
 */
export default function LiquidSplash() {
  const layerRef = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const layer = layerRef.current
    if (!layer) return

    const active = []

    const retire = (node) => {
      const index = active.indexOf(node)
      if (index !== -1) active.splice(index, 1)
      node.remove()
    }

    const spawn = (x, y) => {
      const splash = document.createElement('div')
      splash.className = 'liquid-splash'
      splash.style.left = `${x}px`
      splash.style.top = `${y}px`

      // Parts are appended directly (no goo wrapper): these elements are only a
      // few px, and the shared #liquid-goo filter — a 9px blur + hard alpha
      // threshold over a zero-size box — erased them entirely. Crisp small
      // droplets read better at this scale anyway.

      // Central pop: the point of impact, a quick little plip. Colour comes
      // from the accent token in CSS, so it follows the theme.
      const core = document.createElement('span')
      core.className = 'liquid-splash__core'
      splash.appendChild(core)

      // A couple of tiny droplets flicking out a very short distance, then
      // falling — just enough to register as liquid, nothing more.
      const count = 3 + Math.floor(Math.random() * 2) // 3-4
      for (let i = 0; i < count; i += 1) {
        const drop = document.createElement('span')
        drop.className =
          i % 3 === 0 ? 'liquid-splash__drop liquid-splash__drop--thin' : 'liquid-splash__drop'
        const size = 3 + Math.random() * 3 // 3-6px
        const angle = (i / count) * TAU + (Math.random() - 0.5) * 0.6
        const dist = 8 + Math.random() * 9 // 8-17px — a very tight splash
        const dx = Math.cos(angle) * dist
        const dy = Math.abs(Math.sin(angle)) * dist * 0.5 + 7 // gentle gravity
        const peak = -(Math.abs(Math.sin(angle)) * dist * 0.7 + 4) // small arc up
        drop.style.width = `${size}px`
        drop.style.height = `${size}px`
        drop.style.setProperty('--dx', `${dx.toFixed(1)}px`)
        drop.style.setProperty('--dy', `${dy.toFixed(1)}px`)
        drop.style.setProperty('--peak', `${peak.toFixed(1)}px`)
        drop.style.setProperty('--drop-dur', `${(0.32 + Math.random() * 0.14).toFixed(2)}s`)
        splash.appendChild(drop)
      }

      layer.appendChild(splash)

      active.push(splash)
      while (active.length > MAX_ACTIVE) retire(active[0])

      // Clean up once the slowest droplet (~0.46s) has finished.
      window.setTimeout(() => retire(splash), 540)
    }

    const onPointerUp = (event) => {
      if (event.button != null && event.button !== 0) return
      spawn(event.clientX, event.clientY)
    }

    document.addEventListener('pointerup', onPointerUp)
    return () => {
      document.removeEventListener('pointerup', onPointerUp)
      active.splice(0).forEach((node) => node.remove())
    }
  }, [])

  return <div ref={layerRef} className="liquid-splash-layer" aria-hidden="true" />
}
