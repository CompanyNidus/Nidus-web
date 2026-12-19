// Servidor de PRUEBA del panel (solo en tu computador, en memoria; no toca la base real).
//   node scripts/mock-api.mjs      → http://localhost:8788/
//   VITE_API_URL=http://localhost:8788/ npm run dev -- --mode panel
import http from 'node:http'

const events = []
const users = [{ id: 1, email: 'ana@nidus.co', pass: 'nidus1234' }]
const sessions = new Map()
// Precios de ejemplo (parecidos a los de la página) para probar las cuentas.
let catalog = {
  prices: { aa: 16500, a: 15500, b: 14500, ex: 18000, jumbo: 20000, criollo: 28000 },
  promos: { aa: { on: true, text: '2 cubetas x 32.000', theme: 'borgona', font: 'elegante', upper: false, icon: 'fuego', shine: true } },
  soldOut: {},
}
const send = (res, code, data) => {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type, X-Nidus-Token', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' })
  res.end(JSON.stringify(data))
}
http.createServer((req, res) => {
  if (req.method === 'OPTIONS') return send(res, 204, {})
  const url = new URL(req.url, 'http://x')
  const r = url.searchParams.get('r')
  let raw = ''
  req.on('data', (c) => (raw += c))
  req.on('end', () => {
    const body = raw ? JSON.parse(raw) : {}
    const user = sessions.get(req.headers['x-nidus-token'])
    const need = () => (user ? true : (send(res, 401, { error: 'Tu sesión venció. Vuelve a ingresar.' }), false))
    const key = `${req.method} ${r}`
    if (key === 'GET catalog') return send(res, 200, { catalog })
    if (key === 'GET status') return send(res, 200, { needsSetup: false })
    if (key === 'POST login') {
      const u = users.find((x) => x.email === body.email && x.pass === body.password)
      if (!u) return send(res, 401, { error: 'Correo o contraseña incorrectos.' })
      const token = 'tok' + Math.random().toString(36).slice(2)
      sessions.set(token, u)
      return send(res, 200, { token, email: u.email, expiresAt: Date.now() + 30 * 864e5 })
    }
    if (key === 'POST logout') return send(res, 200, { ok: true })
    if (key === 'POST catalog') { if (!need()) return; catalog = { ...body.catalog, updatedAt: new Date().toISOString() }; return send(res, 200, { updatedAt: catalog.updatedAt }) }
    if (key === 'GET users') { if (!need()) return; return send(res, 200, { users: users.map((u) => ({ id: u.id, email: u.email, me: u.id === user.id })) }) }
    if (key === 'GET events') { if (!need()) return; const since = Number(url.searchParams.get('since') ?? 0); return send(res, 200, { events: events.filter((e) => e.id > since).slice(0, 2000) }) }
    if (key === 'POST event') {
      if (!need()) return
      const old = events.find((e) => e.cid === body.cid)
      if (old) return send(res, 200, { id: old.id, at: old.at, repeated: true })
      const e = { id: events.length + 1, cid: body.cid, type: body.type, data: body.data ?? {}, by: user.email, at: Date.now() }
      events.push(e)
      return send(res, 200, { id: e.id, at: e.at })
    }
    send(res, 404, { error: 'No encontrado.' })
  })
}).listen(8788, () => console.log('API de prueba en http://localhost:8788/  (ana@nidus.co / nidus1234)'))
