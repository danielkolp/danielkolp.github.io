import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import workerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import resumeUrl from '../assets/DanielKolpakovFrontEndResume.pdf?url'
import { resumeEvidence, evidenceById } from '../data/resumeEvidence'

const DOWNLOAD_NAME = 'Daniel-Kolpakov-Frontend-Resume.pdf'
const MIN_ZOOM = 0.5
const MAX_ZOOM = 4
const ZOOM_STEP = 0.25
const FRAME_PADDING = 48
const CARD_WIDTH = 380
const CARD_GAP = 12

/* ---------------------------------------------------------------------
   The chrome used to be a PDF application: a fixed near-black shell in
   both themes, pill buttons with translucent white borders, and eleven
   Material icons. Nothing else on this site is any of those things — it
   has no pills, one radius of 1px, no icon set, and it follows the theme
   toggle everywhere.

   So the viewer is built from what the rest of the site is built from: a
   sticky bar with a rule under it, mono labels in cells divided by
   hairlines, and arrows set as type. It reads as the same document the
   front page is, with a resume on it, rather than an app the site links
   out to. The icons are gone; ← ↓ ↗ × are glyphs, which is how the front
   page already writes them.
   ------------------------------------------------------------------ */

// One cell of the control bar. Matches the site header's nav cells: a
// hairline on the left, mono at label size, muted until you reach it.
const cellClass =
  'editorial-kicker flex shrink-0 items-center gap-2 border-l border-line px-4 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-muted transition-colors duration-200 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent disabled:pointer-events-none disabled:opacity-30 max-lg:px-3'

// An engaged toggle draws a short rule under its own cell rather than
// filling in — see `.resume-cell-on`. Marks are drawn in the secondary
// accent, so their switch is; the index is navigation, so its switch takes
// the primary accent.
const cellMarksOnClass = `${cellClass} resume-cell-on`
const cellIndexOnClass = `${cellClass} resume-cell-on resume-cell-on--action`

const stepClass =
  'grid h-full w-8 place-items-center font-mono text-[0.85rem] leading-none text-muted transition-colors duration-200 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent disabled:pointer-events-none disabled:opacity-30'

