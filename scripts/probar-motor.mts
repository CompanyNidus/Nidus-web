// Pruebas del motor del inventario: `node scripts/probar-motor.mts`
import assert from 'node:assert/strict'
import { construir, resumenCaja, resumenGastos, resumenInventario, fijosDelMes, hay, vendidoViaje, stockTotal, sobrantesLote, diaDe, cubetasTexto, CUBETA, cajaAhora, infoLote, contenidoCarga, vamos, siguienteViaje, turnoAbierto, type Registro } from '../src/admin/sistema/motor.ts'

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

prueba('gastos: caja + empresa (fijos + variables) + personal = total del mes', () => {
  ev('fijo.guardar', { id: 'arr', nombre: 'Arriendo', valor: 1200000 })
  ev('gasto.registrar', { tipo: 'fijo', categoria: 'Arriendo', valor: 1200000, pago: 'transferencia', fecha: '2026-12-05', fijoId: 'arr' })
  ev('gasto.registrar', { tipo: 'personal', categoria: 'Mercado', persona: 'Ana', valor: 260000, pago: 'efectivo', fecha: '2026-12-14' })
  ev('gasto.registrar', { tipo: 'personal', categoria: 'Mercado', persona: 'David', valor: 200000, pago: 'efectivo', fecha: '2026-12-13' })
  const g = resumenGastos(S(), '2026-12')
  assert.equal(g.fijos, 1200000)
  assert.equal(g.caja, 38000) // los de la caja van aparte
  assert.equal(g.variables, 60000)
  assert.equal(g.empresa, g.fijos + g.variables)
  assert.equal(g.personal, 460000)
  assert.equal(g.total, g.caja + g.empresa + g.personal)
  assert.deepEqual(g.porPersona, { Ana: 260000, David: 200000 })
  assert.equal(fijosDelMes(S(), '2026-12')[0].pagado, true)
  assert.equal(fijosDelMes(S(), '2027-01')[0].pagado, false)
})

// Cada una empieza de cero, con sus propios registros.
const aparte = (f: (ev: (tipo: string, datos: any, cid?: string) => number, S: () => ReturnType<typeof construir>) => void) => () => {
  const l: Registro[] = []
  f((tipo, datos, cid) => { l.push({ id: l.length + 1, cid, tipo, datos, por: 'ana@nidus.co', en: T0 + l.length * 60_000 }); return l.length }, () => construir(l))
}
const cuadra = (s: ReturnType<typeof construir>, id: string) => { const l = infoLote(s, id); assert.equal(l.llegaron, l.vendidas + l.carro + l.bodega + l.local + l.danados, 'el lote cuadra'); return l }

prueba('caja: se abre y se cierra varias veces el mismo día', aparte((ev, S) => {
  const dia = '2026-12-18'
  ev('entrada.registrar', { lote: 'R', lugar: 'local', items: { 'AA.R': 10 } })
  ev('caja.abrir', { fecha: dia, efectivo: 100000, plata: { b: { 50000: 2 }, m: 0 } })
  ev('venta.registrar', { tipo: 'tienda', lugar: 'local', pago: 'efectivo', total: 32000, lineas: [{ item: 'AA.R', huevos: 60, total: 32000 }] })
  ev('gasto.registrar', { tipo: 'caja', categoria: 'Aseo', valor: 12000, pago: 'efectivo', fecha: dia })
  assert.equal(cajaAhora(S()).debe, 120000)
  ev('caja.cerrar', { fecha: dia, contado: 120000, esperado: 120000, quedaManana: 120000, rato: true, plata: { b: { 50000: 2, 20000: 1 }, m: 0 } })
  assert.equal(turnoAbierto(S()), undefined)
  ev('caja.abrir', { fecha: dia, efectivo: 120000 })
  let c = cajaAhora(S())
  assert.equal(c.debe, 120000, 'la segunda vez no repite lo de antes')
  ev('venta.registrar', { tipo: 'tienda', lugar: 'local', pago: 'efectivo', total: 16500, lineas: [{ item: 'AA.R', huevos: 30, total: 16500 }] })
  const cierre = ev('caja.cerrar', { fecha: dia, contado: 136000, esperado: 136500, quedaManana: 36000, plata: { b: { 20000: 1, 10000: 1, 5000: 1 }, m: 1000 } })
  const s = S()
  assert.equal(s.turnos.length, 2)
  assert.equal(s.turnos[1].cierre!.diferencia, -500)
  assert.equal(s.turnos[1].cierre!.sacado, 100000)
  assert.deepEqual(s.turnos[1].cierre!.plata, { b: { 20000: 1, 10000: 1, 5000: 1 }, m: 1000 })
  ev('anular', { ref: cierre })
  c = cajaAhora(S())
  assert.equal(c.debe, 136500, 'deshacer el cierre la deja abierta')
}))

