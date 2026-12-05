import { useEffect, useRef } from 'react'
import { Camera, Mesh, Plane, Program, Renderer, Texture, Transform, Vec3 } from 'ogl'

/* ------------------------------------------------------------------ *
 * The hero's project reel.
 *
 * A single ribbon of plates that snakes and twists through depth, with
 * the work scrolling along it. It is one continuous 3D surface rather
 * than a stack of flat cards: every plate is a section of the same
 * generalised cylinder, so the paper bends across its own width, turns
 * away from the camera at the ends of the run, and shades as a solid.
 *
 * The surface. For a point `p` on a plate — p.x across the width, p.y
 * along the strip — we walk an angle field:
 *
 *   phase = (offset + p.y) * FREQ        the wave the ribbon hangs in
 *   theta = TWIST * cos(phase)           how far the paper has turned
 *   alpha = theta + CURVE * p.x          plus the bend across its width
 *
 * Integrating `alpha` across the width gives an exact arc, so a plate is
 * a cylinder section, and because `theta` moves with p.y that arc rotates
 * down the plate's own height — the twist. The spine barely moves: it
 * drifts a little in x and falls back in z as `cos(phase)^2`, so the run
 * is furthest from the camera exactly where it has turned edge-on. That
 * is what pinches the silhouette at the ends of the strip and lets it
 * read as one length of film rather than a row of billboards.
 *
 * The wave is fixed in world space and the plates flow through it. That
 * is deliberate: the warp belongs to the page, not to any one project,
 * so the shape stays put while the work moves past it.
 * ------------------------------------------------------------------ */

// World units. The camera is framed so exactly VIEW_H of the ribbon is on
// screen, which makes every other measurement here a fraction of the view
// rather than a number tuned to one viewport.
const VIEW_H = 2.5
const FOV = 32

// The frame of film, which is deliberately wider than the 3:2 artwork it
// carries. Matching the art's own ratio made each plate tall enough that
// barely two were ever on screen, and two plates are a pair of cards, not a
// strip. The mark letterboxes inside the frame against the same ink, so the
// extra width reads as margin rather than as a crop.
const PLATE_RATIO = 2.1
const PLATE_FILL = 0.66 // plate width as a fraction of the visible width
const GAP_RATIO = 0.014 // gap between plates, as a fraction of plate height

// The shape of the run. What makes a filmstrip read as a filmstrip is that
// its spine stays put while the paper turns: the silhouette pinches at the
// top and bottom because the strip is twisting away there, not because the
// strip has wandered off sideways. A spine that snakes as hard as the paper
// twists just throws the plates around the frame as loose quads.
const FREQ = 1.55 // radians of twist per world unit along the ribbon
const AMP = 0.1 // lateral drift, as a fraction of the visible width
const Z_AMP = 0.32 // how far the ends fall back as the strip turns edge-on
const TWIST = 1.0 // radians the paper turns at the extremes
const CURVE = 0.42 // radians of bend per world unit across the plate

// Where in the twist the middle of the frame sits. A quarter turn puts the
// squarest plate dead centre, which is tidy and wrong: the strip then pinches
// at the top and the bottom by equal amounts and the silhouette closes into a
// symmetrical vase. Pushed past the quarter turn, the upper turn falls inside
// the frame and the lower one below it, so the run enters narrow at the top
// and leaves the bottom of the page still open.
const PHASE = Math.PI / 2 + 0.55

const DRIFT = -0.062 // world units per second: the reel advances on its own
const PAGE_PARALLAX = 0.0012 // and the page's own scroll pushes it along too
const RIBBON_DROP = 0.105 // lower the run inside its fixed canvas, in world units
const EXIT = 0.64 // world units of blur and opacity falloff at each end

const DRAG_DECAY = 0.9
const CLICK_SLOP = 0.03 // world units of travel still counted as a click
const MAX_DPR = 2

