// Domicilios: la agenda, los días que se va a Novaterra, entregar y cobrar, y pedidos nuevos.
import { useState, type ReactNode } from 'react'
import { DatosCliente, guardarCliente, type Borrador, BORRADOR, borradorDe, zonaDe } from './Clientes'
import { pedirDato, Placa, Tres, useDesdeElPrimero } from './compartidas'
import { $m, cub, cubPedido, cuando, diaC, direccionDe, hora, hora12, idNuevo, linkWhatsApp, may, nc, nDia, pilaNombre, pl, precioDetal, promoDe, suma, textoPedido, totalDetal, totalPedido, useCatalogo } from './cuentas'
import { useDatos } from './datos'
import { CUBETA, destinosDe, diaDe, diaSemana, existencias, hay, hoy, nombreDe, nombreItem, siguienteViaje, stockTotal, sumarDias, vamos, type Banco, type Domicilio, type Estado, type Linea, type Viaje } from './motor'
import { Bancos, Btn, Cabe, Caja, Cam, Contar, Det, Enlace, Eti, Fila, Foto, G, Hub, Ic, Ini, Mini, Minis, Nada, Ops, PAGO, Paso, Pesos, Sw, Tabs, Tar, Tile, Tot, Tri, useApp } from './piezas'

type Zona = 'novaterra' | 'detal'
const DIA3 = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
export const horaDe = (s: Estado, z: Zona) => hora12(destinosDe(s).find((d) => d.zona === z && d.activo)?.hora ?? '10:00')
export const cliDe = (s: Estado, d: Domicilio) => s.clientes[d.clienteId]
export const nomDe = (s: Estado, d: Domicilio) => cliDe(s, d)?.nombre ?? 'Cliente quitado'
/** Los de ese día; en el de hoy salen también los que se quedaron atrasados. */
export const pedidosDel = (s: Estado, f: string, z?: Zona) => Object.values(s.domicilios).filter((d) => d.estado === 'pendiente' && (!z || d.zona === z) && (f === hoy() ? d.fecha <= f : d.fecha === f)).sort((a, b) => a.fecha.localeCompare(b.fecha) || (a.hora ?? '').localeCompare(b.hora ?? ''))
export const viajeAbierto = (s: Estado): Viaje | undefined => Object.values(s.viajes).filter((v) => v.estado !== 'cerrado').sort((a, b) => b.cargadoEn - a.cargadoEn)[0]
const movidos = (s: Estado, z: string, f: string) => Object.values(s.domicilios).filter((d) => d.zona === z && d.movidoDe === f && d.motivo)

// Al volver de otra pantalla la agenda sigue en el mismo día.
let diaVisto = '', diaNova = ''

