// Sistema de inventario, ventas, domicilios y gastos de Nidus.
// Cascarón: inicio, barra inferior, hoja «Registrar» y rutas.
import { useState, type ReactNode } from 'react'
import type { Session } from '../api'
import { Caja, CerrarCaja, DiasAnteriores } from './Caja'
import { Clientes, FichaCliente } from './Clientes'
import { DatosProvider, useDatos } from './datos'
import { Domicilios, NuevoDomicilio } from './Domicilios'
import { Gastos, ListaGastos, NuevoGasto, Tope } from './Gastos'
import { Danados, Entrada, Historial, Inventario, Lote, Lotes, Mover, Pesaje } from './Inventario'
import { Equipo, Mas, Precios, PreciosMayor } from './Mas'
import { CUBETA, cubetasTexto, hoy, mesDe, moneda, resumenCaja, resumenGastos, resumenInventario, type Gasto } from './motor'
import { Boton, Ficha, Hoja, Icono, Pantalla, Tarjeta, Fila, Titulo, useRuta } from './ui'
import { Venta } from './Ventas'
import { Cargar, DiasViaje, TarjetaViaje, Viaje, Viajes } from './Viajes'

export default function Sistema({ session, onLogout }: { session: Session; onLogout: () => void }) {
  return (
    <DatosProvider session={session} onExpired={onLogout}>
      <Rutas session={session} onLogout={onLogout} />
    </DatosProvider>
  )
}

const RAIZ = ['/', '/inventario', '/domicilios', '/mas']

function Rutas({ session, onLogout }: { session: Session; onLogout: () => void }) {
  const [ruta, ir, atras] = useRuta()
  const [registrar, setRegistrar] = useState(false)
  const { cargando, aviso, pendientes } = useDatos()
  const p = ruta.split('/').filter(Boolean)
  const nav = { ir, atras: () => (history.length > 1 ? atras() : ir('/')) }

  let pantalla: ReactNode
  const [a, b, c, d] = p
  if (!a) pantalla = <Inicio ir={ir} />
  else if (a === 'inventario') pantalla = <Inventario {...nav} />
  else if (a === 'entrada') pantalla = <Entrada {...nav} />
  else if (a === 'pesaje') pantalla = <Pesaje {...nav} />
  else if (a === 'mover') pantalla = <Mover {...nav} />
  else if (a === 'danados') pantalla = <Danados {...nav} />
  else if (a === 'lotes') pantalla = b ? <Lote id={b} atras={nav.atras} /> : <Lotes {...nav} />
  else if (a === 'historial') pantalla = <Historial {...nav} />
  else if (a === 'venta') pantalla = b === 'domicilio' ? <Venta atras={nav.atras} domicilioId={c} /> : <Venta atras={nav.atras} inicial={b as 'mayor' | undefined} />
  else if (a === 'viajes') pantalla = b === 'cargar' ? <Cargar {...nav} /> : b === 'dias' ? <DiasViaje {...nav} /> : b ? <Viaje id={b} atras={nav.atras} /> : <Viajes {...nav} />
  else if (a === 'domicilios') pantalla = b === 'nuevo' ? <NuevoDomicilio {...nav} /> : <Domicilios {...nav} />
  else if (a === 'clientes') pantalla = b === 'nuevo' ? <FichaCliente tipoNuevo={c as never} ir={ir} atras={nav.atras} /> : b ? <FichaCliente id={b} ir={ir} atras={nav.atras} /> : <Clientes {...nav} />
  else if (a === 'gastos') {
    if (!b) pantalla = <Gastos {...nav} />
    else if (b === 'nuevo') pantalla = <NuevoGasto tipoInicial={c as Gasto['tipo'] | undefined} persona={d} fijoId={p[4]} atras={nav.atras} />
    else if (b === 'tope') pantalla = <Tope {...nav} />
    else if (b === 'personal') pantalla = <ListaGastos tipo="personal" persona={decodeURIComponent(c ?? '')} ir={ir} atras={nav.atras} />
    else pantalla = <ListaGastos tipo={b === 'fijos' ? 'fijo' : 'variable'} ir={ir} atras={nav.atras} />
  } else if (a === 'caja') pantalla = b === 'cerrar' ? <CerrarCaja {...nav} /> : b === 'dias' ? <DiasAnteriores {...nav} /> : <Caja {...nav} />
  else if (a === 'precios') pantalla = b === 'mayor' ? <PreciosMayor {...nav} /> : <Precios session={session} onLogout={onLogout} atras={nav.atras} />
  else if (a === 'equipo') pantalla = <Equipo session={session} onLogout={onLogout} atras={nav.atras} />
  else if (a === 'mas') pantalla = <Mas ir={ir} onLogout={onLogout} />
  else pantalla = <Inicio ir={ir} />

  const conBarra = p.length <= 1 && RAIZ.includes('/' + (a ?? ''))
  return (
    <div className="min-h-dvh bg-[radial-gradient(90%_300px_at_100%_0,#FBD9CF,transparent),radial-gradient(80%_260px_at_0_0,#FFEFD0,transparent),#F7F5F3] text-ink">
      <div className="mx-auto w-full max-w-md">
        {(aviso || pendientes > 0) && <p role="status" className="bg-[#FFF1D0] px-4 py-2 text-center text-[0.82rem] font-semibold text-[#70490A]">{pendientes > 0 ? `${pendientes} ${pendientes === 1 ? 'registro' : 'registros'} por enviar. ` : ''}{aviso ?? 'Enviando…'}</p>}
        {cargando ? <div className="grid min-h-dvh place-items-center text-terra"><Icono n="sync" size={34} className="animate-spin" /></div> : pantalla}
      </div>
      {conBarra && <BarraInferior ruta={'/' + (a ?? '')} ir={ir} onMas={() => setRegistrar(true)} />}
      <Registrar abierta={registrar} onCerrar={() => setRegistrar(false)} ir={(r) => { setRegistrar(false); ir(r) }} />
    </div>
  )
}

