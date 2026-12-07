import { useId, useLayoutEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { GitCommitHorizontal } from "lucide-react"
import contributionSnapshot from "../data/github-contributions.snapshot.json"
import { buildCalendarWeeks, normalizeContributions } from "../lib/github-contributions"

const snapshot = { ...normalizeContributions(contributionSnapshot), live: false }

const monthFormatter = new Intl.DateTimeFormat("es-MX", { month: "short", timeZone: "UTC" })
const dayFormatter = new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
const numberFormatter = new Intl.NumberFormat("es-MX")
const formatDate = (date) => dayFormatter.format(new Date(`${date}T00:00:00Z`))

function formatContributionDay(day) {
  const quantity = day.count === 0 ? "Sin contribuciones" : `${numberFormatter.format(day.count)} ${day.count === 1 ? "contribución" : "contribuciones"}`
  return `${quantity} — ${formatDate(day.date)}`
}

export function GithubCalendarGrid({ liveActivity }) {
  const activity = liveActivity && liveActivity.end >= snapshot.end ? liveActivity : snapshot
  const [focusedDate, setFocusedDate] = useState(null)
  const [anchor, setAnchor] = useState(null)
  const tooltipId = useId()
  const tooltipRef = useRef(null)
  const hoveredButtonRef = useRef(null)
  const focusedButtonRef = useRef(null)
  const touchedRef = useRef(false)

  const calendarWeeks = useMemo(() => buildCalendarWeeks(activity.contributions), [activity])
  const dayLabels = useMemo(() => {
    const labels = new Map()
    for (const day of activity.contributions) {
      labels.set(day.date, formatContributionDay(day))
    }
    return labels
  }, [activity])

  const tabDate = dayLabels.has(focusedDate) ? focusedDate : activity.contributions[0].date
  const activeDate = anchor?.dataset?.date
  const tooltipContent = activeDate ? dayLabels.get(activeDate) ?? null : null

  useLayoutEffect(() => {
    if (!anchor || !tooltipContent || !tooltipRef.current) return undefined

    const tooltip = tooltipRef.current
    const gutter = 8
    const gap = 8
    let frame = 0
    let intersects = true

    const updatePosition = () => {
      frame = 0
      if (!anchor.isConnected) {
        setAnchor(null)
        return
      }
      const rect = anchor.getBoundingClientRect()
      const { width, height } = tooltip.getBoundingClientRect()
      const scale = tooltip.currentCSSZoom ?? (width / tooltip.offsetWidth || 1)
      const viewport = window.visualViewport
      const x = viewport?.offsetLeft ?? 0
      const y = viewport?.offsetTop ?? 0
      const right = x + (viewport?.width ?? document.documentElement.clientWidth)
      const bottom = y + (viewport?.height ?? document.documentElement.clientHeight)
      const visible = rect.bottom > y && rect.top < bottom && rect.right > x && rect.left < right
      const above = rect.top - gap - height
      const below = rect.bottom + gap
      const preferredTop = above >= y + gutter || below + height > bottom - gutter ? above : below
      const left = Math.max(x + gutter, Math.min(rect.left + (rect.width - width) / 2, right - width - gutter))
      const top = Math.max(y + gutter, Math.min(preferredTop, bottom - height - gutter))

      tooltip.style.left = `${left / scale}px`
      tooltip.style.top = `${top / scale}px`
      tooltip.style.visibility = visible && intersects ? "visible" : "hidden"
    }

    const schedulePosition = () => {
      if (!frame) frame = requestAnimationFrame(updatePosition)
    }

    const dismissOnEscape = (event) => {
      if (event.key === "Escape") {
        touchedRef.current = false
        setAnchor(null)
      }
    }

    const dismissOutside = (event) => {
      if (touchedRef.current && event.target instanceof Node && !anchor.contains(event.target)) {
        touchedRef.current = false
        setAnchor(null)
      }
    }

    updatePosition()
    const observer = new IntersectionObserver(([entry]) => {
      intersects = entry.isIntersecting
      schedulePosition()
    })
    observer.observe(anchor)
    window.addEventListener("scroll", schedulePosition, { capture: true, passive: true })
    window.addEventListener("resize", schedulePosition)
    window.addEventListener("keydown", dismissOnEscape)
    document.addEventListener("pointerdown", dismissOutside, true)
    window.visualViewport?.addEventListener("resize", schedulePosition)
    window.visualViewport?.addEventListener("scroll", schedulePosition)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener("scroll", schedulePosition, true)
      window.removeEventListener("resize", schedulePosition)
      window.removeEventListener("keydown", dismissOnEscape)
      document.removeEventListener("pointerdown", dismissOutside, true)
      window.visualViewport?.removeEventListener("resize", schedulePosition)
      window.visualViewport?.removeEventListener("scroll", schedulePosition)
    }
  }, [anchor, tooltipContent])

  const moveCalendarFocus = (event) => {
    const offset = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key]
    if (!offset || !event.target.matches(".github-calendar__day")) return

    event.preventDefault()
    const column = Number(event.target.style.gridColumn) + offset[0]
    const row = Number(event.target.style.gridRow) + offset[1]
    const next = event.currentTarget.querySelector(`[data-slot="${column}-${row}"]`)
    next?.focus()
  }

  const handlePointerOver = (event) => {
    if (event.pointerType === "touch") return
    const dayButton = event.target instanceof Element ? event.target.closest(".github-calendar__day") : null
    if (!dayButton) return
    hoveredButtonRef.current = dayButton
    setAnchor(dayButton)
  }

  const handlePointerOut = (event) => {
    if (event.pointerType === "touch") return
    const dayButton = event.target instanceof Element ? event.target.closest(".github-calendar__day") : null
    if (!dayButton) return
    const nextButton = event.relatedTarget instanceof Element ? event.relatedTarget.closest(".github-calendar__day") : null
    if (!nextButton) {
      hoveredButtonRef.current = null
      setAnchor(focusedButtonRef.current)
    }
  }

  const handlePointerUp = (event) => {
    if (event.pointerType !== "touch") return
    const dayButton = event.target instanceof Element ? event.target.closest(".github-calendar__day") : null
    if (!dayButton) return
    touchedRef.current = true
    setAnchor(dayButton)
  }

  const handleFocus = (event) => {
    const dayButton = event.target instanceof Element ? event.target.closest(".github-calendar__day") : null
    if (!dayButton) return
    const { date } = dayButton.dataset
    if (date) setFocusedDate(date)
    focusedButtonRef.current = dayButton.matches(":focus-visible") ? dayButton : null
    setAnchor(dayButton)
  }

  const handleBlur = (event) => {
    const dayButton = event.target instanceof Element ? event.target.closest(".github-calendar__day") : null
    if (!dayButton) return
    focusedButtonRef.current = null
    touchedRef.current = false
    const nextButton = event.relatedTarget instanceof Element ? event.relatedTarget.closest(".github-calendar__day") : null
    if (!nextButton) {
      setAnchor(hoveredButtonRef.current)
    }
  }

  return (
    <>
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
              onPointerOver={handlePointerOver}
              onPointerOut={handlePointerOut}
              onPointerUp={handlePointerUp}
              onFocus={handleFocus}
              onBlur={handleBlur}
              style={{ "--calendar-weeks": calendarWeeks.length }}
            >
              {calendarWeeks.flatMap((week, weekIndex) => week.map((day, dayIndex) => day ? (
                <button
                  key={day.date}
                  type="button"
                  className="github-calendar__day"
                  aria-label={dayLabels.get(day.date)}
                  tabIndex={day.date === tabDate ? 0 : -1}
                  data-date={day.date}
                  data-level={day.level}
                  data-slot={`${weekIndex + 1}-${dayIndex + 1}`}
                  style={{ gridColumn: weekIndex + 1, gridRow: dayIndex + 1 }}
                />
              ) : <span key={`empty-${weekIndex}-${dayIndex}`} style={{ gridColumn: weekIndex + 1, gridRow: dayIndex + 1 }} />))}
            </div>
          </div>
        </div>
      </div>
      <footer>
        <span>{activity.live ? <><i aria-hidden="true" /> Actualizado · {formatDate(activity.end)}</> : <>Registro hasta el {formatDate(activity.end)}</>}</span>
        <span aria-hidden="true">Menos <b /><b /><b /><b /><b /> Más</span>
      </footer>
      {anchor && tooltipContent
        ? createPortal(
            <span ref={tooltipRef} id={tooltipId} role="tooltip" className="app-tooltip">
              {tooltipContent}
            </span>,
            document.body,
          )
        : null}
    </>
  )
}

export default GithubCalendarGrid
