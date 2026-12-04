// @ts-check
import { useLayoutEffect, useState } from "react"

/**
 * Computes layout-box coordinates relative to `root` using offsetParent geometry,
 * remaining completely immune to CSS transforms (scroll-reveal, hover elevation, etc.).
 * @param {HTMLElement | null} el
 * @param {HTMLElement} root
 */
function getLayoutBox(el, root) {
  if (!el) return null
  let x = 0
  let y = 0
  /** @type {HTMLElement | null} */
  let node = el

  while (node && node !== root) {
    x += node.offsetLeft
    y += node.offsetTop
    const parent = /** @type {HTMLElement | null} */ (node.offsetParent)
    if (parent && parent !== root) {
      x += parent.clientLeft
      y += parent.clientTop
    }
    node = parent
  }

  const width = el.offsetWidth
  const height = el.offsetHeight
  return {
    left: x,
    top: y,
    width,
    height,
    right: x + width,
    bottom: y + height,
    cx: x + width / 2,
    cy: y + height / 2,
  }
}

/** @param {HTMLElement} root @param {string} id */
function findAnchor(root, id) {
  return /** @type {HTMLElement | null} */ (root.querySelector(`[data-arch-anchor="${id}"]`))
}

/** @param {number} x @param {number} y @param {number} [s] */
function arrowDown(x, y, s = 4.6) {
  return `M ${(x - s).toFixed(1)} ${(y - s * 1.15).toFixed(1)} L ${x.toFixed(1)} ${y.toFixed(1)} L ${(x + s).toFixed(1)} ${(y - s * 1.15).toFixed(1)}`
}

/** @param {number} x @param {number} y @param {number} [s] */
function arrowUp(x, y, s = 4.6) {
  return `M ${(x - s).toFixed(1)} ${(y + s * 1.15).toFixed(1)} L ${x.toFixed(1)} ${y.toFixed(1)} L ${(x + s).toFixed(1)} ${(y + s * 1.15).toFixed(1)}`
}

/** @param {number} x @param {number} y @param {number} [s] */
function arrowLeft(x, y, s = 4.6) {
  return `M ${(x + s * 1.15).toFixed(1)} ${(y - s).toFixed(1)} L ${x.toFixed(1)} ${y.toFixed(1)} L ${(x + s * 1.15).toFixed(1)} ${(y + s).toFixed(1)}`
}

/** @param {number} x @param {number} y @param {number} [s] */
function arrowRight(x, y, s = 4.2) {
  return `M ${(x - s * 1.15).toFixed(1)} ${(y - s).toFixed(1)} L ${x.toFixed(1)} ${y.toFixed(1)} L ${(x - s * 1.15).toFixed(1)} ${(y + s).toFixed(1)}`
}

/**
 * Responsive, layout-driven SVG connector system for the AWS-inspired architecture diagram.
 * Queries `[data-arch-anchor]` elements inside `rootRef` and tracks resize changes.
 * @param {{
 *   rootRef: import("react").RefObject<HTMLDivElement | null>,
 *   activeRuntime: import("../../data/stack-architecture").RuntimeId | null,
 *   opsHighlighted: boolean,
 *   visible: boolean
 * }} props
 */
