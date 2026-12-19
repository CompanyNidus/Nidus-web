// Piezas visuales del sistema: pantallas, tarjetas, botones, contadores, fotos y hojas.
import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { TRAYS, TRAY_CRIOLLO, TRAY_DECOLORADO } from '@/components/trays'
import { ICONOS, type NombreIcono } from './iconos'
import { LOTES, colorDe, refDe } from './motor'

// ─── Ruta (se guarda en el # de la dirección, así «atrás» del celular funciona) ──

const leer = () => decodeURIComponent(location.hash.replace(/^#/, '')) || '/'
export function useRuta(): [string, (r: string) => void, () => void] {
  const [r, setR] = useState(leer)
  useEffect(() => {
    const f = () => { setR(leer()); window.scrollTo({ top: 0, behavior: 'instant' }) }
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [])
  return [r, (x) => { location.hash = x }, () => history.back()]
}

// ─── Íconos, huevos y fotos ─────────────────────────────────────────────────

export function Icono({ n, size = 22, className = '' }: { n: NombreIcono; size?: number; className?: string }) {
  return <svg aria-hidden viewBox="0 0 256 256" width={size} height={size} className={`shrink-0 ${className}`} dangerouslySetInnerHTML={{ __html: ICONOS[n] }} />
}

/** Cada tema tiene siempre el mismo color, para reconocerlo de un vistazo. */
const PALETA: Partial<Record<NombreIcono, [string, string]>> = {
  coins: ['#F5B83D', '#C77F14'], chat: ['#37B36B', '#12703F'], in: ['#2FB574', '#0E7A4A'], cart: ['#D23A55', '#7A1020'], truck: ['#F4A93B', '#C9661A'],
  scale: ['#A86BD8', '#6A35A0'], box: ['#D99A5B', '#96582A'], receipt: ['#EF6A6A', '#B3283B'], swap: ['#4C9BE0', '#2460A8'], crack: ['#8C7B77', '#4F4240'],
  caja: ['#2BB3A3', '#0F6E69'], cash: ['#37B36B', '#12703F'], bank: ['#5B86E5', '#3152AE'], users: ['#5E79D9', '#3B4BA3'], user: ['#5E79D9', '#3B4BA3'],
  shop: ['#E5576B', '#9B1B33'], store: ['#C98A55', '#85502A'], tag: ['#F0A33A', '#B96A12'], calendar: ['#4C9BE0', '#2460A8'], history: ['#8A7AD6', '#57469F'],
  sheet: ['#37B36B', '#12703F'], web: ['#E5576B', '#9B1B33'], globe: ['#4C9BE0', '#2460A8'], house: ['#D9804A', '#A24A1E'], building: ['#7A8CA8', '#46566F'],
  fuel: ['#F08A4B', '#C24E16'], bolt: ['#F5B83D', '#C77F14'], wrench: ['#7A8CA8', '#46566F'], wifi: ['#4C9BE0', '#2460A8'], pin: ['#E5576B', '#9B1B33'],
  sun: ['#F8B64C', '#DC7A1E'], moon: ['#6C6BC4', '#37357F'], target: ['#2BB3A3', '#0F6E69'], trash: ['#8C7B77', '#4F4240'], repeat: ['#8A7AD6', '#57469F'],
  check: ['#2FB574', '#0E7A4A'], egg: ['#E2A15E', '#A9602A'], gift: ['#37B36B', '#12703F'], chart: ['#2BB3A3', '#0F6E69'], alert: ['#F4A93B', '#C9661A'],
  star: ['#F5B83D', '#C77F14'], clock: ['#F4A93B', '#C9661A'], phone: ['#5E79D9', '#3B4BA3'], down: ['#2FB574', '#0E7A4A'], lock: ['#F0A33A', '#B96A12'], camera: ['#7A8CA8', '#46566F'],
}
export function Ficha({ n, size = 46 }: { n: NombreIcono; size?: number }) {
  const [a, b] = PALETA[n] ?? ['#A3213A', '#6B0F1A']
  return <span className="sis-ficha" style={{ width: size, height: size, borderRadius: size * 0.32, background: `linear-gradient(145deg,${a},${b})`, ['--som' as string]: b }}><Icono n={n} size={Math.round(size * 0.6)} /></span>
}

/** Huevito de color: rojo o decolorado. */
export const Huevo = ({ c, alto = 15 }: { c: 'R' | 'D'; alto?: number }) => <i className="sis-huevo" style={{ width: alto * 0.78, height: alto, backgroundColor: c === 'R' ? '#B4552F' : '#E9CFA8' }} />
export const ConHuevo = ({ c, children }: { c: 'R' | 'D'; children: ReactNode }) => <span className="inline-flex items-center gap-1.5"><Huevo c={c} />{children}</span>

const FOTOS: Record<string, string> = { B: TRAYS[1], A: TRAYS[2], AA: TRAYS[3], EX: TRAYS[4], JU: TRAYS[5], XJ: TRAYS[5], PIC: TRAYS[1], CM: TRAY_CRIOLLO, CG: TRAY_CRIOLLO, CP: TRAY_CRIOLLO, 'SP.MAN': TRAYS[3], 'SP.DEC': TRAY_DECOLORADO, 'SP.CRI': TRAY_CRIOLLO }
export const fotoDe = (item: string) => (colorDe(item) === 'D' ? TRAY_DECOLORADO : FOTOS[refDe(item)] ?? TRAYS[3])
/** Foto de la cubeta de una referencia. */
export function Foto({ item, w = 62, className }: { item: string; w?: number; className?: string }) {
  return <span className={`sis-foto ${className ?? ''}`} style={className ? undefined : { width: w, height: Math.round(w * 0.74) }}><img src={fotoDe(item)} alt="" decoding="async" /></span>
}

export const colorLote = (l: string) => LOTES.find((x) => x.id === l)?.color ?? '#706264'
export const ChipLote = ({ lote }: { lote: string }) => <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-(--sv) py-1 pl-2 pr-2.5 text-[0.75rem] font-semibold text-(--ti)"><i className="h-2.5 w-2.5 rounded-[3px]" style={{ background: colorLote(lote) }} />{LOTES.find((x) => x.id === lote)?.nombre ?? lote}</span>

// ─── Estructura ─────────────────────────────────────────────────────────────

/** Secciones que están en el menú del computador: ahí no hace falta «volver». */
export const EN_MENU = ['inventario', 'venta', 'domicilios', 'viajes', 'caja', 'gastos', 'clientes', 'precios', 'lotes', 'historial', 'equipo']
/** ¿La pantalla actual es una sección del menú (y no algo que se abrió dentro de ella)? */
export const enRaiz = () => { const p = leer().split('/').filter(Boolean); return p.length === 1 && EN_MENU.includes(p[0]) }

export const Volver = ({ onClick, claro }: { onClick: () => void; claro?: boolean }) => (
  <button type="button" onClick={onClick} aria-label="Volver" className={`btn-press grid h-[46px] w-[46px] shrink-0 place-items-center rounded-full ${claro ? 'bg-white/14 text-(--cl) ring-1 ring-white/20' : 'bg-white text-(--bo) shadow-[0_0_0_1px_#1b0e1009,0_10px_20px_-12px_#1b0e1045]'} ${enRaiz() ? 'lg:hidden' : ''}`}><Icono n="back" size={22} /></button>
)

/**
 * Una pantalla. En el celular todo va en una columna y `pie` queda fijo abajo.
 * En el computador `lado` y `pie` pasan a una columna a la derecha que acompaña al bajar.
 */
export function Pantalla({ titulo, sub, atras, derecha, pie, lado, children, cabeza }: { titulo: string; sub?: ReactNode; atras?: () => void; derecha?: ReactNode; pie?: ReactNode; lado?: ReactNode; children: ReactNode; cabeza?: ReactNode }) {
  const doble = !!(pie || lado)
  return (
    <div className={`mx-auto w-full max-w-[1280px] lg:px-9 lg:pb-14 lg:pt-8 ${pie ? 'pb-60' : 'pb-36'}`}>
      {cabeza ?? (
        <header className="flex items-center gap-3.5 px-4 pb-1 pt-[max(1.1rem,env(safe-area-inset-top))] lg:px-0 lg:pt-0">
          {atras && <Volver onClick={atras} />}
          <div className="min-w-0 flex-1">
            <h1 className="text-[1.75rem] font-semibold leading-[1.08] tracking-[-0.035em] lg:text-[2.1rem]">{titulo}</h1>
            {sub && <p className="mt-0.5 text-[0.88rem] text-(--se)">{sub}</p>}
          </div>
          {derecha}
        </header>
      )}
      <div className={`px-4 pt-4 lg:px-0 lg:pt-6 ${doble ? 'lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-7 xl:grid-cols-[minmax(0,1fr)_390px]' : ''}`}>
        <div className="sis-entra flex min-w-0 flex-col gap-4">{children}</div>
        {doble && (
          <aside className={`flex min-w-0 flex-col gap-4 lg:sticky lg:top-6 lg:mt-0 ${lado ? 'mt-4' : ''}`}>
            {lado}
            {pie && <div className="sis-pie"><div className="mx-auto flex max-w-lg flex-col gap-2.5">{pie}</div></div>}
          </aside>
        )}
      </div>
    </div>
  )
}

/** Renglón «3 cubetas … $ 50.000» encima del botón principal. */
export const Total = ({ a, b }: { a: ReactNode; b: ReactNode }) => <div className="flex items-baseline justify-between gap-3 px-0.5"><span className="min-w-0 text-(--se)">{a}</span><span className="text-right text-[1.4rem] font-semibold leading-tight tracking-[-0.035em]">{b}</span></div>
export const NotaPie = ({ children }: { children: ReactNode }) => <p className="text-center text-[0.8rem] text-(--se)">{children}</p>

/** Lista que en pantallas grandes se reparte en columnas. */
export const Rejilla = ({ children, tres }: { children: ReactNode; tres?: boolean }) => <div className={`grid grid-cols-[minmax(0,1fr)] items-start gap-3 md:grid-cols-2 ${tres ? 'xl:grid-cols-3' : ''}`}>{children}</div>

export function Tarjeta({ children, className = '', onClick, lleno, elegida }: { children: ReactNode; className?: string; onClick?: () => void; lleno?: boolean; elegida?: boolean }) {
  const c = `${lleno ? 'sis-grad rounded-[26px]' : 'sis-tarjeta'} ${elegida ? 'outline-[2.5px] -outline-offset-[2.5px] outline-(--bo) outline-solid' : ''} block w-full min-w-0 ${className.includes('text-center') ? '' : 'text-left'} ${className.includes('!p') ? '' : 'p-4'} ${className}`
  return onClick ? <button type="button" aria-pressed={elegida} onClick={onClick} className={`btn-press ${c}`}>{children}</button> : <div className={c}>{children}</div>
}

export const Titulo = ({ children, sub, derecha }: { children: ReactNode; sub?: ReactNode; derecha?: ReactNode }) => (
  <div className="mt-1 flex items-end justify-between gap-3"><div className="min-w-0"><h2 className="text-[1.06rem] font-semibold leading-tight tracking-[-0.02em]">{children}</h2>{sub && <p className="mt-0.5 text-[0.85rem] text-(--se)">{sub}</p>}</div>{derecha}</div>
)
export const Enlace = ({ children, onClick }: { children: ReactNode; onClick: () => void }) => <button type="button" onClick={onClick} className="btn-press shrink-0 py-1 text-[0.9rem] font-semibold text-(--bo)">{children}</button>

/** Fila con ícono (o foto), título, detalle y algo a la derecha. */
export function Fila({ n, foto, titulo, sub, derecha, onClick, size = 46 }: { n?: NombreIcono; foto?: string; titulo: ReactNode; sub?: ReactNode; derecha?: ReactNode; onClick?: () => void; size?: number }) {
  const cuerpo = (
    <span className="flex items-center gap-3.5">
      {n && <Ficha n={n} size={size} />}
      {foto && <Foto item={foto} w={60} />}
      <span className="min-w-0 flex-1"><span className="block font-semibold leading-snug">{titulo}</span>{sub && <span className="mt-0.5 block text-[0.86rem] leading-snug opacity-75">{sub}</span>}</span>
      {derecha}
      {onClick && !derecha && <Icono n="right" size={18} className="opacity-60" />}
    </span>
  )
  return onClick ? <button type="button" onClick={onClick} className="btn-press block w-full rounded-2xl text-left">{cuerpo}</button> : cuerpo
}

export function Nota({ n, children, tono = 'gris' }: { n: NombreIcono; children: ReactNode; tono?: 'gris' | 'dorado' | 'verde' | 'rojo' }) {
  const c = { gris: 'bg-(--sv) text-(--ti)', dorado: 'bg-(--als) text-(--al)', verde: 'bg-(--oks) text-(--ok)', rojo: 'bg-(--bs) text-(--bo)' }[tono]
  return <div className={`flex items-start gap-2.5 rounded-2xl p-3.5 text-[0.9rem] font-medium leading-snug ${c}`}><Icono n={n} size={20} /><div className="min-w-0 flex-1">{children}</div></div>
}

/** Pasos de una tarea: 1. Elige — 2. Anota — 3. Listo. */
export const Pasos = ({ pasos, actual }: { pasos: string[]; actual: number }) => (
  <ol className="flex gap-2">{pasos.map((p, i) => <li key={p} aria-current={i === actual ? 'step' : undefined} className="flex-1"><i className={`block h-1.5 rounded-full ${i < actual ? 'bg-(--ok)' : i === actual ? 'bg-(--bo)' : 'bg-(--li)'}`} /><span className={`mt-1.5 block text-[0.8rem] ${i === actual ? 'font-semibold text-(--bo)' : i < actual ? 'text-(--ok)' : 'text-(--se)'}`}>{i + 1}. {p}</span></li>)}</ol>
)

/** Barra de avance o de comparación. */
export const Barra = ({ valor, max, color = 'var(--bo)', fondo = 'var(--sv)', alto = 10 }: { valor: number; max: number; color?: string; fondo?: string; alto?: number }) => (
  <span className="block w-full overflow-hidden rounded-full" style={{ background: fondo, height: alto }}><i className="block h-full rounded-full transition-[width] duration-500" style={{ width: `${max > 0 ? Math.min(100, Math.max(0, (valor / max) * 100)) : 0}%`, background: color }} /></span>
)

// ─── Botones y campos ───────────────────────────────────────────────────────

export function Boton({ children, onClick, tipo = 'principal', disabled, icono, className = '' }: { children: ReactNode; onClick?: () => void; tipo?: 'principal' | 'suave' | 'borde'; disabled?: boolean; icono?: NombreIcono; className?: string }) {
  const est = { principal: 'sis-grad', suave: 'bg-(--bs) text-(--bo)', borde: 'bg-white/60 text-(--bo) shadow-[inset_0_0_0_1.5px_#6B0F1A59]' }[tipo]
  return (
    <button type="button" disabled={disabled} onClick={onClick} className={`btn-press flex min-h-14 w-full items-center justify-center gap-2 rounded-full px-4 text-center font-semibold leading-tight ${disabled ? 'bg-(--li) text-(--se)' : est} ${className}`}>
      {icono && <Icono n={icono} size={20} />}{children}
    </button>
  )
}

/** Botoncito de dos por fila: «WhatsApp», «Mapa»… */
export const Accion = ({ n, children, onClick, href, tono = 'gris' }: { n: NombreIcono; children: ReactNode; onClick?: () => void; href?: string; tono?: 'gris' | 'lleno' | 'verde' }) => {
  const c = `btn-press flex min-h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-full px-3 text-[0.9rem] font-semibold ${{ gris: 'bg-(--sv) text-(--ti)', lleno: 'sis-grad', verde: 'bg-(--oks) text-(--ok)' }[tono]}`
  const x = <><Icono n={n} size={19} /><span className="truncate">{children}</span></>
  return href ? <a href={href} target="_blank" rel="noreferrer" onClick={onClick} className={c}>{x}</a> : <button type="button" onClick={onClick} className={c}>{x}</button>
}

export function Campo({ etiqueta, valor, onChange, tipo = 'text', placeholder, ayuda, numerico, icono }: { etiqueta?: string; valor: string; onChange: (v: string) => void; tipo?: string; placeholder?: string; ayuda?: string; numerico?: boolean; icono?: NombreIcono }) {
  return (
    <label className="block min-w-0">
      {etiqueta && <span className="mb-1.5 block text-[0.88rem] font-semibold">{etiqueta}</span>}
      <span className="flex items-center gap-2.5 rounded-[16px] bg-white px-4 shadow-[0_0_0_1px_#1b0e1014] focus-within:shadow-[inset_0_0_0_2.5px_var(--bo)]">
        {icono && <Icono n={icono} size={20} className="text-(--se)" />}
        <input type={tipo} value={valor} inputMode={numerico ? 'numeric' : undefined} pattern={numerico ? '[0-9]*' : undefined} placeholder={placeholder} aria-label={etiqueta ?? placeholder}
          onChange={(e) => onChange(numerico ? e.target.value.replace(/\D/g, '') : e.target.value)}
          className="h-[52px] w-full min-w-0 border-0 bg-transparent text-[1rem] outline-none placeholder:text-[#8d7f81]" />
      </span>
      {ayuda && <span className="mt-1.5 block text-[0.8rem] text-(--se)">{ayuda}</span>}
    </label>
  )
}

/** Cantidad con − y +, y también se puede escribir (teclado numérico). */
export function Contador({ valor, onChange, max, etiqueta, grande }: { valor: number; onChange: (n: number) => void; max?: number; etiqueta?: string; grande?: boolean }) {
  const [txt, setTxt] = useState<string | null>(null)
  const tope = (n: number) => Math.max(0, max != null ? Math.min(max, n) : n)
  return (
    <span className={`inline-flex shrink-0 items-center ${grande ? 'gap-4' : 'gap-[3px] rounded-full bg-(--sv) p-[3px]'}`} role="group" aria-label={etiqueta}>
      <button type="button" aria-label={`Restar ${etiqueta ?? ''}`} onClick={() => onChange(tope(valor - 1))} className={`btn-press grid place-items-center rounded-full text-(--bo) ${grande ? 'h-13 w-13 bg-(--sv)' : 'h-[42px] w-[40px] bg-white'}`}><Icono n="minus" size={18} /></button>
      <input inputMode="numeric" pattern="[0-9]*" enterKeyHint="done" autoComplete="off" aria-label={etiqueta ?? 'Cantidad'} value={txt ?? String(valor)}
        onFocus={(e) => e.target.select()}
        onChange={(e) => { const t = e.target.value.replace(/\D/g, '').slice(0, 6); setTxt(t); onChange(tope(Number(t || 0))) }}
        onBlur={() => setTxt(null)}
        className={`rounded-[11px] border-0 bg-white p-0 text-center font-semibold tracking-[-0.02em] shadow-[inset_0_0_0_1px_#6b0f1a2e] outline-none focus:shadow-[inset_0_0_0_2.5px_var(--bo)] ${grande ? 'h-16 w-24 text-[2rem]' : 'h-9 w-[46px] text-[1.1rem]'}`} />
      <button type="button" aria-label={`Sumar ${etiqueta ?? ''}`} onClick={() => onChange(tope(valor + 1))} className={`btn-press sis-grad grid place-items-center rounded-full ${grande ? 'h-13 w-13' : 'h-[42px] w-[40px]'}`}><Icono n="plus" size={18} /></button>
    </span>
  )
}

export function Segmentos<T extends string>({ opciones, valor, onChange }: { opciones: { id: T; nombre: string }[]; valor: T; onChange: (v: T) => void }) {
  return (
    <div role="tablist" className="flex gap-1 rounded-full bg-[#ECE5E0] p-1">
      {opciones.map((o) => <button key={o.id} role="tab" aria-selected={valor === o.id} type="button" onClick={() => onChange(o.id)} className={`min-h-11 min-w-0 flex-1 rounded-full px-1.5 text-[0.88rem] font-medium transition ${valor === o.id ? 'bg-white text-(--bo) shadow-[0_2px_8px_-2px_#2e121633]' : 'text-(--se)'}`}>{o.nombre}</button>)}
    </div>
  )
}

/** Botones grandes para elegir una opción, con ícono. */
export function Opciones<T extends string>({ opciones, valor, onChange }: { opciones: { id: T; nombre: string; n?: NombreIcono; antes?: ReactNode }[]; valor: T; onChange: (v: T) => void }) {
  return (
    <div className="flex gap-2.5">
      {opciones.map((o) => { const on = valor === o.id; return (
        <button key={o.id} type="button" aria-pressed={on} onClick={() => onChange(o.id)} className={`btn-press flex min-h-[54px] min-w-0 flex-1 items-center gap-2.5 rounded-full bg-white py-2 font-medium ${o.n ? 'pl-2.5 pr-3' : 'justify-center px-3'} ${on ? 'shadow-[inset_0_0_0_2.5px_var(--bo)]' : 'shadow-[inset_0_0_0_1px_#1b0e1014] text-(--se)'}`}>
          {o.n && <Ficha n={o.n} size={36} />}{o.antes}<span className="truncate text-[0.94rem]">{o.nombre}</span>
        </button>) })}
    </div>
  )
}
export const ElegirLugar = ({ valor, onChange }: { valor: 'bodega' | 'local'; onChange: (l: 'bodega' | 'local') => void }) => <Opciones opciones={[{ id: 'bodega', nombre: 'Bodega', n: 'store' }, { id: 'local', nombre: 'Local', n: 'shop' }]} valor={valor} onChange={onChange} />
export const ElegirColor = ({ valor, onChange }: { valor: 'R' | 'D'; onChange: (c: 'R' | 'D') => void }) => <Opciones opciones={[{ id: 'R', nombre: 'Rojo', antes: <Huevo c="R" alto={21} /> }, { id: 'D', nombre: 'Decolorado', antes: <Huevo c="D" alto={21} /> }]} valor={valor} onChange={onChange} />

export const Etiqueta = ({ children, tono = 'gris' }: { children: ReactNode; tono?: 'gris' | 'verde' | 'rojo' | 'dorado' }) => {
  const c = { gris: 'bg-(--sv) text-(--ti)', verde: 'bg-(--oks) text-(--ok)', rojo: 'bg-(--bs) text-(--bo)', dorado: 'bg-(--als) text-(--al)' }[tono]
  return <span className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[0.77rem] font-semibold leading-none ${c}`}>{children}</span>
}

export function Interruptor({ valor, onChange, etiqueta }: { valor: boolean; onChange: (v: boolean) => void; etiqueta: string }) {
  return <button type="button" role="switch" aria-checked={valor} aria-label={etiqueta} onClick={() => onChange(!valor)} className={`flex h-[30px] w-[52px] shrink-0 items-center rounded-full p-[3px] transition-colors ${valor ? 'bg-(--ok)' : 'bg-[#C6B8B7]'}`}><i className={`h-6 w-6 rounded-full bg-white shadow transition-transform ${valor ? 'translate-x-[22px]' : ''}`} /></button>
}

export const Vacio = ({ n, foto, texto, children }: { n?: NombreIcono; foto?: string; texto: string; children?: ReactNode }) => (
  <div className="sis-tarjeta flex flex-col items-center gap-3 px-6 py-9 text-center text-(--se)">{foto ? <img src={fotoDe(foto)} alt="" className="w-36 drop-shadow-[0_12px_12px_#4a1c0c3d]" /> : n && <Ficha n={n} size={56} />}<p className="max-w-xs">{texto}</p>{children}</div>
)

/** Hoja: sube desde abajo en el celular y se abre al centro en el computador. */
export function Hoja({ abierta, onCerrar, titulo, children, ancha }: { abierta: boolean; onCerrar: () => void; titulo: string; children: ReactNode; ancha?: boolean }) {
  useEffect(() => {
    if (!abierta) return
    const f = (e: KeyboardEvent) => e.key === 'Escape' && onCerrar()
    window.addEventListener('keydown', f)
    return () => window.removeEventListener('keydown', f)
  }, [abierta, onCerrar])
  if (!abierta) return null
  return createPortal(
    <div className="sis !bg-none"><div className="fixed inset-0 z-50 flex items-end justify-center bg-[#22060B]/70 backdrop-blur-[3px] lg:items-center lg:p-8" onClick={onCerrar}>
      <div role="dialog" aria-modal aria-label={titulo} onClick={(e) => e.stopPropagation()} className={`bar-in max-h-[92dvh] w-full overflow-y-auto overscroll-contain rounded-t-[30px] bg-[#F7F5F3] px-4 pb-[max(1.4rem,env(safe-area-inset-bottom))] pt-5 lg:rounded-[30px] lg:p-7 ${ancha ? 'max-w-lg lg:max-w-3xl' : 'max-w-lg'}`}>
        <div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-[1.5rem] font-semibold leading-tight tracking-[-0.035em]">{titulo}</h2><button type="button" onClick={onCerrar} aria-label="Cerrar" className="btn-press grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white shadow-[0_0_0_1px_#1b0e1014]"><Icono n="x" size={18} /></button></div>
        {children}
      </div>
    </div></div>,
    document.body,
  )
}

/** Confirmación sencilla dentro de la app. */
export function Confirmar({ abierta, titulo, texto, si, onSi, onNo }: { abierta: boolean; titulo: string; texto?: string; si: string; onSi: () => void; onNo: () => void }) {
  return <Hoja abierta={abierta} onCerrar={onNo} titulo={titulo}>{texto && <p className="mb-5 text-(--se)">{texto}</p>}<div className="flex flex-col gap-2.5"><Boton onClick={onSi}>{si}</Boton><Boton tipo="borde" onClick={onNo}>Cancelar</Boton></div></Hoja>
}

/** Pantalla verde de «quedó guardado». */
export function Hecho({ titulo, texto, atras, otra, otraTexto, children }: { titulo: string; texto?: string; atras: () => void; otra?: () => void; otraTexto?: string; children?: ReactNode }) {
  return (
    <Pantalla titulo="Listo" sub="Quedó guardado a tu nombre" pie={<><Boton onClick={atras}>Listo</Boton>{otra && <Boton tipo="borde" onClick={otra}>{otraTexto}</Boton>}</>}>
      <div className="flex flex-col items-center gap-3 rounded-[26px] bg-(--oks) px-6 py-8 text-center text-(--ok)" role="status"><Ficha n="check" size={64} /><h2 className="text-[1.35rem] font-semibold tracking-[-0.03em]">{titulo}</h2>{texto && <p className="max-w-sm text-[0.94rem]">{texto}</p>}</div>
      {children}
    </Pantalla>
  )
}

// ─── Formatos ───────────────────────────────────────────────────────────────

export const hora = (ms: number) => new Date(ms).toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Bogota' })
/** «15:30» → «3:30 p. m.» */
export const hora12 = (h?: string) => { if (!h) return ''; const [a, b] = h.split(':').map(Number); return `${a % 12 || 12}:${String(b || 0).padStart(2, '0')} ${a < 12 ? 'a. m.' : 'p. m.'}` }
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
export const mayus = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)
export const mesSolo = (mes: string) => MESES[Number(mes.split('-')[1]) - 1]
export const mesNombre = (mes: string) => `${mesSolo(mes)} ${mes.split('-')[0]}`
export const diaNombre = (d: string) => { const x = new Date(`${d}T12:00:00Z`); return `${DIAS[x.getUTCDay()]} ${x.getUTCDate()} de ${MESES[x.getUTCMonth()]}` }
/** «9 dic» */
export const diaCorto = (d: string) => { const x = new Date(`${d}T12:00:00Z`); return `${x.getUTCDate()} ${MESES[x.getUTCMonth()].slice(0, 3)}` }
export const diaSemanaNombre = (i: number) => DIAS[i]
