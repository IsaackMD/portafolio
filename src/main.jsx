import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { Portfolio } from './pages/portfolio'
import './styles/globals.css'

const buildDate = window.__PORTFOLIO_BUILD_DATE__
const container = document.getElementById('root')
const app = (
  <StrictMode>
    <Portfolio buildDate={buildDate} />
  </StrictMode>
)

if (container.firstElementChild) {
  hydrateRoot(container, app)
} else {
  createRoot(container).render(app)
}
