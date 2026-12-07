import { startTransition, useCallback, useEffect, useLayoutEffect, useState, ViewTransition } from 'react'
import { MapPin } from 'lucide-react'
import { profile } from '../data/profile-data'
import { AboutSection } from '../components/about-section'
import { AnimatedBackground } from '../components/animated-background'
import { ContactSection } from '../components/contact-section'
import { CustomCursor } from '../components/custom-cursor'
import { ExperienceSection } from '../components/experience-section'
import { GithubActivity } from '../components/github-activity'
import { HomeSection } from '../components/home-section'
import { Navigation } from '../components/navigation'
import { ProjectsSection } from '../components/projects-section'
import { SkillsSection } from '../components/skills-section'
import { PortfolioLoader } from '../components/loading/portfolio-loader'

function shouldShowIntro() {
  if (typeof window === 'undefined') return false
  if (navigator.webdriver) return false
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false

  try {
    return window.sessionStorage.getItem('portfolioIntroSeen') !== 'true'
  } catch {
    return true
  }
}

export function Portfolio({ buildDate }) {
  const [showLoader, setShowLoader] = useState(false)

  useLayoutEffect(() => {
    if (shouldShowIntro()) {
      setShowLoader(true)
    }
  }, [])

  useEffect(() => {
    const syncVisibility = () => {
      document.documentElement.toggleAttribute('data-page-hidden', document.hidden)
    }
    syncVisibility()
    document.addEventListener('visibilitychange', syncVisibility)
    return () => {
      document.removeEventListener('visibilitychange', syncVisibility)
      document.documentElement.removeAttribute('data-page-hidden')
    }
  }, [])

  const completeIntro = useCallback(() => {
    try {
      window.sessionStorage.setItem('portfolioIntroSeen', 'true')
    } catch {
      // The loader can still complete when storage is unavailable.
    }
    startTransition(() => setShowLoader(false))
  }, [])

  return (
    <div className="portfolio-shell min-h-screen overflow-clip">
      {showLoader ? (
        <ViewTransition exit="fade-out" default="none">
          <PortfolioLoader onComplete={completeIntro} />
        </ViewTransition>
      ) : null}
      <div className="portfolio-content" inert={showLoader ? true : undefined}>
        <a className="skip-link" href="#main-content">Saltar al contenido</a>
        <CustomCursor />
        <header className="site-header">
          <Navigation />
        </header>
        <main id="main-content">
          <HomeSection ready={!showLoader} />
          <AboutSection />
          <GithubActivity />
          <ProjectsSection />
          <ExperienceSection buildDate={buildDate} />
          <SkillsSection />
          <ContactSection />
        </main>
        <footer className="site-footer section-shell">
          <span className="footer-brand">&lt; K.<strong>S</strong> /&gt;</span>
          <span><MapPin aria-hidden="true" /> Pachuca de Soto, México</span>
          <span>© 2026 {profile.name}</span>
        </footer>
      </div>
      <AnimatedBackground />
    </div>
  )
}
