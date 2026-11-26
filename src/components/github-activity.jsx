import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { ArrowUpRight, GitBranch, GitCommitHorizontal, Github, Users } from "lucide-react"
import contributionSnapshot from "../data/github-contributions.snapshot.json"
import { profile } from "../data/profile-data"
import { buildCalendarWeeks, normalizeContributions } from "../lib/github-contributions"
import { ScrollReveal } from "./scroll-reveal"
import { SectionHeading } from "./section-heading"
import { Tooltip } from "./ui/tooltip"

const githubProfile = profile.github
const contributionsApi = "https://github-contributions-api.jogruber.de/v4/IsaackMD?y=last"
const snapshot = { ...normalizeContributions(contributionSnapshot), live: false }

const monthFormatter = new Intl.DateTimeFormat("es-MX", { month: "short", timeZone: "UTC" })
const dayFormatter = new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
const numberFormatter = new Intl.NumberFormat("es-MX")
const formatDate = (date) => dayFormatter.format(new Date(`${date}T00:00:00Z`))

function formatContributionDay(day) {
  const quantity = day.count === 0 ? "Sin contribuciones" : `${numberFormatter.format(day.count)} ${day.count === 1 ? "contribución" : "contribuciones"}`
  return `${quantity} — ${formatDate(day.date)}`
}

export function GithubActivity() {
  const [stats, setStats] = useState(null)
  const [activity, setActivity] = useState(snapshot)
  const [focusedDate, setFocusedDate] = useState(null)
  const panelFrame = useRef(null)
  const calendarWeeks = useMemo(() => buildCalendarWeeks(activity.contributions), [activity])
  const tabDate = activity.contributions.some(({ date }) => date === focusedDate) ? focusedDate : activity.contributions[0].date

  useLayoutEffect(() => {
    const wrapper = panelFrame.current
    const panel = wrapper.firstElementChild
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
    let frame = 0
    let previousProgress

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
    window.addEventListener("scroll", scheduleUpdate, { passive: true })
    window.addEventListener("resize", scheduleUpdate)
    reducedMotion.addEventListener("change", scheduleUpdate)
    return () => {
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      window.removeEventListener("scroll", scheduleUpdate)
      window.removeEventListener("resize", scheduleUpdate)
      reducedMotion.removeEventListener("change", scheduleUpdate)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 8000)

    fetch("https://api.github.com/users/IsaackMD", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("GitHub profile unavailable")
        return response.json()
      })
      .then(({ public_repos: repositories, followers }) => setStats({ repositories, followers }))
      .catch((error) => {
        if (error.name !== "AbortError") setStats(null)
      })

    fetch(contributionsApi, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("GitHub contributions unavailable")
        return response.json()
      })
      .then((data) => {
        const fresh = normalizeContributions(data?.contributions)
        if (!controller.signal.aborted && fresh?.contributions.length >= 360 && fresh.end >= snapshot.end) {
          setActivity({ ...fresh, live: true })
        }
      })
      .catch(() => { /* Keep the dated, interactive snapshot when the provider is unavailable. */ })

    return () => {
      window.clearTimeout(timeout)
      controller.abort()
    }
  }, [])

  const moveCalendarFocus = (event) => {
    const offset = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key]
    if (!offset || !event.target.matches(".github-calendar__day")) return

    event.preventDefault()
    const column = Number(event.target.style.gridColumn) + offset[0]
    const row = Number(event.target.style.gridRow) + offset[1]
    const next = event.currentTarget.querySelector(`[data-slot="${column}-${row}"]`)
    next?.focus()
  }

  return (
    <section id="github-activity" className="section-shell console-section github-section">
      <div className="section-marker">Actividad pública</div>
      <div className="github-heading">
        <ScrollReveal variant="horizontal-left">
          <SectionHeading
            title={<>Construyendo de forma <span>constante.</span></>}
            description="Una vista viva de mi trabajo público, experimentos y evolución técnica en GitHub."
          />
        </ScrollReveal>
        <ScrollReveal variant="horizontal-right" delay={90}>
          <a className="outline-action github-profile-link" href={githubProfile} target="_blank" rel="noreferrer">
            Ver perfil <ArrowUpRight />
          </a>
        </ScrollReveal>
      </div>

      <div ref={panelFrame}>
        <article className="github-panel">
          <header className="github-panel__header">
            <div className="github-identity">
              <span className="github-identity__icon"><Github /></span>
              <div><strong>IsaackMD</strong><small>Actividad pública en GitHub</small></div>
            </div>
            {stats ? (
              <div className="github-stats" aria-label={`${stats.repositories} repositorios públicos y ${stats.followers} seguidores`}>
                <span><GitBranch /> {stats.repositories} repos</span>
                <span><Users /> {stats.followers} seguidores</span>
              </div>
            ) : null}
          </header>

          <div className="github-chart">
            <div className="github-calendar">
              <div className="github-calendar__summary">
                <span><GitCommitHorizontal aria-hidden="true" /> Actividad del periodo</span>
                <strong>{numberFormatter.format(activity.total)} <small>contribuciones</small></strong>
              </div>
              <div className="github-calendar__viewport">
                <div className="github-calendar__months" style={{ "--calendar-weeks": calendarWeeks.length }} aria-hidden="true">
                  {calendarWeeks.map((week, index) => {
                    const day = week.find(Boolean)
                    const previousDay = calendarWeeks[index - 1]?.find(Boolean)
                    const showMonth = day && (!previousDay || new Date(`${day.date}T00:00:00Z`).getUTCMonth() !== new Date(`${previousDay.date}T00:00:00Z`).getUTCMonth())
                    return <span key={day?.date ?? index}>{showMonth ? monthFormatter.format(new Date(`${day.date}T00:00:00Z`)).replace(".", "") : ""}</span>
                  })}
                </div>
                <div
                  className="github-calendar__grid"
                  role="group"
                  aria-label="Contribuciones diarias. Usa las flechas para recorrer las fechas."
                  onKeyDown={moveCalendarFocus}
                  style={{ "--calendar-weeks": calendarWeeks.length }}
                >
                  {calendarWeeks.flatMap((week, weekIndex) => week.map((day, dayIndex) => day ? (
                    <Tooltip
                      key={day.date}
                      content={formatContributionDay(day)}
                    >
                      <button
                        type="button"
                        className="github-calendar__day"
                        aria-label={formatContributionDay(day)}
                        tabIndex={day.date === tabDate ? 0 : -1}
                        onFocus={() => setFocusedDate(day.date)}
                        data-level={day.level}
                        data-slot={`${weekIndex + 1}-${dayIndex + 1}`}
                        style={{ gridColumn: weekIndex + 1, gridRow: dayIndex + 1 }}
                      />
                    </Tooltip>
                  ) : <span key={`empty-${weekIndex}-${dayIndex}`} style={{ gridColumn: weekIndex + 1, gridRow: dayIndex + 1 }} />))}
                </div>
              </div>
            </div>
          </div>
          <footer>
            <span>{activity.live ? <><i /> Actualizado · {formatDate(activity.end)}</> : <>Registro hasta el {formatDate(activity.end)}</>}</span>
            <span>Menos <b /><b /><b /><b /><b /> Más</span>
          </footer>
        </article>
      </div>
    </section>
  )
}
