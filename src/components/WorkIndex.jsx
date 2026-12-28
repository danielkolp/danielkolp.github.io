import { Link } from 'react-router-dom'
import { featuredOrder, projectsData } from '../data/projects'
import { RollingTextList } from './ui/RollingTextList'

const featuredIds = ['02', '05', '08']
const featured = featuredIds.map((id) => projectsData[id])
const more = featuredOrder.filter((id) => !featuredIds.includes(id)).map((id) => projectsData[id]).filter(Boolean)

const featuredCopy = {
  '02': { description: 'Discover obscure records, one swipe at a time.', skills: 'React · YouTube Data API · Interaction design' },
  '05': { description: 'Turn a rough idea into a structured prompt.', skills: 'React · Groq API · Product design' },
  '08': { description: 'Every answer determines your next question.', skills: 'TypeScript · Three.js · Game design' },
}

function FeaturedCase({ project, lead = false }) {
  const { description, skills } = featuredCopy[project.id]
  return (
    <article className={lead
      ? 'grid gap-5 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:items-center lg:gap-12'
      : 'grid content-start gap-4'}>
      <Link to={`/project/${project.id}`} className="group block overflow-hidden border border-line bg-raised/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4" aria-label={`Read ${project.title} case study`}>
        <img src={project.image} alt={project.imageAlt} loading="lazy" decoding="async" className="aspect-[16/10] h-auto w-full object-contain motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.025]" />
      </Link>
      <div className="grid gap-2">
        <p className="editorial-kicker">{project.kind} · {project.year}</p>
        <h3 className={`m-0 font-serif font-normal leading-tight tracking-[-0.03em] ${lead ? 'text-[clamp(2.2rem,5vw,4.6rem)]' : 'text-[clamp(1.9rem,3.3vw,3.2rem)]'}`}>
          <Link to={`/project/${project.id}`} className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">{project.title}</Link>
        </h3>
        <p className="m-0 max-w-[42ch] text-secondary">{description}</p>
        <p className="m-0 text-sm text-muted">{skills}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <Link to={`/project/${project.id}`} className="editorial-link editorial-link--primary">Case study <span aria-hidden="true">↗</span></Link>
          <a href={project.link} className="editorial-link">{project.id === '08' ? 'Play' : 'Live demo'} <span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </article>
  )
}

function ClientWork() {
  return (
    <section id="client-work" className="mt-14 scroll-mt-24 border-y border-line py-7" aria-labelledby="client-work-title">
      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] md:items-center md:gap-8">
        <div>
          <p className="editorial-kicker mb-2">Freelance · Live client work</p>
          <h3 id="client-work-title" className="m-0 font-serif text-[clamp(1.6rem,2.9vw,2.45rem)] font-normal leading-tight tracking-[-0.03em]">Software website redesign</h3>
        </div>
        <p className="m-0 max-w-[43ch] text-secondary">Redesigned and shipped the mobile landing page, pricing layout and product preview for a software client.</p>
      </div>
    </section>
  )
}

export default function WorkIndex() {
  return (
    <section id="work" className="editorial-work px-10 py-[clamp(3rem,6vh,5rem)] max-md:px-5">
      <div className="mx-auto w-full max-w-[1400px]">
        <header className="editorial-section-head mb-7 flex items-end justify-between gap-x-8 gap-y-3 py-5 max-md:flex-col max-md:items-start">
          <h2 className="m-0 font-serif text-[clamp(2.8rem,6vw,5.75rem)] font-normal leading-[0.86] tracking-[-0.04em]">Selected work</h2>
        </header>
        <FeaturedCase project={featured[0]} lead />
        <div className="mt-10 grid gap-x-8 gap-y-10 md:grid-cols-2 lg:mt-14">
          {featured.slice(1).map(project => <FeaturedCase key={project.id} project={project} />)}
        </div>
        <ClientWork />
        <h3 className="mb-4 mt-14 border-b border-line pb-4 font-serif text-[clamp(1.8rem,3vw,2.8rem)] font-normal">More projects</h3>
        <RollingTextList projects={more} startIndex={featured.length} />
      </div>
    </section>
  )
}
