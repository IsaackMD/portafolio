import {useEffect, useRef, useState} from "react";
import {
  Award,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CodeXml,
  ExternalLink,
  FileText,
  GraduationCap,
  Layers3,
} from "lucide-react";
import {
  credentials,
  education,
  experiences,
  professionalCertification,
} from "../data/profile-data";
import {
  formatExperienceMonth,
  getExperienceMetrics,
} from "../lib/experience-metrics";
import {ScrollReveal} from "./scroll-reveal";
import {SectionHeading} from "./section-heading";

const experienceIcons = {
  "full-stack": CodeXml,
  dotnet: Layers3,
  internship: FileText,
};

function ExperienceItem({experience, index, active}) {
  const Icon = experienceIcons[experience.kind] ?? BriefcaseBusiness;
  const current = experience.endMonth === null;

  return (
    <article
      className={`journey-item journey-item--${index % 2 === 0 ? "left" : "right"}${active ? " journey-item--active" : ""}`}
      data-journey-stop="experience">
      <span className="journey-item__dot" aria-hidden="true">
        <Icon />
      </span>
      <div className="journey-item__content">
        <Icon className="journey-item__watermark" aria-hidden="true" />
        <div className="journey-item__meta">
          <span className="journey-item__period">
            <CalendarDays aria-hidden="true" />
            <span>
              <time dateTime={experience.startMonth}>
                {formatExperienceMonth(experience.startMonth)}
              </time>
              {" — "}
              {current ? (
                "Actualidad"
              ) : (
                <time dateTime={experience.endMonth}>
                  {formatExperienceMonth(experience.endMonth)}
                </time>
              )}
            </span>
          </span>
          {current ? (
            <span className="journey-item__current">Actual</span>
          ) : null}
        </div>
        <h3>{experience.role}</h3>
        <strong className="journey-item__company">
          <Building2 aria-hidden="true" />
          {experience.company}
        </strong>
        <p>{experience.summary}</p>
        <ul className="journey-item__outcomes">
          {experience.outcomes.map((outcome) => (
            <li key={outcome}>{outcome}</li>
          ))}
        </ul>
        <div className="tag-list">
          {experience.technologies.map((technology) => (
            <span key={technology}>{technology}</span>
          ))}
        </div>
      </div>
    </article>
  );
}

