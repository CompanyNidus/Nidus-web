// Rutas a pie por Novaterra: máximo 4 cubetas por viaje, gastando el menor tiempo y esfuerzo.
import type { Cliente } from './motor'
import { NOVA } from './novaterra'

export const MAX_CUBETAS = 4
/** Metros por minuto, caminando con carga. */
export const PASO = 75
export const COLC: Record<string, string> = { Canelo: '#9C3A1C', Roble: '#B07F42', Guayacán: '#1F5163', Cerezo: '#4A6641', Caoba: '#6E141B', Cedro: '#6B6621', Nogal: '#1E5F5B', Ciprés: '#735619', Arrayán: '#8E5A33', Zapán: '#5E706E' }
export const CONJUNTOS = ['Cedro', 'Caoba', 'Cerezo', 'Guayacán', 'Roble', 'Canelo', 'Zapán', 'Arrayán', 'Nogal', 'Ciprés']

export const metros = (m: number) => (m >= 1000 ? (m / 1000).toFixed(1).replace('.', ',') + ' km' : m + ' m')
export const minutos = (m: number) => Math.max(1, Math.round(m / PASO))
export const distancia = (a: string, b: string) => NOVA.dm[a][b]
export const camino = (a: string, b: string): number[][] => NOVA.cam[a + '>' + b] ?? [...NOVA.cam[b + '>' + a]].reverse()

const limpia = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\b(novaterra|conjunto|el|los|las|la)\b/g, '').replace(/[^a-z]/g, '')
/** Reconoce el conjunto aunque lo hayan escrito distinto: «novaterra cerezo», «Guayacan», «Arrayanes». */
export function conjuntoDe(c: Pick<Cliente, 'conjunto' | 'vivienda'> | undefined): string | null {
  const t = limpia(c?.conjunto ?? '')
  if (!t || c?.vivienda === 'casa') return null
  return CONJUNTOS.find((k) => { const x = limpia(k); return t === x || t === x + 's' || t === x + 'es' }) ?? null
}

export type Parada = { con: string; n: number; ped: { id: string; n: number }[] }
export type Viajecito = { par: Parada[]; n: number; m: number; min: number }
export type Plan = { v: Viajecito[]; m: number; min: number; /** Metros si se llevara cada pedido por separado. */ solo: number }
type Bulto = { id: string; con: string; n: number }

const agrupa = (l: Bulto[]): Parada[] => {
  const g: Parada[] = []
  for (const b of l) {
    const e = g.find((x) => x.con === b.con)
    if (e) { e.n += b.n; e.ped.push({ id: b.id, n: b.n }) } else g.push({ con: b.con, n: b.n, ped: [{ id: b.id, n: b.n }] })
  }
  return g
}
const ordenes = <T,>(l: T[]): T[][] => (l.length < 2 ? [l] : l.flatMap((x, k) => ordenes([...l.slice(0, k), ...l.slice(k + 1)]).map((r) => [x, ...r])))

/** El mejor orden de un viaje. Cuentan los metros y también cuánto peso se lleva en cada tramo. */
function mejorOrden(l: Bulto[]): { cos: number; m: number; par: Parada[]; n: number } | null {
  const n = l.reduce((a, x) => a + x.n, 0)
  if (n > MAX_CUBETAS) return null
  let r: { cos: number; m: number; par: Parada[]; n: number } | null = null
  for (const o of ordenes(agrupa(l))) {
    let de = 'Nidus', carga = n, cos = 0, m = 0
    for (const x of o) { const z = distancia(de, x.con); cos += z * (1 + 0.12 * carga); m += z; carga -= x.n; de = x.con }
    const z = distancia(de, 'Nidus')
    cos += z + 60; m += z
    if (!r || cos < r.cos) r = { cos, m, par: o, n }
  }
  return r
}

/** Con pocos pedidos prueba todas las formas de agruparlos. */
function exacto(it: Bulto[]): Bulto[][] {
  const N = it.length, T = 1 << N, costo = new Float64Array(T).fill(Infinity)
  const de = (m: number) => it.filter((_, k) => (m >> k) & 1)
  for (let m = 1; m < T; m++) { const v = mejorOrden(de(m)); if (v) costo[m] = v.cos }
  const C = new Float64Array(T).fill(Infinity), E = new Int32Array(T)
  C[0] = 0
  for (let m = 1; m < T; m++) {
    const b = m & -m
    for (let s = m; s; s = (s - 1) & m) if (s & b && costo[s] < Infinity && C[m ^ s] + costo[s] < C[m]) { C[m] = C[m ^ s] + costo[s]; E[m] = s }
  }
  const r: Bulto[][] = []
  for (let m = T - 1; m; m ^= E[m]) r.push(de(E[m]))
  return r
}

/** Con muchos pedidos va uniendo los viajes que más camino ahorran, hasta que no se pueda mejorar. */
function rapido(it: Bulto[]): Bulto[][] {
  const g = it.map((x) => [x])
  for (;;) {
    let mejor = 0, par: [number, number] | null = null
    for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) {
      const v = mejorOrden([...g[i], ...g[j]])
      if (!v) continue
      const ahorra = mejorOrden(g[i])!.cos + mejorOrden(g[j])!.cos - v.cos
      if (ahorra > mejor) { mejor = ahorra; par = [i, j] }
    }
    if (!par) return g
    g[par[0]] = [...g[par[0]], ...g[par[1]]]
    g.splice(par[1], 1)
  }
}

export function planear(pedidos: Bulto[]): Plan {
  const llenos: Bulto[][] = [], it: Bulto[] = []
  for (const p of pedidos) {
    let q = p.n
    while (q >= MAX_CUBETAS) { llenos.push([{ ...p, n: MAX_CUBETAS }]); q -= MAX_CUBETAS }
    if (q > 0) it.push({ ...p, n: q })
  }
  const grupos = [...llenos, ...(it.length <= 10 ? exacto(it) : rapido(it))]
  const v = grupos.map((g) => { const x = mejorOrden(g)!; return { par: x.par, n: x.n, m: x.m, min: Math.round(x.m / PASO + x.par.reduce((a, y) => a + y.ped.length * 3, 0)) } })
  v.sort((a, b) => b.m - a.m) // el más largo primero, con las piernas frescas
  return {
    v, m: v.reduce((a, x) => a + x.m, 0), min: v.reduce((a, x) => a + x.min, 0),
    solo: pedidos.reduce((a, p) => a + 2 * distancia('Nidus', p.con) * Math.ceil(p.n / MAX_CUBETAS), 0),
  }
}
