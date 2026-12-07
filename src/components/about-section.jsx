import { capabilities, professionalSummary } from "../data/profile-data"
import { ScrollReveal } from "./scroll-reveal"
import { SectionHeading } from "./section-heading"

function DeveloperProfile() {
  return (
    <div className="code-window" aria-label="Resumen técnico en formato JSON">
      <div className="code-window__bar"><span /><span /><span /><strong>developer.json</strong></div>
      <pre><code>
        <span className="syntax-punctuation">{"{"}</span>{"\n  "}
        <span className="syntax-key">&quot;title&quot;</span><span className="syntax-punctuation">: </span><span className="syntax-string">&quot;Full Stack Developer&quot;</span><span className="syntax-punctuation">,</span>{"\n  "}
        <span className="syntax-key">&quot;focus&quot;</span><span className="syntax-punctuation">: </span><span className="syntax-bracket">[</span><span className="syntax-string">&quot;.NET&quot;</span><span className="syntax-punctuation">, </span><span className="syntax-string">&quot;React&quot;</span><span className="syntax-punctuation">, </span><span className="syntax-string">&quot;Node.js&quot;</span><span className="syntax-bracket">]</span><span className="syntax-punctuation">,</span>{"\n  "}
        <span className="syntax-key">&quot;strengths&quot;</span><span className="syntax-punctuation">: </span><span className="syntax-bracket">[</span>{"\n    "}
        <span className="syntax-string">&quot;Production systems&quot;</span><span className="syntax-punctuation">,</span>{"\n    "}
        <span className="syntax-string">&quot;Relational data&quot;</span><span className="syntax-punctuation">,</span>{"\n    "}
        <span className="syntax-string">&quot;API integration&quot;</span>{"\n  "}<span className="syntax-bracket">]</span><span className="syntax-punctuation">,</span>{"\n  "}
        <span className="syntax-key">&quot;mindset&quot;</span><span className="syntax-punctuation">: </span><span className="syntax-string">&quot;Understand. Build. Validate.&quot;</span><span className="syntax-punctuation">,</span>{"\n  "}
        <span className="syntax-key">&quot;location&quot;</span><span className="syntax-punctuation">: </span><span className="syntax-string">&quot;Pachuca, MX&quot;</span>{"\n"}
        <span className="syntax-punctuation">{"}"}</span>
      </code></pre>
    </div>
  )
}
export function AboutSection() {
  return (
    <section id="about" className="section-shell console-section about-section">
      <div className="section-marker">Perfil profesional</div>
      <div className="about-layout">
        <ScrollReveal variant="horizontal-left">
          <div className="about-copy">
            <SectionHeading
              title="Más que solo"
              accent="código."
              description={professionalSummary}
            />
            <p>Trabajo con usuarios y especialistas para entender sus procesos y validar las soluciones. Participo desde el análisis y el modelado relacional hasta las pruebas, el despliegue y el mantenimiento en Linux. Mis fundamentos de nube están respaldados por la certificación AWS Certified Cloud Practitioner.</p>
            <a className="outline-action" href="#experience">Conocer mi experiencia <span aria-hidden="true">→</span></a>
          </div>
        </ScrollReveal>

        <div className="about-capabilities">
          {capabilities.map((capability, index) => (
            <ScrollReveal key={capability.title} variant="vertical" delay={index * 90}>
              <article className="console-card capability-row">
                <span>{String(index + 1).padStart(2, "0")}</span>
                <div><h3>{capability.title}</h3><p>{capability.description}</p></div>
              </article>
            </ScrollReveal>
          ))}
        </div>

        <ScrollReveal variant="horizontal-right" delay={170}>
          <DeveloperProfile />
        </ScrollReveal>
      </div>
    </section>
  )
}