export function Agenda() {
  const { estado: s } = useDatos()
  const app = useApp(), cat = useCatalogo()
  const H = hoy(), dias = Array.from({ length: 7 }, (_, i) => sumarDias(H, i))
  const [dia, setDia] = useState(dias.includes(diaVisto) ? diaVisto : H)
  const [t, setT] = useState(0)
  const z = ([undefined, 'novaterra', 'detal'] as const)[t]
  const l = pedidosDel(s, dia), v = viajeAbierto(s)
  const nova = l.filter((d) => d.zona === 'novaterra'), detal = l.filter((d) => d.zona !== 'novaterra')
  const esperan = Object.values(s.domicilios).filter((d) => d.estado === 'por_confirmar' && (!z || d.zona === z))
  const hechos = Object.values(s.domicilios).filter((d) => d.estado === 'entregado' && d.entregadoEn && diaDe(d.entregadoEn) === dia && (!z || d.zona === z)).sort((a, b) => b.entregadoEn! - a.entregadoEn!)
  const luego = Object.values(s.domicilios).filter((d) => d.estado === 'pendiente' && d.fecha > dias[6] && (!z || d.zona === z)).sort((a, b) => a.fecha.localeCompare(b.fecha))
  const nT = `${dia === H ? 'hoy' : 'ese día'}`
  const grupo = (zona: Zona, titulo: string, lista: Domicilio[], info: ReactNode) => (!z || z === zona) && (lista.length > 0) && <G t={titulo} d={zona === 'detal' && <Enlace ir={`/noir/detal/${dia}`}>No se puede ir</Enlace>}><Caja><div className="lin">{info}</div>{lista.map((d, i) => <Domi key={d.id} d={d} n={i + 1} abre={i === 0 && lista.length < 3} />)}</Caja></G>
  return <Hub id="domicilios" titulo="Domicilios" esc={<><div className="dias">{dias.map((d, i) => { const n = pedidosDel(s, d).length; return <button key={d} type="button" className="vid" aria-pressed={d === dia} aria-label={`${cuando(d)}, ${pl(n, 'pedido', 'pedidos')}`} onClick={() => { diaVisto = d; setDia(d) }}>{i ? DIA3[diaSemana(d)] : 'Hoy'}<b>{nDia(d)}</b><em>{n || ''}</em></button> })}</div><Tri c="vi" l={[{ n: l.length, t: dia === H ? 'Entregas hoy' : 'Entregas' }, { n: l.reduce((a, d) => a + cubPedido(d), 0), t: 'Cubetas' }, { n: $m(l.reduce((a, d) => a + totalPedido(d, cat, s), 0)), t: 'Por cobrar' }]} /></>}>
    <NovaCard dias={dias} />
    <Tabs l={['Todos', 'Novaterra', 'Al detal']} on={t} pon={setT} />
    {!l.length && <div className="gru ancho"><p className="nota">No hay entregas para {nT}.</p><Btn c="dos" ir="/domicilio/nuevo">Agregar un pedido</Btn></div>}
    {grupo('novaterra', 'Viaje a Novaterra', nova, <><Ic n="clock" />{v && dia === H ? `Salió ${hora(v.cargadoEn)}` : `Sale ${horaDe(s, 'novaterra')}`}, {pl(nova.reduce((a, d) => a + cubPedido(d), 0), 'cubeta', 'cubetas')}<Enlace ir="/mapa">Ver ruta</Enlace></>)}
    {grupo('detal', 'Entregas al detal', detal, <><Ic n="home" />{pl(detal.length, 'entrega', 'entregas')}, {pl(detal.reduce((a, d) => a + cubPedido(d), 0), 'cubeta', 'cubetas')}</>)}
    {esperan.length > 0 && <G t="Esperando respuesta">{esperan.map((d) => <Espera key={d.id} d={d} />)}</G>}
    {hechos.length > 0 && <G t={dia === H ? 'Ya entregados hoy' : 'Ya entregados'}><Caja>{hechos.map((d) => <Fila key={d.id} i={<Ini n={nomDe(s, d)} />} t={nomDe(s, d)} s={`${hora(d.entregadoEn!)}, ${nombreDe(s, d.entregadoPor ?? '')}. ${textoPedido(d)}`} v={<Eti c="ok">Entregado</Eti>} />)}</Caja></G>}
    {luego.length > 0 && <G t="Más adelante"><Caja>{luego.map((d) => <Fila key={d.id} i={<Ini n={nomDe(s, d)} />} t={nomDe(s, d)} s={`${cuando(d.fecha)}. ${textoPedido(d)}`} v={$m(totalPedido(d, cat, s))} ir={`/domicilio/${d.id}`} />)}</Caja></G>}
  </Hub>
}

function Domi({ d, n, abre }: { d: Domicilio; n: number; abre?: boolean }) {
  const { estado: s, registrar } = useDatos()
  const cat = useCatalogo(), app = useApp()
  const c = cliDe(s, d), total = totalPedido(d, cat, s), falta = !c || (c.vivienda === 'casa' ? !c.direccion : !c.conjunto)
  return <Det abre={abre} a={<><i className="nro">{n}</i><span className="t"><b>{nomDe(s, d)}</b><small>{[direccionDe(c), hora12(d.hora).toLowerCase()].filter(Boolean).join(', ')}</small>{d.fecha < hoy() && <Eti c="al">Era para {cuando(d.fecha).toLowerCase()}</Eti>}</span><span className="v">{cubPedido(d)} <small>cub.</small></span></>}>
    <Placa c={c} />
    {(c?.indicaciones || d.nota) && <p className="gris">{[c?.indicaciones, d.nota].filter(Boolean).join('. ')}</p>}
    <div className="its">{d.lineas.map((x) => { const t = totalDetal(x.item, x.cubetas, cat, s); return <span key={x.item}><Foto i={x.item} />{x.cubetas} {nombreItem(x.item)}<b>{t ? $m(t) : 'Sin precio'}</b></span> })}</div>
    <Tres c={c} />
    {falta && c?.tel && <Minis><Mini n="chat" c="lleno" href={linkWhatsApp(c.tel, pedirDato(pilaNombre(c.nombre)))} ir={() => { registrar('cliente.guardar', { id: c.id, pidioDato: true }); app.aviso('Cuando responda, anótalo en su ficha') }}>{c.pidioDato ? 'Pedirle el dato otra vez' : 'Pedirle el dato'}</Mini><Mini ir={`/cliente/${c.id}`}>Anotarlo</Mini></Minis>}
    <Btn ir={`/entregar/${d.id}`}>Entregar y cobrar{total ? ' ' + $m(total) : ''}</Btn>
    {app.deja('/domicilio/' + d.id) && <button type="button" className="enl2" onClick={() => app.ir(`/domicilio/${d.id}`)}>Cambiar el pedido o el día</button>}
  </Det>
}

