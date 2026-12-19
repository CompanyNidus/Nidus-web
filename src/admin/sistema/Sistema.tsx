// Sistema de inventario, ventas, domicilios y gastos de Nidus.
// Cascarón: inicio, menú (abajo en el celular, al lado en el computador), hoja «Registrar» y rutas.
import { useState, type ReactNode } from 'react'
import FOTO_PORTADA from '@/assets/img/cubeta-portada.webp'
import { LogoMark, Wordmark } from '@/components/Brand'
import type { Session } from '../api'
import { Caja, CerrarCaja, DiasAnteriores } from './Caja'
import { Clientes, FichaCliente } from './Clientes'
import { conCubetas, numCubetas } from './comunes'
import { DatosProvider, useDatos } from './datos'
import { Domicilios, NuevoDomicilio } from './Domicilios'
import { Avatar, Gastos, ListaGastos, NuevoGasto, Tope } from './Gastos'
import type { NombreIcono } from './iconos'
import { TarjetaInstalar } from './instalar'
import { Danados, Entrada, FilaMov, Historial, Inventario, Lote, Lotes, Mover, Pesaje } from './Inventario'
import { Equipo, Mas, Precios } from './Mas'
import { fijosDelMes, hoy, mesDe, moneda, resumenCaja, resumenGastos, resumenInventario, type Gasto } from './motor'
import { Boton, Enlace, Ficha, Fila, Hoja, Icono, Tarjeta, Titulo, diaNombre, hora12, mayus, mesSolo, useRuta } from './ui'
import { Venta } from './Ventas'
import { Cargar, DiasViaje, TarjetaViaje, Viaje, Viajes, proximaSalida } from './Viajes'

export default function Sistema({ session, onLogout }: { session: Session; onLogout: () => void }) {
  return <DatosProvider session={session} onExpired={onLogout}><Rutas session={session} onLogout={onLogout} /></DatosProvider>
}

