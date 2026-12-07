import { StrictMode } from "react"
import { renderToString } from "react-dom/server"
import { Portfolio } from "./pages/portfolio"

export function render(buildIsoDate) {
  return renderToString(
    <StrictMode>
      <Portfolio buildDate={buildIsoDate} />
    </StrictMode>,
  )
}
