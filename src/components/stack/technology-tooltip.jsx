// @ts-check
import {
  cloneElement,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import { createPortal } from "react-dom"

/**
 * @typedef {{
 *   name: string,
 *   category: string,
 *   purpose: string,
 *   evidence?: string
 * }} TooltipItemData
 *
 * @typedef {"top" | "bottom"} TooltipPlacement
 */

const StackTooltipContext = createContext(
  /** @type {{
   *   activeKey: string | null,
   *   isOpen: boolean,
   *   tooltipId: string,
   *   requestShow: (key: string, anchorEl: HTMLElement, item: TooltipItemData, placement: TooltipPlacement, immediate?: boolean) => void,
   *   requestHide: (key: string) => void,
   *   hideImmediate: () => void
   * } | null} */ (null),
)

/**
 * Persistent, GPU-positioned single portal tooltip for the Stack diagram.
 * Eliminates mount/unmount jumps, hover edge flicker, and duplicate tooltips.
 * @param {{ children: import("react").ReactNode }} props
 */
export function StackTooltipProvider({ children }) {
  const tooltipId = useId()
  const tooltipRef = useRef(/** @type {HTMLSpanElement | null} */ (null))
  const openTimerRef = useRef(0)
  const closeTimerRef = useRef(0)
  const hasPositionRef = useRef(false)

  const [entry, setEntry] = useState(
    /** @type {{
     *   key: string,
     *   anchor: HTMLElement,
     *   item: TooltipItemData,
     *   placement: TooltipPlacement
     * } | null} */ (null),
  )
  const [isOpen, setIsOpen] = useState(false)

  const clearTimers = useCallback(() => {
    if (openTimerRef.current) {
      window.clearTimeout(openTimerRef.current)
      openTimerRef.current = 0
    }
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current)
      closeTimerRef.current = 0
    }
  }, [])

  const requestShow = useCallback(
    (
      /** @type {string} */ key,
      /** @type {HTMLElement} */ anchor,
      /** @type {TooltipItemData} */ item,
      /** @type {TooltipPlacement} */ placement = "top",
      /** @type {boolean} */ immediate = false,
    ) => {
      clearTimers()
      // If a tooltip is already visible, glide immediately to the neighbor node without delay
      if (immediate || isOpen) {
        setEntry({ key, anchor, item, placement })
        setIsOpen(true)
        return
      }
      openTimerRef.current = window.setTimeout(() => {
        openTimerRef.current = 0
        setEntry({ key, anchor, item, placement })
        setIsOpen(true)
      }, 75)
    },
    [clearTimers, isOpen],
  )

  const requestHide = useCallback(
    (/** @type {string} */ key) => {
      if (openTimerRef.current) {
        window.clearTimeout(openTimerRef.current)
        openTimerRef.current = 0
      }
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current)
      }
      closeTimerRef.current = window.setTimeout(() => {
        closeTimerRef.current = 0
        setEntry((current) => {
          if (current?.key === key) {
            setIsOpen(false)
          }
          return current
        })
      }, 85)
    },
    [],
  )

  const hideImmediate = useCallback(() => {
    clearTimers()
    setIsOpen(false)
  }, [clearTimers])

  useEffect(() => () => clearTimers(), [clearTimers])

  useLayoutEffect(() => {
    if (!entry || !isOpen || !tooltipRef.current) {
      if (!isOpen) {
        hasPositionRef.current = false
      }
      return undefined
    }

    const { anchor, placement } = entry
    const gutter = 10
    const gap = 10
    let frame = 0

    const updatePosition = () => {
      frame = 0
      const el = tooltipRef.current
      if (!el || !anchor.isConnected) return

      const rect = anchor.getBoundingClientRect()
      const width = el.offsetWidth
      const height = el.offsetHeight
      const viewport = window.visualViewport
      const vx = viewport?.offsetLeft ?? 0
      const vy = viewport?.offsetTop ?? 0
      const vw = viewport?.width ?? document.documentElement.clientWidth
      const vh = viewport?.height ?? document.documentElement.clientHeight
      const right = vx + vw
      const bottom = vy + vh

      const inViewport = rect.bottom > vy && rect.top < bottom && rect.right > vx && rect.left < right
      const above = rect.top - gap - height
      const below = rect.bottom + gap

      let preferredTop
      if (placement === "bottom") {
        preferredTop = below + height <= bottom - gutter || above < vy + gutter ? below : above
      } else {
        preferredTop = above >= vy + gutter || below + height > bottom - gutter ? above : below
      }

      const left = Math.max(vx + gutter, Math.min(rect.left + (rect.width - width) / 2, right - width - gutter))
      const top = Math.max(vy + gutter, Math.min(preferredTop, bottom - height - gutter))

      if (!hasPositionRef.current) {
        el.dataset.glide = "false"
        el.style.transform = `translate3d(${left.toFixed(1)}px, ${top.toFixed(1)}px, 0)`
        // Enable smooth gliding only after initial placement so it never flies in from (0, 0)
        requestAnimationFrame(() => {
          if (tooltipRef.current) {
            tooltipRef.current.dataset.glide = "true"
          }
        })
        hasPositionRef.current = true
      } else {
        el.dataset.glide = "true"
        el.style.transform = `translate3d(${left.toFixed(1)}px, ${top.toFixed(1)}px, 0)`
      }

      el.dataset.visible = inViewport ? "true" : "false"
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(updatePosition)
    }

    const onKeyDown = (/** @type {KeyboardEvent} */ event) => {
      if (event.key === "Escape") {
        hideImmediate()
      }
    }

    const onPointerDown = (/** @type {PointerEvent} */ event) => {
      if (event.target instanceof Node && !anchor.contains(event.target)) {
        hideImmediate()
      }
    }

    updatePosition()
    window.addEventListener("scroll", schedule, { capture: true, passive: true })
    window.addEventListener("resize", schedule)
    window.addEventListener("keydown", onKeyDown)
    document.addEventListener("pointerdown", onPointerDown, true)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", schedule, true)
      window.removeEventListener("resize", schedule)
      window.removeEventListener("keydown", onKeyDown)
      document.removeEventListener("pointerdown", onPointerDown, true)
    }
  }, [entry, isOpen, hideImmediate])

  const contextValue = useMemo(
    () => ({
      activeKey: entry?.key ?? null,
      isOpen,
      tooltipId,
      requestShow,
      requestHide,
      hideImmediate,
    }),
    [entry?.key, isOpen, tooltipId, requestShow, requestHide, hideImmediate],
  )

  return (
    <StackTooltipContext.Provider value={contextValue}>
      {children}
      {entry && isOpen
        ? createPortal(
            <span
              ref={tooltipRef}
              id={tooltipId}
              role="tooltip"
              data-glide="false"
              data-visible="true"
              className="arch-floating-tooltip"
            >
              <span className="stack-tooltip">
                <span className="stack-tooltip__header">
                  <strong className="stack-tooltip__title">{entry.item.name}</strong>
                  <span className="stack-tooltip__badge">{entry.item.category}</span>
                </span>
                <span className="stack-tooltip__purpose">{entry.item.purpose}</span>
                {entry.item.evidence ? (
                  <span className="stack-tooltip__evidence">{entry.item.evidence}</span>
                ) : null}
              </span>
            </span>,
            document.body,
          )
        : null}
    </StackTooltipContext.Provider>
  )
}