// A plate is about 1050 device pixels across on the widest column this reel
// is allowed, so the texture is comfortably oversampled at this width and
// the wordmarks — which ship at 1536x1024 — are only ever scaled down onto
// it, never up.
const TEX_W = 1536
const TEX_H = Math.round(TEX_W / PLATE_RATIO)
const TEX_PAD = 0.06 // margin around the mark, as a fraction of each side

const vertex = `#version 300 es
in vec3 position;
in vec2 uv;

uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform vec2 uSize;
uniform float uOffset;
uniform float uFreq;
uniform float uAmp;
uniform float uZAmp;
uniform float uTwist;
uniform float uCurve;
uniform float uPhase;

out vec2 vUv;
out vec3 vNormal;
out vec3 vView;
out float vRun;

vec3 ribbon(vec2 p) {
  float t = uOffset + p.y;
  float phase = t * uFreq + uPhase;
  float theta = uTwist * cos(phase);
  float alpha = theta + uCurve * p.x;

  // The width integrates to an exact arc; the guard is the straight-plate
  // limit, where the arc's radius has run off to infinity.
  vec2 across = abs(uCurve) > 1e-4
    ? vec2(sin(alpha) - sin(theta), cos(theta) - cos(alpha)) / uCurve
    : vec2(cos(theta), sin(theta)) * p.x;

  // Squared, so the strip comes forward wherever it faces the camera and
  // falls back at both ends of the turn rather than only at one of them.
  float lean = cos(phase);
  return vec3(uAmp * sin(phase) + across.x, t, -uZAmp * lean * lean + across.y);
}

void main() {
  vUv = uv;

  // The plate's size is applied here rather than as a mesh scale: the
  // ribbon works in world units, and scaling its output afterwards would
  // stretch the curve itself instead of the sheet of paper lying on it.
  vec2 p = position.xy * uSize;

  vec3 pos = ribbon(p);
  // Sampled rather than differentiated: two neighbours give the exact
  // surface normal of whatever the ribbon happens to be, so the shading
  // can never drift out of step with the geometry.
  vec3 tangentU = ribbon(p + vec2(0.004, 0.0)) - pos;
  vec3 tangentV = ribbon(p + vec2(0.0, 0.004)) - pos;
  vec3 nrm = normalize(cross(tangentU, tangentV));

  // The mesh is parked at the plate's own centre so the renderer can sort
  // the run back to front, so the vertex is emitted relative to it.
  vec4 mv = modelViewMatrix * vec4(pos - ribbon(vec2(0.0)), 1.0);
  // View-space y includes the scene-level drop (and the subtle pointer tilt),
  // so both ends disappear before they can meet the fixed canvas boundary.
  vRun = mv.y;
  vView = -mv.xyz;
  vNormal = mat3(modelViewMatrix) * nrm;
  gl_Position = projectionMatrix * mv;
}
`

