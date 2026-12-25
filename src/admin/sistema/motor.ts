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

/** Lo propio está en un solo lugar, el negocio. El carro es aparte: lo que va en un viaje. */
export type Lugar = 'negocio' | 'carro'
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

/** `antes`: movió la división vieja de bodega y local, no el inventario. */
export type Efecto = { k: string; d: number; antes?: boolean }
/** `desdeEv` y `hastaEv` son los registros que abrieron y cerraron el lote: así se sabe qué ventas son suyas. */
export type LoteEstado = { abierto: boolean; desde: number; desdeEv: number; cerradoEn?: number; hastaEv?: number }
export type Banco = 'Bancolombia' | 'Nequi' | 'Daviplata'
export const BANCOS: Banco[] = ['Bancolombia', 'Nequi', 'Daviplata']
export type Pago = 'efectivo' | 'transferencia'

/** `normal` es el precio de lista: solo viene cuando en la venta se cobró otro. */
export type Linea = { item: string; huevos: number; unit?: number; total: number; normal?: number }
/** De qué lote salió cada parte de una venta. */
export type Salida = { lote: string; item: string; huevos: number; total: number }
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
  /** Solo en las del mostrador, por mayor y a domicilio: las del viaje se cuentan aparte. */
  lugar?: Lugar
  salidas: Salida[]
  /** Se vendió a otro precio: por qué. */
  cambio?: { razon: string; nota?: string }
  nota?: string
  turno?: number
}
export type Gasto = {
  id: number
  tipo: 'caja' | 'fijo' | 'variable' | 'personal'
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
  turno?: number
}
/**
 * Dinero que se sacó de la caja sin ser un gasto: ganancias, lo que se lleva al banco…
 * Se puede con la caja abierta o cerrada. Los anulados se conservan, con quién y cuándo los anuló.
 */
export type Retiro = {
  id: number; valor: number; motivo: string; nota?: string; dia: string; en: number; por: string
  /** Turno en el que salió. Sin turno: la caja estaba cerrada y salió de lo que había quedado. */
  turno?: number
  /** Se anotó sin internet: la hora en que se hizo, distinta de la hora en que llegó. */
  hecho?: number
  /** Lo que se sacó al contar y cerrar. */
  alCerrar?: boolean
  anulado?: { por: string; en: number }
}
export type Entrada = { ev: number; lote: string; huevos: number; en: number; por: string; anulado?: boolean }
export type Picado = { ev: number; item: string; huevos: number; lote: string; origen: 'pesaje' | 'entrada' | 'suelto'; nota?: string; por: string; en: number; anulado?: boolean }
export type Danado = { ev: number; id: number; item: string; huevos: number; lote?: string; motivo: string; nota?: string; por: string; en: number; anulado?: boolean }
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
  /** Lo que volvió al negocio: por referencia, cuántos huevos. */
  volvio?: Record<string, { huevos: number }>
  estado: 'abierto' | 'contado' | 'cerrado'
  dinero?: { efectivo: number; transferencias: { banco: Banco; valor: number; nota?: string }[]; promos: Record<string, number>; precios: Record<string, number> }
  total?: number
  por: string
  cargadoEn: number
  cargaEv: number
  cerradoEv?: number
  volvioEv?: number
  cargaId?: string
  /** Lo que ya pagaron al recibir: se suma solo al cerrar el viaje. */
  cobros: { domicilioId?: string; nombre: string; pago: Pago; banco?: Banco; valor: number }[]
  /** Lo vendido, por lote (cuando ya se contó lo que volvió). */
  vendidoLote: { lote: string; item: string; huevos: number }[]
}
/** Lo que se va a llevar: se guarda antes, se alista y después sale. */
export type Carga = {
  id: string
  fecha: string
  pedidos: string[]
  /** Huevos de más, para vender allá. */
  extras: Record<string, number>
  listos: Record<string, boolean>
  estado: 'guardada' | 'salio'
  viajeId?: string
  por: string
  en: number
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
  /** Por qué se corrió de día, cuándo se le avisó y si ya dijo que sí. */
  motivo?: string
  avisadoEn?: number
  respuesta?: 'si'
  entregadoEn?: number
  entregadoPor?: string
  por: string
}
export type Destino = { id: string; nombre: string; dias: number[]; hora: string; activo: boolean; zona: 'novaterra' | 'detal' }
export type CajaDia = {
  abierta?: { efectivo: number; por: string; en: number; huevos: Record<string, number> }
  cerrada?: { contado: number; esperado: number; diferencia: number; quedaManana: number; nota?: string; por: string; en: number; billetes?: Record<string, number>; monedas?: number }
}
/** Billetes (cuántos de cada uno) y cuánto suman las monedas. */
export type Plata = { b: Record<string, number>; m: number; ml?: { t: string; v: number }[] }
/**
 * Cada vez que se abre la caja empieza un turno; en un día puede haber varios.
 * `completo`: se contaron las cubetas de todo el negocio. Los conteos de antes eran solo los de la tienda,
 * así que no se comparan con el inventario de hoy.
 */
export type Turno = {
  id: number
  dia: string
  en: number
  por: string
  efectivo: number
  plata?: Plata
  huevos: Record<string, number>
  completo: boolean
  cierre?: {
    id: number; en: number; por: string; contado: number; esperado: number; diferencia: number; queda: number
    /** Billetes que se quedaron en la caja. */
    plata?: Plata
    sacado: number; huevos?: Record<string, number>; huevosDebe?: number; completo: boolean; rato: boolean; nota?: string
  }
  /** Se abrió otra vez sin haberla cerrado. */
  sinCerrar?: number
}
export type Fijo = { id: string; nombre: string; valor: number; icono?: string; dia?: number }
export type Movimiento = { cid?: string; monto?: number; id: number; en: number; por: string; tipo: string; titulo: string; detalle: string; cantidad?: number; lote?: string; pago?: string; anulado?: boolean; clase: string }

