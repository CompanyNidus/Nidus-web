// Se usa solo al compilar: genera el HTML completo de la página para que
// Google lo lea sin necesidad de ejecutar JavaScript.
import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App'
import { cityPageFor } from './pages'

export { structuredData, pageMeta } from './seo'
export { CITY_PAGES } from './pages'

export function render(path = '/') {
  return renderToString(
    <StrictMode>
      <App page={cityPageFor(path)} />
    </StrictMode>,
  )
}
