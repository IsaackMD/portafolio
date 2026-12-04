// @ts-check
import { RotateCcw } from "lucide-react"
import { TypewriterText } from "../typewriter-text"

/**
 * Left-top editorial heading for the Stack section with multi-line composition
 * and a fixed-height status slot (zero layout shift on selection/reset).
 * @param {{
 *   selectedEcosystemLabel: string | null,
 *   onResetSelection: () => void
 * }} props
 */
export function StackSectionHeader({ selectedEcosystemLabel, onResetSelection }) {
  return (
    <header className="stack-header">
      <h2 className="stack-header__title">
        <span>Herramientas</span>
        <span>con las que</span>
        <span className="stack-header__accent">
          <TypewriterText text="construyo." />
        </span>
      </h2>
      <p className="stack-header__description">
        Del desarrollo de interfaces y APIs al modelado de datos y la operación en producción.
      </p>
      <span className="stack-header__rule" aria-hidden="true" />

      <div className="stack-header__status-slot" aria-live="polite">
        {selectedEcosystemLabel ? (
          <div key={selectedEcosystemLabel} className="stack-header__status">
            <span className="stack-header__status-dot" aria-hidden="true" />
            <span>{selectedEcosystemLabel}</span>
            <button
              type="button"
              className="stack-header__reset"
              onClick={onResetSelection}
            >
              <RotateCcw aria-hidden="true" />
              Restablecer
            </button>
          </div>
        ) : (
          <p className="stack-header__hint">
            Selecciona un ecosistema backend para trazar su flujo.
          </p>
        )}
      </div>
    </header>
  )
}
