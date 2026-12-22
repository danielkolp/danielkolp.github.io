import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useParams, Link } from 'react-router-dom'
import { useReducedMotion } from 'motion/react'
import { featuredOrder, projectsData } from '../data/projects'
import { MdClose, MdZoomIn } from 'react-icons/md'

const EurofloDemo = lazy(() => import('./EurofloDemo'))

const zoomableImageClass =
  'group/image relative block h-full w-full cursor-zoom-in overflow-hidden border-0 bg-transparent p-0 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-site'
const textFieldPattern = /^text\d*$/

function getOrderedTextFields(item) {
  return Object.entries(item)
    .filter(([key, value]) => textFieldPattern.test(key) && typeof value === 'string' && value.trim())
    .sort(([keyA], [keyB]) => {
      const orderA = keyA === 'text' ? 1 : Number(keyA.replace('text', ''))
      const orderB = keyB === 'text' ? 1 : Number(keyB.replace('text', ''))
      return orderA - orderB
    })
    .map(([, value]) => value)
}

function getProjectImageAlt(project, context, index) {
  const baseDescription = project.description || project.subtitle || `${project.title} project`

  if (context === 'gallery') {
    return `${project.title} project screenshot ${index + 1}: ${baseDescription}`
  }

  if (context === 'detail') {
    return `${project.title} detailed project screenshot: ${baseDescription}`
  }

  return project.imageAlt ?? `${project.title} project preview: ${baseDescription}`
}

// Only the two Blender clips carry a real title; the rest of the gallery is
// bare image imports. This used to fall back to "<Project> interface view 1",
// which put the project's own name under three images in a row on a page whose
// h1 is that name, and described nothing. No title now means no caption.
function getGalleryCaption(item) {
  return typeof item === 'object' && item?.title ? item.title : null
}

function ZoomableProjectImage({ src, alt, className, onOpen, loading = 'lazy', fetchPriority }) {
  return (
    <button type="button" className={zoomableImageClass} onClick={() => onOpen(src, alt)} aria-label={`Open ${alt} image preview`}>
      <img
        src={src}
        alt={alt}
        className={`${className} motion-safe:transition motion-safe:duration-200 motion-safe:group-hover/image:scale-[1.02]`}
        loading={loading}
        decoding="async"
        fetchPriority={fetchPriority}
      />
      <span className="pointer-events-none absolute right-4 top-4 grid h-10 w-10 place-items-center border border-white/15 bg-black/45 text-[#f5f1e8] opacity-0 backdrop-blur-sm motion-safe:transition motion-safe:duration-200 group-hover/image:opacity-100 group-focus-visible/image:opacity-100">
        <MdZoomIn className="h-5 w-5" aria-hidden="true" />
      </span>
    </button>
  )
}

function ImagePreviewDialog({ image, onClose }) {
  const dialogRef = useRef(null)
  const closeButtonRef = useRef(null)

  useEffect(() => {
    const previouslyFocused = document.activeElement

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose()
        return
      }

      if (event.key !== 'Tab') return

      const dialog = dialogRef.current
      if (!dialog) return

      const focusableElements = Array.from(
        dialog.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      )

      if (!focusableElements.length) {
        event.preventDefault()
        return
      }

      const first = focusableElements[0]
      const last = focusableElements[focusableElements.length - 1]
      const activeElement = document.activeElement

      if (event.shiftKey && (activeElement === first || !dialog.contains(activeElement))) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (activeElement === last || !dialog.contains(activeElement))) {
        event.preventDefault()
        first.focus()
      }
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKeyDown)
    closeButtonRef.current?.focus()

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
      if (previouslyFocused instanceof HTMLElement && previouslyFocused.isConnected) {
        previouslyFocused.focus()
      }
    }
  }, [onClose])

  const dialog = (
    <div
      ref={dialogRef}
      className="fixed inset-0 z-[200] flex items-center justify-center bg-[#050505]/95 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`${image.alt} enlarged preview`}
      onClick={onClose}
    >
      <button
        ref={closeButtonRef}
        type="button"
        className="absolute right-5 top-5 grid h-11 w-11 place-items-center border border-white/15 bg-white/[0.04] text-[#f5f1e8] transition duration-200 hover:border-[#ff6a0057] hover:bg-[#ff6a0014] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6a00]"
        onClick={onClose}
        aria-label="Close image preview"
      >
        <MdClose className="h-6 w-6" aria-hidden="true" />
      </button>

      <figure className="grid max-h-[90vh] max-w-[94vw] gap-4" onClick={(event) => event.stopPropagation()}>
        <img src={image.src} alt={image.alt} className="max-h-[82vh] max-w-[94vw] object-contain" />
        <figcaption className="text-center text-[0.78rem] uppercase tracking-[0.16em] text-[#f5f1e8b8]">
          {image.alt}
        </figcaption>
      </figure>
    </div>
  )

  if (typeof document === 'undefined') return null
  return createPortal(dialog, document.body)
}

