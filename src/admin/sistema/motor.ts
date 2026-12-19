// Motor del sistema de inventario de Nidus.
//
// Todo lo que pasa en el negocio se guarda como un REGISTRO (evento) con quién lo hizo y cuándo.
// Este archivo convierte esa lista de registros en el estado actual: inventario, lotes, caja,
// gastos, viajes, domicilios y clientes. No usa internet ni React: se puede probar solo.
//
// Los huevos se cuentan SIEMPRE en huevos (una cubeta = 30), así caben cubetas y huevos sueltos.

export const CUBETA = 30
/** Colombia no tiene horario de verano: siempre UTC-5. */
const OFFSET_MS = -5 * 3600_000

// ─── Catálogo fijo de referencias ───────────────────────────────────────────

export type Lugar = 'bodega' | 'local' | 'carro'
export type Lote = 'R' | 'N' | 'V'
export type Color = 'R' | 'D'

export const LOTES: { id: Lote; nombre: string; color: string }[] = [
  { id: 'R', nombre: 'Lote rojo', color: '#E5352D' },
  { id: 'N', nombre: 'Lote negro', color: '#1B1718' },
  { id: 'V', nombre: 'Lote verde', color: '#17975A' },
]
export const loteNombre = (l: string) => LOTES.find((x) => x.id === l)?.nombre ?? l

/** Referencias que se pesan: cada una sale en huevo rojo (R) o decolorado (D). */
export const PESADAS = [
  { id: 'B', nombre: 'B' },
  { id: 'A', nombre: 'A' },
  { id: 'AA', nombre: 'AA' },
  { id: 'EX', nombre: 'Extra' },
  { id: 'JU', nombre: 'Jumbo' },
  { id: 'XJ', nombre: 'Extra-jumbo' },
] as const
export type RefPesada = (typeof PESADAS)[number]['id']

/** Referencias sin color: picado y criollo. */
export const OTRAS = [
  { id: 'PIC', nombre: 'Picado' },
  { id: 'CM', nombre: 'Criollo mediano' },
  { id: 'CG', nombre: 'Criollo grande' },
  { id: 'CP', nombre: 'Criollo picado' },
] as const

/** Cubetas que llegan sin pesar. */
export const SIN_PESAR = [
  { id: 'SP.MAN', nombre: 'Manchado' },
  { id: 'SP.DEC', nombre: 'Decolorado' },
  { id: 'SP.CRI', nombre: 'Criollo sin pesar' },
] as const

export const itemPesado = (ref: string, c: Color) => `${ref}.${c}`
export const esSinPesar = (item: string) => item.startsWith('SP.')

const NOMBRES: Record<string, string> = {}
for (const p of PESADAS) NOMBRES[p.id] = p.nombre
for (const o of OTRAS) NOMBRES[o.id] = o.nombre
for (const s of SIN_PESAR) NOMBRES[s.id] = s.nombre
/** «AA.D» → «AA decolorado» · «PIC» → «Picado». */
export function nombreItem(item: string): string {
  const [ref, c] = item.split('.')
  if (item.startsWith('SP.')) return NOMBRES[item] ?? item
  const base = NOMBRES[ref] ?? ref
  return c ? `${base} ${c === 'R' ? 'rojo' : 'decolorado'}` : base
}
export const refDe = (item: string) => (esSinPesar(item) ? item : item.split('.')[0])
export const colorDe = (item: string): Color | null => {
  const c = item.split('.')[1]
  return !esSinPesar(item) && (c === 'R' || c === 'D') ? c : null
}
/** El Extra-jumbo solo se vende en Novaterra, a clientes autorizados. */
export const soloNovaterra = (item: string) => refDe(item) === 'XJ'

// ─── Registros ──────────────────────────────────────────────────────────────

export type Registro = {
  id: number
  /** Identificador único que crea el celular, para no repetir un registro si se reenvía. */
  cid?: string
  tipo: string
  datos: any
  por: string
  /** Momento exacto (ms desde 1970). */
  en: number
}

// ─── Estado ─────────────────────────────────────────────────────────────────

export type Efecto = { k: string; d: number }
export type LoteEstado = { abierto: boolean; desde: number; cerradoEn?: number }
export type Banco = 'Bancolombia' | 'Nequi' | 'Daviplata'
export const BANCOS: Banco[] = ['Bancolombia', 'Nequi', 'Daviplata']
export type Pago = 'efectivo' | 'transferencia'

