import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Link, useLocation } from 'react-router-dom'
import { MdClose, MdDarkMode, MdLightMode, MdMenu } from 'react-icons/md'
import logo from '../assets/images/logo.png'

// EXPERIMENTS is gone with the tool carousel it pointed at.
//
// The 01–04 folios that used to sit in front of these labels are gone. Nav
// items are destinations, not an ordered sequence, and the numbers actively
// misled: WORK was 01 here while the section it links to was headed 02.
// About is an anchor rather than a route now. The /about page is gone and the
// front page's own About block absorbed it, tools and all.
const navLinks = [
  { to: '/#work', label: 'Work' },
  { to: '/#about', label: 'About' },
  { to: '/resume', label: 'Resume' },
  { to: '/#contact', label: 'Contact' },
]

// ABOUT and RESUME used to carry `max-md:hidden`, which left the phone header
// with WORK and CONTACT only — both anchors into the home page, so /about and
// /resume had no route out of the nav at all on the most common viewport.
// They fit at four across once the tracking gives way: 0.18em over 22
// characters is what needed the room, not the words. The tap targets are
// untouched (py-5 keeps every link ~60px tall, well past the 44px floor).
const navLinkClass =
  'editorial-kicker flex items-center gap-2 border-l border-line px-5 py-5 font-mono text-[0.64rem] uppercase tracking-[0.18em] text-muted transition-colors duration-200 hover:text-primary max-lg:px-3 max-md:px-2 max-md:text-[0.58rem] max-md:tracking-[0.1em] max-[360px]:px-1.5 max-[360px]:tracking-[0.06em]'
const activeNavLinkClass = `${navLinkClass} !text-primary`

const themeButtonClass =
  'editorial-kicker grid min-h-[4.25rem] w-12 shrink-0 place-items-center border-l border-line text-muted transition-colors duration-200 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent'

const menuButtonClass =
  'editorial-kicker grid min-h-[4.25rem] w-12 shrink-0 place-items-center border-l border-line text-muted transition-colors duration-200 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent'

const themeBackgrounds = {
  light: '#f4eee2',
  dark: '#181613',
}

const themeTransitionDuration = 620

function applyDocumentTheme(theme) {
  const root = document.documentElement
  root.dataset.theme = theme
  root.style.colorScheme = theme

  try {
    window.localStorage.setItem('portfolio-theme', theme)
  } catch {
    // Storage can be unavailable in strict privacy modes; the active DOM theme still works.
  }

  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', themeBackgrounds[theme])
  window.dispatchEvent(new CustomEvent('themechange', { detail: { theme } }))
}