const fragment = `#version 300 es
precision highp float;

uniform sampler2D uPlate;
uniform vec3 uSheen;
uniform vec3 uInk;
uniform vec3 uAccent;
uniform float uActive;
uniform float uOpacity;
uniform float uHalfRun;

in vec2 vUv;
in vec3 vNormal;
in vec3 vView;
in float vRun;

out vec4 fragColor;

vec4 plateTap(vec2 uv, vec2 gradX, vec2 gradY, vec2 offsetPx) {
  return textureGrad(
    uPlate,
    uv + gradX * offsetPx.x + gradY * offsetPx.y,
    gradX,
    gradY
  );
}

vec4 blurredPlate(vec2 uv, float amount) {
  vec2 gradX = dFdx(uv);
  vec2 gradY = dFdy(uv);
  vec4 center = plateTap(uv, gradX, gradY, vec2(0.0));

  // The sharp majority of each plate stays at one lookup. Only the coherent
  // exit strip pays for the full kernel, keeping the reel inexpensive at rest.
  if (amount < 0.001) return center;

  float radius = amount * 11.0;
  float inner = radius * 0.42;
  float diagonal = inner * 0.70710678;
  float outer = radius * 0.84;
  vec4 result = center * 0.18;

  result += (
    plateTap(uv, gradX, gradY, vec2( inner, 0.0)) +
    plateTap(uv, gradX, gradY, vec2(-inner, 0.0)) +
    plateTap(uv, gradX, gradY, vec2(0.0,  inner)) +
    plateTap(uv, gradX, gradY, vec2(0.0, -inner))
  ) * 0.085;

  result += (
    plateTap(uv, gradX, gradY, vec2( diagonal,  diagonal)) +
    plateTap(uv, gradX, gradY, vec2(-diagonal,  diagonal)) +
    plateTap(uv, gradX, gradY, vec2( diagonal, -diagonal)) +
    plateTap(uv, gradX, gradY, vec2(-diagonal, -diagonal))
  ) * 0.085;

  vec2 outerA = vec2(0.9238795, 0.3826834) * outer;
  vec2 outerB = vec2(-0.3826834, 0.9238795) * outer;
  result += (
    plateTap(uv, gradX, gradY,  outerA) +
    plateTap(uv, gradX, gradY, -outerA) +
    plateTap(uv, gradX, gradY,  outerB) +
    plateTap(uv, gradX, gradY, -outerB)
  ) * 0.035;

  return result;
}

void main() {
  // Let focus fall away before opacity does. Sampling in screen-pixel
  // directions keeps the blur round and continuous even where the curved
  // plate is sharply foreshortened.
  float departure = smoothstep(uHalfRun - EXIT_LEN, uHalfRun, abs(vRun));
  float blur = smoothstep(0.0, 0.68, departure);
  vec4 plate = blurredPlate(vUv, blur);

  vec3 n = normalize(vNormal);
  vec3 v = normalize(vView);
  float facing = clamp(abs(dot(n, v)), 0.0, 1.0);

  // Turned paper is lit UP, never down: a grazing plate gains a warm sheen
  // rather than sinking toward grey, and what shading there is runs toward
  // the warm end of the palette rather than toward neutral. Kept light —
  // a strong sheen bleaches the screenshot it is supposed to be lighting.
  vec3 color = plate.rgb * mix(vec3(0.88, 0.84, 0.78), vec3(1.0), facing);
  color += uSheen * pow(1.0 - facing, 2.6) * 0.22;
  color += uAccent * uActive * 0.05;

  // A pixel-resolved frame. Measured in fragments rather than in uv, so the
  // hairline stays exactly one pixel wide however far the plate has turned —
  // and since the plates now butt up against each other, the two hairlines
  // meeting at a join are the divider between one frame of film and the next.
  vec2 edge = min(vUv, 1.0 - vUv) / max(fwidth(vUv), vec2(1e-6));
  float frame = 1.0 - smoothstep(0.6, 1.6, min(edge.x, edge.y));
  float frameVisibility = 1.0 - smoothstep(0.12, 0.55, departure);
  color = mix(color, mix(uInk, uAccent, uActive), frame * 0.9 * frameVisibility);

  // Soften the plate silhouette as it leaves, then use opacity only to finish
  // the disappearance after the image and its frame have gone out of focus.
  float silhouette = smoothstep(0.0, mix(0.75, 8.0, blur), min(edge.x, edge.y));
  float fade = 1.0 - smoothstep(0.36, 1.0, departure);
  fragColor = vec4(color, plate.a * silhouette * fade * uOpacity);
}
`.replace('EXIT_LEN', EXIT.toFixed(3))

