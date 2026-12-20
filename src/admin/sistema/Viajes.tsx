// Viajes: preparar la carga, alistarla, salir, y cerrar el viaje en dos pasos (lo que volvió y el dinero).
import { useState } from 'react'
import { useDesdeElPrimero } from './compartidas'
import { $m, cub, cubPedido, cuando, diaC, direccionDe, hora, hora12, idNuevo, may, nc, pl, suma, textoPedido, totalDetal, totalPedido, useCatalogo } from './cuentas'
import { useDatos } from './datos'
import { horaDe, nomDe, cliDe, pedidosDel, viajeAbierto } from './Entregas'
import { FilaCuenta } from './Huevos'
import { CUBETA, contenidoCarga, cubetasTexto, destinosDe, diaDe, existencias, hoy, nombreDe, nombreItem, siguienteViaje, sumarDias, vamos, vendidoViaje, type Banco, type Carga, type Destino, type Domicilio, type Estado, type Viaje } from './motor'
import { Bancos, Barra, Btn, Cabe, Caja, Cam, Contar, Det, Enlace, Eti, Fila, Foto, G, Hub, Ic, Ini, Leyenda, Linea, Listo, LUGARES, Mini, Minis, Num, Ops, Paso, Pesos, Suma, Sw, Tabla, Tabs, Tar, Tile, Tot, Tri, useApp } from './piezas'

const sale = (v: Viaje) => { const r: Record<string, number> = {}; for (const c of v.cargado) r[c.item] = (r[c.item] ?? 0) + c.huevos; return r }
const valorDe = (o: Record<string, number>, cat: Parameters<typeof totalDetal>[2], s: Estado) => Object.entries(o).reduce((a, [i, h]) => a + totalDetal(i, h / CUBETA, cat, s), 0)

