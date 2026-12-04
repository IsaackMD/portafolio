// @ts-check
import { ArchitectureIcon } from "./architecture-icons"
import { TechnologyTooltip } from "./technology-tooltip"

/**
 * Reusable AWS-inspired boundary/layer container.
 * @param {{
 *   anchorId?: string,
 *   variant?: "ec2" | "layer" | "subpanel" | "ops",
 *   iconKey?: string,
 *   title: string,
 *   secondaryTitle?: string,
 *   separator?: string,
 *   description?: string,
 *   tooltipItem?: { name: string, category: string, purpose: string, evidence?: string },
 *   active?: boolean,
 *   className?: string,
 *   children: import("react").ReactNode
 * }} props
 */
export function ArchitectureBoundary({
  anchorId,
  variant = "layer",
  iconKey,
  title,
  secondaryTitle,
  separator = " · ",
  description,
  tooltipItem,
  active = false,
  className = "",
  children,
}) {
  const headerInner = (
    <div
      className={`arch-boundary__title-row ${tooltipItem ? "arch-boundary__title-row--interactive" : ""}`}
      tabIndex={tooltipItem ? 0 : undefined}
    >
      {iconKey ? (
        <span className="arch-boundary__icon" aria-hidden="true">
          <ArchitectureIcon iconKey={iconKey} className="arch-boundary__svg" />
        </span>
      ) : null}
      <div className="arch-boundary__headings">
        <h3 className="arch-boundary__title">
          <span>{title}</span>
          {secondaryTitle ? (
            <>
              <span className="arch-boundary__sep">{separator}</span>
              <span className="arch-boundary__secondary">{secondaryTitle}</span>
            </>
          ) : null}
        </h3>
        {description ? (
          <p className="arch-boundary__description">{description}</p>
        ) : null}
      </div>
    </div>
  )

  return (
    <div
      data-arch-anchor={anchorId}
      className={`arch-boundary arch-boundary--${variant} ${active ? "arch-boundary--active" : ""} ${className}`.trim()}
    >
      {tooltipItem ? (
        <TechnologyTooltip item={tooltipItem}>{headerInner}</TechnologyTooltip>
      ) : (
        headerInner
      )}
      <div className="arch-boundary__body">{children}</div>
    </div>
  )
}
