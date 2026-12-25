import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

// Public website tags, not API secrets. Only load them after a visitor opts in.
const GA_ID = 'G-TS085E0RT7'
const CLARITY_ID = 'zyccb14ys5'
const CONSENT_KEY = 'portfolio-analytics-consent-v1'
const SITE = 'https://danielkolp.github.io'
const adConsent = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' }
let started = false
let lastPage = ''

function readConsent() {
  try {
    const value = localStorage.getItem(CONSENT_KEY)
    return value === 'granted' || value === 'denied' ? value : null
  } catch { return null }
}

function addScript(id, src) {
  if (document.getElementById(id)) return
  const script = document.createElement('script')
  script.id = id
  script.async = true
  script.src = src
  document.head.appendChild(script)
}

function safePage(path) {
  const normalized = path.replace(/\/$/, '') || '/'
  return /^\/(?:resume|project\/\d{2})?$/.test(normalized) ? normalized : '/'
}

function safeLocation(path) {
  const url = new URL(safePage(path), SITE)
  // Preserve coarse attribution only; never transmit arbitrary URL values or IDs.
  const query = new URLSearchParams(window.location.search)
  const allowed = {
    utm_source: ['linkedin', 'indeed', 'email', 'portfolio', 'job_board', 'direct_outreach'],
    utm_medium: ['social', 'email', 'referral', 'application', 'organic'],
    utm_campaign: ['job_search', 'freelance', 'portfolio'],
  }
  for (const [key, values] of Object.entries(allowed)) {
    const value = query.get(key)
    if (values.includes(value)) url.searchParams.set(key, value)
  }
  return url.href
}

function safeReferrer() {
  try { return new URL(document.referrer).origin } catch { return '' }
}

function startTracking(path) {
  if (started) return
  started = true
  window[`ga-disable-${GA_ID}`] = false
  window.dataLayer = window.dataLayer || []
  window.gtag = function () { window.dataLayer.push(arguments) }
  window.gtag('consent', 'default', { ...adConsent, analytics_storage: 'granted' })
  window.gtag('js', new Date())
  window.gtag('config', GA_ID, {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    page_location: safeLocation(path),
    page_referrer: safeReferrer(),
  })
  addScript('portfolio-ga4', `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`)

  window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments) }
  window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' })
  // Do not initiate session replay on URLs with unrecognized query parameters.
  const unknownQuery = [...new URLSearchParams(window.location.search).keys()].some(
    key => !['utm_source', 'utm_medium', 'utm_campaign'].includes(key),
  )
  const unsafeCampaign = window.location.search && safeLocation(path).split('?')[1] !== window.location.search.slice(1)
  if (!unknownQuery && !unsafeCampaign && safePage(path) === (path.replace(/\/$/, '') || '/')) {
    addScript('portfolio-clarity', `https://www.clarity.ms/tag/${CLARITY_ID}`)
  }
}

function pageView(path) {
  const page = safeLocation(path)
  if (page === lastPage) return
  const referrer = lastPage ? new URL(lastPage).origin + new URL(lastPage).pathname : safeReferrer()
  lastPage = page
  window.gtag?.('set', { page_location: page, page_referrer: referrer, page_title: document.title })
  window.gtag?.('event', 'page_view', {
    send_to: GA_ID,
    page_location: page,
    page_referrer: referrer,
    page_title: document.title,
  })
}

function trackClick(event) {
  const link = event.target instanceof Element ? event.target.closest('a[href]') : null
  if (!link) return
  let url
  try { url = new URL(link.href, window.location.href) } catch { return }
  if (url.protocol === 'mailto:' || url.protocol === 'tel:') {
    window.gtag?.('event', 'contact_click', { send_to: GA_ID, contact_method: url.protocol.slice(0, -1) })
  } else if (url.origin === SITE && (link.hasAttribute('download') || /\.pdf$/i.test(url.pathname))) {
    window.gtag?.('event', 'resume_download', { send_to: GA_ID })
  } else if (url.origin !== SITE && /^https?:$/.test(url.protocol)) {
    window.gtag?.('event', 'outbound_click', { send_to: GA_ID, link_domain: url.hostname, page_path: safePage(window.location.pathname) })
  }
}

function revokeTracking() {
  window[`ga-disable-${GA_ID}`] = true
  window.gtag?.('consent', 'update', { ...adConsent, analytics_storage: 'denied' })
  window.clarity?.('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' })
  // Clear first-party analytics cookies, including the stream-specific GA cookie.
  const cookies = document.cookie.split(';').map(cookie => cookie.split('=')[0].trim())
  for (const name of cookies.filter(name => /^(_ga($|_)|_gid$|_clck$|_clsk$)/.test(name))) {
    document.cookie = `${name}=; Max-Age=0; path=/`
    document.cookie = `${name}=; Max-Age=0; path=/; domain=${window.location.hostname}`
  }
  window.location.reload()
}

export default function PortfolioAnalytics() {
  const location = useLocation()
  const [consent, setConsent] = useState(readConsent)
  const [open, setOpen] = useState(() => !readConsent())

  useEffect(() => {
    if (consent !== 'granted' || window.location.origin !== SITE) return
    startTracking(location.pathname)
    pageView(location.pathname)
    document.addEventListener('click', trackClick, true)
    return () => document.removeEventListener('click', trackClick, true)
  }, [consent, location.pathname, location.search])

  function choose(next) {
    try { localStorage.setItem(CONSENT_KEY, next) } catch { /* optional storage unavailable */ }
    setConsent(next)
    setOpen(false)
    if (next === 'denied' && started) revokeTracking()
  }

  // Keep the controls off development and local previews, just like the tags.
  if (window.location.origin !== SITE) return null

  return open ? (
    <aside data-clarity-mask="true" aria-label="Analytics privacy" className="fixed bottom-4 left-4 z-[100] w-[min(22rem,calc(100vw-2rem))] border border-line bg-surface p-4 text-primary shadow-xl sm:bottom-6 sm:left-6">
      <h2 className="m-0 font-serif text-lg font-normal">A note on analytics</h2>
      <p className="mb-3 mt-2 text-sm leading-relaxed text-secondary">
        Optional analytics help me understand visits, clicks and how people use this portfolio through heatmaps and masked recordings. I use this data to improve the site, not for advertising. Change your choice anytime.
      </p>
      <p className="mb-3 text-xs text-secondary">
        <a className="underline" href="/privacy.html" target="_blank" rel="noreferrer">Privacy and analytics details</a>
      </p>
      <div className="grid grid-cols-2 gap-2 text-sm">
        <button type="button" className="border border-line px-2 py-2 hover:border-current focus-visible:outline focus-visible:outline-2" onClick={() => choose('denied')}>Decline</button>
        <button type="button" className="border border-line px-2 py-2 hover:border-current focus-visible:outline focus-visible:outline-2" onClick={() => choose('granted')}>Allow analytics</button>
      </div>
    </aside>
  ) : (
    <button type="button" data-clarity-mask="true" onClick={() => setOpen(true)} className="fixed bottom-2 left-2 z-[100] min-h-10 border border-line bg-surface px-3 py-1 font-mono text-[0.65rem] text-secondary hover:text-primary focus-visible:outline focus-visible:outline-2" aria-label="Change analytics privacy settings">Privacy</button>
  )
}
