import { Link } from 'react-router-dom'
import { MdConstruction } from 'react-icons/md'
import Grainient from './Granient'
import graffitiGame1 from '../assets/images/graffitigame1.png'
import cratesImage from '../assets/images/crates.png'
import promptEngineLogo from '../assets/images/promptenginegallery/promptenginelogo.png'
import councilImg1 from '../assets/images/councilgallery/councilimg1.png'
const actionLinkClass =
  'relative inline-flex w-fit items-center gap-2 pb-1 font-mono text-[0.72rem] uppercase tracking-[0.12em] text-primary after:absolute after:bottom-0 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-[0.2] after:bg-[linear-gradient(90deg,rgb(var(--color-accent)),rgb(var(--color-accent-secondary)))] after:transition-transform after:duration-200 hover:after:scale-x-100'

const mediaActionLinkClass =
  'relative inline-flex w-fit items-center gap-2 pb-1 font-mono text-[0.72rem] uppercase tracking-[0.12em] text-[#f5f1e8] after:absolute after:bottom-0 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-[0.2] after:bg-[linear-gradient(90deg,#ff6a00,#00b7ff)] after:transition-transform after:duration-200 hover:after:scale-x-100'

const bentoSizeByType = {
  featured: 'md:col-span-2 lg:col-span-2 lg:row-span-2 lg:min-h-[560px]',
  wide: 'md:col-span-2 lg:col-span-2 lg:min-h-[270px]',
  small: 'lg:col-span-1',
}

const cardClass =
  'group relative isolate flex min-h-[250px] overflow-hidden rounded-card border border-line bg-surface p-6 text-left transition duration-200 hover:-translate-y-0.5 hover:border-accent/35 hover:bg-accent/5 hover:shadow-[0_16px_34px_rgba(92,56,20,0.10),0_0_28px_rgba(255,106,0,0.08)] lg:p-8'

const constructionCardClass =
  'group relative isolate flex min-h-[250px] overflow-hidden rounded-card border border-line bg-surface p-6 transition duration-200 hover:-translate-y-0.5 hover:border-accent/35 hover:bg-accent/5 hover:shadow-[0_16px_34px_rgba(92,56,20,0.10),0_0_28px_rgba(255,106,0,0.08)] lg:p-8'

// Scope tag — Caldera's category tag, repurposed to encode the role played on
// each project. Real information (collaboration context), not decoration.
const roleTagClass =
  'inline-flex items-center rounded-pill border border-white/20 bg-[#0a0a0a]/35 px-3 py-1 font-mono text-[0.6rem] uppercase tracking-[0.14em] text-[#f5f1e8] backdrop-blur-sm transition duration-200 group-hover:border-[#ff6a00]/60'

const spotlightClass =
  'pointer-events-none absolute inset-0 z-[5] opacity-0 transition-opacity duration-300 group-hover:opacity-100'
const spotlightStyle = {
  background: 'radial-gradient(240px circle at var(--mx, 50%) var(--my, 50%), rgba(255,160,80,0.16), transparent 62%)',
}

function trackSpotlight(event) {
  const rect = event.currentTarget.getBoundingClientRect()
  event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`)
  event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`)
}