/** Los días que se va a Novaterra: se toca uno para verlo o cambiarlo. */
function NovaCard({ dias }: { dias: string[] }) {
  const { estado: s, registrar } = useDatos()
  const app = useApp()
  const [f, setF] = useState(dias.includes(diaNova) ? diaNova : dias.find((d) => vamos(s, 'novaterra', d)) ?? dias[0])
  const mot = (d: string) => s.cancelados[`novaterra|${d}`]?.motivo, si = vamos(s, 'novaterra', f), m = mot(f)
  const p = pedidosDel(s, f, 'novaterra'), mv = movidos(s, 'novaterra', f), av = mv.filter((d) => d.avisadoEn).length
  const poner = () => { registrar('dia.poner', { zona: 'novaterra', fecha: f }); app.aviso(`Anotado: vamos el ${diaC(f)}`) }
  return <section className="tar ancho"><Cabe n="truck" t="¿Qué días vamos a Novaterra?" s="Toca un día para verlo o cambiarlo" />
    <div className="nds">{dias.map((d, i) => { const c = mot(d), v = vamos(s, 'novaterra', d); return <button key={d} type="button" className={c ? 'can' : v ? 'va' : ''} aria-pressed={d === f} aria-label={`${diaC(d)}, ${c ? 'cancelado' : v ? 'vamos' : 'no vamos'}`} onClick={() => { diaNova = d; setF(d) }}>{i ? DIA3[diaSemana(d)] : 'Hoy'}<b>{nDia(d)}</b><i>{c ? <Ic n="x" /> : v ? <Ic n="truck" /> : null}</i></button> })}</div>
    <div className={`ndet ${m ? 'can' : si ? 'va' : ''}`}><p><b>{may(diaC(f))}: {m ? 'no se pudo ir' : si ? 'sí vamos' : 'no vamos'}</b><span>{m ? `${may(m)}. ${mv.length ? (av === mv.length ? `Ya se les escribió a ${pl(mv.length, 'persona', 'personas')}` : `Falta escribirle a ${pl(mv.length - av, 'persona', 'personas')}`) : 'Nadie tenía pedido'}` : si ? `Sale ${horaDe(s, 'novaterra')}, ${p.length ? `${pl(p.length, 'pedido', 'pedidos')}, ${pl(p.reduce((a, d) => a + cubPedido(d), 0), 'cubeta', 'cubetas')}` : 'Todavía sin pedidos'}` : p.length ? `Hay ${pl(p.length, 'pedido', 'pedidos')} para este día` : 'No hay viaje este día'}</span></p>
      <Minis>{m ? <>{mv.length > 0 && <Mini n="chat" c="lleno" ir={`/avisos/novaterra/${f}`}>Ver respuestas</Mini>}<Mini n="sync" ir={poner}>Sí pudimos ir</Mini></> : si ? <><Mini n="map" c="lleno" ir="/mapa">Ver ruta</Mini><Mini n="x" ir={`/noir/novaterra/${f}`}>No se puede ir</Mini></> : <Mini n="check" c="lleno" ir={poner}>Sí vamos ese día</Mini>}</Minis></div>
  </section>
}

// ─── Cuando no se puede ir ──────────────────────────────────────────────────

const ZONA = { novaterra: 'a Novaterra', detal: 'a repartir' }
const MOTIVOS = [['truck', 'El carro se dañó', 'el carro se nos dañó'], ['alert', 'Problemas en la vía', 'hay problemas en la vía'], ['user', 'Salud', 'tuvimos un problema de salud'], ['box', 'No hay producto', 'no nos llegó el producto'], ['pencil', 'Otro motivo', '']] as const
const mensaje = (s: Estado, z: Zona, nombre: string, f: string, motivo: string, nueva: string) => `Hola ${nombre}, te escribimos de Nidus. El ${diaC(f)} no podemos ir ${z === 'novaterra' ? 'a Novaterra' : 'a llevarte tu pedido'} porque ${motivo}. El día más cercano es el ${diaC(nueva)}${z === 'novaterra' ? ` a las ${horaDe(s, z)}` : ''}. ¿Te llevamos tu pedido ese día? Responde SÍ, o dinos qué día te queda mejor.`