function Rutas({ session, onLogout }: { session: Session; onLogout: () => void }) {
  const [ruta, ir, atras] = useRuta()
  const [registrar, setRegistrar] = useState(false)
  const { cargando, aviso, pendientes } = useDatos()
  const p = ruta.split('/').filter(Boolean)
  const nav = { ir, atras: () => (history.length > 1 ? atras() : ir('/')) }
  const abrir = () => setRegistrar(true)

  let pantalla: ReactNode
  const [a, b, c, d] = p
  if (a === 'inventario') pantalla = <Inventario {...nav} />
  else if (a === 'entrada') pantalla = <Entrada {...nav} />
  else if (a === 'pesaje') pantalla = <Pesaje {...nav} />
  else if (a === 'mover') pantalla = <Mover {...nav} />
  else if (a === 'danados') pantalla = <Danados {...nav} />
  else if (a === 'lotes') pantalla = b ? <Lote id={b} atras={nav.atras} /> : <Lotes {...nav} />
  else if (a === 'historial') pantalla = <Historial {...nav} />
  else if (a === 'venta') pantalla = b === 'domicilio' && c ? <Venta atras={nav.atras} domicilioId={c} /> : <Venta atras={nav.atras} inicial={b as 'mayor' | undefined} />
  else if (a === 'viajes') pantalla = b === 'cargar' ? <Cargar {...nav} /> : b === 'dias' ? <DiasViaje {...nav} /> : b ? <Viaje id={b} atras={nav.atras} /> : <Viajes {...nav} />
  else if (a === 'domicilios') pantalla = b === 'nuevo' ? <NuevoDomicilio {...nav} /> : <Domicilios {...nav} />
  else if (a === 'clientes') pantalla = b === 'nuevo' ? <FichaCliente tipoNuevo={c as never} ir={ir} atras={nav.atras} /> : b ? <FichaCliente id={b} ir={ir} atras={nav.atras} /> : <Clientes {...nav} />
  else if (a === 'gastos') {
    if (!b) pantalla = <Gastos {...nav} />
    else if (b === 'nuevo') pantalla = <NuevoGasto tipoInicial={c as Gasto['tipo'] | undefined} persona={d} fijoId={p[4]} atras={nav.atras} />
    else if (b === 'tope') pantalla = <Tope {...nav} />
    else if (b === 'personal') pantalla = <ListaGastos tipo="personal" persona={c ?? ''} ir={ir} atras={nav.atras} />
    else pantalla = <ListaGastos tipo={b === 'fijos' ? 'fijo' : 'variable'} ir={ir} atras={nav.atras} />
  } else if (a === 'caja') pantalla = b === 'cerrar' ? <CerrarCaja {...nav} /> : b === 'dias' ? <DiasAnteriores {...nav} /> : <Caja {...nav} />
  else if (a === 'precios') pantalla = <Precios session={session} onLogout={onLogout} atras={nav.atras} inicial={b === 'mayor' ? 'mayor' : 'detal'} />
  else if (a === 'equipo') pantalla = <Equipo session={session} onLogout={onLogout} atras={nav.atras} />
  else if (a === 'mas') pantalla = <Mas ir={ir} onLogout={onLogout} />
  else pantalla = <Inicio ir={ir} onRegistrar={abrir} />

  return (
    <div className="sis min-h-dvh lg:pl-[264px]">
      <MenuLateral actual={a ?? ''} ir={ir} onRegistrar={abrir} onLogout={onLogout} />
      {(aviso || pendientes > 0) && <p role="status" className="flex items-center justify-center gap-2 bg-(--als) px-4 py-2 text-center text-[0.84rem] font-semibold text-(--al)"><Icono n="sync" size={16} />{pendientes > 0 ? `${pendientes} ${pendientes === 1 ? 'registro' : 'registros'} por enviar. ` : ''}{aviso ?? 'Enviando…'}</p>}
      <main key={ruta}>{cargando ? <div className="grid min-h-dvh place-items-center" role="status" aria-label="Cargando"><img src={FOTO_PORTADA} alt="" className="w-44 animate-pulse drop-shadow-[0_20px_18px_#4a1c0c4d]" /></div> : pantalla}</main>
      <BarraInferior actual={a ?? ''} ir={ir} onRegistrar={abrir} />
      <Registrar abierta={registrar} onCerrar={() => setRegistrar(false)} ir={(r) => { setRegistrar(false); ir(r) }} />
    </div>
  )
}

// ─── Menús ──────────────────────────────────────────────────────────────────

const MENU: { t: string; items: [string, NombreIcono, string][] }[] = [
  { t: '', items: [['', 'home', 'Inicio'], ['inventario', 'box', 'Inventario'], ['venta', 'cart', 'Ventas'], ['domicilios', 'house', 'Domicilios'], ['viajes', 'truck', 'Viajes']] },
  { t: 'Dinero', items: [['caja', 'caja', 'Caja del local'], ['gastos', 'receipt', 'Gastos'], ['precios', 'tag', 'Precios']] },
  { t: 'Más', items: [['clientes', 'users', 'Clientes'], ['lotes', 'store', 'Lotes'], ['historial', 'history', 'Historial']] },
]
/** En qué sección del menú cae cada pantalla. */
const SECCION: Record<string, string> = { entrada: 'inventario', pesaje: 'inventario', mover: 'inventario', danados: 'inventario' }

