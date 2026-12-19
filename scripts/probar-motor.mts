// Pruebas del motor del inventario: `node scripts/probar-motor.mts`
import assert from 'node:assert/strict'
import { construir, resumenCaja, resumenGastos, resumenInventario, fijosDelMes, hay, vendidoViaje, stockTotal, sobrantesLote, diaDe, cubetasTexto, CUBETA, type Registro } from '../src/admin/sistema/motor.ts'

let n = 0
const T0 = Date.UTC(2026, 11, 18, 15, 0) // 18 dic 2026, 10:00 a. m. en Colombia
const log: Registro[] = []
const ev = (tipo: string, datos: any, dt = 0, por = 'ana@nidus.co'): number => {
  const id = ++n
  log.push({ id, tipo, datos, por, en: T0 + dt * 60_000 })
  return id
}
const S = () => construir(log)
const prueba = (nombre: string, f: () => void) => { f(); console.log('✓', nombre) }

prueba('entrada abre el lote y suma en huevos', () => {
  ev('entrada.registrar', { lote: 'R', lugar: 'bodega', items: { 'AA.R': 10, 'A.D': 4 } })
  ev('entrada.registrar', { lote: 'N', lugar: 'bodega', items: { 'AA.R': 5, 'SP.MAN': 10 } }, 60 * 24)
  const s = S()
  assert.equal(hay(s, 'AA.R', 'bodega'), 15 * CUBETA)
  assert.equal(s.lotes.R.abierto, true)
  const r = resumenInventario(s, 'bodega')
  assert.equal(r.porPesar, 10 * CUBETA)
  assert.equal(r.pesadas, 19 * CUBETA)
})

prueba('pesaje: lo que falta pasa solo a dañados', () => {
  ev('pesaje.registrar', { lote: 'N', lugar: 'bodega', origen: 'SP.MAN', cubetas: 10, salio: { 'A.R': 120, 'AA.R': 150, 'PIC': 24 } })
  const s = S()
  assert.equal(hay(s, 'SP.MAN', 'bodega'), 0)
  assert.equal(hay(s, 'A.R', 'bodega'), 120)
  assert.equal(s.danados.at(-1)!.huevos, 6)
  assert.equal(s.danados.at(-1)!.motivo, 'Faltaron en el pesaje')
  assert.equal(stockTotal(s, { lote: 'N' }), 5 * 30 + 120 + 150 + 24)
})

prueba('mover y vender salen del lote más antiguo', () => {
  ev('mover', { de: 'bodega', a: 'local', items: { 'AA.R': 12 * 30 } })
  let s = S()
  assert.equal(hay(s, 'AA.R', 'local'), 360)
  assert.equal(s.stock['R|local|AA.R'], 300) // 10 cubetas del lote rojo
  assert.equal(s.stock['N|local|AA.R'], 60)
  ev('venta.registrar', { tipo: 'tienda', lugar: 'local', pago: 'efectivo', total: 50000, lineas: [{ item: 'AA.R', huevos: 60, total: 32000 }, { item: 'AA.R', huevos: 30, total: 18000 }] })
  s = S()
  assert.equal(hay(s, 'AA.R', 'local'), 270)
  assert.equal(s.ventas.length, 1)
})

prueba('anular devuelve los huevos a su lote', () => {
  const id = ev('venta.registrar', { tipo: 'tienda', lugar: 'local', pago: 'efectivo', total: 16500, lineas: [{ item: 'AA.R', huevos: 30, total: 16500 }] })
  assert.equal(hay(S(), 'AA.R', 'local'), 240)
  ev('anular', { ref: id })
  const s = S()
  assert.equal(hay(s, 'AA.R', 'local'), 270)
  assert.equal(s.ventas.find((v) => v.id === id)!.anulada, true)
})

prueba('viaje: cargar, contar, cambiar la cuenta y cerrar con dinero después', () => {
  ev('carro.cargar', { viajeId: 'v1', fecha: '2026-12-19', items: { 'A.R': 60, 'AA.R': 90 } })
  let s = S()
  assert.equal(hay(s, 'A.R', 'carro'), 60)
  assert.equal(hay(s, 'A.R', 'bodega'), 60)
  ev('viaje.volvio', { viajeId: 'v1', vuelve: { 'A.R': { huevos: 30, lugar: 'bodega' }, 'AA.R': { huevos: 30, lugar: 'local' } } })
  s = S()
  assert.equal(s.viajes.v1.estado, 'contado')
  assert.equal(hay(s, 'A.R', 'carro'), 0)
  assert.equal(hay(s, 'A.R', 'bodega'), 90)
  assert.deepEqual(vendidoViaje(s.viajes.v1), { 'A.R': 30, 'AA.R': 60 })
  // lo cuentan otra vez distinto
  ev('viaje.volvio', { viajeId: 'v1', vuelve: { 'A.R': { huevos: 60, lugar: 'bodega' }, 'AA.R': { huevos: 30, lugar: 'local' } } })
  s = S()
  assert.equal(hay(s, 'A.R', 'bodega'), 120)
  assert.equal(hay(s, 'AA.R', 'local'), 300)
  assert.deepEqual(vendidoViaje(s.viajes.v1), { 'AA.R': 60 })
  assert.equal(s.ventas.filter((v) => v.tipo === 'novaterra').length, 0, 'todavía no hay venta')
  ev('viaje.dinero', { viajeId: 'v1', efectivo: 20000, transferencias: [{ banco: 'Nequi', valor: 12000 }], precios: { 'AA.R': 16500 }, cerrar: false })
  assert.equal(S().viajes.v1.estado, 'contado')
  ev('viaje.dinero', { viajeId: 'v1', efectivo: 20000, transferencias: [{ banco: 'Nequi', valor: 12000 }], precios: { 'AA.R': 16500 }, total: 32000, cerrar: true })
  s = S()
  assert.equal(s.viajes.v1.estado, 'cerrado')
  assert.equal(s.ventas.filter((v) => v.tipo === 'novaterra')[0].total, 32000)
})

