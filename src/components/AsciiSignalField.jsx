import { useEffect, useRef } from 'react'
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'motion/react'

const TAU = Math.PI * 2
const TRANSITION_MS = 780

const ZONES = {
  intro: {
    chars: ['.', ':', '+', '/'],
    occupancy: 0.16,
    pace: 0.00012,
    neutral: 0.07,
    orange: 0.11,
    cyan: 0.07,
    orangeShare: 0.24,
    cyanShare: 0.06,
  },
  capability: {
    chars: ['.', '0', '1', '+'],
    occupancy: 0.075,
    pace: 0.00004,
    neutral: 0.026,
    orange: 0.04,
    cyan: 0.025,
    orangeShare: 0.06,
    cyanShare: 0.02,
  },
  work: {
    chars: ['.', '[', ']', '/'],
    occupancy: 0.03,
    pace: 0,
    neutral: 0.018,
    orange: 0.018,
    cyan: 0.018,
    orangeShare: 0,
    cyanShare: 0,
  },
  experiments: {
    chars: ['.', '+', '=', '{', '}', '<', '>'],
    occupancy: 0.135,
    pace: 0,
    neutral: 0.036,
    orange: 0.05,
    cyan: 0.065,
    orangeShare: 0.1,
    cyanShare: 0.22,
  },
  about: {
    chars: ['.', ':', '-', '/'],
    occupancy: 0.06,
    pace: 0.000025,
    neutral: 0.026,
    orange: 0.038,
    cyan: 0.02,
    orangeShare: 0.05,
    cyanShare: 0.01,
  },
  contact: {
    chars: ['.', '>', '/', '+'],
    occupancy: 0.105,
    pace: 0.000055,
    neutral: 0.04,
    orange: 0.075,
    cyan: 0.04,
    orangeShare: 0.2,
    cyanShare: 0.04,
  },
}

function clamp(value, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value))
}

function lerp(from, to, amount) {
  return from + (to - from) * amount
}

function smoothstep(from, to, value) {
  const amount = clamp((value - from) / (to - from))
  return amount * amount * (3 - 2 * amount)
}

function easeOut(value) {
  return 1 - Math.pow(1 - clamp(value), 3)
}

function hash(column, row, salt = 0) {
  const value = Math.sin(column * 127.1 + row * 311.7 + salt * 74.7) * 43758.5453
  return value - Math.floor(value)
}

function gaussian(value, center, spread) {
  const distance = (value - center) / spread
  return Math.exp(-(distance * distance))
}

function samplePattern(zoneName, x, y, aspect, phase, introFocusX = 0.76) {
  const grain = 0.5 + 0.5 * Math.sin((x * 5.7 + y * 7.9) * TAU + phase)

  if (zoneName === 'intro') {
    const dx = (x - introFocusX) * aspect
    const dy = y - 0.5
    const radius = Math.hypot(dx, dy)
    const angle = Math.atan2(dy, dx)
    const orbit = gaussian(radius, 0.29 + Math.sin(angle * 3 + phase) * 0.018, 0.082)
    const wake = smoothstep(0.48, 0.98, x) * (0.28 + grain * 0.42)
    return clamp(orbit * 0.92 + wake * 0.34)
  }

  if (zoneName === 'capability') {
    const edge = smoothstep(0.16, 0.49, Math.abs(x - 0.5))
    const diagonal = 0.5 + 0.5 * Math.sin((x * 1.2 + y) * 14 + phase)
    return clamp(edge * (0.2 + diagonal * 0.62))
  }

  if (zoneName === 'work') {
    const gutter = smoothstep(0.29, 0.49, Math.abs(x - 0.5))
    return clamp(gutter * (0.34 + grain * 0.34))
  }

  if (zoneName === 'experiments') {
    const bands = Math.max(gaussian(y, 0.2, 0.11), gaussian(y, 0.82, 0.12))
    const signal = 0.5 + 0.5 * Math.sin(x * 18 - y * 8 + phase)
    return clamp(bands * (0.38 + signal * 0.62))
  }

  if (zoneName === 'about') {
    const edge = smoothstep(0.19, 0.48, Math.abs(x - 0.5))
    const contour = 0.5 + 0.5 * Math.sin((x * 3.2 - y * 4.4) * TAU + phase)
    return clamp(edge * (0.24 + contour * 0.48))
  }

  const diagonal = gaussian(y, 0.8 - x * 0.48, 0.17)
  const corner = gaussian(x, 0.18, 0.24) * gaussian(y, 0.78, 0.3)
  return clamp(diagonal * (0.42 + grain * 0.5) + corner * 0.34)
}

function parseColor(value, fallback) {
  const channels = value.trim().split(/\s+/).map(Number)
  return channels.length === 3 && channels.every(Number.isFinite) ? channels : fallback
}