export type Linea = { item: string; huevos: number; unit?: number; total: number }
export type Venta = {
  id: number
  tipo: 'mayor' | 'tienda' | 'domicilio' | 'novaterra'
  dia: string
  en: number
  por: string
  clienteId?: string
  lineas: Linea[]
  total: number
  pago: Pago | 'mixto'
  banco?: Banco
  enCaja: boolean
  efectivo: number
  transferencias: { banco: Banco; valor: number }[]
  anulada?: boolean
  lugar?: Lugar
}
export type Gasto = {
  id: number
  tipo: 'fijo' | 'variable' | 'personal'
  categoria: string
  persona?: string
  valor: number
  pago: Pago
  banco?: Banco
  deCaja: boolean
  fecha: string
  nota?: string
  fijoId?: string
  por: string
  en: number
  anulado?: boolean
}
export type Danado = { id: number; item: string; huevos: number; lote?: string; lugar?: string; motivo: string; nota?: string; por: string; en: number; anulado?: boolean }
export type Cliente = {
  id: string
  tipo: 'mayor' | 'novaterra' | 'detal'
  nombre: string
  nit?: string
  tel?: string
  punto?: string
  vivienda?: 'conjunto' | 'casa'
  conjunto?: string
  torre?: string
  apto?: string
  direccion?: string
  barrio?: string
  municipio?: string
  indicaciones?: string
  extraJumbo?: boolean
  precios?: Record<string, number>
  pidioDato?: boolean
}
export type Viaje = {
  id: string
  destino: string
  fecha: string
  cargado: { item: string; lote: string; huevos: number }[]
  /** Lo que volvió: por referencia, cuántos huevos y a dónde. */
  volvio?: Record<string, { huevos: number; lugar: 'bodega' | 'local' }>
  estado: 'abierto' | 'contado' | 'cerrado'
  dinero?: { efectivo: number; transferencias: { banco: Banco; valor: number; nota?: string }[]; promos: Record<string, number>; precios: Record<string, number> }
  total?: number
  por: string
  cargadoEn: number
  volvioEv?: number
}
export type Domicilio = {
  id: string
  clienteId: string
  zona: 'novaterra' | 'detal'
  fecha: string
  hora?: string
  lineas: { item: string; cubetas: number }[]
  total?: number
  estado: 'pendiente' | 'entregado' | 'cancelado' | 'por_confirmar'
  nota?: string
  movidoDe?: string
  por: string
}
export type Destino = { id: string; nombre: string; dias: number[]; hora: string; activo: boolean; zona: 'novaterra' | 'detal' }
export type CajaDia = {
  abierta?: { efectivo: number; por: string; en: number; huevos: Record<string, number> }
  cerrada?: { contado: number; esperado: number; diferencia: number; quedaManana: number; nota?: string; por: string; en: number; billetes?: Record<string, number>; monedas?: number }
}
export type Fijo = { id: string; nombre: string; valor: number; icono?: string; dia?: number }
export type Movimiento = { id: number; en: number; por: string; tipo: string; titulo: string; detalle: string; cantidad?: number; lote?: string; pago?: string; anulado?: boolean; clase: string }

export type Estado = {
  stock: Record<string, number>
  lotes: Record<string, LoteEstado>
  clientes: Record<string, Cliente>
  ventas: Venta[]
  gastos: Gasto[]
  danados: Danado[]
  viajes: Record<string, Viaje>
  domicilios: Record<string, Domicilio>
  destinos: Destino[]
  caja: Record<string, CajaDia>
  fijos: Fijo[]
  tope: number
  preciosMayor: Record<string, number>
  agotadoMayor: Record<string, boolean>
  preciosDetal: Record<string, number>
  nombres: Record<string, string>
  personas: string[]
  movimientos: Movimiento[]
  efectos: Record<number, Efecto[]>
  /** Cierres de lote, para poder reabrirlos. */
  cierres: Record<number, { lote: string; sobrantes: { item: string; lugar: string; huevos: number }[]; danados: number[] }>
  ultimoCierreLote: Record<string, number>
  anulados: Set<number>
  cancelados: Record<string, { motivo: string; nueva: string }>
  ultimoId: number
}

export function estadoInicial(): Estado {
  return {
    stock: {}, lotes: {}, clientes: {}, ventas: [], gastos: [], danados: [], viajes: {}, domicilios: {}, destinos: [], caja: {},
    fijos: [], tope: 0, preciosMayor: {}, agotadoMayor: {}, preciosDetal: {}, nombres: {}, personas: ['Ana', 'David'], movimientos: [],
    efectos: {}, cierres: {}, ultimoCierreLote: {}, anulados: new Set(), cancelados: {}, ultimoId: 0,
  }
}

// ─── Fechas ─────────────────────────────────────────────────────────────────

