// Arranca cada pantalla del panel con los datos de prueba y avisa si alguna se daña.
// Necesita `node scripts/mock-api.mjs` y `node scripts/sembrar-prueba.mjs`.
import { createServer } from 'vite'
import React from 'react'
import { renderToString } from 'react-dom/server'

const U = 'http://localhost:8788/?r='
const entra = async (email) => {
  const s = await (await fetch(U + 'login', { method: 'POST', body: JSON.stringify({ email, password: 'nidus1234' }) })).json()
  const { events } = await (await fetch(U + 'events&since=0', { headers: { 'X-Nidus-Token': s.token } })).json()
  return { s, events }
}
const mem = {}
const g = globalThis
g.localStorage = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v) }, removeItem: (k) => delete mem[k] }
g.location = { hash: '', pathname: '/', search: '', origin: 'http://x', href: 'http://x/', replace() {} }
g.window = g; g.innerWidth = 390; g.innerHeight = 844
g.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} })
g.addEventListener = () => {}; g.removeEventListener = () => {}

const v = await createServer({ mode: 'panel', logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom' })
const R = ['', 'historial', 'cuenta', 'equipo', 'inventario', 'ref/AA', 'entrada', 'pesar', 'mover', 'perdidas', 'danados', 'lotes', 'lote/R', 'lote/R/cerrar', 'venta', 'mayor', 'domicilios', 'noir/novaterra', 'domicilio/nuevo', 'domicilio/d1', 'entregar/d1', 'viajes', 'carga/nueva', 'viaje/v0', 'dias', 'clientes', 'cliente/c1', 'cliente/c6', 'cliente/nuevo/novaterra', 'caja', 'abrir', 'cerrar', 'cajadias', 'gastos', 'gasto/caja', 'gasto/variable', 'negocio', 'fijos', 'variables', 'personal/Ana', 'tope', 'precios', 'precios/mayor', 'precio/AA', 'precio/CG', 'preciomayor/AA']
let mal = 0
try {
  const { default: Sistema } = await v.ssrLoadModule('/src/admin/sistema/Sistema.tsx')
  const COPIA = 'nidus-sistema-registros'
  for (const [quien, rol] of [['ana@nidus.co', 'admin'], ['laura@nidus.co', 'empleado']]) {
    const { s, events } = await entra(quien)
    mem[COPIA] = JSON.stringify({ email: quien, rol, registros: events.map((e) => ({ id: e.id, cid: e.cid, tipo: e.type, datos: e.data, por: e.by, en: e.at })) })
    for (const r of R) {
      g.location.hash = '#/' + r
      try {
        const h = renderToString(React.createElement(Sistema, { session: s, onLogout() {} }))
        const t = h.replace(/<[^>]+>/g, ' ')
        if (h.length < 700 || /undefined|NaN|\[object/.test(t)) { mal++; console.log('✗', rol, r, h.length, (t.match(/.{40}(undefined|NaN|\[object).{20}/) ?? [''])[0]) }
      } catch (e) { mal++; console.log('✗', rol, r, String(e.stack).split('\n').slice(0, 3).join(' ')) }
    }
  }
} finally { await v.close() }
console.log(mal ? `${mal} pantallas con problemas` : `Las ${R.length} pantallas arrancan bien, como administrador y como empleado`)
process.exit(mal ? 1 : 0)