export default function Header() {
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const headerRef = useRef(null)
  const menuButtonRef = useRef(null)
  const menuRef = useRef(null)
  const [theme, setTheme] = useState(() => {
    if (typeof document === 'undefined') return 'dark'
    return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
  })

  useLayoutEffect(() => {
    applyDocumentTheme(theme)
  }, [theme])

  const isDark = theme === 'dark'

  const isNavItemActive = (item) => {
    const [pathname, hash] = item.to.split('#')
    if (hash) return location.pathname === (pathname || '/') && location.hash === `#${hash}`
    return location.pathname === item.to
  }

  // A route or hash change is also a close action. This covers browser history
  // navigation as well as the explicit link clicks below.
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setMenuOpen(false))
    return () => window.cancelAnimationFrame(frame)
  }, [location.hash, location.pathname])

  useEffect(() => {
    if (!menuOpen) return undefined

    const root = document.documentElement
    const desktopQuery = window.matchMedia('(min-width: 768px)')
    root.classList.add('mobile-menu-open')

    const focusFrame = window.requestAnimationFrame(() => {
      menuRef.current?.querySelector('a[href]')?.focus()
    })

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setMenuOpen(false)
        menuButtonRef.current?.focus()
        return
      }

      if (event.key !== 'Tab') return

      const focusable = Array.from(
        headerRef.current?.querySelectorAll('a[href], button:not([disabled])') ?? [],
      ).filter((element) => element.getClientRects().length > 0)
      if (focusable.length === 0) return

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    const onDesktop = (event) => {
      if (event.matches) setMenuOpen(false)
    }

    document.addEventListener('keydown', onKeyDown)
    desktopQuery.addEventListener('change', onDesktop)

    return () => {
      window.cancelAnimationFrame(focusFrame)
      root.classList.remove('mobile-menu-open')
      document.removeEventListener('keydown', onKeyDown)
      desktopQuery.removeEventListener('change', onDesktop)
    }
  }, [menuOpen])

  // Holds cleanup for in-flight theme motion so rapid re-toggles finish cleanly.
  const transitionRef = useRef(null)
  const wipeRef = useRef(null)

  useEffect(
    () => () => {
      wipeRef.current?.()
      transitionRef.current?.()
    },
    [],
  )

  const prepareThemeTransition = (originX, originY) => {
    transitionRef.current?.()

    const root = document.documentElement
    const w = window.innerWidth
    const h = window.innerHeight
    const radius = Math.ceil(Math.hypot(Math.max(originX, w - originX), Math.max(originY, h - originY)))

    root.style.setProperty('--theme-transition-x', `${originX}px`)
    root.style.setProperty('--theme-transition-y', `${originY}px`)
    root.style.setProperty('--theme-transition-radius', `${radius}px`)
    root.classList.add('theme-transitioning')

    let cleanupTimer = window.setTimeout(cleanup, themeTransitionDuration + 260)

    function cleanup() {
      window.clearTimeout(cleanupTimer)
      root.classList.remove('theme-transitioning')
      root.style.removeProperty('--theme-transition-x')
      root.style.removeProperty('--theme-transition-y')
      root.style.removeProperty('--theme-transition-radius')
      if (transitionRef.current === cleanup) transitionRef.current = null
    }

    transitionRef.current = cleanup
    return cleanup
  }

  const runViewThemeTransition = (originX, originY, nextTheme) => {
    if (typeof document.startViewTransition !== 'function') return false

    wipeRef.current?.()
    const cleanupThemeTransition = prepareThemeTransition(originX, originY)

    try {
      const transition = document.startViewTransition(() => {
        flushSync(() => setTheme(nextTheme))
      })
      transition.finished.then(cleanupThemeTransition, cleanupThemeTransition)
      return true
    } catch {
      cleanupThemeTransition()
      return false
    }
  }

  // Fallback liquid wipe for browsers without the View Transitions API.
  const runThemeWipe = (originX, originY, nextTheme) => {
    wipeRef.current?.()
    prepareThemeTransition(originX, originY)
    setTheme(nextTheme)

    const nextBg = themeBackgrounds[nextTheme]
    const overlay = document.createElement('div')
    overlay.setAttribute('aria-hidden', 'true')
    Object.assign(overlay.style, {
      position: 'fixed',
      inset: '0',
      zIndex: '9999',
      pointerEvents: 'none',
      overflow: 'hidden',
    })

    const diameter = 28
    const blob = document.createElement('div')
    Object.assign(blob.style, {
      position: 'absolute',
      left: `${originX}px`,
      top: `${originY}px`,
      width: `${diameter}px`,
      height: `${diameter}px`,
      marginLeft: `${-diameter / 2}px`,
      marginTop: `${-diameter / 2}px`,
      background: nextBg,
      borderRadius: '47% 53% 50% 50% / 52% 48% 51% 49%',
      willChange: 'transform',
    })
    overlay.appendChild(blob)
    document.body.appendChild(overlay)

    const w = window.innerWidth
    const h = window.innerHeight
    const maxDist = Math.hypot(Math.max(originX, w - originX), Math.max(originY, h - originY))
    const finalScale = ((2 * maxDist) / diameter) * 1.2

    let finished = false
    const cleanup = () => {
      if (finished) return
      finished = true
      overlay.remove()
      if (wipeRef.current === cleanup) wipeRef.current = null
    }

    const anim = blob.animate(
      [{ transform: 'scale(0)' }, { transform: `scale(${finalScale})` }],
      { duration: themeTransitionDuration, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' },
    )
    anim.onfinish = () => {
      const fade = overlay.animate([{ opacity: '1' }, { opacity: '0' }], {
        duration: 180,
        easing: 'ease-out',
        fill: 'forwards',
      })
      fade.onfinish = cleanup
      fade.oncancel = cleanup
    }
    anim.oncancel = cleanup
    wipeRef.current = cleanup
  }

  const handleThemeToggle = (event) => {
    const next = isDark ? 'light' : 'dark'
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const button = event.currentTarget
    if (reduced) {
      setTheme(next)
      return
    }
    const rect = button.getBoundingClientRect()
    const originX = rect.left + rect.width / 2
    const originY = rect.top + rect.height / 2

    if (runViewThemeTransition(originX, originY, next)) return

    if (typeof button.animate !== 'function') {
      prepareThemeTransition(originX, originY)
      setTheme(next)
      return
    }

    runThemeWipe(originX, originY, next)
  }

  return (
    <header
      ref={headerRef}
      className="editorial-header sticky top-0 z-50 rule-page-b bg-[var(--header-bg)]"
    >
      <div className="mx-auto grid max-w-[1400px] grid-cols-[minmax(0,1fr)_auto] items-stretch px-10 max-md:px-5">
        <div className="flex min-w-0 items-center gap-5 py-4">
          <Link
            to="/"
            className="inline-flex shrink-0 items-center"
            aria-label="Daniel Kolpakov, home"
            onClick={() => setMenuOpen(false)}
          >
            <img
              src={logo}
              alt=""
              className="h-7 w-auto object-contain [filter:var(--logo-filter)]"
              decoding="async"
            />
          </Link>

          <p className="font-serif  m-0 border-l border-line pl-5 font-mono text-[0.6rem] uppercase leading-[1.4] tracking-[0.18em] text-muted max-lg:hidden">
            Daniel Kolpakov
          </p>
          <p className="font-serif m-0 border-l border-line pl-5 font-mono text-[0.6rem] uppercase leading-[1.4] tracking-[0.18em] text-muted max-lg:hidden">
            Builder of stuff and things
          </p>
        </div>

        <div className="hidden items-stretch md:flex">
          <nav className="flex items-stretch" aria-label="Primary navigation">
            {navLinks.map((item) => {
              const active = isNavItemActive(item)
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={active ? activeNavLinkClass : navLinkClass}
                  aria-current={active ? (item.to.includes('#') ? 'location' : 'page') : undefined}
                >
                  <span className="link-sweep">{item.label}</span>
                </Link>
              )
            })}
          </nav>

          <button
            type="button"
            className={themeButtonClass}
            onClick={handleThemeToggle}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark ? (
              <MdLightMode className="h-[1.05rem] w-[1.05rem]" aria-hidden="true" />
            ) : (
              <MdDarkMode className="h-[1.05rem] w-[1.05rem]" aria-hidden="true" />
            )}
          </button>
        </div>

        <div className="flex items-stretch md:hidden">
          <button
            type="button"
            className={themeButtonClass}
            onClick={handleThemeToggle}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark ? (
              <MdLightMode className="h-[1.05rem] w-[1.05rem]" aria-hidden="true" />
            ) : (
              <MdDarkMode className="h-[1.05rem] w-[1.05rem]" aria-hidden="true" />
            )}
          </button>

          <button
            ref={menuButtonRef}
            type="button"
            className={menuButtonClass}
            aria-expanded={menuOpen}
            aria-controls="mobile-primary-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? (
              <MdClose className="h-[1.25rem] w-[1.25rem]" aria-hidden="true" />
            ) : (
              <MdMenu className="h-[1.25rem] w-[1.25rem]" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <nav
          ref={menuRef}
          id="mobile-primary-menu"
          className="mobile-primary-menu md:hidden"
          aria-label="Mobile primary navigation"
        >
          {navLinks.map((item, index) => {
            const active = isNavItemActive(item)
            return (
              <Link
                key={item.to}
                to={item.to}
                className="mobile-menu-link"
                aria-current={active ? (item.to.includes('#') ? 'location' : 'page') : undefined}
                onClick={() => setMenuOpen(false)}
              >
                <span className="mobile-menu-link__folio" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="mobile-menu-link__label">{item.label}</span>
                <span className="mobile-menu-link__arrow" aria-hidden="true">
                  &rarr;
                </span>
              </Link>
            )
          })}
        </nav>
      ) : null}
    </header>
  )
}
