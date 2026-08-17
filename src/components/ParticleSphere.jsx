import { useEffect, useRef } from 'react'
import * as THREE from 'three'

/* ------------------------------------------------------------------ *
 * Morph targets — the idle sphere reshapes into the logos of the tech
 * I actually build with (React, Vite, Node, Three.js, OpenAI, JS),
 * drone-light-show style: every point sits on a regular lattice
 * (ellipse / edge / arc) rather than a random sample, so each mark
 * reads clean and keeps real 3D depth as it slowly turns. Each builder
 * fills a Float32Array of `count * 3` positions centred on the origin.
 * ------------------------------------------------------------------ */

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))

// Evenly-spaced points on a sphere (Fibonacci lattice) — the idle "ball
// of drones" and the atom nucleus both use it.
function fibonacciSphere(out, count, radius, offset = 0) {
  for (let i = 0; i < count; i += 1) {
    const y = 1 - (i / Math.max(1, count - 1)) * 2
    const r = Math.sqrt(Math.max(0, 1 - y * y))
    const theta = GOLDEN_ANGLE * i
    const o = (offset + i) * 3
    out[o] = Math.cos(theta) * r * radius
    out[o + 1] = y * radius
    out[o + 2] = Math.sin(theta) * r * radius
  }
}

function makePrimitiveCloud(count, primitives) {
  const out = new Float32Array(count * 3)
  const totalWeight = primitives.reduce((sum, primitive) => sum + primitive.weight, 0)
  const quotas = primitives.map((primitive) => {
    const exact = (primitive.weight / totalWeight) * count
    return {
      primitive,
      take: Math.max(1, Math.floor(exact)),
      remainder: exact % 1,
    }
  })

  let assigned = quotas.reduce((sum, quota) => sum + quota.take, 0)
  while (assigned < count) {
    const quota = quotas.reduce((best, candidate) => (candidate.remainder > best.remainder ? candidate : best), quotas[0])
    quota.take += 1
    quota.remainder = 0
    assigned += 1
  }
  while (assigned > count) {
    const quota = quotas.reduce((best, candidate) => (candidate.take > best.take ? candidate : best), quotas[0])
    quota.take -= 1
    assigned -= 1
  }

  let cursor = 0
  for (const { primitive, take } of quotas) {
    for (let i = 0; i < take; i += 1) {
      const point = primitive.sample((i + 0.5) / take)
      const o = (cursor + i) * 3
      out[o] = point[0]
      out[o + 1] = point[1]
      out[o + 2] = point[2]
    }
    cursor += take
  }

  return out
}

function line(from, to, weight = 1) {
  return {
    weight,
    sample: (t) => [
      from[0] + (to[0] - from[0]) * t,
      from[1] + (to[1] - from[1]) * t,
      from[2] + (to[2] - from[2]) * t,
    ],
  }
}

function ring(center, rx, ry, weight = 1, options = {}) {
  const phase = options.phase ?? 0
  const zAmp = options.zAmp ?? 0
  const zFreq = options.zFreq ?? 1
  return {
    weight,
    sample: (t) => {
      const a = phase + t * Math.PI * 2
      return [
        center[0] + Math.cos(a) * rx,
        center[1] + Math.sin(a) * ry,
        center[2] + Math.sin(a * zFreq) * zAmp,
      ]
    },
  }
}

function arc(center, rx, ry, start, end, weight = 1, options = {}) {
  const zAmp = options.zAmp ?? 0
  return {
    weight,
    sample: (t) => {
      const a = start + (end - start) * t
      return [
        center[0] + Math.cos(a) * rx,
        center[1] + Math.sin(a) * ry,
        center[2] + Math.sin(t * Math.PI) * zAmp,
      ]
    },
  }
}