export type Estado = {
  /** `lote|lugar|referencia` → huevos. */
  stock: Record<string, number>
  /**
   * Cómo estaba repartido entre bodega y local cuando el inventario se dividía. No es inventario: solo
   * dice de qué lote salió lo que anotan los registros viejos, para que sus lotes y su plata no cambien.
   */
  antes: Record<string, number>
  lotes: Record<string, LoteEstado>
  clientes: Record<string, Cliente>
  ventas: Venta[]
  gastos: Gasto[]
  danados: Danado[]
  viajes: Record<string, Viaje>
  domicilios: Record<string, Domicilio>
  destinos: Destino[]
  caja: Record<string, CajaDia>
  retiros: Retiro[]
  turnos: Turno[]
  cargas: Record<string, Carga>
  entradas: Entrada[]
  picados: Picado[]
  /** Lotes que ya se cerraron y cuyo color se volvió a usar. */
  lotesPasados: ({ id: string } & LoteEstado)[]
  /** Días de viaje sueltos, fuera de los fijos: `zona|fecha`. */
  diasExtra: Record<string, boolean>
  porCid: Record<string, number>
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
  cierres: Record<number, { lote: string; sobrantes: { item: string; huevos: number }[]; danados: number[] }>
  ultimoCierreLote: Record<string, number>
  anulados: Set<number>
  cancelados: Record<string, { motivo: string; nueva: string }>
  ultimoId: number
}