function MenuLateral({ actual, ir, onRegistrar, onLogout }: { actual: string; ir: (r: string) => void; onRegistrar: () => void; onLogout: () => void }) {
  const { nombre, pendientes } = useDatos()
  const sec = SECCION[actual] ?? actual
  return (
    <aside className="sis-lateral fixed inset-y-0 left-0 z-30 hidden w-[264px] flex-col overflow-y-auto px-4 py-6 lg:flex">
      <button type="button" onClick={() => ir('/')} className="flex items-center gap-3 px-2 text-left"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#F7F2E8]"><LogoMark size={31} /></span><span><Wordmark className="block text-[1.35rem] leading-none" /><span className="mt-1 block text-[0.82rem] text-(--gl)">Sistema Inventario</span></span></button>
      <button type="button" onClick={onRegistrar} className="btn-press mt-6 flex min-h-13 items-center justify-center gap-2.5 rounded-full bg-[linear-gradient(145deg,#FFF6E8,#F3D9B4)] font-semibold text-[#7A1020] shadow-[inset_0_1px_0_#fff,0_16px_26px_-16px_#000]"><Icono n="plus" size={20} />Registrar</button>
      <nav aria-label="Principal" className="mt-4 flex flex-1 flex-col gap-0.5">
        {MENU.map((g) => <div key={g.t} className="flex flex-col gap-0.5">{g.t && <p className="px-3.5 pb-1 pt-3.5 text-[0.8rem] text-white/60">{g.t}</p>}
          {g.items.map(([r, n, t]) => <button key={r} type="button" onClick={() => ir('/' + r)} aria-current={sec === r ? 'page' : undefined} className={`flex min-h-[43px] items-center gap-3.5 rounded-2xl px-3.5 text-left text-[0.97rem] font-medium transition-colors ${sec === r ? 'bg-white/16 text-white shadow-[inset_0_1px_0_#ffffff26]' : 'text-white/80 hover:bg-white/8 hover:text-white'}`}><Icono n={n} size={23} className={sec === r ? 'text-(--gl)' : ''} />{t}</button>)}</div>)}
      </nav>
      <div className="mt-4 flex items-center gap-3 border-t border-white/12 pt-4"><button type="button" onClick={() => ir('/equipo')} className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl text-left"><Avatar nombre={nombre} i={2} size={42} /><span className="min-w-0"><span className="block truncate font-semibold">{nombre}</span><span className="block text-[0.8rem] text-white/60">{pendientes ? `${pendientes} por enviar` : 'Mi cuenta'}</span></span></button><button type="button" onClick={onLogout} className="rounded-full px-3 py-2 text-[0.86rem] font-semibold text-(--gl) hover:bg-white/8">Salir</button></div>
    </aside>
  )
}

function BarraInferior({ actual, ir, onRegistrar }: { actual: string; ir: (r: string) => void; onRegistrar: () => void }) {
  const sec = SECCION[actual] ?? actual
  const activa = ['', 'inventario', 'domicilios'].includes(sec) ? sec : 'mas'
  const tab = (r: string, n: NombreIcono, t: string) => { const on = activa === r; return (
    <button type="button" onClick={() => ir('/' + r)} aria-current={on ? 'page' : undefined} className={`btn-press flex min-w-0 flex-1 flex-col items-center gap-0.5 pb-1 pt-1.5 text-[0.75rem] ${on ? 'font-semibold text-(--bo)' : 'font-medium text-(--se)'}`}><span className={`grid h-8 w-14 place-items-center rounded-full ${on ? 'bg-(--bs)' : ''}`}><Icono n={n} size={24} /></span>{t}</button>) }
  return (
    <nav aria-label="Principal" className="sis-barra fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
      <div className="mx-auto flex max-w-lg items-end rounded-[30px] bg-white/95 px-2 py-1.5 shadow-[0_18px_40px_-14px_#4a121e66,0_0_0_1px_#6b0f1a12] backdrop-blur-xl">
        {tab('', 'home', 'Inicio')}{tab('inventario', 'box', 'Inventario')}
        <button type="button" onClick={onRegistrar} className="btn-press flex flex-1 flex-col items-center gap-1 pb-1 text-[0.75rem] font-semibold text-(--bo)"><span className="sis-grad -mt-9 grid h-[62px] w-[62px] place-items-center rounded-full ring-[5px] ring-white"><Icono n="plus" size={28} /></span>Registrar</button>
        {tab('domicilios', 'truck', 'Domicilios')}{tab('mas', 'menu', 'Más')}
      </div>
    </nav>
  )
}

