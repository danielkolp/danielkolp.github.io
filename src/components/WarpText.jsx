import { useEffect, useRef } from 'react'
import { Renderer, Program, Mesh, Triangle, Texture } from 'ogl'

const vertex = `#version 300 es
in vec2 position;
in vec2 uv;
out vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`

const fragment = `#version 300 es
precision highp float;

uniform sampler2D uTextTexture;
uniform vec2 uResolution;
uniform vec2 uPointer;
uniform float uPointerActive;
uniform float uTime;
uniform float uWarpStrength;
uniform float uWarpScale;
uniform float uSpeed;
uniform float uPointerInfluence;
uniform float uPointerStrength;
uniform float uRefraction;
uniform float uRipple;
uniform float uMotion;
uniform vec3 uColor;

in vec2 vUv;
out vec4 fragColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);

  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));

  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  for (int i = 0; i < 4; i++) {
    value += amplitude * noise(p);
    p *= 2.02;
    amplitude *= 0.5;
  }
  return value;
}

vec4 sampleText(vec2 uv) {
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
    return vec4(0.0);
  }
  return texture(uTextTexture, uv);
}

void main() {
  vec2 uv = vUv;
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  float time = uTime * uSpeed;
  float scale = max(uWarpScale, 0.001);

  vec2 drift = vec2(time * 0.055, -time * 0.045);
  float n1 = fbm(uv * scale * 3.1 + drift);
  float n2 = fbm((uv + 19.17) * scale * 3.4 - drift.yx);
  vec2 ambient = (vec2(n1, n2) - 0.5) * uWarpStrength * 0.045 * uMotion;

  vec2 pointerDelta = uv - uPointer;
  vec2 aspectDelta = vec2(pointerDelta.x * aspect, pointerDelta.y);
  float dist = length(aspectDelta);
  float radius = max(uPointerInfluence, 0.001);
  float t = clamp(dist / radius, 0.0, 1.0);
  float lens = smoothstep(radius, 0.0, dist) * uPointerActive;
  float bulge = t * (1.0 - t) * (1.0 - t) * 6.75 * uPointerActive;
  vec2 dir = dist > 0.0001 ? vec2(aspectDelta.x / aspect, aspectDelta.y) / dist : vec2(0.0);

  float rippleWave = sin(dist * 28.0 - time * 4.2) * 0.5 + 0.5;
  float rippleRing = (rippleWave - 0.5) * uRipple;
  vec2 pointerWarp = -dir * bulge * uPointerStrength * 0.045;
  pointerWarp += dir * rippleRing * bulge * uPointerStrength * 0.016;

  vec2 displaced = uv + ambient + pointerWarp;
  vec2 splitDir = ambient + pointerWarp;
  float splitLen = length(splitDir);
  splitDir = splitLen > 0.00001 ? splitDir / splitLen : vec2(0.7071, 0.7071);
  vec2 split = splitDir * uRefraction * 0.16 * (0.35 + lens * 1.65);

  vec4 base = sampleText(displaced);
  float r = sampleText(displaced + split).a;
  float g = base.a;
  float b = sampleText(displaced - split).a;
  float a = max(max(sampleText(displaced + split).a, base.a), sampleText(displaced - split).a);

  vec3 color = vec3(r, g, b) * uColor + lens * base.a * 0.055;
  // Anchor the ink tooth to the same source coordinates as the glyph. The
  // texture therefore bends with the letter instead of sitting on the screen,
  // while smooth value noise keeps fine pointer warps from making it sparkle.
  vec2 inkPx = displaced * uResolution;
  float inkGrain = noise(inkPx * 0.35 + vec2(17.0, 53.0));
  float inkLuma = dot(uColor, vec3(0.2126, 0.7152, 0.0722));
  float grainDepth = mix(0.022, 0.014, smoothstep(0.55, 0.85, inkLuma));
  float inkCoverage = 1.0 - grainDepth * (1.0 - inkGrain);
  fragColor = vec4(color, a * inkCoverage);
}
`

