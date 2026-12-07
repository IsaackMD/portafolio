import { ArrowUpRight, ExternalLink } from "lucide-react"
import { profile, projects } from "../data/profile-data"
import { ScrollReveal } from "./scroll-reveal"
import { SectionHeading } from "./section-heading"

function ProjectVisual({ project }) {
  if (project.images?.length) {
    const hasGallery = project.images.length > 1

    return (
      <div className={`project-visual project-visual--screenshots ${hasGallery ? "project-visual--gallery" : "project-visual--single"}`}>
        {project.images.map((image) => {
          const item = typeof image === "string"
            ? { src: image, alt: `Captura de ${project.title}` }
            : image

          return (
            <img
              key={item.src}
              src={item.src}
              alt={item.alt ?? `Captura de ${project.title}`}
              width={item.width}
              height={item.height}
              loading="lazy"
            />
          )
        })}
      </div>
    )
  }

  return (
    <div className={`project-visual project-visual--${project.accent}`} aria-hidden="true">
      <div className="project-visual__chrome"><span /><span /><span /></div>
      <div className="project-visual__sidebar" />
      <div className="project-visual__canvas">
        <i /><i /><i /><i />
        <b />
      </div>
    </div>
  )
}
function ProjectCard({ project, index }) {
  return (
    <article className="console-card project-card">
      <ProjectVisual project={project} />
      <div className="project-card__copy">
        <div className="project-card__meta"><span>{project.kind}</span><strong>0{index + 1}</strong></div>
        <h3>{project.title}</h3>
        <p>{project.description}</p>
        {project.detail ? <p>{project.detail}</p> : null}
        {project.impact ? <div className="project-card__impact">{project.impact}</div> : null}
        {project.inProgress ? (
          <p className="project-card__progress"><strong>En desarrollo</strong> {project.inProgress}</p>
        ) : null}
        <div className="tag-list">{project.technologies.map((technology) => <span key={technology}>{technology}</span>)}</div>
        {project.demo ? <a className="text-link" href={project.demo} target="_blank" rel="noopener noreferrer" aria-label={`Ver demo de ${project.title}`}>Ver demo <ExternalLink aria-hidden="true" /></a> : null}
      </div>
    </article>
  )
}

export function ProjectsSection() {
  return (
    <section id="projects" className="section-shell console-section projects-section">
      <div className="section-marker">Trabajo seleccionado</div>
      <div className="section-split">
        <ScrollReveal>
          <div>
            <SectionHeading title="Proyectos con" accent="contexto." description="Productos y casos que muestran cómo pienso, construyo y llevo soluciones a operación." />
            <a className="outline-action" href={profile.github} target="_blank" rel="noopener noreferrer">Ver GitHub <ArrowUpRight aria-hidden="true" /></a>
          </div>
        </ScrollReveal>
        <div className="projects-list">
          {projects.map((project, index) => (
            <ScrollReveal key={project.title} variant={index % 2 === 0 ? "horizontal-right" : "horizontal-left"} delay={index % 2 === 0 ? 0 : 90}>
              <ProjectCard project={project} index={index} />
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  )
}
