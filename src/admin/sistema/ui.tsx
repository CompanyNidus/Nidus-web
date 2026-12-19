// Piezas visuales del sistema: pantallas, tarjetas, botones, contadores y hojas.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ICONOS, type NombreIcono } from './iconos'

// ─── Ruta (se guarda en el # de la dirección, así «atrás» del celular funciona) ──

const leer = () => decodeURIComponent(location.hash.replace(/^#/, '')) || '/'
export function useRuta(): [string, (r: string) => void, () => void] {
  const [r, setR] = useState(leer)
  useEffect(() => {
    const f = () => { setR(leer()); window.scrollTo({ top: 0 }) }
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [])
  return [r, (x) => { location.hash = x }, () => history.back()]
}

// ─── Íconos ─────────────────────────────────────────────────────────────────

export function Icono({ n, size = 22, className = '' }: { n: NombreIcono; size?: number; className?: string }) {
  return <svg aria-hidden viewBox="0 0 256 256" width={size} height={size} className={`shrink-0 ${className}`} dangerouslySetInnerHTML={{ __html: ICONOS[n] }} />
}

export type Tono = 'borgona' | 'dorado' | 'verde' | 'azul' | 'rojo' | 'gris' | 'morado' | 'naranja'
const TONOS: Record<Tono, [string, string]> = {
  borgona: ['#A3213A', '#6B0F1A'], dorado: ['#D9A850', '#A87326'], verde: ['#2FB574', '#0E7A47'], azul: ['#4C8DF0', '#2457C5'],
  rojo: ['#F0574E', '#C41E25'], gris: ['#8E8486', '#5E5456'], morado: ['#9A6BE0', '#5E34B3'], naranja: ['#F59A4A', '#D2561C'],
}
/** Ícono sobre una ficha de color con brillo. */
export function Ficha({ n, tono = 'borgona', size = 44 }: { n: NombreIcono; tono?: Tono; size?: number }) {
  const [a, b] = TONOS[tono]
  return (
    <span className="grid shrink-0 place-items-center text-white" style={{ width: size, height: size, borderRadius: size * 0.34, background: `linear-gradient(145deg,${a},${b})`, boxShadow: `inset 0 1px 0 #ffffff66, inset 0 -6px 10px -6px #00000040, 0 10px 16px -10px ${b}` }}>
      <Icono n={n} size={size * 0.5} />
    </span>
  )
}

// ─── Estructura ─────────────────────────────────────────────────────────────

/** Una pantalla con título y botón de volver. `pie` queda fijo abajo (botón principal). */
export function Pantalla({ titulo, sub, atras, derecha, pie, children, oscuro }: { titulo: string; sub?: string; atras?: () => void; derecha?: ReactNode; pie?: ReactNode; children: ReactNode; oscuro?: boolean }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className={`sticky top-0 z-20 flex items-center gap-3 px-4 pb-3 pt-[max(0.9rem,env(safe-area-inset-top))] backdrop-blur-xl ${oscuro ? 'bg-terra text-cream-lt' : 'bg-[#F7F5F3]/90'}`}>
        {atras && (
          <button onClick={atras} aria-label="Volver" className="btn-press grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white shadow-[0_1px_0_#0001,0_8px_16px_-10px_#0006]">
            <Icono n="back" size={20} />
          </button>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[1.35rem] font-semibold leading-tight tracking-tight">{titulo}</h1>
          {sub && <p className="truncate text-[0.82rem] text-[#706264]">{sub}</p>}
        </div>
        {derecha}
      </header>
      <div className={`flex flex-1 flex-col gap-3 px-4 pt-1 ${pie ? 'pb-[calc(11rem+env(safe-area-inset-bottom))]' : 'pb-[calc(7.5rem+env(safe-area-inset-bottom))]'}`}>{children}</div>
      {pie && <div className="fixed inset-x-0 bottom-0 z-30 bg-gradient-to-t from-[#F7F5F3] via-[#F7F5F3]/95 to-transparent px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-6"><div className="mx-auto max-w-md">{pie}</div></div>}
    </div>
  )
}

export function Tarjeta({ children, className = '', onClick, as = 'div' }: { children: ReactNode; className?: string; onClick?: () => void; as?: 'div' | 'button' }) {
  const base = `rounded-[1.4rem] bg-white p-4 text-left shadow-[0_1px_0_#1b0e1008,0_18px_36px -26px #1b0e1055] ${onClick ? 'btn-press cursor-pointer' : ''} ${className}`
  return as === 'button' || onClick ? <button type="button" onClick={onClick} className={`block w-full ${base}`}>{children}</button> : <div className={base}>{children}</div>
}

export const Titulo = ({ children, derecha }: { children: ReactNode; derecha?: ReactNode }) => (
  <div className="mt-2 flex items-end justify-between px-1"><h2 className="text-[0.78rem] font-semibold uppercase tracking-[0.12em] text-[#706264]">{children}</h2>{derecha}</div>
)

/** Fila con ficha de ícono, título, detalle y algo a la derecha. */
export function Fila({ n, tono, titulo, sub, derecha, onClick }: { n?: NombreIcono; tono?: Tono; titulo: ReactNode; sub?: ReactNode; derecha?: ReactNode; onClick?: () => void }) {
  const cuerpo = (
    <div className="flex items-center gap-3">
      {n && <Ficha n={n} tono={tono} size={42} />}
      <div className="min-w-0 flex-1"><div className="truncate font-semibold leading-tight">{titulo}</div>{sub && <div className="mt-0.5 truncate text-[0.85rem] text-[#706264]">{sub}</div>}</div>
      {derecha}
      {onClick && !derecha && <Icono n="right" size={18} className="text-[#B7A9A6]" />}
    </div>
  )
  return onClick ? <button type="button" onClick={onClick} className="btn-press block w-full rounded-2xl text-left">{cuerpo}</button> : cuerpo
}

// ─── Botones y campos ───────────────────────────────────────────────────────

export function Boton({ children, onClick, tipo = 'principal', disabled, icono, className = '' }: { children: ReactNode; onClick?: () => void; tipo?: 'principal' | 'suave' | 'peligro' | 'borde'; disabled?: boolean; icono?: NombreIcono; className?: string }) {
  const est = {
    principal: 'text-white bg-[linear-gradient(145deg,#8A1B2E,#6B0F1A)] shadow-[inset_0_1px_0_#ffffff3d,0_14px_26px_-14px_#6b0f1acc]',
    suave: 'bg-[#F5E6E4] text-terra',
    borde: 'bg-white text-terra shadow-[inset_0_0_0_1.5px_#6b0f1a33]',
    peligro: 'bg-[#FCE4E2] text-[#B3261E]',
  }[tipo]
  return (
    <button type="button" disabled={disabled} onClick={onClick} className={`btn-press flex min-h-14 w-full items-center justify-center gap-2 rounded-full px-6 text-[1.02rem] font-semibold tracking-tight disabled:cursor-default disabled:bg-[#E9E2DC] disabled:bg-none disabled:text-[#9A8F8D] disabled:shadow-none ${est} ${className}`}>
      {icono && <Icono n={icono} size={20} />}{children}
    </button>
  )
}

export function Campo({ etiqueta, valor, onChange, tipo = 'text', placeholder, ayuda, numerico, grande }: { etiqueta?: string; valor: string; onChange: (v: string) => void; tipo?: string; placeholder?: string; ayuda?: string; numerico?: boolean; grande?: boolean }) {
  return (
    <label className="block">
      {etiqueta && <span className="mb-1 block px-1 text-[0.85rem] font-semibold text-[#4A3F41]">{etiqueta}</span>}
      <input
        type={tipo}
        value={valor}
        inputMode={numerico ? 'numeric' : undefined}
        pattern={numerico ? '[0-9]*' : undefined}
        placeholder={placeholder}
        onChange={(e) => onChange(numerico ? e.target.value.replace(/\D/g, '') : e.target.value)}
        className={`w-full rounded-2xl border-0 bg-white px-4 font-medium text-ink shadow-[inset_0_0_0_1px_#6b0f1a22] outline-none placeholder:text-[#B7A9A6] focus:shadow-[inset_0_0_0_2.5px_#6B0F1A] ${grande ? 'h-16 text-[1.8rem] tracking-tight' : 'h-13 text-[1.02rem]'}`}
      />
      {ayuda && <span className="mt-1 block px-1 text-[0.8rem] text-[#706264]">{ayuda}</span>}
    </label>
  )
}

/** Cantidad con − y +, y también se puede escribir (teclado numérico). */
export function Contador({ valor, onChange, max, paso = 1, pequeno, etiqueta }: { valor: number; onChange: (n: number) => void; max?: number; paso?: number; pequeno?: boolean; etiqueta?: string }) {
  const [txt, setTxt] = useState<string | null>(null)
  const tope = (n: number) => Math.max(0, max != null ? Math.min(max, n) : n)
  const h = pequeno ? 'h-9 w-9' : 'h-11 w-11'
  return (
    <div className="flex items-center gap-1.5" role="group" aria-label={etiqueta}>
      <button type="button" aria-label="Quitar" onClick={() => onChange(tope(valor - paso))} className={`btn-press grid ${h} place-items-center rounded-full bg-[#F5E6E4] text-terra`}><Icono n="minus" size={18} /></button>
      <input
        inputMode="numeric"
        pattern="[0-9]*"
        aria-label={etiqueta ?? 'Cantidad'}
        value={txt ?? String(valor)}
        onFocus={(e) => { setTxt(valor ? '' : ''); e.target.select() }}
        onChange={(e) => { const t = e.target.value.replace(/\D/g, ''); setTxt(t); onChange(tope(Number(t || 0))) }}
        onBlur={() => setTxt(null)}
        className={`${pequeno ? 'w-11 text-[1.05rem]' : 'w-14 text-[1.25rem]'} rounded-xl border-0 bg-white py-1.5 text-center font-semibold tracking-tight text-ink shadow-[inset_0_0_0_1px_#6b0f1a2e] outline-none focus:shadow-[inset_0_0_0_2.5px_#6B0F1A]`}
      />
      <button type="button" aria-label="Agregar" onClick={() => onChange(tope(valor + paso))} className={`btn-press grid ${h} place-items-center rounded-full bg-[linear-gradient(145deg,#8A1B2E,#6B0F1A)] text-white`}><Icono n="plus" size={18} /></button>
    </div>
  )
}

export function Segmentos<T extends string>({ opciones, valor, onChange }: { opciones: { id: T; nombre: string; color?: string }[]; valor: T; onChange: (v: T) => void }) {
  return (
    <div role="tablist" className="flex gap-1 rounded-full bg-[#ECE5E0] p-1">
      {opciones.map((o) => (
        <button key={o.id} role="tab" aria-selected={valor === o.id} type="button" onClick={() => onChange(o.id)} className={`flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-full px-2 text-[0.92rem] font-semibold transition ${valor === o.id ? 'bg-white text-terra shadow-[0_6px_14px_-8px_#0007]' : 'text-[#706264]'}`}>
          {o.color && <i className="h-2.5 w-2.5 rounded-full" style={{ background: o.color }} />}{o.nombre}
        </button>
      ))}
    </div>
  )
}

export const Etiqueta = ({ children, tono = 'gris' }: { children: ReactNode; tono?: 'gris' | 'verde' | 'rojo' | 'dorado' | 'borgona' }) => {
  const c = { gris: 'bg-[#EFE9E4] text-[#5E5456]', verde: 'bg-[#E2F5E9] text-[#0E6B3A]', rojo: 'bg-[#FCE4E2] text-[#B3261E]', dorado: 'bg-[#FFF1D0] text-[#70490A]', borgona: 'bg-[#F5E6E4] text-terra' }[tono]
  return <span className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[0.75rem] font-semibold ${c}`}>{children}</span>
}

export function Interruptor({ valor, onChange, etiqueta }: { valor: boolean; onChange: (v: boolean) => void; etiqueta: string }) {
  return (
    <button type="button" role="switch" aria-checked={valor} aria-label={etiqueta} onClick={() => onChange(!valor)} className={`relative h-8 w-14 shrink-0 rounded-full transition ${valor ? 'bg-terra' : 'bg-[#D8CFCA]'}`}>
      <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${valor ? 'left-7' : 'left-1'}`} />
    </button>
  )
}

export const Vacio = ({ n, texto }: { n: NombreIcono; texto: string }) => (
  <div className="flex flex-col items-center gap-2 rounded-[1.4rem] bg-white/60 px-6 py-10 text-center text-[#706264]"><Icono n={n} size={34} className="text-[#C9BBB7]" /><p>{texto}</p></div>
)

/** Hoja que sube desde abajo. */
export function Hoja({ abierta, onCerrar, titulo, children }: { abierta: boolean; onCerrar: () => void; titulo?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!abierta) return
    const f = (e: KeyboardEvent) => e.key === 'Escape' && onCerrar()
    window.addEventListener('keydown', f)
    return () => window.removeEventListener('keydown', f)
  }, [abierta, onCerrar])
  if (!abierta) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#22060B]/55 backdrop-blur-[2px]" onClick={onCerrar} role="dialog" aria-modal aria-label={titulo}>
      <div ref={ref} onClick={(e) => e.stopPropagation()} className="bar-in max-h-[88dvh] w-full max-w-md overflow-y-auto rounded-t-[2rem] bg-[#F7F5F3] px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3">
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-[#D8CFCA]" />
        {titulo && <h2 className="mb-3 px-1 text-[1.25rem] font-semibold tracking-tight">{titulo}</h2>}
        {children}
      </div>
    </div>
  )
}