export function NoSePuede({ zona, fecha = hoy() }: { zona: Zona; fecha?: string }) {
  const { estado: s, registrar } = useDatos()
  const app = useApp()
  const [m, setM] = useState(-1)
  const [txt, setTxt] = useState('')
  const [otro, setOtro] = useState('')
  const p = pedidosDel(s, fecha, zona).filter((d) => d.fecha === fecha), sig = siguienteViaje(s, zona, fecha) ?? sumarDias(fecha, 1), nueva = otro || sig
  const motivo = m < 0 ? '' : MOTIVOS[m][2] || txt.trim()
  const hacer = () => { registrar('viaje.cancelar_dia', { zona, fecha, motivo, nuevaFecha: nueva }); app.aviso(p.length ? 'Quedó anotado. Ahora escríbeles' : 'Quedó anotado que no vamos'); app.ir(p.length ? `/avisos/${zona}/${fecha}` : '/domicilios', true) }
  return <Paso t="No se puede ir" sub={`${zona === 'novaterra' ? 'Novaterra' : 'Entregas al detal'}, ${diaC(fecha)}`} pie={<>{!motivo && <p className="chi">Elige primero el motivo</p>}<Btn disabled={!motivo} ir={hacer}>{p.length ? 'Guardar y escribirles' : 'Marcar que no vamos'}</Btn></>}>
    <G t="¿Por qué no se puede?" c="ancho"><Ops l={MOTIVOS.map((x, i) => ({ id: String(i), t: x[1], i: <Ic n={x[0]} />, todo: i === 4 }))} v={String(m)} pon={(x) => setM(Number(x))} />{m === 4 && <Cam t="Escribe el motivo" v={txt} pon={setTxt} ph="Ej. nos quedamos sin gasolina" />}</G>
    <G t="Día más cercano para llevarlos"><div className="cercano"><Tile n="calendar" c="os" /><span className="t"><b>{may(diaC(nueva))}</b><small>{otro ? 'El día que elegiste' : `${horaDe(s, zona)}, es el siguiente viaje`}</small></span>{!otro && <Eti c="ye">Propuesto</Eti>}</div><label className="cam">Otro día<input type="date" min={sumarDias(fecha, 1)} value={nueva} onChange={(e) => setOtro(e.target.value)} /></label></G>
    <G t={p.length ? `Hay que avisarles a ${pl(p.length, 'persona', 'personas')}` : 'Nadie tiene pedido ese día'}>{p.length ? <Caja>{p.map((d) => <Fila key={d.id} i={<Ini n={nomDe(s, d)} />} t={nomDe(s, d)} s={direccionDe(cliDe(s, d))} v={pl(cubPedido(d), 'cubeta', 'cubetas')} />)}</Caja> : <p className="nota">No hay que avisarle a nadie. El día queda marcado con el motivo.</p>}</G>
    {p.length > 0 && <G t="Este es el mensaje" c="ancho"><p className="nota msj">{mensaje(s, zona, pilaNombre(nomDe(s, p[0])), fecha, motivo || '…', nueva)}</p></G>}
  </Paso>
}

/** Un pedido que espera respuesta, en la agenda. */
function Espera({ d }: { d: Domicilio }) {
  const { estado: s } = useDatos()
  const nueva = s.cancelados[`${d.zona}|${d.movidoDe}`]?.nueva
  return <section className="tar am"><div className="cabe"><Ini n={nomDe(s, d)} /><span className="t"><b>{nomDe(s, d)}</b><small>{nueva ? `Le propusiste pasarlo al ${diaC(nueva)}. ` : ''}Pidió {textoPedido(d)}</small></span></div><Respuesta d={d} /></section>
}
function Respuesta({ d }: { d: Domicilio }) {
  const { estado: s, registrar } = useDatos()
  const app = useApp()
  const [otro, setOtro] = useState(false)
  const [f, setF] = useState('')
  const c = cliDe(s, d), x = s.cancelados[`${d.zona}|${d.movidoDe}`], nueva = x?.nueva ?? siguienteViaje(s, d.zona, hoy()) ?? hoy()
  const si = (dia: string) => { registrar('domicilio.respuesta', { id: d.id, respuesta: 'si', nuevaFecha: dia }); app.aviso(`Quedó para el ${diaC(dia)}`) }
  const wa = linkWhatsApp(c?.tel, mensaje(s, d.zona, pilaNombre(nomDe(s, d)), d.movidoDe ?? d.fecha, d.motivo ?? '', nueva))
  return <>
    <Minis>
      {c?.tel && <Mini n="chat" c={d.avisadoEn ? '' : 'lleno'} href={wa} ir={() => registrar('domicilio.aviso', { id: d.id })}>{d.avisadoEn ? 'Recordarle' : 'Escribirle'}</Mini>}
      <Mini n="check" c={d.avisadoEn || !c?.tel ? 'lleno' : ''} ir={() => si(nueva)}>Dijo que sí</Mini>
      <Mini n="calendar" ir={() => setOtro(!otro)}>Otro día</Mini>
      <Mini n="x" ir={() => app.confirmar({ q: '¿Ya no lo quiere?', s: 'El pedido se cancela y sale de la agenda.', si: 'Sí, cancelar', aviso: 'Pedido cancelado', hacer: () => registrar('domicilio.respuesta', { id: d.id, respuesta: 'no' }) })}>No lo quiere</Mini>
      {c?.tel && <Mini n="phone" href={`tel:${c.tel.replace(/\s/g, '')}`}>Llamar</Mini>}
    </Minis>
    {otro && <><label className="cam">¿Qué día quiere?<input type="date" min={hoy()} value={f} onChange={(e) => setF(e.target.value)} /></label><Minis><Mini c="lleno" disabled={!f} ir={() => si(f)}>Pasarlo a ese día</Mini></Minis></>}
  </>
}

