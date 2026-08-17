import { useEffect, useRef, useState } from 'react'
import { Renderer, Program, Mesh, Triangle } from 'ogl'

// The hero -> work seam. This is not an ornament floating above the boundary:
// it *replaces* the `border-t border-line` rule that every other section carries,
// at the same position and the same width. Same rule language as the rest of the
// page, except this one is molten — a continuous orange thread with drops
// swelling out of it, so the seam is unmistakably a divider and unmistakably
// this brand.

const vertex = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`

const fragment = `#version 300 es
precision highp float;
uniform vec2 iResolution;
uniform float iTime;
out vec4 outColor;

#define BLOBS 7

float hash(float n) { return fract(sin(n) * 43758.5453123); }

// One long swell across the band. Two harmonics only — enough for the thread to
// breathe, not enough to read as a squiggle.
float seamWave(float x01, float t) {
  return sin(x01 * 6.2831853 * 1.05 + t * 0.19) * 0.070
    + sin(x01 * 6.2831853 * 2.60 - t * 0.13) * 0.022;
}

void main() {
  float aspect = iResolution.x / max(iResolution.y, 1.0);
  vec2 q = (gl_FragCoord.xy - 0.5 * iResolution) / max(iResolution.y, 1.0);
  float x01 = clamp((q.x / max(aspect, 0.001)) + 0.5, 0.0, 1.0);

  // Wave height and stroke weight only ease off a little on narrow viewports —
  // the line still has to read as a rule.
  float scale = mix(0.72, 1.0, smoothstep(2.6, 8.0, aspect));

  // Bulge size is a fraction of the band height, so on a phone the same seven
  // would swallow twice as much of the width as they do on desktop. This pulls
  // them back to roughly the same share of the line at every breakpoint.
  float dropScale = mix(0.40, 1.0, smoothstep(3.5, 11.0, aspect));

  // The thread runs edge to edge like the border it replaces, but thins toward
  // the ends so the middle stays the focal stroke. It never drops to zero —
  // a rule that fades out mid-page would read as a mistake.
  float ends = smoothstep(0.0, 0.16, x01) * (1.0 - smoothstep(0.84, 1.0, x01));
  float stroke = mix(0.34, 1.0, ends * ends * (3.0 - 2.0 * ends));

  float wave = seamWave(x01, iTime) * scale;
  float dy = q.y - wave;

  // The thread is a term in the same metaball field as the drops, and it is
  // thick enough (~5px) that a drop merges into it through a proper neck. This
  // is the whole trick: on a hairline the same drops read as beads on a wire.
  float thick = 0.024 * scale * stroke;
  float thread = (thick * thick) / max(dy * dy, 1e-6);

  float drops = 0.0;
  for (int i = 0; i < BLOBS; i++) {
    float fi = float(i);
    float h1 = hash(fi * 1.7 + 3.1);
    float h2 = hash(fi * 2.3 + 7.7);
    float h3 = hash(fi * 3.9 + 1.9);
    float h4 = hash(fi * 6.1 + 4.3);

    // Uneven spacing and uneven speed, so the rhythm never repeats.
    float p = fract((fi + h1 * 0.75) / float(BLOBS) + iTime * (0.010 + h2 * 0.013));
    float cy = seamWave(p, iTime) * scale
      + sin(iTime * (0.28 + h2 * 0.22) + h3 * 6.2831853) * 0.034 * scale * h4;

    // Sizes vary hard — squaring the roll leaves most of them a faint ripple and
    // two or three a real belly, which is what kills the repeating-pattern read.
    float r = (0.040 + h3 * h3 * 0.120) * scale * stroke;
    r *= 0.90 + 0.10 * sin(iTime * (0.36 + h1 * 0.30) + h2 * 6.2831853);

    vec2 d = q - vec2((p - 0.5) * aspect, cy);
    d.x *= 0.40 + h4 * 0.22; // stretched along the flow: bulges, not dots
    drops += (r * r) / max(dot(d, d), 1e-5);
  }

  float field = thread + drops;

  // Distance-estimated edge: ~1px of coverage regardless of how steep the field
  // is locally, so the contour stays pixel-crisp instead of feathering out.
  float surface = clamp((field - 1.0) / max(fwidth(field), 1e-6) + 0.5, 0.0, 1.0);
  // That estimate degenerates at a blob's core, where the field and its gradient
  // both blow up and the ratio collapses back toward 0.5 — which punches a
  // translucent crease down the middle of the stroke. Anything comfortably
  // inside the isosurface is solid, and the estimate keeps the rim.
  surface = max(surface, smoothstep(1.0, 1.7, field));
  if (surface <= 0.002) {
    outColor = vec4(0.0);
    return;
  }

  // Bulges light UP toward warm gold. Never a darker edge — that reads as a border.
  // Kept deliberately tight: only the fattest part of a bulge lifts, otherwise
  // the whole seam goes pale and loses the orange.
  // sqrt() first: the raw field falls off as 1/d², which concentrates the lift
  // into a hairline streak down the middle of a belly and reads as an artifact.
  // Square-rooted it spreads across the whole bulge, the way heat actually sits.
  float heat = smoothstep(0.35, 1.15, sqrt(drops));
  vec3 col = mix(vec3(1.0, 0.416, 0.0), vec3(1.0, 0.647, 0.220), heat);

  outColor = vec4(col, surface * mix(0.86, 1.0, stroke));
}
`

export default function LiquidDivider() {
  const containerRef = useRef(null)
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduced(query.matches)
    sync()
    query.addEventListener?.('change', sync)
    return () => query.removeEventListener?.('change', sync)
  }, [])

  useEffect(() => {
    if (reduced) return
    const container = containerRef.current
    if (!container) return

    const renderer = new Renderer({
      alpha: true,
      premultipliedAlpha: false,
      antialias: false,
      dpr: Math.min(Math.max(window.devicePixelRatio || 1, 2), 2.5),
    })
    const gl = renderer.gl
    gl.clearColor(0, 0, 0, 0)
    const canvas = gl.canvas
    canvas.style.width = '100%'
    canvas.style.height = '100%'
    canvas.style.display = 'block'
    container.appendChild(canvas)

    const program = new Program(gl, {
      vertex,
      fragment,
      uniforms: {
        iTime: { value: 0 },
        iResolution: { value: new Float32Array([1, 1]) },
      },
    })
    const mesh = new Mesh(gl, { geometry: new Triangle(gl), program })

    const setSize = () => {
      const rect = container.getBoundingClientRect()
      renderer.setSize(Math.max(1, Math.floor(rect.width)), Math.max(1, Math.floor(rect.height)))
      program.uniforms.iResolution.value[0] = gl.drawingBufferWidth
      program.uniforms.iResolution.value[1] = gl.drawingBufferHeight
    }
    const resizeObserver = new ResizeObserver(setSize)
    resizeObserver.observe(container)
    setSize()

    let raf = 0
    const start = performance.now()
    const loop = (time) => {
      program.uniforms.iTime.value = (time - start) * 0.001
      renderer.render({ scene: mesh })
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      resizeObserver.disconnect()
      try {
        container.removeChild(canvas)
      } catch {
        // Canvas may already be detached during hot reload.
      }
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [reduced])

  if (reduced) {
    return <div className="liquid-divider-fallback" aria-hidden="true" />
  }

  return (
    <div className="liquid-divider" aria-hidden="true">
      <div ref={containerRef} className="liquid-divider__canvas" />
    </div>
  )
}