function BarraInferior({ ruta, ir, onMas }: { ruta: string; ir: (r: string) => void; onMas: () => void }) {
  const tab = (r: string, n: Parameters<typeof Icono>[0]['n'], t: string) => (
    <button onClick={() => ir(r)} aria-current={ruta === r} className={`btn-press flex flex-1 flex-col items-center gap-0.5 py-1.5 text-[0.7rem] font-semibold ${ruta === r ? 'text-terra' : 'text-[#8E8486]'}`}><Icono n={n} size={24} />{t}</button>
  )
  return (
    <nav aria-label="Principal" className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <div className="mx-auto flex max-w-md items-end rounded-[1.9rem] bg-white/95 px-2 pb-1.5 pt-1.5 shadow-[0_18px_40px_-14px_#4a121e66,0_0_0_1px_#6b0f1a12] backdrop-blur-xl">
        {tab('/', 'home', 'Inicio')}{tab('/inventario', 'box', 'Inventario')}
        <button onClick={onMas} aria-label="Registrar" className="btn-press -mt-8 mb-1 grid h-16 w-16 shrink-0 place-items-center rounded-full bg-[linear-gradient(145deg,#8A1B2E,#6B0F1A)] text-white shadow-[0_0_0_5px_#fff,inset_0_1px_0_#ffffff4d,0_14px_26px_-10px_#6b0f1acc]"><Icono n="plus" size={30} /></button>
        {tab('/domicilios', 'truck', 'Domicilios')}{tab('/mas', 'menu', 'Más')}
      </div>
    </nav>
  )
}

function Registrar({ abierta, onCerrar, ir }: { abierta: boolean; onCerrar: () => void; ir: (r: string) => void }) {
  const items = [
    ['cart', 'Venta', 'borgona', '/venta'], ['in', 'Entrada', 'verde', '/entrada'], ['scale', 'Pesaje', 'dorado', '/pesaje'],
    ['receipt', 'Gasto', 'gris', '/gastos/nuevo'], ['caja', 'Caja', 'verde', '/caja'], ['truck', 'Cargar carro', 'naranja', '/viajes/cargar'],
    ['repeat', 'Cerrar viaje', 'naranja', '/viajes'], ['swap', 'Mover', 'azul', '/mover'], ['crack', 'Dañados', 'rojo', '/danados'],
  ] as const
  return (
    <Hoja abierta={abierta} onCerrar={onCerrar} titulo="¿Qué quieres registrar?">
      <div className="grid grid-cols-3 gap-2.5">
        {items.map(([n, t, tono, r]) => <button key={t} onClick={() => ir(r)} className="btn-press flex flex-col items-center gap-2 rounded-2xl bg-white px-1 py-3.5 text-[0.82rem] font-semibold shadow-[0_14px_28px_-22px_#1b0e1066]"><Ficha n={n} tono={tono} size={46} />{t}</button>)}
      </div>
    </Hoja>
  )
}

// ─── Inicio ─────────────────────────────────────────────────────────────────