export function Viajes() {
  const { estado: s } = useDatos()
  const app = useApp(), cat = useCatalogo()
  const H = hoy(), ab = Object.values(s.viajes).filter((v) => v.estado !== 'cerrado').sort((a, b) => b.cargadoEn - a.cargadoEn), v = ab[0]
  const cargas = Object.values(s.cargas).filter((c) => c.estado === 'guardada').sort((a, b) => a.fecha.localeCompare(b.fecha))
  const prox: string[] = []
  for (let f: string | null = sumarDias(H, -1); f && prox.length < 3; ) { f = siguienteViaje(s, 'novaterra', f); if (f) prox.push(f) }
  const ant = Object.values(s.viajes).filter((x) => x.estado === 'cerrado').sort((a, b) => b.cargadoEn - a.cargadoEn).slice(0, 12)
  const det = destinosDe(s).filter((d) => d.zona === 'detal' && d.activo)
  const o = v && sale(v)
  return <Hub id="viajes" titulo="Domicilios" esc={v && o ? <><div className="via-l cla"><span><b>Bodega</b>{diaDe(v.cargadoEn) === H ? hora(v.cargadoEn) : cuando(v.fecha)}</span><span className="cam-i"><Ic n="truck" /></span><span><b>{v.destino}</b>{nombreDe(s, v.por)}</span></div><Num v={suma(o)} /><p className="rot">cubetas en la calle<br /><small>{Object.entries(o).map(([i, h]) => `${nc(h)} ${nombreItem(i)}`).join(', ')}. Valen {$m(valorDe(o, cat, s))}</small></p><Btn c="ama" ir={`/viaje/${v.id}`}>{v.estado === 'contado' ? 'Seguir con el dinero' : 'Cerrar el viaje'}</Btn></>
    : <><p className="rot">No hay viajes en la calle</p><p className="num pl">{prox[0] ? may(diaC(prox[0])) : 'Sin fecha'}</p><p className="rot"><small>{prox[0] ? `El próximo a Novaterra, ${horaDe(s, 'novaterra')}` : 'Elige los días fijos de viaje'}</small></p><Btn c="ama" ir="/carga/nueva">Preparar la carga</Btn></>}>
    {ab.slice(1).map((x) => <Tar key={x.id}><Cabe n="truck" t={`Viaje a ${x.destino}`} s={`${cuando(x.fecha)}. Salieron ${cub(suma(sale(x)))}`} /><Minis><Mini c="lleno" ir={`/viaje/${x.id}`}>Cerrar este viaje</Mini></Minis></Tar>)}
    {cargas.map((c) => <CargaCard key={c.id} c={c} />)}
    {!cargas.length && v && <Tar><Cabe n="paq" t="Prepara la próxima carga" s="Se guarda y se alista después" /><Minis><Mini c="lleno" ir="/carga/nueva">Preparar</Mini></Minis></Tar>}
    <G t="Próximos viajes" d={<Enlace ir="/dias">Cambiar días</Enlace>}><Caja>{prox.map((f) => { const p = pedidosDel(s, f, 'novaterra'); return <Fila key={f} n="calendar" t={cuando(f)} s={`${horaDe(s, 'novaterra')}, ${p.length ? `${pl(p.length, 'pedido', 'pedidos')}, ${pl(p.reduce((a, d) => a + cubPedido(d), 0), 'cubeta', 'cubetas')}` : 'sin pedidos'}`} v={<Eti>Novaterra</Eti>} /> })}{det.map((d) => <Fila key={d.id} n="home" t={DIAS7.filter((x) => d.dias.includes(x[0])).map((x) => x[2]).join(', ') || 'Sin días'} s={hora12(d.hora)} v={<Eti>Al detal</Eti>} />)}</Caja></G>
    {ant.length > 0 && <G c="ancho" t="Viajes anteriores"><Caja>{ant.map((x) => { const a = suma(sale(x)), vend = suma(vendidoViaje(x)), tr = (x.dinero?.transferencias ?? []).reduce((y, z) => y + z.valor, 0); return <Det key={x.id} a={<><Tile n="truck" /><span className="t"><b>{cuando(x.fecha)}</b><small>Vendidas {nc(vend)} de {nc(a)}</small></span><span className="v">{$m(x.total ?? 0)}</span></>}><Tabla c="cen" cab={['Salieron', 'Vendidas', 'Volvieron']} f={[[nc(a), nc(vend), nc(a - vend)]]} /><Leyenda l={[['Efectivo', $m(x.dinero?.efectivo ?? 0)], ['Transferencias', $m(tr), 'y']]} /><p className="gris">{x.destino}, {nombreDe(s, x.por)}</p></Det> })}</Caja></G>}
  </Hub>
}
const cargaTri = (s: Estado, c: Pick<Carga, 'pedidos' | 'extras'>) => { const { pedido, total } = contenidoCarga(s, c.pedidos, c.extras), t = suma(total), p = suma(pedido); return [{ n: nc(t), t: 'Cubetas' }, { n: nc(p), t: 'De pedidos' }, { n: nc(t - p), t: 'Para vender' }] }
const CargaCard = ({ c }: { c: Carga }) => { const { estado: s } = useDatos(); return <Tar><Cabe n="paq" t="Carga guardada" s={`${cuando(c.fecha)}, ${horaDe(s, 'novaterra')}`} v={<Eti c="ye">Sin cargar</Eti>} /><Tri l={cargaTri(s, c)} /><Minis><Mini n="eye" c="lleno" ir={`/carga/${c.id}`}>Ver y alistar</Mini><Mini n="pencil" ir={`/carga/${c.id}/editar`}>Editar</Mini></Minis></Tar> }

// ─── Preparar la carga ──────────────────────────────────────────────────────

