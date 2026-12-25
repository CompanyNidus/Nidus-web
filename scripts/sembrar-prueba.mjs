// Llena la API de PRUEBA (mock-api.mjs) con unos días de trabajo inventados. Nunca toca la base real.
// Hasta hace tres días los registros van como los de antes (bodega, local y mover), para probar que
// se siguen leyendo bien; desde anteayer, como los de ahora (todo en el negocio).
import { construir, existencias } from '../src/admin/sistema/motor.ts'
const U = 'http://localhost:8788/?r='
const post = async (r, b, tok = '') => { const x = await fetch(U + r, { method: 'POST', body: JSON.stringify(b), headers: { 'X-Nidus-Token': tok } }); const j = await x.json(); if (j.error) throw new Error(r + ': ' + j.error); return j }
await post('reset', {})
const { token } = await post('login', { email: 'ana@nidus.co', password: 'nidus1234' })
const dia = (n) => new Date(Date.now() - 5 * 36e5 + n * 864e5).toISOString().slice(0, 10)
const hoyDs = new Date(dia(0) + 'T12:00:00Z').getUTCDay()
// Primero se juntan todos y al final se envían en orden. `data` puede ser una función: recibe lo que hay en ese momento.
const lista = []
const ev = (n, hora, type, data, by = 'ana@nidus.co') => { lista.push({ type, data, by, at: Math.min(Date.parse(`${dia(n)}T${hora}:00-05:00`), Date.now() - 1000), i: lista.length }) }
const L = 'laura@nidus.co'
ev(-12, '07:00', 'usuario.nombre', { email: 'ana@nidus.co', nombre: 'Ana' })
ev(-12, '07:00', 'usuario.nombre', { email: L, nombre: 'Laura' })
ev(-12, '07:05', 'destinos.guardar', { destinos: [{ id: 'novaterra', nombre: 'Novaterra', dias: [(hoyDs + 1) % 7, (hoyDs + 4) % 7], hora: '09:00', activo: true, zona: 'novaterra' }] })
ev(-12, '07:10', 'precios.mayor', { precios: { 'SP.MAN': 12500, B: 13000, A: 14000, AA: 15000 } })
ev(-12, '07:30', 'entrada.registrar', { lote: 'R', lugar: 'bodega', items: { 'AA.R': 60, 'A.R': 40, 'B.R': 20, 'AA.D': 12, 'SP.MAN': 30, 'SP.CRI': 6 } })
ev(-11, '08:00', 'pesaje.registrar', { lote: 'R', lugar: 'bodega', origen: 'SP.MAN', cubetas: 20, salio: { 'B.R': 120, 'A.R': 210, 'AA.R': 180, 'EX.R': 60, PIC: 22 } })
ev(-11, '09:00', 'pesaje.registrar', { lote: 'R', lugar: 'bodega', origen: 'SP.CRI', cubetas: 4, salio: { CM: 80, CG: 34, CP: 5 } })
const C = [['c1', 'novaterra', 'Marta Ruiz', 'Nogal', '4', '502'], ['c2', 'novaterra', 'Jorge Peña', 'Ciprés', '2', '301'], ['c3', 'novaterra', 'Luz Dary Gómez', 'Nogal', '1', '804'], ['c4', 'novaterra', 'Camila Torres', 'Pino', '3', '203']]
for (const [id, tipo, nombre, conjunto, torre, apto] of C) ev(-10, '10:00', 'cliente.guardar', { id, tipo, nombre, tel: '3000000000', vivienda: 'conjunto', conjunto, torre, apto, extraJumbo: id === 'c1' })
ev(-10, '10:10', 'cliente.guardar', { id: 'c5', tipo: 'detal', nombre: 'Pedro Salas', tel: '3000000001', vivienda: 'casa', direccion: 'Calle 5 # 3-20', barrio: 'Centro', municipio: 'Mosquera' })
ev(-10, '10:20', 'cliente.guardar', { id: 'c6', tipo: 'mayor', nombre: 'Panadería El Trigal', tel: '3000000002', direccion: 'Cra 2 # 8-10', precios: { AA: 14500 } })
ev(-8, '08:00', 'mover', { de: 'bodega', a: 'local', items: { 'AA.R': 600, 'A.R': 300, 'B.R': 150, 'AA.D': 120, CM: 60, PIC: 22 } })
// Una semana de caja: abrir, vender, gastar y cerrar.
let base = 100000
for (let d = -7; d <= -1; d++) {
  const b = (x) => ({ b: { 20000: 2, 10000: 3, 5000: 4, 2000: 5 }, m: x - 100000, ml: [{ t: 'De $ 500', v: x - 100000 }] })
  const nuevo = d >= -2, cuenta = (viejo) => (hay) => (nuevo ? { huevos: hay, cuenta: 'negocio' } : { huevos: viejo })
  ev(d, '08:00', 'caja.abrir', (h) => ({ fecha: dia(d), efectivo: base, plata: b(100000), ...cuenta({ 'AA.R': 300 })(h) }), d % 2 ? L : 'ana@nidus.co')
  let ef = 0
  for (let i = 0; i < 3 + (d & 1); i++) { const total = i ? 16500 : 32000, t = i === 1; if (!t) ef += total; ev(d, `1${i}:15`, 'venta.registrar', { tipo: 'tienda', lugar: nuevo ? 'negocio' : 'local', pago: t ? 'transferencia' : 'efectivo', ...(t ? { banco: 'Nequi' } : {}), total, lineas: [{ item: i === 2 ? 'A.R' : 'AA.R', huevos: i ? 30 : 60, unit: 16500, total }] }, L) }
  ev(d, '15:00', 'gasto.registrar', { tipo: 'caja', categoria: d % 2 ? 'Gasolina' : 'Bolsas', valor: 8000, pago: 'efectivo', deCaja: true, fecha: dia(d) }, L)
  const debe = base + ef - 8000, cont = d === -4 ? debe - 2000 : debe
  ev(d, '18:00', 'caja.cerrar', (h) => ({ fecha: dia(d), contado: cont, esperado: debe, billetes: {}, monedas: 0, quedaManana: 100000, plata: b(100000), ...cuenta({ 'AA.R': 240, 'A.R': 120 })(h), huevosDebe: nuevo ? Object.values(h).reduce((x, y) => x + y, 0) : 360, rato: false, nota: d === -4 ? 'Se dieron mal unas vueltas' : undefined }), L)
}
ev(-5, '07:30', 'entrada.registrar', { lote: 'N', lugar: 'bodega', items: { 'AA.R': 50, 'A.R': 30, 'EX.R': 10, 'JU.R': 6, 'SP.DEC': 10 } })
ev(-4, '16:00', 'danado.registrar', { item: 'AA.R', huevos: 14, lugar: 'bodega', lote: 'R', motivo: 'Se quebraron' }, L)
ev(-3, '08:00', 'carro.cargar', { viajeId: 'v0', fecha: dia(-3), destino: 'Novaterra', items: { 'AA.R': 300, 'A.R': 150 } })
ev(-3, '12:00', 'viaje.volvio', { viajeId: 'v0', vuelve: { 'AA.R': { huevos: 60, lugar: 'bodega' } } })
ev(-3, '12:20', 'viaje.dinero', { viajeId: 'v0', efectivo: 120000, transferencias: [{ banco: 'Nequi', valor: 89500 }], cerrar: true, total: 209500, precios: { 'AA.R': 16500, 'A.R': 15500 } })
ev(-9, '09:00', 'fijo.guardar', { id: 'f1', nombre: 'Arriendo', valor: 900000 }); ev(-9, '09:00', 'fijo.guardar', { id: 'f2', nombre: 'Luz', valor: 180000 })
ev(-6, '09:00', 'gasto.registrar', { tipo: 'fijo', categoria: 'Arriendo', valor: 900000, pago: 'transferencia', banco: 'Bancolombia', deCaja: false, fecha: dia(-6), fijoId: 'f1' })
ev(-5, '09:00', 'gasto.registrar', { tipo: 'variable', categoria: 'Flete', valor: 120000, pago: 'efectivo', deCaja: false, fecha: dia(-5) })
ev(-4, '09:00', 'gasto.registrar', { tipo: 'personal', categoria: 'Mercado', persona: 'Ana', valor: 210000, pago: 'transferencia', banco: 'Nequi', deCaja: false, fecha: dia(-4) })
ev(-2, '09:00', 'gasto.registrar', { tipo: 'personal', categoria: 'Ropa', persona: 'David', valor: 95000, pago: 'efectivo', deCaja: false, fecha: dia(-2) })
ev(-2, '11:00', 'venta.registrar', { tipo: 'mayor', lugar: 'negocio', clienteId: 'c6', pago: 'transferencia', banco: 'Bancolombia', total: 145000, lineas: [{ item: 'AA.R', huevos: 300, unit: 14500, total: 145000 }] })
const ped = (id, clienteId, zona, fecha, lineas, extra = {}) => ev(-1, '14:00', 'domicilio.guardar', { id, clienteId, zona, fecha, lineas, estado: 'pendiente', ...extra }, L)
ped('d1', 'c1', 'novaterra', dia(1), [{ item: 'AA.R', cubetas: 2 }, { item: 'A.R', cubetas: 1 }], { hora: '10:00', nota: 'Dejar en portería' })
ped('d2', 'c2', 'novaterra', dia(1), [{ item: 'AA.R', cubetas: 3 }]); ped('d3', 'c3', 'novaterra', dia(1), [{ item: 'A.R', cubetas: 2 }]); ped('d4', 'c4', 'novaterra', dia(1), [{ item: 'JU.R', cubetas: 1 }])
ped('d5', 'c5', 'detal', dia(0), [{ item: 'AA.R', cubetas: 1 }], { hora: '16:00' })
ev(0, '00:05', 'caja.abrir', (h) => ({ fecha: dia(0), efectivo: base, plata: { b: { 20000: 2, 10000: 3, 5000: 4, 2000: 5 }, m: 0 }, huevos: h, cuenta: 'negocio' }), L)
for (const [i, p] of ['efectivo', 'transferencia', 'efectivo'].entries()) ev(0, `00:0${6 + i}`, 'venta.registrar', { tipo: 'tienda', lugar: 'negocio', pago: p, ...(p === 'transferencia' ? { banco: 'Daviplata' } : {}), total: 32000, lineas: [{ item: 'AA.R', huevos: 60, unit: 16500, total: 32000 }] }, L)
ev(0, '00:10', 'gasto.registrar', { tipo: 'caja', categoria: 'Gasolina', valor: 12000, pago: 'efectivo', deCaja: true, fecha: dia(0), nota: 'Tanqueada' }, L)
ev(0, '00:12', 'caja.retirar', { fecha: dia(0), valor: 20000, motivo: 'Ganancias', nota: 'Se lo llevó David' }, L)
lista.sort((a, b) => a.at - b.at || a.i - b.i)
const regs = []
for (const { type, data, by, at } of lista) {
  const d = typeof data === 'function' ? data(existencias(construir(regs), 'negocio')) : data
  const { id } = await post('event', { cid: crypto.randomUUID(), type, data: d, by, at }, token)
  regs.push({ id, tipo: type, datos: d, por: by, en: at })
}
console.log('Listo: datos de prueba sembrados')