export function estadoInicial(): Estado {
  return {
    stock: {}, antes: {}, lotes: {}, clientes: {}, ventas: [], gastos: [], danados: [], viajes: {}, domicilios: {}, destinos: [], caja: {}, retiros: [],
    fijos: [], tope: 0, preciosMayor: {}, agotadoMayor: {}, preciosDetal: {}, nombres: {}, personas: ['Ana', 'David'], movimientos: [],
    turnos: [], cargas: {}, entradas: [], picados: [], lotesPasados: [], diasExtra: {}, porCid: {},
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

/** Los registros viejos dicen «bodega», «local» o nada: todo eso es hoy el negocio. */
export const lugarDe = (l?: string): Lugar => (l === 'carro' ? 'carro' : 'negocio')
/** De qué parte de la división vieja habla un registro. Los de ahora dicen «negocio» y no la tocan. */
const parteVieja = (l?: string) => (l === 'negocio' || l === 'carro' ? null : l === 'local' ? 'local' : 'bodega')

function suma(m: Record<string, number>, k: string, d: number) {
  m[k] = (m[k] ?? 0) + d
  if (Math.abs(m[k]) < 1e-9) delete m[k]
}
function mueveAntes(s: Estado, ev: number, k: string, d: number) {
  if (!d) return
  suma(s.antes, k, d)
  ;(s.efectos[ev] ??= []).push({ k, d, antes: true })
}
function mueve(s: Estado, ev: number, lote: string, lugar: string | undefined, item: string, d: number) {
  if (!d) return
  const k = clave(lote, lugarDe(lugar), item), vieja = parteVieja(lugar)
  suma(s.stock, k, d)
  ;(s.efectos[ev] ??= []).push({ k, d })
  if (vieja) mueveAntes(s, ev, clave(lote, vieja, item), d)
}

/** Lotes abiertos del más antiguo al más nuevo: se vende primero el más viejo. */
export function lotesPorAntiguedad(s: Estado): string[] {
  return Object.entries(s.lotes)
    .filter(([, l]) => l.abierto)
    .sort((a, b) => a[1].desde - b[1].desde)
    .map(([id]) => id)
}

/** Orden en que se gastan los lotes: primero el preferido, después del más antiguo al más nuevo. */
const colaLotes = (s: Estado, preferido?: string | null) => [...(preferido && s.lotes[preferido] ? [preferido] : []), ...lotesPorAntiguedad(s).filter((l) => l !== preferido)]

/**
 * Saca huevos de un lugar, empezando por el lote preferido o el más antiguo.
 * Devuelve de qué lote salió cada parte. Si no alcanza, lo que falta se resta del lote más antiguo
 * (queda en negativo para que se note).
 */
function tomar(s: Estado, ev: number, item: string, huevos: number, lugar?: string, preferido?: string | null): { lote: string; huevos: number }[] {
  const cola = colaLotes(s, preferido), vieja = parteVieja(lugar)
  const salidas: { lote: string; huevos: number }[] = []
  let falta = huevos
  const saca = (lote: string, q: number) => {
    if (q <= 0) return
    mueve(s, ev, lote, lugar, item, -q)
    const x = salidas.find((o) => o.lote === lote)
    if (x) x.huevos += q
    else salidas.push({ lote, huevos: q })
    falta -= q
  }
  const queda = (lote: string) => Math.max(s.stock[clave(lote, lugarDe(lugar), item)] ?? 0, 0)
  // Un registro viejo salió de la bodega o del local: primero los lotes que había en esa parte.
  if (vieja) for (const l of cola) saca(l, Math.min(s.antes[clave(l, vieja, item)] ?? 0, queda(l), falta))
  for (const l of cola) saca(l, Math.min(queda(l), falta))
  saca(cola[0] ?? 'R', falta)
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
  s.movimientos.push({ id: ev.id, cid: ev.cid, en: ev.en, por: ev.por, tipo: ev.tipo, titulo, detalle, clase, ...extra })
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

function abrirLote(s: Estado, lote: string, en: number, ev: number) {
  const l = s.lotes[lote]
  if (l?.abierto) return
  if (l) s.lotesPasados.push({ id: lote, ...l })
  s.lotes[lote] = { abierto: true, desde: en, desdeEv: ev }
}
/** Reparte el valor de una línea entre los lotes de donde salió, sin perder ni un peso. */
function repartir(item: string, total: number, partes: { lote: string; huevos: number }[]): Salida[] {
  const h = partes.reduce((a, p) => a + p.huevos, 0)
  let queda = total
  return partes.map((p, i) => {
    const v = i === partes.length - 1 ? queda : Math.round((total * p.huevos) / (h || 1))
    queda -= v
    return { lote: p.lote, item, huevos: p.huevos, total: v }
  })
}
const corto = (l: Linea[]) => l.map((x) => `${x.huevos % CUBETA ? cubetasTexto(x.huevos) : x.huevos / CUBETA} ${nombreItem(x.item)}`).join(', ')
export const esPicado = (item: string) => item === 'PIC' || item === 'CP'
const esCriollo = (item: string) => ['CM', 'CG', 'CP', 'SP.CRI'].includes(item)

function revertir(s: Estado, ev: number) {
  for (const e of s.efectos[ev] ?? []) suma(e.antes ? s.antes : s.stock, e.k, -e.d)
  delete s.efectos[ev]
}

function aplicar(s: Estado, ev: Registro) {
  const d = ev.datos ?? {}
  const dia = diaDe(ev.en)
  s.ultimoId = Math.max(s.ultimoId, ev.id)
  if (ev.cid) s.porCid[ev.cid] = ev.id
  switch (ev.tipo) {
    case 'entrada.registrar': {
      abrirLote(s, d.lote, ev.en, ev.id)
      const items: Record<string, number> = {}
      for (const [item, cub] of Object.entries<number>(d.items ?? {})) {
        if (cub > 0) {
          mueve(s, ev.id, d.lote, d.lugar, item, cub * CUBETA)
          items[item] = cub
          if (esPicado(item)) s.picados.push({ ev: ev.id, item, huevos: cub * CUBETA, lote: d.lote, origen: 'entrada', por: ev.por, en: ev.en })
        }
      }
      const total = Object.values(items).reduce((a, b) => a + b, 0)
      s.entradas.push({ ev: ev.id, lote: d.lote, huevos: total * CUBETA, en: ev.en, por: ev.por })
      feed(s, ev, 'in', 'Llegó producto', lis(items, (h) => h * CUBETA).join(', '), { cantidad: total * CUBETA, lote: d.lote })
      break
    }
    case 'pesaje.registrar': {
      const total = d.cubetas * CUBETA
      mueve(s, ev.id, d.lote, d.lugar, d.origen, -total)
      let sale = 0
      for (const [item, h] of Object.entries<number>(d.salio ?? {})) {
        if (h > 0) {
          mueve(s, ev.id, d.lote, d.lugar, item, h)
          sale += h
          if (esPicado(item)) s.picados.push({ ev: ev.id, item, huevos: h, lote: d.lote, origen: 'pesaje', por: ev.por, en: ev.en })
        }
      }
      const falta = Math.max(0, total - sale)
      if (falta) s.danados.push({ ev: ev.id, id: ev.id, item: d.origen, huevos: falta, lote: d.lote, motivo: 'Faltaron en el pesaje', por: ev.por, en: ev.en })
      feed(s, ev, 'scale', `Pesaje de ${nombreItem(d.origen).toLowerCase()}`, `Se pesaron ${cubetasTexto(total)}.${falta ? ` Faltaron ${falta} huevos: quedaron como dañados.` : ''}`, { cantidad: total, lote: d.lote })
      break
    }
    // Pasar cubetas entre bodega y local ya no existe. Los que se hicieron quedan en el historial y no
    // tocan el inventario: solo corrigen de qué lote salió lo que se vendió después en cada parte.
    case 'mover': {
      const items: Record<string, number> = {}, de = parteVieja(d.de) ?? 'bodega', a = parteVieja(d.a) ?? 'bodega'
      for (const [item, h] of Object.entries<number>(d.items ?? {})) {
        if (h <= 0) continue
        items[item] = h
        const cola = colaLotes(s, d.lote)
        let falta = h
        const pasa = (l: string, q: number) => { if (q > 0) { mueveAntes(s, ev.id, clave(l, de, item), -q); mueveAntes(s, ev.id, clave(l, a, item), q); falta -= q } }
        for (const l of cola) pasa(l, Math.min(s.antes[clave(l, de, item)] ?? 0, falta))
        pasa(cola[0] ?? 'R', falta)
      }
      feed(s, ev, 'swap', 'Se movieron cubetas dentro del negocio', `${lis(items).join(', ')}. Es un registro de antes: no cambia el inventario`)
      break
    }
    case 'venta.registrar': {
      const salidas: Salida[] = []
      for (const l of d.lineas as Linea[]) salidas.push(...repartir(l.item, l.total, tomar(s, ev.id, l.item, l.huevos, d.lugar, d.lote)))
      const v: Venta = {
        id: ev.id, tipo: d.tipo, dia, en: ev.en, por: ev.por, clienteId: d.clienteId, lineas: d.lineas, total: d.total, pago: d.pago,
        banco: d.banco, enCaja: d.tipo === 'tienda' || !!d.enCaja, efectivo: d.pago === 'efectivo' ? d.total : 0,
        transferencias: d.pago === 'transferencia' && d.banco ? [{ banco: d.banco, valor: d.total }] : [], lugar: lugarDe(d.lugar), salidas, cambio: d.cambio, nota: d.nota,
      }
      if (v.enCaja) v.turno = turnoAbierto(s)?.id
      s.ventas.push(v)
      const nom = d.clienteId && s.clientes[d.clienteId] ? s.clientes[d.clienteId].nombre : ''
      const titulo = d.tipo === 'mayor' ? 'Venta por mayor' : d.tipo === 'domicilio' ? 'Domicilio' : 'Venta'
      const cambio = d.cambio ? `Precio cambiado: ${String(d.cambio.razon).toLowerCase()}${(d.lineas as Linea[]).filter((l) => l.normal).map((l) => `, ${nombreItem(l.item)} de ${moneda(l.normal!)} a ${moneda(l.unit ?? 0)}`).join('')}` : ''
      feed(s, ev, 'cart', `${titulo}, ${corto(d.lineas)}`, [nom, cambio, d.cambio?.nota, d.nota].filter(Boolean).join('. '), {
        cantidad: -(d.lineas as Linea[]).reduce((a, l) => a + l.huevos, 0), monto: d.total, pago: d.pago === 'efectivo' ? 'Efectivo' : d.banco || 'Transferencia',
      })
      break
    }
    case 'carro.cargar': {
      const v: Viaje = { id: d.viajeId, destino: d.destino ?? 'Novaterra', fecha: d.fecha, cargado: [], estado: 'abierto', por: ev.por, cargadoEn: ev.en, cargaEv: ev.id, cargaId: d.cargaId, cobros: [], vendidoLote: [] }
      for (const [item, h] of Object.entries<number>(d.items ?? {})) {
        if (h <= 0) continue
        for (const t of tomar(s, ev.id, item, h, d.lugar, d.lote)) {
          mueve(s, ev.id, t.lote, 'carro', item, t.huevos)
          v.cargado.push({ item, lote: t.lote, huevos: t.huevos })
        }
      }
      s.viajes[v.id] = v
      const carga = d.cargaId && s.cargas[d.cargaId]
      if (carga) { carga.estado = 'salio'; carga.viajeId = v.id }
      feed(s, ev, 'truck', `Salió a ${v.destino}`, lis(d.items).join(', '), { cantidad: -Object.values<number>(d.items ?? {}).reduce((a, b) => a + b, 0) })
      break
    }
    case 'viaje.volvio': {
      const v = s.viajes[d.viajeId]
      if (!v || v.estado === 'cerrado') break
      // Si ya se había contado antes, se deshace y se vuelve a contar.
      revertir(s, v.volvioEv ?? -1)
      const vuelve: Viaje['volvio'] = {}
      v.vendidoLote = []
      for (const item of new Set(v.cargado.map((c) => c.item))) {
        const parte = d.vuelve?.[item]
        const partes = v.cargado.filter((c) => c.item === item)
        let queda = Math.max(0, Math.min(parte?.huevos ?? 0, partes.reduce((a, c) => a + c.huevos, 0)))
        if (parte && queda > 0) vuelve[item] = { huevos: queda }
        for (const c of partes) {
          mueve(s, ev.id, c.lote, 'carro', item, -c.huevos)
          const q = Math.min(queda, c.huevos)
          if (q > 0) mueve(s, ev.id, c.lote, parte.lugar, item, q)
          queda -= q
          if (c.huevos > q) v.vendidoLote.push({ lote: c.lote, item, huevos: c.huevos - q })
        }
      }
      v.volvio = vuelve
      v.volvioEv = ev.id
      v.estado = 'contado'
      const vend = vendidoViaje(v)
      feed(s, ev, 'truck', `Se contó el viaje a ${v.destino}`, `Volvieron ${cubetasTexto(Object.values(vuelve).reduce((a, x) => a + x.huevos, 0))}. Vendido: ${cubetasTexto(Object.values(vend).reduce((a, b) => a + b, 0))}`)
      break
    }
    case 'viaje.dinero': {
      const v = s.viajes[d.viajeId]
      if (!v) break
      v.dinero = { efectivo: d.efectivo ?? 0, transferencias: d.transferencias ?? [], promos: d.promos ?? {}, precios: d.precios ?? {} }
      if (d.cerrar && v.estado !== 'cerrado') {
        v.estado = 'cerrado'
        v.cerradoEv = ev.id
        v.total = d.total
        const vend = Object.entries(vendidoViaje(v))
        const huevos = vend.reduce((x, [, h]) => x + h, 0)
        // Valor de cada referencia: el que se anotó, el precio por cubeta o, si falta alguno, en partes iguales por huevo.
        const bruto = vend.map(([item, h]): number | null => d.valores?.[item] ?? (d.precios?.[item] != null ? (d.precios[item] * h) / CUBETA : null))
        const suma = bruto.some((x) => x == null) ? 0 : bruto.reduce<number>((x, y) => x + (y ?? 0), 0)
        const lineas: Linea[] = vend.map(([item, h], i) => ({ item, huevos: h, unit: d.precios?.[item], total: Math.round(suma ? ((d.total ?? 0) * bruto[i]!) / suma : ((d.total ?? 0) * h) / (huevos || 1)) }))
        s.ventas.push({
          id: ev.id, tipo: 'novaterra', dia, en: ev.en, por: ev.por, lineas, total: d.total, pago: 'mixto', enCaja: false,
          efectivo: v.dinero.efectivo, transferencias: v.dinero.transferencias.map((t) => ({ banco: t.banco, valor: t.valor })),
          salidas: lineas.flatMap((l) => repartir(l.item, l.total, v.vendidoLote.filter((x) => x.item === l.item))),
        })
        feed(s, ev, 'cart', `Se cerró el viaje a ${v.destino}`, `${cubetasTexto(huevos)} vendidas`, { monto: d.total })
      }
      break
    }
    // Un domicilio pagado durante el viaje: la venta se registra al cerrarlo.
    case 'viaje.cobro': {
      const v = s.viajes[d.viajeId]
      if (!v || v.estado === 'cerrado') break
      v.cobros = v.cobros.filter((c) => !d.domicilioId || c.domicilioId !== d.domicilioId)
      v.cobros.push({ domicilioId: d.domicilioId, nombre: d.nombre ?? '', pago: d.pago, banco: d.banco, valor: d.valor })
      feed(s, ev, 'home', `Entregado a ${d.nombre || 'cliente'}`, 'Suma en el dinero del viaje', { monto: d.valor, pago: d.pago === 'efectivo' ? 'Efectivo' : d.banco })
      break
    }
    case 'carga.guardar': {
      const a = s.cargas[d.id]
      if (a?.estado === 'salio') break
      s.cargas[d.id] = { id: d.id, fecha: d.fecha, pedidos: d.pedidos ?? [], extras: d.extras ?? {}, listos: {}, estado: 'guardada', por: ev.por, en: ev.en }
      feed(s, ev, 'pickup', a ? 'Cambió la carga a Novaterra' : 'Nueva carga a Novaterra', `Para el ${d.fecha}`)
      break
    }
    case 'carga.alistar':
      if (s.cargas[d.id]) s.cargas[d.id].listos = d.listos ?? {}
      break
    case 'carga.borrar':
      if (s.cargas[d.id]?.estado === 'guardada') delete s.cargas[d.id]
      break
    case 'cliente.guardar':
      s.clientes[d.id] = { ...s.clientes[d.id], ...d }
      break
    case 'cliente.borrar':
      delete s.clientes[d.id]
      break
    case 'domicilio.guardar': {
      const antes = s.domicilios[d.id]
      s.domicilios[d.id] = { ...antes, ...d, estado: d.estado ?? antes?.estado ?? 'pendiente', por: antes?.por ?? ev.por }
      break
    }
    case 'domicilio.aviso':
      if (s.domicilios[d.id]) s.domicilios[d.id].avisadoEn = ev.en
      break
    case 'domicilio.estado': {
      const x = s.domicilios[d.id]
      if (!x) break
      if (d.estado) x.estado = d.estado
      if (d.estado === 'entregado') { x.entregadoEn = ev.en; x.entregadoPor = ev.por }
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
          x.motivo = d.motivo
          x.respuesta = undefined
          x.avisadoEn = undefined
        }
      }
      s.cancelados[`${d.zona}|${d.fecha}`] = { motivo: d.motivo, nueva: d.nuevaFecha }
      feed(s, ev, 'truck', `No se viaja el ${d.fecha}`, `${d.motivo}. Pasa al ${d.nuevaFecha}.`)
      delete s.diasExtra[`${d.zona}|${d.fecha}`]
      break
    }
    // Sí se va ese día, aunque no sea de los fijos o se hubiera cancelado.
    case 'dia.poner': {
      const k = `${d.zona}|${d.fecha}`
      delete s.cancelados[k]
      s.diasExtra[k] = true
      for (const x of Object.values(s.domicilios)) if (x.estado === 'por_confirmar' && x.movidoDe === d.fecha && x.zona === d.zona) x.estado = 'pendiente'
      feed(s, ev, 'truck', `Sí se viaja el ${d.fecha}`, '')
      break
    }
    case 'domicilio.respuesta': {
      const x = s.domicilios[d.id]
      if (!x) break
      if (d.respuesta === 'si') {
        x.estado = 'pendiente'
        x.respuesta = 'si'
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
      s.gastos.push({ id: ev.id, tipo: d.tipo, categoria: d.categoria, persona: d.persona, valor: d.valor, pago: d.pago, banco: d.banco, deCaja: d.tipo === 'caja' || (!!d.deCaja && d.pago === 'efectivo'), turno: d.tipo === 'caja' || d.deCaja ? turnoAbierto(s)?.id : undefined, fecha: d.fecha ?? dia, nota: d.nota, fijoId: d.fijoId, por: ev.por, en: ev.en })
      feed(s, ev, 'receipt', `Gasto, ${String(d.categoria).toLowerCase()}`, `${d.tipo === 'caja' ? 'De la caja' : d.tipo === 'personal' ? `Personal de ${d.persona}` : d.tipo === 'fijo' ? 'Gasto fijo' : 'Gasto variable'}${d.nota ? '. ' + d.nota : ''}`, { monto: -d.valor, pago: d.pago === 'efectivo' ? (d.tipo === 'caja' || d.deCaja ? 'Efectivo de la caja' : 'Efectivo') : d.banco || 'Transferencia', clase: 'gasto' })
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
    case 'caja.abrir': {
      const ant = turnoAbierto(s)
      if (ant) ant.sinCerrar = ev.en
      const c = (s.caja[d.fecha] ??= {})
      c.abierta ??= { efectivo: d.efectivo, por: ev.por, en: ev.en, huevos: d.huevos ?? {} }
      const vez = s.turnos.some((x) => x.dia === d.fecha)
      s.turnos.push({ id: ev.id, dia: d.fecha, en: ev.en, por: ev.por, efectivo: d.efectivo, huevos: d.huevos ?? {}, completo: d.cuenta === 'negocio', plata: d.plata })
      feed(s, ev, 'caja', vez ? 'Volvió a abrir la caja' : 'Abrió la caja', d.huevos ? cubetasTexto(Object.values<number>(d.huevos).reduce((x, y) => x + y, 0)) + (d.cuenta === 'negocio' ? ' en el negocio' : ' en la tienda. Antes solo se contaba esa parte') : '', { clase: 'caja', monto: d.efectivo })
      break
    }
    case 'caja.cerrar': {
      const dif = d.contado - d.esperado
      ;(s.caja[d.fecha] ??= {}).cerrada = { contado: d.contado, esperado: d.esperado, diferencia: dif, quedaManana: d.quedaManana ?? 0, nota: d.nota, por: ev.por, en: ev.en, billetes: d.billetes, monedas: d.monedas }
      let t = turnoAbierto(s)
      if (!t) s.turnos.push((t = { id: ev.id, dia: d.fecha, en: ev.en, por: ev.por, efectivo: 0, huevos: {}, completo: false }))
      // Los cierres de antes solo guardaban lo contado: si no se sacó nada, eso mismo fue lo que quedó.
      const plata: Plata | undefined = d.plata ?? (d.billetes && d.quedaManana === d.contado ? { b: d.billetes, m: d.monedas ?? 0 } : undefined)
      t.cierre = { id: ev.id, en: ev.en, por: ev.por, contado: d.contado, esperado: d.esperado, diferencia: dif, queda: d.quedaManana ?? d.contado, plata, sacado: d.contado - (d.quedaManana ?? d.contado), huevos: d.huevos, huevosDebe: d.huevosDebe, completo: d.cuenta === 'negocio', rato: !!d.rato, nota: d.nota }
      feed(s, ev, 'caja', `Cerró la caja${d.rato ? ' por un rato' : ''}, ${dif ? (dif > 0 ? 'sobraron ' : 'faltaron ') + moneda(Math.abs(dif)) : 'cuadró'}`, [`Contó ${moneda(d.contado)}`, d.nota].filter(Boolean).join('. '), { clase: 'caja', monto: d.quedaManana ?? d.contado })
      break
    }
    // Picados: siguen en el inventario, más baratos, y quedan anotados en su lote.
    case 'picado.registrar': {
      const hs = Math.round(d.huevos)
      if (hs <= 0) break
      const a = esCriollo(d.item) ? 'CP' : 'PIC'
      for (const t of tomar(s, ev.id, d.item, hs, d.lugar, d.lote)) {
        mueve(s, ev.id, t.lote, d.lugar, a, t.huevos)
        s.picados.push({ ev: ev.id, item: d.item, huevos: t.huevos, lote: t.lote, origen: 'suelto', nota: d.nota, por: ev.por, en: ev.en })
      }
      feed(s, ev, 'crack', `Picados, ${nombreItem(d.item)}`, `${cubetasTexto(hs)}${d.nota ? '. ' + d.nota : ''}`, { cantidad: hs, lote: d.lote })
      break
    }
    case 'danado.registrar': {
      const hs = Math.round(d.huevos)
      if (hs <= 0) break
      for (const t of tomar(s, ev.id, d.item, hs, d.lugar, d.lote)) s.danados.push({ ev: ev.id, id: ev.id, item: d.item, huevos: t.huevos, lote: t.lote, motivo: d.motivo ?? 'Dañados', nota: d.nota, por: ev.por, en: ev.en })
      feed(s, ev, 'crack', `Dañados, ${nombreItem(d.item)}`, `${d.motivo ?? ''}${d.nota ? '. ' + d.nota : ''}`, { cantidad: -hs, lote: d.lote })
      break
    }
    case 'lote.cerrar': {
      const hechos: number[] = []
      const sob = sobrantesLote(s, d.lote)
      for (const [k, v] of Object.entries(s.antes)) if (partir(k).lote === d.lote) mueveAntes(s, ev.id, k, -v)
      let total = 0
      for (const x of sob) {
        mueve(s, ev.id, d.lote, 'negocio', x.item, -x.huevos)
        const did = ev.id * 1000 + hechos.length
        s.danados.push({ ev: ev.id, id: did, item: x.item, huevos: x.huevos, lote: d.lote, motivo: 'Quedaban al cerrar el lote', nota: d.nota, por: ev.por, en: ev.en })
        hechos.push(did)
        total += x.huevos
      }
      if (s.lotes[d.lote]) s.lotes[d.lote] = { ...s.lotes[d.lote], abierto: false, cerradoEn: ev.en, hastaEv: ev.id }
      s.cierres[ev.id] = { lote: d.lote, sobrantes: sob, danados: hechos }
      s.ultimoCierreLote[d.lote] = ev.id
      feed(s, ev, 'box', `${loteNombre(d.lote)} cerrado`, total ? `${cubetasTexto(total)} pasaron a dañados` : 'No quedaba nada', { cantidad: -total, lote: d.lote })
      break
    }
    case 'lote.reabrir': {
      const id = s.ultimoCierreLote[d.lote]
      const c = id ? s.cierres[id] : null
      if (!c || s.anulados.has(id)) break
      revertir(s, id)
      s.danados = s.danados.filter((x) => !c.danados.includes(x.id))
      if (s.lotes[d.lote]) s.lotes[d.lote] = { abierto: true, desde: s.lotes[d.lote].desde, desdeEv: s.lotes[d.lote].desdeEv }
      delete s.cierres[id]
      delete s.ultimoCierreLote[d.lote]
      for (const m of s.movimientos) if (m.id === id) m.anulado = true
      feed(s, ev, 'box', `${loteNombre(d.lote)} reabierto`, 'Volvieron a quedar sus huevos en el inventario', { lote: d.lote })
      break
    }
    case 'caja.retirar': {
      const valor = Math.round(Number(d.valor))
      if (!(valor > 0)) break
      const motivo = String(d.motivo || 'Sin motivo'), tarde = typeof d.hecho === 'number' && ev.en - d.hecho > 10 * 60_000
      s.retiros.push({ id: ev.id, valor, motivo, nota: d.nota, dia: tarde ? diaDe(d.hecho) : dia, en: ev.en, por: ev.por, turno: turnoAbierto(s)?.id, hecho: tarde ? d.hecho : undefined })
      feed(s, ev, 'manocoins', `Retiro de la caja, ${motivo.toLowerCase()}`, d.nota ?? '', { monto: -valor, pago: 'Efectivo de la caja' })
      break
    }
    case 'anular': {
      // Con `cid` se puede anular también lo que todavía no ha llegado al servidor.
      const r = (d.cid ? s.porCid[d.cid] : d.ref) as number
      if (!r || s.anulados.has(r)) break
      const contado = Object.values(s.viajes).find((v) => v.volvioEv === r)
      if (contado?.estado === 'cerrado') break // primero hay que anular el cierre
      const salio = Object.values(s.viajes).find((v) => v.cargaEv === r)
      if (salio?.estado === 'cerrado') break
      s.anulados.add(r)
      revertir(s, r)
      if (contado) { contado.estado = 'abierto'; contado.volvio = undefined; contado.volvioEv = undefined; contado.vendidoLote = [] }
      if (salio) {
        if (salio.volvioEv) revertir(s, salio.volvioEv)
        const c = salio.cargaId ? s.cargas[salio.cargaId] : undefined
        if (c) { c.estado = 'guardada'; c.viajeId = undefined }
        delete s.viajes[salio.id]
      }
      for (const x of s.entradas) if (x.ev === r) x.anulado = true
      for (const x of s.picados) if (x.ev === r) x.anulado = true
      for (const x of s.turnos) if (x.cierre?.id === r) x.cierre = undefined
      s.turnos = s.turnos.filter((x) => x.id !== r)
      for (const v of s.ventas) if (v.id === r) {
        v.anulada = true
        // Anular el cierre de un viaje lo deja otra vez por cerrar.
        if (v.tipo === 'novaterra') for (const x of Object.values(s.viajes)) if (x.cerradoEv === r) { x.estado = 'contado'; x.total = undefined; x.cerradoEv = undefined }
      }
      for (const g of s.gastos) if (g.id === r) g.anulado = true
      for (const x of s.retiros) if (x.id === r) x.anulado = { por: ev.por, en: ev.en }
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

/** El turno de caja que está abierto, si hay uno. */
export function turnoAbierto(s: Estado): Turno | undefined {
  const t = s.turnos.at(-1)
  return t && !t.cierre && !t.sinCerrar ? t : undefined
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
/** Lo que hay en el negocio (lo que va en el carro se cuenta aparte). */
export function resumenInventario(s: Estado): Grupo {
  let pesadas = 0, porPesar = 0, otras = 0
  for (const [i, h] of Object.entries(existencias(s, 'negocio'))) {
    if (SIN_PESAR.some((x) => x.id === i)) porPesar += h
    else if (OTRAS.some((o) => o.id === i)) otras += h
    else pesadas += h
  }
  return { pesadas, porPesar, otras, total: pesadas + porPesar + otras }
}

/** Huevos de una referencia que hay en el negocio, por lote. */
export function detalleItem(s: Estado, item: string): Record<string, number> {
  const r: Record<string, number> = {}
  for (const [k, v] of Object.entries(s.stock)) {
    const p = partir(k)
    if (p.item === item && p.lugar !== 'carro') r[p.lote] = (r[p.lote] ?? 0) + v
  }
  return r
}

export function totalesLote(s: Estado): { id: string; huevos: number; abierto: boolean; desde: number }[] {
  return Object.entries(s.lotes).map(([id, l]) => ({ id, huevos: stockTotal(s, { lote: id }) - stockTotal(s, { lote: id, lugar: 'carro' }), abierto: l.abierto, desde: l.desde }))
}

export function sobrantesLote(s: Estado, lote: string) {
  const r: { item: string; huevos: number }[] = []
  for (const [k, v] of Object.entries(s.stock)) {
    const p = partir(k)
    if (p.lote === lote && p.lugar !== 'carro' && v > 0) r.push({ item: p.item, huevos: v })
  }
  return r
}

const ORDEN: string[] = [...PESADAS.map((p) => `${p.id}.R`), ...PESADAS.map((p) => `${p.id}.D`), ...OTRAS.map((o) => o.id), ...SIN_PESAR.map((x) => x.id)]
/** Existencias de un lugar, por artículo y en el orden de siempre. Si un lote quedó debiendo, se descuenta de los otros: así todas las pantallas dicen lo mismo. */
export function existencias(s: Estado, lugar: Lugar): Record<string, number> {
  const r: Record<string, number> = {}
  for (const [k, v] of Object.entries(s.stock)) {
    const p = partir(k)
    if (p.lugar === lugar) r[p.item] = (r[p.item] ?? 0) + v
  }
  return Object.fromEntries(Object.entries(r).filter(([, h]) => h > 0).sort(([a], [b]) => ORDEN.indexOf(a) - ORDEN.indexOf(b)))
}

// ─── Caja ───────────────────────────────────────────────────────────────────

export type CajaAhora = { turno?: Turno; ventas: Venta[]; gastos: Gasto[]; base: number; efectivo: number; transferencias: number; gasto: number; retirado: number; debe: number; huevosVendidos: number }
/** Lo que debe haber ahora mismo: con cuánto se abrió, más lo vendido en efectivo, menos los gastos y lo que se retiró. */
export function cajaAhora(s: Estado, turno = turnoAbierto(s)): CajaAhora {
  const ventas = turno ? s.ventas.filter((v) => !v.anulada && v.turno === turno.id) : []
  const gastos = turno ? s.gastos.filter((g) => !g.anulado && g.deCaja && g.turno === turno.id) : []
  const base = turno?.efectivo ?? 0
  const efectivo = ventas.reduce((a, v) => a + v.efectivo, 0)
  const gasto = gastos.reduce((a, g) => a + g.valor, 0)
  const retirado = turno ? s.retiros.filter((x) => !x.anulado && x.turno === turno.id).reduce((a, x) => a + x.valor, 0) : 0
  return {
    turno, ventas, gastos, base, efectivo, gasto, retirado, debe: base + efectivo - gasto - retirado,
    transferencias: ventas.reduce((a, v) => a + v.transferencias.reduce((x, t) => x + t.valor, 0), 0),
    huevosVendidos: ventas.reduce((a, v) => a + v.lineas.reduce((x, l) => x + l.huevos, 0), 0),
  }
}
export const ultimoCierre = (s: Estado): Turno | undefined => [...s.turnos].reverse().find((t) => t.cierre)

/** Lo que se retiró con la caja ya cerrada, después del último cierre. */
export function retiradoCerrada(s: Estado): number {
  const k = ultimoCierre(s)?.cierre
  return k && !turnoAbierto(s) ? s.retiros.filter((x) => !x.anulado && x.turno == null && x.id > k.id).reduce((a, x) => a + x.valor, 0) : 0
}
/** El efectivo que hay ahora en la caja, abierta o cerrada. */
export const enCaja = (s: Estado): number => (turnoAbierto(s) ? cajaAhora(s).debe : (ultimoCierre(s)?.cierre?.queda ?? 0) - retiradoCerrada(s))
/** Todo lo que se ha sacado, de lo más nuevo a lo más viejo: los retiros y lo que se sacó al cerrar. */
export const todosRetiros = (s: Estado): Retiro[] => [
  ...s.retiros,
  ...s.turnos.flatMap(({ id, cierre: k }): Retiro[] => (k && k.sacado > 0 ? [{ id: k.id, valor: k.sacado, motivo: 'Se sacó al cerrar', dia: diaDe(k.en), en: k.en, por: k.por, turno: id, alCerrar: true }] : [])),
].sort((a, b) => b.en - a.en || b.id - a.id)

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
  /** Lo que salió del efectivo de la caja. */
  caja: number
  empresa: number
  fijos: number
  variables: number
  personal: number
  porPersona: Record<string, number>
  porCategoria: { nombre: string; tipo: Gasto['tipo']; persona?: string; valor: number }[]
  lista: Gasto[]
}
/** A cuál de las cuentas del negocio pertenece un gasto: cada uno suma en una sola. */
export const cuentaDe = (g: Gasto): 'caja' | 'fijo' | 'variable' | 'personal' => (g.tipo === 'personal' || g.tipo === 'fijo' ? g.tipo : g.tipo === 'caja' || g.deCaja ? 'caja' : 'variable')
export function resumenGastos(s: Estado, mes: string): ResumenGastos {
  const lista = s.gastos.filter((g) => !g.anulado && mesDe(g.fecha) === mes)
  const r: ResumenGastos = { mes, total: 0, caja: 0, empresa: 0, fijos: 0, variables: 0, personal: 0, porPersona: {}, porCategoria: [], lista }
  const cat = new Map<string, ResumenGastos['porCategoria'][number]>()
  for (const g of lista) {
    r.total += g.valor
    if (g.tipo === 'personal') {
      r.personal += g.valor
      r.porPersona[g.persona ?? '—'] = (r.porPersona[g.persona ?? '—'] ?? 0) + g.valor
    } else if (cuentaDe(g) === 'caja') r.caja += g.valor
    else {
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

// ─── Días de viaje ──────────────────────────────────────────────────────────

/** Los días fijos, o unos de arranque mientras nadie los ha elegido. */
export const DESTINOS_BASE: Destino[] = [
  { id: 'novaterra', nombre: 'Novaterra', dias: [2, 5], hora: '10:00', activo: true, zona: 'novaterra' },
  { id: 'detal', nombre: 'Domicilios al detal', dias: [1, 3, 5], hora: '15:00', activo: true, zona: 'detal' },
]
export const destinosDe = (s: Estado) => (s.destinos.length ? s.destinos : DESTINOS_BASE)
/** ¿Se va ese día? Primero mandan los cambios sueltos y después los días fijos. */
export function vamos(s: Estado, zona: Destino['zona'], fecha: string): boolean {
  const k = `${zona}|${fecha}`
  if (s.cancelados[k]) return false
  if (s.diasExtra[k]) return true
  return destinosDe(s).some((d) => d.zona === zona && d.activo && d.dias.includes(diaSemana(fecha)))
}
/** El día de viaje más cercano después de una fecha. */
export function siguienteViaje(s: Estado, zona: Destino['zona'], despues: string): string | null {
  for (let i = 1; i <= 35; i++) {
    const f = sumarDias(despues, i)
    if (vamos(s, zona, f)) return f
  }
  return null
}

// ─── Cargas ─────────────────────────────────────────────────────────────────

/** Todo lo de una carga en huevos: lo pedido, lo de más y la suma. */
export function contenidoCarga(s: Estado, pedidos: string[], extras: Record<string, number>) {
  const pedido: Record<string, number> = {}, total: Record<string, number> = {}
  for (const id of pedidos) for (const l of s.domicilios[id]?.lineas ?? []) pedido[l.item] = (pedido[l.item] ?? 0) + l.cubetas * CUBETA
  for (const o of [pedido, extras]) for (const [k, h] of Object.entries(o)) if (h > 0) total[k] = (total[k] ?? 0) + h
  return { pedido, total }
}

// ─── Un lote por dentro ─────────────────────────────────────────────────────

export type InfoLote = {
  id: string; abierto: boolean; desde: number; cerradoEn?: number
  /** Todo en huevos. */
  llegaron: number; vendidas: number; carro: number; queda: number; danados: number; picados: number
  plata: number
  canal: { tienda: number; domicilio: number; mayor: number }
  refs: { item: string; vendio: number; carro: number; queda: number }[]
  perdidas: { tipo: 'Dañados' | 'Picados'; item: string; huevos: number; en: number; por: string; texto: string }[]
}
export function infoLote(s: Estado, id: string, pasado?: LoteEstado): InfoLote {
  const l = pasado ?? s.lotes[id]
  const r: InfoLote = { id, abierto: !!l?.abierto, desde: l?.desde ?? 0, cerradoEn: l?.cerradoEn, llegaron: 0, vendidas: 0, carro: 0, queda: 0, danados: 0, picados: 0, plata: 0, canal: { tienda: 0, domicilio: 0, mayor: 0 }, refs: [], perdidas: [] }
  if (!l) return r
  // Lo de este lote va desde el registro que lo abrió hasta que el mismo color se volvió a usar.
  const tope = pasado ? pasado.hastaEv ?? 0 : Infinity
  const mio = (ev: number) => ev >= l.desdeEv && ev <= tope
  const refs: Record<string, InfoLote['refs'][number]> = {}
  const ref = (item: string) => (refs[item] ??= { item, vendio: 0, carro: 0, queda: 0 })
  for (const e of s.entradas) if (!e.anulado && e.lote === id && mio(e.ev)) r.llegaron += e.huevos
  const vende = (item: string, h: number, canal: keyof InfoLote['canal']) => { r.vendidas += h; r.canal[canal] += h; ref(item).vendio += h }
  for (const v of s.ventas) {
    if (v.anulada || !mio(v.id)) continue
    for (const x of v.salidas) if (x.lote === id) {
      r.plata += x.total
      if (v.tipo !== 'novaterra') vende(x.item, x.huevos, v.tipo)
    }
  }
  for (const v of Object.values(s.viajes)) if (mio(v.volvioEv ?? -1)) for (const x of v.vendidoLote) if (x.lote === id) vende(x.item, x.huevos, 'domicilio')
  if (!pasado) for (const [k, h] of Object.entries(s.stock)) {
    const p = partir(k)
    if (p.lote !== id || !h) continue
    if (p.lugar === 'carro') { r.carro += h; ref(p.item).carro += h }
    else { r.queda += h; ref(p.item).queda += h }
  }
  for (const d of s.danados) if (!d.anulado && d.lote === id && mio(d.ev)) {
    r.danados += d.huevos
    r.perdidas.push({ tipo: 'Dañados', item: d.item, huevos: d.huevos, en: d.en, por: d.por, texto: d.nota || d.motivo })
  }
  for (const d of s.picados) if (!d.anulado && d.lote === id && mio(d.ev)) {
    r.picados += d.huevos
    r.perdidas.push({ tipo: 'Picados', item: d.item, huevos: d.huevos, en: d.en, por: d.por, texto: d.nota || (d.origen === 'pesaje' ? 'Salieron del pesaje' : d.origen === 'entrada' ? 'Llegaron picados' : 'Se picaron') })
  }
  r.perdidas.sort((a, b) => b.en - a.en)
  r.refs = Object.values(refs).filter((x) => x.vendio || x.carro || x.queda)
  return r
}

/** Qué registros se pueden anular desde el historial. Los de mover cubetas ya no: son solo un recuerdo. */
export const sePuedeAnular = (m: Movimiento) => !m.anulado && /^(entrada|pesaje|venta|carro|viaje\.(volvio|dinero)|gasto|danado|picado|caja\.retirar)/.test(m.tipo)