export function CargaEditar({ id }: { id?: string }) {
  const { estado: s, registrar } = useDatos()
  const app = useApp()
  const H = hoy(), f1 = vamos(s, 'novaterra', H) && !viajeAbierto(s) ? H : siguienteViaje(s, 'novaterra', H) ?? sumarDias(H, 1), f2 = siguienteViaje(s, 'novaterra', f1) ?? sumarDias(f1, 1)
  const de = (c: Carga | undefined, fecha: string) => ({ id: c?.id, fecha, pedidos: c?.pedidos ?? pedidosDel(s, fecha).map((d) => d.id), extras: c?.extras ?? ({} as Record<string, number>) })
  const guardada = (fecha: string) => Object.values(s.cargas).find((c) => c.estado === 'guardada' && c.fecha === fecha)
  const [f, setF] = useState(() => { const c = id ? s.cargas[id] : guardada(f1); return de(c, c?.fecha ?? f1) })
  const [libre, setLibre] = useState(() => f.fecha !== f1 && f.fecha !== f2)
  const alDia = (fecha: string) => { if (!fecha) return; if (id) setF({ ...f, fecha, pedidos: pedidosDel(s, fecha).map((d) => d.id) }); else setF(de(guardada(fecha), fecha)) }
  // Los que esperan respuesta para este día salen sin marcar.
  const duda = Object.values(s.domicilios).filter((d) => d.estado === 'por_confirmar' && s.cancelados[`${d.zona}|${d.movidoDe}`]?.nueva === f.fecha)
  const l = [...pedidosDel(s, f.fecha), ...duda, ...f.pedidos.map((x) => s.domicilios[x]).filter((d): d is Domicilio => !!d && d.estado === 'pendiente')].filter((d, i, a) => a.findIndex((x) => x.id === d.id) === i)
  const pedidos = f.pedidos.filter((x) => l.some((d) => d.id === x))
  const { pedido, total } = contenidoCarga(s, pedidos, f.extras), np = suma(pedido), n = suma(total), bod = existencias(s, 'bodega'), falta = Object.keys(total).find((i) => total[i] > (bod[i] ?? 0))
  const toca = (x: string) => setF({ ...f, pedidos: pedidos.includes(x) ? pedidos.filter((y) => y !== x) : [...pedidos, x] })
  const nova = l.filter((d) => d.zona === 'novaterra'), detal = l.filter((d) => d.zona !== 'novaterra'), hayN = nova.some((d) => pedidos.includes(d.id))
  const fila = (d: Domicilio) => <button key={d.id} type="button" className="fila eli chk" aria-pressed={pedidos.includes(d.id)} onClick={() => toca(d.id)}><Ini n={nomDe(s, d)} /><span className="t"><b>{nomDe(s, d)}</b><small>{direccionDe(cliDe(s, d))}<br />{textoPedido(d)}</small>{d.estado === 'por_confirmar' && <Eti c="al">No ha confirmado</Eti>}</span><span className="v">{cubPedido(d)}</span></button>
  const guardar = () => { const x = f.id ?? idNuevo('g'); registrar('carga.guardar', { id: x, fecha: f.fecha, pedidos, extras: f.extras }); app.aviso(`Carga guardada para ${['Hoy', 'Mañana'].includes(cuando(f.fecha)) ? cuando(f.fecha).toLowerCase() : 'el ' + diaC(f.fecha)}`); app.ir(`/carga/${x}`, true) }
  if (id && s.cargas[id]?.estado !== 'guardada') return <Paso t="Carga" pie={<Btn ir="/viajes">Volver</Btn>}><p className="nota ancho">Esta carga ya salió o se borró.</p></Paso>
  return <Paso t="¿Qué va en el carro?" sub="Se guarda y se carga después" uno pie={<>{falta && <p className="nota al">No alcanza {nombreItem(falta)}: son {nc(total[falta])} y en la bodega hay {nc(bod[falta] ?? 0)}.</p>}<div className="tot cg"><span>{nc(np)} de pedidos + {nc(n - np)} para vender</span><b>{cub(n)}</b></div><Btn disabled={!n} ir={guardar}>Guardar la carga</Btn><p className="chi">Todavía no sale. La puedes cambiar cuando quieras</p></>}>
    <div className="ancho"><Tabs l={[cuando(f1), cuando(f2), 'Otro día']} on={libre ? 2 : f.fecha === f2 ? 1 : 0} pon={(i) => { setLibre(i === 2); if (i < 2) alDia(i ? f2 : f1) }} />{libre && <label className="cam">¿Qué día?<input type="date" min={H} value={f.fecha} onChange={(e) => alDia(e.target.value)} /></label>}</div>
    <G c="ancho" t="Pedidos de Novaterra" d={nova.length > 0 && <button type="button" onClick={() => setF({ ...f, pedidos: hayN ? pedidos.filter((x) => !nova.some((d) => d.id === x)) : [...pedidos, ...nova.map((d) => d.id)] })}>{hayN ? 'Quitar todos' : 'Poner todos'}</button>}>{nova.length ? <Caja>{nova.map(fila)}</Caja> : <p className="nota">No hay pedidos de Novaterra para ese día.</p>}</G>
    {detal.length > 0 && <G c="ancho" t="Pedidos al detal"><Caja>{detal.map(fila)}</Caja></G>}
    <G c="ancho" t="Cubetas de más, para vender allá"><Contar v={f.extras} pon={(extras) => setF({ ...f, extras })} hay={bod} grupos={[0, 1, 2]} sub={(i) => (bod[i] ? `hay ${nc(bod[i])}` : 'no hay')} /></G>
  </Paso>
}