prueba('lote: se cierra, lo que queda es dañado, y se puede reabrir', () => {
  const antes = sobrantesLote(S(), 'R').reduce((a, b) => a + b.huevos, 0)
  assert.ok(antes > 0)
  const id = ev('lote.cerrar', { lote: 'R' })
  let s = S()
  assert.equal(s.lotes.R.abierto, false)
  assert.equal(stockTotal(s, { lote: 'R' }), 0)
  assert.equal(s.danados.filter((d) => d.motivo.startsWith('Quedaban')).reduce((a, d) => a + d.huevos, 0), antes)
  ev('lote.reabrir', { lote: 'R' })
  s = S()
  assert.equal(s.lotes.R.abierto, true)
  assert.equal(stockTotal(s, { lote: 'R' }), antes)
  assert.equal(s.danados.filter((d) => d.motivo.startsWith('Quedaban')).length, 0)
  void id
})

prueba('caja: apertura + ventas en efectivo − gastos de la caja', () => {
  const dia = diaDe(T0)
  ev('caja.abrir', { fecha: dia, efectivo: 150000 })
  ev('gasto.registrar', { tipo: 'variable', categoria: 'Empaques', valor: 38000, pago: 'efectivo', deCaja: true, fecha: dia })
  ev('gasto.registrar', { tipo: 'variable', categoria: 'Gasolina', valor: 60000, pago: 'transferencia', banco: 'Bancolombia', deCaja: true, fecha: dia })
  ev('venta.registrar', { tipo: 'tienda', lugar: 'local', pago: 'transferencia', banco: 'Nequi', total: 10000, lineas: [{ item: 'AA.R', huevos: 30, total: 10000 }] })
  const c = resumenCaja(S(), dia)
  assert.equal(c.apertura, 150000)
  assert.equal(c.ventasEfectivo, 50000) // la venta anulada no cuenta
  assert.equal(c.gastosEfectivo, 38000)
  assert.equal(c.esperado, 150000 + 50000 - 38000)
  assert.equal(c.porBanco.Nequi, 10000)
  ev('caja.cerrar', { fecha: dia, contado: 161000, esperado: c.esperado, quedaManana: 150000 })
  assert.equal(S().caja[dia].cerrada!.diferencia, -1000)
})

prueba('gastos: empresa (fijos + variables) + personal = total del mes', () => {
  ev('fijo.guardar', { id: 'arr', nombre: 'Arriendo', valor: 1200000 })
  ev('gasto.registrar', { tipo: 'fijo', categoria: 'Arriendo', valor: 1200000, pago: 'transferencia', fecha: '2026-12-05', fijoId: 'arr' })
  ev('gasto.registrar', { tipo: 'personal', categoria: 'Mercado', persona: 'Ana', valor: 260000, pago: 'efectivo', fecha: '2026-12-14' })
  ev('gasto.registrar', { tipo: 'personal', categoria: 'Mercado', persona: 'David', valor: 200000, pago: 'efectivo', fecha: '2026-12-13' })
  const g = resumenGastos(S(), '2026-12')
  assert.equal(g.fijos, 1200000)
  assert.equal(g.variables, 38000 + 60000)
  assert.equal(g.empresa, g.fijos + g.variables)
  assert.equal(g.personal, 460000)
  assert.equal(g.total, g.empresa + g.personal)
  assert.deepEqual(g.porPersona, { Ana: 260000, David: 200000 })
  assert.equal(fijosDelMes(S(), '2026-12')[0].pagado, true)
  assert.equal(fijosDelMes(S(), '2027-01')[0].pagado, false)
})

prueba('textos', () => {
  assert.equal(cubetasTexto(75), '2 cubetas y 15 huevos')
  assert.equal(cubetasTexto(30), '1 cubeta')
  assert.equal(diaDe(Date.UTC(2026, 11, 19, 3, 0)), '2026-12-18') // 10 p. m. en Colombia
})
console.log('\nTodo bien:', log.length, 'registros')