export default function ProjectPage() {
  const [activeImage, setActiveImage] = useState(null)
  const shouldReduceMotion = useReducedMotion()
  const { id } = useParams()
  const paramId = id ?? ''

  // Try several fallbacks so URLs like /project/2 or /project/02 both resolve
  const candidates = [paramId]
  if (paramId && paramId.length === 1) candidates.push(paramId.padStart(2, '0'))
  candidates.push(String(Number(paramId)))

  let currentProject = null
  for (const c of candidates) {
    if (c && projectsData[c]) {
      currentProject = projectsData[c]
      break
    }

  }

  if (!currentProject) {
    // try to find by matching id values as a last resort
    currentProject = Object.values(projectsData).find((p) => p.id === paramId || p.id === String(Number(paramId))) ?? null
  }

  // An unknown id used to fall through to project '01', so /project/99 quietly
  // served Graffiti Game under the wrong URL. It says so instead.
  if (!currentProject) {
    return (
      <main className="w-full">
        <section className="editorial-section border-t-0">
          <div className="page-shell">
            <p className="editorial-kicker m-0">Not found</p>
            <h1 className="m-0 mt-6 max-w-[16ch] font-serif text-[clamp(2.6rem,7vw,6rem)] font-normal leading-[0.9] tracking-[-0.04em]">
              There is no project at this address.
            </h1>
            <Link to="/#work" className="editorial-link mt-9">
              See the work <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </section>
      </main>
    )
  }

  const otherProjects = featuredOrder
    .filter((id) => id !== currentProject.id)
    .map((id) => projectsData[id])
    .slice(0, 2)

  const openImagePreview = (src, alt) => {
    setActiveImage({ src, alt })
  }

  const hasEurofloDemo = currentProject.id === '07'
  const overviewParagraphs = currentProject.overviewParagraphs?.length
    ? currentProject.overviewParagraphs
    : [
        currentProject.fullDescription,
        currentProject.details
          ?.slice(0, 2)
          .map((detail) => detail.text)
          .filter(Boolean)
          .join(' '),
      ].filter(Boolean)

  return (
    <main className="w-full">
      <section className="editorial-section border-t-0">
        <div className="page-shell">
          <header className="editorial-grid items-end gap-y-8">
            <div className="reveal col-span-full flex items-center justify-between gap-6 rule-page-b pb-4">
              <p className="editorial-kicker m-0">{currentProject.context} · Case study</p>
              <p className="editorial-folio m-0">{currentProject.year}</p>
            </div>

            <h1 className="reveal col-span-12 m-0 max-w-[10ch] font-serif text-[clamp(4.25rem,11vw,10.5rem)] font-normal leading-[0.82] tracking-[-0.045em] lg:col-span-8">
              {currentProject.title}
            </h1>

            <p
              className="editorial-lede reveal col-span-12 m-0 max-w-[34rem] lg:col-span-4 lg:pb-2"
              style={{ '--reveal-delay': '80ms' }}
            >
              {currentProject.subtitle}
            </p>
            <div className="reveal col-span-full grid gap-5 border-t border-line pt-5 sm:grid-cols-2 lg:gap-12">
              <div className="grid content-start gap-2">
                <p className="editorial-kicker m-0">What I did</p>
                <p className="m-0 max-w-[48ch] text-secondary">{currentProject.summary}</p>
              </div>
              <div className="grid content-start justify-items-start gap-2">
                {hasEurofloDemo && (
                  <Link to="#euroflo-demo" className="editorial-link">
                    Try the interactive demo <span aria-hidden="true">↓</span>
                  </Link>
                )}
                {currentProject.link ? (
                  <a href={currentProject.link} className="editorial-link">
                    {currentProject.demoLabel ?? 'Try the demo'} <span aria-hidden="true">↗</span>
                  </a>
                ) : (
                  <a href="#project-gallery" className="editorial-link">
                    View screenshots <span aria-hidden="true">↓</span>
                  </a>
                )}
                <p className="m-0 max-w-[50ch] text-secondary">{currentProject.demoGuide}</p>
                {currentProject.sourceLink && (
                  <a href={currentProject.sourceLink} className="editorial-link">
                    View source code <span aria-hidden="true">↗</span>
                  </a>
                )}
              </div>
            </div>
          </header>

          {currentProject.proof && (
            <section
              className="reveal mt-7 grid gap-5 border-t border-line pt-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12"
              aria-labelledby="project-proof-title"
            >
              <div className="grid content-start gap-2">
                <p className="editorial-kicker m-0">Under the hood</p>
                <h2 id="project-proof-title" className="m-0 font-serif text-[clamp(1.6rem,3vw,2.3rem)] font-normal leading-tight">
                  {currentProject.proof.title}
                </h2>
                <p className="m-0 max-w-[58ch] text-secondary">{currentProject.proof.text}</p>
              </div>
              <div className="grid content-start justify-items-start gap-2">
                <p className="editorial-kicker m-0">Try it</p>
                <p className="m-0 max-w-[50ch] text-secondary">{currentProject.proof.try}</p>
                {currentProject.proof.links.map((link) => (
                  <a key={link.href} href={link.href} className="editorial-link">
                    {link.label} <span aria-hidden="true">↗</span>
                  </a>
                ))}
              </div>
            </section>
          )}

          {hasEurofloDemo && (
            <section id="euroflo-demo" className="mt-[clamp(3rem,7vw,6rem)] scroll-mt-24 border-t border-line pt-5" aria-labelledby="euroflo-demo-title">
              <p className="editorial-kicker m-0">Interactive demo</p>
              <div className="mb-5 mt-2 grid items-end gap-x-8 gap-y-2 md:grid-cols-[1.15fr_1fr]">
                <h2 id="euroflo-demo-title" className="m-0 font-serif text-[clamp(2rem,5vw,4.25rem)] font-normal leading-none tracking-[-0.045em]">
                  From request to paid
                </h2>
                <p className="m-0 max-w-[44ch] pb-0.5 text-secondary">
                  Try a deck repair from both sides. Send an estimate as the contractor, then switch to the client to approve it and try a sample payment.
                </p>
              </div>
              <Suspense fallback={<p className="m-0 min-h-[24rem] border border-line p-4 text-secondary" role="status">Loading interactive demo…</p>}>
                <EurofloDemo />
              </Suspense>
            </section>
          )}

          <figure
            className="editorial-figure reveal mt-[clamp(3rem,7vw,6rem)]"
            style={{ '--reveal-delay': '120ms' }}
          >
            <div className="aspect-[16/9] overflow-hidden bg-raised/40">
              {currentProject.image ? (
                <ZoomableProjectImage
                  src={currentProject.image}
                  alt={getProjectImageAlt(currentProject, 'preview')}
                  className="h-full w-full object-contain"
                  onOpen={openImagePreview}
                  loading="eager"
                  fetchPriority="high"
                />
              ) : (
                <div className="grid h-full place-items-center font-serif text-[clamp(3rem,9vw,8rem)] text-muted">
                  {currentProject.id}
                </div>
              )}
            </div>
            {/* "Fig. 01 — <Project> — primary interface" sat here, directly
                under an h1 carrying the same project name. The image is the
                first thing on the page; it does not need to be introduced. */}
          </figure>
        </div>
      </section>

      <section className="border-y border-line" aria-label="Project details">
        <div className="page-shell">
          <div className="editorial-meta grid lg:grid-cols-[1.15fr_0.55fr_1.6fr]">
            <dl className="m-0 grid content-start gap-2 border-b border-line py-5 lg:border-b-0 lg:border-r lg:pr-6">
              <dt className="editorial-kicker">Role</dt>
              <dd className="m-0 text-[0.98rem] leading-[1.5]">{currentProject.role}</dd>
            </dl>

            <dl className="m-0 grid content-start gap-2 border-b border-line py-5 lg:border-b-0 lg:border-r lg:px-6">
              <dt className="editorial-kicker">Year</dt>
              <dd className="m-0 text-[0.98rem] leading-[1.5]">{currentProject.year}</dd>
            </dl>

            <dl className="m-0 grid content-start gap-2 border-b border-line py-5 lg:border-b-0 lg:border-r lg:px-6">
              <dt className="editorial-kicker">Technologies</dt>
              <dd className="m-0 text-[0.92rem] leading-[1.6] text-secondary">
                {currentProject.technologies.join(' / ')}
              </dd>
            </dl>
          </div>
        </div>
      </section>

      <section className="editorial-section">
        <div className="page-shell">
          <div className="editorial-grid items-start">
            <header className="reveal col-span-12 grid content-start gap-3 lg:col-span-3">
              <h2 className="editorial-kicker m-0">Overview</h2>
            </header>

            <div
              className="reveal col-span-12 grid gap-7 lg:col-span-8 lg:col-start-5"
              style={{ '--reveal-delay': '70ms' }}
            >
              {overviewParagraphs.map((paragraph, index) => (
                <p
                  key={paragraph}
                  className={index === 0 ? 'editorial-lede m-0 font-serif' : 'editorial-copy m-0 text-secondary'}
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="editorial-section">
        <div className="page-shell">
          <header className="editorial-grid reveal items-end">
            {/* The lede here read "The decisions, constraints, and iterations
                behind the finished work." on all four case studies — it names
                no project, no decision, and no constraint, and it would fit
                under any case study ever written. The notes below it are the
                specifics, so the placeholder is gone rather than replaced. */}
            <div className="col-span-12 grid content-start gap-3 lg:col-span-3">
              <h2 className="editorial-kicker m-0">Case notes</h2>
            </div>
            <p className="editorial-folio col-span-12 m-0 lg:col-span-7 lg:col-start-5">
              {currentProject.details.length} notes
            </p>
          </header>

          {currentProject.detailImage && (
            <figure className="editorial-figure reveal mt-[clamp(2.5rem,6vw,5rem)]">
              <div className="aspect-[16/10] overflow-hidden bg-raised/40">
                <ZoomableProjectImage
                  src={currentProject.detailImage}
                  alt={getProjectImageAlt(currentProject, 'detail')}
                  className="h-full w-full object-contain"
                  onOpen={openImagePreview}
                />
              </div>
            </figure>
          )}

          <div className="mt-[clamp(3.5rem,8vw,7rem)] border-b border-line">
              {currentProject.details.map((detail, detailIndex) => (
                <article
                  key={detail.label}
                  style={{ '--reveal-delay': String(detailIndex * 70) + 'ms' }}
                  className="editorial-grid reveal border-t border-line py-[clamp(2.25rem,5vw,4.5rem)]"
                >
                  {/* "Note 01" used to sit above each label. The labels are
                      Problem, Research / Insight, Design Process, Final
                      Solution, Reflection — they already say where you are. */}
                  <header className="col-span-12 grid content-start gap-3 lg:col-span-3">
                    <h3 className="m-0 max-w-[14ch] font-serif text-[clamp(1.75rem,3vw,2.75rem)] font-normal leading-[1.05]">
                      {detail.label}
                    </h3>
                  </header>

                  <div className="col-span-12 grid max-w-[68rem] gap-6 lg:col-span-8 lg:col-start-5">
                    {getOrderedTextFields(detail).map((paragraph, index) => (
                      <p
                        key={[detail.label, 'text', index].join('-')}
                        className="editorial-copy m-0 text-secondary"
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </article>
              ))}

            {currentProject.featureSections?.length ? (
              currentProject.featureSections.map((section, featureIndex) => (
                <article
                  key={section.title}
                  className="editorial-grid reveal border-t border-line py-[clamp(2.75rem,6vw,5.5rem)]"
                  style={{
                    '--reveal-delay': String((currentProject.details.length + featureIndex) * 70) + 'ms',
                  }}
                >
                  <header className="col-span-12 lg:col-span-4">
                    <p className="editorial-kicker m-0 mb-4">Feature focus</p>
                    <h2 className="m-0 max-w-[12ch] font-serif text-[clamp(2.75rem,6vw,6rem)] font-normal leading-[0.9] tracking-[-0.03em]">
                      {section.title}
                    </h2>
                  </header>
                  <div className="col-span-12 grid gap-6 lg:col-span-7 lg:col-start-6">
                    {getOrderedTextFields(section).map((paragraph, index) => (
                      <p
                        key={[section.title, 'text', index].join('-')}
                        className="editorial-copy m-0 text-secondary"
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </article>
              ))
            ) : null}

          </div>
        </div>
      </section>

      {currentProject.gallery.length > 0 && (
        <section className="editorial-section">
          <div className="page-shell">
            <header className="editorial-grid reveal items-end">
              {/* Same story: "Selected interface states, working views, and
                  motion studies." shipped on every project regardless of what
                  was actually in the gallery. The count is at least true. */}
              <div className="col-span-12 grid content-start gap-3 lg:col-span-3">
                <h2 id="project-gallery" className="editorial-kicker m-0 scroll-mt-28">Gallery</h2>
              </div>
              <p className="editorial-folio col-span-12 m-0 lg:col-span-7 lg:col-start-5">
                {currentProject.gallery.length} views
              </p>
            </header>

            <div className={`mt-[clamp(2.5rem,6vw,5rem)] grid gap-8 ${currentProject.gallery.length === 1 ? 'mx-auto max-w-5xl' : 'md:grid-cols-2'}`}>
              {currentProject.gallery.map((item, index) => {
                const isVideo = item?.type === 'video'
                const src = typeof item === 'string' ? item : item?.src
                const alt = item?.alt ?? getProjectImageAlt(currentProject, 'gallery', index)
                const caption = getGalleryCaption(item)

                return (
                  <figure
                    key={[isVideo ? 'video' : 'image', index].join('-')}
                    className="editorial-figure reveal"
                    style={{ '--reveal-delay': String(index * 70) + 'ms' }}
                  >
                    <div className="aspect-[16/10] overflow-hidden bg-raised/40">
                      {isVideo ? (
                        <video
                          className="h-full w-full bg-black object-contain"
                          src={item.src}
                          title={item.title}
                          autoPlay={!shouldReduceMotion}
                          muted
                          loop
                          playsInline
                          controls
                        />
                      ) : src ? (
                        <ZoomableProjectImage
                          src={src}
                          alt={alt}
                          className="h-full w-full object-contain"
                          onOpen={openImagePreview}
                        />
                      ) : (
                        <div className="grid h-full place-items-center font-serif text-[clamp(2.5rem,6vw,5rem)] text-muted">
                          {String(index + 1).padStart(2, '0')}
                        </div>
                      )}
                    </div>
                    {caption ? (
                      <figcaption className="editorial-caption block">{caption}</figcaption>
                    ) : null}
                  </figure>
                )
              })}
            </div>
          </div>
        </section>
      )}

      <section className="editorial-section">
        <div className="page-shell">
          <header className="reveal mb-8 flex items-end justify-between gap-6 max-[520px]:flex-col max-[520px]:items-start max-[520px]:gap-4">
            {/* Was a kicker reading "More projects" over a serif line reading
                "Continue reading" — two headings for one list, neither of
                which says anything the two links below do not. */}
            <h2 className="m-0 font-serif text-[clamp(2rem,4vw,3.75rem)] leading-none">
              More projects
            </h2>
          </header>

          <div className="border-t border-line">
          {otherProjects.map((project, projectIndex) => {
            const isUnderConstruction = project.underConstruction === true

            if (isUnderConstruction) {
              return (
                <article
                  key={project.id}
                  className="editorial-grid reveal items-baseline border-b border-line py-7"
                  style={{ '--reveal-delay': String(projectIndex * 90) + 'ms' }}
                >
                  <span className="editorial-folio col-span-2 md:col-span-1">{project.id}</span>
                  <div className="col-span-10 md:col-span-4">
                    <h3 className="m-0 font-serif text-[clamp(1.75rem,3vw,2.75rem)] font-normal leading-none">
                      {project.title}
                    </h3>
                  </div>
                  <p className="editorial-copy col-span-10 col-start-3 m-0 mt-4 text-secondary md:col-span-5 md:col-start-auto md:mt-0">
                    {project.description}
                  </p>
                  <span className="editorial-kicker col-span-10 col-start-3 mt-4 md:col-span-2 md:col-start-auto md:mt-0 md:text-right">
                    In progress
                  </span>
                </article>
              )
            }

            return (
              <Link
                key={project.id}
                to={'/project/' + project.id}
                className="editorial-link editorial-grid reveal group grid items-baseline gap-[var(--editorial-gap)] border-b border-line py-7"
                style={{ '--reveal-delay': String(projectIndex * 90) + 'ms' }}
              >
                <span className="editorial-folio col-span-2 transition-colors group-hover:text-accent md:col-span-1">
                  {project.id}
                </span>
                <div className="col-span-10 md:col-span-4">
                  <h3 className="m-0 font-serif text-[clamp(1.75rem,3vw,2.75rem)] font-normal leading-none motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:translate-x-1">
                    {project.title}
                  </h3>
                </div>
                <p className="editorial-copy col-span-10 col-start-3 m-0 mt-4 text-secondary md:col-span-5 md:col-start-auto md:mt-0">
                  {project.description}
                </p>
                <span className="editorial-folio col-span-10 col-start-3 mt-4 md:col-span-2 md:col-start-auto md:mt-0 md:text-right">
                  {project.year} <span aria-hidden="true">↗</span>
                </span>
              </Link>
            )
          })}
          </div>
        </div>
      </section>

      {activeImage ? <ImagePreviewDialog image={activeImage} onClose={() => setActiveImage(null)} /> : null}
    </main>
  )
}
