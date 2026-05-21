import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { projectsData } from '../data/projects'
import { MdClose, MdConstruction, MdZoomIn } from 'react-icons/md'
import Grainient from './Granient'

const labelClass = 'text-[0.74rem] uppercase tracking-[0.16em] text-[#f5f1e8b8]'
const surfaceClass = 'border border-white/10 bg-white/[0.015]'
const imagePlaceholderClass =
  'grid min-h-[320px] place-items-center border border-white/10 bg-[radial-gradient(circle_at_center,rgba(255,106,0,0.12),rgba(255,255,255,0.02)_68%)] font-serif text-[3rem] text-[#f5f1e8b8]'
const zoomableImageClass =
  'group/image relative block h-full w-full cursor-zoom-in overflow-hidden bg-transparent p-0 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6a00] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0a]'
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

  return `${project.title} project preview: ${baseDescription}`
}

function ZoomableProjectImage({ src, alt, className, onOpen, loading = 'lazy', fetchPriority }) {
  return (
    <button type="button" className={zoomableImageClass} onClick={() => onOpen(src, alt)} aria-label={`Open ${alt} image preview`}>
      <img
        src={src}
        alt={alt}
        className={`${className} transition duration-200 group-hover/image:scale-[1.02]`}
        loading={loading}
        decoding="async"
        fetchPriority={fetchPriority}
      />
      <span className="pointer-events-none absolute right-4 top-4 grid h-10 w-10 place-items-center border border-white/15 bg-black/45 text-[#f5f1e8] opacity-0 backdrop-blur-sm transition duration-200 group-hover/image:opacity-100 group-focus-visible/image:opacity-100">
        <MdZoomIn className="h-5 w-5" aria-hidden="true" />
      </span>
    </button>
  )
}

function ImagePreviewDialog({ image, onClose }) {
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#050505]/95 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`${image.alt} enlarged preview`}
      onClick={onClose}
    >
      <button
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
}

