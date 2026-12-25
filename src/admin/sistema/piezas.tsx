// Piezas del diseño aprobado que se repiten en todas las pantallas.
import { createContext, Fragment, useContext, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import type { Session } from '../api'
import { BILLETES, $m, foto, GRUPOS, nc, nombreRef, portada } from './cuentas'
import { ICONOS, TONOS, type NombreIcono, type Tono } from './iconos'
import { BANCOS, CUBETA, LOTES, nombreItem, type Banco, type Plata } from './motor'
import type { Nivel, Sec } from './permisos'

// ─── Lo que toda pantalla puede pedir ───────────────────────────────────────

export type App = {
  ir: (ruta: string, reemplaza?: boolean) => void
  atras: () => void
  aviso: (t: string) => void
  confirmar: (o: { q: string; s?: string; si: string; hacer: () => void; aviso?: string }) => void
  abrir: (titulo: string, contenido: ReactNode) => void
  cerrar: () => void
  /** Abre la hoja del botón «+». Sin permiso para ninguna, no existe. */
  acciones: (() => void) | null
  admin: boolean
  /** Si tiene al menos ese nivel (1 ver, 2 editar) en una sección. */
  puede: (sec: Sec, n?: Nivel) => boolean
  /** Si puede abrir una dirección como «/carga/nueva». */
  deja: (ruta: string) => boolean
  sesion: Session
  salir: () => void
}
export const AppCtx = createContext<App | null>(null)
export const useApp = () => useContext(AppCtx)!

// ─── Básicas ────────────────────────────────────────────────────────────────

/** El color sale del dibujo (TONOS). `tono` lo cambia cuando ahí quiere decir otra cosa: un camión en los gastos es un flete. */
export const Ic = ({ n, tono = TONOS[n] }: { n: NombreIcono; tono?: Tono }) => <svg data-t={tono} viewBox="0 0 256 256" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ICONOS[n] }} />
export const Tile = ({ n, c = '', tono }: { n: NombreIcono; c?: string; tono?: Tono }) => <i className={`ti ${c}`}><Ic n={n} tono={tono} /></i>
export const Eti = ({ children, c = '' }: { children: ReactNode; c?: string }) => <em className={`eti ${c}`}>{children}</em>
export const Ini = ({ n }: { n: string }) => <i className="ini">{n.trim().split(/\s+/).map((x) => x[0]).slice(0, 2).join('').toUpperCase() || '·'}</i>
export const colorLote = (id: string) => LOTES.find((l) => l.id === id)?.color ?? '#999'
export const loteCorto = (id: string) => (LOTES.find((l) => l.id === id)?.nombre ?? id).replace('Lote ', '')
export const Cua = ({ l }: { l: string }) => <i className="cua" style={{ backgroundColor: { R: '#D63A2F', N: '#2A2224', V: '#17875A' }[l] ?? colorLote(l) }} />
export const Ovo = ({ d }: { d?: boolean }) => <i className="ovo" style={{ background: d ? '#E9CFA8' : '#B4552F' }} />
export const Foto = ({ i }: { i: string }) => <img src={foto(i)} alt="" />
export const Caja = ({ children, c = '' }: { children: ReactNode; c?: string }) => <div className={`caja ${c}`}>{children}</div>
export const Tar = ({ children, c = '' }: { children: ReactNode; c?: string }) => <section className={`tar ${c}`}>{children}</section>
export const G = ({ t, d, c = '', children }: { t?: ReactNode; d?: ReactNode; c?: string; children: ReactNode }) => <section className={`gru ${c}`}>{t && <h3>{t}{d}</h3>}{children}</section>
export const Cabe = ({ n, tono, t, s, v }: { n?: NombreIcono; tono?: Tono; t: ReactNode; s?: ReactNode; v?: ReactNode }) => <div className="cabe">{n && <Tile n={n} tono={tono} />}<span className="t"><b>{t}</b>{s && <small>{s}</small>}</span>{v}</div>
export const Tot = ({ a, b }: { a: ReactNode; b: ReactNode }) => <div className="tot"><span>{a}</span><b>{b}</b></div>
export const Nada = ({ children }: { children: ReactNode }) => <div className="fila"><span className="t"><small>{children}</small></span></div>