export function CargaVer({ id }: { id: string }) {
  const { estado: s, registrar } = useDatos()
  const app = useApp(), cat = useCatalogo()
  const c = s.cargas[id]
  if (!c) return <Paso t="Carga" pie={<Btn ir="/carga/nueva">Preparar otra</Btn>}><p className="nota ancho">Esta carga ya no existe.</p></Paso>
  const salio = c.estado === 'salio', v = c.viajeId ? s.viajes[c.viajeId] : undefined, { pedido, total } = contenidoCarga(s, c.pedidos, c.extras), it = Object.keys(total)
  const listos = it.filter((i) => c.listos[i] || salio).length, bod = existencias(s, 'bodega'), falta = it.filter((i) => total[i] > (bod[i] ?? 0))
  const quien = c.pedidos.map((x) => s.domicilios[x]).filter(Boolean)
  const salir = () => { registrar('carro.cargar', { viajeId: idNuevo('v'), destino: quien.length && quien.every((d) => d.zona === 'detal') ? 'Domicilios al detal' : 'Novaterra', fecha: hoy(), items: total, cargaId: id }); app.aviso('Buen viaje'); app.ir('/viajes') }
  return <Paso t={`Carga del ${diaC(c.fecha)}`} sub={salio ? (v ? `Va en el carro desde las ${hora(v.cargadoEn)}` : 'Ya salió') : 'Guardada. Falta alistarla'} pie={salio ? v && v.estado !== 'cerrado' ? <Btn ir={`/viaje/${v.id}`}>Cerrar el viaje</Btn> : <Btn c="dos" ir="/viajes">Volver a los viajes</Btn> : <>{falta.length > 0 && <p className="nota al">En la bodega no alcanza {falta.map(nombreItem).join(', ')}. Edita la carga o anota lo que llegó.</p>}<Btn disabled={!it.length || falta.length > 0} ir={() => (listos < it.length ? app.confirmar({ q: '¿Ya está todo en el carro?', s: `Marcaste ${listos} de ${it.length} como alistadas.`, si: 'Sí, salir', hacer: salir }) : salir())}>Ya está cargado, salir</Btn><Btn c="dos" ir={`/carga/${id}/editar`}>Editar la carga</Btn></>}>
    <Tar c="ancho"><Tri l={cargaTri(s, c)} /><Linea t="Alistadas" v={`${listos} de ${it.length}`} n={listos} max={it.length || 1} /></Tar>
    <G t="Para alistar en la bodega"><Caja>{it.map((i) => <button key={i} type="button" className="fila eli chk" disabled={salio} aria-pressed={!!c.listos[i] || salio} onClick={() => registrar('carga.alistar', { id, listos: { ...c.listos, [i]: !c.listos[i] } })}><Foto i={i} /><span className="t"><b>{nombreItem(i)}</b><small>{nc(pedido[i] ?? 0)} de pedidos, {nc(c.extras[i] ?? 0)} para vender</small></span><span className="v">{nc(total[i])}</span></button>)}</Caja></G>
    {quien.length > 0 && <G t="Quién recibe" d={<Enlace ir="/mapa">Ver ruta</Enlace>}><Caja>{quien.map((d) => <Fila key={d.id} i={<Ini n={nomDe(s, d)} />} t={nomDe(s, d)} s={<>{direccionDe(cliDe(s, d))}<br />{textoPedido(d)}</>} v={d.estado === 'entregado' ? <Eti c="ok">Entregado</Eti> : $m(totalPedido(d, cat, s))} />)}</Caja></G>}
    {!salio && <div className="gru cen ancho"><button type="button" className="enl" onClick={() => app.confirmar({ q: '¿Borrar esta carga?', s: 'Los pedidos siguen en la agenda.', si: 'Sí, borrar', aviso: 'Carga borrada', hacer: () => { registrar('carga.borrar', { id }); app.ir('/viajes') } })}>Borrar esta carga</button></div>}
  </Paso>
}