function Inicio({ ir }: { ir: (r: string) => void }) {
  const { estado: s, nombre } = useDatos()
  const h = Number(new Date().toLocaleString('en-GB', { hour: 'numeric', hour12: false, timeZone: 'America/Bogota' }))
  const saludo = h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'
  const total = resumenInventario(s)
  const bod = resumenInventario(s, 'bodega').total, loc = resumenInventario(s, 'local').total
  const dia = hoy()
  const caja = s.caja[dia]
  const rc = resumenCaja(s, dia)
  const g = resumenGastos(s, mesDe(dia))
  const pend = Object.values(s.viajes).filter((v) => v.estado !== 'cerrado')
  const hoyDoms = Object.values(s.domicilios).filter((d) => d.estado === 'pendiente' && d.fecha === dia).length
  return (
    <div className="flex flex-col gap-3 pb-40">
      <header className="relative overflow-hidden rounded-b-[2.4rem] bg-[linear-gradient(160deg,#86182A,#6B0F1A_45%,#3D0710)] px-5 pb-8 pt-[max(1.2rem,env(safe-area-inset-top))] text-cream-lt">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(70%_60%_at_88%_62%,#D9804A55,transparent)]" />
        <p className="relative text-[0.95rem] text-cream/75">{saludo},</p>
        <h1 className="relative text-[2rem] font-semibold leading-tight tracking-tight">{nombre}</h1>
        <p className="relative mt-4 text-[0.78rem] uppercase tracking-[0.14em] text-yolk-lt">Huevos en el inventario</p>
        <p className="relative text-[3rem] font-semibold leading-none tracking-tight">{Math.round(total.total / CUBETA).toLocaleString('es-CO')}<span className="ml-2 text-[1.1rem] font-medium text-cream/70">cubetas</span></p>
        <div className="relative mt-4 grid grid-cols-2 gap-2.5">
          <button onClick={() => ir('/inventario')} className="btn-press rounded-2xl bg-white/12 p-3 text-left ring-1 ring-white/15"><p className="text-[0.75rem] text-cream/75">Bodega</p><p className="text-[1.25rem] font-semibold">{Math.round(bod / CUBETA)}</p></button>
          <button onClick={() => ir('/inventario')} className="btn-press rounded-2xl bg-white/12 p-3 text-left ring-1 ring-white/15"><p className="text-[0.75rem] text-cream/75">Local</p><p className="text-[1.25rem] font-semibold">{Math.round(loc / CUBETA)}</p></button>
        </div>
      </header>

      <div className="flex flex-col gap-3 px-4">
        {total.porPesar > 0 && <Tarjeta className="!bg-[#FFF6E0]" onClick={() => ir('/pesaje')}><Fila n="scale" tono="dorado" titulo={`${Math.round(total.porPesar / CUBETA)} cubetas por pesar`} sub="Toca para pesarlas" /></Tarjeta>}
        {pend.map((v) => <TarjetaViaje key={v.id} v={v} ir={ir} />)}
        {hoyDoms > 0 && <Tarjeta onClick={() => ir('/domicilios')}><Fila n="house" tono="verde" titulo={`${hoyDoms} ${hoyDoms === 1 ? 'domicilio' : 'domicilios'} para hoy`} sub="Ver la agenda" /></Tarjeta>}

        <Tarjeta onClick={() => ir('/caja')}>
          <Fila n="caja" tono="verde" titulo="Caja del local" sub={caja?.abierta ? (caja.cerrada ? 'Cerrada hoy' : 'Abierta') : 'Todavía no se abre'} derecha={caja?.abierta && !caja.cerrada ? <b>{moneda(rc.esperado)}</b> : undefined} />
        </Tarjeta>

        <Titulo>Gastos del mes</Titulo>
        <Tarjeta onClick={() => ir('/gastos')} className="flex flex-col gap-3">
          <div className="flex items-end justify-between"><b className="text-[1.7rem] tracking-tight">{moneda(g.total)}</b><span className="text-[0.82rem] text-[#706264]">{s.tope ? `tope ${moneda(s.tope)}` : 'ver detalle'}</span></div>
          <div className="flex h-3 overflow-hidden rounded-full bg-[#EFE9E4]"><i style={{ width: `${g.total ? (g.empresa / g.total) * 100 : 0}%`, background: '#6B0F1A' }} /><i style={{ width: `${g.total ? (g.personal / g.total) * 100 : 0}%`, background: '#4C8DF0' }} /></div>
          <div className="flex justify-between text-[0.85rem]"><span><i className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full bg-terra" />Empresa {moneda(g.empresa)}</span><span><i className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full bg-[#4C8DF0]" />Personal {moneda(g.personal)}</span></div>
        </Tarjeta>

        <Titulo derecha={<button onClick={() => ir('/historial')} className="text-[0.85rem] font-semibold text-terra">Ver todo</button>}>Lo último</Titulo>
        {s.movimientos.slice(0, 4).map((m) => <Tarjeta key={m.id}><Fila n="history" tono="gris" titulo={m.titulo} sub={m.detalle} /></Tarjeta>)}
        {!s.movimientos.length && <Tarjeta className="text-center"><p className="font-semibold">Empieza con tu primera entrada</p><p className="mb-3 text-[0.9rem] text-[#706264]">Registra los huevos que llegaron para que el inventario cobre vida.</p><Boton onClick={() => ir('/entrada')} icono="in">Registrar entrada</Boton></Tarjeta>}
        <p className="text-center text-[0.78rem] text-[#9A8F8D]">{cubetasTexto(total.total)} en total</p>
      </div>
    </div>
  )
}

void Pantalla