/** Renglón. Con `ir` se puede tocar. `i` es un ícono, un artículo con foto o cualquier dibujo. */
export function Fila({ n, tono, item, i, t, s, v, ir, c = '' }: { n?: NombreIcono; tono?: Tono; item?: string; i?: ReactNode; t: ReactNode; s?: ReactNode; v?: ReactNode; ir?: string | (() => void); c?: string }) {
  const app = useApp()
  if (typeof ir === 'string' && !app.deja(ir)) ir = undefined // sin permiso se ve, pero no se abre
  const d = <>{n ? <Tile n={n} tono={tono} /> : item ? <Foto i={item} /> : i}<span className="t"><b>{t}</b>{s != null && s !== '' && <small>{s}</small>}</span>{v != null && v !== '' && <span className="v">{v}</span>}{ir && <span className="fl"><Ic n="right" /></span>}</>
  return ir ? <button type="button" className={`fila ${c}`} onClick={() => (typeof ir === 'string' ? app.ir(ir) : ir())}>{d}</button> : <div className={`fila ${c}`}>{d}</div>
}

type Toque = string | (() => void)
const useToque = () => { const app = useApp(); return (t: Toque) => (typeof t === 'string' ? app.ir(t) : t()) }
/** Botón. c='dos' es el secundario. */
export function Btn({ children, ir, c = '', disabled }: { children: ReactNode; ir: Toque; c?: string; disabled?: boolean }) {
  const toca = useToque(), app = useApp()
  if (typeof ir === 'string' && !app.deja(ir)) return null
  return <button type="button" className={`btn ${c}`} disabled={disabled} onClick={() => toca(ir)}><span>{children}</span>{!c.includes('dos') && <i className="fle"><Ic n="right" /></i>}</button>
}
export function Enlace({ children, ir }: { children: ReactNode; ir: Toque }) { const toca = useToque(), app = useApp(); if (typeof ir === 'string' && !app.deja(ir)) return null; return <button type="button" onClick={() => toca(ir)}>{children}</button> }
export function Mini({ n, children, ir, href, c = '', disabled }: { n?: NombreIcono; children: ReactNode; ir?: Toque; href?: string; c?: string; disabled?: boolean }) {
  const toca = useToque(), app = useApp()
  if (typeof ir === 'string' && !app.deja(ir)) return null
  if (href) return <a className={`mini ${c}`} href={href} target={href.startsWith('tel:') ? undefined : '_blank'} rel="noopener" onClick={() => ir && toca(ir)}>{n && <Ic n={n} />}{children}</a>
  return <button type="button" className={`mini ${c}`} disabled={disabled} onClick={() => ir && toca(ir)}>{n && <Ic n={n} />}{children}</button>
}
export const Minis = ({ children }: { children: ReactNode }) => <div className="minis">{children}</div>

/** Pestañas: el fondo se desliza hasta la elegida. */
export function Tabs({ l, on, pon, c = '' }: { l: ReactNode[]; on: number; pon: (i: number) => void; c?: string }) {
  const r = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const t = r.current!
    const f = () => { const b = t.querySelector<HTMLElement>('[aria-pressed=true]'); if (b?.offsetWidth) { t.style.setProperty('--x', b.offsetLeft + 'px'); t.style.setProperty('--w', b.offsetWidth + 'px') } }
    f()
    const o = new ResizeObserver(f)
    o.observe(t)
    document.fonts?.ready.then(f)
    return () => o.disconnect()
  }, [on, l.length])
  return <div className={`tabs ${c}`} ref={r}>{l.map((x, i) => <button key={i} type="button" aria-pressed={i === on} onClick={() => pon(i)}>{x}</button>)}</div>
}

