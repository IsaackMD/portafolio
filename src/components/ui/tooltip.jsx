import { cloneElement, useId, useLayoutEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"

export function Tooltip({ children, content }) {
  const tooltipId = useId()
  const [anchor, setAnchor] = useState(null)
  const tooltipRef = useRef(null)
  const hovered = useRef(false)
  const focused = useRef(false)
  const touched = useRef(false)

  useLayoutEffect(() => {
    if (!anchor) return undefined

    const tooltip = tooltipRef.current
    const gutter = 8
    const gap = 8
    let frame = 0
    let intersects = true

    const updatePosition = () => {
      frame = 0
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
        touched.current = false
        setAnchor(null)
      }
    }
    const dismissOutside = (event) => {
      if (touched.current && !anchor.contains(event.target)) {
        touched.current = false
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
  }, [anchor, content])

  const trigger = cloneElement(children, {
    "aria-describedby": anchor && children.props["aria-label"] !== content
      ? [children.props["aria-describedby"], tooltipId].filter(Boolean).join(" ")
      : children.props["aria-describedby"],
    onPointerEnter: (event) => {
      children.props.onPointerEnter?.(event)
      if (event.pointerType === "touch") return
      hovered.current = true
      setAnchor(event.currentTarget)
    },
    onPointerLeave: (event) => {
      children.props.onPointerLeave?.(event)
      if (event.pointerType === "touch") return
      hovered.current = false
      if (!focused.current) setAnchor(null)
    },
    onPointerUp: (event) => {
      children.props.onPointerUp?.(event)
      if (event.pointerType === "touch") {
        touched.current = true
        setAnchor(event.currentTarget)
      }
    },
    onFocus: (event) => {
      focused.current = event.currentTarget.matches(":focus-visible")
      children.props.onFocus?.(event)
      setAnchor(event.currentTarget)
    },
    onBlur: (event) => {
      focused.current = false
      touched.current = false
      children.props.onBlur?.(event)
      if (!hovered.current) setAnchor(null)
    },
  })

  return (
    <>
      {trigger}
      {anchor ? createPortal(
        <span
          ref={tooltipRef}
          id={tooltipId}
          role="tooltip"
          className="app-tooltip"
        >
          {content}
        </span>,
        document.body,
      ) : null}
    </>
  )
}
