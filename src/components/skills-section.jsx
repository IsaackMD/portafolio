import { useState } from "react"
import { skillGroups } from "../data/profile-data"
import { ScrollReveal } from "./scroll-reveal"
import { SectionHeading } from "./section-heading"

const iconMap = {
  React: "/icons/react.webp",
  TypeScript: "/icons/ts.webp",
  JavaScript: "/icons/javascript.webp",
  Vite: "/icons/vite.svg",
  "React Router": "/icons/react-router.svg",
  "Tailwind CSS": "/icons/tailwind.png",
  "C#": "/icons/csharp.svg",
  ".NET 8": "/icons/net_framework.webp",
  "ASP.NET Core": "/icons/aspnet-core.svg",
  "Node.js": "/icons/node.webp",
  Express: "/icons/express.svg",
  "PHP / Symfony": "/icons/php-symfony.svg",
  PostgreSQL: "/icons/postgre.webp",
  "SQL Server": "/icons/sqlserver.png",
  MongoDB: "/icons/mongodb.svg",
  "EF Core": "/icons/ef-core.svg",
  Sequelize: "/icons/sequelize.png",
  LINQ: "/icons/linq.svg",
  "AWS EC2": "/icons/aws-ec2.svg",
  Docker: "/icons/docker.svg",
  "Docker Compose": "/icons/docker.svg",
  Nginx: "/icons/nginx.svg",
  Linux: "/icons/linux.svg",
  "SSL / TLS": "/icons/ssl-tls.svg",
  "GitHub Actions": "/icons/github.svg",
}

function TechnologyChip({ item }) {
  return (
    <div className="skill-chip">
      {iconMap[item.skill] ? <img src={iconMap[item.skill]} alt="" width="22" height="22" loading="lazy" /> : null}
      <strong>{item.skill}</strong>
    </div>
  )
}

export function SkillsSection() {
  const [paused, setPaused] = useState(false)
  const skills = skillGroups.flatMap((group) => group.skills.map((skill) => ({ skill, group: group.title })))
  const rowSize = Math.ceil(skills.length / 3)
  const rows = [skills.slice(0, rowSize), skills.slice(rowSize, rowSize * 2), skills.slice(rowSize * 2)]

  return (
    <section id="skills" className="section-shell console-section skills-section">
      <div className="section-marker">Stack técnico</div>
      <div className="skills-heading">
        <ScrollReveal><SectionHeading title={<>Herramientas con las que <span>construyo.</span></>} description="Del desarrollo de interfaces y APIs al modelado de datos y la operación en producción." /></ScrollReveal>
      </div>
      <div className="skills-context">
        {skillGroups.map((group) => (
          <div key={group.title}>
            <h3>{group.title}</h3>
            <p>{group.description}</p>
            {group.note ? <p>{group.note}</p> : null}
          </div>
        ))}
      </div>
      <button className="skills-motion-toggle outline-action" type="button" aria-controls="skills-streams" aria-pressed={paused} onClick={() => setPaused((current) => !current)}>
        Ver stack sin animación
      </button>
      <div id="skills-streams" className={`skills-streams${paused ? " skills-streams--paused" : ""}`}>
        {rows.map((row, rowIndex) => (
          <div className={`skills-stream skills-stream--${rowIndex % 2 === 0 ? "forward" : "reverse"}`} key={rowIndex}>
            <div className="skills-track">
              <div className="skills-track__set">
                {row.map((item) => <TechnologyChip item={item} key={`${item.group}-${item.skill}`} />)}
              </div>
              <div className="skills-track__set" aria-hidden="true">
                {row.map((item) => <TechnologyChip item={item} key={`copy-${item.group}-${item.skill}`} />)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
