// @ts-check
import { ArchitectureIcon } from "./architecture-icons"
import { TechnologyTooltip } from "./technology-tooltip"

/**
 * Transit security bar between Frontend client and AWS EC2 Edge layer.
 * @param {{
 *   anchorId?: string,
 *   item: import("../../data/stack-architecture").TechnologyItem,
 *   highlighted?: boolean
 * }} props
 */
export function SecurityFlow({ anchorId, item, highlighted = false }) {
  return (
    <div className="arch-security-wrap">
      <TechnologyTooltip item={item}>
        <div
          data-arch-anchor={anchorId}
          tabIndex={0}
          className={`arch-security-pill ${highlighted ? "arch-security-pill--active" : ""}`.trim()}
        >
          <ArchitectureIcon iconKey="lock" className="arch-security-pill__icon" />
          <span className="arch-security-pill__text">{item.name}</span>
        </div>
      </TechnologyTooltip>
    </div>
  )
}