/** Confirmación sencilla dentro de la app. */
export function Confirmar({ abierta, titulo, texto, si, onSi, onNo, peligro }: { abierta: boolean; titulo: string; texto?: string; si: string; onSi: () => void; onNo: () => void; peligro?: boolean }) {
  return (
    <Hoja abierta={abierta} onCerrar={onNo} titulo={titulo}>
      {texto && <p className="mb-4 px-1 text-[#4A3F41]">{texto}</p>}
      <div className="flex flex-col gap-2"><Boton tipo={peligro ? 'peligro' : 'principal'} onClick={onSi}>{si}</Boton><Boton tipo="borde" onClick={onNo}>Cancelar</Boton></div>
    </Hoja>
  )
}

// ─── Formatos ───────────────────────────────────────────────────────────────

export const hora = (ms: number) => new Date(ms).toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Bogota' })
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
export const mesNombre = (mes: string) => { const [y, m] = mes.split('-').map(Number); return `${MESES[m - 1]} ${y}` }
export const diaNombre = (d: string, corto = false) => { const x = new Date(`${d}T12:00:00Z`); const n = DIAS[x.getUTCDay()]; return `${corto ? n.slice(0, 3) : n} ${x.getUTCDate()} de ${MESES[x.getUTCMonth()]}` }
export const diaSemanaNombre = (i: number) => DIAS[i]
/** Quita lo que no sean dígitos y lo vuelve número. */
export const num = (t: string) => Number(t.replace(/\D/g, '') || 0)
/** Número con puntos mientras se escribe: 32000 → «32.000». */
export const miles = (n: number) => (n ? String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '.') : '')