// The plates are drawn, not just cropped: each one is an editorial card in
// the page's own ink, so the reel is made of the same material as the rest
// of the sheet rather than four raw screenshots hung in space.
function readTokens() {
  const styles = getComputedStyle(document.documentElement)
  const channels = (name) => styles.getPropertyValue(name).trim().split(/\s+/).join(', ')
  const rgb = (name, alpha = 1) => `rgba(${channels(name)}, ${alpha})`
  const vec = (name) =>
    channels(name)
      .split(', ')
      .map((value) => Number(value) / 255)

  return {
    // A plate is a solid block of ink in both themes, because the wordmarks
    // it carries are drawn white on transparent — a plate the colour of the
    // page would leave them invisible on cream. Reversing type out of an ink
    // block is a printer's device this page can afford exactly once, and this
    // is it.
    ground: rgb('--reel-plate'),
    accent: rgb('--color-accent'),
    // The frame line has to sit on the plate, not on the page, and the plate
    // is dark in both themes — so this is the one border on the site that is
    // not `--color-border-strong`, which would vanish into the ink here.
    inkVec: vec('--reel-edge'),
    accentVec: vec('--color-accent'),
    // The sheen is paper catching light, so it is keyed to the warm end of
    // the palette rather than to white — a white highlight on the light
    // theme only bleaches the plate.
    sheenVec: [0.62, 0.44, 0.24],
  }
}

// The plate carries the artwork and nothing else — no folio, no title, no
// year. The reel's caption already names what you are looking at, and a
// label set into a surface that is bending away from you is a label nobody
// can read anyway.
function drawPlate(canvas, image, tokens) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.clearRect(0, 0, TEX_W, TEX_H)
  ctx.fillStyle = tokens.ground
  ctx.fillRect(0, 0, TEX_W, TEX_H)
  if (!image) return

  // Contained, not cropped: a wordmark is the one kind of image you may
  // never cut into. The margin is a fraction of each side rather than a flat
  // number of pixels, so it is the same margin top and bottom as left and
  // right on a plate that is half again as wide as it is tall.
  const boxW = TEX_W * (1 - TEX_PAD * 2)
  const boxH = TEX_H * (1 - TEX_PAD * 2)
  const scale = Math.min(boxW / image.naturalWidth, boxH / image.naturalHeight)
  const drawW = image.naturalWidth * scale
  const drawH = image.naturalHeight * scale

  ctx.drawImage(image, (TEX_W - drawW) / 2, (TEX_H - drawH) / 2, drawW, drawH)
}

// Decoded once per URL for the life of the page, not once per mount. In
// development React mounts every effect twice, and the reel also remounts on
// the way back from a project page — each of those used to fire a second
// request for a URL already in flight, and an abandoned duplicate can be
// dropped by the browser with neither `load` nor `error` ever firing. The
// plate it belonged to then waits for a callback that will never come.
const decoded = new Map()

function loadImage(src) {
  const pending = decoded.get(src)
  if (pending) return pending

  const request = new Promise((resolve) => {
    const image = new Image()
    image.decoding = 'async'
    image.onload = () => resolve(image)
    image.onerror = () => resolve(null)
    image.src = src
  })

  decoded.set(src, request)
  return request
}

