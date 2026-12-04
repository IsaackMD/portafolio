// @ts-check
import { ArchitectureIcon } from "./architecture-icons"
import { TechnologyTooltip } from "./technology-tooltip"

/**
 * Individual technology resource node (tile + bottom caption, or wide centered Edge card).
 * @param {{
 *   item: import("../../data/stack-architecture").TechnologyItem,
 *   variant?: "tile" | "edge",
 *   highlighted?: boolean,
 *   dimmed?: boolean
 * }} props
 */
export function TechnologyNode({
  item,
  variant = "tile",
  highlighted = false,
  dimmed = false,
}) {
  const stateClass = highlighted
    ? "arch-tech-node--highlighted"
    : dimmed
      ? "arch-tech-node--dimmed"
      : ""

  if (variant === "edge") {
    return (
      <TechnologyTooltip item={item}>
        <div
          tabIndex={0}
          className={`arch-edge-node ${stateClass}`.trim()}
        >
          <span className="arch-edge-node__icon" aria-hidden="true">
            <ArchitectureIcon iconKey={item.iconKey} size={34} />
          </span>
          <span className="arch-edge-node__label">{item.name}</span>
        </div>
      </TechnologyTooltip>
    )
  }

  return (
    <TechnologyTooltip item={item}>
      <div
        tabIndex={0}
        className={`arch-tech-node ${stateClass}`.trim()}
      >
        <span className="arch-tech-node__surface" aria-hidden="true">
          <ArchitectureIcon iconKey={item.iconKey} size={36} />
        </span>
        <span className="arch-tech-node__label">{item.name}</span>
      </div>
    </TechnologyTooltip>
  )
}
