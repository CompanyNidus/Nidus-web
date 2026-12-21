// Inicio, historial de todo lo que se ha hecho y mi cuenta (con el equipo).
import { useEffect, useState, type ReactNode } from 'react'
import { SITE } from '@/site'
import { ApiError, addUser, changeAccess, changePassword, listUsers, removeUser, type Rol, type User } from '../api'
import { $m, cub, cuando, cubPedido, diaC, hora, may, mesSolo, nc, pilaNombre, pl, suma, textoPedido, totalPedido, useCatalogo } from './cuentas'
import { useDatos } from './datos'
import { FilaInstalar, TarjetaInstalar } from './instalar'
import { cajaAhora, contenidoCarga, diaDe, diaSemana, fijosDelMes, hoy, mesDe, nombreDe, resumenCaja, resumenGastos, resumenInventario, sePuedeAnular, stockTotal, sumarDias, ultimoCierre, type Movimiento, CUBETA } from './motor'
import type { NombreIcono } from './iconos'
import { EMPLEADO, NIVELES, permisosDe, SECCIONES, type Nivel, type Permisos, type Sec } from './permisos'
import { Barra, Btn, Cabe, Caja, Cam, Det, Enlace, Eti, Fila, G, Hub, Ic, Ini, Leyenda, loteCorto, Mini, Minis, Nada, Num, Ops, Paso, Tabla, Tabs, Tar, Tile, Tri, useApp } from './piezas'

const CLASE: Record<string, NombreIcono> = { gasto: 'receipt' }
/** Los textos viejos traen la fecha como 2026-12-22: se muestra «martes 22». */
const conFechas = (t: string) => t.replace(/\d{4}-\d\d-\d\d/g, (d) => diaC(d))
/** De qué secciones puede ser un registro (un gasto puede ser de la caja o del negocio). */
const seccionesDe = (tipo: string): Sec[] => {
  if (tipo.startsWith('gasto')) return ['gastos', 'negocio']
  if (tipo.startsWith('venta')) return ['vender', 'domicilios']
  if (/^(entrada|pesaje|mover|picado|danado|lote)/.test(tipo)) return ['inventario']
  if (/^(carro|viaje|carga|domicilio|destinos|dia)/.test(tipo)) return ['domicilios']
  if (tipo.startsWith('cliente')) return ['clientes']
  if (tipo.startsWith('caja')) return ['caja']
  if (/^(fijo|config|personas)/.test(tipo)) return ['negocio']
  if (tipo.startsWith('precios')) return ['precios']
  return []
}
/** Si con estos permisos se ve (1) o se puede anular (2) un registro. */
export const alcanza = (p: Permisos, tipo: string, n: Nivel = 1) => { const l = seccionesDe(tipo); return !l.length || l.some((x) => p[x] >= n) }

/** Un renglón del historial. Se abre para ver el detalle y, si se puede, anularlo. */
export function Mov({ m }: { m: Movimiento }) {
  const { estado: s, deshacer, registrar, permisos } = useDatos()
  const app = useApp()
  const v = m.monto != null ? $m(m.monto) : m.cantidad ? cub(Math.abs(m.cantidad)) : ''
  return <Det anulado={m.anulado} a={<><Tile n={CLASE[m.clase] ?? (m.clase as NombreIcono)} /><span className="t"><b>{conFechas(m.titulo)}</b><small>{hora(m.en)}, {nombreDe(s, m.por)}</small></span><span className="v">{v}</span></>}>
    {m.detalle && <p className="gris">{conFechas(m.detalle)}</p>}
    {m.pago && <Eti>{m.pago}</Eti>}
    {m.lote && <Eti>Lote {loteCorto(m.lote)}</Eti>}
    {m.anulado ? <Eti c="al">Anulado</Eti> : sePuedeAnular(m) && alcanza(permisos, m.tipo, 2) && <button type="button" className="enl2" onClick={() => app.confirmar({ q: '¿Anular este registro?', s: 'Lo que movió vuelve a quedar como estaba. Se guarda quién lo anuló.', si: 'Sí, anular', aviso: 'Registro anulado', hacer: () => { if (m.cid) deshacer(m.cid); else registrar('anular', { ref: m.id }) } })}>Anular</button>}
  </Det>
}

