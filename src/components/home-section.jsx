import { Download, Github, Linkedin, Mail, MapPin } from "lucide-react"
import { profile } from "../data/profile-data"
import { assetUrl } from "../lib/asset-url"
import { TypewriterText } from "./typewriter-text"
import { Button } from "./ui/button"

const specialties = ["Desarrollo de APIs", "Modelado relacional", "Automatización en Linux", "Desarrollo de APIs"]

export function HomeSection({ ready }) {
  return (
    <section id="hero" className="hero-section section-shell">
      <div className="hero-stage">
        <img
          className="hero-stage__image"
          src={assetUrl("/imgs/dev-workspace-night-1920.jpg")}
          srcSet={`${assetUrl("/imgs/dev-workspace-night-960.jpg")} 960w, ${assetUrl("/imgs/dev-workspace-night-1920.jpg")} 1891w`}
          sizes="100vw"
          alt=""
          width="1891"
          height="831"
          fetchPriority="high"
          decoding="async"
        />
        <div className="hero-stage__shade" />
        <div className="hero-stage__signature" aria-hidden="true">
          <span>Build.</span><span>Ship.</span><span>Improve.</span>
        </div>

        <div className="hero-profile">
          <div className="portrait-ring">
            <img src={assetUrl("/imgs/yo-480.jpg")} alt="Kevin Sánchez" width="480" height="480" fetchPriority="high" decoding="async" />
            <span className="portrait-ring__status" aria-hidden="true" />
          </div>
          <div className="hero-profile__copy">
            <div className="status-pill"><span aria-hidden="true" /> Disponible para oportunidades</div>
            <p className="hero-kicker">Kevin Isaac Sánchez Benítez</p>
            <h1>Full Stack <strong><TypewriterText text="Developer." ready={ready} typeMs={40} delayMs={80} /></strong></h1>
            <TypewriterText phrases={specialties} ready={ready} typeMs={53} eraseMs={31} holdMs={1850} delayMs={620} cursor />
            <p>React, .NET y Node.js para convertir requerimientos reales en software que llega a producción.</p>
            <div className="hero-meta">
              <span><MapPin aria-hidden="true" /> Pachuca de Soto, México</span>
              <a href={`mailto:${profile.email}`}><Mail aria-hidden="true" /> {profile.email}</a>
            </div>
          </div>
        </div>

        <div className="hero-stage__socials" aria-label="Perfiles profesionales">
          <a href={profile.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub"><Github aria-hidden="true" /></a>
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><Linkedin aria-hidden="true" /></a>
          <a href={`mailto:${profile.email}`} aria-label="Correo electrónico"><Mail aria-hidden="true" /></a>
          <Button asChild variant="outline" size="sm"><a href={profile.cv} download><Download aria-hidden="true" /> CV</a></Button>
        </div>
      </div>
    </section>
  )
}
