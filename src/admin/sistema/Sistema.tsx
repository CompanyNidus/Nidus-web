// Sistema de inventario, ventas, domicilios, caja y gastos de Nidus.
// Armazón: secciones, menú (abajo en el celular, al lado en el computador), «Acciones» y avisos.
import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { Session } from '../api'
import { Abrir, Caja, CajaDias, Cerrar } from './Caja'
import { Clientes, FichaCliente } from './Clientes'
import { portada } from './cuentas'
import { DatosProvider, useDatos } from './datos'
import { Agenda, Avisos, DomicilioNuevo, Entregar, NoSePuede } from './Entregas'
import { Gasto, GastosCaja, GastosDe, Negocio, Tope } from './Gastos'
import { Danados, Entrada, Inventario, LoteVer, Lotes, Mover, Perdidas, Pesar, Referencia } from './Huevos'
import type { NombreIcono } from './iconos'
import { Cuenta, Historial, Inicio } from './Inicio'
import { turnoAbierto } from './motor'
import { AppCtx, Ic, subsDe, Tile, type App } from './piezas'
import { dejaCon } from './permisos'
import { Precio, PrecioMayor, Precios } from './Precios'
import { Mayor, Venta } from './Vender'
import { CargaEditar, CargaVer, CerrarViaje, DiasFijos, Viajes } from './Viajes'

const Mapa = lazy(() => import('./Mapa'))

type Seccion = 'inicio' | 'huevos' | 'vender' | 'entregas' | 'scaja'
const MENU: [string, NombreIcono, string, Seccion][] = [['', 'home', 'Inicio', 'inicio'], ['inventario', 'box', 'Inventario', 'huevos'], ['venta', 'cart', 'Vender', 'vender'], ['domicilios', 'truck', 'Domicilios', 'entregas'], ['caja', 'caja', 'Caja', 'scaja']]