export function Inicio() {
  const { estado: s, nombre, permisos } = useDatos()
  const app = useApp(), cat = useCatalogo()
  const h = Number(new Date().toLocaleString('en-GB', { hour: 'numeric', hour12: false, timeZone: 'America/Bogota' })) % 24
  const dia = hoy(), mes = mesDe(dia)
  const inv = resumenInventario(s), carro = stockTotal(s, { lugar: 'carro' })
  const viajes = Object.values(s.viajes).filter((v) => v.estado !== 'cerrado')
  const doms = Object.values(s.domicilios).filter((d) => d.estado === 'pendiente' && d.fecha <= dia)
  const esperan = Object.values(s.domicilios).filter((d) => d.estado === 'por_confirmar')
  const cargas = Object.values(s.cargas).filter((c) => c.estado === 'guardada')
  const c = cajaAhora(s), cierre = ultimoCierre(s), rc = resumenCaja(s, dia)
  const g = resumenGastos(s, mes), falta = fijosDelMes(s, mes).filter((f) => !f.pagado)
  const cubDoms = doms.reduce((a, d) => a + cubPedido(d), 0)
  const dom = app.puede('domicilios'), mios = s.movimientos.filter((m) => alcanza(permisos, m.tipo))
  const resto: ReactNode[] = !dom ? [] : [
    ...viajes.slice(1).map((v) => <Fila key={v.id} n="truck" t="Cerrar otro viaje" s={`${v.destino}, ${cuando(v.fecha).toLowerCase()}`} ir={`/viaje/${v.id}`} />),
    doms.length > 0 && <Fila key="d" n="home" t={`${pl(doms.length, 'domicilio', 'domicilios')} para hoy`} s={`${pl(cubDoms, 'cubeta', 'cubetas')}, ${$m(doms.reduce((a, d) => a + totalPedido(d, cat, s), 0))}`} ir="/domicilios" />,
    ...esperan.slice(0, 2).map((d) => <Fila key={d.id} n="chat" t={`${s.clientes[d.clienteId]?.nombre ?? 'Un cliente'} no ha confirmado`} s="Se cambió el día de su pedido" ir={`/avisos/${d.zona}/${d.movidoDe ?? d.fecha}`} />),
    ...cargas.map((x) => <Fila key={x.id} n="paq" t={`Alistar la carga del ${diaC(x.fecha)}`} s={`${pl(x.pedidos.length, 'pedido', 'pedidos')}, ${cub(suma(contenidoCarga(s, x.pedidos, x.extras).total))}`} ir={`/carga/${x.id}`} />),
  ].filter(Boolean)
  return <Hub con titulo="" arr={<><button type="button" className="ava" onClick={() => app.ir('/cuenta')} aria-label="Mi cuenta">{nombre[0]}</button><p className="hola">{may(['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'][diaSemana(dia)])}. {Number(dia.slice(8))} de {mesSolo(dia)}<b>{h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'}, {nombre}</b></p></>}
    esc={!app.puede('inventario') ? <p className="rot">Abajo está lo que tienes permiso de ver</p> : <><Num v={Math.round(inv.total / CUBETA) * CUBETA} /><p className="rot">cubetas en total<br /><small>{carro ? `y ${nc(carro)} más en el carro` : 'de 30 huevos'}</small></p><Tri c="vi" l={[{ n: nc(resumenInventario(s, 'bodega').total), t: 'Bodega', ir: '/inventario' }, { n: nc(resumenInventario(s, 'local').total), t: 'Local', ir: '/inventario' }, { n: nc(inv.porPesar), t: 'Por pesar', ir: '/pesar' }]} /></>}>
    {!s.movimientos.length && app.deja('/entrada') && <Tar c="ancho"><Cabe n="in" t="Empieza con lo que tienes hoy" s="Cuenta las cubetas y anótalas. Desde ahí la app lleva la cuenta sola" /><Btn ir="/entrada">Anotar lo que hay</Btn></Tar>}
    {((dom && viajes.length > 0) || resto.length > 0) && <G t="Pendiente">
      {dom && viajes[0] && app.deja('/viaje/' + viajes[0].id) && <button type="button" className="pri" onClick={() => app.ir(`/viaje/${viajes[0].id}`)}><Tile n="truck" c="os" /><span className="t"><b>{viajes[0].estado === 'contado' ? 'Falta el dinero del viaje' : 'Cerrar el viaje'}</b><small>{viajes[0].destino}, {cuando(viajes[0].fecha).toLowerCase()}. Salieron {cub(viajes[0].cargado.reduce((a, x) => a + x.huevos, 0))}</small></span><i className="ir"><Ic n="right" /></i></button>}
      {resto.length > 0 && <Caja>{resto}</Caja>}
    </G>}
    {app.puede('caja') && <Tar>
      <Cabe n="caja" t="Caja del local" s={c.turno ? `Abrió ${nombreDe(s, c.turno.por)}, ${c.turno.dia === dia ? '' : 'el ' + diaC(c.turno.dia) + ', '}${hora(c.turno.en)}` : 'Cerrada por ahora'} v={c.turno ? <Eti c="ok">Abierta</Eti> : <Eti>Cerrada</Eti>} />
      <button type="button" className="gra" onClick={() => app.ir('/caja')}>{$m(c.turno ? c.debe : cierre?.cierre?.queda ?? 0)}</button>
      <Tri c="dos" l={[{ n: $m(rc.ventasEfectivo + rc.ventasTransferencia), t: 'Ventas de hoy', ir: '/caja' }, { n: $m(rc.gastosEfectivo), t: 'Gastos de hoy', ir: '/gastos' }]} />
      <Minis><Mini n="receipt" ir="/gasto/caja">Anotar gasto</Mini>{c.turno ? <Mini n="lock" c="lleno" ir="/cerrar">Contar y cerrar</Mini> : <Mini n="sun" c="lleno" ir="/abrir">Abrir la caja</Mini>}</Minis>
    </Tar>}
    {app.puede('negocio') && <Tar>
      <Cabe n="chart" t="Gastos de todo el negocio" s={s.tope ? (g.total > s.tope ? `Se pasaron ${$m(g.total - s.tope)} del tope` : `Quedan ${$m(s.tope - g.total)} del tope`) : `En ${mesSolo(mes)}`} v={<Enlace ir="/negocio">Ver</Enlace>} />
      <p className="gra">{$m(g.total)}</p>
      <Barra t={Math.max(s.tope, g.total)} l={[[g.caja], [g.empresa, 's'], [g.personal, 'y']]} />
      <Leyenda l={[['Caja', $m(g.caja)], ['Fijos y variables', $m(g.empresa), 's'], [s.personas.join(' y '), $m(g.personal), 'y']]} />
      {falta[0] && <button type="button" className="avi" onClick={() => app.ir('/fijos')}><Ic n="bolt" /><span>Falta pagar {falta[0].nombre.toLowerCase()}{falta.length > 1 ? ` y ${falta.length - 1} más` : ''}</span><b>{$m(falta.reduce((a, f) => a + f.valor, 0))}</b></button>}
    </Tar>}
    {mios.length > 0 && <G t="Lo último" d={<Enlace ir="/historial">Ver historial</Enlace>}><Caja>{mios.slice(0, 4).map((m) => <Mov key={m.id} m={m} />)}</Caja></G>}
    <TarjetaInstalar />
  </Hub>
}

const FILTROS: [string, RegExp][] = [['Todo', /./], ['Huevos', /^(entrada|pesaje|mover|danado|picado|lote)/], ['Ventas', /^venta/], ['Entregas', /^(carro|viaje|carga|dia|domicilio)/], ['Gastos', /^gasto/], ['Caja', /^caja/]]
export function Historial() {
  const { estado: s, permisos } = useDatos()
  const [f, setF] = useState(0)
  const [ver, setVer] = useState(60)
  const l = s.movimientos.filter((m) => FILTROS[f][1].test(m.tipo) && alcanza(permisos, m.tipo)), v = l.slice(0, ver)
  const dias = [...new Set(v.map((m) => diaDe(m.en)))]
  return <Paso t="Historial" sub="Quién hizo qué y a qué hora">
    <Tabs l={FILTROS.map((x) => x[0])} on={f} pon={(i) => { setF(i); setVer(60) }} />
    {!l.length && <p className="nota">Todavía no hay nada aquí.</p>}
    {dias.map((d) => <G key={d} t={d === hoy() ? `Hoy, ${diaC(d)}` : d === sumarDias(hoy(), -1) ? `Ayer, ${diaC(d)}` : `${may(diaC(d))} de ${mesSolo(d)}`}><Caja>{v.filter((m) => diaDe(m.en) === d).map((m) => <Mov key={m.id} m={m} />)}</Caja></G>)}
    {l.length > ver && <div className="gru cen ancho"><button type="button" className="mini cen" onClick={() => setVer(ver + 100)}>Ver más</button></div>}
  </Paso>
}

// ─── Mi cuenta ──────────────────────────────────────────────────────────────

const ROL = { admin: 'Admin', empleado: 'Empleado' } as const

/** Una fila por sección con No, Ver y Editar. */
function EditorPermisos({ v, pon }: { v: Permisos; pon: (p: Permisos) => void }) {
  return <div className="perms">{SECCIONES.map((x) => {
    const dos = 'dos' in x && x.dos, l = dos ? [0, 2] as const : [0, 1, 2] as const
    return <div key={x.id} className="perm"><Tile n={x.i} c={v[x.id] ? '' : 'apa'} /><span className="t"><b>{x.t}</b><small>{x.s}</small></span>
      <Tabs c="niv" l={l.map((n) => (dos && n ? 'Sí' : NIVELES[n]))} on={Math.max(0, l.indexOf(v[x.id] as never))} pon={(i) => pon({ ...v, [x.id]: l[i] })} /></div>
  })}</div>
}
const resumen = (p: Permisos) => { const e = SECCIONES.filter((x) => p[x.id] === 2).length, ve = SECCIONES.filter((x) => p[x.id] === 1).length; return `Edita ${e} de ${SECCIONES.length} secciones${ve ? `, ve ${ve} más` : ''}` }

export function Cuenta() {
  const { estado: s, nombre, email, registrar, pendientes, aviso: red, admin, permisos } = useDatos()
  const app = useApp()
  const [n, setN] = useState(nombre)
  const [pers, setPers] = useState(s.personas.join(', '))
  const personas = pers.split(',').map((x) => x.trim()).filter(Boolean)
  const [a, setA] = useState(''), [b, setB] = useState('')
  const [mal, setMal] = useState('')
  const clave = async () => {
    setMal('')
    try { await changePassword(app.sesion, a, b); setA(''); setB(''); app.aviso('Contraseña cambiada') } catch (e) { if (e instanceof ApiError && e.expired) app.salir(); else setMal((e as Error).message) }
  }
  return <Paso t="Mi cuenta" sub={email} pie={<Btn c="dos" ir={() => app.confirmar({ q: '¿Salir de la cuenta?', s: pendientes ? `Hay ${pl(pendientes, 'registro', 'registros')} sin enviar. Se guardan en este equipo hasta que vuelvas a entrar.` : 'La información queda guardada.', si: 'Sí, salir', hacer: app.salir })}>Salir de la cuenta</Btn>}>
    <Tar><div className="cabe"><Ini n={nombre} /><span className="t"><b>{nombre}</b><small>{admin ? 'Administra el sistema' : resumen(permisos)}</small></span><Eti c={admin ? 'ye' : ''}>{ROL[admin ? 'admin' : 'empleado']}</Eti></div>
      <Cam t="Mi nombre" v={n} pon={setN} />
      {n.trim() && n.trim() !== nombre && <Minis><Mini c="lleno" ir={() => { registrar('usuario.nombre', { email, nombre: n.trim() }); app.aviso('Nombre guardado') }}>Guardar nombre</Mini></Minis>}</Tar>
    {admin && <Equipo />}
    {!admin && <G t="Tus permisos"><Tar><Tabla cab={['Sección', 'Puedes']} f={SECCIONES.map((x) => [x.t, permisos[x.id] ? NIVELES[permisos[x.id]] === 'Editar' ? 'Ver y editar' : 'Solo ver' : <b className="re">No</b>])} /><p className="nota">Los cambia un administrador.</p></Tar></G>}
    {admin && <G t="Gastos personales de…"><Tar><Cam v={pers} pon={setPers} ph="Nombres separados por coma" />{personas.length > 0 && personas.join() !== s.personas.join() && <Minis><Mini c="lleno" ir={() => { registrar('personas.guardar', { personas }); app.aviso('Guardado') }}>Guardar</Mini></Minis>}</Tar></G>}
    <G t="La app"><Caja>
      <Fila n="wifi" t={red ? 'Sin conexión' : pendientes ? 'Enviando' : 'Todo guardado'} s={pendientes ? `${pl(pendientes, 'registro', 'registros')} por enviar` : 'No hay nada pendiente por enviar'} v={<Eti c={red ? 'al' : 'ok'}>{red ? 'Esperando' : 'Al día'}</Eti>} />
      <FilaInstalar />
      <Fila n="web" t="Ver la página" s="avicolanidus.com" ir={() => window.open(SITE.url, '_blank', 'noopener')} />
      <Fila n="history" t="Historial" s="Quién hizo qué" ir="/historial" />
    </Caja></G>
    <G t="Cambiar mi contraseña"><Tar><Cam t="Contraseña actual" v={a} pon={setA} tipo="password" /><Cam t="Contraseña nueva" v={b} pon={setB} tipo="password" ph="Mínimo 8 caracteres" />{mal && <p className="nota al">{mal}</p>}<Minis><Mini c="lleno" disabled={!a || b.length < 8} ir={clave}>Guardar contraseña</Mini></Minis></Tar></G>
  </Paso>
}

/** Quién puede entrar y con qué permiso. Solo lo ven los administradores. */
function Equipo() {
  const { estado: s, registrar } = useDatos()
  const app = useApp()
  const [l, setL] = useState<User[] | null>(null)
  const [mal, setMal] = useState('')
  const [nuevo, setNuevo] = useState(false)
  const vacio = { nombre: '', email: '', clave: '', rol: 'empleado' as Rol, perms: EMPLEADO }
  const [f, setF] = useState(vacio)
  const [borr, setBorr] = useState<Record<number, Permisos>>({})
  const falla = (e: unknown) => { if (e instanceof ApiError && e.expired) app.salir(); else setMal((e as Error).message) }
  const traer = () => listUsers(app.sesion).then((u) => { setL(u); setMal('') }).catch(falla)
  useEffect(() => void traer(), []) // eslint-disable-line react-hooks/exhaustive-deps
  const hacer = async (f2: () => Promise<unknown>, t: string) => { setMal(''); try { await f2(); app.aviso(t); await traer(); return true } catch (e) { falla(e); return false } }
  const agrega = async () => {
    const email = f.email.trim().toLowerCase()
    if (await hacer(() => addUser(app.sesion, email, f.clave, f.rol, f.rol === 'empleado' ? f.perms : undefined), `${pilaNombre(f.nombre)} ya puede entrar`)) { registrar('usuario.nombre', { email, nombre: f.nombre.trim() }); setF(vacio); setNuevo(false) }
  }
  return <G t="Equipo"><Caja>
    {!l && <Nada>{mal || 'Cargando…'}</Nada>}
    {l?.map((u) => { const nom = nombreDe(s, u.email), rol = u.role ?? 'admin', ult = s.movimientos.find((m) => m.por === u.email); const cab = <><Ini n={nom} /><span className="t"><b>{nom}{u.me ? ' (tú)' : ''}</b><small>{rol === 'empleado' ? resumen(permisosDe(rol, u.perms)) : ult ? `Último registro: ${cuando(diaDe(ult.en)).toLowerCase()}, ${hora(ult.en)}` : u.email}</small></span><span className="v"><Eti c={rol === 'admin' ? 'ye' : ''}>{ROL[rol]}</Eti></span></>
      return u.me ? <div key={u.id} className="fila">{cab}</div> : <Det key={u.id} a={cab}>
        <p className="gris">{u.email}</p>
        <Ops l={[{ id: 'admin', t: 'Admin', s: 'Todo y el equipo' }, { id: 'empleado', t: 'Empleado', s: 'Lo que le permitas' }]} v={rol} pon={(r) => r !== rol && void hacer(() => changeAccess(app.sesion, u.id, r, permisosDe('empleado', u.perms)), `${nom} ahora es ${ROL[r].toLowerCase()}`)} />
        {rol === 'empleado' && (() => { const ya = permisosDe(rol, u.perms), v = borr[u.id] ?? ya, cambio = JSON.stringify(v) !== JSON.stringify(ya); return <>
          <h4 className="perm-t">Qué puede ver y editar</h4>
          <EditorPermisos v={v} pon={(p) => setBorr({ ...borr, [u.id]: p })} />
          {cambio && <Minis><Mini ir={() => { const { [u.id]: _, ...r } = borr; setBorr(r) }}>Deshacer</Mini><Mini c="lleno" ir={() => void hacer(() => changeAccess(app.sesion, u.id, 'empleado', v), `Permisos de ${nom} guardados`).then((ok) => { if (ok) { const { [u.id]: _, ...r } = borr; setBorr(r) } })}>Guardar permisos</Mini></Minis>}
        </> })()}
        <button type="button" className="enl2" onClick={() => app.confirmar({ q: `¿Quitar a ${nom}?`, s: 'Ya no podrá entrar. Lo que registró no se borra.', si: 'Sí, quitar', hacer: () => void hacer(() => removeUser(app.sesion, u.id), `${nom} ya no puede entrar`) })}>Quitar del equipo</button>
      </Det> })}
    {l && !nuevo && <Fila n="plus" t="Agregar a alguien" s="Con su nombre y su clave" ir={() => setNuevo(true)} />}
  </Caja>
    {nuevo && <Tar><Cam t="Nombre" v={f.nombre} pon={(nombre) => setF({ ...f, nombre })} ph="Ej. Laura" /><Cam t="Correo" tipo="email" v={f.email} pon={(email) => setF({ ...f, email })} ph="Con este entra" /><Cam t="Contraseña" v={f.clave} pon={(clave) => setF({ ...f, clave })} ph="Mínimo 8 caracteres" />
      <Ops l={[{ id: 'empleado', t: 'Empleado', s: 'Lo que le permitas' }, { id: 'admin', t: 'Admin', s: 'Todo y el equipo' }]} v={f.rol} pon={(rol) => setF({ ...f, rol })} />
      {f.rol === 'empleado' && <><h4 className="perm-t">Qué puede ver y editar</h4><EditorPermisos v={f.perms} pon={(perms) => setF({ ...f, perms })} /></>}
      <Minis><Mini ir={() => setNuevo(false)}>Cancelar</Mini><Mini c="lleno" disabled={!f.nombre.trim() || !/.+@.+\..+/.test(f.email) || f.clave.length < 8} ir={agrega}>Agregar</Mini></Minis></Tar>}
    {mal && l && <p className="nota al">{mal}</p>}
  </G>
}