// A claim usually wraps across two or three of pdf.js's text runs, so matching
// has to happen on the flattened page and then map back onto the runs. Each
// character keeps a pointer home, which is what makes a multi-line claim
// highlight as one continuous passage instead of a word here and there.
function markClaims(container, claims) {
  const spans = [...container.querySelectorAll('span:not(.markedContent)')].filter(
    (span) => span.childElementCount === 0 && span.textContent,
  )
  if (!spans.length) return

  let flat = ''
  const origin = []

  spans.forEach((span, spanIndex) => {
    const text = span.textContent
    // Runs that end a line carry no trailing space, so one gets added between
    // runs. Not before punctuation, which pdf.js often emits as its own run.
    const startsWithPunctuation = /^[,.;:!?')\]]/.test(text)
    if (flat.length && !/\s$/.test(flat) && !startsWithPunctuation) {
      flat += ' '
      origin.push(null)
    }
    for (let i = 0; i < text.length; i += 1) {
      flat += text[i]
      origin.push({ spanIndex, offset: i })
    }
  })

  // Collapse whitespace so claims can be written the way they read, while
  // normIndex keeps the way back to the real offsets.
  let normalized = ''
  const normIndex = []
  let lastWasSpace = false

  for (let i = 0; i < flat.length; i += 1) {
    const char = flat[i]
    if (/\s/.test(char)) {
      if (lastWasSpace) continue
      normalized += ' '
      normIndex.push(i)
      lastWasSpace = true
      continue
    }
    normalized += char
    normIndex.push(i)
    lastWasSpace = false
  }

  const haystack = normalized.toLowerCase()
  const rangesBySpan = new Map()
  const claimed = []

  for (const claim of claims) {
    const needle = claim.claim.replace(/\s+/g, ' ').trim().toLowerCase()
    const at = haystack.indexOf(needle)
    if (at === -1) continue

    const from = normIndex[at]
    const to = normIndex[at + needle.length - 1]
    if (claimed.some(([start, end]) => from <= end && to >= start)) continue
    claimed.push([from, to])

    let run = null
    for (let i = from; i <= to; i += 1) {
      const source = origin[i]
      if (!source) continue

      if (!run || run.spanIndex !== source.spanIndex) {
        run = { spanIndex: source.spanIndex, start: source.offset, end: source.offset + 1, claim }
        const list = rangesBySpan.get(source.spanIndex) ?? []
        list.push(run)
        rangesBySpan.set(source.spanIndex, list)
      } else {
        run.end = source.offset + 1
      }
    }
  }

  const seen = new Set()

  for (const spanIndex of [...rangesBySpan.keys()].sort((a, b) => a - b)) {
    const span = spans[spanIndex]
    const text = span.textContent
    const ranges = rangesBySpan.get(spanIndex).sort((a, b) => a.start - b.start)
    const fragment = document.createDocumentFragment()
    let cursor = 0

    for (const range of ranges) {
      if (range.start > cursor) fragment.append(text.slice(cursor, range.start))

      const mark = document.createElement('mark')
      mark.className = 'resume-claim'
      mark.dataset.claimId = range.claim.id
      mark.textContent = text.slice(range.start, range.end)

      // Only the first line of a claim is a tab stop; the rest are the same
      // sentence continuing, and stopping on each one would be noise.
      if (seen.has(range.claim.id)) {
        mark.dataset.continuation = 'true'
      } else {
        seen.add(range.claim.id)
        mark.tabIndex = 0
        mark.setAttribute('role', 'button')
        mark.setAttribute('aria-label', `See where this line comes from: ${range.claim.claim}`)
      }

      fragment.append(mark)
      cursor = range.end
    }

    if (cursor < text.length) fragment.append(text.slice(cursor))
    span.replaceChildren(fragment)
  }
}

function PdfPage({ pdfjs, pdf, pageNumber, scale, claims }) {
  const canvasRef = useRef(null)
  const textLayerRef = useRef(null)

  useEffect(() => {
    if (!pdfjs || !pdf || !scale) return undefined

    const canvas = canvasRef.current
    const textLayerDiv = textLayerRef.current
    if (!canvas || !textLayerDiv) return undefined

    let cancelled = false
    let renderTask = null
    let textLayer = null

    const draw = async () => {
      const page = await pdf.getPage(pageNumber)
      if (cancelled) return

      const viewport = page.getViewport({ scale })
      const outputScale = Math.min(window.devicePixelRatio || 1, 3)
      const cssWidth = Math.floor(viewport.width)
      const cssHeight = Math.floor(viewport.height)

      canvas.width = Math.floor(viewport.width * outputScale)
      canvas.height = Math.floor(viewport.height * outputScale)
      canvas.style.width = `${cssWidth}px`
      canvas.style.height = `${cssHeight}px`

      renderTask = page.render({
        canvasContext: canvas.getContext('2d', { alpha: false }),
        viewport,
        background: '#ffffff',
        transform: outputScale === 1 ? null : [outputScale, 0, 0, outputScale, 0, 0],
      })

      try {
        await renderTask.promise
      } catch (error) {
        if (error?.name === 'RenderingCancelledException') return
        throw error
      }
      if (cancelled) return

      const textContent = await page.getTextContent()
      if (cancelled) return

      textLayerDiv.replaceChildren()
      textLayer = new pdfjs.TextLayer({ textContentSource: textContent, container: textLayerDiv, viewport })

      // pdf.js sizes the layer with a CSS round() expression driven by
      // --total-scale-factor; pin both so the percentage-positioned spans line
      // up with the canvas even where round() is unsupported.
      textLayerDiv.style.setProperty('--total-scale-factor', String(scale))
      textLayerDiv.style.width = `${cssWidth}px`
      textLayerDiv.style.height = `${cssHeight}px`

      try {
        await textLayer.render()
      } catch (error) {
        if (error?.name === 'AbortException') return
        throw error
      }
      if (cancelled) return

      markClaims(textLayerDiv, claims)
    }

    draw().catch((error) => {
      if (cancelled) return
      console.error('Resume page failed to render', error)
    })

    return () => {
      cancelled = true
      renderTask?.cancel()
      textLayer?.cancel()
    }
  }, [pdfjs, pdf, pageNumber, scale, claims])

  // A hard offset shadow rather than a 60px blur — the same device the work
  // index's floating preview uses, and the only kind of depth on a site whose
  // every other edge is a 1px rule.
  return (
    <div className="resume-page relative border border-line-strong/30 [box-shadow:12px_14px_0_rgb(var(--color-border-strong)/0.14)]">
      <canvas ref={canvasRef} className="block bg-white" aria-label={`Resume page ${pageNumber}`} role="img" />
      <div ref={textLayerRef} className="resume-text-layer" />
    </div>
  )
}

function SourceLine({ source, onNavigate }) {
  // Ruled rows, not boxes. These sit inside a card that already has an edge,
  // so each source needs a separator and nothing else.
  const shell =
    'group block border-t border-line px-0 py-2.5 text-left transition-colors duration-200 first:border-t-0 hover:text-primary'

  const body = (
    <>
      <span className="editorial-kicker mb-0.5 block font-mono !text-accent">
        <span className="link-sweep">{source.title}</span>
      </span>
      <span className="block text-[0.86rem] leading-[1.5] text-secondary">
        {source.detail} <span className="whitespace-nowrap text-muted">{source.href ? '↗' : '→'}</span>
      </span>
    </>
  )

  if (source.href) {
    return (
      <a href={source.href} target="_blank" rel="noreferrer" className={shell}>
        {body}
      </a>
    )
  }

  return (
    <Link to={source.to} onClick={onNavigate} className={shell} data-splash="orange">
      {body}
    </Link>
  )
}

function EvidenceCard({ claim, anchor, onClose, onPointerEnter, onPointerLeave }) {
  const cardRef = useRef(null)

  useLayoutEffect(() => {
    const card = cardRef.current
    if (!card || !anchor) return

    const { innerWidth, innerHeight } = window
    const rect = card.getBoundingClientRect()
    const page = document.querySelector('.resume-page')?.getBoundingClientRect()

    // Prefer the empty margin beside the page. Sitting on the document would
    // cover the next claim down and put the card between the reader and the
    // thing it is vouching for.
    const clampTop = (value) => Math.max(CARD_GAP, Math.min(value, innerHeight - rect.height - CARD_GAP))
    const beside = clampTop(anchor.top + anchor.height / 2 - rect.height / 2)

    if (page && innerWidth - page.right >= rect.width + CARD_GAP * 2) {
      card.style.left = `${Math.round(page.right + CARD_GAP)}px`
      card.style.top = `${Math.round(beside)}px`
      return
    }

    if (page && page.left >= rect.width + CARD_GAP * 2) {
      card.style.left = `${Math.round(page.left - CARD_GAP - rect.width)}px`
      card.style.top = `${Math.round(beside)}px`
      return
    }

    let left = anchor.left + anchor.width / 2 - rect.width / 2
    left = Math.max(CARD_GAP, Math.min(left, innerWidth - rect.width - CARD_GAP))

    const above = anchor.top - rect.height - CARD_GAP
    const below = anchor.bottom + CARD_GAP
    const top = above >= CARD_GAP ? above : Math.min(below, innerHeight - rect.height - CARD_GAP)

    card.style.left = `${Math.round(left)}px`
    card.style.top = `${Math.round(clampTop(top))}px`
  }, [claim, anchor])

  return (
    <div
      ref={cardRef}
      id="resume-evidence-card"
      role="dialog"
      aria-label={`Where this comes from: ${claim.heading}`}
      className="resume-evidence-card fixed z-[80] overflow-hidden rounded-edge border border-line-strong/35 bg-surface text-left [box-shadow:8px_10px_0_rgb(var(--color-border-strong)/0.2)]"
      style={{ width: `min(${CARD_WIDTH}px, calc(100vw - 24px))` }}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
    >
      {claim.image ? (
        <img src={claim.image} alt="" aria-hidden="true" className="h-20 w-full object-cover" loading="lazy" decoding="async" />
      ) : null}

      <div className="p-4">
        <div className="mb-3 flex items-start justify-between gap-3 border-b border-line pb-3">
          <div>
            <p className="editorial-kicker m-0 mb-1 font-mono">Where this comes from</p>
            <p className="m-0 font-serif text-[1.05rem] leading-[1.2] text-primary">{claim.heading}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mr-1 -mt-1 grid h-6 w-6 shrink-0 place-items-center font-mono text-[0.95rem] leading-none text-muted transition-colors duration-200 hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            &#215;
          </button>
        </div>

        <div className="grid max-h-[min(46vh,20rem)] overflow-y-auto">
          {claim.sources.map((source) => (
            <SourceLine key={source.title} source={source} onNavigate={onClose} />
          ))}
        </div>
      </div>
    </div>
  )
}

export default function ResumeViewer() {
  const navigate = useNavigate()
  const scrollRef = useRef(null)
  const closeTimerRef = useRef(null)
  const openTimerRef = useRef(null)

  const [pdfjs, setPdfjs] = useState(null)
  const [pdf, setPdf] = useState(null)
  const [status, setStatus] = useState('loading')
  const [pageSize, setPageSize] = useState(null)
  const [frame, setFrame] = useState({ width: 0, height: 0 })
  const [zoom, setZoom] = useState(1)
  // A whole page on screen is the point on a desktop. A phone gets fit-width,
  // where the type is at least readable without zooming first.
  const [fitMode, setFitMode] = useState(() => (typeof window !== 'undefined' && window.innerWidth < 700 ? 'width' : 'page'))
  const [showMarks, setShowMarks] = useState(true)
  const [showIndex, setShowIndex] = useState(false)
  const [active, setActive] = useState(null)

  useEffect(() => {
    let cancelled = false
    let loadingTask = null

    const load = async () => {
      const module = await import('pdfjs-dist/build/pdf.mjs')
      module.GlobalWorkerOptions.workerSrc = workerSrc

      loadingTask = module.getDocument({ url: resumeUrl })
      const loaded = await loadingTask.promise
      if (cancelled) {
        loaded.destroy()
        return
      }

      const firstPage = await loaded.getPage(1)
      if (cancelled) return

      const viewport = firstPage.getViewport({ scale: 1 })
      setPdfjs(module)
      setPdf(loaded)
      setPageSize({ width: viewport.width, height: viewport.height })
      setStatus('ready')
    }

    load().catch((error) => {
      if (cancelled) return
      console.error('Resume failed to load', error)
      setStatus('error')
    })

    return () => {
      cancelled = true
      loadingTask?.destroy()
    }
  }, [])

  useEffect(() => {
    const element = scrollRef.current
    if (!element) return undefined

    const measure = () => {
      setFrame({ width: element.clientWidth, height: element.clientHeight })
      setActive(null)
    }
    measure()

    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [status])

  const fitScale = useMemo(() => {
    if (!pageSize || !frame.width || !frame.height) return 0

    const byWidth = (frame.width - FRAME_PADDING) / pageSize.width
    if (fitMode === 'width') return Math.max(byWidth, 0.2)

    const byHeight = (frame.height - FRAME_PADDING) / pageSize.height
    return Math.max(Math.min(byWidth, byHeight), 0.2)
  }, [pageSize, frame, fitMode])

  const scale = fitScale ? Math.min(fitScale * zoom, 8) : 0

  const clearTimers = useCallback(() => {
    window.clearTimeout(closeTimerRef.current)
    window.clearTimeout(openTimerRef.current)
  }, [])

  const closeCard = useCallback(() => {
    clearTimers()
    setActive(null)
  }, [clearTimers])

  const openFor = useCallback(
    (mark) => {
      const claim = evidenceById.get(mark.dataset.claimId)
      if (!claim) return
      clearTimers()

      setActive((current) => {
        const anchor = mark.getBoundingClientRect()
        // Re-opening the claim that is already showing (a click focuses the
        // mark before it fires) must not restart the clock that `activate`
        // reads, or the card could never be acted on.
        if (current?.claim.id === claim.id) return { ...current, element: mark, anchor }
        return { claim, anchor, element: mark, openedAt: performance.now() }
      })
    },
    [clearTimers],
  )

  const scheduleClose = useCallback(() => {
    clearTimers()
    closeTimerRef.current = window.setTimeout(() => setActive(null), 180)
  }, [clearTimers])

  useEffect(() => clearTimers, [clearTimers])

  // A claim can be several marks (one per wrapped line). Light them all while
  // its card is open so the reader sees the whole sentence that is backed.
  useEffect(() => {
    const root = scrollRef.current
    if (!root) return

    for (const open of root.querySelectorAll('.resume-claim[data-open="true"]')) {
      delete open.dataset.open
    }

    if (!active) return
    for (const mark of root.querySelectorAll(`.resume-claim[data-claim-id="${active.claim.id}"]`)) {
      mark.dataset.open = 'true'
    }
  }, [active])

  // A short delay so dragging the cursor across the page does not fire a card
  // for every line it crosses on the way.
  const handlePointerOver = (event) => {
    if (event.pointerType === 'touch') return
    const mark = event.target.closest?.('.resume-claim')
    if (!mark || active?.claim.id === mark.dataset.claimId) return

    clearTimers()
    openTimerRef.current = window.setTimeout(() => openFor(mark), 90)
  }

  const handlePointerOut = (event) => {
    const mark = event.target.closest?.('.resume-claim')
    if (!mark || mark.contains(event.relatedTarget)) return
    window.clearTimeout(openTimerRef.current)
    scheduleClose()
  }

  // A claim you have not read yet always opens its card first. Acting on one
  // that is already open follows the evidence. The age check is what keeps a
  // single tap from doing both: on touch, the tap focuses the mark (which
  // opens the card) and then fires click a few milliseconds later.
  const activate = (mark) => {
    const claim = evidenceById.get(mark.dataset.claimId)
    if (!claim) return

    if (active?.claim.id !== claim.id) {
      openFor(mark)
      return
    }

    if (performance.now() - active.openedAt < 350) return

    const primary = claim.sources.find((source) => source.to)
    closeCard()
    if (primary) navigate(primary.to)
  }

  const handleClick = (event) => {
    const mark = event.target.closest?.('.resume-claim')
    if (!mark) return
    event.preventDefault()
    activate(mark)
  }

  const handleFocus = (event) => {
    const mark = event.target.closest?.('.resume-claim')
    if (mark) openFor(mark)
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      closeCard()
      return
    }
    if (event.key !== 'Enter' && event.key !== ' ') return
    const mark = event.target.closest?.('.resume-claim')
    if (!mark) return
    event.preventDefault()
    activate(mark)
  }

  // Keep the card pinned to its claim while the page moves under it.
  useEffect(() => {
    if (!active) return undefined

    const reposition = () => {
      setActive((current) => {
        if (!current) return current
        if (!current.element.isConnected) return null
        return { ...current, anchor: current.element.getBoundingClientRect() }
      })
    }

    const onEscape = (event) => {
      if (event.key !== 'Escape') return
      active.element?.focus?.()
      closeCard()
    }

    window.addEventListener('scroll', reposition, { passive: true, capture: true })
    window.addEventListener('resize', reposition)
    window.addEventListener('keydown', onEscape)
    return () => {
      window.removeEventListener('scroll', reposition, { capture: true })
      window.removeEventListener('resize', reposition)
      window.removeEventListener('keydown', onEscape)
    }
  }, [active, closeCard])

  const setZoomLevel = (next) => {
    closeCard()
    setZoom(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(next * 100) / 100)))
  }

  const toggleFitMode = () => {
    closeCard()
    setZoom(1)
    setFitMode((mode) => (mode === 'page' ? 'width' : 'page'))
  }

  const toggleMarks = () => {
    closeCard()
    setShowMarks((value) => !value)
  }

  // The index doubles as a table of claims: picking one jumps to the line on
  // the page and opens its evidence there.
  const jumpToClaim = (claimId) => {
    if (!showMarks) setShowMarks(true)
    const mark = scrollRef.current?.querySelector(`.resume-claim[data-claim-id="${claimId}"]`)
    if (!mark) return

    mark.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' })
    window.setTimeout(() => openFor(mark), 380)
    if (window.innerWidth < 900) setShowIndex(false)
  }

  const pageNumbers = pdf ? Array.from({ length: pdf.numPages }, (unused, index) => index + 1) : []

  return (
    <div className="flex h-[100svh] flex-col overflow-hidden bg-site text-primary">
      {/* The control bar. Same construction as the site header — a sticky
          strip closed by a page rule, with mono labels in cells divided by
          hairlines. It wraps rather than collapsing into icon squares, so a
          phone gets the labels on their own row instead of a row of glyphs
          nobody can read. */}
      <header className="flex shrink-0 flex-wrap items-stretch justify-between rule-page-b bg-[var(--header-bg)]">
        <div className="flex min-w-0 items-center gap-5 py-4 pl-6 pr-4 max-md:pl-4">
          <Link
            to="/"
            className="editorial-kicker flex items-center gap-2.5 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-muted transition-colors duration-200 hover:text-primary"
            data-splash="orange"
          >
            <span aria-hidden="true">&#8592;</span>
            <span className="link-sweep">Home</span>
          </Link>

          <p className="editorial-folio m-0 border-l border-line pl-5 font-mono text-[0.6rem] uppercase leading-[1.4] tracking-[0.18em] text-muted max-md:hidden">
            Daniel Kolpakov &mdash; R&eacute;sum&eacute;
          </p>
        </div>

        <div className="flex items-stretch max-md:w-full max-md:overflow-x-auto max-md:border-t max-md:border-line">
          {/* Zoom lives in one cell rather than three buttons, because it is
              one control. The reading is the label; the steps are the type
              on either side of it. */}
          <div className={`${cellClass} !gap-0 !px-0 hover:!text-muted`}>
            <button
              type="button"
              className={stepClass}
              onClick={() => setZoomLevel(zoom - ZOOM_STEP)}
              disabled={zoom <= MIN_ZOOM}
              aria-label="Zoom out"
            >
              &#8722;
            </button>
            <button
              type="button"
              className="min-w-[3.5rem] py-4 text-center font-mono text-[0.62rem] uppercase tracking-[0.16em] text-muted transition-colors duration-200 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent disabled:pointer-events-none"
              onClick={() => setZoomLevel(1)}
              disabled={zoom === 1}
              aria-label="Reset zoom to 100 percent"
              aria-live="polite"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              className={stepClass}
              onClick={() => setZoomLevel(zoom + ZOOM_STEP)}
              disabled={zoom >= MAX_ZOOM}
              aria-label="Zoom in"
            >
              +
            </button>
          </div>

          <button type="button" className={cellClass} onClick={toggleFitMode}>
            {fitMode === 'page' ? 'Fit width' : 'Fit page'}
          </button>

          <button
            type="button"
            onClick={toggleMarks}
            aria-pressed={showMarks}
            className={showMarks ? cellMarksOnClass : cellClass}
          >
            Highlights
          </button>

          <button
            type="button"
            onClick={() => setShowIndex((value) => !value)}
            aria-pressed={showIndex}
            aria-controls="resume-evidence-index"
            className={showIndex ? cellIndexOnClass : cellClass}
          >
            Index
          </button>

          <a href={resumeUrl} download={DOWNLOAD_NAME} className={cellClass} data-splash="orange">
            Download
            <span aria-hidden="true">&#8595;</span>
          </a>

          <a
            href={resumeUrl}
            target="_blank"
            rel="noreferrer"
            className={`${cellClass} max-lg:hidden`}
          >
            Open PDF
            <span aria-hidden="true">&#8599;</span>
          </a>
        </div>
      </header>

      {/* The legend. A swatch drawn in exactly the ink `.resume-claim` uses,
          so the key and the thing it keys are the same mark. */}
      <div className="flex shrink-0 items-center gap-3 rule-page-b bg-[var(--header-bg)] px-6 py-2.5 max-md:px-4">
        <span aria-hidden="true" className="resume-legend-swatch" />
        <p className="editorial-kicker m-0 font-mono text-[0.6rem]">
          <span className="max-md:hidden">Marked lines have something behind them &mdash; hover one for the source</span>
          <span className="md:hidden">Tap a marked line for its source</span>
        </p>
      </div>

      <div className="relative flex min-h-0 flex-1">
        <div
          ref={scrollRef}
          data-marks={showMarks ? 'on' : 'off'}
          className="resume-doc relative flex-1 overflow-auto p-8 max-md:p-4"
          onPointerOver={handlePointerOver}
          onPointerOut={handlePointerOut}
          onClick={handleClick}
          onFocus={handleFocus}
          onKeyDown={handleKeyDown}
        >
          {status === 'loading' ? (
            <div className="grid h-full w-full place-items-center">
              <p className="editorial-kicker m-0 font-mono">Loading r&eacute;sum&eacute;&#8230;</p>
            </div>
          ) : null}

          {status === 'error' ? (
            <div className="grid h-full w-full place-items-center px-6 text-center">
              <div>
                <p className="editorial-copy m-0 mb-7">
                  The viewer could not render the PDF in this browser. The file itself still works.
                </p>
                <a href={resumeUrl} download={DOWNLOAD_NAME} className="editorial-link">
                  Download the r&eacute;sum&eacute; <span aria-hidden="true">&#8595;</span>
                </a>
              </div>
            </div>
          ) : null}

          {status === 'ready' && scale ? (
            <div className="flex w-max min-w-full flex-col items-center gap-8">
              {pageNumbers.map((pageNumber) => (
                <PdfPage key={pageNumber} pdfjs={pdfjs} pdf={pdf} pageNumber={pageNumber} scale={scale} claims={resumeEvidence} />
              ))}
            </div>
          ) : null}
        </div>

        {showIndex ? (
          <aside
            id="resume-evidence-index"
            className="w-[24rem] shrink-0 overflow-y-auto border-l border-line bg-surface px-6 py-6 max-[900px]:absolute max-[900px]:inset-0 max-[900px]:z-30 max-[900px]:w-full max-[900px]:border-l-0"
          >
            <div className="mb-7 flex items-start justify-between gap-4">
              <div>
                <h2 className="editorial-kicker m-0 font-mono">Index of marked lines</h2>
                <p className="m-0 mt-2 max-w-[30ch] text-[0.92rem] leading-[1.5] text-secondary">
                  {resumeEvidence.length} lines on the page have something behind them.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowIndex(false)}
                aria-label="Close the list"
                className="-mr-1 -mt-1 grid h-7 w-7 shrink-0 place-items-center font-mono text-[1rem] leading-none text-muted transition-colors duration-200 hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                &#215;
              </button>
            </div>

            {/* One hairline between entries, none around the list. The panel's
                own left edge is already the boundary. */}
            <ul className="m-0 grid list-none gap-0 p-0">
              {resumeEvidence.map((claim) => (
                <li key={claim.id} className="border-t border-line py-5 first:border-t-0 first:pt-0">
                  <button
                    type="button"
                    data-claim-id={claim.id}
                    onClick={() => jumpToClaim(claim.id)}
                    className="group w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <span className="editorial-kicker mb-1.5 block font-mono !text-accent">
                      <span className="link-sweep">{claim.heading}</span>
                    </span>
                    <span className="block font-serif text-[0.95rem] italic leading-[1.45] text-secondary">
                      &ldquo;{claim.claim}&rdquo;
                    </span>
                  </button>

                  <ul className="m-0 mt-3.5 grid list-none gap-2.5 p-0">
                    {claim.sources.map((source) => (
                      <li key={source.title} className="text-[0.88rem] leading-[1.5] text-secondary">
                        <span className="editorial-folio mb-0.5 block font-mono">{source.title}</span>
                        {source.detail}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </aside>
        ) : null}
      </div>

      {active ? (
        <EvidenceCard
          claim={active.claim}
          anchor={active.anchor}
          onClose={closeCard}
          onPointerEnter={() => window.clearTimeout(closeTimerRef.current)}
          onPointerLeave={scheduleClose}
        />
      ) : null}
    </div>
  )
}
