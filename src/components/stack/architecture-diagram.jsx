// @ts-check
import { useEffect, useRef, useState } from "react"
import {
  dbEngineTechnologies,
  edgeTechnologies,
  frontendTechnologies,
  getHighlightState,
  infrastructureMeta,
  operationsTechnologies,
  ormQueryTechnologies,
  runtimeEcosystems,
  securityTransitNode,
} from "../../data/stack-architecture"
import { ArchitectureBoundary } from "./architecture-boundary"
import { ArchitectureConnectors } from "./architecture-connectors"
import { OperationsPanel } from "./operations-panel"
import { RuntimeNode } from "./runtime-node"
import { SecurityFlow } from "./security-flow"
import { StackSectionHeader } from "./stack-section-header"
import { TechnologyNode } from "./technology-node"
import { StackTooltipProvider } from "./technology-tooltip"

export function ArchitectureDiagram() {
  const [selectedRuntime, setSelectedRuntime] = useState(
    /** @type {import("../../data/stack-architecture").RuntimeId | null} */ (null),
  )
  const [opsHovered, setOpsHovered] = useState(false)
  const [inView, setInView] = useState(false)

  const rootRef = useRef(/** @type {HTMLDivElement | null} */ (null))

  const highlightState = getHighlightState(selectedRuntime)

  // Staggered viewport reveal that powers on layers sequentially
  useEffect(() => {
    const node = rootRef.current
    if (!node || !("IntersectionObserver" in window)) {
      setInView(true)
      return undefined
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -6% 0px" },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  /** @param {import("../../data/stack-architecture").RuntimeId} id */
  const handleToggleRuntime = (id) => {
    setSelectedRuntime((prev) => (prev === id ? null : id))
  }

  const handleReset = () => {
    setSelectedRuntime(null)
  }

  // Allow Escape to reset selected runtime
  useEffect(() => {
    if (!selectedRuntime) return undefined
    const handleKeyDown = (/** @type {KeyboardEvent} */ event) => {
      if (event.key === "Escape") {
        setSelectedRuntime(null)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [selectedRuntime])

  return (
    <StackTooltipProvider>
      <div
        ref={rootRef}
        role="region"
        aria-label="Diagrama interactivo de arquitectura Full Stack e infraestructura"
        className={`arch-diagram ${inView ? "arch-diagram--visible" : ""}`.trim()}
      >
        <ArchitectureConnectors
          rootRef={rootRef}
          activeRuntime={selectedRuntime}
          opsHighlighted={opsHovered || highlightState.isOpsActive}
          visible={inView}
        />

        {/* 1. Section Header (top-left region) */}
        <div className="arch-region arch-region--header arch-step" style={{ "--arch-step": 0 }}>
          <StackSectionHeader
            selectedEcosystemLabel={highlightState.activeEcosystem?.label ?? null}
            onResetSelection={handleReset}
          />
        </div>

        {/* 2 & 3. Frontend Client + Security Transit Flow (top-center region) */}
        <div className="arch-region arch-region--ingress">
          <div className="arch-step" style={{ "--arch-step": 1 }}>
            <ArchitectureBoundary
              anchorId="frontend"
              variant="layer"
              iconKey="header-frontend"
              title="Frontend"
              secondaryTitle="Client (Web)"
              separator=" / "
              active={highlightState.hasSelection}
              className="arch-frontend-box"
            >
              <div className="arch-frontend-grid">
                {frontendTechnologies.map((tech) => (
                  <TechnologyNode
                    key={tech.id}
                    item={tech}
                    highlighted={highlightState.isHighlighted(tech.id)}
                    dimmed={highlightState.isDimmed(tech.id)}
                  />
                ))}
              </div>
            </ArchitectureBoundary>
          </div>

          <div className="arch-step" style={{ "--arch-step": 2 }}>
            <SecurityFlow
              anchorId="security"
              item={securityTransitNode}
              highlighted={highlightState.isHighlighted(securityTransitNode.id)}
            />
          </div>
        </div>

        {/* 4, 5, 6 & 7. Main AWS EC2 · Linux Infrastructure Container */}
        <div className="arch-region arch-region--infra arch-step" style={{ "--arch-step": 3 }}>
          <ArchitectureBoundary
            anchorId="ec2"
            variant="ec2"
            iconKey="header-ec2"
            title={infrastructureMeta.ec2.title}
            secondaryTitle={infrastructureMeta.ec2.secondary}
            separator=" · "
            active={highlightState.hasSelection}
          >
            <div className="arch-ec2-stack">
              {/* 5. Edge / Reverse Proxy */}
              <div className="arch-step" style={{ "--arch-step": 4 }}>
                <ArchitectureBoundary
                  anchorId="edge"
                  variant="layer"
                  iconKey="header-edge"
                  title="Edge"
                  secondaryTitle="Reverse Proxy"
                  separator=" / "
                  active={highlightState.hasSelection}
                  className="arch-edge-box"
                >
                  <div className="arch-edge-grid">
                    {edgeTechnologies.map((tech) => (
                      <TechnologyNode
                        key={tech.id}
                        item={tech}
                        variant="edge"
                        highlighted={highlightState.isHighlighted(tech.id)}
                        dimmed={highlightState.isDimmed(tech.id)}
                      />
                    ))}
                  </div>
                </ArchitectureBoundary>
              </div>

              {/* 6. Application Tier · Docker & Docker Compose */}
              <div className="arch-step" style={{ "--arch-step": 5 }}>
                <ArchitectureBoundary
                  anchorId="app-tier"
                  variant="layer"
                  iconKey="header-docker"
                  title={infrastructureMeta.docker.title}
                  secondaryTitle={infrastructureMeta.docker.secondary}
                  separator=" · "
                  description={infrastructureMeta.docker.description}
                  active={highlightState.hasSelection}
                  className="arch-app-box"
                >
                  <div className="arch-runtime-grid" role="group" aria-label="Ecosistemas backend seleccionables">
                    {runtimeEcosystems.map((ecosystem) => (
                      <RuntimeNode
                        key={ecosystem.id}
                        anchorId={ecosystem.id}
                        ecosystem={ecosystem}
                        isSelected={selectedRuntime === ecosystem.id}
                        isDimmed={highlightState.hasSelection && selectedRuntime !== ecosystem.id}
                        onSelect={handleToggleRuntime}
                      />
                    ))}
                  </div>
                </ArchitectureBoundary>
              </div>

              {/* 7. Data Access & Persistence */}
              <div className="arch-step" style={{ "--arch-step": 6 }}>
                <ArchitectureBoundary
                  anchorId="persistence"
                  variant="layer"
                  iconKey="header-persistence"
                  title="Data Access & Persistence"
                  active={highlightState.hasSelection}
                  className="arch-persistence-box"
                >
                  <div className="arch-persistence-grid">
                    <ArchitectureBoundary variant="subpanel" title="ORM / Query">
                      <div className="arch-orm-grid">
                        {ormQueryTechnologies.map((tech) => (
                          <TechnologyNode
                            key={tech.id}
                            item={tech}
                            highlighted={highlightState.isHighlighted(tech.id)}
                            dimmed={highlightState.isDimmed(tech.id)}
                          />
                        ))}
                      </div>
                    </ArchitectureBoundary>

                    <ArchitectureBoundary variant="subpanel" title="Motores DB">
                      <div className="arch-db-grid">
                        {dbEngineTechnologies.map((tech) => (
                          <TechnologyNode
                            key={tech.id}
                            item={tech}
                            highlighted={highlightState.isHighlighted(tech.id)}
                            dimmed={highlightState.isDimmed(tech.id)}
                          />
                        ))}
                      </div>
                    </ArchitectureBoundary>
                  </div>
                </ArchitectureBoundary>
              </div>
            </div>
          </ArchitectureBoundary>
        </div>

        {/* Lateral / Inter-layer Automation Connector Badge */}
        <div className="arch-region arch-region--ops-bridge arch-step" style={{ "--arch-step": 7 }}>
          <div
            data-arch-anchor="ops-badge"
            className={`arch-ops-badge ${opsHovered || highlightState.isOpsActive ? "arch-ops-badge--active" : ""}`.trim()}
          >
            {infrastructureMeta.ops.connectorLabelLines.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </div>
        </div>

        {/* 8. CI/CD & Ops Lateral Panel */}
        <div className="arch-region arch-region--ops arch-step" style={{ "--arch-step": 7 }}>
          <OperationsPanel
            anchorId="ops"
            title={infrastructureMeta.ops.title}
            description={infrastructureMeta.ops.description}
            items={operationsTechnologies}
            isHighlighted={highlightState.isHighlighted}
            isDimmed={highlightState.isDimmed}
            active={opsHovered || highlightState.isOpsActive}
            onOpsHoverChange={setOpsHovered}
          />
        </div>
      </div>
    </StackTooltipProvider>
  )
}