prueba('lote por dentro: llegaron = vendidas + carro + quedan + dañados', aparte((ev, S) => {
  ev('entrada.registrar', { lote: 'R', lugar: 'bodega', items: { 'AA.R': 2 } })
  ev('entrada.registrar', { lote: 'N', lugar: 'bodega', items: { 'AA.R': 10, 'SP.MAN': 4, 'CM': 2 } })
  ev('pesaje.registrar', { lote: 'N', lugar: 'bodega', origen: 'SP.MAN', cubetas: 4, salio: { 'A.R': 80, PIC: 30 } })
  ev('venta.registrar', { tipo: 'mayor', lugar: 'bodega', pago: 'efectivo', total: 60001, lineas: [{ item: 'AA.R', huevos: 120, total: 60001 }] })
  ev('carro.cargar', { viajeId: 'v', fecha: '2026-12-18', items: { 'AA.R': 90 } })
  ev('danado.registrar', { item: 'A.R', huevos: 5, lugar: 'bodega', motivo: 'Quebrados' })
  ev('picado.registrar', { item: 'CM', huevos: 4, lugar: 'bodega' })
  let s = S()
  assert.equal(cuadra(s, 'R').vendidas, 60)
  let n = cuadra(s, 'N')
  assert.equal(n.vendidas, 60); assert.equal(n.carro, 90); assert.equal(n.danados, 10 + 5); assert.equal(n.picados, 34)
  assert.equal(infoLote(s, 'R').plata + n.plata, 60001, 'no se pierde ni un peso')
  assert.equal(hay(s, 'CP', 'bodega'), 4)
  ev('viaje.volvio', { viajeId: 'v', vuelve: { 'AA.R': { huevos: 30, lugar: 'local' } } })
  const fin = ev('viaje.dinero', { viajeId: 'v', efectivo: 33000, transferencias: [], valores: { 'AA.R': 32000 }, precios: {}, total: 33000, cerrar: true })
  n = cuadra(S(), 'N')
  assert.equal(n.canal.domicilio, 60); assert.equal(n.local, 30); assert.equal(n.plata, 30000 + 33000)
  ev('anular', { ref: fin })
  assert.equal(S().viajes.v.estado, 'contado')
  ev('lote.cerrar', { lote: 'N' })
  cuadra(S(), 'N')
  ev('entrada.registrar', { lote: 'N', lugar: 'bodega', items: { 'B.R': 3 } })
  s = S()
  assert.equal(cuadra(s, 'N').llegaron, 90, 'el color se vuelve a usar desde cero')
  const p = infoLote(s, 'N', s.lotesPasados[0])
  assert.equal(p.llegaron, 16 * 30); assert.equal(p.llegaron, p.vendidas + p.danados)
}))