// ─── Cerrar el viaje ────────────────────────────────────────────────────────

type Vuelve = Record<string, { huevos: number; lugar: 'bodega' | 'local' }>
type Transf = { banco: Banco; valor: number; nota?: string }
export function CerrarViaje({ id, p }: { id: string; p?: string }) {
  const { estado: s, registrar, deshacer } = useDatos()
  const app = useApp()
  const v = s.viajes[id], base = `/viaje/${id}`
  const [vu, setVu] = useState<Vuelve>(() => (v?.volvio ? { ...v.volvio } : {}))
  const [cid, setCid] = useState('')
  useDesdeElPrimero(!!v && ((p === '2' && v.estado === 'abierto') || (p === 'ok' && v.estado !== 'cerrado')), base)
  if (!v) return <Paso t="Viaje" pie={<Btn ir="/viajes">Volver</Btn>}><p className="nota ancho">Este viaje ya no existe.</p></Paso>
  if (v.estado === 'cerrado') {
    const tr = (v.dinero?.transferencias ?? []).reduce((a, t) => a + t.valor, 0), quedan = v.cargaId ? (s.cargas[v.cargaId]?.pedidos ?? []).filter((x) => s.domicilios[x]?.estado === 'pendiente').length : 0
    return <Listo t="Viaje cerrado" s={`${v.destino}, ${diaC(v.fecha)}`} pie={<Btn ir="/viajes">Listo</Btn>} deshacer={cid ? () => { deshacer(cid); app.ir(base + '/2', true); app.aviso('Listo, sigue abierto') } : undefined}><Suma l={[['Se vendieron', cubetasTexto(suma(vendidoViaje(v)))], ['Efectivo', $m(v.dinero?.efectivo ?? 0)], ['Transferencias', $m(tr)]]} r={['Entraron', $m(v.total ?? 0)]} />{quedan > 0 && <p className="nota al">{pl(quedan, 'pedido quedó', 'pedidos quedaron')} sin entregar. Cámbiales el día en la agenda.</p>}</Listo>
  }
  if (p === '2' || (!p && v.estado === 'contado')) return v.estado === 'contado' ? <Dinero v={v} cerrado={setCid} /> : null
  const o = sale(v), it = Object.keys(o), vend = it.reduce((a, i) => a + o[i] - (vu[i]?.huevos ?? 0), 0)
  return <Paso t="¿Qué volvió?" sub="Si no volvió nada, déjalo en cero" n={1} de={2} pie={<><Tot a="Se vendieron" b={cubetasTexto(vend)} /><Btn ir={() => { registrar('viaje.volvio', { viajeId: id, vuelve: Object.fromEntries(Object.entries(vu).filter(([, x]) => x.huevos > 0)) }); app.ir(base + '/2') }}>Seguir con el dinero</Btn><p className="chi">El viaje todavía no se cierra</p></>}>
    {it.map((i) => { const x = vu[i] ?? { huevos: 0, lugar: 'bodega' as const }; return <Tar key={i}><FilaCuenta item={i} t={nombreItem(i)} s={`salieron ${nc(o[i])}`} v={x.huevos} pon={(h) => setVu({ ...vu, [i]: { ...x, huevos: Math.min(h, o[i]) } })} />{x.huevos > 0 && <><h3><span>Vuelve a</span></h3><Ops l={LUGARES} v={x.lugar} pon={(lugar) => setVu({ ...vu, [i]: { ...x, lugar } })} /></>}</Tar> })}
  </Paso>
}

