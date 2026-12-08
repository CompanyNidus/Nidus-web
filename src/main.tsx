import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App'
import './index.css'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

// En producción el HTML ya viene pre-renderizado (bueno para Google): solo se "hidrata".
if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)