export function Avisos({ zona, fecha = hoy() }: { zona: Zona; fecha?: string }) {
  const { estado: s } = useDatos()
  const l = movidos(s, zona, fecha), x = s.cancelados[`${zona}|${fecha}`], nueva = x?.nueva ?? ''
  const c = { si: l.filter((d) => d.respuesta === 'si').length, no: l.filter((d) => d.estado === 'cancelado').length }
  const faltan = l.filter((d) => d.estado === 'por_confirmar' && !d.avisadoEn).length
  return <Paso t="Cambio de día" sub={nueva ? `Del ${diaC(fecha)} al ${diaC(nueva)}` : diaC(fecha)} pie={<><Btn ir="/domicilios">Listo</Btn><p className="chi">Al anotar un «sí», el pedido cambia de día solo</p></>}>
    <p className={`nota ancho ${faltan ? 'al' : ''}`}>{x ? `${may(x.motivo)}. ` : ''}{faltan ? `Toca «Escribirle»: se abre WhatsApp con el mensaje listo y solo hay que enviarlo. Faltan ${faltan}.` : l.length ? 'Ya se les escribió a todos.' : 'Nadie tenía pedido ese día.'}</p>
    <Tri c="ancho" l={[{ n: c.si, t: 'Dijeron que sí' }, { n: l.length - c.si - c.no, t: 'Sin responder' }, { n: c.no, t: 'Cancelaron' }]} />
    {l.length > 0 && <G t="Qué respondió cada uno" c="ancho"><Caja>{l.map((d) => { const n = nomDe(s, d), e = d.respuesta === 'si' ? [`Dijo que sí, ${diaC(d.fecha)}`, 'ok'] : d.estado === 'cancelado' ? ['Ya no lo quiere', 'al'] : d.avisadoEn ? ['Sin responder', ''] : ['Falta escribirle', 'ye']
      return <Det key={d.id} abre={d.estado === 'por_confirmar'} a={<><Ini n={n} /><span className="t"><b>{n}</b><small>{direccionDe(cliDe(s, d))}</small><Eti c={e[1]}>{e[0]}</Eti></span><span className="v">{cubPedido(d)} <small>cub.</small></span></>}>{d.estado === 'por_confirmar' ? <>{d.avisadoEn && <p className="gris">Le escribieron {diaDe(d.avisadoEn) === hoy() ? `hoy, ${hora(d.avisadoEn)}` : `el ${diaC(diaDe(d.avisadoEn))}`}.</p>}<Respuesta d={d} /></> : <p className="gris">{d.respuesta === 'si' ? `Su domicilio ya pasó al ${diaC(d.fecha)}. No hay que hacer nada.` : 'El pedido quedó cancelado.'}</p>}</Det> })}</Caja></G>}
  </Paso>
}

// ─── Entregar y cobrar ──────────────────────────────────────────────────────