const getFontValue = value => (typeof value === 'number' ? `${value}px` : value)

const measureLine = (ctx, line, letterSpacing, nativeLetterSpacing) => {
  if (nativeLetterSpacing) return ctx.measureText(line).width

  const chars = Array.from(line)
  const textWidth = chars.reduce((width, char) => width + ctx.measureText(char).width, 0)
  return textWidth + Math.max(0, chars.length - 1) * letterSpacing
}

const drawLine = (ctx, line, x, y, letterSpacing, nativeLetterSpacing) => {
  if (nativeLetterSpacing) {
    ctx.textAlign = 'center'
    ctx.fillText(line, x, y)
    return
  }

  ctx.textAlign = 'left'
  const chars = Array.from(line)
  let cursor = x - measureLine(ctx, line, letterSpacing, false) / 2

  chars.forEach((char, index) => {
    ctx.fillText(char, cursor, y)
    cursor += ctx.measureText(char).width + (index === chars.length - 1 ? 0 : letterSpacing)
  })
}

const buildTextCanvas = ({ container, width, height, dpr, props }) => {
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.floor(width * dpr))
  canvas.height = Math.max(1, Math.floor(height * dpr))

  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas

  const probe = document.createElement('span')
  probe.textContent = props.text
  Object.assign(probe.style, {
    position: 'absolute',
    visibility: 'hidden',
    pointerEvents: 'none',
    whiteSpace: 'pre',
    inset: '0 auto auto 0',
    fontFamily: props.fontFamily,
    fontSize: getFontValue(props.fontSize),
    fontStyle: props.fontStyle,
    fontWeight: String(props.fontWeight),
    letterSpacing: getFontValue(props.letterSpacing),
    lineHeight: typeof props.lineHeight === 'number' ? String(props.lineHeight) : props.lineHeight,
  })
  container.appendChild(probe)
  const computed = window.getComputedStyle(probe)
  let fontSizePx = parseFloat(computed.fontSize) || 96
  const fontFamily = computed.fontFamily || 'sans-serif'
  const fontStyle = computed.fontStyle || 'normal'
  const fontWeight = computed.fontWeight || String(props.fontWeight)
  let letterSpacing = computed.letterSpacing === 'normal' ? 0 : parseFloat(computed.letterSpacing) || 0
  let lineHeight = parseFloat(computed.lineHeight)
  if (!Number.isFinite(lineHeight)) {
    lineHeight = fontSizePx * (typeof props.lineHeight === 'number' ? props.lineHeight : 0.92)
  }
  probe.remove()

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, width, height)
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#ffffff'
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  if ('fontKerning' in ctx) ctx.fontKerning = computed.fontKerning || 'normal'

  const lines = String(props.text || '').split('\n')
  const nativeLetterSpacing = 'letterSpacing' in ctx
  const applyFont = () => {
    ctx.font = `${fontStyle} ${fontWeight} ${fontSizePx}px ${fontFamily}`
    if (nativeLetterSpacing) ctx.letterSpacing = `${letterSpacing}px`
  }
  applyFont()

  const maxWidth = width * Math.max(props.fitWidth, 0.001)
  const maxHeight = height * Math.max(props.fitHeight, 0.001)
  const widest = Math.max(...lines.map(line => measureLine(ctx, line, letterSpacing, nativeLetterSpacing)), 1)
  const blockHeight = Math.max(lineHeight * lines.length, 1)
  const fit = Math.min(1, maxWidth / widest, maxHeight / blockHeight)

  if (fit < 1) {
    fontSizePx *= fit
    letterSpacing *= fit
    lineHeight *= fit
    applyFont()
  }

  const startY = height / 2 - (lineHeight * (lines.length - 1)) / 2
  lines.forEach((line, index) => {
    drawLine(ctx, line, width / 2, startY + index * lineHeight, letterSpacing, nativeLetterSpacing)
  })

  return canvas
}

