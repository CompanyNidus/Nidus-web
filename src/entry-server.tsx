// Se usa solo al compilar: genera el HTML completo de la página para que
// Google lo lea sin necesidad de ejecutar JavaScript.
import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App'

export { structuredData } from './seo'

export function render() {
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