export function Entregar({ id = '' }: { id?: string }) {
  const { estado: s, registrar } = useDatos()
  const app = useApp(), cat = useCatalogo()
  const d = s.domicilios[id], c = d && cliDe(s, d), v = viajeAbierto(s)
  const [pago, setPago] = useState<'efectivo' | 'transferencia'>('transferencia')
  const [banco, setBanco] = useState<Banco>('Nequi')
  const [enCaja, setEnCaja] = useState(true)
  const [otro, setOtro] = useState(0)
  const tiene = (l: 'local' | 'bodega') => !!d?.lineas.every((x) => hay(s, x.item, l) >= x.cubetas * CUBETA)
  const [de, setDe] = useState<'carro' | 'bodega' | 'local'>(() => (v && (d?.zona === 'novaterra' || (v.cargaId && s.cargas[v.cargaId]?.pedidos.includes(id))) ? 'carro' : tiene('local') || !tiene('bodega') ? 'local' : 'bodega'))
  if (!d || d.estado !== 'pendiente') return <Paso t={d ? nomDe(s, d) : 'Domicilio'} pie={<Btn ir={app.atras}>Volver</Btn>}><p className="nota ancho">{d?.estado === 'entregado' ? 'Este domicilio ya se entregó.' : 'Este domicilio ya no está en la agenda.'}</p></Paso>
  const l = totalPedido(d, cat, s), total = otro || l, sin = d.lineas.find((x) => !precioDetal(x.item, cat, s))
  const del = pedidosDel(s, hoy(), d.zona), k = del.findIndex((x) => x.id === id)
  const faltaEn = de === 'carro' ? undefined : d.lineas.find((x) => hay(s, x.item, de) < x.cubetas * CUBETA), faltaCarro = de === 'carro' && d.lineas.some((x) => stockTotal(s, { item: x.item, lugar: 'carro' }) < x.cubetas * CUBETA)
  const hacer = () => {
    if (de === 'carro' && v) registrar('viaje.cobro', { viajeId: v.id, domicilioId: id, nombre: nomDe(s, d), pago, ...(pago === 'transferencia' ? { banco } : {}), valor: total })
    else {
      let q = total
      const bruto = d.lineas.map((x) => totalDetal(x.item, x.cubetas, cat, s)), n = cubPedido(d)
      const lineas: Linea[] = d.lineas.map((x, i) => { const t = i === d.lineas.length - 1 ? q : Math.round(l ? (total * bruto[i]) / l : (total * x.cubetas) / n); q -= t; return { item: x.item, huevos: x.cubetas * CUBETA, unit: Math.round(t / x.cubetas), total: t } })
      registrar('venta.registrar', { tipo: 'domicilio', clienteId: d.clienteId, lugar: de === 'carro' ? 'bodega' : de, lineas, total, pago, ...(pago === 'transferencia' ? { banco } : {}), enCaja: pago === 'efectivo' && enCaja })
    }
    registrar('domicilio.estado', { id, estado: 'entregado' })
    app.aviso('Entregado y cobrado'); app.atras()
  }
  return <Paso t={nomDe(s, d)} sub={k >= 0 ? `Entrega ${k + 1} de ${del.length}${d.zona === 'novaterra' ? ', Novaterra' : ', al detal'}` : cuando(d.fecha)} pie={<>{faltaEn && <p className="nota al">No alcanza {nombreItem(faltaEn.item)} en {de === 'local' ? 'el local' : 'la bodega'}.</p>}<Tot a="Cobrar" b={$m(total)} /><Btn disabled={!total || (!!sin && !otro) || !!faltaEn} ir={hacer}>{sin && !otro ? 'Escribe cuánto cobras' : 'Entregado y pagado'}</Btn></>}>
    <div className="puerta">{c?.vivienda === 'casa' || !c?.conjunto ? <div className="d"><small>{c?.vivienda === 'casa' ? 'Dirección' : 'Falta el conjunto'}</small><b>{direccionDe(c)}</b></div> : <><div className="d"><small>Conjunto</small><b>{c.conjunto}</b></div>{c.torre && <div><small>Torre</small><p className="cif">{c.torre}</p></div>}<div><small>{c.torre ? 'Apartamento' : 'Casa o apto'}</small><p className="cif">{(c.apto || '–').replace(/^casa /i, '')}</p></div></>}{(c?.indicaciones || d.nota) && <p className="d gri">{[c?.indicaciones, d.nota].filter(Boolean).join('. ')}</p>}</div>
    <div className="ancho"><Tres c={c} /></div>
    <G t="Lleva"><Caja>{d.lineas.map((x) => { const pr = promoDe(x.item, cat, s), t = totalDetal(x.item, x.cubetas, cat, s); return <Fila key={x.item} item={x.item} t={`${x.cubetas} ${nombreItem(x.item)}`} s={pr && x.cubetas >= pr.qty ? `Promoción, ${pr.qty} por ${$m(pr.total)}` : undefined} v={t ? $m(t) : 'Sin precio'} /> })}</Caja></G>
    <G t="¿Cómo paga?"><Ops l={PAGO} v={pago} pon={setPago} />{pago === 'transferencia' ? <Bancos v={banco} pon={setBanco} /> : de !== 'carro' ? <Caja><Sw t="Entró a la caja del local" s="Suma en lo que debe haber hoy" v={enCaja} pon={setEnCaja} /></Caja> : <p className="nota">Queda en el dinero del viaje y se suma al cerrarlo.</p>}</G>
    <G t="¿De dónde salieron?"><Ops n={v ? 3 : 2} l={[...(v ? [{ id: 'carro' as const, t: 'Carro', i: <Ic n="truck" /> }] : []), { id: 'bodega' as const, t: 'Bodega', i: <Ic n="store" /> }, { id: 'local' as const, t: 'Local', i: <Ic n="shop" /> }]} v={de} pon={setDe} />{faltaCarro && <p className="nota al">Según la app, en el carro no va todo este pedido.</p>}</G>
    <label className="cam">Cobrar otro valor{sin ? '' : ' (opcional)'}<Pesos c="" v={otro} pon={setOtro} que="Cobrar otro valor" ph={$m(l)} /></label>
    <div className="gru cen"><button type="button" className="enl" onClick={() => app.confirmar({ q: `¿Cancelar el domicilio de ${nomDe(s, d)}?`, s: 'Sale de la agenda y las cubetas siguen en el inventario.', si: 'Sí, cancelar', aviso: 'Domicilio cancelado', hacer: () => { registrar('domicilio.estado', { id, estado: 'cancelado' }); app.atras() } })}>Cancelar este domicilio</button></div>
  </Paso>
}