// A tilted ellipse in 3D — base ellipse in XY, rotated in-plane by
// `spin`, then the whole ring tipped around X by `tilt` so the orbit
// carries genuine depth (the three electron rings of the React atom).
function ellipse3D(center, rx, ry, spin, tilt, weight = 1) {
  const cosS = Math.cos(spin)
  const sinS = Math.sin(spin)
  const cosT = Math.cos(tilt)
  const sinT = Math.sin(tilt)
  return {
    weight,
    sample: (t) => {
      const a = t * Math.PI * 2
      const ex = Math.cos(a) * rx
      const ey = Math.sin(a) * ry
      const sx = ex * cosS - ey * sinS
      const sy = ex * sinS + ey * cosS
      return [center[0] + sx, center[1] + sy * cosT, center[2] + sy * sinT]
    },
  }
}

// A small solid sphere of points (Fibonacci spiral) — the atom nucleus.
function ball(center, radius, weight = 1) {
  return {
    weight,
    sample: (t) => {
      const y = 1 - 2 * t
      const r = Math.sqrt(Math.max(0, 1 - y * y))
      const theta = GOLDEN_ANGLE * t * 48
      return [
        center[0] + Math.cos(theta) * r * radius,
        center[1] + y * radius,
        center[2] + Math.sin(theta) * r * radius,
      ]
    },
  }
}

function polyline(points, weight = 1) {
  const lengths = []
  let total = 0
  for (let i = 0; i < points.length - 1; i += 1) {
    const a = points[i]
    const b = points[i + 1]
    const length = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])
    lengths.push(length)
    total += length
  }
  return points.slice(0, -1).map((point, index) => line(point, points[index + 1], weight * (lengths[index] / total)))
}

function box(cx, cy, cz, width, height, depth, weight = 1) {
  const x0 = cx - width * 0.5
  const x1 = cx + width * 0.5
  const y0 = cy - height * 0.5
  const y1 = cy + height * 0.5
  const z0 = cz - depth * 0.5
  const z1 = cz + depth * 0.5
  const corners = [
    [x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0],
    [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1],
  ]
  const edges = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7],
  ]
  return edges.map(([from, to]) => line(corners[from], corners[to], weight / edges.length))
}

// React — the atom: a dense nucleus wrapped by three electron orbits,
// each ring spun in-plane and tipped so they cross through real depth.
function makeReact(count) {
  const rx = 1.92
  const ry = 0.72
  const tilt = 0.46
  const primitives = [
    ball([0, 0, 0], 0.18, 0.55),
    ring([0, 0, 0], 0.3, 0.3, 0.2, { zAmp: 0.06, zFreq: 2 }),
    ellipse3D([0, 0, 0], rx, ry, 0, tilt, 1.5),
    ellipse3D([0, 0, 0], rx, ry, Math.PI / 3, tilt, 1.5),
    ellipse3D([0, 0, 0], rx, ry, (2 * Math.PI) / 3, tilt, 1.5),
  ]
  return makePrimitiveCloud(count, primitives)
}

// Vite — the lightning bolt, extruded front-to-back so the neon mark
// keeps a solid edge as it turns.
function makeVite(count) {
  const z = 0.16
  const outline = [
    [0.34, 1.62],
    [-0.72, 0.22],
    [-0.08, 0.22],
    [-0.46, -1.62],
    [0.72, -0.16],
    [0.1, -0.16],
    [0.34, 1.62],
  ]
  const front = outline.map(([x, y]) => [x, y, z])
  const back = outline.map(([x, y]) => [x, y, -z])
  const primitives = [...polyline(front, 2.1), ...polyline(back, 1.2)]
  for (let i = 0; i < outline.length - 1; i += 1) {
    primitives.push(line(front[i], back[i], 0.16))
  }
  return makePrimitiveCloud(count, primitives)
}

// Node.js — the hexagonal prism (pointy top): front and back rings tied
// by side edges so the hex stands in real volume.
function makeNode(count) {
  const R = 1.62
  const z = 0.46
  const front = []
  const back = []
  for (let k = 0; k < 6; k += 1) {
    const a = Math.PI / 2 + (k * Math.PI) / 3
    front.push([Math.cos(a) * R, Math.sin(a) * R, z])
    back.push([Math.cos(a) * R, Math.sin(a) * R, -z])
  }
  const primitives = []
  for (let k = 0; k < 6; k += 1) {
    primitives.push(line(front[k], front[(k + 1) % 6], 1.6))
    primitives.push(line(back[k], back[(k + 1) % 6], 1.0))
    primitives.push(line(front[k], back[k], 0.42))
  }
  return makePrimitiveCloud(count, primitives)
}

