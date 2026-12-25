// Pruebas del motor del inventario: `node scripts/probar-motor.mts`
import assert from 'node:assert/strict'
import { construir, resumenCaja, resumenGastos, resumenInventario, fijosDelMes, hay, vendidoViaje, stockTotal, sobrantesLote, diaDe, cubetasTexto, CUBETA, cajaAhora, infoLote, contenidoCarga, vamos, siguienteViaje, turnoAbierto, existencias, sePuedeAnular, enCaja, todosRetiros, type Registro } from '../src/admin/sistema/motor.ts'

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
  ev('entrada.registrar', { lote: 'R', lugar: 'negocio', items: { 'AA.R': 10, 'A.D': 4 } })
  ev('entrada.registrar', { lote: 'N', lugar: 'negocio', items: { 'AA.R': 5, 'SP.MAN': 10 } }, 60 * 24)
  const s = S()
  assert.equal(hay(s, 'AA.R', 'negocio'), 15 * CUBETA)
  assert.equal(s.lotes.R.abierto, true)
  const r = resumenInventario(s)
  assert.equal(r.porPesar, 10 * CUBETA)
  assert.equal(r.pesadas, 19 * CUBETA)
  assert.equal(r.total, 29 * CUBETA)
})

prueba('pesaje: lo que falta pasa solo a dañados', () => {
  ev('pesaje.registrar', { lote: 'N', lugar: 'negocio', origen: 'SP.MAN', cubetas: 10, salio: { 'A.R': 120, 'AA.R': 150, 'PIC': 24 } })
  const s = S()
  assert.equal(hay(s, 'SP.MAN', 'negocio'), 0)
  assert.equal(hay(s, 'A.R', 'negocio'), 120)
  assert.equal(s.danados.at(-1)!.huevos, 6)
  assert.equal(s.danados.at(-1)!.motivo, 'Faltaron en el pesaje')
  assert.equal(stockTotal(s, { lote: 'N' }), 5 * 30 + 120 + 150 + 24)
})

prueba('vender sale del lote más antiguo y sigue con el siguiente', () => {
  const grande = ev('venta.registrar', { tipo: 'mayor', lugar: 'negocio', pago: 'transferencia', total: 60000, lineas: [{ item: 'AA.R', huevos: 12 * 30, total: 60000 }] })
  let s = S()
  assert.equal(hay(s, 'AA.R', 'negocio'), 240)
  assert.equal(s.stock['R|negocio|AA.R'], undefined) // las 10 cubetas del lote rojo
  assert.equal(s.stock['N|negocio|AA.R'], 240) // y 2 del negro
  assert.deepEqual(s.ventas[0].salidas.map((x) => [x.lote, x.huevos, x.total]), [['R', 300, 50000], ['N', 60, 10000]])
  ev('anular', { ref: grande })
  ev('venta.registrar', { tipo: 'tienda', lugar: 'negocio', pago: 'efectivo', total: 50000, lineas: [{ item: 'AA.R', huevos: 60, total: 32000 }, { item: 'AA.R', huevos: 30, total: 18000 }] })
  s = S()
  assert.equal(hay(s, 'AA.R', 'negocio'), 510)
  assert.equal(s.stock['R|negocio|AA.R'], 210)
  assert.equal(s.ventas.filter((v) => !v.anulada).length, 1)
})

prueba('anular devuelve los huevos a su lote', () => {
  const id = ev('venta.registrar', { tipo: 'tienda', lugar: 'negocio', pago: 'efectivo', total: 16500, lineas: [{ item: 'AA.R', huevos: 30, total: 16500 }] })
  assert.equal(hay(S(), 'AA.R', 'negocio'), 480)
  ev('anular', { ref: id })
  const s = S()
  assert.equal(hay(s, 'AA.R', 'negocio'), 510)
  assert.equal(s.stock['R|negocio|AA.R'], 210)
  assert.equal(s.ventas.find((v) => v.id === id)!.anulada, true)
})