function rgba(channels, alpha) {
  return `rgba(${channels[0]}, ${channels[1]}, ${channels[2]}, ${alpha.toFixed(3)})`
}

function rectDistance(x, y, rect) {
  const dx = Math.max(rect.left - x, 0, x - rect.right)
  const dy = Math.max(rect.top - y, 0, y - rect.bottom)
  return Math.hypot(dx, dy)
}

export default function AsciiSignalField() {
  const canvasRef = useRef(null)
  const reducedMotion = useReducedMotion()
  const pointerX = useMotionValue(-2000)
  const pointerY = useMotionValue(-2000)
  const smoothPointerX = useSpring(pointerX, { stiffness: 160, damping: 28, mass: 0.72 })
  const smoothPointerY = useSpring(pointerY, { stiffness: 160, damping: 28, mass: 0.72 })
  const { scrollYProgress } = useScroll()
  const smoothScroll = useSpring(scrollYProgress, { stiffness: 72, damping: 28, mass: 0.8 })

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d', { alpha: true })
    if (!canvas || !context) return undefined

    let width = 0
    let height = 0
    let cellSize = 20
    let frameId = null
    let animationTimerId = null
    let resizeTimerId = null
    let measureFrameId = null
    let needsMeasure = false
    let isAlive = true
    let isVisible = !document.hidden
    let quietRects = []
    let quietHoles = []
    let palette = null
    let activeZone = 'intro'
    let transition = { from: 'intro', to: 'intro', startedAt: performance.now() }
    const ratios = new Map()
    const pointer = {
      active: false,
      hasPosition: false,
      lastX: 0,
      lastY: 0,
      lastTime: 0,
      energy: 0,
    }
    const coarsePointer = window.matchMedia('(pointer: coarse)').matches

    const readPalette = () => {
      const styles = getComputedStyle(document.documentElement)
      palette = {
        neutral: parseColor(styles.getPropertyValue('--color-text-secondary'), [103, 82, 62]),
        orange: parseColor(styles.getPropertyValue('--color-accent'), [255, 106, 0]),
        cyan: parseColor(styles.getPropertyValue('--color-accent-secondary'), [0, 154, 209]),
      }
    }

    const measureQuietZones = () => {
      const compact = width < 768
      quietRects = Array.from(document.querySelectorAll('[data-ascii-quiet]')).map((element) => {
        const bounds = element.getBoundingClientRect()
        const kind = element.dataset.asciiQuiet
        const padding = kind === 'hero' ? (compact ? 26 : 54) : kind === 'surface' ? 16 : compact ? 22 : 38

        return {
          left: bounds.left - padding,
          right: bounds.right + padding,
          top: bounds.top - padding,
          bottom: bounds.bottom + padding,
          feather: compact ? 22 : 34,
        }
      })

      quietHoles = Array.from(document.querySelectorAll('[data-ascii-hole]')).map((element) => {
        const bounds = element.getBoundingClientRect()
        const baseRadius = Math.min(bounds.width, bounds.height) * (compact ? 0.29 : 0.32)
        return {
          x: bounds.left + bounds.width / 2,
          y: bounds.top + bounds.height / 2,
          radius: baseRadius,
          feather: compact ? 58 : 82,
        }
      })
    }

    const scheduleMeasure = () => {
      needsMeasure = true
      if (!reducedMotion || measureFrameId !== null) return
      measureFrameId = requestAnimationFrame(() => {
        measureFrameId = null
        measureQuietZones()
        needsMeasure = false
        render(performance.now())
      })
    }

    const maskAt = (x, y) => {
      let mask = smoothstep(88, 124, y)

      for (const rect of quietRects) {
        const distance = rectDistance(x, y, rect)
        mask *= smoothstep(0, rect.feather, distance)
        if (mask < 0.01) return 0
      }

      for (const hole of quietHoles) {
        const distance = Math.hypot(x - hole.x, y - hole.y)
        mask *= smoothstep(hole.radius, hole.radius + hole.feather, distance)
        if (mask < 0.01) return 0
      }

      return mask
    }

    const resize = () => {
      const viewport = window.visualViewport
      const nextWidth = Math.round(viewport?.width ?? window.innerWidth)
      const nextHeight = Math.round(viewport?.height ?? window.innerHeight)
      const pixelRatio = 1

      if (nextWidth === width && nextHeight === height) {
        measureQuietZones()
        return
      }

      width = nextWidth
      height = nextHeight
      cellSize = width < 600 ? 24 : width < 980 ? 22 : 20
      canvas.width = Math.round(width * pixelRatio)
      canvas.height = Math.round(height * pixelRatio)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
      measureQuietZones()
    }

    const setZone = (nextZone) => {
      if (!ZONES[nextZone] || nextZone === activeZone) return
      activeZone = nextZone
      transition = {
        from: transition.to,
        to: nextZone,
        startedAt: performance.now(),
      }
      if (reducedMotion) render(performance.now())
    }

    const chooseZone = () => {
      let nextZone = activeZone
      let bestScore = -Infinity

      for (const [element, ratio] of ratios) {
        if (ratio <= 0) continue
        const bounds = element.getBoundingClientRect()
        const centerDistance = Math.abs(bounds.top + bounds.height / 2 - height / 2) / Math.max(height, 1)
        const score = ratio - centerDistance * 0.16
        if (score > bestScore) {
          bestScore = score
          nextZone = element.dataset.asciiZone
        }
      }

      setZone(nextZone)
    }

    const render = (now) => {
      if (needsMeasure) {
        measureQuietZones()
        needsMeasure = false
      }
      context.clearRect(0, 0, width, height)
      if (width < 420 || !palette) return

      const elapsed = reducedMotion ? 0 : now
      const mix = reducedMotion ? 1 : easeOut((now - transition.startedAt) / TRANSITION_MS)
      const fromName = transition.from
      const toName = transition.to
      const from = ZONES[fromName]
      const to = ZONES[toName]
      const aspect = width / Math.max(height, 1)
      const scroll = smoothScroll.get()
      const phaseFrom = elapsed * from.pace + scroll * 1.8
      const phaseTo = elapsed * to.pace + scroll * 1.8
      const densityScale = width < 600 ? 0.46 : width < 768 ? 0.64 : width < 980 ? 0.78 : 1
      const alphaScale = width < 600 ? 0.64 : width < 768 ? 0.68 : width < 980 ? 0.82 : 1
      const columns = Math.ceil(width / cellSize) + 1
      const rows = Math.ceil(height / cellSize) + 1
      const fontSize = width < 600 ? 9 : width < 980 ? 10 : 11
      const pointerPositionX = smoothPointerX.get()
      const pointerPositionY = smoothPointerY.get()
      const pointerRadius = width < 980 ? 128 : 176
      const introFocusX = width < 980 ? 0.5 : 0.76

      context.font = `500 ${fontSize}px "IBM Plex Mono", "Courier New", Courier, monospace`
      context.textAlign = 'center'
      context.textBaseline = 'middle'

      for (let row = 0; row < rows; row += 1) {
        for (let column = 0; column < columns; column += 1) {
          const seed = hash(column, row)
          const jitterX = (hash(column, row, 1) - 0.5) * cellSize * 0.24
          const jitterY = (hash(column, row, 2) - 0.5) * cellSize * 0.18
          const x = column * cellSize + cellSize / 2 + jitterX
          const y = row * cellSize + cellSize / 2 + jitterY
          const normalizedX = x / Math.max(width, 1)
          const normalizedY = y / Math.max(height, 1)
          const fromStrength = samplePattern(fromName, normalizedX, normalizedY, aspect, phaseFrom, introFocusX)
          const toStrength = samplePattern(toName, normalizedX, normalizedY, aspect, phaseTo, introFocusX)
          let strength = lerp(fromStrength, toStrength, mix)

          if (width < 768) {
            const boundaryBands = Math.max(gaussian(normalizedY, 0.1, 0.12), gaussian(normalizedY, 0.9, 0.12))
            const heroCluster = gaussian(normalizedX, 0.83, 0.28) * gaussian(normalizedY, 0.24, 0.24)
            strength *= toName === 'intro' ? heroCluster : boundaryBands
          }

          const occupancy = lerp(from.occupancy, to.occupancy, mix) * densityScale
          if (seed > occupancy * (0.58 + strength * 1.05)) continue

          const quietMask = maskAt(x, y)
          if (quietMask <= 0.01) continue

          const pointerDistance = Math.hypot(x - pointerPositionX, y - pointerPositionY)
          const pointerZone = toName === 'intro' || toName === 'experiments'
          const pointerInfluence = pointerZone && pointer.active && !coarsePointer && !reducedMotion
            ? gaussian(pointerDistance, 0, pointerRadius) * pointer.energy
            : 0
          const colorSeed = hash(column, row, 3)
          const orangeShare = lerp(from.orangeShare, to.orangeShare, mix)
          const cyanShare = lerp(from.cyanShare, to.cyanShare, mix)
          let colorName = colorSeed < cyanShare ? 'cyan' : colorSeed < cyanShare + orangeShare ? 'orange' : 'neutral'

          if (pointerInfluence > 0.08 && hash(column, row, 4) > 0.58) colorName = 'cyan'

          const baseAlpha = lerp(from[colorName], to[colorName], mix)
          const alpha = baseAlpha * alphaScale * quietMask * (0.5 + strength * 0.72 + pointerInfluence * 0.25)
          if (alpha < 0.008) continue

          const chars = mix < 0.5 ? from.chars : to.chars
          const character = chars[Math.floor(hash(column, row, 5) * chars.length)]
          const push = pointerInfluence * 2
          const offsetX = pointerDistance > 0 ? ((x - pointerPositionX) / pointerDistance) * push : 0
          const offsetY = pointerDistance > 0 ? ((y - pointerPositionY) / pointerDistance) * push : 0

          context.fillStyle = rgba(palette[colorName], alpha)
          context.fillText(character, x + offsetX, y + offsetY)
        }
      }

      pointer.energy *= 0.92
    }

    const scheduleAnimation = () => {
      if (frameId !== null || animationTimerId !== null || reducedMotion || !isVisible || !isAlive) return
      const frameInterval = width < 768 ? 100 : 66
      animationTimerId = window.setTimeout(() => {
        animationTimerId = null
        if (!isVisible || !isAlive) return
        frameId = requestAnimationFrame(tick)
      }, frameInterval)
    }

    const tick = (now) => {
      frameId = null
      render(now)
      scheduleAnimation()
    }

    const onPointerMove = (event) => {
      if (coarsePointer || reducedMotion) return
      const now = performance.now()

      if (pointer.hasPosition) {
        const distance = Math.hypot(event.clientX - pointer.lastX, event.clientY - pointer.lastY)
        const elapsedTime = Math.max(now - pointer.lastTime, 16)
        pointer.energy = Math.min(0.55, 0.14 + (distance / elapsedTime) * 0.38)
      } else {
        pointer.energy = 0.18
        pointer.hasPosition = true
      }

      pointer.active = true
      pointer.lastX = event.clientX
      pointer.lastY = event.clientY
      pointer.lastTime = now
      pointerX.set(event.clientX)
      pointerY.set(event.clientY)
    }

    const onPointerLeave = () => {
      pointer.active = false
      pointer.energy = 0
      pointer.hasPosition = false
      pointerX.set(-2000)
      pointerY.set(-2000)
    }

    const onVisibilityChange = () => {
      isVisible = !document.hidden
      if (!isVisible && frameId !== null) {
        cancelAnimationFrame(frameId)
        frameId = null
      }
      if (!isVisible && animationTimerId !== null) {
        clearTimeout(animationTimerId)
        animationTimerId = null
      } else if (isVisible) {
        scheduleAnimation()
        if (reducedMotion) render(performance.now())
      }
    }

    const onResize = () => {
      if (resizeTimerId !== null) clearTimeout(resizeTimerId)
      resizeTimerId = window.setTimeout(() => {
        resizeTimerId = null
        if (!isAlive) return
        resize()
        render(performance.now())
      }, 100)
    }

    const themeObserver = new MutationObserver(() => {
      readPalette()
      render(performance.now())
    })
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

    const sectionObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) ratios.set(entry.target, entry.intersectionRatio)
      chooseZone()
    }, { threshold: [0, 0.15, 0.3, 0.5, 0.7] })

    const sectionNodes = Array.from(document.querySelectorAll('[data-ascii-zone]'))
    sectionNodes.forEach((element) => sectionObserver.observe(element))

    readPalette()
    resize()
    render(performance.now())
    scheduleAnimation()

    window.addEventListener('resize', onResize)
    window.visualViewport?.addEventListener('resize', onResize)
    window.addEventListener('scroll', scheduleMeasure, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onPointerLeave)
    window.addEventListener('blur', onPointerLeave)
    document.addEventListener('visibilitychange', onVisibilityChange)
    document.fonts?.ready.then(() => {
      if (isAlive) {
        measureQuietZones()
        render(performance.now())
      }
    })

    return () => {
      isAlive = false
      if (frameId !== null) cancelAnimationFrame(frameId)
      if (animationTimerId !== null) clearTimeout(animationTimerId)
      if (resizeTimerId !== null) clearTimeout(resizeTimerId)
      if (measureFrameId !== null) cancelAnimationFrame(measureFrameId)
      themeObserver.disconnect()
      sectionObserver.disconnect()
      window.removeEventListener('resize', onResize)
      window.visualViewport?.removeEventListener('resize', onResize)
      window.removeEventListener('scroll', scheduleMeasure)
      window.removeEventListener('pointermove', onPointerMove)
      document.documentElement.removeEventListener('pointerleave', onPointerLeave)
      window.removeEventListener('blur', onPointerLeave)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [pointerX, pointerY, reducedMotion, smoothPointerX, smoothPointerY, smoothScroll])

  if (reducedMotion) return null

  return (
    <motion.div
      className="ascii-signal-field"
      initial={reducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.9, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="ascii-signal-field__canvas" />
    </motion.div>
  )
}
