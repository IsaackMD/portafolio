// @ts-check
import { ArchitectureBoundary } from "./architecture-boundary"
import { ArchitectureIcon } from "./architecture-icons"
import { TechnologyTooltip } from "./technology-tooltip"

/**
 * Lateral CI/CD & Operations panel with vertical list of automation tools.
 * @param {{
 *   anchorId?: string,
 *   title: string,
 *   description: string,
 *   items: import("../../data/stack-architecture").TechnologyItem[],
 *   isHighlighted: (id: string) => boolean,
 *   isDimmed: (id: string) => boolean,
 *   active?: boolean,
 *   onOpsHoverChange?: (hovered: boolean) => void
 * }} props
 */
export function OperationsPanel({
  anchorId,
  title,
  description,
  items,
  isHighlighted,
  isDimmed,
  active = false,
  onOpsHoverChange,
}) {
  return (
    <div
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") onOpsHoverChange?.(true)
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") onOpsHoverChange?.(false)
      }}
      onFocus={() => onOpsHoverChange?.(true)}
      onBlur={() => onOpsHoverChange?.(false)}
      className="arch-ops-wrapper"
    >
      <ArchitectureBoundary
        anchorId={anchorId}
        variant="ops"
        iconKey="header-ops"
        title={title}
        description={description}
        active={active}
      >
        <div className="arch-ops-list">
          {items.map((item) => {
            const highlighted = isHighlighted(item.id)
            const dimmed = isDimmed(item.id)
            return (
              <TechnologyTooltip key={item.id} item={item}>
                <div
                  tabIndex={0}
                  className={`arch-ops-node ${highlighted ? "arch-ops-node--highlighted" : ""} ${dimmed ? "arch-ops-node--dimmed" : ""}`.trim()}
                >
                  <span className="arch-ops-node__icon" aria-hidden="true">
                    <ArchitectureIcon iconKey={item.iconKey} size={28} />
                  </span>
                  <span className="arch-ops-node__copy">
                    <strong className="arch-ops-node__title">{item.name}</strong>
                    {item.subtitle ? (
                      <span className="arch-ops-node__subtitle">{item.subtitle}</span>
                    ) : null}
                  </span>
                </div>
              </TechnologyTooltip>
            )
          })}
        </div>
      </ArchitectureBoundary>
    </div>
  )
}