export function ArchitectureConnectors({ rootRef, activeRuntime, opsHighlighted, visible }) {
  const [geometry, setGeometry] = useState(/** @type {any} */ (null))

  useLayoutEffect(() => {
    const rootEl = rootRef.current
    if (!rootEl) return undefined

    let frame = 0
    const measure = () => {
      frame = 0
      const root = rootRef.current
      if (!root) return

      const width = root.offsetWidth
      const height = root.offsetHeight
      if (!width || !height) return

      const frontendEl = findAnchor(root, "frontend")
      const securityEl = findAnchor(root, "security")
      const ec2El = findAnchor(root, "ec2")
      const edgeEl = findAnchor(root, "edge")
      const appTierEl = findAnchor(root, "app-tier")
      const dotnetEl = findAnchor(root, "dotnet")
      const nodeEl = findAnchor(root, "node")
      const phpEl = findAnchor(root, "php")
      const persistenceEl = findAnchor(root, "persistence")
      const opsEl = findAnchor(root, "ops")
      const opsBadgeEl = findAnchor(root, "ops-badge")

      const frontend = getLayoutBox(frontendEl, root)
      const security = getLayoutBox(securityEl, root)
      const ec2 = getLayoutBox(ec2El, root)
      const edge = getLayoutBox(edgeEl, root)
      const appTier = getLayoutBox(appTierEl, root)
      const dotnet = getLayoutBox(dotnetEl, root)
      const node = getLayoutBox(nodeEl, root)
      const php = getLayoutBox(phpEl, root)
      const persistence = getLayoutBox(persistenceEl, root)
      const ops = getLayoutBox(opsEl, root)
      const opsBadge = getLayoutBox(opsBadgeEl, root)

      if (!frontend || !security || !ec2 || !edge || !appTier || !dotnet || !node || !php || !persistence || !ops) {
        return
      }

      // 1. Frontend -> Security
      const ingressX = security.cx
      const frontendToSecurity = {
        line: `M ${ingressX.toFixed(1)} ${(frontend.bottom + 1).toFixed(1)} V ${(security.top - 2).toFixed(1)}`,
        head: arrowDown(ingressX, security.top - 2),
      }

      // 2. Security -> Edge (crosses EC2 boundary cleanly)
      const targetEdgeX = Math.max(edge.left + 28, Math.min(ingressX, edge.right - 28))
      const secBottom = security.bottom + 1
      const edgeTop = edge.top - 2
      const securityToEdgeLine =
        Math.abs(targetEdgeX - ingressX) < 3
          ? `M ${ingressX.toFixed(1)} ${secBottom.toFixed(1)} V ${edgeTop.toFixed(1)}`
          : `M ${ingressX.toFixed(1)} ${secBottom.toFixed(1)} V ${((secBottom + edgeTop) / 2).toFixed(1)} H ${targetEdgeX.toFixed(1)} V ${edgeTop.toFixed(1)}`
      const securityToEdge = {
        line: securityToEdgeLine,
        head: arrowDown(targetEdgeX, edgeTop),
      }

      // 3. Edge -> Application Tier (dual AWS-style distribution on wide screens, single on compact)
      const edgeBottom = edge.bottom + 1
      const appTop = appTier.top - 2
      let edgeToApp
      if (appTier.width >= 440) {
        const yMid = edgeBottom + (appTop - edgeBottom) * 0.48
        const xLeft = appTier.left + appTier.width * 0.27
        const xRight = appTier.left + appTier.width * 0.73
        edgeToApp = {
          line: `M ${edge.cx.toFixed(1)} ${edgeBottom.toFixed(1)} V ${yMid.toFixed(1)} M ${xLeft.toFixed(1)} ${yMid.toFixed(1)} H ${xRight.toFixed(1)} M ${xLeft.toFixed(1)} ${yMid.toFixed(1)} V ${appTop.toFixed(1)} M ${xRight.toFixed(1)} ${yMid.toFixed(1)} V ${appTop.toFixed(1)}`,
          head: `${arrowDown(xLeft, appTop)} ${arrowDown(xRight, appTop)}`,
        }
      } else {
        edgeToApp = {
          line: `M ${edge.cx.toFixed(1)} ${edgeBottom.toFixed(1)} V ${appTop.toFixed(1)}`,
          head: arrowDown(edge.cx, appTop),
        }
      }

      // 4. Inside Application Tier: 1-to-3 runtime distributor
      const horizontalRuntimes = Math.abs(dotnet.top - php.top) < 20
      let runtimeBranches
      if (horizontalRuntimes) {
        const yBus = dotnet.top - 13
        const yFeed = yBus - 8
        const feedX = node.cx
        runtimeBranches = {
          mode: "horizontal",
          dotnet: {
            line: `M ${feedX.toFixed(1)} ${yFeed.toFixed(1)} V ${yBus.toFixed(1)} H ${dotnet.cx.toFixed(1)} V ${(dotnet.top - 2).toFixed(1)}`,
            head: arrowDown(dotnet.cx, dotnet.top - 2),
          },
          node: {
            line: `M ${feedX.toFixed(1)} ${yFeed.toFixed(1)} V ${(node.top - 2).toFixed(1)}`,
            head: arrowDown(node.cx, node.top - 2),
          },
          php: {
            line: `M ${feedX.toFixed(1)} ${yFeed.toFixed(1)} V ${yBus.toFixed(1)} H ${php.cx.toFixed(1)} V ${(php.top - 2).toFixed(1)}`,
            head: arrowDown(php.cx, php.top - 2),
          },
        }
      } else {
        const xRail = Math.max(appTier.left + 10, dotnet.left - 11)
        const yStart = dotnet.cy - 14
        runtimeBranches = {
          mode: "stacked",
          dotnet: {
            line: `M ${xRail.toFixed(1)} ${yStart.toFixed(1)} V ${dotnet.cy.toFixed(1)} H ${(dotnet.left - 2).toFixed(1)}`,
            head: arrowRight(dotnet.left - 2, dotnet.cy),
          },
          node: {
            line: `M ${xRail.toFixed(1)} ${yStart.toFixed(1)} V ${node.cy.toFixed(1)} H ${(node.left - 2).toFixed(1)}`,
            head: arrowRight(node.left - 2, node.cy),
          },
          php: {
            line: `M ${xRail.toFixed(1)} ${yStart.toFixed(1)} V ${php.cy.toFixed(1)} H ${(php.left - 2).toFixed(1)}`,
            head: arrowRight(php.left - 2, php.cy),
          },
        }
      }

      // 5. Application Tier -> Persistence
      const appToPersistence = {
        line: `M ${appTier.cx.toFixed(1)} ${(appTier.bottom + 1).toFixed(1)} V ${(persistence.top - 2).toFixed(1)}`,
        head: arrowDown(appTier.cx, persistence.top - 2),
      }

      // 6. Lateral or Stacked CI/CD & Ops -> AWS EC2 dashed automation connector
      const lateralOps = ops.left > ec2.right + 20
      let opsConnector
      if (lateralOps) {
        const xMid = opsBadge ? opsBadge.cx : (ec2.right + ops.left) / 2
        const yStart = opsBadge
          ? Math.max(ops.top + 82, opsBadge.top - 78)
          : ops.top + ops.height * 0.42
        const yEnd = opsBadge
          ? Math.min(ec2.bottom - 28, opsBadge.bottom + 24)
          : Math.min(ec2.bottom - 36, yStart + 120)
        opsConnector = {
          line: `M ${(ops.left - 1).toFixed(1)} ${yStart.toFixed(1)} H ${xMid.toFixed(1)} V ${yEnd.toFixed(1)} H ${(ec2.right + 3).toFixed(1)}`,
          head: arrowLeft(ec2.right + 3, yEnd),
        }
      } else {
        const xLine = opsBadge ? opsBadge.cx : ops.cx
        opsConnector = {
          line: `M ${xLine.toFixed(1)} ${(ops.top - 1).toFixed(1)} V ${(ec2.bottom + 3).toFixed(1)}`,
          head: arrowUp(xLine, ec2.bottom + 3),
        }
      }

      setGeometry({
        width,
        height,
        frontendToSecurity,
        securityToEdge,
        edgeToApp,
        runtimeBranches,
        appToPersistence,
        opsConnector,
      })
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure)
    }

    measure()
    const resizeObserver = new ResizeObserver(schedule)
    resizeObserver.observe(rootEl)
    const anchorNodes = rootEl.querySelectorAll("[data-arch-anchor]")
    anchorNodes.forEach((el) => resizeObserver.observe(el))

    window.addEventListener("resize", schedule)
    document.fonts?.ready?.then(schedule).catch(() => {})

    return () => {
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      window.removeEventListener("resize", schedule)
    }
  }, [rootRef, visible])

  if (!geometry) return null

  const hasActive = Boolean(activeRuntime)
  /** @type {("dotnet" | "node" | "php")[]} */
  const runtimeIds = ["dotnet", "node", "php"]

  return (
    <svg
      aria-hidden="true"
      className="arch-connectors-svg"
      width={geometry.width}
      height={geometry.height}
      viewBox={`0 0 ${geometry.width} ${geometry.height}`}
      fill="none"
    >
      {/* Primary flow segments */}
      {[
        geometry.frontendToSecurity,
        geometry.securityToEdge,
        geometry.edgeToApp,
        geometry.appToPersistence,
      ].map((seg, idx) => (
        <g key={idx} className={`arch-conn ${hasActive ? "arch-conn--active" : ""}`}>
          <path d={seg.line} className="arch-conn__base" />
          {hasActive ? <path d={seg.line} className="arch-conn__pulse" /> : null}
          <path d={seg.head} className="arch-conn__head" />
        </g>
      ))}

      {/* Inactive runtime branches rendered first so the active branch sits cleanly on top */}
      {runtimeIds
        .filter((id) => id !== activeRuntime)
        .map((id) => {
          const seg = geometry.runtimeBranches[id]
          const dimmed = hasActive && activeRuntime !== id
          return (
            <g key={id} className={`arch-conn ${dimmed ? "arch-conn--dimmed" : ""}`}>
              <path d={seg.line} className="arch-conn__base" />
              <path d={seg.head} className="arch-conn__head" />
            </g>
          )
        })}

      {/* Active runtime branch rendered last */}
      {activeRuntime ? (
        <g className="arch-conn arch-conn--active">
          <path d={geometry.runtimeBranches[activeRuntime].line} className="arch-conn__base" />
          <path d={geometry.runtimeBranches[activeRuntime].line} className="arch-conn__pulse" />
          <path d={geometry.runtimeBranches[activeRuntime].head} className="arch-conn__head" />
        </g>
      ) : null}

      {/* Lateral / vertical CI/CD & Ops dashed orange automation connector */}
      <g className={`arch-conn arch-conn--ops ${opsHighlighted ? "arch-conn--ops-bright" : ""}`}>
        <path d={geometry.opsConnector.line} className="arch-conn__ops-line" />
        {opsHighlighted ? (
          <path d={geometry.opsConnector.line} className="arch-conn__ops-pulse" />
        ) : null}
        <path d={geometry.opsConnector.head} className="arch-conn__ops-head" />
      </g>
    </svg>
  )
}