prueba('carga: se guarda, se edita, sale y se puede deshacer', aparte((ev, S) => {
  ev('entrada.registrar', { lote: 'R', lugar: 'bodega', items: { 'AA.R': 10, 'A.R': 5 } })
  ev('cliente.guardar', { id: 'c1', tipo: 'novaterra', nombre: 'Marta' })
  ev('domicilio.guardar', { id: 'd1', clienteId: 'c1', zona: 'novaterra', fecha: '2026-12-22', lineas: [{ item: 'AA.R', cubetas: 2 }] })
  ev('carga.guardar', { id: 'g', fecha: '2026-12-22', pedidos: ['d1'], extras: { 'AA.R': 30, 'A.R': 60 } })
  let s = S()
  assert.deepEqual(contenidoCarga(s, s.cargas.g.pedidos, s.cargas.g.extras).total, { 'AA.R': 90, 'A.R': 60 })
  assert.equal(stockTotal(s, { lugar: 'carro' }), 0, 'guardar no mueve huevos')
  ev('carga.guardar', { id: 'g', fecha: '2026-12-22', pedidos: ['d1'], extras: {} })
  const sale = ev('carro.cargar', { viajeId: 'v', cargaId: 'g', fecha: '2026-12-22', items: { 'AA.R': 60 } })
  ev('viaje.cobro', { viajeId: 'v', domicilioId: 'd1', nombre: 'Marta', pago: 'transferencia', banco: 'Nequi', valor: 32000 })
  s = S()
  assert.equal(s.cargas.g.estado, 'salio'); assert.equal(s.viajes.v.cobros[0].valor, 32000); assert.equal(s.ventas.length, 0)
  ev('anular', { ref: sale })
  s = S()
  assert.equal(s.cargas.g.estado, 'guardada'); assert.equal(hay(s, 'AA.R', 'bodega'), 300); assert.equal(s.viajes.v, undefined)
}))

prueba('días de Novaterra: fijos, sueltos y cancelados con motivo', aparte((ev, S) => {
  ev('destinos.guardar', { destinos: [{ id: 'novaterra', nombre: 'Novaterra', dias: [2, 6], hora: '09:00', activo: true, zona: 'novaterra' }] })
  ev('domicilio.guardar', { id: 'd1', clienteId: 'c1', zona: 'novaterra', fecha: '2026-12-22', lineas: [{ item: 'AA.R', cubetas: 2 }], nota: 'tocar duro' })
  let s = S()
  assert.equal(vamos(s, 'novaterra', '2026-12-22'), true); assert.equal(vamos(s, 'novaterra', '2026-12-24'), false)
  ev('dia.poner', { zona: 'novaterra', fecha: '2026-12-24' })
  assert.equal(siguienteViaje(S(), 'novaterra', '2026-12-22'), '2026-12-24')
  ev('viaje.cancelar_dia', { zona: 'novaterra', fecha: '2026-12-22', motivo: 'El carro se dañó', nuevaFecha: '2026-12-24' })
  s = S()
  assert.equal(vamos(s, 'novaterra', '2026-12-22'), false)
  assert.equal(s.domicilios.d1.estado, 'por_confirmar'); assert.equal(s.domicilios.d1.nota, 'tocar duro')
  ev('domicilio.respuesta', { id: 'd1', respuesta: 'si', nuevaFecha: '2026-12-24' })
  s = S()
  assert.equal(s.domicilios.d1.fecha, '2026-12-24'); assert.equal(s.domicilios.d1.estado, 'pendiente')
}))

prueba('precio cambiado al vender y anular antes de que llegue al servidor', aparte((ev, S) => {
  ev('entrada.registrar', { lote: 'R', lugar: 'local', items: { 'A.R': 3 } })
  ev('venta.registrar', { tipo: 'tienda', lugar: 'local', pago: 'efectivo', total: 14500, lineas: [{ item: 'A.R', huevos: 30, unit: 14500, normal: 15500, total: 14500 }], cambio: { razon: 'Cliente frecuente' } }, 'venta-1')
  let s = S()
  assert.match(s.movimientos[0].detalle, /cliente frecuente, A rojo de \$.15\.500 a \$.14\.500/)
  ev('anular', { cid: 'venta-1' })
  s = S()
  assert.equal(s.ventas[0].anulada, true); assert.equal(hay(s, 'A.R', 'local'), 90)
}))

prueba('textos', () => {
  assert.equal(cubetasTexto(75), '2 cubetas y 15 huevos')
  assert.equal(cubetasTexto(30), '1 cubeta')
  assert.equal(diaDe(Date.UTC(2026, 11, 19, 3, 0)), '2026-12-18') // 10 p. m. en Colombia
})
console.log('\nTodo bien:', log.length, 'registros')