function Registrar({ abierta, onCerrar, ir }: { abierta: boolean; onCerrar: () => void; ir: (r: string) => void }) {
  const { estado: s } = useDatos()
  const abierto = Object.values(s.viajes).filter((v) => v.estado !== 'cerrado').sort((a, b) => a.cargadoEn - b.cargadoEn)[0]
  const items: [NombreIcono, string, string, string][] = [
    ['in', 'Entrada', 'Llegó producto', '/entrada'], ['scale', 'Pesaje', 'Pesar y clasificar', '/pesaje'], ['receipt', 'Gasto', 'Empresa o personal', '/gastos/nuevo'], ['caja', 'Caja', 'Abrir o cerrar el día', '/caja'],
    ['truck', 'Cargar el carro', 'Sale a Novaterra', '/viajes/cargar'], ['coins', 'Cerrar viaje', 'Cubetas y dinero', abierto ? `/viajes/${abierto.id}` : '/viajes'], ['swap', 'Mover', 'Entre bodega y local', '/mover'], ['crack', 'Huevos dañados', 'Rotos o perdidos', '/danados'],
  ]
  return (
    <Hoja abierta={abierta} onCerrar={onCerrar} titulo="¿Qué vas a registrar?" ancha>
      <Tarjeta lleno onClick={() => ir('/venta')} className="relative overflow-hidden !p-5"><img src={FOTO_PORTADA} alt="" className="pointer-events-none absolute -right-8 -top-3 w-[170px] drop-shadow-[0_14px_14px_#1b030799] lg:right-4 lg:w-[200px]" /><span className="relative flex items-center gap-4"><Ficha n="cart" size={58} /><span><b className="block text-[1.4rem] font-semibold tracking-[-0.03em]">Venta</b><span className="block max-w-[118px] leading-snug text-(--gl) sm:max-w-none">Tienda, mayor o domicilio</span></span></span></Tarjeta>
      <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">{items.map(([n, t, d, r]) => <Tarjeta key={t} onClick={() => ir(r)} className="!p-3.5"><Ficha n={n} size={46} /><b className="mt-2.5 block font-semibold leading-tight">{t}</b><span className="mt-0.5 block text-[0.82rem] leading-snug text-(--se)">{d}</span></Tarjeta>)}</div>
    </Hoja>
  )
}

// ─── Inicio ─────────────────────────────────────────────────────────────────