/**
 * Wraps an interactive architecture node so hover, keyboard focus, or touch tap displays its tooltip.
 * @param {{
 *   item: TooltipItemData,
 *   placement?: TooltipPlacement,
 *   children: import("react").ReactElement
 * }} props
 */
export function TechnologyTooltip({ item, placement = "top", children }) {
  const key = useId()
  const ctx = useContext(StackTooltipContext)
  const isActive = Boolean(ctx?.isOpen && ctx?.activeKey === key)
  const childProps = /** @type {any} */ (children.props)

  const trigger = cloneElement(children, {
    "aria-describedby": isActive ? ctx?.tooltipId : childProps["aria-describedby"],
    onPointerEnter: (/** @type {import("react").PointerEvent<HTMLElement>} */ event) => {
      childProps.onPointerEnter?.(event)
      if (event.pointerType === "touch") return
      ctx?.requestShow(key, event.currentTarget, item, placement, false)
    },
    onPointerLeave: (/** @type {import("react").PointerEvent<HTMLElement>} */ event) => {
      childProps.onPointerLeave?.(event)
      if (event.pointerType === "touch") return
      ctx?.requestHide(key)
    },
    onPointerUp: (/** @type {import("react").PointerEvent<HTMLElement>} */ event) => {
      childProps.onPointerUp?.(event)
      if (event.pointerType === "touch") {
        ctx?.requestShow(key, event.currentTarget, item, placement, true)
      }
    },
    onFocus: (/** @type {import("react").FocusEvent<HTMLElement>} */ event) => {
      childProps.onFocus?.(event)
      if (event.currentTarget.matches(":focus-visible")) {
        ctx?.requestShow(key, event.currentTarget, item, placement, true)
      }
    },
    onBlur: (/** @type {import("react").FocusEvent<HTMLElement>} */ event) => {
      childProps.onBlur?.(event)
      ctx?.requestHide(key)
    },
  })

  return trigger
}
