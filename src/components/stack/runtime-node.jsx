// @ts-check
import { ArchitectureIcon } from "./architecture-icons"
import { TechnologyTooltip } from "./technology-tooltip"

/**
 * Selectable backend runtime ecosystem card (.NET, Node.js, PHP) with Docker context indicator.
 * Uses pure CSS transitions on the selection ring so the ambient background never snapshots or flickers.
 * @param {{
 *   anchorId?: string,
 *   ecosystem: import("../../data/stack-architecture").RuntimeEcosystem,
 *   isSelected: boolean,
 *   isDimmed: boolean,
 *   onSelect: (id: import("../../data/stack-architecture").RuntimeId) => void
 * }} props
 */
export function RuntimeNode({
  anchorId,
  ecosystem,
  isSelected,
  isDimmed,
  onSelect,
}) {
  const tooltipItem = {
    name: ecosystem.label,
    category: ecosystem.category,
    purpose: ecosystem.purpose,
    evidence: ecosystem.evidence,
  }

  return (
    <TechnologyTooltip item={tooltipItem} placement="bottom">
      <button
        data-arch-anchor={anchorId}
        type="button"
        aria-pressed={isSelected}
        onClick={() => onSelect(ecosystem.id)}
        className={`arch-runtime-node ${isSelected ? "arch-runtime-node--active" : ""} ${isDimmed ? "arch-runtime-node--dimmed" : ""}`.trim()}
      >
        <span
          className={`arch-runtime-node__selection-ring ${isSelected ? "arch-runtime-node__selection-ring--visible" : ""}`.trim()}
          aria-hidden="true"
        />

        <span className="arch-runtime-node__docker" aria-hidden="true">
          <ArchitectureIcon iconKey="docker-badge" size={18} />
        </span>
        <span className="arch-runtime-node__logo" aria-hidden="true">
          <ArchitectureIcon iconKey={ecosystem.iconKey} size={44} />
        </span>
        <span className="arch-runtime-node__stack">
          {ecosystem.stackLines.map((line) => (
            <span key={line} className="arch-runtime-node__line">
              {line}
            </span>
          ))}
        </span>
      </button>
    </TechnologyTooltip>
  )
}
