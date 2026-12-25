// Permisos por sección: cada persona puede no ver, solo ver o ver y editar cada parte del sistema.
// Los administradores tienen todo y son los únicos que manejan las cuentas.
// El servidor (servidor-api/index.php) aplica las mismas reglas: si algo cambia aquí, cámbialo allá.
import type { NombreIcono } from './iconos'

export type Nivel = 0 | 1 | 2
export const SECCIONES = [
  { id: 'inventario', t: 'Inventario', s: 'Llegadas, pesaje, dañados y lotes', i: 'box' },
  { id: 'vender', t: 'Vender', s: 'Ventas en la tienda y por mayor', i: 'cart', dos: true },
  { id: 'domicilios', t: 'Domicilios', s: 'Agenda, pedidos, carga, viajes y mapa', i: 'truck' },
  { id: 'clientes', t: 'Clientes', s: 'Nombres, direcciones y teléfonos', i: 'user' },
  { id: 'caja', t: 'Caja', s: 'Abrir, cerrar, retirar dinero y ver cada día', i: 'caja' },
  { id: 'gastos', t: 'Gastos de la caja', s: 'Lo que sale del efectivo de la caja', i: 'receipt' },
  { id: 'negocio', t: 'Gastos del negocio', s: 'Fijos, variables, personales y tope', i: 'chart' },
  { id: 'precios', t: 'Precios', s: 'Al detal, por mayor y la página', i: 'tag' },
] as const satisfies readonly { id: string; t: string; s: string; i: NombreIcono; /** Sin nada que solo mirar: es No o Sí. */ dos?: boolean }[]
export type Sec = (typeof SECCIONES)[number]['id']
export type Permisos = Record<Sec, Nivel>
export const NIVELES = ['No', 'Ver', 'Editar'] as const

export const TODO: Permisos = { inventario: 2, vender: 2, domicilios: 2, clientes: 2, caja: 2, gastos: 2, negocio: 2, precios: 2 }
/** Lo que tenía un empleado antes de que hubiera permisos: así nadie pierde nada al actualizar. */
export const EMPLEADO: Permisos = { inventario: 2, vender: 2, domicilios: 2, clientes: 2, caja: 2, gastos: 2, negocio: 0, precios: 1 }

/** Los permisos que valen: el administrador todo; el empleado lo suyo sobre lo de siempre. */
export function permisosDe(rol: string | undefined, p?: Partial<Record<string, number>> | null): Permisos {
  if (rol !== 'empleado') return TODO
  const r = { ...EMPLEADO }
  for (const s of SECCIONES) { const n = p?.[s.id]; if (n === 0 || n === 1 || n === 2) r[s.id] = n }
  return r
}

/** A qué sección pertenece cada registro (para saber quién lo puede guardar). */
export function seccionDe(tipo: string, d: Record<string, unknown> = {}): Sec | null {
  if (/^(entrada|pesaje|mover|picado|danado|lote)\b/.test(tipo)) return 'inventario' // «mover» ya no se hace, pero hay registros viejos
  if (tipo === 'venta.registrar') return d.tipo === 'domicilio' ? 'domicilios' : 'vender'
  if (/^(carro|viaje|carga|domicilio|destinos|dia)\./.test(tipo)) return 'domicilios'
  if (tipo.startsWith('cliente.')) return 'clientes'
  if (tipo.startsWith('caja.')) return 'caja'
  if (tipo === 'gasto.registrar') return d.tipo === 'caja' || d.deCaja === true ? 'gastos' : 'negocio'
  if (/^(fijo|config|personas)\./.test(tipo)) return 'negocio'
  if (tipo.startsWith('precios.')) return 'precios'
  return null
}

/** Qué hace falta para abrir cada pantalla (por su dirección). Sin regla, la ve cualquiera. */
export function reglaDe(r: string[]): [Sec, Nivel] | null {
  const [id = '', a, b] = r
  switch (id) {
    case 'inventario': case 'ref': case 'perdidas': case 'lotes': return ['inventario', 1]
    case 'lote': return ['inventario', b === 'cerrar' ? 2 : 1]
    case 'entrada': case 'pesar': case 'danados': return ['inventario', 2]
    case 'venta': case 'mayor': return ['vender', 2]
    case 'domicilios': case 'mapa': case 'viajes': return ['domicilios', 1]
    case 'carga': return ['domicilios', a === 'nueva' || b ? 2 : 1]
    case 'entregar': case 'noir': case 'avisos': case 'domicilio': case 'viaje': case 'dias': return ['domicilios', 2]
    case 'clientes': return ['clientes', 1]
    case 'cliente': return ['clientes', a === 'nuevo' ? 2 : 1]
    case 'caja': case 'cajadias': case 'retiros': return ['caja', 1]
    case 'abrir': case 'cerrar': case 'retirar': return ['caja', 2]
    case 'gastos': return ['gastos', 1]
    case 'gasto': return !a || a === 'caja' ? ['gastos', 2] : ['negocio', 2]
    case 'negocio': case 'fijos': case 'variables': case 'personal': return ['negocio', 1]
    case 'tope': return ['negocio', 2]
    case 'precios': case 'precio': case 'preciomayor': return ['precios', 1]
    default: return null
  }
}
/** Si con estos permisos se puede abrir una dirección como «/carga/nueva». */
export const dejaCon = (p: Permisos, ruta: string) => { const g = reglaDe(ruta.split('/').filter(Boolean)); return !g || p[g[0]] >= g[1] }