export default function ProjectPage() {
  const [activeImage, setActiveImage] = useState(null)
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
    currentProject = Object.values(projectsData).find((p) => p.id === paramId || p.id === String(Number(paramId))) || projectsData['01']
  }

  const otherProjects = Object.values(projectsData)
    .filter((project) => project.id !== currentProject.id)
    .slice(0, 2)

  const openImagePreview = (src, alt) => {
    setActiveImage({ src, alt })
  }

  return (
    <main className="w-full">
      <section className="mx-auto grid max-w-[1400px] grid-cols-2 items-center gap-12 border-b border-white/10 px-8 py-20 max-[1100px]:grid-cols-1 max-md:px-4 max-md:py-16">
        <div>
          <p className={`mb-4 ${labelClass}`}>{currentProject.year}</p>
          <h1 className="mb-4 font-serif text-[clamp(3rem,5vw,4.6rem)] font-normal leading-[0.98]">{currentProject.title}</h1>
          <p className="mb-6 max-w-[42rem] text-[1.08rem] leading-[1.8] text-[#f5f1e8b8]">{currentProject.subtitle}</p>

          <div className="flex flex-wrap gap-3">
            {currentProject.technologies.map((tech) => (
              <span
                key={tech}
                className="border border-white/10 bg-white/[0.02] px-3 py-2 text-[0.72rem] uppercase tracking-[0.14em]"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div className={imagePlaceholderClass}>
          {currentProject.image ? (
            <ZoomableProjectImage
              src={currentProject.image}
              alt={getProjectImageAlt(currentProject, 'preview')}
              className="h-full w-full object-cover"
              onOpen={openImagePreview}
              loading="eager"
              fetchPriority="high"
            />
          ) : (
            currentProject.id
          )}
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-8 py-16 max-md:px-4 max-md:py-12">
        <div className="grid gap-6">
          <h2 className="m-0 text-[0.76rem] uppercase tracking-[0.18em] text-[#f5f1e8b8]">OVERVIEW</h2>
          {(currentProject.overviewParagraphs || [
            currentProject.fullDescription,
            `${currentProject.details[0].text} ${currentProject.details[1].text}`,
          ]).map((paragraph) => (
            <p key={paragraph} className="m-0 max-w-[58rem] text-[1.08rem] leading-[2] text-[#f5f1e8b8]">
              {paragraph}
            </p>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-8 py-20 max-md:px-4 max-md:py-16">
        <div className="grid grid-cols-[1fr_280px] gap-12 max-[1100px]:grid-cols-1">
          <div className="grid gap-12">
            <div className="grid min-h-[420px] place-items-center overflow-hidden border border-white/10 bg-[radial-gradient(circle_at_center,rgba(0,183,255,0.14),rgba(255,255,255,0.02)_68%)] font-serif text-[3rem] text-[#f5f1e8b8] max-md:min-h-[260px]">
              {currentProject.detailImage ? (
                <ZoomableProjectImage
                  src={currentProject.detailImage}
                  alt={getProjectImageAlt(currentProject, 'detail')}
                  className="h-full w-full object-cover"
                  onOpen={openImagePreview}
                />
              ) : (
                currentProject.id
              )}
            </div>

            <div className="grid gap-6">
              {currentProject.details.map((detail) => (
                <article key={detail.label} className={`${surfaceClass} p-6`}>
                      <h3 className={`mb-3 block ${labelClass}`}>{detail.label}</h3>
                      {getOrderedTextFields(detail).map((paragraph, index) => (
                        <p key={`${detail.label}-text-${index}`} className={`${index === 0 ? 'm-0' : 'm-0 mt-4'} max-w-[52rem] text-[1rem] leading-[1.95] text-[#f5f1e8b8]`}>
                          {paragraph}
                        </p>
                      ))}
                </article>
              ))}
            </div>

            {currentProject.featureSections?.length ? (
              <div className="grid gap-8 border-y border-white/10 py-12">
                {currentProject.featureSections.map((section) => (
                  <article key={section.title} className="grid gap-6">
                    <h2 className="m-0 font-serif text-[clamp(3.25rem,8vw,7rem)] font-normal uppercase leading-[0.9] text-[#f5f1e8]">
                      {section.title}
                    </h2>
                    <div className="grid gap-4">
                      {getOrderedTextFields(section).map((paragraph, index) => (
                        <p key={`${section.title}-text-${index}`} className="m-0 max-w-[58rem] text-[1.08rem] leading-[2] text-[#f5f1e8b8]">
                          {paragraph}
                        </p>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            ) : null}

            <div className="grid grid-cols-2 gap-6 max-md:grid-cols-1">
              {currentProject.gallery.map((item, index) => {
                if (item?.type === 'video') {
                  return (
                    <div
                      key={`gallery-${index}`}
                      className="min-h-[220px] overflow-hidden border border-white/10 bg-black max-md:min-h-[260px]"
                    >
                      <video
                        className="h-full w-full object-cover"
                        src={item.src}
                        title={item.title}
                        autoPlay
                        muted
                        loop
                        playsInline
                        controls
                      />
                    </div>
                  )
                }

                // Support image items as either a string (imported URL) or an object { type: 'image', src }
                const src = typeof item === 'string' ? item : item?.src
                if (src) {
                  return (
                    <div key={`gallery-${index}`} className="min-h-[220px] overflow-hidden border border-white/10 bg-black max-md:min-h-[260px]">
                      <ZoomableProjectImage
                        src={src}
                        alt={getProjectImageAlt(currentProject, 'gallery', index)}
                        className="h-full w-full object-cover"
                        onOpen={openImagePreview}
                      />
                    </div>
                  )
                }

                return (
                  <div
                    key={`gallery-${index}`}
                    className="grid min-h-[220px] place-items-center border border-white/10 bg-[radial-gradient(circle_at_center,rgba(255,139,0,0.12),rgba(255,255,255,0.02)_68%)] text-[1rem] uppercase tracking-[0.14em] text-[#f5f1e8b8] max-md:min-h-[260px]"
                  >
                    Gallery {index + 1}
                  </div>
                )
              })}
            </div>
          </div>

          <aside className="sticky top-24 grid h-fit gap-4 self-start max-[1100px]:static">
            <div className={`${surfaceClass} p-5`}>
              <h4 className={`mb-3 ${labelClass}`}>ROLE</h4>
              <p className="m-0 text-[0.95rem] text-[#f5f1e8b8]">{currentProject.role}</p>
            </div>

            <div className={`${surfaceClass} p-5`}>
              <h4 className={`mb-3 ${labelClass}`}>YEAR</h4>
              <p className="m-0 text-[0.95rem] text-[#f5f1e8b8]">{currentProject.year}</p>
            </div>

            <div className={`${surfaceClass} p-5`}>
              <h4 className={`mb-3 ${labelClass}`}>TECHNOLOGIES</h4>
              <div className="grid gap-2">
                {currentProject.technologies.map((tech) => (
                  <p key={tech} className="m-0 border-b border-white/10 pb-2 text-[0.86rem] text-[#f5f1e8b8] last:border-b-0 last:pb-0">
                    {tech}
                  </p>
                ))}
              </div>
            </div>

            {currentProject.link && currentProject.link !== '#' ? (
              <a
                href={currentProject.link}
                className="inline-flex items-center justify-center border border-[#ff6a0057] bg-[#ff6a0014] px-4 py-4 text-[0.78rem] uppercase tracking-[0.14em] transition duration-200 hover:bg-[#ff6a0024] hover:shadow-[0_0_22px_rgba(255,106,0,0.12)]"
              >
                VISIT PROJECT -&gt;
              </a>
            ) : null}
          </aside>
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] border-t border-white/10 px-8 py-20 max-md:px-4 max-md:py-16">
        <h2 className="mb-8 text-[0.76rem] uppercase tracking-[0.18em] text-[#f5f1e8b8]">MORE PROJECTS</h2>

        <div className="grid grid-cols-2 gap-6 max-md:grid-cols-1">
          {otherProjects.map((project) => {
            const isUnderConstruction = project.underConstruction === true

            if (isUnderConstruction) {
              return (
                <div key={project.id} className="group">
                  <article className="relative isolate flex h-full min-h-[220px] overflow-hidden border border-white/10 bg-white/[0.012] transition duration-200 hover:-translate-y-0.5 hover:border-[#ff6a0057] hover:bg-[#ff6a000d] hover:shadow-[0_16px_34px_rgba(0,0,0,0.18),0_0_28px_rgba(255,106,0,0.08)]">
                    <div className="absolute inset-0 overflow-hidden">
                      <Grainient
                        color1="#ff6a00"
                        color2="#00b7ff"
                        color3="#f5f1e8"
                        timeSpeed={0.2}
                        warpStrength={1}
                        warpFrequency={4.1}
                        warpSpeed={1.55}
                        warpAmplitude={46}
                        blendAngle={-10}
                        blendSoftness={0.08}
                        rotationAmount={300}
                        noiseScale={2}
                        grainAmount={0.08}
                        grainScale={2}
                        grainAnimated={false}
                        contrast={1.34}
                        gamma={1}
                        saturation={1.42}
                        centerX={0}
                        centerY={0}
                        zoom={0.93}
                      />
                    </div>
                    <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,10,10,0.12)_0%,rgba(10,10,10,0.52)_46%,rgba(10,10,10,0.9)_100%)] transition duration-200 group-hover:bg-[linear-gradient(180deg,rgba(10,10,10,0.02)_0%,rgba(10,10,10,0.36)_42%,rgba(10,10,10,0.84)_100%)]" />
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(245,241,232,0.12),transparent_36%)]" />
                    <div className="relative z-10 flex min-h-full w-full flex-col items-center justify-center gap-4 text-center p-6">
                      <MdConstruction className="h-16 w-16 text-[#f5f1e8] transition duration-200 group-hover:text-[#ff6a00]" aria-hidden="true" />
                      <p className="m-0 text-[0.78rem] uppercase tracking-[0.18em] text-[#f5f1e8d9] opacity-0 transition duration-200 group-hover:opacity-100">
                        Under construction
                      </p>
                    </div>
                  </article>
                </div>
              )
            }

            return (
              <Link key={project.id} to={`/project/${project.id}`} className="group">
                <article className="h-full border border-white/10 bg-white/[0.015] p-6 transition duration-200 hover:-translate-y-0.5 hover:border-[#ff6a0057] hover:bg-[#ff6a000d]">
                  <div className="mb-5 grid min-h-[220px] place-items-center border border-white/10 bg-[radial-gradient(circle_at_center,rgba(255,106,0,0.12),rgba(255,255,255,0.02)_68%)] font-serif text-[2rem] text-[#f5f1e8b8]">
                    {project.image ? (
                      <img
                        src={project.image}
                        alt={getProjectImageAlt(project, 'preview')}
                        className="h-full w-full object-cover"
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      project.id
                    )}
                  </div>
                  <h3 className="mb-3 font-serif text-[1.8rem] font-normal leading-[1.1]">{project.title}</h3>
                  <p className="m-0 text-[#f5f1e8b8] leading-[1.75]">{project.description}</p>
                </article>
              </Link>
            )
          })}
        </div>
      </section>

      {activeImage ? <ImagePreviewDialog image={activeImage} onClose={() => setActiveImage(null)} /> : null}
    </main>
  )
}