export type Opcion<T extends string> = { id: T; t: ReactNode; s?: ReactNode; i?: ReactNode; todo?: boolean }
export function Ops<T extends string>({ l, v, pon, n = 2, alta }: { l: Opcion<T>[]; v: T | null | undefined; pon: (v: T) => void; n?: number; alta?: boolean }) {
  return <div className="ops" style={{ '--c': n } as CSSProperties}>{l.map((o) => <button key={o.id} type="button" className={`op ${alta ? 'alta' : ''} ${o.todo ? 'todo' : ''}`} aria-pressed={o.id === v} onClick={() => pon(o.id)}>{o.i}<span>{o.t}{o.s && <small>{o.s}</small>}</span></button>)}</div>
}

const entero = (t: string, max = 99999) => Math.min(max, Number(t.replace(/\D/g, '')) || 0)
/** Contador con − y +; también se puede escribir. */
export function Con({ v, pon, max = 9999, c = '', que = 'Cantidad' }: { v: number; pon: (n: number) => void; max?: number; c?: string; que?: string }) {
  return <span className={`con ${c}`}><button type="button" aria-label={`Restar, ${que}`} onClick={() => pon(Math.max(0, v - 1))}><Ic n="minus" /></button><input inputMode="numeric" aria-label={que} value={v} onFocus={(e) => e.target.select()} onChange={(e) => pon(entero(e.target.value, max))} /><button type="button" aria-label={`Sumar, ${que}`} onClick={() => pon(Math.min(max, v + 1))}><Ic n="plus" /></button></span>
}
export const Sueltos = ({ v, pon, que = '' }: { v: number; pon: (n: number) => void; que?: string }) => <label className="su"><input inputMode="numeric" aria-label={`Huevos sueltos ${que}`} value={v} onFocus={(e) => e.target.select()} onChange={(e) => pon(entero(e.target.value, 999))} /> sueltos</label>

export function Cam({ t, v, pon, ph, c = '', tipo = 'text', num, lista, sug }: { t?: ReactNode; v: string; pon: (v: string) => void; ph?: string; c?: string; tipo?: string; num?: boolean; lista?: string; sug?: string[] }) {
  return <label className={`cam ${c}`}>{t}<input type={tipo} inputMode={num ? 'numeric' : tipo === 'tel' ? 'tel' : undefined} autoComplete="off" list={sug ? lista : undefined} value={v} placeholder={ph} aria-label={t ? undefined : ph} onChange={(e) => pon(e.target.value)} />{sug && <datalist id={lista}>{sug.map((x) => <option key={x} value={x} />)}</datalist>}</label>
}
export const Elegir = ({ t, v, pon, l, c = '' }: { t: string; v: string; pon: (v: string) => void; l: (string | [string, string])[]; c?: string }) => <label className={`cam ${c}`}>{t}<select value={v} onChange={(e) => pon(e.target.value)}>{l.map((x) => { const [k, n] = typeof x === 'string' ? [x, x] : x; return <option key={k} value={k}>{n}</option> })}</select></label>
/** Campo de plata: escribe los puntos solo. */
export const Pesos = ({ v, pon, c = 'vl', que, ph = '$ 0', foco }: { v: number; pon: (n: number) => void; c?: string; que: string; ph?: string; foco?: boolean }) => <input className={c} inputMode="numeric" autoFocus={foco} aria-label={que} value={v ? $m(v) : ''} placeholder={ph} onFocus={(e) => foco && e.target.select()} onChange={(e) => pon(entero(e.target.value, 999999999))} />

