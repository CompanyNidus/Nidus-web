// Mapa 3D de Novaterra y la ruta a pie, parada por parada. Máximo 4 cubetas por viaje.
import { useEffect, useMemo, useRef, useState } from 'react'
import { Placa } from './compartidas'
import { $m, cubPedido, cuando, direccionDe, linkWhatsApp, pilaNombre, pl, textoPedido, totalPedido, useCatalogo } from './cuentas'
import { useDatos } from './datos'
import { cliDe, nomDe, pedidosDel, viajeAbierto } from './Entregas'
import { hoy, type Domicilio, type Estado } from './motor'
import { Btn, Eti, Ic, Mas, Mini, Minis, Subs, Tabs, Tile, useApp } from './piezas'
import { COLC, conjuntoDe, distancia, metros, minutos, planear, type Plan } from './ruta'
import type { mapa3d } from './mapa3d'

/** La ruta queda fija desde que se sale: entregar un pedido no cambia el orden de los demás. */
type Andando = { dia: string; plan: Plan; rv: number; rt: number; rh: number[] }
const GUARDA = 'nidus-ruta'
const leer = (): Andando | null => { try { const r = JSON.parse(localStorage.getItem(GUARDA) ?? 'null') as Andando | null; return r?.dia === hoy() ? r : null } catch { return null } }

/** Los pedidos de la salida que sigue: la que va en la calle, la carga guardada o el próximo día con pedidos. */
function siguiente(s: Estado): { fecha: string; l: Domicilio[] } {
  const H = hoy(), v = viajeAbierto(s)
  const c = (v?.cargaId && s.cargas[v.cargaId]) || Object.values(s.cargas).filter((x) => x.estado === 'guardada' && x.fecha >= H).sort((a, b) => a.fecha.localeCompare(b.fecha))[0]
  if (c) { const l = c.pedidos.map((x) => s.domicilios[x]).filter((d) => d?.zona === 'novaterra' && d.estado === 'pendiente'); if (l.length) return { fecha: c.fecha, l } }
  const f = Object.values(s.domicilios).filter((d) => d.zona === 'novaterra' && d.estado === 'pendiente').map((d) => (d.fecha < H ? H : d.fecha)).sort()[0]
  return { fecha: f ?? H, l: f ? pedidosDel(s, f, 'novaterra') : [] }
}

