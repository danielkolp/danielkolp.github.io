// A capability band, built on DESIGN.md's four-up stat grid. The values are
// honest pillars (not invented metrics) — together they answer "why a team
// wants him" without a sentence claiming it. Accent is rationed to one card.
const pillars = [
  {
    label: 'END TO END',
    value: 'Design → ship',
    note: 'First sketch to production build, one set of hands.',
    shout: true,
  },
  {
    label: 'ENGINEERING',
    value: 'React + 3D',
    note: 'Three.js, WebGL and GSAP running in real products.',
  },
  {
    label: 'AI',
    value: 'LLM-native',
    note: 'Language models wired into tools people actually use.',
  },
  {
    label: 'PROCESS',
    value: 'Studio-ready',
    note: 'Documented systems, accessible by default, clean handoff.',
  },
]

const cardClass =
  'reveal relative flex min-h-[13.5rem] flex-col justify-between overflow-hidden rounded-card border border-line bg-surface/70 p-6 transition duration-200 hover:-translate-y-0.5 hover:border-accent/35 hover:shadow-[0_16px_34px_rgba(92,56,20,0.10)]'

// The one orange card. Colour is currency here: this is the claim the rest of
// the page spends its evidence on, so it is the only card that shouts.
const shoutClass =
  'reveal stat-shout relative flex min-h-[13.5rem] flex-col justify-between overflow-hidden rounded-card border border-transparent p-6 text-accent-contrast transition duration-200 hover:-translate-y-0.5'

export default function Stats() {
  return (
    <section id="capability" data-ascii-zone="capability" className="mx-auto max-w-[1400px] border-t border-line px-8 py-20 max-md:px-4 max-md:py-16">
      <div data-ascii-quiet="copy" className="reveal mb-8 flex items-end justify-between gap-6 max-md:flex-col max-md:items-start">
        <div>
          <p className="mb-3 font-mono text-[0.72rem] uppercase tracking-[0.16em] text-secondary">WHAT I BRING</p>
          <h2 className="liquid-text m-0 max-w-[18ch] font-serif text-[2.25rem] font-normal leading-[1.08] md:text-[3rem]">
            Four things I&apos;m useful for.
          </h2>
        </div>
        <p className="m-0 max-w-[26rem] text-[0.98rem] leading-[1.75] text-secondary">
          Doing the design and the build on one project changes what the job costs. These are the four places that shows up.
        </p>
      </div>

      <div data-ascii-quiet="surface" className="grid grid-cols-4 gap-5 max-[1100px]:grid-cols-2 max-[620px]:grid-cols-1">
        {pillars.map((pillar, index) => (
          <article
            key={pillar.label}
            className={pillar.shout ? shoutClass : cardClass}
            style={{ '--reveal-delay': `${index * 80}ms` }}
          >
            <p className={`m-0 font-mono text-[0.68rem] uppercase tracking-[0.16em] ${pillar.shout ? 'text-accent-contrast/70' : 'text-secondary'}`}>
              {pillar.label}
            </p>

            <div>
              <p className={`mb-2 font-serif text-[1.85rem] font-normal leading-[1.1] ${pillar.shout ? '' : 'text-primary'}`}>
                {pillar.value}
              </p>
              <p className={`m-0 text-[0.92rem] leading-[1.6] ${pillar.shout ? 'text-accent-contrast/78' : 'text-secondary'}`}>
                {pillar.note}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