// ─── Pedido nuevo o cambiar uno ─────────────────────────────────────────────

export function DomicilioNuevo({ id, p }: { id?: string; p?: string }) {
  const { estado: s, registrar } = useDatos()
  const app = useApp(), cat = useCatalogo()
  const a = id ? s.domicilios[id] : undefined, base = `/domicilio/${id ?? 'nuevo'}`
  const [cli, setCli] = useState(a?.clienteId ?? '')
  const [b, setB] = useState('')
  const [nv, setNv] = useState<Borrador>(BORRADOR)
  const [v, setV] = useState<Record<string, number>>(() => Object.fromEntries((a?.lineas ?? []).map((l) => [l.item, l.cubetas * CUBETA])))
  const [f, setF] = useState({ fecha: a?.fecha ?? '', hora: a?.hora ?? '', nota: a?.nota ?? '', libre: false })
  const paso = p ?? (id ? '3' : '1'), c = s.clientes[cli], n = suma(v), zona: Zona = a && a.clienteId === cli ? a.zona : zonaDe(c)
  useDesdeElPrimero((+paso >= 3 && !c && !id) || (paso === '4' && !n), base)
  if (id && !a) return <Paso t="Domicilio"><p className="nota ancho">Este pedido ya no existe.</p></Paso>
  const total = Object.entries(v).reduce((t, [i, h]) => t + totalDetal(i, h / CUBETA, cat, s), 0), de = id ? 2 : 4, nom = c?.nombre ?? ''

  if (paso === '2') {
    const rep = nv.tel.replace(/\D/g, '').length >= 7 ? Object.values(s.clientes).find((x) => x.tel && x.tel.replace(/\D/g, '').slice(-10) === nv.tel.replace(/\D/g, '').slice(-10)) : undefined
    const ok = nv.nombre.trim() && (nv.vivienda === 'casa' ? nv.direccion.trim() : nv.conjunto.trim())
    const seguir = (pidio?: boolean) => { const x = guardarCliente(registrar, { ...nv, tipo: nv.vivienda === 'conjunto' && /^novaterra/i.test(nv.conjunto) ? 'novaterra' : 'detal' }, undefined, { pidioDato: pidio || undefined }); setCli(x); app.ir(base + '/3') }
    return <Paso t="¿Dónde vive?" sub="Solo se pregunta una vez" n={2} de={4} pie={<div className="par uv"><button type="button" className="btn dos" disabled={!nv.nombre.trim() || !nv.tel.trim()} onClick={() => { window.open(linkWhatsApp(nv.tel, pedirDato(pilaNombre(nv.nombre))), '_blank', 'noopener'); seguir(true) }}>Pedírselo</button><Btn disabled={!ok} ir={() => seguir()}>Seguir</Btn></div>}>
      <DatosCliente v={nv} pon={setNv} />
      {rep && <p className="nota al ancho">Ese celular ya es de {rep.nombre}, {direccionDe(rep)}. <button type="button" className="enl2" onClick={() => { setCli(rep.id); app.ir(base + '/3') }}>Usar ese cliente</button></p>}
    </Paso>
  }
  if (paso === '3' && c) {
    const ex = (i: string) => existencias(s, 'bodega')[i] ?? 0, ve = (i: string) => ex(i) + hay(s, i, 'local')
    return <Paso t="¿Qué pidió?" sub={nom} n={id ? 1 : 3} de={de} uno pie={<><Tot a={cub(n)} b={$m(total)} /><Btn disabled={!n} ir={() => { if (!f.fecha) setF({ ...f, fecha: vamos(s, zona, hoy()) ? hoy() : siguienteViaje(s, zona, hoy()) ?? hoy() }); app.ir(base + '/4') }}>Seguir</Btn></>}>
      <Contar v={v} pon={setV} grupos={[0, 1, 2]} sinXJ={!c.extraJumbo} sub={(i) => { const pr = precioDetal(i, cat, s), h = ve(i); return `${pr ? $m(pr) : 'Falta el precio'}, ${h > 0 ? `hay ${nc(h)}` : 'no hay'}` }} />
    </Paso>
  }
  if (paso === '4' && c) {
    const H = hoy(), viajes: string[] = []
    for (let x: string | null = sumarDias(H, 1); x && viajes.length < 3; ) { x = siguienteViaje(s, zona, x); if (x) viajes.push(x) }
    const op = [H, sumarDias(H, 1), ...viajes], libre = f.libre || !op.includes(f.fecha)
    const hayV = (d: string) => (vamos(s, zona, d) ? 'hay viaje' : diaC(d))
    const guardar = () => {
      registrar('domicilio.guardar', { id: id ?? idNuevo('d'), clienteId: cli, zona, fecha: f.fecha, hora: f.hora || undefined, lineas: Object.entries(v).map(([item, h]) => ({ item, cubetas: h / CUBETA })), nota: f.nota.trim() || undefined, estado: 'pendiente' })
      app.aviso(id ? 'Pedido guardado' : 'Domicilio agendado'); diaVisto = f.fecha; app.ir('/domicilios')
    }
    return <Paso t="¿Para cuándo?" sub={`${nom}, ${cub(n)}`} n={id ? 2 : 4} de={de} pie={<>{f.fecha && !vamos(s, zona, f.fecha) && <p className="nota al">{may(diaC(f.fecha))} no hay viaje {ZONA[zona]}. Puedes agendarlo igual.</p>}<Tot a="Se cobra al entregar" b={total ? $m(total) : 'Sin precio'} /><Btn disabled={!f.fecha} ir={guardar}>{id ? 'Guardar el pedido' : 'Agendar'}</Btn></>}>
      <G t="Día" c="ancho"><Ops n={3} l={[{ id: H, t: 'Hoy', s: hayV(H) }, { id: op[1], t: 'Mañana', s: hayV(op[1]) }, ...viajes.map((d) => ({ id: d, t: may(diaC(d)), s: 'hay viaje' })), { id: 'otro', t: 'Otro día', s: libre && f.fecha ? diaC(f.fecha) : 'elegir' }]} v={libre ? 'otro' : f.fecha} pon={(d) => setF({ ...f, ...(d === 'otro' ? { libre: true } : { fecha: d, libre: false }) })} />{libre && <label className="cam">¿Cuál día?<input type="date" min={H} value={f.fecha} onChange={(e) => setF({ ...f, fecha: e.target.value, libre: true })} /></label>}</G>
      <Cam t="Hora (opcional)" tipo="time" v={f.hora} pon={(hora) => setF({ ...f, hora })} />
      <Cam t="Nota (opcional)" v={f.nota} pon={(nota) => setF({ ...f, nota })} ph="Ej. paga con Nequi" />
      {id && <div className="gru cen ancho"><button type="button" className="enl" onClick={() => app.confirmar({ q: `¿Cancelar el domicilio de ${nom}?`, s: 'Sale de la agenda.', si: 'Sí, cancelar', aviso: 'Domicilio cancelado', hacer: () => { registrar('domicilio.estado', { id, estado: 'cancelado' }); app.ir('/domicilios') } })}>Cancelar este domicilio</button></div>}
    </Paso>
  }
  const l = Object.values(s.clientes).filter((x) => x.tipo !== 'mayor').sort((x, y) => x.nombre.localeCompare(y.nombre)), q = b.toLowerCase(), m = l.filter((x) => [x.nombre, x.tel, direccionDe(x)].join(' ').toLowerCase().includes(q))
  return <Paso t="¿Para quién?" sub="Domicilio nuevo" n={1} de={4} pie={<Btn c="dos" ir={() => { setNv({ ...borradorDe(undefined), ...(/^[\d\s+]+$/.test(b) ? { tel: b.trim() } : { nombre: b.trim() }) }); app.ir(base + '/2') }}>Es cliente nuevo</Btn>}>
    <Cam c="ancho" t="Buscar" v={b} pon={setB} ph="Nombre, celular o conjunto" />
    <G t="Clientes" c="ancho"><Caja>{m.slice(0, 60).map((x) => <Fila key={x.id} i={<Ini n={x.nombre} />} t={x.nombre} s={<>{direccionDe(x)}{(x.vivienda === 'casa' ? !x.direccion : !x.conjunto) && <><br /><Eti c="al">{x.vivienda === 'casa' ? 'Falta la dirección' : 'Falta el conjunto'}</Eti></>}</>} ir={() => { setCli(x.id); app.ir(base + '/3') }} />)}{!m.length && <Nada>{l.length ? 'Nadie con ese dato. Toca «Es cliente nuevo».' : 'Todavía no hay clientes. Toca «Es cliente nuevo».'}</Nada>}</Caja></G>
  </Paso>
}