/** Valor grande con teclado propio: el teclado del celular no tapa la pantalla. */
export function Monto({ v, pon }: { v: number; pon: (n: number) => void }) {
  const nuevo = useRef(true) // el primer número reemplaza lo que había
  const toca = (t: string) => { const a = nuevo.current && t !== '<' ? '' : v ? String(v) : ''; nuevo.current = false; pon(entero(t === '<' ? a.slice(0, -1) : a + t, 999999999)) }
  return <>
    <input className="monto" inputMode="none" aria-label="Valor" value={$m(v)} onChange={(e) => { nuevo.current = false; pon(entero(e.target.value, 999999999)) }} />
    <div className="tec">{['1', '2', '3', '4', '5', '6', '7', '8', '9', '000', '0', '<'].map((t) => <button key={t} type="button" aria-label={t === '<' ? 'Borrar' : undefined} onClick={() => toca(t)}>{t === '<' ? <Ic n="borra" /> : t}</button>)}</div>
  </>
}
export const Sw = ({ t, s, v, pon }: { t: ReactNode; s?: ReactNode; v: boolean; pon: (v: boolean) => void }) => <button type="button" className="sw" role="switch" aria-checked={v} onClick={() => pon(!v)}><span className="t"><b>{t}</b>{s && <small>{s}</small>}</span><i /></button>

// ─── Datos ──────────────────────────────────────────────────────────────────

/** Número grande que sube contando al entrar. */
export function Num({ v, plata, c = '' }: { v: number; plata?: boolean; c?: string }) {
  const r = useRef<HTMLParagraphElement>(null)
  const f = (x: number) => (plata ? $m(x) : nc(x))
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches || !v || !r.current) return
    const t0 = performance.now(), e = r.current
    let a = requestAnimationFrame(function paso(t) {
      const k = Math.max(0, Math.min(1, (t - t0) / 700)), x = v * (1 - (1 - k) ** 4)
      e.textContent = k < 1 ? (plata ? $m(x) : String(Math.round(x / CUBETA))) : f(v)
      if (k < 1) a = requestAnimationFrame(paso)
    })
    return () => { cancelAnimationFrame(a); e.textContent = f(v) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v])
  return <p ref={r} key={f(v)} className={`num ${plata ? 'pl' : ''} ${c}`}>{f(v)}</p>
}
export function Tri({ l, c = '' }: { l: { n: ReactNode; t: ReactNode; ir?: string }[]; c?: string }) {
  const app = useApp()
  return <div className={`tri ${c}`}>{l.map((x, i) => (x.ir && app.deja(x.ir) ? <button key={i} type="button" onClick={() => app.ir(x.ir!)}><b>{x.n}</b>{x.t}</button> : <span key={i}><b>{x.n}</b>{x.t}</span>))}</div>
}
type Trozo = [number, string?]
export const Barra = ({ l, t }: { l: Trozo[]; t: number }) => <div className="bar" aria-hidden="true">{l.map(([v, c], i) => <i key={i} className={c ?? ''} style={{ width: `${Math.max(0, Math.min(100, (v / (t || 1)) * 100))}%` }} />)}</div>
export const Leyenda = ({ l }: { l: [ReactNode, ReactNode, string?][] }) => <div className="leys">{l.map(([t, v, c], i) => <span key={i}><i className={`ley ${c ?? ''}`} />{t}<b>{v}</b></span>)}</div>
export const Linea = ({ t, v, n, max }: { t: ReactNode; v: ReactNode; n: number; max: number }) => <div className="lb"><span>{t}</span><b>{v}</b><Barra l={[[n]]} t={max} /></div>
export const Suma = ({ l, r }: { l: [ReactNode, ReactNode][]; r?: [ReactNode, ReactNode] }) => <Caja><div className="suma">{l.map(([a, b], i) => <div key={i}><span>{a}</span><span>{b}</span></div>)}{r && <div className="r"><span>{r[0]}</span><span>{r[1]}</span></div>}</div></Caja>
export const Tabla = ({ cab, f, c = '' }: { cab: ReactNode[]; f: ReactNode[][]; c?: string }) => <table className={`tabla ${c}`}><thead><tr>{cab.map((x, i) => <th key={i}>{x}</th>)}</tr></thead><tbody>{f.map((r, i) => <tr key={i}>{r.map((x, j) => (j ? <td key={j}>{x}</td> : <th key={j}>{x}</th>))}</tr>)}</tbody></table>
export const Det = ({ a, children, abre, anulado }: { a: ReactNode; children: ReactNode; abre?: boolean; anulado?: boolean }) => <details className="det" open={abre} {...(anulado ? { 'data-an': '' } : {})}><summary>{a}<span className="fl"><Ic n="down" /></span></summary><div className="den">{children}</div></details>
export const Chs = ({ l }: { l: [ReactNode, ReactNode][] }) => <div className="chs">{l.map(([a, b], i) => <span key={i}>{a} <b>{b}</b></span>)}</div>