const syncUniforms = (program, props) => {
  const uniforms = program.uniforms
  uniforms.uWarpStrength.value = props.warpStrength
  uniforms.uWarpScale.value = props.warpScale
  uniforms.uSpeed.value = props.speed
  uniforms.uPointerInfluence.value = props.pointerInfluence
  uniforms.uPointerStrength.value = props.pointerStrength
  uniforms.uRefraction.value = props.refraction
  uniforms.uRipple.value = props.ripple ? 1 : 0
}

const resolveColor = (container, value) => {
  const probe = document.createElement('span')
  probe.style.position = 'absolute'
  probe.style.visibility = 'hidden'
  probe.style.pointerEvents = 'none'
  probe.style.color = value === 'currentColor' ? 'inherit' : value
  container.appendChild(probe)
  const resolved = window.getComputedStyle(probe).color
  probe.remove()

  const channels = resolved.match(/[\d.]+/g)?.slice(0, 3).map(Number)
  if (!channels || channels.length < 3) return [1, 1, 1]
  return channels.map(channel => channel / 255)
}

const WarpText = ({
  text = 'Bend the moment',
  color = '#f8f5ff',
  warpStrength = 0.08,
  warpScale = 1.7,
  speed = 0.55,
  pointerInfluence = 0.42,
  pointerStrength = 0.38,
  refraction = 0.018,
  ripple = true,
  fontSize = 'clamp(3rem, 10vw, 9rem)',
  fontWeight = 800,
  fontFamily = 'inherit',
  fontStyle = 'inherit',
  letterSpacing = '-0.06em',
  lineHeight = 0.9,
  fitWidth = 0.86,
  fitHeight = 0.78,
  ariaHidden = false,
  onReadyChange,
  className = '',
  style,
}) => {
  const containerRef = useRef(null)
  const readyCallbackRef = useRef(onReadyChange)
  const propsRef = useRef({
    text,
    color,
    fontSize,
    fontWeight,
    fontFamily,
    fontStyle,
    letterSpacing,
    lineHeight,
    fitWidth,
    fitHeight,
    warpStrength,
    warpScale,
    speed,
    pointerInfluence,
    pointerStrength,
    refraction,
    ripple,
  })
  const contextRef = useRef(null)

  useEffect(() => {
    readyCallbackRef.current = onReadyChange
  }, [onReadyChange])

  useEffect(() => {
    propsRef.current = {
      text,
      color,
      fontSize,
      fontWeight,
      fontFamily,
      fontStyle,
      letterSpacing,
      lineHeight,
      fitWidth,
      fitHeight,
      warpStrength,
      warpScale,
      speed,
      pointerInfluence,
      pointerStrength,
      refraction,
      ripple,
    }

    if (contextRef.current) {
      syncUniforms(contextRef.current.program, propsRef.current)
      contextRef.current.updateColor()
      contextRef.current.rasterize()
      contextRef.current.requestLoop()
    }
  }, [
    text,
    color,
    fontSize,
    fontWeight,
    fontFamily,
    fontStyle,
    letterSpacing,
    lineHeight,
    fitWidth,
    fitHeight,
    warpStrength,
    warpScale,
    speed,
    pointerInfluence,
    pointerStrength,
    refraction,
    ripple,
  ])

  useEffect(() => {
    const container = containerRef.current
    if (!container || typeof window === 'undefined') return undefined

    let renderer
    let gl
    let program
    let geometry
    let mesh
    let texture
    let canvas
    let resizeObserver
    let intersectionObserver
    let raf = 0
    let themeColorTimer = 0
    let disposed = false
    let contextLost = false
    let visible = true
    let pageVisible = !document.hidden
    let reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    let rasterVersion = 0

    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, active: 0, activeTarget: 0 }
    const startTime = performance.now()
    const reportReady = value => readyCallbackRef.current?.(value)
    reportReady(false)

    try {
      renderer = new Renderer({
        webgl: 2,
        alpha: true,
        premultipliedAlpha: false,
        antialias: true,
        dpr: Math.min(window.devicePixelRatio || 1, 2),
      })
      gl = renderer.gl
      gl.clearColor(0, 0, 0, 0)

      canvas = gl.canvas
      canvas.style.position = 'absolute'
      canvas.style.inset = '0'
      canvas.style.width = '100%'
      canvas.style.height = '100%'
      canvas.style.display = 'block'
      canvas.setAttribute('aria-hidden', 'true')
      container.appendChild(canvas)

      texture = new Texture(gl, {
        generateMipmaps: false,
        minFilter: gl.LINEAR,
        magFilter: gl.LINEAR,
        wrapS: gl.CLAMP_TO_EDGE,
        wrapT: gl.CLAMP_TO_EDGE,
      })
      geometry = new Triangle(gl)
      program = new Program(gl, {
        vertex,
        fragment,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        uniforms: {
          uTextTexture: { value: texture },
          uResolution: { value: new Float32Array([1, 1]) },
          uPointer: { value: new Float32Array([0.5, 0.5]) },
          uPointerActive: { value: 0 },
          uTime: { value: 0 },
          uWarpStrength: { value: propsRef.current.warpStrength },
          uWarpScale: { value: propsRef.current.warpScale },
          uSpeed: { value: propsRef.current.speed },
          uPointerInfluence: { value: propsRef.current.pointerInfluence },
          uPointerStrength: { value: propsRef.current.pointerStrength },
          uRefraction: { value: propsRef.current.refraction },
          uRipple: { value: propsRef.current.ripple ? 1 : 0 },
          uMotion: { value: reduceMotion ? 0 : 1 },
          uColor: { value: new Float32Array([1, 1, 1]) },
        },
      })
      mesh = new Mesh(gl, { geometry, program })
    } catch (error) {
      console.warn('WarpText: WebGL could not be initialized.', error)
      reportReady(false)
      if (canvas?.parentNode === container) container.removeChild(canvas)
      return undefined
    }

    const renderOnce = () => {
      if (disposed || contextLost) return
      renderer.render({ scene: mesh })
    }

    const updateColor = () => {
      const [red, green, blue] = resolveColor(container, propsRef.current.color)
      const uniform = program.uniforms.uColor.value
      uniform[0] = red
      uniform[1] = green
      uniform[2] = blue
      renderOnce()
    }

    const rasterize = async () => {
      const version = ++rasterVersion
      if (document.fonts?.ready) {
        try {
          await document.fonts.ready
        } catch {
          // The fallback DOM text remains visible if the font set rejects.
        }
      }
      if (disposed || contextLost || version !== rasterVersion) return

      const rect = container.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) return

      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const textCanvas = buildTextCanvas({
        container,
        width: rect.width,
        height: rect.height,
        dpr,
        props: propsRef.current,
      })
      texture.image = textCanvas
      texture.needsUpdate = true
      renderOnce()
      reportReady(true)
    }

    const resize = () => {
      if (disposed || contextLost) return
      const rect = container.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) return

      renderer.dpr = Math.min(window.devicePixelRatio || 1, 2)
      renderer.setSize(rect.width, rect.height)
      program.uniforms.uResolution.value[0] = gl.drawingBufferWidth
      program.uniforms.uResolution.value[1] = gl.drawingBufferHeight
      rasterize()
    }

    const onPointerMove = event => {
      if (reduceMotion || event.pointerType === 'touch') return
      const rect = canvas.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) return
      pointer.tx = (event.clientX - rect.left) / rect.width
      pointer.ty = 1 - (event.clientY - rect.top) / rect.height
      pointer.activeTarget = 1
      requestLoop()
    }

    const onPointerLeave = () => {
      pointer.activeTarget = 0
    }

    const loop = now => {
      raf = 0
      if (disposed || contextLost || reduceMotion || !visible || !pageVisible) return

      const elapsed = (now - startTime) * 0.001
      const damping = pointer.activeTarget > 0 ? 0.12 : 0.055
      pointer.x += (pointer.tx - pointer.x) * damping
      pointer.y += (pointer.ty - pointer.y) * damping
      pointer.active += (pointer.activeTarget - pointer.active) * 0.085

      program.uniforms.uPointer.value[0] = pointer.x
      program.uniforms.uPointer.value[1] = pointer.y
      program.uniforms.uPointerActive.value = pointer.active
      program.uniforms.uTime.value = elapsed

      renderOnce()
      if (
        Math.abs(propsRef.current.warpStrength) < 0.0001 &&
        pointer.activeTarget === 0 &&
        pointer.active < 0.001
      ) {
        pointer.active = 0
        program.uniforms.uPointerActive.value = 0
        return
      }
      raf = requestAnimationFrame(loop)
    }

    const requestLoop = () => {
      if (!disposed && !contextLost && !reduceMotion && visible && pageVisible && !raf) {
        raf = requestAnimationFrame(loop)
      }
    }

    const onContextLost = event => {
      event.preventDefault()
      contextLost = true
      reportReady(false)
      if (raf) cancelAnimationFrame(raf)
      raf = 0
    }

    const onVisibility = () => {
      pageVisible = !document.hidden
      if (pageVisible) requestLoop()
      if (!pageVisible && raf) {
        cancelAnimationFrame(raf)
        raf = 0
      }
    }

    const mediaQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    const onReducedMotion = event => {
      reduceMotion = event.matches
      program.uniforms.uMotion.value = reduceMotion ? 0 : 1
      if (reduceMotion) {
        pointer.active = 0
        pointer.activeTarget = 0
        program.uniforms.uPointerActive.value = 0
        program.uniforms.uTime.value = 0
        if (raf) cancelAnimationFrame(raf)
        raf = 0
        renderOnce()
      } else {
        requestLoop()
      }
    }

    const onThemeChange = () => {
      window.clearTimeout(themeColorTimer)
      let stepsRemaining = 14

      const followTransition = () => {
        updateColor()
        stepsRemaining -= 1
        if (stepsRemaining > 0) {
          themeColorTimer = window.setTimeout(followTransition, 100)
        } else {
          themeColorTimer = 0
        }
      }

      followTransition()
    }

    resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(container)

    intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        if (visible) requestLoop()
        if (!visible && raf) {
          cancelAnimationFrame(raf)
          raf = 0
        }
      },
      { threshold: 0 },
    )
    intersectionObserver.observe(container)

    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerleave', onPointerLeave)
    canvas.addEventListener('webglcontextlost', onContextLost, false)
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('themechange', onThemeChange)
    mediaQuery?.addEventListener('change', onReducedMotion)

    syncUniforms(program, propsRef.current)
    updateColor()
    contextRef.current = { program, rasterize, updateColor, requestLoop }
    resize()
    requestLoop()

    return () => {
      disposed = true
      contextRef.current = null
      if (raf) cancelAnimationFrame(raf)
      window.clearTimeout(themeColorTimer)
      resizeObserver?.disconnect()
      intersectionObserver?.disconnect()
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerleave', onPointerLeave)
      canvas.removeEventListener('webglcontextlost', onContextLost)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('themechange', onThemeChange)
      mediaQuery?.removeEventListener('change', onReducedMotion)

      if (!contextLost) {
        try {
          if (texture?.texture) gl.deleteTexture(texture.texture)
          geometry?.remove?.()
          program?.remove?.()
          gl.getExtension('WEBGL_lose_context')?.loseContext()
        } catch {
          // Context teardown is best-effort because the browser may own it already.
        }
      }

      if (canvas.parentNode === container) container.removeChild(canvas)
    }
  }, [])

  return (
    <span
      ref={containerRef}
      className={`relative block min-h-[220px] w-full overflow-hidden isolate ${className}`.trim()}
      style={style}
      role={ariaHidden ? undefined : 'img'}
      aria-label={ariaHidden ? undefined : text}
      aria-hidden={ariaHidden ? 'true' : undefined}
    />
  )
}

export default WarpText