function Inicio({ ir, onRegistrar }: { ir: (r: string) => void; onRegistrar: () => void }) {
  const { estado: s, nombre } = useDatos()
  const h = Number(new Date().toLocaleString('en-GB', { hour: 'numeric', hour12: false, timeZone: 'America/Bogota' })) % 24
  const saludo = h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'
  const total = resumenInventario(s)
  const lug = (l: 'bodega' | 'local') => resumenInventario(s, l)
  const dia = hoy(), mes = mesDe(dia)
  const caja = s.caja[dia], rc = resumenCaja(s, dia)
  const g = resumenGastos(s, mes)
  const faltan = fijosDelMes(s, mes).filter((f) => !f.pagado).length
  const viajes = Object.values(s.viajes).filter((v) => v.estado !== 'cerrado')
  const doms = Object.values(s.domicilios).filter((d) => d.estado === 'pendiente')
  const domsHoy = doms.filter((d) => d.fecha <= dia).length
  const esperan = Object.values(s.domicilios).filter((d) => d.estado === 'por_confirmar').length
  const dest = s.destinos.filter((d) => d.activo && d.dias.length).map((d) => ({ d, f: proximaSalida(d.dias) })).sort((a, b) => a.f.localeCompare(b.f))[0]
  const nuevo = !s.movimientos.length
  const num = numCubetas(total.total)
  return (
    <div className="mx-auto w-full max-w-[1280px] pb-40 lg:px-9 lg:pb-14 lg:pt-8">
      <header className="sis-portada relative overflow-hidden rounded-b-[38px] px-5 pb-[108px] pt-[max(1.2rem,env(safe-area-inset-top))] lg:rounded-[38px] lg:px-11 lg:pb-11 lg:pt-10">
        <img src={FOTO_PORTADA} alt="" className="sis-cubeta pointer-events-none absolute -right-[112px] top-[134px] w-[285px] sm:right-2 lg:right-10 lg:top-1/2 lg:w-[380px] lg:-translate-y-1/2 xl:w-[430px]" />
        <div className="relative flex items-center justify-between lg:hidden"><span className="flex items-center gap-2.5"><span className="grid h-10 w-10 place-items-center rounded-full bg-[#F7F2E8]"><LogoMark size={26} /></span><Wordmark className="text-[1.2rem]" /></span><button type="button" onClick={() => ir('/equipo')} aria-label="Mi cuenta" className="btn-press rounded-full ring-2 ring-white/30"><Avatar nombre={nombre} i={2} size={42} /></button></div>
        <div className="relative mt-7 lg:mt-0">
          <p className="text-[0.92rem] text-(--gl)">{mayus(diaNombre(dia))}</p>
          <h1 className="mt-1 max-w-[15ch] text-[1.85rem] font-semibold leading-[1.08] tracking-[-0.04em] lg:max-w-none lg:text-[2.5rem]">{saludo}, {nombre}</h1>
          <p className={`sis-grande mt-6 ${num.length > 5 ? 'text-[4rem]' : 'text-[5.4rem]'} lg:mt-8 lg:text-[6.5rem]`}>{num}</p>
          <p className="mt-1.5 text-[1.05rem]">cubetas disponibles</p>
          <button type="button" onClick={onRegistrar} className="btn-press mt-7 hidden min-h-13 items-center gap-2.5 rounded-full bg-[linear-gradient(145deg,#FFF6E8,#F3D9B4)] px-7 font-semibold text-[#7A1020] lg:inline-flex"><Icono n="plus" size={20} />Registrar algo</button>
        </div>
      </header>

      <div className="sis-entra relative z-10 -mt-[74px] flex flex-col gap-4 px-4 lg:mt-5 lg:gap-6 lg:px-0">
        <div className="contents lg:block lg:columns-2 lg:gap-5 xl:columns-3 lg:[&>*]:mb-5 lg:[&>*]:break-inside-avoid">
        <div className="sis-tarjeta grid grid-cols-2 p-2">{([['bodega', 'store', 'Bodega'], ['local', 'shop', 'Local']] as const).map(([l, n, t]) => <button key={l} type="button" onClick={() => ir('/inventario')} className="btn-press flex items-center gap-3 rounded-[18px] px-2.5 py-3 text-left"><Ficha n={n} size={46} /><span><span className="block text-[0.86rem] text-(--se)">{t}</span><b className="sis-grande block text-[1.7rem]">{numCubetas(lug(l).total)}</b></span></button>)}
          {total.porPesar > 0 && <button type="button" onClick={() => ir('/pesaje')} className="btn-press col-span-2 mt-1 flex items-center gap-3 rounded-[18px] bg-(--als) p-3 text-left text-(--al)"><Ficha n="scale" size={40} /><span className="flex-1 font-semibold">{conCubetas(total.porPesar)} por pesar</span><Icono n="right" size={18} /></button>}</div>

        {nuevo && <Tarjeta className="!p-5"><b className="text-[1.15rem] font-semibold">Empieza con lo que tienes hoy</b><p className="mb-4 mt-1 text-(--se)">Cuenta las cubetas de la bodega y el local y anótalas como entrada. Desde ahí la app lleva la cuenta sola.</p><Boton icono="in" onClick={() => ir('/entrada')}>Registrar la primera entrada</Boton></Tarjeta>}

        {viajes.map((v) => <TarjetaViaje key={v.id} v={v} ir={ir} />)}

        <Tarjeta className="flex flex-col gap-3.5">
          <Fila n="caja" titulo={caja?.abierta ? <><span className="block text-[0.88rem] font-medium text-(--se)">{caja.cerrada ? 'La caja cerró con' : 'En la caja del local'}</span><span className="text-[1.5rem] tracking-[-0.035em]">{moneda(caja.cerrada ? caja.cerrada.contado : rc.esperado)}</span></> : 'La caja está sin abrir'} sub={caja?.abierta ? undefined : 'Cuenta el efectivo antes de vender'} onClick={() => ir('/caja')} />
          {caja?.abierta && <div className="grid grid-cols-2 gap-2.5"><div className="rounded-[18px] bg-(--oks) p-3 text-(--ok)"><p className="text-[0.82rem]">Ventas de hoy</p><b className="text-[1.1rem] font-semibold">{moneda(rc.ventasEfectivo + rc.ventasTransferencia)}</b></div><div className="rounded-[18px] bg-(--bs) p-3 text-(--bo)"><p className="text-[0.82rem]">Gastos de hoy</p><b className="text-[1.1rem] font-semibold">{moneda(rc.gastosEfectivo)}</b></div></div>}
          {!caja?.cerrada && <Boton tipo="suave" className="!min-h-12" onClick={() => ir(caja?.abierta ? '/caja/cerrar' : '/caja')}>{caja?.abierta ? 'Contar y cerrar caja' : 'Abrir la caja'}</Boton>}
        </Tarjeta>

        <Tarjeta lleno onClick={() => ir('/gastos')} className="!p-5">
          <span className="flex items-center gap-3.5"><Ficha n="receipt" size={50} /><span className="min-w-0 flex-1"><span className="block text-[0.9rem] opacity-85">Gastos de {mesSolo(mes)}</span><b className="sis-grande block pt-1 text-[1.9rem]">{moneda(g.total)}</b></span><Icono n="right" size={18} /></span>
          <span className="mt-4 flex h-3 gap-[3px] overflow-hidden rounded-full bg-white/18"><i className="rounded-full bg-(--gl)" style={{ width: `${g.total ? (g.empresa / g.total) * 100 : 0}%` }} /><i className="rounded-full bg-[#7CC4CF]" style={{ width: `${g.total ? (g.personal / g.total) * 100 : 0}%` }} /></span>
          <span className="mt-3 flex flex-wrap justify-between gap-x-4 gap-y-1 text-[0.88rem]"><span><i className="mr-2 inline-block h-2.5 w-2.5 rounded-full bg-(--gl)" />Empresa {moneda(g.empresa)}</span><span><i className="mr-2 inline-block h-2.5 w-2.5 rounded-full bg-[#7CC4CF]" />Personal {moneda(g.personal)}</span></span>
          {(s.tope > 0 || faltan > 0) && <span className="mt-3 block text-[0.88rem] text-(--gl)">{[s.tope > 0 && (g.total > s.tope ? `Te pasaste ${moneda(g.total - s.tope)} del tope` : `Te quedan ${moneda(s.tope - g.total)} del tope`), faltan > 0 && `${faltan} ${faltan === 1 ? 'fijo' : 'fijos'} por pagar`].filter(Boolean).join(' · ')}</span>}
        </Tarjeta>

        <Tarjeta className="flex flex-col gap-4">
          <Fila n="house" titulo={domsHoy ? `${domsHoy} ${domsHoy === 1 ? 'domicilio' : 'domicilios'} para hoy` : doms.length ? `${doms.length} ${doms.length === 1 ? 'domicilio' : 'domicilios'} en agenda` : 'Sin domicilios pendientes'} sub={esperan ? `${esperan} esperando respuesta` : 'Ver la agenda'} onClick={() => ir('/domicilios')} />
          {dest ? <Fila n="calendar" titulo={`Próximo viaje: ${dest.f === dia ? 'hoy' : diaNombre(dest.f)}`} sub={`${dest.d.nombre}${dest.d.hora ? `, ${hora12(dest.d.hora)}` : ''}`} onClick={() => ir('/viajes/cargar')} /> : <Fila n="calendar" titulo="Días de viaje" sub="Elige qué días sales a entregar" onClick={() => ir('/viajes/dias')} />}
        </Tarjeta>

        </div>
        <TarjetaInstalar className="lg:hidden" />

        {!nuevo && <section className="flex flex-col gap-3"><Titulo derecha={<Enlace onClick={() => ir('/historial')}>Ver todo</Enlace>}>Lo último</Titulo><div className="sis-tarjeta px-4 py-1 lg:grid lg:grid-cols-2 lg:gap-x-10">{s.movimientos.slice(0, 4).map((m) => <FilaMov key={m.id} m={m} />)}</div></section>}
      </div>
    </div>
  )
}