function Dinero({ v, cerrado }: { v: Viaje; cerrado: (cid: string) => void }) {
  const { estado: s, registrar } = useDatos()
  const app = useApp(), cat = useCatalogo()
  const vend = vendidoViaje(v), it = Object.keys(vend)
  /** Cuánto debe valer cada referencia: lo cobrado en los domicilios y, lo demás, al precio al detal. */
  const esperado = () => {
    const val: Record<string, number> = {}, q = { ...vend }
    for (const c of v.cobros) {
      const d = c.domicilioId ? s.domicilios[c.domicilioId] : undefined
      if (!d) continue
      const l = d.lineas.map((x) => totalDetal(x.item, x.cubetas, cat, s)), t = l.reduce((a, b) => a + b, 0), n = cubPedido(d)
      d.lineas.forEach((x, i) => { if (q[x.item] == null) return; val[x.item] = (val[x.item] ?? 0) + Math.round(t ? (c.valor * l[i]) / t : (c.valor * x.cubetas) / n); q[x.item] = Math.max(0, q[x.item] - x.cubetas * CUBETA) })
    }
    for (const i of it) val[i] = (val[i] ?? 0) + totalDetal(i, q[i] / CUBETA, cat, s)
    return val
  }
  const g = v.dinero
  const [val, setVal] = useState<Record<string, number>>(() => (g && Object.keys(g.precios).length ? Object.fromEntries(it.map((i) => [i, Math.round(((g.precios[i] ?? 0) * vend[i]) / CUBETA)])) : esperado()))
  const [efe, setEfe] = useState(() => g?.efectivo ?? v.cobros.filter((c) => c.pago === 'efectivo').reduce((a, c) => a + c.valor, 0))
  const [tr, setTr] = useState<Transf[]>(() => g?.transferencias ?? v.cobros.filter((c) => c.pago !== 'efectivo').map((c) => ({ banco: c.banco ?? 'Nequi', valor: c.valor, nota: c.nombre })))
  const [nv, setNv] = useState<Transf | null>(null)
  const debe = it.reduce((a, i) => a + (val[i] ?? 0), 0), va = efe + tr.reduce((a, t) => a + t.valor, 0), d = debe - va
  const guarda = (cerrar: boolean) => registrar('viaje.dinero', { viajeId: v.id, efectivo: efe, transferencias: tr, precios: Object.fromEntries(it.map((i) => [i, ((val[i] ?? 0) * CUBETA) / vend[i]])), promos: {}, valores: val, total: va, cerrar })
  return <Paso t="¿Cuánto entró?" sub={`Debe haber ${$m(debe)}`} n={2} de={2} pie={<><p className={`nota ${d ? 'al' : 'ok'}`}>{d ? `${d > 0 ? 'Faltan' : 'Sobran'} ${$m(Math.abs(d))}. Puedes cerrar así si está bien.` : 'Completo: cuadra con lo que se vendió.'}</p><Btn ir={() => { cerrado(guarda(true)); app.ir(`/viaje/${v.id}/ok`, true) }}>{d ? 'Está bien así, cerrar' : 'Cerrar el viaje'}</Btn><Btn c="dos" ir={() => { guarda(false); app.aviso('Quedó guardado para después'); app.ir('/viajes') }}>Guardar y terminar después</Btn></>}>
    <Tar c="ancho"><Tot a="Va entrando" b={$m(va)} /><Barra l={[[Math.min(va, debe)]]} t={debe} /></Tar>
    <G t="Efectivo"><label className="cam pla"><Pesos c="" v={efe} pon={setEfe} que="Efectivo" /></label></G>
    <G t="Transferencias, una por una"><Caja>
      {tr.map((t, i) => <div key={i} className="fila"><Tile n="bank" /><span className="t"><b>{t.banco}</b>{t.nota && <small>{t.nota}</small>}</span><span className="v">{$m(t.valor)}</span><button type="button" className="qui" aria-label="Quitar" onClick={() => setTr(tr.filter((_, k) => k !== i))}><Ic n="trash" /></button></div>)}
      {!nv && <Fila n="plus" t="Agregar transferencia" ir={() => setNv({ banco: 'Nequi', valor: 0, nota: '' })} />}
    </Caja>{nv && <Tar><Bancos v={nv.banco} pon={(banco) => setNv({ ...nv, banco })} /><label className="cam">¿Cuánto?<Pesos c="" v={nv.valor} pon={(valor) => setNv({ ...nv, valor })} que="Valor de la transferencia" foco /></label><Cam t="¿De quién? (opcional)" v={nv.nota ?? ''} pon={(nota) => setNv({ ...nv, nota })} /><Minis><Mini ir={() => setNv(null)}>Cancelar</Mini><Mini c="lleno" disabled={!nv.valor} ir={() => { setTr([...tr, { ...nv, nota: nv.nota?.trim() || undefined }]); setNv(null) }}>Agregar</Mini></Minis></Tar>}</G>
    <G c="ancho" t="A cómo se vendió" d={<Enlace ir={`/viaje/${v.id}/1`}>Cambiar lo que volvió</Enlace>}><Caja>{it.map((i) => <div key={i} className="fila"><Foto i={i} /><span className="t"><b>{nc(vend[i])} {nombreItem(i)}</b>{vend[i] > 0 && val[i] > 0 && <small>{$m((val[i] * CUBETA) / vend[i])} por cubeta</small>}</span><Pesos v={val[i] ?? 0} pon={(x) => setVal({ ...val, [i]: x })} que={`Valor de ${nombreItem(i)}`} /></div>)}{!it.length && <div className="fila"><span className="t">No se vendió ninguna</span></div>}</Caja></G>
  </Paso>
}