// ─── Las tres formas de pantalla ────────────────────────────────────────────

export const Mas = () => { const app = useApp(); return app.acciones && <button type="button" className="mas" aria-haspopup="dialog" onClick={app.acciones}><i><Ic n="plus" /></i><span>Acciones</span></button> }

const SUBS: [string, string][][] = [
  [['inventario', 'Huevos'], ['lotes', 'Lotes'], ['perdidas', 'Pérdidas']],
  [['domicilios', 'Agenda'], ['mapa', 'Mapa'], ['viajes', 'Viajes'], ['clientes', 'Clientes']],
  [['caja', 'Hoy'], ['cajadias', 'Días'], ['gastos', 'Gastos'], ['negocio', 'Negocio'], ['precios', 'Precios']],
]
/** Las pestañas de una sección: solo las que esta persona puede ver. */
export const subsDe = (id: string, deja: (r: string) => boolean) => SUBS.find((g) => g.some((x) => x[0] === id))?.filter((x) => deja('/' + x[0]))
export function Subs({ id }: { id: string }) {
  const app = useApp(), l = subsDe(id, app.deja)
  return l ? <Tabs c="sub" l={l.map((x) => x[1])} on={l.findIndex((x) => x[0] === id)} pon={(i) => app.ir('/' + l[i][0])} /> : null
}
/** Portada de una sección: arriba lo principal, abajo el contenido. */
export function Hub({ id, titulo, arr, esc, con, children }: { id?: string; titulo?: string; arr?: ReactNode; esc: ReactNode; /** Con la foto grande de la cubeta. */ con?: boolean; children: ReactNode }) {
  return <div className="pan hb"><header className="banda"><div className="arr">{titulo && <h2>{titulo}</h2>}{arr}<Mas /></div>{id && <Subs id={id} />}<img className={con ? undefined : 'lad'} src={portada} alt="" />{esc}</header><div className="cue"><div className="mos">{children}</div></div></div>
}
/** Una pregunta por pantalla y un solo botón principal. */
export function Paso({ t, sub, pie, n, de, uno, atras, children }: { t: ReactNode; sub?: ReactNode; pie?: ReactNode; n?: number; de?: number; uno?: boolean; atras?: () => void; children: ReactNode }) {
  const app = useApp()
  return <div className="pan p"><header className="paso"><button type="button" className="vol" aria-label="Volver" onClick={atras ?? app.atras}><Ic n="back" /></button><div><h2>{t}</h2>{sub && <p className="sub">{sub}</p>}</div>{de ? <div className="pun" role="img" aria-label={`Paso ${n} de ${de}`} style={{ '--a': `${(n! / de) * 100}%` } as CSSProperties}><span>{n}/{de}</span></div> : null}</header><div className={`cue ${uno ? 'uno' : ''}`}>{children}</div>{pie && <footer className="pie">{pie}</footer>}</div>
}
export function Listo({ t, s, pie, deshacer, children }: { t: ReactNode; s?: ReactNode; pie: ReactNode; deshacer?: () => void; children?: ReactNode }) {
  return <div className="pan p"><header /><div className="cue"><div className="ok-c"><i><Ic n="check" /></i><b>{t}</b><span>{s}</span></div>{children}{deshacer && <button type="button" className="enl" onClick={deshacer}>Me equivoqué, deshacer</button>}</div><footer className="pie">{pie}</footer></div>
}