const pad = (n: number) => String(n).padStart(2, '0')
/** Día del negocio (hora de Colombia) como AAAA-MM-DD. */
export function diaDe(ms: number): string {
  const d = new Date(ms + OFFSET_MS)
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`
}
export const mesDe = (dia: string) => dia.slice(0, 7)
export const hoy = (ahora = Date.now()) => diaDe(ahora)
/** Día de la semana de una fecha AAAA-MM-DD: 0 = domingo. */
export const diaSemana = (dia: string) => new Date(`${dia}T12:00:00Z`).getUTCDay()
export function sumarDias(dia: string, n: number): string {
  const d = new Date(`${dia}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`
}

// ─── Inventario ─────────────────────────────────────────────────────────────

const clave = (lote: string, lugar: string, item: string) => `${lote}|${lugar}|${item}`
const partir = (k: string) => {
  const [lote, lugar, ...resto] = k.split('|')
  return { lote, lugar, item: resto.join('|') }
}

function mueve(s: Estado, ev: number, k: string, d: number) {
  if (!d) return
  s.stock[k] = (s.stock[k] ?? 0) + d
  if (Math.abs(s.stock[k]) < 1e-9) delete s.stock[k]
  ;(s.efectos[ev] ??= []).push({ k, d })
}

/** Lotes abiertos del más antiguo al más nuevo: se vende primero el más viejo. */
export function lotesPorAntiguedad(s: Estado): string[] {
  return Object.entries(s.lotes)
    .filter(([, l]) => l.abierto)
    .sort((a, b) => a[1].desde - b[1].desde)
    .map(([id]) => id)
}

/**
 * Saca huevos de un lugar, empezando por el lote preferido o el más antiguo.
 * Devuelve de qué lote salió cada parte. Si no alcanza, lo que falta se resta del lote más antiguo
 * (queda en negativo para que se note).
 */
function tomar(s: Estado, ev: number, item: string, huevos: number, lugar: string, preferido?: string | null): { lote: string; huevos: number }[] {
  const orden = lotesPorAntiguedad(s)
  const todos = Object.keys(s.lotes)
  const cola = [...(preferido && todos.includes(preferido) ? [preferido] : []), ...orden.filter((l) => l !== preferido)]
  const salidas: { lote: string; huevos: number }[] = []
  let falta = huevos
  for (const l of cola) {
    if (falta <= 0) break
    const hay = s.stock[clave(l, lugar, item)] ?? 0
    const q = Math.min(Math.max(hay, 0), falta)
    if (q > 0) {
      mueve(s, ev, clave(l, lugar, item), -q)
      salidas.push({ lote: l, huevos: q })
      falta -= q
    }
  }
  if (falta > 0) {
    const l = cola[0] ?? 'R'
    mueve(s, ev, clave(l, lugar, item), -falta)
    salidas.push({ lote: l, huevos: falta })
  }
  return salidas
}

export const stockTotal = (s: Estado, f: { lote?: string; lugar?: string; item?: string; refs?: string[] } = {}) => {
  let t = 0
  for (const [k, v] of Object.entries(s.stock)) {
    const p = partir(k)
    if (f.lote && p.lote !== f.lote) continue
    if (f.lugar && p.lugar !== f.lugar) continue
    if (f.item && p.item !== f.item) continue
    if (f.refs && !f.refs.includes(refDe(p.item))) continue
    t += v
  }
  return t
}
/** Cuántos huevos de este artículo hay en un lugar (todos los lotes). */
export const hay = (s: Estado, item: string, lugar: string) => stockTotal(s, { item, lugar })

// ─── Aplicar un registro ────────────────────────────────────────────────────

function feed(s: Estado, ev: Registro, clase: string, titulo: string, detalle: string, extra: Partial<Movimiento> = {}) {
  s.movimientos.push({ id: ev.id, en: ev.en, por: ev.por, tipo: ev.tipo, titulo, detalle, clase, ...extra })
}
const lis = (obj: Record<string, number>, conv = (h: number) => h) =>
  Object.entries(obj).filter(([, v]) => v > 0).map(([k, v]) => `${cubetasTexto(conv(v))} ${nombreItem(k)}`)

/** 75 huevos → «2 cubetas y 15 huevos». */
export function cubetasTexto(huevos: number): string {
  huevos = Math.round(huevos)
  const c = Math.trunc(Math.abs(huevos) / CUBETA), h = Math.abs(huevos) % CUBETA
  const t = [c ? `${c} cubeta${c > 1 ? 's' : ''}` : '', h ? `${h} huevo${h > 1 ? 's' : ''}` : ''].filter(Boolean).join(' y ')
  return (huevos < 0 && t ? '−' : '') + (t || '0')
}

function abrirLote(s: Estado, lote: string, en: number) {
  const l = s.lotes[lote]
  if (!l || !l.abierto) s.lotes[lote] = { abierto: true, desde: en }
}

function revertir(s: Estado, ev: number) {
  for (const e of s.efectos[ev] ?? []) {
    s.stock[e.k] = (s.stock[e.k] ?? 0) - e.d
    if (Math.abs(s.stock[e.k]) < 1e-9) delete s.stock[e.k]
  }
  delete s.efectos[ev]
}

function aplicar(s: Estado, ev: Registro) {
  const d = ev.datos ?? {}
  const dia = diaDe(ev.en)
  s.ultimoId = Math.max(s.ultimoId, ev.id)
  switch (ev.tipo) {
    case 'entrada.registrar': {
      abrirLote(s, d.lote, ev.en)
      const items: Record<string, number> = {}
      for (const [item, cub] of Object.entries<number>(d.items ?? {})) {
        if (cub > 0) {
          mueve(s, ev.id, clave(d.lote, d.lugar, item), cub * CUBETA)
          items[item] = cub
        }
      }
      const total = Object.values(items).reduce((a, b) => a + b, 0)
      feed(s, ev, 'in', `Entrada de producto · ${d.lugar === 'local' ? 'Local' : 'Bodega'}`, lis(items, (h) => h * CUBETA).join(', '), { cantidad: total * CUBETA, lote: d.lote })
      break
    }
    case 'pesaje.registrar': {
      const total = d.cubetas * CUBETA
      mueve(s, ev.id, clave(d.lote, d.lugar, d.origen), -total)
      let sale = 0
      for (const [item, h] of Object.entries<number>(d.salio ?? {})) {
        if (h > 0) {
          mueve(s, ev.id, clave(d.lote, d.lugar, item), h)
          sale += h
        }
      }
      const falta = Math.max(0, total - sale)
      if (falta) s.danados.push({ id: ev.id, item: d.origen, huevos: falta, lote: d.lote, lugar: d.lugar, motivo: 'Faltaron en el pesaje', por: ev.por, en: ev.en })
      feed(s, ev, 'scale', `Pesaje de ${nombreItem(d.origen).toLowerCase()}`, `Entraron ${cubetasTexto(total)}.${falta ? ` Faltaron ${falta} huevos: quedaron como dañados.` : ''}`, { cantidad: total, lote: d.lote })
      break
    }
    case 'mover': {
      const items: Record<string, number> = {}
      for (const [item, h] of Object.entries<number>(d.items ?? {})) {
        if (h <= 0) continue
        for (const t of tomar(s, ev.id, item, h, d.de, d.lote)) mueve(s, ev.id, clave(t.lote, d.a, item), t.huevos)
        items[item] = h
      }
      feed(s, ev, 'swap', `Movimiento interno`, `De ${d.de === 'local' ? 'Local' : 'Bodega'} a ${d.a === 'local' ? 'Local' : 'Bodega'} · ${lis(items).join(', ')}`, { cantidad: Object.values(items).reduce((a, b) => a + b, 0) })
      break
    }
    case 'venta.registrar': {
      const lugar: Lugar = d.lugar ?? 'bodega'
      for (const l of d.lineas as Linea[]) tomar(s, ev.id, l.item, l.huevos, lugar, d.lote)
      const v: Venta = {
        id: ev.id, tipo: d.tipo, dia, en: ev.en, por: ev.por, clienteId: d.clienteId, lineas: d.lineas, total: d.total, pago: d.pago,
        banco: d.banco, enCaja: d.tipo === 'tienda' || !!d.enCaja, efectivo: d.pago === 'efectivo' ? d.total : 0,
        transferencias: d.pago === 'transferencia' && d.banco ? [{ banco: d.banco, valor: d.total }] : [], lugar,
      }
      s.ventas.push(v)
      const nom = d.clienteId && s.clientes[d.clienteId] ? s.clientes[d.clienteId].nombre : ''
      const que = (d.lineas as Linea[]).map((l) => `${cubetasTexto(l.huevos)} ${nombreItem(l.item)}`).join(', ')
      const titulo = d.tipo === 'mayor' ? 'Venta por mayor' : d.tipo === 'domicilio' ? 'Venta a domicilio' : 'Venta en tienda'
      feed(s, ev, 'cart', `${titulo} · ${moneda(d.total)}`, `${nom ? nom + ' · ' : ''}${que}`, {
        cantidad: -(d.lineas as Linea[]).reduce((a, l) => a + l.huevos, 0), pago: d.pago === 'efectivo' ? 'Efectivo' : d.banco ? `Transferencia · ${d.banco}` : 'Transferencia',
      })
      break
    }
    case 'carro.cargar': {
      const v: Viaje = { id: d.viajeId, destino: d.destino ?? 'Novaterra', fecha: d.fecha, cargado: [], estado: 'abierto', por: ev.por, cargadoEn: ev.en }
      for (const [item, h] of Object.entries<number>(d.items ?? {})) {
        if (h <= 0) continue
        for (const t of tomar(s, ev.id, item, h, 'bodega', d.lote)) {
          mueve(s, ev.id, clave(t.lote, 'carro', item), t.huevos)
          v.cargado.push({ item, lote: t.lote, huevos: t.huevos })
        }
      }
      s.viajes[v.id] = v
      feed(s, ev, 'truck', `Salida a ${v.destino}`, `En el carro, falta cerrar · ${lis(d.items).join(', ')}`, { cantidad: -Object.values<number>(d.items ?? {}).reduce((a, b) => a + b, 0) })
      break
    }
    case 'viaje.volvio': {
      const v = s.viajes[d.viajeId]
      if (!v || v.estado === 'cerrado') break
      // Si ya se había contado antes, se deshace y se vuelve a contar.
      revertir(s, v.volvioEv ?? -1)
      const vuelve: Viaje['volvio'] = {}
      for (const item of new Set(v.cargado.map((c) => c.item))) {
        const parte = d.vuelve?.[item]
        const partes = v.cargado.filter((c) => c.item === item)
        let queda = Math.max(0, Math.min(parte?.huevos ?? 0, partes.reduce((a, c) => a + c.huevos, 0)))
        if (parte && queda > 0) vuelve[item] = { huevos: queda, lugar: parte.lugar }
        for (const c of partes) {
          mueve(s, ev.id, clave(c.lote, 'carro', item), -c.huevos)
          const q = Math.min(queda, c.huevos)
          if (q > 0) mueve(s, ev.id, clave(c.lote, parte.lugar, item), q)
          queda -= q
        }
      }
      v.volvio = vuelve
      v.volvioEv = ev.id
      v.estado = 'contado'
      const vend = vendidoViaje(v)
      feed(s, ev, 'truck', `Viaje contado · ${v.destino}`, `Volvió ${cubetasTexto(Object.values(vuelve).reduce((a, x) => a + x.huevos, 0))}. Vendido: ${cubetasTexto(Object.values(vend).reduce((a, b) => a + b, 0))}`)
      break
    }
    case 'viaje.dinero': {
      const v = s.viajes[d.viajeId]
      if (!v) break
      v.dinero = { efectivo: d.efectivo ?? 0, transferencias: d.transferencias ?? [], promos: d.promos ?? {}, precios: d.precios ?? {} }
      if (d.cerrar && v.estado !== 'cerrado') {
        v.estado = 'cerrado'
        v.total = d.total
        const lineas: Linea[] = Object.entries(vendidoViaje(v)).map(([item, huevos]) => ({ item, huevos, unit: d.precios?.[item], total: Math.round(((d.precios?.[item] ?? 0) * huevos) / CUBETA) }))
        s.ventas.push({
          id: ev.id, tipo: 'novaterra', dia, en: ev.en, por: ev.por, lineas, total: d.total, pago: 'mixto', enCaja: false,
          efectivo: v.dinero.efectivo, transferencias: v.dinero.transferencias.map((t) => ({ banco: t.banco, valor: t.valor })),
        })
        feed(s, ev, 'cart', `Viaje cerrado · ${moneda(d.total)}`, `${v.destino} · ${cubetasTexto(Object.values(vendidoViaje(v)).reduce((a, b) => a + b, 0))} vendidas`)
      }
      break
    }
    case 'cliente.guardar':
      s.clientes[d.id] = { ...s.clientes[d.id], ...d }
      break
    case 'cliente.borrar':
      delete s.clientes[d.id]
      break
    case 'domicilio.guardar':
      const antes = s.domicilios[d.id]
      s.domicilios[d.id] = { ...antes, ...d, estado: d.estado ?? antes?.estado ?? 'pendiente', por: antes?.por ?? ev.por }
      break
    case 'domicilio.estado': {
      const x = s.domicilios[d.id]
      if (!x) break
      if (d.estado) x.estado = d.estado
      if (d.fecha) {
        x.movidoDe = x.fecha
        x.fecha = d.fecha
      }
      break
    }
    case 'destinos.guardar':
      s.destinos = d.destinos ?? []
      break
    case 'viaje.cancelar_dia': {
      for (const x of Object.values(s.domicilios)) {
        if (x.fecha === d.fecha && x.zona === d.zona && x.estado === 'pendiente') {
          x.estado = 'por_confirmar'
          x.movidoDe = x.fecha
          x.nota = d.motivo
        }
      }
      s.cancelados[`${d.zona}|${d.fecha}`] = { motivo: d.motivo, nueva: d.nuevaFecha }
      feed(s, ev, 'truck', `No se viaja el ${d.fecha}`, `${d.motivo}. Pasa al ${d.nuevaFecha}.`)
      break
    }
    case 'domicilio.respuesta': {
      const x = s.domicilios[d.id]
      if (!x) break
      if (d.respuesta === 'si') {
        x.estado = 'pendiente'
        x.fecha = d.nuevaFecha ?? x.fecha
      } else if (d.respuesta === 'no') x.estado = 'cancelado'
      break
    }
    case 'precios.mayor':
      s.preciosMayor = { ...s.preciosMayor, ...(d.precios ?? {}) }
      s.agotadoMayor = { ...s.agotadoMayor, ...(d.agotado ?? {}) }
      break
    case 'precios.detal':
      s.preciosDetal = { ...s.preciosDetal, ...(d.precios ?? {}) }
      break
    case 'gasto.registrar': {
      s.gastos.push({ id: ev.id, tipo: d.tipo, categoria: d.categoria, persona: d.persona, valor: d.valor, pago: d.pago, banco: d.banco, deCaja: !!d.deCaja && d.pago === 'efectivo', fecha: d.fecha ?? dia, nota: d.nota, fijoId: d.fijoId, por: ev.por, en: ev.en })
      feed(s, ev, 'receipt', `Gasto · ${d.categoria}`, `${d.tipo === 'personal' ? `Personal de ${d.persona}` : d.tipo === 'fijo' ? 'Empresa, fijo' : 'Empresa, variable'}${d.nota ? ' · ' + d.nota : ''}`, { cantidad: -d.valor, pago: d.pago === 'efectivo' ? 'Efectivo' : `Transferencia${d.banco ? ' · ' + d.banco : ''}`, clase: 'gasto' })
      break
    }
    case 'fijo.guardar': {
      const i = s.fijos.findIndex((f) => f.id === d.id)
      if (i >= 0) s.fijos[i] = d
      else s.fijos.push(d)
      break
    }
    case 'fijo.borrar':
      s.fijos = s.fijos.filter((f) => f.id !== d.id)
      break
    case 'config.tope':
      s.tope = d.valor ?? 0
      break
    case 'personas.guardar':
      s.personas = d.personas ?? s.personas
      break
    case 'usuario.nombre':
      s.nombres[String(d.email).toLowerCase()] = d.nombre
      break
    case 'caja.abrir':
      ;(s.caja[d.fecha] ??= {}).abierta = { efectivo: d.efectivo, por: ev.por, en: ev.en, huevos: d.huevos ?? {} }
      feed(s, ev, 'caja', `Caja abierta · ${moneda(d.efectivo)}`, `Local · ${d.fecha}`, { clase: 'caja' })
      break
    case 'caja.cerrar':
      ;(s.caja[d.fecha] ??= {}).cerrada = { contado: d.contado, esperado: d.esperado, diferencia: d.contado - d.esperado, quedaManana: d.quedaManana ?? 0, nota: d.nota, por: ev.por, en: ev.en, billetes: d.billetes, monedas: d.monedas }
      feed(s, ev, 'caja', d.contado === d.esperado ? 'Caja cerrada · cuadró' : `Caja cerrada · ${d.contado > d.esperado ? 'sobraron' : 'faltaron'} ${moneda(Math.abs(d.contado - d.esperado))}`, `Contado ${moneda(d.contado)} · esperado ${moneda(d.esperado)}`, { clase: 'caja' })
      break
    case 'danado.registrar': {
      const hs = Math.round(d.huevos)
      if (hs <= 0) break
      tomar(s, ev.id, d.item, hs, d.lugar ?? 'bodega', d.lote)
      s.danados.push({ id: ev.id, item: d.item, huevos: hs, lote: d.lote, lugar: d.lugar, motivo: d.motivo ?? 'Dañados', nota: d.nota, por: ev.por, en: ev.en })
      feed(s, ev, 'crack', `Huevos dañados · ${nombreItem(d.item)}`, `${cubetasTexto(hs)} · ${d.motivo ?? ''}${d.nota ? ' · ' + d.nota : ''}`, { cantidad: -hs })
      break
    }
    case 'lote.cerrar': {
      const hechos: number[] = []
      const sob: { item: string; lugar: string; huevos: number }[] = []
      for (const [k, v] of Object.entries(s.stock)) {
        const p = partir(k)
        if (p.lote !== d.lote || p.lugar === 'carro' || v <= 0) continue
        sob.push({ item: p.item, lugar: p.lugar, huevos: v })
      }
      let total = 0
      for (const x of sob) {
        mueve(s, ev.id, clave(d.lote, x.lugar, x.item), -x.huevos)
        const did = ev.id * 1000 + hechos.length
        s.danados.push({ id: did, item: x.item, huevos: x.huevos, lote: d.lote, lugar: x.lugar, motivo: 'Quedaban al cerrar el lote', nota: d.nota, por: ev.por, en: ev.en })
        hechos.push(did)
        total += x.huevos
      }
      if (s.lotes[d.lote]) s.lotes[d.lote] = { ...s.lotes[d.lote], abierto: false, cerradoEn: ev.en }
      s.cierres[ev.id] = { lote: d.lote, sobrantes: sob, danados: hechos }
      s.ultimoCierreLote[d.lote] = ev.id
      feed(s, ev, 'repeat', `${loteNombre(d.lote)} cerrado`, total ? `${cubetasTexto(total)} pasaron a dañados` : 'No quedaba nada', { cantidad: -total, lote: d.lote })
      break
    }
    case 'lote.reabrir': {
      const id = s.ultimoCierreLote[d.lote]
      const c = id ? s.cierres[id] : null
      if (!c || s.anulados.has(id)) break
      revertir(s, id)
      s.danados = s.danados.filter((x) => !c.danados.includes(x.id))
      if (s.lotes[d.lote]) s.lotes[d.lote] = { abierto: true, desde: s.lotes[d.lote].desde }
      delete s.cierres[id]
      delete s.ultimoCierreLote[d.lote]
      for (const m of s.movimientos) if (m.id === id) m.anulado = true
      feed(s, ev, 'repeat', `${loteNombre(d.lote)} reabierto`, 'Volvieron a quedar sus huevos en el inventario', { lote: d.lote })
      break
    }
    case 'anular': {
      const r = d.ref as number
      if (s.anulados.has(r)) break
      s.anulados.add(r)
      revertir(s, r)
      for (const v of s.ventas) if (v.id === r) v.anulada = true
      for (const g of s.gastos) if (g.id === r) g.anulado = true
      for (const x of s.danados) if (x.id === r) x.anulado = true
      for (const m of s.movimientos) if (m.id === r) m.anulado = true
      break
    }
    default:
      break
  }
}

export const moneda = (n: number) => (n < 0 ? '−' : '') + '$\u00a0' + Math.abs(Math.round(n)).toString().replace(/\B(?=(\d{3})+$)/g, '.')

/** Cuántos huevos se vendieron en un viaje: lo que salió menos lo que volvió. */
export function vendidoViaje(v: Viaje): Record<string, number> {
  const sal: Record<string, number> = {}
  for (const c of v.cargado) sal[c.item] = (sal[c.item] ?? 0) + c.huevos
  const r: Record<string, number> = {}
  for (const [item, h] of Object.entries(sal)) {
    const x = h - (v.volvio?.[item]?.huevos ?? 0)
    if (x > 0) r[item] = x
  }
  return r
}

/** Construye el estado completo a partir de todos los registros (en orden). */
export function construir(registros: Registro[]): Estado {
  const s = estadoInicial()
  for (const ev of [...registros].sort((a, b) => a.id - b.id)) {
    try {
      aplicar(s, ev)
    } catch {
      /* un registro dañado no debe tumbar todo el sistema */
    }
  }
  s.movimientos.reverse()
  return s
}

// ─── Consultas ──────────────────────────────────────────────────────────────

export type Grupo = { pesadas: number; porPesar: number; otras: number; total: number }
export function resumenInventario(s: Estado, lugar?: Lugar): Grupo {
  const sin = SIN_PESAR.map((x) => x.id)
  let pesadas = 0, porPesar = 0, otras = 0
  for (const [k, v] of Object.entries(s.stock)) {
    const p = partir(k)
    if (p.lugar === 'carro' || (lugar && p.lugar !== lugar) || v <= 0) continue
    if (sin.includes(p.item as never)) porPesar += v
    else if (OTRAS.some((o) => o.id === p.item)) otras += v
    else pesadas += v
  }
  return { pesadas, porPesar, otras, total: pesadas + porPesar + otras }
}

/** Huevos de cada artículo por lote, color y lugar. */
export function detalleItem(s: Estado, item: string): Record<string, number> {
  const r: Record<string, number> = {}
  for (const [k, v] of Object.entries(s.stock)) {
    const p = partir(k)
    if (p.item === item && p.lugar !== 'carro') r[`${p.lote}|${p.lugar}`] = (r[`${p.lote}|${p.lugar}`] ?? 0) + v
  }
  return r
}

export function totalesLote(s: Estado): { id: string; huevos: number; abierto: boolean; desde: number }[] {
  return Object.entries(s.lotes).map(([id, l]) => ({ id, huevos: stockTotal(s, { lote: id }) - stockTotal(s, { lote: id, lugar: 'carro' }), abierto: l.abierto, desde: l.desde }))
}

export function sobrantesLote(s: Estado, lote: string) {
  const r: { item: string; lugar: string; huevos: number }[] = []
  for (const [k, v] of Object.entries(s.stock)) {
    const p = partir(k)
    if (p.lote === lote && p.lugar !== 'carro' && v > 0) r.push({ item: p.item, lugar: p.lugar, huevos: v })
  }
  return r
}

/** Existencias de un lugar, por artículo. */
export function existencias(s: Estado, lugar: Lugar): Record<string, number> {
  const r: Record<string, number> = {}
  for (const [k, v] of Object.entries(s.stock)) {
    const p = partir(k)
    if (p.lugar === lugar && v > 0) r[p.item] = (r[p.item] ?? 0) + v
  }
  return r
}

// ─── Caja ───────────────────────────────────────────────────────────────────

export type ResumenCaja = {
  apertura: number
  ventasEfectivo: number
  ventasTransferencia: number
  porBanco: Record<string, number>
  gastosEfectivo: number
  gastosTotal: number
  esperado: number
  cubetasVendidas: number
  ventas: Venta[]
  gastos: Gasto[]
}
export function resumenCaja(s: Estado, dia: string): ResumenCaja {
  const ventas = s.ventas.filter((v) => !v.anulada && v.enCaja && v.dia === dia)
  const gastos = s.gastos.filter((g) => !g.anulado && g.deCaja && g.fecha === dia)
  const gastosDia = s.gastos.filter((g) => !g.anulado && g.fecha === dia && g.deCaja)
  const apertura = s.caja[dia]?.abierta?.efectivo ?? 0
  const ventasEfectivo = ventas.reduce((a, v) => a + v.efectivo, 0)
  const porBanco: Record<string, number> = {}
  for (const v of ventas) for (const t of v.transferencias) porBanco[t.banco] = (porBanco[t.banco] ?? 0) + t.valor
  const gastosEfectivo = gastos.reduce((a, g) => a + g.valor, 0)
  return {
    apertura, ventasEfectivo, ventasTransferencia: Object.values(porBanco).reduce((a, b) => a + b, 0), porBanco, gastosEfectivo,
    gastosTotal: gastosDia.reduce((a, g) => a + g.valor, 0), esperado: apertura + ventasEfectivo - gastosEfectivo,
    cubetasVendidas: ventas.reduce((a, v) => a + v.lineas.reduce((x, l) => x + l.huevos, 0), 0) / CUBETA, ventas, gastos,
  }
}

// ─── Gastos ─────────────────────────────────────────────────────────────────

export type ResumenGastos = {
  mes: string
  total: number
  empresa: number
  fijos: number
  variables: number
  personal: number
  porPersona: Record<string, number>
  porCategoria: { nombre: string; tipo: Gasto['tipo']; persona?: string; valor: number }[]
  lista: Gasto[]
}
export function resumenGastos(s: Estado, mes: string): ResumenGastos {
  const lista = s.gastos.filter((g) => !g.anulado && mesDe(g.fecha) === mes)
  const r: ResumenGastos = { mes, total: 0, empresa: 0, fijos: 0, variables: 0, personal: 0, porPersona: {}, porCategoria: [], lista }
  const cat = new Map<string, ResumenGastos['porCategoria'][number]>()
  for (const g of lista) {
    r.total += g.valor
    if (g.tipo === 'personal') {
      r.personal += g.valor
      r.porPersona[g.persona ?? '—'] = (r.porPersona[g.persona ?? '—'] ?? 0) + g.valor
    } else {
      r.empresa += g.valor
      if (g.tipo === 'fijo') r.fijos += g.valor
      else r.variables += g.valor
    }
    const k = g.tipo === 'personal' ? g.persona ?? 'Personal' : g.categoria
    const c = cat.get(`${g.tipo}|${k}`) ?? { nombre: k, tipo: g.tipo, persona: g.persona, valor: 0 }
    c.valor += g.valor
    cat.set(`${g.tipo}|${k}`, c)
  }
  r.porCategoria = [...cat.values()].sort((a, b) => b.valor - a.valor)
  return r
}

export const mesAnterior = (mes: string) => {
  const [y, m] = mes.split('-').map(Number)
  return m === 1 ? `${y - 1}-12` : `${y}-${pad(m - 1)}`
}

/** Gastos fijos de un mes: cuáles ya se pagaron y cuáles faltan. */
export function fijosDelMes(s: Estado, mes: string) {
  return s.fijos.map((f) => {
    const pago = s.gastos.find((g) => !g.anulado && g.fijoId === f.id && mesDe(g.fecha) === mes)
    return { ...f, pagado: !!pago, pagoId: pago?.id, pagadoEl: pago?.fecha }
  })
}

// ─── Nombres ────────────────────────────────────────────────────────────────

export function nombreDe(s: Estado, email: string): string {
  const e = (email ?? '').toLowerCase()
  if (s.nombres[e]) return s.nombres[e]
  const local = e.split('@')[0].replace(/[._\d-]+/g, ' ').trim().split(' ')[0] ?? ''
  return local ? local[0].toUpperCase() + local.slice(1) : 'Usuario'
}

// ─── Domicilios ─────────────────────────────────────────────────────────────

/** «Los Arrayanes · Torre 5 · Apto 302» o «Cra. 8 #12-40 · El Centro». */
export function ubicacion(c: Cliente | undefined): { titulo: string; sub: string; falta: boolean; casa: boolean } {
  if (!c) return { titulo: 'Sin datos', sub: '', falta: true, casa: false }
  if (c.vivienda === 'casa') return { titulo: c.direccion || 'Falta la dirección', sub: [c.barrio, c.municipio].filter(Boolean).join(', '), falta: !c.direccion, casa: true }
  return { titulo: c.conjunto || 'Falta el nombre', sub: [c.torre && `Torre ${c.torre}`, c.apto && `Apto ${c.apto}`, c.municipio].filter(Boolean).join(' · '), falta: !c.conjunto, casa: false }
}