function ExperienceMetrics({buildDate}) {
  const [referenceDate, setReferenceDate] = useState(() => (buildDate ? new Date(buildDate) : new Date()));

  useEffect(() => {
    setReferenceDate(new Date());
  }, []);

  const {duration, roles, technologies} = getExperienceMetrics(experiences, referenceDate);
  const metrics = [
    {
      icon: <CalendarDays aria-hidden="true" />,
      label: "Experiencia profesional",
      value: duration,
    },
    {icon: <Layers3 aria-hidden="true" />, label: "Roles", value: roles},
    {
      icon: <CodeXml aria-hidden="true" />,
      label: "Tecnologías",
      value: technologies,
    },
  ];

  return (
    <dl className="journey-metrics">
      {metrics.map(({icon, label, value}) => (
        <div className="journey-metric" key={label}>
          {icon}
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ExperienceSection({buildDate}) {
  const journeyRef = useRef(null);
  const timelineRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(-1);

  useEffect(() => {
    const timeline = timelineRef.current;
    if (!timeline) return undefined;

    const items = [
      ...journeyRef.current.querySelectorAll("[data-journey-stop]"),
    ];
    const learningColumns = window.matchMedia("(min-width: 821px)");
    let frame = 0;
    let selected = -1;
    const updateProgress = () => {
      frame = 0;
      const viewportHeight = window.innerHeight;
      const focusLine = viewportHeight * 0.52;
      const timelineTop = timeline.getBoundingClientRect().top;
      const bounds = items.map((item) => item.getBoundingClientRect());
      const first = bounds[0];
      const last = bounds[experiences.length - 1];
      const distances = bounds.map(({top, bottom, height}, index) => {
        const visible = Math.min(bottom, viewportHeight) - Math.max(top, 0);
        const stop = items[index].dataset.journeyStop;
        // The two learning cards share a row on desktop. Their focus points are staggered along it.
        const fraction =
          learningColumns.matches && stop !== "experience"
            ? stop === "education"
              ? 0.28
              : 0.65
            : 0.5;
        const distance = Math.abs(top + height * fraction - focusLine);
        const focusRange =
          stop === "experience"
            ? Math.min(viewportHeight * 0.18, 112)
            : viewportHeight * 0.24;
        return visible >= Math.min(height * 0.3, 85) && distance <= focusRange
          ? distance
          : Infinity;
      });
      const bestDistance = Math.min(...distances);
      const next = Number.isFinite(bestDistance)
        ? distances[selected] <= bestDistance + 16
          ? selected
          : distances.indexOf(bestDistance)
        : -1;
      if (selected !== next) {
        selected = next;
        setActiveIndex(next);
      }
      if (last) {
        const lineStart = first.top + first.height / 2 - timelineTop;
        const travel = Math.max(
          last.top + last.height / 2 - timelineTop - lineStart,
          1,
        );
        const progress = Math.min(
          Math.max((focusLine - timelineTop - lineStart) / travel, 0),
          1,
        );
        timeline.style.setProperty("--journey-line-start", `${lineStart}px`);
        timeline.style.setProperty("--journey-line-length", `${travel}px`);
        timeline.style.setProperty("--journey-progress", progress);
        timeline.style.setProperty(
          "--journey-position",
          `${lineStart + progress * travel}px`,
        );
      }
    };
    const requestUpdate = () => {
      if (!frame) frame = requestAnimationFrame(updateProgress);
    };

    updateProgress();
    const resizeObserver = new ResizeObserver(requestUpdate);
    items.forEach((item) => resizeObserver.observe(item));
    window.addEventListener("resize", requestUpdate);

    let isListening = false;
    let visibilityObserver;
    if ("IntersectionObserver" in window && journeyRef.current) {
      visibilityObserver = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            if (!isListening) {
              isListening = true;
              window.addEventListener("scroll", requestUpdate, {passive: true});
            }
            requestUpdate();
          } else if (isListening) {
            isListening = false;
            window.removeEventListener("scroll", requestUpdate);
            requestUpdate();
          }
        },
        {rootMargin: "200px"},
      );
      visibilityObserver.observe(journeyRef.current);
    } else {
      isListening = true;
      window.addEventListener("scroll", requestUpdate, {passive: true});
    }

    return () => {
      if (frame) cancelAnimationFrame(frame);
      visibilityObserver?.disconnect();
      resizeObserver.disconnect();
      if (isListening) window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
    };
  }, []);

  return (
    <section
      id="experience"
      className="section-shell console-section journey-section">
      <ScrollReveal>
        <header className="journey-heading">
          <div className="journey-heading__title">
            <BriefcaseBusiness aria-hidden="true" />
            <SectionHeading
              title="Experiencia y"
              accent="formación."
              description="Una trayectoria construida con sistemas reales, aprendizaje continuo y responsabilidad de principio a fin."
            />
          </div>
          <ExperienceMetrics buildDate={buildDate} />
        </header>
      </ScrollReveal>

      <div className="journey-grid" ref={journeyRef}>
        <ScrollReveal variant="vertical">
          <article className="console-card journey-column journey-column--experience">
            <header>
              <BriefcaseBusiness aria-hidden="true" />
              <h3>Experiencia</h3>
            </header>
            <div
              ref={timelineRef}
              className="journey-timeline"
              data-focused={
                activeIndex >= 0 && activeIndex < experiences.length
              }>
              <span className="journey-line" aria-hidden="true">
                <i />
              </span>
              <span className="journey-spark" aria-hidden="true" />
              {experiences.map((experience, index) => (
                <ExperienceItem
                  key={`${experience.company}-${experience.startMonth}`}
                  experience={experience}
                  index={index}
                  active={index === activeIndex}
                />
              ))}
            </div>
          </article>
        </ScrollReveal>

        <ScrollReveal variant="vertical" delay={100}>
          <article
            className={`console-card journey-column journey-column--learning${activeIndex === experiences.length ? " journey-column--active" : ""}`}
            data-journey-stop="education">
            <header>
              <GraduationCap aria-hidden="true" />
              <h3>Educación</h3>
            </header>
            <div className="education-block">
              <span className="education-block__period">
                {education.period}
              </span>
              <h4>{education.title}</h4>
              <p>{education.school}</p>
              <span>{education.status}</span>
            </div>
          </article>
        </ScrollReveal>

        <ScrollReveal variant="vertical" delay={200}>
          <article
            className={`console-card journey-column journey-column--learning${activeIndex === experiences.length + 1 ? " journey-column--active" : ""}`}
            data-journey-stop="training">
            <header>
              <Award aria-hidden="true" />
              <h3>Formación continua</h3>
            </header>
            <a
              className="professional-credential"
              href={professionalCertification.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Ver certificado: ${professionalCertification.title}`}>
              <span className="professional-credential__copy">
                <span className="professional-credential__label">
                  Certificación profesional
                </span>
                <strong>
                  {professionalCertification.title} (
                  {professionalCertification.exam})
                </strong>
                <span className="professional-credential__meta">
                  {professionalCertification.issuer} ·{" "}
                  {professionalCertification.date}
                </span>
              </span>
              <ExternalLink aria-hidden="true" />
            </a>
            <h4 className="credentials-heading">Cursos e idiomas</h4>
            <div className="credentials-compact">
              {credentials.map((credential) => (
                <a
                  key={credential.title}
                  href={credential.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Ver certificado: ${credential.title}`}>
                  <span className="credential-copy">
                    <strong>{credential.title}</strong>
                    <span>
                      {credential.issuer} · {credential.year}
                    </span>
                  </span>
                  <ExternalLink aria-hidden="true" />
                </a>
              ))}
            </div>
          </article>
        </ScrollReveal>
      </div>
    </section>
  );
}