// Qué permiso pide cada pantalla está en permisos.ts (reglaDe).
type Pantalla = { s: Seccion; v: (p: string[]) => ReactNode; /** Sección principal: lleva el menú de abajo. */ raiz?: boolean }
const P: Record<string, Pantalla> = {
  '': { s: 'inicio', raiz: true, v: () => <Inicio /> },
  historial: { s: 'inicio', v: () => <Historial /> },
  cuenta: { s: 'inicio', v: () => <Cuenta /> },
  inventario: { s: 'huevos', raiz: true, v: () => <Inventario /> },
  ref: { s: 'huevos', v: ([r]) => <Referencia key={r} r={r} /> },
  entrada: { s: 'huevos', v: ([p]) => <Entrada p={p} /> },
  pesar: { s: 'huevos', v: ([p]) => <Pesar p={p} /> },
  mover: { s: 'huevos', v: ([p]) => <Mover p={p} /> },
  perdidas: { s: 'huevos', raiz: true, v: () => <Perdidas /> },
  danados: { s: 'huevos', v: ([p]) => <Danados p={p} /> },
  lotes: { s: 'huevos', raiz: true, v: () => <Lotes /> },
  lote: { s: 'huevos', v: ([id, q]) => <LoteVer key={id} id={id} q={q} /> },
  venta: { s: 'vender', raiz: true, v: ([p]) => <Venta p={p} /> },
  mayor: { s: 'vender', v: ([p]) => <Mayor p={p} /> },
  domicilios: { s: 'entregas', raiz: true, v: () => <Agenda /> },
  entregar: { s: 'entregas', v: ([id]) => <Entregar key={id} id={id} /> },
  noir: { s: 'entregas', v: ([z, f]) => <NoSePuede zona={z === 'detal' ? 'detal' : 'novaterra'} fecha={f} /> },
  avisos: { s: 'entregas', v: ([z, f]) => <Avisos zona={z === 'detal' ? 'detal' : 'novaterra'} fecha={f} /> },
  domicilio: { s: 'entregas', v: ([id, p]) => <DomicilioNuevo key={id} id={id === 'nuevo' ? undefined : id} p={p} /> },
  mapa: { s: 'entregas', raiz: true, v: () => <Suspense fallback={<Cargando />}><Mapa /></Suspense> },
  viajes: { s: 'entregas', raiz: true, v: () => <Viajes /> },
  carga: { s: 'entregas', v: ([id, e]) => (id === 'nueva' || e ? <CargaEditar id={id === 'nueva' ? undefined : id} /> : <CargaVer key={id} id={id} />) },
  viaje: { s: 'entregas', v: ([id, p]) => <CerrarViaje key={id} id={id} p={p} /> },
  dias: { s: 'entregas', v: () => <DiasFijos /> },
  clientes: { s: 'entregas', raiz: true, v: () => <Clientes /> },
  cliente: { s: 'entregas', v: ([id, t]) => <FichaCliente key={id + t} id={id === 'nuevo' ? undefined : id} tipo={t} /> },
  caja: { s: 'scaja', raiz: true, v: () => <Caja /> },
  abrir: { s: 'scaja', v: ([p]) => <Abrir p={p} /> },
  cerrar: { s: 'scaja', v: ([p]) => <Cerrar p={p} /> },
  cajadias: { s: 'scaja', raiz: true, v: () => <CajaDias /> },
  gastos: { s: 'scaja', raiz: true, v: () => <GastosCaja /> },
  gasto: { s: 'scaja', v: ([q, p, f]) => <Gasto q={q} p={p} fijo={f} /> },
  negocio: { s: 'scaja', raiz: true, v: () => <Negocio /> },
  fijos: { s: 'scaja', v: () => <GastosDe q="fijo" /> },
  variables: { s: 'scaja', v: () => <GastosDe q="variable" /> },
  personal: { s: 'scaja', v: ([q]) => <GastosDe q={q} /> },
  tope: { s: 'scaja', v: () => <Tope /> },
  precios: { s: 'scaja', raiz: true, v: ([t]) => <Precios mayor={t === 'mayor'} /> },
  precio: { s: 'scaja', v: ([r]) => <Precio key={r} r={r} /> },
  preciomayor: { s: 'scaja', v: ([r]) => <PrecioMayor key={r} r={r} /> },
}

// ─── Rutas: cada pantalla y cada paso tiene su dirección, así el «atrás» del celular funciona ───

