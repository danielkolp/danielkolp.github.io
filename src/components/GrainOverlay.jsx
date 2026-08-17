import { useSyncExternalStore } from 'react'
import { PaperTexture } from '@paper-design/shaders-react'

function subscribeToTheme(onChange) {
  window.addEventListener('themechange', onChange)
  return () => window.removeEventListener('themechange', onChange)
}

function readTheme() {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
}

function readThemeOnServer() {
  return 'light'
}

const TONE = {
  light: {
    paper: 'rgba(105, 88, 70, 0.14)',
    dither: 'rgba(31, 20, 10, 0.095)',
  },
  dark: {
    paper: 'rgba(255, 244, 225, 0.025)',
    dither: 'rgba(255, 241, 218, 0.065)',
  },
}

export default function GrainOverlay({ paper = {} }) {
  const theme = useSyncExternalStore(subscribeToTheme, readTheme, readThemeOnServer)

  const tone = TONE[theme]

  const paperProps = {
    // Fine fibres rather than obvious cloudy noise.
    scale: 8,
    contrast: 0.2,
    roughness: 0.62,
    fiber: 0.5,
    fiberSize: 0.075,

    // A tiny amount of unevenness stops the surface feeling computer-perfect.
    crumples: 0.015,
    folds: 0,
    drops: 0,
    fade: 0.03,

    colorFront: tone.paper,
    colorBack: 'rgba(0, 0, 0, 0)',
    speed: 0,

    ...paper,
  }

  return (
    <div className="grain-overlay" aria-hidden="true">
      <PaperTexture className="grain-overlay__layer grain-overlay__paper" {...paperProps} />
    </div>
  )
}