prueba('viaje: cargar, contar, cambiar la cuenta y cerrar con dinero después', () => {
  ev('carro.cargar', { viajeId: 'v1', fecha: '2026-12-19', lugar: 'negocio', items: { 'A.R': 60, 'AA.R': 90 } })
  let s = S()
  assert.equal(hay(s, 'A.R', 'carro'), 60)
  assert.equal(hay(s, 'A.R', 'negocio'), 60)
  ev('viaje.volvio', { viajeId: 'v1', vuelve: { 'A.R': { huevos: 30, lugar: 'negocio' }, 'AA.R': { huevos: 30, lugar: 'negocio' } } })
  s = S()
  assert.equal(s.viajes.v1.estado, 'contado')
  assert.equal(hay(s, 'A.R', 'carro'), 0)
  assert.equal(hay(s, 'A.R', 'negocio'), 90)
  assert.deepEqual(vendidoViaje(s.viajes.v1), { 'A.R': 30, 'AA.R': 60 })
  // lo cuentan otra vez distinto
  ev('viaje.volvio', { viajeId: 'v1', vuelve: { 'A.R': { huevos: 60, lugar: 'negocio' }, 'AA.R': { huevos: 30, lugar: 'negocio' } } })
  s = S()
  assert.equal(hay(s, 'A.R', 'negocio'), 120)
  assert.equal(hay(s, 'AA.R', 'negocio'), 450)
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
  ev('venta.registrar', { tipo: 'tienda', lugar: 'negocio', pago: 'transferencia', banco: 'Nequi', total: 10000, lineas: [{ item: 'AA.R', huevos: 30, total: 10000 }] })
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
const cuadra = (s: ReturnType<typeof construir>, id: string) => { const l = infoLote(s, id); assert.equal(l.llegaron, l.vendidas + l.carro + l.queda + l.danados, 'el lote cuadra'); return l }

prueba('caja: se abre y se cierra varias veces el mismo día', aparte((ev, S) => {
  const dia = '2026-12-18'
  ev('entrada.registrar', { lote: 'R', lugar: 'negocio', items: { 'AA.R': 10 } })
  ev('caja.abrir', { fecha: dia, efectivo: 100000, plata: { b: { 50000: 2 }, m: 0 } })
  ev('venta.registrar', { tipo: 'tienda', lugar: 'negocio', pago: 'efectivo', total: 32000, lineas: [{ item: 'AA.R', huevos: 60, total: 32000 }] })
  ev('gasto.registrar', { tipo: 'caja', categoria: 'Aseo', valor: 12000, pago: 'efectivo', fecha: dia })
  assert.equal(cajaAhora(S()).debe, 120000)
  ev('caja.cerrar', { fecha: dia, contado: 120000, esperado: 120000, quedaManana: 120000, rato: true, plata: { b: { 50000: 2, 20000: 1 }, m: 0 } })
  assert.equal(turnoAbierto(S()), undefined)
  ev('caja.abrir', { fecha: dia, efectivo: 120000 })
  let c = cajaAhora(S())
  assert.equal(c.debe, 120000, 'la segunda vez no repite lo de antes')
  ev('venta.registrar', { tipo: 'tienda', lugar: 'negocio', pago: 'efectivo', total: 16500, lineas: [{ item: 'AA.R', huevos: 30, total: 16500 }] })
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
  ev('entrada.registrar', { lote: 'R', lugar: 'negocio', items: { 'AA.R': 2 } })
  ev('entrada.registrar', { lote: 'N', lugar: 'negocio', items: { 'AA.R': 10, 'SP.MAN': 4, 'CM': 2 } })
  ev('pesaje.registrar', { lote: 'N', lugar: 'negocio', origen: 'SP.MAN', cubetas: 4, salio: { 'A.R': 80, PIC: 30 } })
  ev('venta.registrar', { tipo: 'mayor', lugar: 'negocio', pago: 'efectivo', total: 60001, lineas: [{ item: 'AA.R', huevos: 120, total: 60001 }] })
  ev('carro.cargar', { viajeId: 'v', fecha: '2026-12-18', items: { 'AA.R': 90 } })
  ev('danado.registrar', { item: 'A.R', huevos: 5, lugar: 'negocio', motivo: 'Quebrados' })
  ev('picado.registrar', { item: 'CM', huevos: 4, lugar: 'negocio' })
  let s = S()
  assert.equal(cuadra(s, 'R').vendidas, 60)
  let n = cuadra(s, 'N')
  assert.equal(n.vendidas, 60); assert.equal(n.carro, 90); assert.equal(n.danados, 10 + 5); assert.equal(n.picados, 34)
  assert.equal(infoLote(s, 'R').plata + n.plata, 60001, 'no se pierde ni un peso')
  assert.equal(hay(s, 'CP', 'negocio'), 4)
  ev('viaje.volvio', { viajeId: 'v', vuelve: { 'AA.R': { huevos: 30, lugar: 'negocio' } } })
  const fin = ev('viaje.dinero', { viajeId: 'v', efectivo: 33000, transferencias: [], valores: { 'AA.R': 32000 }, precios: {}, total: 33000, cerrar: true })
  n = cuadra(S(), 'N')
  assert.equal(n.canal.domicilio, 60); assert.equal(n.queda, 30 + 5 * 30 + 75 + 30 + 60); assert.equal(n.plata, 30000 + 33000)
  ev('anular', { ref: fin })
  assert.equal(S().viajes.v.estado, 'contado')
  ev('lote.cerrar', { lote: 'N' })
  cuadra(S(), 'N')
  ev('entrada.registrar', { lote: 'N', lugar: 'negocio', items: { 'B.R': 3 } })
  s = S()
  assert.equal(cuadra(s, 'N').llegaron, 90, 'el color se vuelve a usar desde cero')
  const p = infoLote(s, 'N', s.lotesPasados[0])
  assert.equal(p.llegaron, 16 * 30); assert.equal(p.llegaron, p.vendidas + p.danados)
}))

prueba('carga: se guarda, se edita, sale y se puede deshacer', aparte((ev, S) => {
  ev('entrada.registrar', { lote: 'R', lugar: 'negocio', items: { 'AA.R': 10, 'A.R': 5 } })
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
  assert.equal(s.cargas.g.estado, 'guardada'); assert.equal(hay(s, 'AA.R', 'negocio'), 300); assert.equal(s.viajes.v, undefined)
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
  ev('entrada.registrar', { lote: 'R', lugar: 'negocio', items: { 'A.R': 3 } })
  ev('venta.registrar', { tipo: 'tienda', lugar: 'negocio', pago: 'efectivo', total: 14500, lineas: [{ item: 'A.R', huevos: 30, unit: 14500, normal: 15500, total: 14500 }], cambio: { razon: 'Cliente frecuente' } }, 'venta-1')
  let s = S()
  assert.match(s.movimientos[0].detalle, /cliente frecuente, A rojo de \$.15\.500 a \$.14\.500/)
  ev('anular', { cid: 'venta-1' })
  s = S()
  assert.equal(s.ventas[0].anulada, true); assert.equal(hay(s, 'A.R', 'negocio'), 90)
}))

// ─── Registros de cuando el inventario se dividía en bodega y local ─────────

type Est = ReturnType<typeof construir>
/** Ninguna cantidad quedó guardada en un lugar que ya no existe. */
const sinLugaresViejos = (s: Est) => assert.deepEqual(Object.keys(s.stock).filter((k) => !/^[RNV]\|(negocio|carro)\|/.test(k)), [])
const sinPalabrasViejas = (s: Est) => assert.deepEqual(s.movimientos.map((m) => `${m.titulo}. ${m.detalle}`).filter((t) => /bodega|local\b/i.test(t)), [])

prueba('registros viejos: bodega, local o sin lugar se leen como «negocio»', aparte((ev, S) => {
  ev('entrada.registrar', { lote: 'R', lugar: 'bodega', items: { 'AA.R': 10, 'SP.MAN': 2 } })
  ev('entrada.registrar', { lote: 'R', lugar: 'local', items: { 'AA.R': 4 } })
  ev('entrada.registrar', { lote: 'R', items: { 'AA.R': 1 } })
  assert.equal(hay(S(), 'AA.R', 'negocio'), 15 * 30)
  ev('pesaje.registrar', { lote: 'R', lugar: 'bodega', origen: 'SP.MAN', cubetas: 2, salio: { 'A.R': 58 } })
  assert.equal(hay(S(), 'A.R', 'negocio'), 58); assert.equal(hay(S(), 'SP.MAN', 'negocio'), 0)
  for (const lugar of [{ lugar: 'bodega' }, { lugar: 'local' }, {}]) ev('venta.registrar', { tipo: 'mayor', ...lugar, pago: 'efectivo', total: 16000, lineas: [{ item: 'AA.R', huevos: 30, total: 16000 }] })
  ev('picado.registrar', { item: 'AA.R', huevos: 4, lugar: 'local' }); ev('picado.registrar', { item: 'AA.R', huevos: 2 })
  ev('danado.registrar', { item: 'AA.R', huevos: 5, lugar: 'local', motivo: 'Quebrados' }); ev('danado.registrar', { item: 'AA.R', huevos: 1, motivo: 'Quebrados' })
  const s = S()
  assert.equal(hay(s, 'AA.R', 'negocio'), 15 * 30 - 90 - 6 - 6); assert.equal(hay(s, 'PIC', 'negocio'), 6)
  assert.deepEqual(s.ventas.map((v) => v.lugar), ['negocio', 'negocio', 'negocio'])
  assert.deepEqual(existencias(s, 'negocio'), { 'AA.R': 348, 'A.R': 58, PIC: 6 })
  cuadra(s, 'R'); sinLugaresViejos(s); sinPalabrasViejas(s)
}))

prueba('viaje viejo: carga sin lugar y vuelve una parte a cada sitio', aparte((ev, S) => {
  ev('entrada.registrar', { lote: 'R', lugar: 'bodega', items: { 'AA.R': 10, 'A.R': 10 } })
  ev('carro.cargar', { viajeId: 'v', fecha: '2026-12-18', items: { 'AA.R': 120, 'A.R': 90 } })
  assert.equal(hay(S(), 'AA.R', 'negocio'), 180); assert.equal(hay(S(), 'AA.R', 'carro'), 120)
  ev('viaje.volvio', { viajeId: 'v', vuelve: { 'AA.R': { huevos: 60, lugar: 'local' }, 'A.R': { huevos: 30, lugar: 'bodega' } } })
  let s = S()
  assert.equal(hay(s, 'AA.R', 'negocio'), 240); assert.equal(hay(s, 'A.R', 'negocio'), 240); assert.equal(stockTotal(s, { lugar: 'carro' }), 0)
  assert.deepEqual(s.viajes.v.volvio, { 'AA.R': { huevos: 60 }, 'A.R': { huevos: 30 } })
  // Un celular sin actualizar lo cuenta otra vez, y otro ya actualizado lo corrige.
  ev('viaje.volvio', { viajeId: 'v', vuelve: { 'AA.R': { huevos: 90, lugar: 'bodega' } } })
  ev('viaje.volvio', { viajeId: 'v', vuelve: { 'AA.R': { huevos: 30, lugar: 'negocio' } } })
  s = S()
  assert.equal(hay(s, 'AA.R', 'negocio'), 210); assert.equal(hay(s, 'A.R', 'negocio'), 210)
  assert.deepEqual(vendidoViaje(s.viajes.v), { 'AA.R': 90, 'A.R': 90 })
  cuadra(s, 'R'); sinLugaresViejos(s)
}))

prueba('mover de antes: queda en el historial, no cambia el inventario y no se anula', aparte((ev, S) => {
  ev('entrada.registrar', { lote: 'R', lugar: 'bodega', items: { 'AA.R': 10 } })
  const antes = { ...S().stock }
  const id = ev('mover', { de: 'bodega', a: 'local', items: { 'AA.R': 150 } }, 'm1')
  let s = S()
  assert.deepEqual(s.stock, antes); sinPalabrasViejas(s)
  const m = s.movimientos.find((x) => x.id === id)!
  assert.match(m.detalle, /5 cubetas AA rojo/); assert.match(m.detalle, /no cambia el inventario/)
  assert.equal(sePuedeAnular(m), false)
  // Un celular sin actualizar todavía puede mover o anular ese registro: se acepta y tampoco cambia nada.
  ev('mover', { de: 'local', a: 'bodega', items: { 'AA.R': 900 } })
  ev('anular', { cid: 'm1' })
  s = S()
  assert.deepEqual(s.stock, antes); assert.equal(s.movimientos.find((x) => x.id === id)!.anulado, true)
  cuadra(s, 'R')
}))

// El lote rojo se pasó al local y desde la bodega se vendió el negro: al cerrar el rojo se pierde lo suyo.
const repartido = (ev: (tipo: string, datos: any) => number) => {
  ev('entrada.registrar', { lote: 'R', lugar: 'bodega', items: { 'AA.R': 2 } })
  ev('entrada.registrar', { lote: 'N', lugar: 'bodega', items: { 'AA.R': 3 } })
  ev('mover', { de: 'bodega', a: 'local', items: { 'AA.R': 60 } })
}
prueba('lo vendido antes sigue saliendo de su lote, y cerrar el lote da lo mismo que antes', aparte((ev, S) => {
  repartido(ev)
  ev('venta.registrar', { tipo: 'mayor', lugar: 'bodega', pago: 'efectivo', total: 30000, lineas: [{ item: 'AA.R', huevos: 60, total: 30000 }] })
  assert.deepEqual(S().ventas[0].salidas.map((x) => x.lote), ['N'])
  const cierre = ev('lote.cerrar', { lote: 'R' })
  let s = S()
  assert.equal(s.danados.reduce((a, d) => a + d.huevos, 0), 60); assert.equal(hay(s, 'AA.R', 'negocio'), 30)
  ev('lote.reabrir', { lote: 'R' })
  s = S()
  assert.equal(hay(s, 'AA.R', 'negocio'), 90); assert.equal(s.stock['R|negocio|AA.R'], 60)
  ev('venta.registrar', { tipo: 'tienda', lugar: 'local', pago: 'efectivo', total: 16000, lineas: [{ item: 'AA.R', huevos: 30, total: 16000 }] })
  assert.deepEqual(S().ventas[1].salidas.map((x) => x.lote), ['R'], 'reabrir también devuelve de dónde era')
  void cierre
}))

prueba('lo nuevo sale del lote más antiguo, y un celular viejo que envía tarde no descuadra', aparte((ev, S) => {
  repartido(ev)
  ev('venta.registrar', { tipo: 'tienda', lugar: 'negocio', pago: 'efectivo', total: 32000, lineas: [{ item: 'AA.R', huevos: 60, total: 32000 }] })
  assert.deepEqual(S().ventas[0].salidas.map((x) => x.lote), ['R'])
  ev('entrada.registrar', { lote: 'V', lugar: 'negocio', items: { 'AA.R': 1 } })
  // Para ese celular el local tenía 60: ya no están, así que sale de lo que hay en el negocio y nada queda en negativo.
  ev('venta.registrar', { tipo: 'tienda', lugar: 'local', pago: 'efectivo', total: 48000, lineas: [{ item: 'AA.R', huevos: 90, total: 48000 }] })
  const s = S()
  assert.equal(hay(s, 'AA.R', 'negocio'), 30); assert.ok(Object.values(s.stock).every((h) => h > 0))
  for (const l of ['R', 'N', 'V']) cuadra(s, l)
  sinLugaresViejos(s)
}))

prueba('si se vendió antes de anotar lo que llegó, todas las cuentas dicen lo mismo', aparte((ev, S) => {
  ev('entrada.registrar', { lote: 'R', lugar: 'bodega', items: { 'AA.R': 1, 'B.R': 1 } })
  ev('venta.registrar', { tipo: 'tienda', lugar: 'local', pago: 'efectivo', total: 48000, lineas: [{ item: 'AA.R', huevos: 90, total: 48000 }] })
  assert.equal(hay(S(), 'AA.R', 'negocio'), -60)
  ev('entrada.registrar', { lote: 'N', lugar: 'negocio', items: { 'AA.R': 10 } })
  const s = S()
  assert.equal(hay(s, 'AA.R', 'negocio'), 240)
  assert.deepEqual(Object.entries(existencias(s, 'negocio')), [['B.R', 30], ['AA.R', 240]])
  assert.equal(resumenInventario(s).total, 270)
}))

prueba('caja: un conteo viejo era solo de la tienda, no toca el inventario ni se compara con todo', aparte((ev, S) => {
  const dia = '2026-12-18'
  ev('entrada.registrar', { lote: 'R', lugar: 'bodega', items: { 'AA.R': 10 } })
  ev('mover', { de: 'bodega', a: 'local', items: { 'AA.R': 60 } })
  const antes = { ...S().stock }
  ev('caja.abrir', { fecha: dia, efectivo: 100000, huevos: { 'AA.R': 60 } })
  ev('caja.cerrar', { fecha: dia, contado: 100000, esperado: 100000, quedaManana: 100000, huevos: { 'AA.R': 30 }, huevosDebe: 60 })
  let s = S()
  assert.deepEqual(s.stock, antes, 'contar 2 cubetas en la tienda no borra las otras 8')
  assert.equal(s.turnos[0].completo, false); assert.equal(s.turnos[0].cierre!.completo, false)
  ev('caja.abrir', { fecha: dia, efectivo: 100000, huevos: { 'AA.R': 300 }, cuenta: 'negocio' })
  ev('caja.cerrar', { fecha: dia, contado: 100000, esperado: 100000, quedaManana: 100000, huevos: { 'AA.R': 270 }, huevosDebe: 300, cuenta: 'negocio' })
  s = S()
  assert.equal(s.turnos[1].completo, true); assert.equal(s.turnos[1].cierre!.completo, true); assert.equal(s.turnos[1].cierre!.huevosDebe, 300)
  assert.deepEqual(s.stock, antes, 'el conteo nuevo tampoco cambia el inventario: queda anotado')
  sinPalabrasViejas(s)
}))

prueba('retiros: con la caja abierta o cerrada, con quién y cuándo, y no son gastos', () => {
  const l: Registro[] = [], S = () => construir(l)
  const ev = (tipo: string, datos: any, min = l.length, por = 'ana@nidus.co') => { l.push({ id: l.length + 1, tipo, datos, por, en: T0 + min * 60_000 }); return l.length }
  const dia = '2026-12-18', L = 'laura@nidus.co'
  ev('caja.abrir', { fecha: dia, efectivo: 100000 })
  ev('gasto.registrar', { tipo: 'caja', categoria: 'Aseo', valor: 10000, pago: 'efectivo', fecha: dia })
  const r1 = ev('caja.retirar', { fecha: dia, valor: 40000, motivo: 'Ganancias', nota: 'Se lo llevó David' }, 5, L)
  let s = S()
  assert.equal(cajaAhora(s).debe, 50000); assert.equal(cajaAhora(s).retirado, 40000); assert.equal(enCaja(s), 50000)
  assert.equal(resumenGastos(s, '2026-12').total, 10000, 'un retiro no es un gasto')
  assert.equal(resumenCaja(s, dia).gastosEfectivo, 10000)
  const [x] = todosRetiros(s)
  assert.equal(x.por, L); assert.equal(x.en, T0 + 5 * 60_000); assert.equal(x.nota, 'Se lo llevó David')
  assert.equal(s.movimientos[0].monto, -40000); assert.ok(sePuedeAnular(s.movimientos[0]))
  // Se cierra sacando 20.000 más: también queda en la lista de retiros.
  ev('caja.cerrar', { fecha: dia, contado: 50000, esperado: 50000, quedaManana: 30000 }, 60)
  s = S()
  assert.equal(enCaja(s), 30000); assert.deepEqual(todosRetiros(s).map((y) => [y.valor, !!y.alCerrar]), [[20000, true], [40000, false]])
  // Cerrada también se puede retirar, y al abrir debe haber lo que quedó de verdad.
  const r2 = ev('caja.retirar', { fecha: dia, valor: 25000, motivo: 'Llevar al banco' }, 70)
  assert.equal(enCaja(S()), 5000); assert.equal(S().turnos[0].cierre!.queda, 30000, 'el cierre no se cambia')
  // Anular devuelve el dinero y deja escrito quién lo anuló.
  ev('anular', { ref: r2 }, 80, L)
  s = S()
  assert.equal(enCaja(s), 30000); assert.deepEqual(todosRetiros(s).find((y) => y.id === r2)!.anulado, { por: L, en: T0 + 80 * 60_000 })
  ev('caja.retirar', { fecha: dia, valor: 25000, motivo: 'Ganancias' }, 90)
  ev('caja.abrir', { fecha: dia, efectivo: 5000 }, 100)
  assert.equal(enCaja(S()), 5000, 'lo retirado con la caja cerrada no se resta dos veces')
  // Un retiro anulado del turno anterior no toca la caja nueva; uno sin valor no se guarda; uno que llegó tarde dice cuándo se hizo.
  ev('anular', { ref: r1 }, 110); ev('caja.retirar', { fecha: dia, valor: 0, motivo: 'Ganancias' }, 111)
  assert.equal(enCaja(S()), 5000); assert.equal(S().retiros.length, 3)
  ev('caja.retirar', { fecha: dia, valor: 1000, motivo: 'Ganancias', hecho: T0 + 112 * 60_000 }, 300)
  assert.equal(S().retiros[3].hecho, T0 + 112 * 60_000); assert.equal(S().retiros[3].en, T0 + 300 * 60_000)
})

prueba('textos', () => {
  assert.equal(cubetasTexto(75), '2 cubetas y 15 huevos')
  assert.equal(cubetasTexto(30), '1 cubeta')
  assert.equal(diaDe(Date.UTC(2026, 11, 19, 3, 0)), '2026-12-18') // 10 p. m. en Colombia
})
console.log('\nTodo bien:', log.length, 'registros')