function BentoProjectCard({ project, featured = false, revealDelay = 0 }) {
  const isUnderConstruction = project.underConstruction === true
  const bentoSizeClass = bentoSizeByType[featured ? 'featured' : project.size ?? 'small'] ?? ''
  const imageAlt = `${project.title} project preview: ${project.description}`
  const revealStyle = { '--reveal-delay': `${revealDelay}ms` }

  if (isUnderConstruction) {
    return (
      <div className={`reveal ${constructionCardClass} ${bentoSizeClass}`} style={revealStyle} onMouseMove={trackSpotlight} aria-label="Under construction" data-splash="orange">
        <div className={spotlightClass} style={spotlightStyle} aria-hidden="true" />
        <div className="absolute inset-0">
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

        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,10,10,0.12)_0%,rgba(10,10,10,0.52)_46%,rgba(10,10,10,0.9)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(245,241,232,0.12),transparent_36%)]" />

        <div className="relative z-10 flex min-h-full w-full flex-col items-center justify-center gap-4 text-center">
          <MdConstruction className="h-16 w-16 text-[#f5f1e8] transition duration-200 group-hover:text-[#ff6a00]" aria-hidden="true" />
          <p className="m-0 text-[0.78rem] uppercase tracking-[0.18em] text-[#f5f1e8d9] opacity-0 transition duration-200 group-hover:opacity-100">
            Under construction
          </p>
        </div>
      </div>
    )
  }

  return (
    <Link to={`/project/${project.id}`} className={`reveal ${cardClass} ${bentoSizeClass}`} style={revealStyle} onMouseMove={trackSpotlight} aria-label={`View ${project.title} project`} data-splash="orange">
      <div className="absolute inset-0">
        {project.image ? (
          <img
            src={project.image}
            alt={imageAlt}
            className="h-full w-full object-cover"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <Grainient
            timeSpeed={featured ? 0.2 : 0.22}
            warpStrength={1}
            warpFrequency={featured ? 3.9 : 4.2}
            warpSpeed={featured ? 1.55 : 1.7}
            warpAmplitude={featured ? 46 : 44}
            blendAngle={featured ? -14 : -10}
            blendSoftness={0.08}
            rotationAmount={featured ? 280 : 320}
            noiseScale={2}
            grainAmount={featured ? 0.07 : 0.08}
            grainScale={2}
            grainAnimated={false}
            contrast={featured ? 1.32 : 1.35}
            gamma={1}
            saturation={featured ? 1.4 : 1.45}
            centerX={0}
            centerY={0}
            zoom={featured ? 0.92 : 0.93}
          />
        )}
        {project.overlayImage ? (
          <img
            src={project.overlayImage}
            alt=""
            aria-hidden="true"
            className="absolute left-1/2 top-[38%] w-[min(78%,38rem)] -translate-x-1/2 -translate-y-1/2 object-contain opacity-95 drop-shadow-[0_18px_42px_rgba(0,0,0,0.35)] transition duration-200 group-hover:scale-[1.02] max-md:top-[34%] max-md:w-[86%]"
          />
        ) : null}
      </div>

      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,10,10,0.08)_0%,rgba(10,10,10,0.48)_44%,rgba(10,10,10,0.9)_100%)] transition duration-200 group-hover:bg-[linear-gradient(180deg,rgba(10,10,10,0.02)_0%,rgba(10,10,10,0.36)_42%,rgba(10,10,10,0.84)_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(245,241,232,0.16),transparent_34%)] opacity-70" />
      <div className={spotlightClass} style={spotlightStyle} aria-hidden="true" />

      <div className="relative z-10 flex min-h-full w-full flex-col justify-between gap-10">
        <div className="flex items-start justify-between gap-4">
          <p className="m-0 font-mono text-[0.74rem] uppercase tracking-[0.16em] text-[#f5f1e8]">{project.id}</p>
          {project.role ? <span className={roleTagClass}>{project.role}</span> : null}
        </div>

        <div className={featured ? 'max-w-[34rem]' : 'max-w-[24rem]'}>
          <h3 className={`mb-3 font-serif text-white font-normal leading-[1.02] ${featured ? 'text-[clamp(2.6rem,5vw,4.75rem)]' : 'text-[clamp(1.7rem,2.6vw,2.3rem)]'}`}>
            {project.title}
          </h3>
          <p className={`mb-4 text-[#f5f1e8d9] ${featured ? 'max-w-[30rem] text-[1.05rem] leading-[1.75]' : 'text-[0.98rem] leading-[1.65]'}`}>
            {project.description}
          </p>
          <p className="mb-6 font-mono text-[0.72rem] uppercase tracking-[0.14em] text-[#f5f1e8b8]">
            {project.technologies.join(' / ')}
          </p>
          <span className={mediaActionLinkClass}>VIEW PROJECT -&gt;</span>
        </div>
      </div>
    </Link>
  )
}

export default function FeaturedWork() {
  const projects = [
    {
      id: '05',
      featured: true,
      title: 'Prompt Engine',
      description: 'You describe what you want in plain words and it writes the actual prompt for you, instead of leaving you to guess at what the model needs to hear.',
      technologies: ['REACT', 'AI WORKFLOWS', 'UX DESIGN'],
      role: 'DESIGN + BUILD',
      overlayImage: promptEngineLogo,
    },
    {
      id: '02',
      size: 'wide',
      title: 'Crates',
      description: 'A digging tool for underground music. It pulls tracks almost nobody has played and sorts them by how buried they are.',
      technologies: ['REACT', 'YOUTUBE DATA'],
      role: 'DESIGN + DATA',
      image: cratesImage,
    },
    {
      id: '06',
      size: 'small',
      title: 'Council',
      description: 'You put an idea in front of a group of AI characters and they talk it over. Each one is built to push back in its own way.',
      technologies: ['REACT', 'EXPRESS', 'GROQ', 'LM STUDIO'],
      role: 'DESIGN + FULL-STACK',
      image: councilImg1,
    },
    {
      id: '01',
      size: 'small',
      title: 'Graffiti Game',
      description: 'A 3D world you walk around with other people and spray paint the walls. Whatever you tag stays up for whoever shows up next.',
      technologies: ['REACT', 'THREE.JS', 'WEBGL', 'BLENDER', 'SOCKET.IO'],
      role: 'DESIGN + 3D',
      image: graffitiGame1,
    },
  ]

  const featured = projects.find((project) => project.featured) ?? projects[0]
  const secondary = projects.filter((project) => project.id !== featured.id)

  return (
    <section id="work" data-ascii-zone="work" className="mx-auto max-w-[1400px] border-t border-line px-8 py-24 max-md:px-4 max-md:py-16">
      <div data-ascii-quiet="copy" className="reveal mb-8 flex items-end justify-between gap-4 max-md:flex-col max-md:items-start">
        <h2 className="m-0 font-mono text-[0.74rem] uppercase tracking-[0.16em] text-[#f5f1e8b8]">SOME PROJECTS I&apos;VE BUILT, AND WHAT I DID ON EACH</h2>
        <a href="#work" className={actionLinkClass}>
          VIEW ALL PROJECTS -&gt;
        </a>
      </div>

      <div data-ascii-quiet="surface" className="grid auto-rows-[minmax(250px,auto)] grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
        <BentoProjectCard project={featured} featured />
        {secondary.map((project, index) => (
          <BentoProjectCard key={project.id} project={project} revealDelay={80 + index * 90} />
        ))}
      </div>
    </section>
  )
}
