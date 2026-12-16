import { lazy, Suspense, useCallback, useRef, useState, useSyncExternalStore } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import { featuredOrder, projectsData } from '../data/projects'

const WarpText = lazy(() => import('./WarpText'))
const HeroCarousel = lazy(() => import('./HeroCarousel'))

// The reel's plates, in the front page's running order. The folio is the
// project's position in that order rather than its id, so a plate up here and
// a row down in the work index carry the same number.
const reelItems = featuredOrder
  .map((id, index) => {
    const project = projectsData[id]
    if (!project) return null
    return {
      id,
      folio: String(index + 1).padStart(2, '0'),
      title: project.title,
      year: project.year,
      kind: project.kind ?? 'Project',
      image: project.heroArt ?? project.image,
    }
  })
  .filter(Boolean)

// The reel needs a column of its own beside the name, and below 1280px there
// is no such column — the statement is already using it. Narrow viewports get
// the type-only hero they had before, and never pay for the WebGL or the
// screenshots behind it.
const REEL_QUERY = '(min-width: 1280px)'
const PHONE_QUERY = '(max-width: 767px)'

function subscribeToReelSpace(onChange) {
  const query = window.matchMedia(REEL_QUERY)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

const readReelSpace = () => window.matchMedia(REEL_QUERY).matches
const readReelSpaceOnServer = () => false

function subscribeToPhone(onChange) {
  const query = window.matchMedia(PHONE_QUERY)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

const readPhone = () => window.matchMedia(PHONE_QUERY).matches
const readPhoneOnServer = () => false

// Type-only hero. Every line arrives by sliding up out of its own clipped box —
// the glyph edges stay sharp the whole way, so nothing fades in through grey.
const group = {
  hidden: {},
  visible: { transition: { delayChildren: 0.06, staggerChildren: 0.07 } },
}

const maskLine = {
  hidden: { y: '115%' },
  visible: { y: '0%' },
}

const labelClass = 'font-mono text-[0.68rem] uppercase tracking-[0.2em] text-muted'

const warpFrameStyle = {
  position: 'absolute',
  inset: '-0.18em -0.1em',
  width: 'auto',
  height: 'auto',
  minHeight: 0,
}

// Clips its child so the slide-up reads as type emerging from behind a rule.
// `pb-[0.12em]` keeps serif descenders from being shaved off by the clip.
function Line({ children, className = '' }) {
  return (
    <span className={`block overflow-hidden pb-[0.12em] ${className}`}>
      <motion.span variants={maskLine} className="block">
        {children}
      </motion.span>
    </span>
  )
}

function WarpedWord({ children }) {
  const [isReady, setIsReady] = useState(false)
  const text = String(children)

  return (
    <span className="relative inline-block align-baseline">
      <span className={isReady ? 'text-transparent' : undefined}>{text}</span>
      <Suspense fallback={null}>
        <WarpText
          text={text}
          color="currentColor"
          warpStrength={0}
          warpScale={1.7}
          speed={0.55}
          pointerInfluence={0.42}
          pointerStrength={0.9}
          refraction={0.005}
          ripple
          fontSize="inherit"
          fontWeight="inherit"
          fontFamily="inherit"
          fontStyle="inherit"
          letterSpacing="inherit"
          lineHeight="inherit"
          fitWidth={1}
          fitHeight={1}
          ariaHidden
          onReadyChange={setIsReady}
          className="pointer-events-auto"
          style={warpFrameStyle}
        />
      </Suspense>
    </span>
  )
}

// Scroll depth. The name and the statement leave the page at different rates,
// so the hero has layers rather than being one flat card sliding away.
// Positive values mean "hangs back": the headline lingers while the page moves
// out from under it, and the closing rule stays on the page's own plane as the
// reference the other two are measured against.
const DEPTH = { name: 76, deck: 40 }
const depthSpring = { stiffness: 90, damping: 26, mass: 0.5 }

// Whole pixels only. A spring left to its own devices lands on fractional
// offsets, and a fractional offset resamples both the glyphs and the WebGL
// canvas sitting on top of them — 76px of drift is not worth a soft `Kolpakov`.
const toWholePx = (value) => `${Math.round(value)}px`

export default function Hero() {
  const heroRef = useRef(null)
  const reduced = useReducedMotion()
  const navigate = useNavigate()

  const hasReelSpace = useSyncExternalStore(
    subscribeToReelSpace,
    readReelSpace,
    readReelSpaceOnServer,
  )
  const isPhone = useSyncExternalStore(subscribeToPhone, readPhone, readPhoneOnServer)
  // A machine without WebGL2 gets the type-only hero back, whole, rather than
  // a hero with a hole where the reel was meant to be.
  const [reelFailed, setReelFailed] = useState(false)
  const [activeReel, setActiveReel] = useState(0)
  const showReel = hasReelSpace && !reelFailed && reelItems.length > 0
  const active = reelItems[activeReel] ?? reelItems[0]

  const onReelFailure = useCallback(() => setReelFailed(true), [])
  const onReelActive = useCallback((index) => {
    if (index >= 0) setActiveReel(index)
  }, [])
  const onReelSelect = useCallback(
    (index) => {
      const item = reelItems[index]
      if (item) navigate(`/project/${item.id}`)
    },
    [navigate],
  )

  // 'start start' rather than the usual 'start end': the hero is already on
  // screen at load, so a pass that begins when the element enters the viewport
  // would render it pre-offset before a single pixel had been scrolled.
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })

  // Handed down as custom properties rather than applied to the elements as
  // motion components. `Line` relies on the variant tree under the hero group
  // to stagger, and Motion counts the nearest motion descendants as that
  // group's children — putting a motion.h1 in between made the two halves of
  // the name one stagger step instead of two, so they arrived together.
  const nameShift = useTransform(
    useSpring(useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : DEPTH.name]), depthSpring),
    toWholePx,
  )
  const deckShift = useTransform(
    useSpring(useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : DEPTH.deck]), depthSpring),
    toWholePx,
  )

  return (
    <motion.section
      ref={heroRef}
      id="top"
      data-reel={showReel ? 'on' : 'off'}
      style={{ '--hero-name-y': nameShift, '--hero-deck-y': deckShift }}
      className="hero relative flex min-h-[88svh] flex-col justify-between px-10 pb-[clamp(2.75rem,5vh,4.25rem)] pt-[clamp(3.5rem,11vh,7rem)] max-md:min-h-0 max-md:px-5"
    >
      {/* The reel sits under the type and bleeds off the right edge of the
          sheet. It carries no information the page does not also state in
          words — the work index below is the readable list — so it stays out
          of the accessibility tree apart from its own readout link. */}
      {showReel ? (
        <div className="hero-reel">
          <Suspense fallback={null}>
            <HeroCarousel
              items={reelItems}
              onActiveChange={onReelActive}
              onSelect={onReelSelect}
              onFailure={onReelFailure}
            />
          </Suspense>
        </div>
      ) : null}

      <motion.div
        variants={group}
        initial="hidden"
        animate="visible"
        className="hero-body mx-auto flex w-full max-w-[1400px] flex-1 flex-col justify-between gap-[clamp(3rem,10vh,7rem)] max-md:flex-none max-md:justify-start max-md:gap-0"
      >
        {/* The dateline. A masthead line is what tells you the thing you are
            looking at is a printed page rather than a screen, and it costs two
            mono labels and the rule they sit on. It leads the stagger, so the
            page opens by drawing its own top edge. */}
        <div className="hero-dateline max-md:hidden">
        
        </div>

        {/* "Kolpakov" runs to roughly two-thirds of the container, so stacking
            the statement under it left the whole right side of the viewport
            empty. What fills that side now decides how these two sit: with the
            reel running, the type keeps to its own column and the statement
            stacks beneath the name; without it, the two pair off on a shared
            baseline and the void becomes the gap between them. Both cases live
            in `.hero-copy` in index.css, keyed on the section's `data-reel`. */}
        <div className="hero-copy">
          <h1 className="hero-name m-0 font-serif text-[clamp(3.4rem,13vw,13.5rem)] font-normal leading-[0.84] tracking-[-0.035em]">
            {/* The space is a real text node between two block spans: invisible
                on screen, but it keeps textContent "Daniel Kolpakov" for
                crawlers and copy-paste rather than one run-on word. */}
            <Line className="!overflow-clip [overflow-clip-margin:0.18em]">
              <WarpedWord>Daniel</WarpedWord>
            </Line>{' '}
            {/* The surname is set in the italic. Source Serif 4 ships a real
                italic — a drawn face, not a slant — and it is declared as the
                `font-style: italic` member of the same family, so `italic`
                here picks up SourceSerif4-Italic.ttf rather than a synthesised
                oblique. WarpText resolves `fontStyle="inherit"` off a probe
                span mounted inside this element, so the WebGL rasterisation
                inherits the italic too and the two layers stay registered. */}
            <Line className="italic !overflow-clip [overflow-clip-margin:0.3em]">
              <WarpedWord>Kolpakov</WarpedWord>
            </Line>
          </h1>

          <div className="hero-deck mt-8 max-w-[38rem] text-[clamp(1.05rem,1.6vw,1.35rem)] leading-[1.5] text-secondary max-md:mt-6">
            <Line>Front-end developer &amp; web designer in Metro Vancouver.</Line>
            <ul aria-label="Featured case studies" className="m-0 mt-5 grid list-none gap-3 p-0 text-base">
              <li>
                <Link to="/project/02" className="rounded-sm font-medium text-primary underline decoration-1 underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">Crates case study</Link>
                <span className="block text-sm text-secondary">React music discovery with API-backed filters and an in-app player.</span>
              </li>
              <li>
                <Link to="/project/05" className="rounded-sm font-medium text-primary underline decoration-1 underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">Prompt Engine case study</Link>
                <span className="block text-sm text-secondary">A React tool for turning rough instructions into reusable prompts.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Under 1280px the ribbon has no column to bleed into, and the hero
            fell back to type alone — the plates, which are the work, only
            existed on desktop. The same items run here as a scroll-snap strip:
            one native scroller, no WebGL, no drag physics, and the images are
            the ones the work index below already ships. This also catches the
            WebGL2 failure case at full width, where the alternative was a hero
            with a hole in it. */}
        {showReel || isPhone ? null : (
          <div className="hero-strip -mr-10 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 pr-10 max-md:-mr-5 max-md:gap-3 max-md:pr-5">
            {reelItems.map((item) => (
              <Link
                key={item.id}
                to={`/project/${item.id}`}
                className="block w-[min(62vw,17rem)] shrink-0 snap-start no-underline"
              >
                {/* `object-contain` on an ink ground, not `object-cover` on
                    paper: these are white wordmarks with transparent grounds,
                    so they reverse out of the plate the way the reel's do
                    upstairs. Covered and unpainted, they were invisible. */}
                <img
                  src={item.image}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  decoding="async"
                  className="hero-strip__plate aspect-[4/3] w-full object-contain p-6"
                />
                {/* Stacked, matching `.hero-reel__lines`. Spread across the
                    plate on one line, the last cell sat a gap away from the
                    next plate's first cell and the two captions read as one
                    run-on row. */}
                <span className={`mt-3 grid gap-1.5 ${labelClass}`}>
                  <span className="truncate text-primary">{item.title}</span>
                  <span>
                    {item.year} / {item.kind}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        )}
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7, duration: 0.6 }}
        className="hero-fold mx-auto mt-[clamp(2.5rem,8vh,5rem)] flex w-full max-w-[1400px] items-baseline justify-between gap-x-8 gap-y-7 pt-5 max-[560px]:flex-col max-[560px]:items-start"
      >
        {showReel ? (
          /* The readout shares the closing strip's normal flow instead of the
             reel's viewport-relative overlay. Its own column is therefore
             reserved at every desktop width and can never cross the hero copy. */
          <Link to={`/project/${active.id}`} className="hero-reel__readout">
            <span className="hero-reel__tick" aria-hidden="true" />
            {/* Keyed on the project, so the caption is remounted when the reel
                turns over and replays its own arrival rather than swapping
                letters in place. */}
            <span key={active.id} className="hero-reel__lines">
              <span className="hero-reel__title">
                <span>{active.title}</span>
                <span className="hero-reel__lead" aria-hidden="true" />
              </span>
              <span>{active.year}</span>
              <span>{active.kind}</span>
            </span>
          </Link>
        ) : isPhone ? null : (
          <p className={`hero-status m-0 ${labelClass}`} />
        )}

        {/* The featured links lead to two case studies; this jumps to the full index. */}
        <a href="#work" className={`hero-jump ${labelClass}`}>
          Selected work
          <span className="hero-jump__arrow" aria-hidden="true">
            &#8595;
          </span>
        </a>
      </motion.div>
    </motion.section>
  )
}
