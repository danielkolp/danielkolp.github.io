import { Link } from 'react-router-dom'

const labelClass =
  'editorial-kicker font-mono text-[0.66rem] uppercase tracking-[0.2em] text-muted'

function RollingTextItem({ project, index }) {
  const folio = String(index + 1).padStart(2, '0')
  const technologies = project.technologies?.slice(0, 3).join(' / ')

  return (
    <Link
      to={`/project/${project.id}`}
      style={{ '--reveal-delay': `${index * 70}ms` }}
      className="rolling-work-row reveal group"
    >
      <span className={`rolling-work-folio editorial-folio ${labelClass}`}>{folio}</span>

      <div className="rolling-work-main">
        <div className="rolling-work-title-stage">
          <div className="rolling-work-title-stack">
            <h3 className="rolling-work-title rolling-work-title--rest">{project.title}</h3>
            <div
              aria-hidden="true"
              className="rolling-work-title rolling-work-title--active"
            >
              {project.title}
            </div>
          </div>
        </div>

        <p className="rolling-work-subtitle m-0 text-secondary">{project.subtitle}</p>
      </div>

      <span className={`rolling-work-meta ${labelClass}`}>
        <span>{project.kind ?? 'Project'}</span>
        <span>{project.year}</span>
      </span>

      <span className="rolling-work-preview editorial-plate" aria-hidden="true">
        <img
          src={project.image}
          alt=""
          loading="lazy"
          decoding="async"
          className="rolling-work-preview__image"
        />
      </span>

      <span className="rolling-work-arrow" aria-hidden="true">
        &#8599;
      </span>

      <span className="rolling-work-mobile-plate" aria-hidden="true">
        <img
          src={project.image}
          alt=""
          loading="lazy"
          decoding="async"
          className="editorial-plate aspect-[16/10] w-full border border-line object-cover"
        />
      </span>

      {technologies ? (
        <span className={`rolling-work-technologies ${labelClass}`}>{technologies}</span>
      ) : null}
    </Link>
  )
}

function RollingTextList({ projects, startIndex = 0 }) {
  return (
    <div className="rolling-work-list">
      {projects.map((project, index) => (
        <RollingTextItem key={project.id} project={project} index={index + startIndex} />
      ))}
    </div>
  )
}

export { RollingTextList }