const leer = () => decodeURIComponent(location.hash.replace(/^#/, '')).split('/').filter(Boolean)
let adentro = 0 // cuántos pasos se puede devolver sin salirse de la app
function useRuta() {
  const [r, setR] = useState(leer)
  useEffect(() => { const f = () => setR(leer()); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  const ir = useCallback((ruta: string, reemplaza?: boolean) => {
    const x = '#' + encodeURI(ruta)
    if (x === location.hash) return
    if (reemplaza) location.replace(x)
    else { adentro++; location.hash = x }
  }, [])
  const atras = useCallback(() => {
    if (adentro > 0) { adentro--; history.back() } else location.replace('#/' + MENU.find((m) => m[3] === P[leer()[0] ?? '']?.s)![0])
  }, [])
  return { r, ir, atras }
}

export default function Sistema({ session, onLogout }: { session: Session; onLogout: () => void }) {
  return <DatosProvider session={session} onExpired={onLogout}><Armazon session={session} onLogout={onLogout} /></DatosProvider>
}

const Cargando = () => <div className="pan p"><header /><div className="cue cargando" role="status" aria-label="Cargando"><img src={portada} alt="" /></div></div>

/** El menú va al lado cuando hay ancho de sobra o cuando el celular está acostado. */
const ladoDe = () => innerWidth >= 860 || (innerWidth >= 560 && innerHeight <= 480)

function Armazon({ session, onLogout }: { session: Session; onLogout: () => void }) {
  const { r, ir, atras } = useRuta()
  const { estado: s, admin, permisos, cargando, aviso: red, pendientes, nombre } = useDatos()
  const [av, setAv] = useState<{ t: string; n: number } | null>(null)
  const [hoja, setHoja] = useState<{ t: string; h: ReactNode } | null>(null)
  const [lado, setLado] = useState(ladoDe)
  const caja = useRef<HTMLDivElement>(null), dentro = useRef<HTMLDivElement>(null), volver = useRef<Element | null>(null)

  const deja = useCallback((x: string) => dejaCon(permisos, x), [permisos])
  const existe = P[r[0] ?? ''] ? r : []
  const permitida = deja('/' + existe.join('/'))
  const ruta = permitida ? existe : []
  const id = ruta[0] ?? '', p = P[id]

  const aviso = useCallback((t: string) => setAv({ t, n: Date.now() }), [])
  useEffect(() => { if (!av) return; const t = setTimeout(() => setAv(null), 3000); return () => clearTimeout(t) }, [av])
  useEffect(() => { if (!permitida) { ir('/', true); aviso('No tienes permiso para eso') } }, [permitida, ir, aviso])
  useEffect(() => { const f = () => setLado(ladoDe()); addEventListener('resize', f); return () => removeEventListener('resize', f) }, [])

  const cerrar = useCallback(() => { setHoja(null); requestAnimationFrame(() => (volver.current as HTMLElement | null)?.focus?.()) }, [])
  const abrir = useCallback((t: string, h: ReactNode) => { volver.current = document.activeElement; setHoja({ t, h }) }, [])
  useLayoutEffect(() => {
    if (dentro.current) dentro.current.inert = !!hoja
    if (!hoja) return
    caja.current?.querySelector<HTMLElement>('.hoja button:not(.vol), .hoja input')?.focus({ preventScroll: true })
    const f = (e: KeyboardEvent) => e.key === 'Escape' && cerrar()
    addEventListener('keydown', f)
    return () => removeEventListener('keydown', f)
  }, [hoja, cerrar])
  useEffect(() => setHoja(null), [r])

  const abierta = !!turnoAbierto(s)
  const app = useMemo<App>(() => ({
    ir: (x, y) => { setHoja(null); if (deja(x)) ir(x, y); else aviso('No tienes permiso para eso') }, atras, aviso, abrir, cerrar, admin, sesion: session, salir: onLogout,
    puede: (sec, n = 1) => permisos[sec] >= n, deja,
    confirmar: ({ q, s: texto, si, hacer, aviso: t }) => abrir(q, <>
      {texto && <p className="gris">{texto}</p>}
      <div className="par"><button type="button" className="btn dos" onClick={cerrar}>No, volver</button><button type="button" className="btn si" onClick={() => { setHoja(null); hacer(); if (t) aviso(t) }}>{si}</button></div>
    </>),
    acciones: () => abrir('¿Qué quieres hacer?', <Acciones seccion={p.s} abierta={abierta} deja={deja} />),
  }), [ir, atras, aviso, abrir, cerrar, admin, permisos, deja, session, onLogout, p.s, abierta])

  const conMenu = p.raiz ? !ruta[1] || id === 'precios' : false
  // Cada pantalla empieza arriba; los pasos de una misma tarea comparten lo que se va escribiendo.
  const clave = ruta.join('/')
  useLayoutEffect(() => { dentro.current?.querySelector('.cue')?.scrollTo(0, 0) }, [clave])

  return (
    <AppCtx.Provider value={app}>
      <div id="app" ref={caja} className={lado ? 'pc' : undefined}>
        <div id="in" ref={dentro} className={p.s} style={{ gridTemplateRows: conMenu && !lado ? 'minmax(0,1fr) auto' : 'minmax(0,1fr)' }}>
          {cargando ? <Cargando /> : <Paginas key={id}>{p.v(ruta.slice(1))}</Paginas>}
          {(conMenu || lado) && <nav className="nav" aria-label="Menú">
            <div className="logo">NIDUS</div>
            {MENU.map(([x, i, t, sec]) => { const l = subsDe(x, deja), va = deja('/' + x) ? x : l?.[0]?.[0]; return va === undefined ? null : <FilaMenu key={x} centro={x === 'venta'} on={sec === p.s} ir={() => app.ir('/' + va)} i={i} t={t}>
              {l && l.length > 1 && <div className="nsub">{l.filter((y) => y[0] !== va).map((y) => <button key={y[0]} type="button" aria-current={y[0] === id} onClick={() => app.ir('/' + y[0])}>{y[0] === 'cajadias' ? 'Días anteriores' : y[1]}</button>)}</div>}
            </FilaMenu> })}
            <div className="quien">Entraste como {nombre}</div>
          </nav>}
        </div>
        {(red || pendientes > 1) && <p className="sinred" role="status"><Ic n="sync" />{red ?? `Enviando ${pendientes} registros`}{red && pendientes > 0 ? ` Faltan ${pendientes}.` : ''}</p>}
        {hoja && <div className="velo" onClick={(e) => e.target === e.currentTarget && cerrar()}><div className="hoja" role="dialog" aria-modal="true" aria-label={hoja.t}><div className="arr"><h2>{hoja.t}</h2><button type="button" className="vol" aria-label="Cerrar" onClick={cerrar}><Ic n="x" /></button></div>{hoja.h}</div></div>}
        {av && <div className="aviso" role="status" key={av.n}><Ic n="check" /><span>{av.t}</span></div>}
      </div>
    </AppCtx.Provider>
  )
}
const Paginas = ({ children }: { children: ReactNode }) => <>{children}</>
const FilaMenu = ({ centro, on, ir, i, t, children }: { centro: boolean; on: boolean; ir: () => void; i: NombreIcono; t: string; children?: ReactNode }) => <><button type="button" className={centro ? 'centro' : ''} aria-current={on} onClick={ir}><span><Ic n={i} /></span>{t}</button>{children}</>

/** Todo lo que se puede registrar. Lo de la sección donde está la persona sale de primero. */
function Acciones({ seccion, abierta, deja }: { seccion: Seccion; abierta: boolean; deja: (r: string) => boolean }) {
  const { estado: s } = useDatos()
  const app = { ir: (r: string) => { location.hash = '#' + r; adentro++ } }
  const viaje = Object.values(s.viajes).find((v) => v.estado !== 'cerrado')
  const G: [Seccion, string, [NombreIcono, string, string][]][] = [
    ['huevos', 'Huevos', [['in', 'Llegó producto', '/entrada'], ['scale', 'Pesar', '/pesar'], ['swap', 'Mover', '/mover'], ['crack', 'Dañados', '/danados']]],
    ['entregas', 'Domicilios', [['home', 'Pedido nuevo', '/domicilio/nuevo'], ['paq', 'Preparar carga', '/carga/nueva'], ['walk', 'Ruta a pie', '/mapa'], ['check', 'Cerrar viaje', viaje ? `/viaje/${viaje.id}` : '/viajes']]],
    ['scaja', 'Caja', [['receipt', 'Gasto de caja', '/gasto/caja'], abierta ? ['lock', 'Cerrar caja', '/cerrar'] : ['sun', 'Abrir caja', '/abrir'], ['user', 'Cliente nuevo', '/cliente/nuevo/novaterra'], ['history', 'Historial', '/historial']]],
  ]
  return <>
    {deja('/venta') && <button type="button" className="rv" onClick={() => app.ir('/venta')}><span><b>Vender</b><small>En la tienda</small></span><img src={portada} alt="" /></button>}
    {G.map(([k, t, l]) => [k, t, l.filter((x) => deja(x[2]))] as const).filter((g) => g[2].length > 0).sort((a, b) => Number(b[0] === seccion) - Number(a[0] === seccion)).map(([k, t, l]) => <div key={k} style={{ display: 'contents' }}><h3>{t}</h3><div className="rap">{l.map(([i, n, r]) => <button key={n} type="button" onClick={() => app.ir(r)}><Tile n={i} /><span>{n}</span></button>)}</div></div>)}
  </>
}
