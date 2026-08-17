import { motion, useReducedMotion } from 'motion/react'
import {
  SiBlender,
  SiExpress,
  SiFigma,
  SiFramer,
  SiGit,
  SiGithub,
  SiGreensock,
  SiJavascript,
  SiNodedotjs,
  SiOpenai,
  SiReact,
  SiTailwindcss,
  SiThreedotjs,
  SiVite,
} from 'react-icons/si'

function LetterIcon({ children, className = '' }) {
  return (
    <span
      className={`grid h-16 w-16 shrink-0 place-items-center border border-line bg-surface/80 font-serif text-[1.05rem] leading-none text-primary transition-[color,transform,filter,border-color] duration-500 will-change-transform [transform-style:preserve-3d] group-hover:[transform:perspective(700px)_rotateX(16deg)_rotateY(-18deg)_rotateZ(5deg)_scale(1.08)] group-hover:drop-shadow-[0_12px_20px_rgba(255,106,0,0.24)] ${className}`}
      aria-hidden="true"
    >
      {children}
    </span>
  )
}

const tools = [
  { name: 'React', icon: SiReact },
  { name: 'JavaScript', icon: SiJavascript },
  { name: 'Three.js', icon: SiThreedotjs },
  { name: 'React Three Fiber', fallback: 'R3F' },
  { name: 'GSAP', icon: SiGreensock },
  { name: 'Web Audio API', fallback: 'WA' },
  { name: 'Node.js', icon: SiNodedotjs },
  { name: 'Express', icon: SiExpress },
  { name: 'Tailwind CSS', icon: SiTailwindcss },
  { name: 'Framer Motion', icon: SiFramer },
  { name: 'Vite', icon: SiVite },
  { name: 'Blender', icon: SiBlender },
  { name: 'Ableton Live 12', fallback: 'AL' },
  { name: 'OpenAI API', icon: SiOpenai },
  { name: 'Figma', icon: SiFigma },
  { name: 'Adobe Illustrator', fallback: 'Ai' },
  { name: 'Adobe Photoshop', fallback: 'Ps' },
  { name: 'Adobe After Effects', fallback: 'Ae' },
  { name: 'Adobe Dimension', fallback: 'Dn' },
  { name: 'Git', icon: SiGit },
  { name: 'GitHub', icon: SiGithub },
  { name: 'VS Code', fallback: 'VS' },
]

function ToolChip({ tool, ariaHidden = false }) {
  const Icon = tool.icon

  return (
    <div
      className="group relative flex h-28 w-[230px] shrink-0 items-center justify-center overflow-visible rounded-chip border border-line bg-surface/80 px-5 text-left transition duration-300 hover:border-accent/35 hover:bg-accent/5"
      aria-label={tool.name}
      aria-hidden={ariaHidden || undefined}
    >
      {Icon ? (
        <Icon
          className="h-16 w-16 shrink-0 text-primary transition-[color,transform,filter] duration-500 will-change-transform [transform-style:preserve-3d] group-hover:text-accent group-hover:[transform:perspective(700px)_rotateX(16deg)_rotateY(-18deg)_rotateZ(5deg)_scale(1.08)] group-hover:drop-shadow-[0_12px_20px_rgba(255,106,0,0.24)]"
          aria-hidden="true"
        />
      ) : (
        <LetterIcon className="group-hover:border-accent group-hover:text-accent">{tool.fallback}</LetterIcon>
      )}
      <span className="pointer-events-none absolute bottom-4 left-5 right-5 m-0 translate-y-1 text-left font-mono text-[0.78rem] uppercase tracking-[0.1em] text-secondary opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
        {tool.name}
      </span>
    </div>
  )
}

export default function Features() {
  const reducedMotion = useReducedMotion()
  const carouselItems = [...tools, ...tools]

  return (
    <section id="experiments" data-ascii-zone="experiments" className="mx-auto max-w-[1400px] border-t border-line px-8 py-20 max-md:px-4 max-md:py-16">
      <div data-ascii-quiet="copy" className="reveal mb-8 flex items-end justify-between gap-6 max-md:flex-col max-md:items-start">
        <div>
          <p className="mb-3 font-mono text-[0.72rem] uppercase tracking-[0.16em] text-secondary">THE TOOLKIT</p>
          <h2 className="liquid-text m-0 font-serif text-[2.25rem] font-normal leading-[1.08] md:text-[3rem]">
            What I actually build with.
          </h2>
        </div>
        <p className="m-0 max-w-[28rem] text-[0.98rem] leading-[1.75] text-secondary">
          The languages, frameworks and design tools I use most. There are a few I&apos;ve only touched on one or two projects, but they sit close enough to these that picking them up isn&apos;t a problem.
        </p>
      </div>

      <div
        data-ascii-quiet="surface"
        className="reveal group relative overflow-hidden border-y border-line py-5 [mask-image:linear-gradient(90deg,transparent,black_9%,black_91%,transparent)]"
        style={{ '--reveal-delay': '120ms' }}
        aria-label="Technology and software carousel"
      >
        <motion.div
          className="pointer-events-none absolute inset-y-0 z-[2] w-[30%] bg-[linear-gradient(90deg,transparent,rgba(0,183,255,0.11),rgba(255,154,61,0.18),transparent)] mix-blend-screen"
          initial={false}
          animate={reducedMotion
            ? { opacity: 0 }
            : { opacity: 1, transform: ['translate3d(-150%,0,0)', 'translate3d(440%,0,0)'] }}
          transition={{ duration: 5.8, repeat: Infinity, ease: 'linear', repeatDelay: 1.2 }}
          aria-hidden="true"
        />
        <div className="flex w-max gap-4 animate-marquee group-hover:[animation-play-state:paused]">
          {carouselItems.map((tool, index) => (
            <ToolChip
              key={`${tool.name}-${index}`}
              tool={tool}
              ariaHidden={index >= tools.length}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
