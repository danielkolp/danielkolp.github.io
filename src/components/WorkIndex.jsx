import { featuredOrder, projectsData } from '../data/projects'
import { RollingTextList } from './ui/RollingTextList'

const projects = featuredOrder.map((id) => projectsData[id]).filter(Boolean)

export default function WorkIndex() {
  return (
    <section
      id="work"
      className="editorial-work px-10 py-[clamp(5rem,11vh,8.5rem)] max-md:px-5"
    >
      <div className="mx-auto w-full max-w-[1400px]">
        <header className="editorial-section-head rule-draw reveal mb-10 flex items-end justify-between gap-x-8 gap-y-3 py-5 max-md:mb-7 max-md:flex-col max-md:items-start">
          <h2 className="m-0 font-serif text-[clamp(2.8rem,6vw,5.75rem)] font-normal leading-[0.86] tracking-[-0.04em]">
            Selected work
          </h2>
        </header>

        <RollingTextList projects={projects} />
      </div>
    </section>
  )
}
