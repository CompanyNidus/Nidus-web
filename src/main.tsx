import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App'
import { cityPageFor } from './pages'
import { captureOrigen } from './origen'
import './index.css'

captureOrigen()
const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <App page={cityPageFor(location.pathname)} />
  </StrictMode>
)

// En producción el HTML ya viene pre-renderizado (bueno para Google): solo se "hidrata".
if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)
