import { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState } from "react"
import { ArrowUpRight, GitBranch, Github, Users } from "lucide-react"
import { profile } from "../data/profile-data"
import { normalizeContributions } from "../lib/github-contributions"
import { ScrollReveal } from "./scroll-reveal"
import { SectionHeading } from "./section-heading"

const GithubCalendarGrid = lazy(() => import("./github-calendar-grid"))

const githubProfile = profile.github
const contributionsApi = "https://github-contributions-api.jogruber.de/v4/IsaackMD?y=last"

export function GithubActivity() {
  const [isClient, setIsClient] = useState(false)
  const [shouldFetch, setShouldFetch] = useState(false)
  const [stats, setStats] = useState(null)
  const [liveActivity, setLiveActivity] = useState(null)
  const sectionRef = useRef(null)
  const panelFrame = useRef(null)

  useEffect(() => {
    setIsClient(true)
  }, [])

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return undefined
    if (!("IntersectionObserver" in window)) {
      setShouldFetch(true)
      return undefined
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldFetch(true)
          observer.disconnect()
        }
      },
      { rootMargin: "350px" },
    )

    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  useLayoutEffect(() => {
    const wrapper = panelFrame.current
    if (!wrapper) return undefined
    const panel = wrapper.firstElementChild
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
    let frame = 0
    let previousProgress
    let isListening = false

    const updateProgress = () => {
      frame = 0
      const { top, bottom, height } = wrapper.getBoundingClientRect()
      const visibleHeight = Math.min(window.innerHeight, bottom) - Math.max(top, 0)
      const fadeDistance = Math.max(1, Math.min(height * 0.4, window.innerHeight * 0.25))
      const progress = reducedMotion.matches ? 1 : Math.min(1, Math.max(0, visibleHeight / fadeDistance))
      if (progress === previousProgress) return

      previousProgress = progress
      panel.style.opacity = progress
      panel.dataset.fadedOut = String(progress === 0)
      panel.style.transform = progress === 1 ? "" : `translateY(${16 * (1 - progress)}px) scale(${0.975 + 0.025 * progress})`
    }
    const scheduleUpdate = () => {
      if (!frame) frame = requestAnimationFrame(updateProgress)
    }

    updateProgress()
    const resizeObserver = new ResizeObserver(scheduleUpdate)
    resizeObserver.observe(wrapper)
    window.addEventListener("resize", scheduleUpdate)
    reducedMotion.addEventListener("change", scheduleUpdate)

    let visibilityObserver
    if ("IntersectionObserver" in window) {
      visibilityObserver = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            if (!isListening) {
              isListening = true
              window.addEventListener("scroll", scheduleUpdate, { passive: true })
            }
            scheduleUpdate()
          } else if (isListening) {
            isListening = false
            window.removeEventListener("scroll", scheduleUpdate)
            updateProgress()
          }
        },
        { rootMargin: "200px" },
      )
      visibilityObserver.observe(wrapper)
    } else {
      isListening = true
      window.addEventListener("scroll", scheduleUpdate, { passive: true })
    }

    return () => {
      cancelAnimationFrame(frame)
      visibilityObserver?.disconnect()
      resizeObserver.disconnect()
      if (isListening) window.removeEventListener("scroll", scheduleUpdate)
      window.removeEventListener("resize", scheduleUpdate)
      reducedMotion.removeEventListener("change", scheduleUpdate)
    }
  }, [])

  useEffect(() => {
    if (!shouldFetch) return undefined

    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 8000)
    const fetchOptions = {
      signal: controller.signal,
      credentials: "omit",
      referrerPolicy: "no-referrer",
    }

    fetch("https://api.github.com/users/IsaackMD", fetchOptions)
      .then((response) => {
        if (!response.ok) throw new Error("GitHub profile unavailable")
        return response.json()
      })
      .then((data) => {
        const repositories = data?.public_repos
        const followers = data?.followers
        if (Number.isFinite(repositories) && Number.isFinite(followers)) {
          setStats({ repositories, followers })
        }
      })
      .catch((error) => {
        if (error.name !== "AbortError") setStats(null)
      })

    fetch(contributionsApi, fetchOptions)
      .then((response) => {
        if (!response.ok) throw new Error("GitHub contributions unavailable")
        return response.json()
      })
      .then((data) => {
        const fresh = normalizeContributions(data?.contributions)
        if (!controller.signal.aborted && fresh?.contributions.length >= 360) {
          setLiveActivity({ ...fresh, live: true })
        }
      })
      .catch(() => { /* Keep the dated, interactive snapshot when the provider is unavailable. */ })

    return () => {
      window.clearTimeout(timeout)
      controller.abort()
    }
  }, [shouldFetch])

  return (
    <section id="github-activity" ref={sectionRef} className="section-shell console-section github-section">
      <div className="section-marker">Actividad pública</div>
      <div className="github-heading">
        <ScrollReveal variant="horizontal-left">
          <SectionHeading
            title={<>Construyendo de forma <span>constante.</span></>}
            description="Una vista viva de mi trabajo público, experimentos y evolución técnica en GitHub."
          />
        </ScrollReveal>
        <ScrollReveal variant="horizontal-right" delay={90}>
          <a className="outline-action github-profile-link" href={githubProfile} target="_blank" rel="noopener noreferrer">
            Ver perfil <ArrowUpRight aria-hidden="true" />
          </a>
        </ScrollReveal>
      </div>

      <div ref={panelFrame}>
        <article className="github-panel">
          <header className="github-panel__header">
            <div className="github-identity">
              <span className="github-identity__icon" aria-hidden="true"><Github aria-hidden="true" /></span>
              <div><strong>IsaackMD</strong><small>Actividad pública en GitHub</small></div>
            </div>
            {stats ? (
              <div className="github-stats" aria-label={`${stats.repositories} repositorios públicos y ${stats.followers} seguidores`}>
                <span><GitBranch aria-hidden="true" /> {stats.repositories} repos</span>
                <span><Users aria-hidden="true" /> {stats.followers} seguidores</span>
              </div>
            ) : null}
          </header>

          {isClient ? (
            <Suspense
              fallback={
                <div className="github-chart">
                  <div className="github-calendar__skeleton" aria-busy="true">Cargando historial de actividad pública…</div>
                </div>
              }
            >
              <GithubCalendarGrid liveActivity={liveActivity} />
            </Suspense>
          ) : (
            <div className="github-chart">
              <div className="github-calendar__skeleton">Cargando historial de actividad pública…</div>
            </div>
          )}
        </article>
      </div>
    </section>
  )
}