// ─── Días fijos ─────────────────────────────────────────────────────────────

const DIAS7: [number, string, string][] = [[1, 'Lu', 'lunes'], [2, 'Ma', 'martes'], [3, 'Mi', 'miércoles'], [4, 'Ju', 'jueves'], [5, 'Vi', 'viernes'], [6, 'Sá', 'sábado'], [0, 'Do', 'domingo']]
export function DiasFijos() {
  const { estado: s, registrar } = useDatos()
  const app = useApp()
  const [l, setL] = useState<Destino[]>(() => destinosDe(s))
  const pon = (i: number, x: Partial<Destino>) => setL(l.map((d, k) => (k === i ? { ...d, ...x } : d)))
  return <Paso t="Días fijos" sub="Los que se repiten cada semana" pie={<Btn ir={() => { registrar('destinos.guardar', { destinos: l }); app.aviso('Días guardados'); app.atras() }}>Guardar los días</Btn>}>
    {l.map((d, i) => <Tar key={d.id}><Cabe n={d.zona === 'novaterra' ? 'truck' : 'home'} t={d.zona === 'novaterra' ? `Viaje a ${d.nombre}` : d.nombre} /><Sw t="Activo" s="Aparece al agendar" v={d.activo} pon={(activo) => pon(i, { activo })} /><div className="dias">{DIAS7.map(([n, t, largo]) => <button key={n} type="button" aria-pressed={d.dias.includes(n)} aria-label={largo} onClick={() => pon(i, { dias: d.dias.includes(n) ? d.dias.filter((x) => x !== n) : [...d.dias, n] })}><b>{t}</b></button>)}</div><Cam t="Hora de salida" tipo="time" v={d.hora} pon={(hora) => pon(i, { hora })} /></Tar>)}
    <p className="nota ancho">Para cambiar un solo día, hazlo en la Agenda.</p>
  </Paso>
}