export default function Mapa() {
  const { estado: s } = useDatos()
  const app = useApp(), cat = useCatalogo()
  const [an, setAn] = useState(leer)
  const [sel, setSel] = useState(0)
  const [plano, setPlano] = useState(false)
  const [m, setM] = useState<ReturnType<typeof mapa3d> | null>(null)
  const caja = useRef<HTMLDivElement>(null)
  const poner = (a: Andando | null) => { setAn(a); try { if (a) localStorage.setItem(GUARDA, JSON.stringify(a)); else localStorage.removeItem(GUARDA) } catch { /* se queda en memoria */ } }

  const { fecha, l } = useMemo(() => siguiente(s), [s])
  const con = l.filter((d) => conjuntoDe(cliDe(s, d))), sin = an ? [] : l.filter((d) => !conjuntoDe(cliDe(s, d)))
  const firma = con.map((d) => `${d.id}:${cubPedido(d)}:${conjuntoDe(cliDe(s, d))}`).join()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const libre = useMemo(() => planear(con.map((d) => ({ id: d.id, con: conjuntoDe(cliDe(s, d))!, n: cubPedido(d) }))), [firma])
  const plan = an?.plan ?? libre, N = plan.v.length, rh = an?.rh ?? [], rv = Math.min(an?.rv ?? sel, Math.max(0, N - 1)), rt = an?.rt ?? -1, v = plan.v[rv]

  useEffect(() => {
    let vivo = true
    const dice = (t: string) => { if (caja.current) caja.current.innerHTML = `<p class="sin3d">${t}</p>` }
    dice('Cargando el mapa…')
    import('./mapa3d').then((x) => { if (vivo && caja.current) { setM(x.mapa3d(caja.current, (k: string) => app.aviso(k === 'Nidus' ? 'Aquí nos ubicamos con el camión' : `${k}: a ${metros(distancia('Nidus', k))}, ${minutos(distancia('Nidus', k))} min a pie`)) ?? null) } }).catch(() => vivo && dice('No se pudo cargar el mapa. La lista de paradas funciona igual.'))
    return () => { vivo = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const listo = N > 0 && rh.length >= N
  useEffect(() => { m?.ruta(listo || !v ? null : v, rt) }, [m, v, rt, listo])

  const salir = () => poner({ dia: hoy(), plan, rv, rt: 0, rh })
  const volvi = () => { const h = [...rh, rv], n = plan.v.findIndex((_, i) => !h.includes(i)); poner({ ...an!, rh: h, rt: -1, rv: n >= 0 ? n : rv }) }
  const via = viajeAbierto(s)
  const panel = () => {
    if (listo) return <><div className="cabe"><Tile n="check" c="os" /><span className="t"><b>Todo entregado</b><small>{pl(N, 'viaje', 'viajes')}, {metros(plan.m)} a pie</small></span></div>{via ? <Btn ir={`/viaje/${via.id}`}>Cerrar el viaje</Btn> : <Btn ir="/domicilios">Volver a la agenda</Btn>}<button type="button" className="enl" onClick={() => { poner(null); setSel(0) }}>Empezar de nuevo</button></>
    if (!v) return <><p className="nota">{sin.length ? `A ${pl(sin.length, 'pedido le', 'pedidos les')} falta el conjunto: anótalo para armar la ruta.` : 'No hay pedidos de Novaterra por entregar.'}</p>{sin.length ? <Btn ir={`/cliente/${sin[0].clienteId}`}>Anotar el de {pilaNombre(nomDe(s, sin[0]))}</Btn> : <Btn ir="/domicilio/nuevo">Agregar un pedido</Btn>}</>
    if (rt < 0) {
      const aho = plan.solo - plan.m, hecho = rh.includes(rv)
      let de = 'Nidus'
      return <>
        <div className="rcab"><span><b>{pl(N, 'viaje', 'viajes')} a pie, {cuando(fecha).toLowerCase()}</b>{metros(plan.m)} y {plan.min} min en total</span>{aho > 50 && <Eti c="bien">Ahorras {metros(aho)}</Eti>}</div>
        {N > 1 && <Tabs l={plan.v.map((_, i) => <>{rh.includes(i) && <Ic n="check" />}Viaje {i + 1}</>)} on={rv} pon={(i) => (an ? poner({ ...an, rv: i }) : setSel(i))} />}
        <ol className="pars">{v.par.map((x, i) => { const z = distancia(de, x.con); de = x.con; return x.ped.map((p, j) => { const d = s.domicilios[p.id], c = d && cliDe(s, d); return <li key={p.id + i}><i style={{ background: COLC[x.con] }}>{i + 1}</i><span><b>{x.con}</b>{d ? nomDe(s, d) : ''}{c?.torre ? `, torre ${c.torre}` : ''}{c?.apto ? `, apto ${c.apto}` : ''}</span><em>{p.n} cub.<small>{j ? 'ahí mismo' : metros(z)}</small></em></li> }) })}</ol>
        {sin.length > 0 && <p className="nota al">Sin conjunto, por fuera de la ruta: {sin.map((d) => nomDe(s, d)).join(', ')}.</p>}
        <Btn disabled={hecho} ir={salir}>{hecho ? 'Ya se hizo este viaje' : `Salir con ${pl(v.n, 'cubeta', 'cubetas')}`}</Btn>
        {an && <button type="button" className="enl" onClick={() => { poner(null); setSel(0) }}>Volver a calcular la ruta</button>}
      </>
    }
    if (rt < v.par.length) {
      const x = v.par[rt], z = distancia(rt ? v.par[rt - 1].con : 'Nidus', x.con)
      // Un pedido de más de 4 cubetas va en varios viajes y se cobra en el último.
      const sigue = (id: string) => plan.v.some((w, i) => i !== rv && !rh.includes(i) && w.par.some((y) => y.ped.some((q) => q.id === id)))
      const porCobrar = x.ped.map((p) => s.domicilios[p.id]).find((d) => d?.estado === 'pendiente' && !sigue(d.id))
      const seguir = () => poner({ ...an!, rt: rt + 1 }), c0 = cliDe(s, s.domicilios[x.ped[0].id] ?? ({} as Domicilio))
      return <>
        <div className="rcab"><span>Viaje {rv + 1}, parada {rt + 1} de {v.par.length}</span><b className="rm">{metros(z)}, {minutos(z)} min</b></div>
        {x.ped.map((p) => { const d = s.domicilios[p.id]; if (!d) return null; const va = cubPedido(d); return <div key={p.id} style={{ display: 'contents' }}><Placa c={cliDe(s, d)} /><p className="rq"><b>{nomDe(s, d)}</b>{p.n < va ? `lleva ${p.n} de ${va}` : textoPedido(d)}<strong>{d.estado === 'entregado' ? 'Pagado' : $m(totalPedido(d, cat, s))}</strong></p></div> })}
        {c0?.tel && <Minis><Mini n="phone" href={`tel:${c0.tel.replace(/\s/g, '')}`}>Llamar</Mini><Mini n="chat" href={linkWhatsApp(c0.tel, `Hola ${pilaNombre(c0.nombre)}, soy de Nidus. Ya voy llegando a ${direccionDe(c0)} con tus huevos.`)}>Ya voy llegando</Mini></Minis>}
        {porCobrar ? <Btn ir={`/entregar/${porCobrar.id}`}>Entregar y cobrar</Btn> : <Btn ir={seguir}>{x.ped.some((p) => sigue(p.id)) ? 'Dejé estas, seguir' : 'Entregado, seguir'}</Btn>}
        {porCobrar && <button type="button" className="enl" onClick={seguir}>No estaba, seguir con la otra</button>}
      </>
    }
    const z = distancia(v.par.at(-1)!.con, 'Nidus')
    return <><div className="cabe"><Tile n="walk" c="os" /><span className="t"><b>De vuelta al punto</b><small>{metros(z)}, {minutos(z)} min. Ya llevaste las {v.n}</small></span></div><Btn ir={volvi}>{rh.length + 1 < N ? 'Ya volví, cargar el siguiente' : 'Ya volví'}</Btn></>
  }
  return <div className="pan mp"><header className="banda"><div className="arr"><h2>Domicilios</h2><Mas /></div><Subs id="mapa" /></header>
    <div className="mapa"><div id="m3" ref={caja} />
      <div className="mbot"><button type="button" aria-label="Acercar" onClick={() => m?.zoom(0.72)}><Ic n="plus" /></button><button type="button" aria-label="Alejar" onClick={() => m?.zoom(1.4)}><Ic n="minus" /></button><button type="button" aria-label="Girar" onClick={() => m?.gira()}><Ic n="giro" /></button><button type="button" aria-label={plano ? 'Ver en 3D' : 'Ver desde arriba'} onClick={() => { m?.arriba(); setPlano(!plano) }}>{plano ? '3D' : '2D'}</button><button type="button" aria-label="Ver todo Novaterra" onClick={() => m?.todo()}><Ic n="mira" /></button></div><span className="osm">© OpenStreetMap</span></div>
    <section className="rpan">{panel()}</section></div>
}
