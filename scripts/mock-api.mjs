// Servidor de PRUEBA del panel (solo en tu computador, en memoria; no toca la base real).
//   node scripts/mock-api.mjs      → http://localhost:8788/
//   VITE_API_URL=http://localhost:8788/ npm run dev -- --mode panel
import http from 'node:http'

const events = []
const users = [{ id: 1, email: 'ana@nidus.co', pass: 'nidus1234', role: 'admin' }, { id: 2, email: 'laura@nidus.co', pass: 'nidus1234', role: 'empleado' }]
// Las mismas reglas del servidor: lo que un empleado no puede ver ni guardar.
const SOLO_ADMIN = /^(fijo\.|config\.|personas\.|precios\.)/
const deCaja = (d) => d?.tipo === 'caja' || d?.deCaja === true
const oculto = (e) => SOLO_ADMIN.test(e.type) ? !e.type.startsWith('precios.') : e.type === 'gasto.registrar' && !deCaja(e.data)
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
    const admin = () => need() && (user.role === 'admin' ? true : (send(res, 403, { error: 'Eso solo lo puede hacer un administrador.' }), false))
    const key = `${req.method} ${r}`
    if (key === 'GET catalog') return send(res, 200, { catalog })
    if (key === 'POST reset') { events.length = 0; return send(res, 200, { ok: true }) }
    if (key === 'GET status') return send(res, 200, { needsSetup: false })
    if (key === 'POST login') {
      const u = users.find((x) => x.email === body.email && x.pass === body.password)
      if (!u) return send(res, 401, { error: 'Correo o contraseña incorrectos.' })
      const token = 'tok' + Math.random().toString(36).slice(2)
      sessions.set(token, u)
      return send(res, 200, { token, email: u.email, role: u.role, expiresAt: Date.now() + 30 * 864e5 })
    }
    if (key === 'POST logout') return send(res, 200, { ok: true })
    if (key === 'POST catalog') { if (!admin()) return; catalog = { ...body.catalog, updatedAt: new Date().toISOString() }; return send(res, 200, { updatedAt: catalog.updatedAt }) }
    if (key === 'GET users') { if (!admin()) return; return send(res, 200, { users: users.map((u) => ({ id: u.id, email: u.email, role: u.role, me: u.id === user.id })) }) }
    if (key === 'POST users') { if (!admin()) return; users.push({ id: users.length + 1, email: body.email, pass: body.password, role: body.role }); return send(res, 200, { ok: true }) }
    if (key === 'POST users-role') { if (!admin()) return; users.find((u) => u.id === body.id).role = body.role; return send(res, 200, { ok: true }) }
    if (key === 'POST users-delete') { if (!admin()) return; users.splice(users.findIndex((u) => u.id === body.id), 1); return send(res, 200, { ok: true }) }
    if (key === 'POST password') { if (!need()) return; if (user.pass !== body.current) return send(res, 401, { error: 'La contraseña actual no es correcta.' }); user.pass = body.password; return send(res, 200, { ok: true }) }
    if (key === 'GET events') { if (!need()) return; const since = Number(url.searchParams.get('since') ?? 0); return send(res, 200, { role: user.role, events: events.filter((e) => e.id > since && (user.role === 'admin' || !oculto(e))).slice(0, 2000) }) }
    if (key === 'POST event') {
      if (!need()) return
      if (user.role !== 'admin') {
        const ref = body.type === 'anular' && events.find((e) => e.id === body.data.ref || e.cid === body.data.cid)
        if (SOLO_ADMIN.test(body.type) || (body.type === 'gasto.registrar' && !deCaja(body.data)) || (body.type === 'cliente.guardar' && body.data.precios) || (ref && oculto(ref))) return send(res, 403, { error: 'Eso solo lo puede hacer un administrador.' })
      }
      const old = events.find((e) => e.cid === body.cid)
      if (old) return send(res, 200, { id: old.id, at: old.at, repeated: true })
      const e = { id: events.length + 1, cid: body.cid, type: body.type, data: body.data ?? {}, by: body.by ?? user.email, at: body.at ?? Date.now() } // `at` y `by` solo existen aquí, para sembrar días pasados
      events.push(e)
      return send(res, 200, { id: e.id, at: e.at })
    }
    send(res, 404, { error: 'No encontrado.' })
  })
}).listen(8788, () => console.log('API de prueba en http://localhost:8788/  (ana@nidus.co o laura@nidus.co / nidus1234)'))