// ─── Bloques de formularios ─────────────────────────────────────────────────

/** Referencias por grupos, con un contador cada una. Los valores van en huevos. */
export function Contar({ v, pon, hay, sub, grupos = [0, 1, 2, 3], sinXJ, max }: { v: Record<string, number>; pon: (v: Record<string, number>) => void; hay?: Record<string, number>; sub?: (item: string) => ReactNode; grupos?: number[]; sinXJ?: boolean; max?: boolean }) {
  const [g, setG] = useState(0)
  const items = GRUPOS[grupos[g]].items.filter((i) => (!sinXJ || !i.startsWith('XJ')) && (i !== 'XJ.D' || (hay?.[i] ?? 0) > 0 || v[i]))
  const poner = (i: string, n: number) => { const x = { ...v }; const h = max ? Math.min(n * CUBETA, hay?.[i] ?? 0) : n * CUBETA; if (h > 0) x[i] = h; else delete x[i]; pon(x) }
  return <>
    <Tabs l={grupos.map((k) => GRUPOS[k].nombre)} on={g} pon={setG} />
    <div className="gru ancho"><Caja>{items.map((i) => { const n = Math.ceil((v[i] ?? 0) / CUBETA); return <div key={i} className={`fila ${n ? 'con-n' : ''}`}><Foto i={i} /><span className="t"><b>{nombreRef(i)}</b>{sub && <small>{sub(i)}</small>}</span><Con v={n} pon={(x) => poner(i, x)} que={nombreItem(i)} /></div> })}</Caja></div>
  </>
}
/** La primera referencia que se pasa de lo que hay. */
export const sePasa = (v: Record<string, number>, hay: Record<string, number>) => Object.keys(v).find((i) => v[i] > (hay[i] ?? 0))
export const NotaPasa = ({ v, hay }: { v: Record<string, number>; hay: Record<string, number> }) => { const i = sePasa(v, hay); return i ? <p className="nota al">{hay[i] > 0 ? `Solo hay ${nc(hay[i])} de ${nombreItem(i)}.` : `No hay ${nombreItem(i)}.`} Revisa antes de seguir.</p> : null }

export type FormaPago = { pago: 'efectivo' | 'transferencia'; banco: Banco }
export const PAGO: Opcion<'efectivo' | 'transferencia'>[] = [{ id: 'efectivo', t: 'Efectivo', i: <Ic n="cash" /> }, { id: 'transferencia', t: 'Transferencia', i: <Ic n="bank" /> }]
export const Bancos = ({ v, pon }: { v: Banco; pon: (b: Banco) => void }) => <Ops n={3} l={BANCOS.map((b) => ({ id: b, t: b }))} v={v} pon={pon} />

/** Billetes y monedas que hay: se ve igual al abrir, al cerrar y en los días anteriores. */
export function Tira({ p }: { p: Plata | undefined }) {
  if (!p) return null
  const l = BILLETES.filter(([b]) => p.b[b] > 0)
  if (!l.length && !p.m) return <p className="gris chic">No quedó nada.</p>
  return <div className="tira">{l.map(([b, img]) => <span key={b}><img className="bi" src={img} alt={`Billete de ${$m(b)}`} /><b>× {p.b[b]}</b></span>)}{p.m > 0 && <span className="mo"><i className="mon"><Ic n="coins" /></i><b>{$m(p.m)}</b></span>}</div>
}
export const sumaPlata = (p: Plata) => Object.entries(p.b).reduce((a, [b, n]) => a + Number(b) * n, 0) + (p.m || 0)

/** Texto con partes separadas por saltos. */
export const Renglones = ({ l }: { l: (ReactNode | false | undefined | '')[] }) => <>{l.filter(Boolean).map((x, i) => <Fragment key={i}>{i > 0 && <br />}{x}</Fragment>)}</>