// Three.js — an icosahedron wireframe (the quintessential WebGL solid);
// edges are the vertex pairs that match the shortest mutual distance.
function makeThreeJs(count) {
  const phi = (1 + Math.sqrt(5)) / 2
  const raw = [
    [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
    [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
    [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
  ]
  const scale = 1.85 / Math.hypot(1, phi, 0)
  const verts = raw.map((v) => [v[0] * scale, v[1] * scale, v[2] * scale])
  const edgeLen = 2 * scale
  const primitives = []
  for (let i = 0; i < verts.length; i += 1) {
    for (let j = i + 1; j < verts.length; j += 1) {
      const d = Math.hypot(verts[i][0] - verts[j][0], verts[i][1] - verts[j][1], verts[i][2] - verts[j][2])
      if (Math.abs(d - edgeLen) < edgeLen * 0.06) primitives.push(line(verts[i], verts[j], 1))
    }
  }
  return makePrimitiveCloud(count, primitives)
}

// OpenAI — the blossom knot: six arcs bulging outward in six-fold
// symmetry around a small core ring, offset in Z so the weave reads.
function makeOpenAI(count) {
  const primitives = []
  const orbit = 0.95
  const petal = 1.02
  for (let k = 0; k < 6; k += 1) {
    const a = (k * Math.PI) / 3
    const cx = Math.cos(a) * orbit
    const cy = Math.sin(a) * orbit
    const cz = Math.sin(a * 3) * 0.16
    primitives.push(arc([cx, cy, cz], petal, petal, a - Math.PI * 0.5, a + Math.PI * 0.5, 1.1, { zAmp: 0.16 }))
  }
  primitives.push(ring([0, 0, 0], 0.2, 0.2, 0.22, { zAmp: 0.06, zFreq: 3 }))
  return makePrimitiveCloud(count, primitives)
}

// JavaScript — the bold square plaque (a thin 3D slab) carrying the "JS"
// monogram on its front face.
function makeJavaScript(count) {
  const z = 0.19
  const primitives = [
    ...box(0, 0, 0, 2.7, 2.7, 0.36, 2.4),
    // J — stem dropping into a hook that curls left
    line([0.12, 0.74, z], [0.12, -0.5, z], 0.5),
    arc([-0.16, -0.5, z], 0.3, 0.34, 0, -Math.PI * 0.92, 0.4),
    // S — two opposing arcs meeting at the waist
    arc([0.62, 0.34, z], 0.33, 0.34, Math.PI * 0.5, Math.PI * 1.55, 0.42),
    arc([0.62, -0.32, z], 0.33, 0.34, Math.PI * 1.5, Math.PI * 2.55, 0.42),
  ]
  return makePrimitiveCloud(count, primitives)
}

const SHAPES = [
  { name: 'React', make: makeReact },
  { name: 'Vite', make: makeVite },
  { name: 'Node.js', make: makeNode },
  { name: 'Three.js', make: makeThreeJs },
  { name: 'OpenAI', make: makeOpenAI },
  { name: 'JavaScript', make: makeJavaScript },
]

const PHASE = { sphere: 3.0, toLogo: 1.7, logo: 2.8, toSphere: 1.6 }
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2)
const easeOutCubic = (t) => 1 - (1 - t) ** 3

// Custom point shader: perspective size attenuation + per-point depth fade
// (near lights brighter, far lights dimmer = real volume) + an in-shader
// emissive glow (tight white-hot core + soft wide halo). With additive
// blending, overlapping halos in the dense centre bloom into a "sun" —
// which is why no post-process bloom pass is needed (and the canvas stays
// transparent over the CSS aura, which an UnrealBloomPass output would not).
const VERTEX_SHADER = `
  attribute vec3 aColor;
  attribute float aRandom;
  attribute float aScale;
  attribute float aStar;
  uniform float uTime;
  uniform float uSize;
  uniform float uScale;   // 0.5 * drawingBufferHeight
  uniform float uIntro;   // 0..1 assembly + fade-in
  uniform float uCalm;    // 1 = normal, 0 = reduced motion (no twinkle)
  varying vec3 vColor;
  varying float vGlow;
  varying float vStar;
  varying float vRandom;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    float dist = -mv.z;
    gl_PointSize = uSize * aScale * mix(1.0, 1.72, aStar) * (uScale / max(dist, 0.001));
    float depth = clamp((dist - 2.0) / 4.2, 0.0, 1.0);
    float depthBright = mix(1.18, 0.42, depth);
    float twinkle = 0.80 + 0.20 * sin(uTime * 2.4 + aRandom * 6.2831) * uCalm;
    vColor = aColor;
    vGlow = depthBright * twinkle * uIntro;
    vStar = aStar;
    vRandom = aRandom;
  }
`

const FRAGMENT_SHADER = `
  precision highp float;
  uniform float uLightMode;
  varying vec3 vColor;
  varying float vGlow;
  varying float vStar;
  varying float vRandom;
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float dotDist = length(uv);
    float dotCore = pow(smoothstep(0.5, 0.0, dotDist), 3.0);
    float dotHalo = pow(smoothstep(0.5, 0.0, dotDist), 1.3) * 0.42;
    float dotAlpha = dotCore + dotHalo;

    vec2 starUv = uv * 2.0;
    float starDist = length(starUv);
    float starAngle = atan(starUv.y, starUv.x) + vRandom * 6.2831;
    float starSpike = pow(0.5 + 0.5 * cos(starAngle * 5.0), 3.6);
    float starEdge = mix(0.42, 0.92, starSpike);
    float starCore = smoothstep(starEdge + 0.035, starEdge - 0.035, starDist);
    float starHalo = smoothstep(starEdge + 0.22, starEdge - 0.02, starDist) * 0.34;
    float starAlpha = starCore + starHalo;

    float a = mix(dotAlpha, max(starAlpha, dotHalo * 0.28), vStar);
    if (a < 0.01) discard;

    vec3 dotCol = vColor * vGlow + vec3(1.0) * dotCore * 0.22 * vGlow;
    vec3 starCol = vColor * vGlow * 1.15 + vec3(1.0) * starCore * 0.44 * vGlow;
    vec3 col = mix(dotCol, starCol, vStar);

    float paperDot = smoothstep(0.46, 0.36, dotDist);
    float paperAlpha = paperDot * (0.64 + clamp(vGlow, 0.0, 1.0) * 0.24);
    vec3 paperOrange = vec3(1.0, 0.4157, 0.0);
    col = mix(col, paperOrange, uLightMode);
    a = mix(a, paperAlpha, uLightMode);

    gl_FragColor = vec4(col, a);
  }
`

export default function ParticleSphere({ onLabelChange }) {
  const canvasRef = useRef(null)
  const mouseRef = useRef({ x: 0, y: 0 })
  const velocityRef = useRef({ x: 0, y: 0 })
  const hoverRef = useRef({ active: false, strength: 0 })
  const labelRef = useRef(onLabelChange)

  useEffect(() => {
    labelRef.current = onLabelChange
  }, [onLabelChange])

  useEffect(() => {
    if (!canvasRef.current) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(68, canvasRef.current.clientWidth / canvasRef.current.clientHeight, 0.1, 1000)
    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true,
      alpha: true,
      premultipliedAlpha: false,
      // Reduced motion draws a single static frame and never loops, so the
      // buffer must survive compositing (otherwise it clears to blank).
      preserveDrawingBuffer: reduceMotion,
    })

    const getBaseCameraZ = () => {
      const width = Math.max(1, canvasRef.current.clientWidth)
      const height = Math.max(1, canvasRef.current.clientHeight)
      const aspect = width / height
      const verticalHalfFov = THREE.MathUtils.degToRad(camera.fov * 0.5)
      const horizontalHalfFov = Math.atan(Math.tan(verticalHalfFov) * aspect)
      const limitingHalfFov = Math.min(verticalHalfFov, horizontalHalfFov)
      return Math.max(4.62, 2.98 / Math.tan(limitingHalfFov))
    }
    let baseCameraZ = getBaseCameraZ()
    camera.position.z = baseCameraZ
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(canvasRef.current.clientWidth, canvasRef.current.clientHeight)
    renderer.setClearColor(0x000000, 0)
    renderer.setClearAlpha(0)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    canvasRef.current.style.background = 'transparent'

    // Denser cloud so wireframe formations (cube/octa edges, torus grid) read
    // crisp; small points keep each light distinct. Cheap at additive + DPR cap.
    const particleCount = reduceMotion ? 1100 : 2200
    const sphereRadius = 1.9
    const maxRadius = 2.4
    const isDarkTheme = () => document.documentElement.dataset.theme === 'dark'
    const getThemePalette = () => {
      const isDark = isDarkTheme()
      return isDark
        ? { base: 0xff6b35, glow: 0xffd28a, hover: 0x00b7ff }
        : { base: 0xff6a00, glow: 0xff6a00, hover: 0xff6a00 }
    }
    const initialPalette = getThemePalette()
    const baseColor = new THREE.Color(initialPalette.base)
    const glowColor = new THREE.Color(0xffd28a) // warm gold — logos light up, never grey out
    glowColor.setHex(initialPalette.glow)
    const hoverColor = new THREE.Color(initialPalette.hover)
    const mixedColor = new THREE.Color()

    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(particleCount * 3)
    const originalPositions = new Float32Array(particleCount * 3)
    const scatterPositions = new Float32Array(particleCount * 3) // assembly start
    const colors = new Float32Array(particleCount * 3)
    const randoms = new Float32Array(particleCount)
    const scales = new Float32Array(particleCount)
    const stars = new Float32Array(particleCount)

    // Even Fibonacci lattice — the idle "ball of drones".
    fibonacciSphere(originalPositions, particleCount, sphereRadius)
    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3
      // Start scattered on a large random shell so points converge from every
      // direction into the sphere on load.
      const u = Math.random() * 2 - 1
      const t = Math.random() * Math.PI * 2
      const r = Math.sqrt(Math.max(0, 1 - u * u))
      const far = 5.5 + Math.random() * 4.0
      scatterPositions[i3] = Math.cos(t) * r * far
      scatterPositions[i3 + 1] = u * far
      scatterPositions[i3 + 2] = Math.sin(t) * r * far

      positions[i3] = reduceMotion ? originalPositions[i3] : scatterPositions[i3]
      positions[i3 + 1] = reduceMotion ? originalPositions[i3 + 1] : scatterPositions[i3 + 1]
      positions[i3 + 2] = reduceMotion ? originalPositions[i3 + 2] : scatterPositions[i3 + 2]

      colors[i3] = baseColor.r
      colors[i3 + 1] = baseColor.g
      colors[i3 + 2] = baseColor.b

      randoms[i] = Math.random()
      scales[i] = 0.6 + Math.random() * 0.9
      stars[i] = 0
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))
    geometry.setAttribute('aRandom', new THREE.BufferAttribute(randoms, 1))
    geometry.setAttribute('aScale', new THREE.BufferAttribute(scales, 1))
    geometry.setAttribute('aStar', new THREE.BufferAttribute(stars, 1))

    const uniforms = {
      uTime: { value: 0 },
      uSize: { value: 0.082 },
      uScale: { value: renderer.domElement.height * 0.5 },
      uIntro: { value: reduceMotion ? 1 : 0 },
      uCalm: { value: reduceMotion ? 0 : 1 },
      uLightMode: { value: document.documentElement.dataset.theme === 'dark' ? 0 : 1 },
    }

    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: isDarkTheme() ? THREE.AdditiveBlending : THREE.NormalBlending,
    })

    const particles = new THREE.Points(geometry, material)
    particles.renderOrder = 1
    scene.add(particles)

    const applyThemePalette = () => {
      const palette = getThemePalette()
      baseColor.setHex(palette.base)
      glowColor.setHex(palette.glow)
      hoverColor.setHex(palette.hover)
      uniforms.uLightMode.value = isDarkTheme() ? 0 : 1
      material.blending = isDarkTheme() ? THREE.AdditiveBlending : THREE.NormalBlending
      material.needsUpdate = true

      if (reduceMotion) {
        for (let i = 0; i < particleCount; i += 1) {
          const i3 = i * 3
          colors[i3] = baseColor.r
          colors[i3 + 1] = baseColor.g
          colors[i3 + 2] = baseColor.b
        }
        geometry.attributes.aColor.needsUpdate = true
        renderer.render(scene, camera)
      }
    }

    window.addEventListener('themechange', applyThemePalette)

    // Pre-build each logo cloud (skipped entirely when motion is reduced).
    const shapeTargets = reduceMotion ? [] : SHAPES.map((shape) => shape.make(particleCount))

    // Morph scheduler + persistent spin state.
    let phase = 'sphere'
    let phaseElapsed = 0
    let shapeIndex = 0
    let morph = 0
    let spinYaw = 0
    let introT = reduceMotion ? 1 : 0
    let introElapsed = 0
    const introDur = 1.7
    let frameZoom = 0 // 0 idle (bleeding sun) → 1 logo (recentred + pulled back)
    let lastTime = performance.now() * 0.001
    const emitLabel = (value) => labelRef.current?.(value)

    const onPointerMove = (event) => {
      const rect = canvasRef.current.getBoundingClientRect()
      mouseRef.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
      mouseRef.current.y = -(((event.clientY - rect.top) / rect.height) * 2 - 1)
      hoverRef.current.active = true
    }
    const onPointerLeave = () => {
      hoverRef.current.active = false
    }

    const canvas = canvasRef.current
    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerleave', onPointerLeave)

    // Reduced motion: assemble once, render a single calm frame, no loop.
    if (reduceMotion) {
      geometry.attributes.position.needsUpdate = true
      geometry.attributes.aColor.needsUpdate = true
      renderer.render(scene, camera)
    }

    let animationId = 0
    let running = false
    let inView = true
    const animate = () => {
      if (!running) return
      animationId = requestAnimationFrame(animate)

      const time = performance.now() * 0.001
      const dt = Math.min(0.05, time - lastTime)
      lastTime = time
      uniforms.uTime.value = time

      // On-load assembly: scatter → sphere, ease-out, with a fade-in.
      if (introT < 1) {
        introElapsed += dt
        introT = Math.min(1, introElapsed / introDur)
        uniforms.uIntro.value = easeOutCubic(introT)
      }
      const introPos = easeOutCubic(introT)

      // Advance the morph state machine (only once assembled).
      if (shapeTargets.length && introT >= 1) {
        phaseElapsed += dt
        if (phase === 'sphere' && phaseElapsed >= PHASE.sphere) {
          phase = 'toLogo'
          phaseElapsed = 0
          emitLabel(SHAPES[shapeIndex].name)
        } else if (phase === 'toLogo' && phaseElapsed >= PHASE.toLogo) {
          phase = 'logo'
          phaseElapsed = 0
        } else if (phase === 'logo' && phaseElapsed >= PHASE.logo) {
          phase = 'toSphere'
          phaseElapsed = 0
        } else if (phase === 'toSphere' && phaseElapsed >= PHASE.toSphere) {
          phase = 'sphere'
          phaseElapsed = 0
          shapeIndex = (shapeIndex + 1) % shapeTargets.length
          emitLabel(null)
        }

        if (phase === 'sphere') morph = 0
        else if (phase === 'toLogo') morph = easeInOut(phaseElapsed / PHASE.toLogo)
        else if (phase === 'logo') morph = 1
        else morph = 1 - easeInOut(phaseElapsed / PHASE.toSphere)
      }

      const target = shapeTargets[shapeIndex]
      const m = morph

      velocityRef.current.x += (mouseRef.current.x - velocityRef.current.x) * 0.035
      velocityRef.current.y += (mouseRef.current.y - velocityRef.current.y) * 0.035
      hoverRef.current.strength += ((hoverRef.current.active ? 1 : 0) - hoverRef.current.strength) * 0.045

      // The sphere spins continuously; the spin is baked into the points so the
      // logo cloud (which is never spun) always faces the camera and reads.
      spinYaw += 0.0009
      const cosY = Math.cos(spinYaw)
      const sinY = Math.sin(spinYaw)
      const pitch = Math.sin(time * 0.2) * 0.16
      const cosP = Math.cos(pitch)
      const sinP = Math.sin(pitch)

      const pos = positions
      const orig = originalPositions

      for (let i = 0; i < particleCount; i++) {
        const i3 = i * 3

        const nx = orig[i3] / sphereRadius
        const ny = orig[i3 + 1] / sphereRadius
        const nz = orig[i3 + 2] / sphereRadius

        const slowWave = Math.sin(nx * 2.1 + ny * 1.4 + nz * 2.7 + time * 0.24)
        const crossWave = Math.sin(ny * 3.3 - nz * 1.9 + nx * 1.2 + time * 0.18)
        const swell = 1 + slowWave * 0.06 + crossWave * 0.032

        // Spin the sphere shell (yaw then pitch) in the point maths.
        const ox = orig[i3] * swell
        const oy = orig[i3 + 1] * swell
        const oz = orig[i3 + 2] * swell
        const yawX = ox * cosY + oz * sinY
        const yawZ = -ox * sinY + oz * cosY
        const waveX = yawX
        const waveY = oy * cosP - yawZ * sinP
        const waveZ = oy * sinP + yawZ * cosP

        const hoverX = velocityRef.current.x * 1.9
        const hoverY = velocityRef.current.y * 1.9
        const dx = waveX - hoverX
        const dy = waveY - hoverY
        const dz = waveZ
        const distance = Math.sqrt(dx * dx + dy * dy + dz * dz)

        const influence = Math.max(0, 1 - distance / 2.85) * hoverRef.current.strength
        const smoothInfluence = influence * influence * (3 - 2 * influence)
        const pushStrength = smoothInfluence * 0.2 * (1 - m * 0.5)
        stars[i] = Math.min(1, Math.max(0, (smoothInfluence - 0.24) / 0.5)) * (1 - m * 0.25)

        // Sphere position (wave + hover, clamped to the shell).
        let sx = waveX + velocityRef.current.x * pushStrength
        let sy = waveY + velocityRef.current.y * pushStrength
        let sz = waveZ * (1 - smoothInfluence * 0.11)

        const length = Math.sqrt(sx * sx + sy * sy + sz * sz)
        if (length > maxRadius) {
          const scale = maxRadius / length
          sx *= scale
          sy *= scale
          sz *= scale
        }

        // Per-drone hover — every light drifts on its own phase so nothing
        // ever sits perfectly still, strongest once a formation is held.
        const driftAmp = 0.02 + m * 0.05
        const driftX = Math.sin(time * 1.1 + i * 0.7) * driftAmp
        const driftY = Math.sin(time * 0.9 + i * 1.3) * driftAmp
        const driftZ = Math.sin(time * 1.3 + i * 0.5) * driftAmp

        // Resolve the "settled" position (sphere or blended toward the logo).
        let fx
        let fy
        let fz
        if (m > 0 && target) {
          // Stagger the morph by point index so the formation assembles with
          // choreography instead of a uniform crossfade.
          const stagger = (i / particleCount) * 0.28
          const lm = Math.min(1, Math.max(0, (m - stagger) / (1 - stagger)))
          const e = easeInOut(lm)
          const lx = target[i3] + velocityRef.current.x * pushStrength * 0.6
          const ly = target[i3 + 1] + velocityRef.current.y * pushStrength * 0.6
          const lz = target[i3 + 2]
          fx = sx * (1 - e) + lx * e + driftX
          fy = sy * (1 - e) + ly * e + driftY
          fz = sz * (1 - e) + lz * e + driftZ
        } else {
          fx = sx + driftX
          fy = sy + driftY
          fz = sz + driftZ
        }

        // Blend in from the scattered start on load.
        if (introPos < 1) {
          pos[i3] = scatterPositions[i3] * (1 - introPos) + fx * introPos
          pos[i3 + 1] = scatterPositions[i3 + 1] * (1 - introPos) + fy * introPos
          pos[i3 + 2] = scatterPositions[i3 + 2] * (1 - introPos) + fz * introPos
        } else {
          pos[i3] = fx
          pos[i3 + 1] = fy
          pos[i3 + 2] = fz
        }

        // Orange shell that lights up to warm gold as a logo forms; the cyan
        // accent stays as the local cursor highlight (and never muddies).
        mixedColor.copy(baseColor).lerp(glowColor, m * 0.85)
        const cyanMix = Math.min(1, smoothInfluence * 1.4) * (1 - m * 0.5)
        mixedColor.lerp(hoverColor, cyanMix * 0.55)
        colors[i3] = mixedColor.r
        colors[i3 + 1] = mixedColor.g
        colors[i3 + 2] = mixedColor.b
      }

      geometry.attributes.position.needsUpdate = true
      geometry.attributes.aColor.needsUpdate = true
      geometry.attributes.aStar.needsUpdate = true

      // Cursor parallax + a slow rock turn the formed solid so its depth reads.
      const parallaxX = -velocityRef.current.y * 0.22
      const parallaxY = velocityRef.current.x * 0.28
      particles.rotation.y = parallaxY + m * Math.sin(time * 0.32) * 0.42
      particles.rotation.x = parallaxX + m * Math.sin(time * 0.24) * 0.16

      // Reframe logo morphs inside the same bounded canvas without clipping.
      frameZoom += (m - frameZoom) * 0.08
      particles.position.x = Math.cos(time * 0.24) * 0.014 - frameZoom * 0.18
      particles.position.y = Math.sin(time * 0.32) * 0.022
      camera.position.z = baseCameraZ + frameZoom * 0.95 + hoverRef.current.strength * 0.24

      renderer.render(scene, camera)
    }

    const syncLoop = () => {
      const shouldRun = !reduceMotion && inView && !document.hidden
      if (shouldRun && !running) {
        running = true
        lastTime = performance.now() * 0.001
        animationId = requestAnimationFrame(animate)
      } else if (!shouldRun && running) {
        running = false
        cancelAnimationFrame(animationId)
      }
    }

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting
        syncLoop()
      },
      { rootMargin: '160px 0px' },
    )
    visibilityObserver.observe(canvas)
    document.addEventListener('visibilitychange', syncLoop)
    syncLoop()

    const handleResize = () => {
      const width = canvasRef.current.clientWidth
      const height = canvasRef.current.clientHeight
      camera.aspect = width / height
      baseCameraZ = getBaseCameraZ()
      camera.updateProjectionMatrix()
      renderer.setSize(width, height)
      uniforms.uScale.value = renderer.domElement.height * 0.5
      if (reduceMotion) renderer.render(scene, camera)
    }

    window.addEventListener('resize', handleResize)

    return () => {
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerleave', onPointerLeave)
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('themechange', applyThemePalette)
      document.removeEventListener('visibilitychange', syncLoop)
      visibilityObserver.disconnect()
      running = false
      cancelAnimationFrame(animationId)
      emitLabel(null)
      geometry.dispose()
      material.dispose()
      renderer.dispose()
    }
  }, [])

  return (
    <div className="relative h-full w-full">
      <canvas ref={canvasRef} className="block h-full overflow-visible w-full" />
    </div>
  )
}
