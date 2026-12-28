import { Link } from 'react-router-dom'
import { featuredOrder, projectsData } from '../data/projects'
import { RollingTextList } from './ui/RollingTextList'

const featured = ['02', '05'].map((id) => projectsData[id])
const more = featuredOrder.filter((id) => !['02', '05'].includes(id)).map((id) => projectsData[id]).filter(Boolean)

function ClientWork() {
  return (
    <section id="client-work" className="scroll-mt-24 border-y border-line py-8" aria-labelledby="client-work-title">
      <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div>
          <p className="editorial-kicker mb-3">Paid freelance work · Live website</p>
          <h3 id="client-work-title" className="m-0 max-w-[19ch] font-serif text-[clamp(1.8rem,3.8vw,3.2rem)] font-normal leading-[1.06] tracking-[-0.035em]">Software website redesign.</h3>
        </div>
        <div className="grid content-center gap-3">
          <p className="m-0 max-w-[45ch] text-secondary">Reworked a client's software website to make the product preview, pricing and trial easier to find on mobile.</p>
          <p className="m-0 text-sm text-muted">Client feedback · Production launch · Desktop and mobile QA</p>
        </div>
      </div>
    </section>
  )
}

const featuredCopy = {
  '02': 'Discover obscure records, one swipe at a time.',
  '05': 'Turn a rough idea into a structured prompt.',
}

function FeaturedCase({ project }) {
  const caption = featuredCopy[project.id]

  return (
    <article className="grid content-start gap-4">
      <Link to={`/project/${project.id}`} className="group block overflow-hidden border border-line bg-raised/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4" aria-label={`Read ${project.title} case study`}>
        <img src={project.image} alt={project.imageAlt} loading="lazy" decoding="async" className="aspect-[16/10] h-auto w-full object-contain motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.025]" />
      </Link>
      <div className="grid gap-2">
        <p className="editorial-kicker">{project.context} · {project.year}</p>
        <h3 className="m-0 font-serif text-[clamp(1.9rem,3.3vw,3.2rem)] font-normal leading-tight tracking-[-0.03em]">{project.title}</h3>
        <p className="m-0 max-w-[48ch] text-secondary">{caption}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <Link to={`/project/${project.id}`} className="editorial-link editorial-link--primary">Read case study <span aria-hidden="true">↗</span></Link>
          <a href={project.link} className="editorial-link">Try the demo <span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </article>
  )
}

export default function WorkIndex() {
  return (
    <section id="work" className="editorial-work px-10 py-[clamp(3rem,6vh,5rem)] max-md:px-5">
      <div className="mx-auto w-full max-w-[1400px]">
        <header className="editorial-section-head mb-7 flex items-end justify-between gap-x-8 gap-y-3 py-5 max-md:flex-col max-md:items-start">
          <h2 className="m-0 font-serif text-[clamp(2.8rem,6vw,5.75rem)] font-normal leading-[0.86] tracking-[-0.04em]">Selected work</h2>
        </header>
        <ClientWork />
        <header className="mt-12 mb-5 flex items-baseline justify-between gap-4 border-b border-line pb-3">
          <h3 className="m-0 font-serif text-[clamp(1.8rem,3vw,2.8rem)] font-normal">Featured projects</h3>
          <span className="editorial-kicker">Design + development</span>
        </header>
        <div className="grid gap-x-8 gap-y-10 md:grid-cols-2">
          {featured.map(project => <FeaturedCase key={project.id} project={project} />)}
        </div>
        <h3 className="mb-4 mt-14 border-b border-line pb-4 font-serif text-[clamp(1.8rem,3vw,2.8rem)] font-normal">More projects</h3>
        <RollingTextList projects={more} startIndex={featured.length} />
      </div>
    </section>
  )
}