export default function HeroCarousel({ items, onActiveChange, onSelect, onFailure }) {
  const containerRef = useRef(null)
  const handlersRef = useRef({ onActiveChange, onSelect, onFailure })

  useEffect(() => {
    handlersRef.current = { onActiveChange, onSelect, onFailure }
  }, [onActiveChange, onSelect, onFailure])

  useEffect(() => {
    const container = containerRef.current
    if (!container || typeof window === 'undefined' || items.length === 0) return undefined

    let renderer
    let gl
    let canvas
    let scene
    let camera
    let geometry
    let resizeObserver
    let intersectionObserver
    let raf = 0
    let themeTimer = 0
    let disposed = false
    let contextLost = false
    let onScreen = true
    let pageVisible = !document.hidden
    let reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

    // A whole number of cycles keeps the sequence continuous across the wrap seam.
    const plateCount = items.length * 2
    const plates = []
    // One texture per project, not one per plate: each project appears twice
    // in the run, half a length apart, and the wordmark only needs
    // decoding and drawing once.
    const artwork = new Map()

    // World geometry, recomputed on every resize so the reel is framed by
    // the shape of its column rather than by a number tuned to one viewport.
    let plateW = 1
    let plateH = 1 / PLATE_RATIO
    let pitch = plateH * (1 + GAP_RATIO)
    let runLength = pitch * plateCount
    let ampWorld = 0.3

    const state = {
      scroll: 0,
      velocity: 0,
      pageScroll: 0,
      dragging: false,
      lastPointerY: 0,
      travelled: 0,
      hover: 0,
      hoverTarget: 0,
      tiltX: 0,
      tiltY: 0,
      tiltTargetX: 0,
      tiltTargetY: 0,
      pointer: null,
      active: -1,
      easing: true,
      last: performance.now(),
    }

    const projected = new Vec3()

    // The CPU's copy of the ribbon's spine. It parks each mesh at its own
    // centre — which is what lets the renderer sort the run back to front —
    // and it is the same curve the vertex shader walks, so hit testing lands
    // on the plate you can actually see.
    const spine = (t) => {
      const phase = t * FREQ + PHASE
      const lean = Math.cos(phase)
      return {
        x: ampWorld * Math.sin(phase),
        y: t,
        z: -Z_AMP * lean * lean,
      }
    }

    try {
      renderer = new Renderer({
        webgl: 2,
        alpha: true,
        premultipliedAlpha: false,
        antialias: true,
        dpr: Math.min(window.devicePixelRatio || 1, MAX_DPR),
      })
      gl = renderer.gl
      // The shaders are GLSL 3.00; ogl falls back to a WebGL1 context rather
      // than failing, and there they would not compile.
      if (!gl.texImage3D) throw new Error('WebGL2 unavailable')
      gl.clearColor(0, 0, 0, 0)

      canvas = gl.canvas
      canvas.style.position = 'absolute'
      canvas.style.inset = '0'
      canvas.style.width = '100%'
      canvas.style.height = '100%'
      canvas.style.display = 'block'
      canvas.setAttribute('aria-hidden', 'true')
      container.appendChild(canvas)

      scene = new Transform()
      scene.position.y = -RIBBON_DROP
      camera = new Camera(gl, { fov: FOV, near: 0.1, far: 40 })
      camera.position.z = VIEW_H / 2 / Math.tan((FOV / 2) * (Math.PI / 180))

      const tokens = readTokens()
      geometry = new Plane(gl, { width: 1, height: 1, widthSegments: 28, heightSegments: 28 })

      items.forEach((item) => {
        const plateCanvas = document.createElement('canvas')
        plateCanvas.width = TEX_W
        plateCanvas.height = TEX_H

        const texture = new Texture(gl, {
          generateMipmaps: true,
          minFilter: gl.LINEAR_MIPMAP_LINEAR,
          magFilter: gl.LINEAR,
          wrapS: gl.CLAMP_TO_EDGE,
          wrapT: gl.CLAMP_TO_EDGE,
          // The whole point of this reel is that its plates are turned away
          // from the camera, and a turned plate is exactly the case plain
          // mipmapping gets wrong: it picks the blur level for the axis that
          // is squashed hardest and applies it to both, so the mark goes soft
          // in the direction that was still perfectly sharp. Clamped to the
          // driver's own maximum by ogl.
          anisotropy: 16,
        })

        // The bare plate is drawn now, before its wordmark has arrived, so
        // the reel is a run of ink from the first frame and the marks land on
        // it a beat later. A plate that waits for its artwork is a plate that
        // is simply missing if the artwork never comes.
        drawPlate(plateCanvas, null, tokens)
        texture.image = plateCanvas

        artwork.set(item.id, { canvas: plateCanvas, image: null, texture })
      })

      for (let index = 0; index < plateCount; index += 1) {
        const itemIndex = index % items.length
        const item = items[itemIndex]

        const program = new Program(gl, {
          vertex,
          fragment,
          transparent: true,
          // The ribbon turns far enough to show its own back, and a plate
          // seen from behind should still be a plate.
          cullFace: false,
          depthWrite: false,
          uniforms: {
            uPlate: { value: artwork.get(item.id).texture },
            uSize: { value: new Float32Array([plateW, plateH]) },
            uOffset: { value: index * pitch },
            uFreq: { value: FREQ },
            uAmp: { value: ampWorld },
            uZAmp: { value: Z_AMP },
            uTwist: { value: TWIST },
            uCurve: { value: CURVE },
            uPhase: { value: PHASE },
            uSheen: { value: new Float32Array(tokens.sheenVec) },
            uInk: { value: new Float32Array(tokens.inkVec) },
            uAccent: { value: new Float32Array(tokens.accentVec) },
            uActive: { value: 0 },
            uOpacity: { value: reduceMotion ? 1 : 0 },
            // The run loses focus and then opacity inside the frame rather than
            // being cut off by the edge of the canvas it happens to use.
            uHalfRun: { value: VIEW_H / 2 },
          },
        })

        const mesh = new Mesh(gl, { geometry, program })
        mesh.setParent(scene)

        plates.push({
          mesh,
          program,
          item,
          itemIndex,
          base: index * pitch,
          fade: reduceMotion ? 1 : 0,
          highlight: 0,
          nearest: false,
        })
      }
    } catch (error) {
      console.warn('HeroCarousel: WebGL could not be initialized.', error)
      handlersRef.current.onFailure?.()
      if (canvas?.parentNode === container) container.removeChild(canvas)
      return undefined
    }

    const paint = () => {
      const tokens = readTokens()
      artwork.forEach((entry) => {
        if (!entry.image) return
        drawPlate(entry.canvas, entry.image, tokens)
        entry.texture.image = entry.canvas
        entry.texture.needsUpdate = true
      })
      plates.forEach(({ program }) => {
        program.uniforms.uSheen.value.set(tokens.sheenVec)
        program.uniforms.uInk.value.set(tokens.inkVec)
        program.uniforms.uAccent.value.set(tokens.accentVec)
      })
      requestLoop()
    }

    items.forEach((item) => {
      loadImage(item.image).then((image) => {
        if (disposed || !image) return
        const entry = artwork.get(item.id)
        if (!entry) return
        entry.image = image
        drawPlate(entry.canvas, image, readTokens())
        entry.texture.image = entry.canvas
        entry.texture.needsUpdate = true
        requestLoop()
      })
    })

    const advance = (dt) => {
      state.hover += (state.hoverTarget - state.hover) * Math.min(dt * 7, 1)
      state.tiltX += (state.tiltTargetX - state.tiltX) * Math.min(dt * 4.5, 1)
      state.tiltY += (state.tiltTargetY - state.tiltY) * Math.min(dt * 4.5, 1)

      if (!reduceMotion) {
        // Hovering parks the reel. The readout beside it is a real link, and
        // a link that keeps sliding out from under the cursor is a target you
        // cannot hit.
        if (!state.dragging) {
          state.scroll += DRIFT * (1 - state.hover) * dt
          state.scroll += state.velocity * dt
          state.velocity *= DRAG_DECAY ** (dt * 60)
          if (Math.abs(state.velocity) < 0.0004) state.velocity = 0
        }
        state.pageScroll = window.scrollY * PAGE_PARALLAX

        scene.rotation.y = state.tiltX * 0.1
        scene.rotation.x = state.tiltY * 0.07
      }

      const scroll = state.scroll + state.pageScroll
      const half = runLength / 2
      let nearest = null
      let bestScore = Infinity

      plates.forEach((plate) => {
        const raw = plate.base - scroll + half
        const t = raw - Math.floor(raw / runLength) * runLength - half
        const centre = spine(t)

        plate.offset = t
        plate.mesh.position.set(centre.x, centre.y, centre.z)
        plate.program.uniforms.uOffset.value = t

        // The entrance, and only the entrance: the plate exists from the
        // first frame whether or not its wordmark has arrived yet.
        plate.fade += (1 - plate.fade) * Math.min(dt * 3.4, 1)
        plate.program.uniforms.uOpacity.value = plate.fade

        // The live plate is the one under the cursor, or — with the pointer
        // away — whichever is squarest to the middle of the frame.
        let score = Math.abs(t - RIBBON_DROP) * 1.4
        if (state.pointer) {
          projected
            .set(centre.x, centre.y, centre.z)
            .applyMatrix4(scene.worldMatrix)
            .applyMatrix4(camera.projectionViewMatrix)
          score = Math.hypot((projected.x - state.pointer.x) * 0.85, projected.y - state.pointer.y)
        }
        if (score < bestScore) {
          bestScore = score
          nearest = plate
        }
      })

      // Anything still easing toward a target keeps the loop alive; see
      // `settled` below for why that is worth tracking.
      let easing = Math.abs(state.hoverTarget - state.hover) > 0.002

      plates.forEach((plate) => {
        plate.nearest = plate === nearest
        const target = plate.nearest && state.hover > 0.02 ? 1 : 0
        plate.highlight += (target - plate.highlight) * Math.min(dt * 6, 1)
        plate.program.uniforms.uActive.value = plate.highlight
        if (Math.abs(target - plate.highlight) > 0.002) easing = true
        if (1 - plate.fade > 0.002) easing = true
      })

      state.easing = easing

      const activeIndex = nearest ? nearest.itemIndex : -1
      if (activeIndex !== state.active) {
        state.active = activeIndex
        handlersRef.current.onActiveChange?.(activeIndex)
      }
    }

    // With motion reduced there is no drift and no tilt, so once the plates
    // have faded in the reel is a still image — and a still image redrawn
    // sixty times a second is a fan running for nothing.
    const settled = () => reduceMotion && !state.dragging && state.velocity === 0 && !state.easing

    const frame = (now) => {
      raf = 0
      if (disposed || contextLost) return
      const dt = Math.min((now - state.last) / 1000, 0.05)
      state.last = now
      advance(dt)
      renderer.render({ scene, camera })
      if (!settled()) requestLoop()
    }

    const requestLoop = () => {
      if (disposed || contextLost || !onScreen || !pageVisible || raf) return
      state.last = performance.now()
      raf = requestAnimationFrame(frame)
    }

    const stopLoop = () => {
      if (raf) cancelAnimationFrame(raf)
      raf = 0
    }

    const resize = () => {
      if (disposed || contextLost) return
      const rect = container.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) return

      renderer.dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
      renderer.setSize(rect.width, rect.height)
      const aspect = rect.width / rect.height
      camera.perspective({ aspect })

      const viewW = VIEW_H * aspect
      plateW = viewW * PLATE_FILL
      plateH = plateW / PLATE_RATIO
      pitch = plateH * (1 + GAP_RATIO)
      runLength = pitch * plateCount
      ampWorld = viewW * AMP

      plates.forEach((plate, index) => {
        plate.base = index * pitch
        const uniforms = plate.program.uniforms
        uniforms.uSize.value.set([plateW, plateH])
        uniforms.uAmp.value = ampWorld
        uniforms.uHalfRun.value = VIEW_H / 2
      })

      // Draw the new framing immediately, so a resize never leaves a stale
      // frame stretched across the column while the reel is parked.
      advance(0)
      renderer.render({ scene, camera })
      requestLoop()
    }

    const toNdc = (event) => {
      const rect = canvas.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) return null
      return {
        x: ((event.clientX - rect.left) / rect.width) * 2 - 1,
        y: 1 - ((event.clientY - rect.top) / rect.height) * 2,
      }
    }

    const onPointerMove = (event) => {
      state.pointer = toNdc(event)
      if (state.dragging) {
        const rect = canvas.getBoundingClientRect()
        const delta = ((event.clientY - state.lastPointerY) / rect.height) * VIEW_H
        state.lastPointerY = event.clientY
        state.travelled += Math.abs(delta)
        state.scroll += delta
        state.velocity = delta * 14
      }
      requestLoop()
    }

    const onPointerEnter = () => {
      state.hoverTarget = 1
      requestLoop()
    }

    const onPointerLeave = () => {
      state.hoverTarget = 0
      state.pointer = null
      requestLoop()
    }

    const onPointerDown = (event) => {
      if (event.button) return
      state.dragging = true
      state.travelled = 0
      state.lastPointerY = event.clientY
      state.velocity = 0
      state.pointer = toNdc(event)
      state.hoverTarget = 1
      canvas.setPointerCapture?.(event.pointerId)
      container.dataset.dragging = 'true'
      requestLoop()
    }

    const onPointerUp = (event) => {
      if (!state.dragging) return
      state.dragging = false
      canvas.releasePointerCapture?.(event.pointerId)
      delete container.dataset.dragging
      // A press that never travelled is a click on whatever plate it landed on.
      if (state.travelled < CLICK_SLOP && state.active >= 0 && event.type === 'pointerup') {
        handlersRef.current.onSelect?.(state.active)
      }
      requestLoop()
    }

    const onWindowPointer = (event) => {
      if (reduceMotion) return
      state.tiltTargetX = (event.clientX / window.innerWidth) * 2 - 1
      state.tiltTargetY = (event.clientY / window.innerHeight) * 2 - 1
      requestLoop()
    }

    const onPageScroll = () => requestLoop()

    const onContextLost = (event) => {
      event.preventDefault()
      contextLost = true
      stopLoop()
      handlersRef.current.onFailure?.()
    }

    const onVisibility = () => {
      pageVisible = !document.hidden
      if (pageVisible) requestLoop()
      else stopLoop()
    }

    const mediaQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    const onReducedMotion = (event) => {
      reduceMotion = event.matches
      if (reduceMotion) {
        state.velocity = 0
        scene.rotation.set(0, 0, 0)
        plates.forEach((plate) => {
          plate.fade = 1
          plate.program.uniforms.uOpacity.value = 1
        })
      }
      requestLoop()
    }

    const onThemeChange = () => {
      // Repainted twice: once now, and once after the theme's own colour
      // transition has landed, so the plates are never left baked in the ink
      // of the theme the page has just left.
      paint()
      window.clearTimeout(themeTimer)
      themeTimer = window.setTimeout(paint, 700)
    }

    resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(container)

    intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting
        if (onScreen) requestLoop()
        else stopLoop()
      },
      { threshold: 0 },
    )
    intersectionObserver.observe(container)

    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerenter', onPointerEnter)
    canvas.addEventListener('pointerleave', onPointerLeave)
    canvas.addEventListener('pointerdown', onPointerDown)
    canvas.addEventListener('pointerup', onPointerUp)
    canvas.addEventListener('pointercancel', onPointerUp)
    canvas.addEventListener('webglcontextlost', onContextLost, false)
    window.addEventListener('pointermove', onWindowPointer, { passive: true })
    window.addEventListener('scroll', onPageScroll, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('themechange', onThemeChange)
    mediaQuery?.addEventListener('change', onReducedMotion)

    resize()

    return () => {
      disposed = true
      stopLoop()
      window.clearTimeout(themeTimer)
      resizeObserver?.disconnect()
      intersectionObserver?.disconnect()
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerenter', onPointerEnter)
      canvas.removeEventListener('pointerleave', onPointerLeave)
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointerup', onPointerUp)
      canvas.removeEventListener('pointercancel', onPointerUp)
      canvas.removeEventListener('webglcontextlost', onContextLost)
      window.removeEventListener('pointermove', onWindowPointer)
      window.removeEventListener('scroll', onPageScroll)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('themechange', onThemeChange)
      mediaQuery?.removeEventListener('change', onReducedMotion)

      if (!contextLost) {
        try {
          artwork.forEach((entry) => {
            if (entry.texture.texture) gl.deleteTexture(entry.texture.texture)
          })
          plates.forEach((plate) => plate.program.remove?.())
          geometry?.remove?.()
          gl.getExtension('WEBGL_lose_context')?.loseContext()
        } catch {
          // Teardown is best-effort: the browser may already own the context.
        }
      }

      if (canvas.parentNode === container) container.removeChild(canvas)
    }
  }, [items])

  return <div ref={containerRef} className="hero-reel__stage" />
}
