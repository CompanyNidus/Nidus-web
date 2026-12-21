// Inventario: lo que hay, lo que llega, pesar, mover, dañados y picados, y los lotes por dentro.
import { useState, type ReactNode } from 'react'
import { ahoraHay, useDesdeElPrimero } from './compartidas'
import { $m, cub, diaC, EN_PAGINA, fechaL, foto, GRUPOS, haceDias, hora, may, mesSolo, nc, nombreRef, precioDetal, promoDe, SALE, suma, useCatalogo } from './cuentas'
import { useDatos } from './datos'
import { CUBETA, cubetasTexto, detalleItem, diaDe, esPicado, existencias, hay, hoy, infoLote, LOTES, lotesPorAntiguedad, mesDe, nombreDe, nombreItem, OTRAS, PESADAS, refDe, resumenInventario, SIN_PESAR, sobrantesLote, stockTotal, sumarDias, type Danado, type InfoLote, type Lugar } from './motor'
import { Barra, Btn, Cabe, Caja, Cam, Con, Contar, Cua, Det, Enlace, Eti, Fila, Foto, G, Hub, Ic, Leyenda, Linea, Listo, LUGARES, loteCorto, Mini, Minis, Nada, NotaPasa, Num, Ops, Ovo, Paso, sePasa, Sueltos, Tabla, Tabs, Tar, Tile, Tot, Tri, useApp } from './piezas'

type BL = 'bodega' | 'local'
const lugarT = (l: string) => (l === 'local' ? 'el local' : 'la bodega')
const enLugar = (l: string) => (l === 'local' ? 'al local' : 'a la bodega')

// ─── Lo que hay ─────────────────────────────────────────────────────────────

function Ficha({ r, n, pie }: { r: string; n: number; pie: ReactNode }) {
  const app = useApp(), nom = nombreRef(r)
  return <button type="button" className={`fi ${nom.length > 5 ? 'lar' : ''} ${n > 0 ? '' : 'no'}`} onClick={() => app.ir('/ref/' + r)}><b>{nom}</b><img src={foto(PESADAS.some((p) => p.id === r) ? r + '.R' : r)} alt="" /><span className="cn"><span className="cif">{nc(n)}</span> cub.</span><span className="rd">{pie}</span></button>
}

export function Inventario() {
  const { estado: s } = useDatos()
  const app = useApp(), cat = useCatalogo()
  const [l, setL] = useState(0)
  const lugar = ([undefined, 'bodega', 'local'] as const)[l]
  const q = (i: string) => (lugar ? hay(s, i, lugar) : hay(s, i, 'bodega') + hay(s, i, 'local'))
  const inv = resumenInventario(s, lugar), carro = stockTotal(s, { lugar: 'carro' })
  const lotesDe = (i: string) => [...new Set(Object.entries(detalleItem(s, i)).filter(([, h]) => h > 0).map(([k]) => loteCorto(k.split('|')[0])))]
  return <Hub id="inventario" titulo="Inventario" con esc={<><Num v={inv.total} /><p className="rot">cubetas de 30 huevos<br /><small>{carro ? `y ${nc(carro)} más en el carro` : lugar ? `en ${lugarT(lugar)}` : 'en la bodega y el local'}</small></p><Tri c="vi" l={[{ n: nc(inv.pesadas), t: 'Pesadas' }, { n: nc(inv.porPesar), t: 'Por pesar', ir: '/pesar' }, { n: nc(inv.otras), t: 'Criollo, picado' }]} /></>}>
    {app.puede('inventario', 2) && <div className="acc2 ancho">{([['in', 'Llegó', '/entrada'], ['scale', 'Pesar', '/pesar'], ['swap', 'Mover', '/mover'], ['crack', 'Dañados', '/danados']] as const).map(([i, t, r]) => <button key={t} type="button" onClick={() => app.ir(r)}><Tile n={i} />{t}</button>)}</div>}
    <Tabs l={['Todo', 'Bodega', 'Local']} on={l} pon={setL} />
    <G t="Pesadas" c="ancho" d={<span className="rd"><Ovo />Rojo <Ovo d />Decolorado</span>}><div className="fis">{PESADAS.map((p) => <Ficha key={p.id} r={p.id} n={q(p.id + '.R') + q(p.id + '.D')} pie={<><Ovo /><i>{nc(q(p.id + '.R'))}</i><Ovo d /><i>{nc(q(p.id + '.D'))}</i></>} />)}</div></G>
    <G t="Criollo y picado" c="ancho"><div className="fis">{['CM', 'CG', 'PIC', 'CP'].map((r) => { const p = precioDetal(r, cat, s); return <Ficha key={r} r={r} n={q(r)} pie={r === 'PIC' ? <><Ovo /><Ovo d />juntos</> : r === 'CP' ? 'Solo criollo' : p ? $m(p) : 'Falta el precio'} /> })}</div></G>
    <G t="Por pesar" c="ancho" d={inv.porPesar > 0 && <Enlace ir="/pesar">Pesar ahora</Enlace>}><Caja>{SIN_PESAR.map((x) => { const n = q(x.id), lo = lotesDe(x.id); return <Fila key={x.id} item={x.id} t={x.nombre} s={n > 0 ? `Lote ${lo.join(' y ')}, ${n.toLocaleString('es-CO')} huevos` : 'No hay por pesar'} v={nc(n)} ir={n > 0 ? '/pesar' : '/ref/' + x.id} /> })}</Caja></G>
  </Hub>
}

export function Referencia({ r = 'AA' }: { r?: string }) {
  const { estado: s } = useDatos()
  const app = useApp(), cat = useCatalogo()
  const [g, setG] = useState(0)
  const pesada = PESADAS.some((p) => p.id === r)
  const items = pesada ? [`${r}.R`, `${r}.D`] : [r], n = items.map((i) => hay(s, i, 'bodega') + hay(s, i, 'local')), total = n.reduce((a, b) => a + b, 0)
  const it = items[g] ?? items[0], d = detalleItem(s, it)
  const lotes = lotesPorAntiguedad(s).filter((l) => d[`${l}|bodega`] || d[`${l}|local`])
  const c = (l: string, x: BL) => d[`${l}|${x}`] ?? 0, t = (x: BL) => lotes.reduce((a, l) => a + c(l, x), 0)
  const deLote = lotesPorAntiguedad(s).map((l) => ({ l, r: infoLote(s, l).refs.filter((x) => items.includes(x.item)).reduce((a, x) => ({ v: a.v + x.vendio, c: a.c + x.carro, q: a.q + x.queda }), { v: 0, c: 0, q: 0 }) })).filter((x) => x.r.v || x.r.c || x.r.q)
  const semana = s.ventas.filter((v) => !v.anulada && v.dia > sumarDias(hoy(), -7)).reduce((a, v) => a + v.lineas.filter((x) => items.includes(x.item)).reduce((b, x) => b + x.huevos, 0), 0)
  const dan = s.danados.filter((x) => !x.anulado && mesDe(diaDe(x.en)) === mesDe(hoy()) && items.includes(x.item)).reduce((a, x) => a + x.huevos, 0)
  const p = precioDetal(r, cat, s), pr = promoDe(r, cat, s)
  return <Paso t={pesada ? `Huevo ${nombreRef(r)}` : nombreRef(r)} sub="Cubeta de 30 huevos" pie={total > 0 ? <><Btn ir="/mover">Mover cubetas</Btn><Btn c="dos" ir="/danados">Anotar dañados</Btn></> : <Btn ir="/entrada">Llegó producto</Btn>}>
    <div className="ficha"><img src={foto(items[0])} alt="" /><p className="cif">{nc(total)}</p><p className="rot">cubetas, {total.toLocaleString('es-CO')} huevos</p>{pesada && <Tri c="vi dos" l={[{ n: nc(n[0]), t: 'Rojo' }, { n: nc(n[1]), t: 'Decolorado' }]} />}</div>
    <G t="Dónde están y de qué lote">
      {pesada && <Tabs l={[<><Ovo />Rojo</>, <><Ovo d />Decolorado</>]} on={g} pon={setG} />}
      {lotes.length ? <><Tar><Tabla cab={['Lote', 'Bodega', 'Local', 'Total']} f={[...lotes.map((l) => [<><Cua l={l} />{may(loteCorto(l))}</>, nc(c(l, 'bodega')), nc(c(l, 'local')), <b>{nc(c(l, 'bodega') + c(l, 'local'))}</b>]), ['Total', nc(t('bodega')), nc(t('local')), <b>{nc(t('bodega') + t('local'))}</b>]]} /></Tar>{lotes.length > 1 && <p className="nota">Se vende primero el lote {loteCorto(lotes[0])}, que es el más antiguo.</p>}</> : <p className="nota">No queda ninguna en la bodega ni en el local.</p>}
    </G>
    {deLote.length > 0 && <G t="De qué lotes ha salido"><Caja>{deLote.map(({ l, r: x }) => <Fila key={l} i={<Cua l={l} />} t={`Lote ${loteCorto(l)}`} s={x.v || x.c ? `Vendidas ${nc(x.v)}${x.c ? `, en el carro ${nc(x.c)}` : ''}` : 'Todavía no se vende'} v={<>{nc(x.q)} <small>quedan</small></>} ir={`/lote/${l}`} />)}</Caja></G>}
    <G t="Cómo se mueve"><Caja>
      {!r.startsWith('SP.') && r !== 'XJ' && <Fila n="tag" t="Precio al detal" s={pr ? `${pr.qty} cubetas por ${$m(pr.total)}` : EN_PAGINA[r] ? 'El mismo de la página' : 'No sale en la página'} v={p ? $m(p) : <Eti c="al">Falta</Eti>} ir={`/precio/${r}`} />}
      <Fila n="cart" t="Vendidas en los últimos 7 días" v={nc(semana)} />
      <Fila n="crack" t="Dañados este mes" v={`${dan} huevos`} />
    </Caja></G>
  </Paso>
}

// ─── Llegó producto ─────────────────────────────────────────────────────────

const VACIA = { lote: '', lugar: 'bodega' as BL, modo: 'pesadas' as 'pesadas' | 'sin', v: {} as Record<string, number> }
export function Entrada({ p }: { p?: string }) {
  const { estado: s, registrar, deshacer } = useDatos()
  const app = useApp()
  const abiertos = lotesPorAntiguedad(s)
  const [f, setF] = useState(() => ({ ...VACIA, lote: abiertos.at(-1) ?? 'R' }))
  const [hecho, setHecho] = useState<(typeof f & { cid: string }) | null>(null)
  const n = suma(f.v), l = s.lotes[f.lote]
  useDesdeElPrimero(p === 'ok' && !hecho, '/entrada')
  if (p === 'ok' && hecho) return <Listo t={<>Entraron {cub(suma(hecho.v))}</>} s={`Lote ${loteCorto(hecho.lote)}, en ${lugarT(hecho.lugar)}`} pie={<><Btn ir="/inventario">Listo</Btn><Btn c="dos" ir="/entrada">Registrar otra</Btn></>} deshacer={() => { deshacer(hecho.cid); app.ir('/inventario'); app.aviso('Listo, se deshizo') }}>
    <Caja>{Object.entries(hecho.v).map(([i, h]) => <Fila key={i} item={i} t={nombreItem(i)} s={ahoraHay(hay(s, i, 'bodega') + hay(s, i, 'local'))} v={`+ ${nc(h)}`} />)}</Caja>
  </Listo>
  const guardar = () => {
    const cid = registrar('entrada.registrar', { lote: f.lote, lugar: f.lugar, items: Object.fromEntries(Object.entries(f.v).map(([i, h]) => [i, h / CUBETA])) })
    setHecho({ ...f, cid }); setF({ ...f, v: {} }); app.ir('/entrada/ok', true)
  }
  if (p === '2') return <Paso t="¿Cuántas cubetas?" sub={`Lote ${loteCorto(f.lote)}, ${enLugar(f.lugar)}`} n={2} de={2} uno pie={<><Tot a={`${n.toLocaleString('es-CO')} huevos`} b={cub(n)} /><Btn disabled={!n} ir={guardar}>Guardar entrada</Btn><p className="chi">Queda a tu nombre, con la hora</p></>}>
    <Contar v={f.v} pon={(v) => setF({ ...f, v })} grupos={f.modo === 'sin' ? [3, 0, 1, 2] : [0, 1, 2, 3]} />
  </Paso>
  return <Paso t="Llegó producto" sub="Lo que llegó de la granja" n={1} de={2} pie={<Btn ir="/entrada/2">Seguir</Btn>}>
    <G t="¿De qué lote?" c="ancho">
      <Ops n={3} alta l={LOTES.map((x) => ({ id: x.id as string, t: may(loteCorto(x.id)), s: s.lotes[x.id]?.abierto ? `quedan ${nc(stockTotal(s, { lote: x.id }) - stockTotal(s, { lote: x.id, lugar: 'carro' }))}` : 'sin usar', i: <Cua l={x.id} /> }))} v={f.lote} pon={(lote) => setF({ ...f, lote })} />
      <p className={`nota ${l?.abierto ? '' : 'al'}`}>{l?.abierto ? `Se suma al lote ${loteCorto(f.lote)}, abierto ${diaDe(l.desde) === hoy() ? 'hoy' : `el ${fechaL(diaDe(l.desde))}`}.` : `Vas a abrir el lote ${loteCorto(f.lote)} con fecha de hoy.`}</p>
    </G>
    <G t="¿Dónde queda?"><Ops l={LUGARES} v={f.lugar} pon={(lugar) => setF({ ...f, lugar })} /></G>
    <G t="¿Cómo llegaron?"><Ops l={[{ id: 'pesadas', t: 'Ya pesadas', s: 'B, A, AA…', i: <Ic n="check" /> }, { id: 'sin', t: 'Sin pesar', s: 'Para después', i: <Ic n="scale" /> }]} v={f.modo} pon={(modo) => setF({ ...f, modo })} /></G>
  </Paso>
}

// ─── Pesar ──────────────────────────────────────────────────────────────────

/** Un renglón para contar cubetas y huevos sueltos. `v` va en huevos. */
export function FilaCuenta({ item, t, s, v, pon, c = '' }: { item: string; t?: ReactNode; s?: ReactNode; v: number; pon: (h: number) => void; c?: string }) {
  const cu = Math.floor(v / CUBETA), su = v % CUBETA
  return <div className={`fila ${v ? 'con-n' : ''} ${c}`}><Foto i={item} /><span className="t"><b>{t ?? nombreRef(item)}</b>{s && <small>{s}</small>}<Sueltos v={su} pon={(x) => pon(cu * CUBETA + x)} que={nombreItem(item)} /></span><Con v={cu} pon={(x) => pon(x * CUBETA + su)} que={nombreItem(item)} /></div>
}

export function Pesar({ p }: { p?: string }) {
  const { estado: s, registrar, deshacer } = useDatos()
  const app = useApp()
  const filas = SIN_PESAR.flatMap((x) => Object.entries(detalleItem(s, x.id)).filter(([, h]) => h > 0).map(([k, h]) => { const [lote, lugar] = k.split('|'); return { k: `${x.id}|${k}`, item: x.id as string, lote, lugar: lugar as BL, h } }))
  const [sel, setSel] = useState('')
  const [huevos, setHuevos] = useState(0)
  const [v, setV] = useState<Record<string, number>>({})
  const [hecho, setHecho] = useState<{ cid: string; item: string; lote: string; lugar: BL; h: number; v: Record<string, number> } | null>(null)
  const f = filas.find((x) => x.k === sel) ?? filas[0]
  const n = Math.min(huevos || f?.h || 0, f?.h ?? 0)
  useDesdeElPrimero((p === '2' && !f) || (p === 'ok' && !hecho), '/pesar')
  if (p === 'ok' && hecho) {
    const salio = suma(hecho.v), falta = Math.max(0, hecho.h - salio)
    return <Listo t="Pesaje guardado" s={`Quedaron en ${lugarT(hecho.lugar)}, en el lote ${loteCorto(hecho.lote)}`} pie={<><Btn ir="/inventario">Listo</Btn>{filas.length > 0 && <Btn c="dos" ir="/pesar">Pesar otras</Btn>}</>} deshacer={() => { deshacer(hecho.cid); app.ir('/inventario'); app.aviso('Listo, se deshizo') }}>
      <Tar><Tri l={[{ n: nc(hecho.h), t: 'Pesaste' }, { n: nc(salio), t: 'Salieron' }, { n: falta, t: 'Huevos dañados' }]} /></Tar>
      <Caja>{Object.entries(hecho.v).map(([i, h]) => <Fila key={i} item={i} t={nombreItem(i)} v={`+ ${cubetasTexto(h)}`} />)}{!salio && <Nada>No salió ninguna</Nada>}</Caja>
    </Listo>
  }
  if (p === '2' && f) {
    const S = SALE[f.item], va = suma(v), d = n - va
    const pon = (i: string) => (h: number) => { const x = { ...v }; if (h > 0) x[i] = h; else delete x[i]; setV(x) }
    const guardar = () => { const cid = registrar('pesaje.registrar', { lote: f.lote, lugar: f.lugar, origen: f.item, cubetas: n / CUBETA, salio: v }); setHecho({ cid, item: f.item, lote: f.lote, lugar: f.lugar, h: n, v }); setV({}); setHuevos(0); setSel(''); app.ir('/pesar/ok', true) }
    return <Paso t="¿Qué salió?" sub={`${cubetasTexto(n)} de ${nombreItem(f.item).toLowerCase()}, lote ${loteCorto(f.lote)}`} n={2} de={2} uno pie={<><Tot a="Anotados" b={`${va} de ${n}`} /><p className={`nota ${d ? 'al' : 'ok'}`}>{d > 0 ? `Faltan ${d}: quedan como dañados.` : d < 0 ? `Sobran ${-d}: revisa las cantidades.` : 'Completo, no falta ninguno.'}</p><Btn disabled={d < 0} ir={() => (va ? guardar() : app.confirmar({ q: '¿No salió ningún huevo bueno?', s: `Los ${n} huevos quedan como dañados.`, si: 'Sí, guardar', hacer: guardar }))}>Guardar pesaje</Btn></>}>
      <div className="ancho"><Barra l={[[va]]} t={n} /></div>
      <G t={`Salió ${S.nombre}`} c="ancho"><Caja>{S.refs.map((i) => <FilaCuenta key={i} item={i} v={v[i] ?? 0} pon={pon(i)} />)}</Caja></G>
      <G t={nombreItem(S.picado)} c="ancho"><Caja c="pica"><FilaCuenta item={S.picado} v={v[S.picado] ?? 0} pon={pon(S.picado)} /></Caja><p className="nota">{S.picado === 'CP' ? 'El picado del criollo va aparte del otro.' : 'El picado de rojo y decolorado se junta en uno solo.'} Se le suma al lote {loteCorto(f.lote)} para saber cuánto se perdió.</p></G>
    </Paso>
  }
  return <Paso t="¿Qué vas a pesar?" sub="Cada grupo se pesa aparte" n={1} de={2} pie={f ? <Btn disabled={!n} ir={() => { setSel(f.k); setHuevos(n); setV({}); app.ir('/pesar/2') }}>Seguir</Btn> : <Btn ir="/entrada">Llegó producto</Btn>}>
    {f ? <>
      <Caja c="ancho">{filas.map((x) => <button key={x.k} type="button" className="fila eli" aria-pressed={x.k === f.k} onClick={() => { setSel(x.k); setHuevos(x.h) }}><Foto i={x.item} /><span className="t"><b>{nombreItem(x.item)}</b><small>Hay {nc(x.h)} en {lugarT(x.lugar)}. Sale {SALE[x.item].nombre} y picado</small></span><Eti><Cua l={x.lote} />{may(loteCorto(x.lote))}</Eti></button>)}</Caja>
      <G t="¿Cuántas cubetas?" c="ancho"><Con c="gr" v={Math.ceil(n / CUBETA)} pon={(x) => setHuevos(Math.max(1, Math.min(x * CUBETA, f.h)))} max={Math.ceil(f.h / CUBETA)} /><p className="gris cen">Son <b>{n.toLocaleString('es-CO')} huevos</b></p><button type="button" className="mini cen" onClick={() => setHuevos(f.h)}>Pesar todas ({nc(f.h)})</button></G>
    </> : <p className="nota ancho">No hay cubetas sin pesar. Cuando lleguen, anótalas en «Llegó producto».</p>}
  </Paso>
}

// ─── Mover ──────────────────────────────────────────────────────────────────

export function Mover({ p }: { p?: string }) {
  const { estado: s, registrar, deshacer } = useDatos()
  const app = useApp()
  const [de, setDe] = useState<BL>('bodega')
  const [v, setV] = useState<Record<string, number>>({})
  const [hecho, setHecho] = useState<{ cid: string; n: number; de: BL } | null>(null)
  const a: BL = de === 'bodega' ? 'local' : 'bodega', ex = existencias(s, de), n = suma(v)
  useDesdeElPrimero(p === 'ok' && !hecho, '/mover')
  if (p === 'ok' && hecho) return <Listo t={<>Pasaron {cub(hecho.n)}</>} s={hecho.de === 'bodega' ? 'De la bodega al local' : 'Del local a la bodega'} pie={<><Btn ir="/inventario">Listo</Btn><Btn c="dos" ir="/mover">Mover otras</Btn></>} deshacer={() => { deshacer(hecho.cid); app.ir('/inventario'); app.aviso('Listo, se deshizo') }} />
  const lado = (l: BL, t: string) => <span><Tile n={l === 'bodega' ? 'store' : 'shop'} /><small>{t}</small><b>{l === 'bodega' ? 'Bodega' : 'Local'}</b></span>
  return <Paso t="Mover cubetas" uno pie={<><NotaPasa v={v} hay={ex} /><Tot a="Pasan" b={cub(n)} /><Btn disabled={!n || !!sePasa(v, ex)} ir={() => { const cid = registrar('mover', { de, a, items: v }); setHecho({ cid, n, de }); setV({}); app.ir('/mover/ok', true) }}>Mover</Btn><p className="chi">Sale primero del lote más antiguo</p></>}>
    <div className="dea ancho">{lado(de, 'Sale de')}<button type="button" onClick={() => { setDe(a); setV({}) }}><Ic n="swap" />Invertir</button>{lado(a, 'Llega a')}</div>
    <Contar v={v} pon={setV} hay={ex} sub={(i) => (ex[i] ? `hay ${nc(ex[i])}` : 'no hay')} max />
  </Paso>
}

// ─── Pérdidas ───────────────────────────────────────────────────────────────

const cubCorto = (h: number) => { const c = Math.floor(h / CUBETA), r = h % CUBETA; return c ? `${c}${r ? ` y ${r}` : ''}` : `${r}` }
const pct = (l: InfoLote) => (l.llegaron ? ((l.danados + l.picados) / l.llegaron) * 100 : 0).toFixed(1).replace('.', ',') + ' %'
const porQue = (d: Danado) => (/pesaje/i.test(d.motivo) ? 'Faltaron al pesar' : /cerrar el lote/i.test(d.motivo) ? 'Quedaban al cerrar un lote' : /quebra|roto/i.test(d.motivo) ? 'Quebrados' : 'Otro motivo')

export function Perdidas() {
  const { estado: s } = useDatos()
  const mes = mesDe(hoy()), esMes = (en: number) => mesDe(diaDe(en)) === mes
  const dan = s.danados.filter((d) => !d.anulado && esMes(d.en)), pic = s.picados.filter((d) => !d.anulado && esMes(d.en))
  const su = (l: { huevos: number }[]) => l.reduce((a, x) => a + x.huevos, 0), nd = su(dan), np = su(pic)
  const mot = ['Quebrados', 'Faltaron al pesar', 'Quedaban al cerrar un lote', 'Otro motivo'].map((t) => [t, su(dan.filter((d) => porQue(d) === t))] as const).filter((x) => x[1]).sort((a, b) => b[1] - a[1])
  const loc = su(dan.filter((d) => d.lugar === 'local'))
  const lotes = Object.keys(s.lotes).sort((a, b) => s.lotes[a].desde - s.lotes[b].desde).map((l) => infoLote(s, l))
  const app = useApp()
  return <Hub id="perdidas" titulo="Inventario" esc={<><Num v={nd * CUBETA} /><p className="rot">huevos dañados en {mesSolo(mes)}<br /><small>{nd ? `Son ${cub(nd)}` : 'Ninguno por ahora'}</small></p><Tri c="vi dos" l={[{ n: np.toLocaleString('es-CO'), t: 'Picados' }, { n: nc(np), t: 'En cubetas' }]} /></>}>
    {lotes.length > 0 && <Tar c="ancho"><Cabe n="box" t="Lo que se perdió por lote" s="En huevos y en cubetas de 30" />{lotes.map((l) => <button key={l.id} type="button" className="plr" onClick={() => app.ir('/lote/' + l.id)}><Cua l={l.id} /><span className="t"><b>Lote {loteCorto(l.id)}</b><small>{pct(l)} de lo que llegó</small></span><span className="ph"><span>Dañados<b>{l.danados}</b><small>{cub(l.danados)}</small></span><span>Picados<b>{l.picados}</b><small>{cub(l.picados)}</small></span></span></button>)}</Tar>}
    {mot.length > 0 && <Tar><Cabe n="crack" t="Por qué se dañaron" s="Este mes" />{mot.map(([t, n]) => <Linea key={t} t={t} v={n} n={n} max={mot[0][1]} />)}</Tar>}
    {nd > 0 && <Tar><Cabe n="store" t="Dónde pasó" /><Barra l={[[nd - loc], [loc, 'y']]} t={nd} /><Leyenda l={[['Bodega', nd - loc], ['Local', loc, 'y']]} /></Tar>}
    <Btn c="ancho" ir="/danados">Anotar dañados</Btn>
  </Hub>
}

export function Danados({ p }: { p?: string }) {
  const { estado: s, registrar, deshacer } = useDatos()
  const app = useApp()
  const abiertos = lotesPorAntiguedad(s)
  const [lote, setLote] = useState(abiertos[0] ?? '')
  const [lugar, setLugar] = useState<BL>('bodega')
  const [g, setG] = useState(0)
  const [item, setItem] = useState('')
  const [h, setH] = useState(0)
  const [que, setQue] = useState<'Quebrados' | 'Picados' | 'Otro'>('Quebrados')
  const [nota, setNota] = useState('')
  const [hecho, setHecho] = useState<{ cid: string; h: number; item: string; lote: string; que: string } | null>(null)
  useDesdeElPrimero((p === '2' && !item) || (p === 'ok' && !hecho), '/danados')
  if (p === 'ok' && hecho) return <Listo t="Quedaron anotados" s={`${cubetasTexto(hecho.h)} de ${nombreItem(hecho.item)}, lote ${loteCorto(hecho.lote)}`} pie={<><Btn ir="/perdidas">Listo</Btn><Btn c="dos" ir="/danados">Anotar otros</Btn></>} deshacer={() => { deshacer(hecho.cid); app.ir('/perdidas'); app.aviso('Listo, se deshizo') }}><p className="nota">{hecho.que === 'Picados' ? 'Siguen en el inventario como picados, para venderlos más baratos.' : 'Salieron del inventario.'}</p></Listo>
  const tengo = (i: string) => Math.max(0, stockTotal(s, { item: i, lugar, lote }))
  if (p === '2' && item) {
    const max = tengo(item), q = esPicado(item) && que === 'Picados' ? 'Quebrados' : que
    const guardar = () => {
      const base = { item, huevos: h, lugar, lote, nota: nota.trim() || undefined }
      const cid = q === 'Picados' ? registrar('picado.registrar', base) : registrar('danado.registrar', { ...base, motivo: q === 'Otro' ? 'Otro motivo' : q })
      setHecho({ cid, h, item, lote, que: q }); setH(0); setNota(''); setItem(''); app.ir('/danados/ok', true)
    }
    return <Paso t="¿Cuántos fueron?" sub={`${nombreItem(item)}, en ${lugarT(lugar)}, lote ${loteCorto(lote)}`} n={2} de={2} pie={<>{h > max && <p className="nota al">Solo hay {cubetasTexto(max)} de ese lote ahí.</p>}<Btn disabled={!h || h > max} ir={guardar}>{q === 'Picados' ? 'Anotar picados' : 'Anotar dañados'}</Btn></>}>
      <Caja><div className={`fila ${h >= CUBETA ? 'con-n' : ''}`}><span className="t"><b>Cubetas</b><small>de 30</small></span><Con v={Math.floor(h / CUBETA)} pon={(x) => setH(x * CUBETA + (h % CUBETA))} que="Cubetas" /></div><div className={`fila ${h % CUBETA ? 'con-n' : ''}`}><span className="t"><b>Huevos sueltos</b></span><Con v={h % CUBETA} pon={(x) => setH(Math.floor(h / CUBETA) * CUBETA + x)} que="Huevos sueltos" /></div></Caja>
      <G t="¿Qué pasó?"><Ops n={3} l={(['Quebrados', 'Picados', 'Otro'] as const).filter((x) => x !== 'Picados' || !esPicado(item)).map((x) => ({ id: x, t: x }))} v={q} pon={setQue} /><p className="nota">Los picados todavía se venden, más baratos. Los quebrados se pierden. Los dos quedan anotados en el lote.</p></G>
      <Cam c="ancho" t="Nota (opcional)" v={nota} pon={setNota} ph="Ej. se cayó una cubeta" />
    </Paso>
  }
  return <Paso t="¿Cuáles se dañaron?" sub="Toca la referencia" n={1} de={2}>
    {abiertos.length ? <>
      <G t="¿De qué lote?"><Ops l={abiertos.map((l) => ({ id: l, t: may(loteCorto(l)), i: <Cua l={l} /> }))} v={lote} pon={setLote} n={Math.max(2, abiertos.length)} /></G>
      <G t="¿Dónde estaban?"><Ops l={LUGARES} v={lugar} pon={setLugar} /></G>
      <Tabs l={GRUPOS.map((x) => x.nombre)} on={g} pon={setG} />
      <div className="gru ancho"><Caja>{GRUPOS[g].items.map((i) => { const n = tengo(i); return <Fila key={i} item={i} t={nombreRef(i)} s={n ? `hay ${nc(n)}` : 'no hay'} ir={n ? () => { setItem(i); setH(0); app.ir('/danados/2') } : undefined} /> })}</Caja></div>
    </> : <p className="nota ancho">Todavía no hay ningún lote abierto.</p>}
  </Paso>
}

// ─── Lotes ──────────────────────────────────────────────────────────────────

const queda = (l: InfoLote) => l.bodega + l.local
const LoteBar = ({ l }: { l: InfoLote }) => <><Barra l={[[l.vendidas], [l.carro, 'y'], [queda(l), 's'], [l.danados, 'r']]} t={Math.max(l.llegaron, l.vendidas + l.carro + queda(l) + l.danados)} /><Leyenda l={[['Vendidas', nc(l.vendidas)], ['En el carro', nc(l.carro), 'y'], ['Quedan', nc(queda(l)), 's'], ['Dañadas', nc(l.danados), 'r']]} /></>
const abiertoEl = (l: InfoLote) => { const d = diaDe(l.desde); return d === hoy() ? `Abierto hoy, ${hora(l.desde)}` : `Abierto el ${fechaL(d)}, ${haceDias(d)}` }
const DIA = 864e5

export function Lotes() {
  const { estado: s, registrar } = useDatos()
  const app = useApp()
  const ab = lotesPorAntiguedad(s).map((l) => infoLote(s, l))
  const cer = Object.entries(s.lotes).filter(([, l]) => !l.abierto).map(([id]) => infoLote(s, id)).sort((a, b) => (b.cerradoEn ?? 0) - (a.cerradoEn ?? 0))
  const viejos = [...s.lotesPasados].reverse().slice(0, 12).map((x) => ({ x, l: infoLote(s, x.id, x) }))
  return <Hub id="lotes" titulo="Inventario" esc={<><Num v={ab.length * CUBETA} /><p className="rot">{ab.length === 1 ? 'lote abierto' : 'lotes abiertos'}<br /><small>Siempre se vende primero el más antiguo</small></p></>}>
    {!ab.length && <p className="nota ancho">No hay lotes abiertos. Se abren solos al anotar lo que llega.</p>}
    {ab.map((l, i) => <Tar key={l.id}><div className="cabe"><Cua l={l.id} /><span className="t"><b>Lote {loteCorto(l.id)}</b><small>{abiertoEl(l)}</small></span>{!i && ab.length > 1 && <Eti c="ye">El más antiguo</Eti>}</div><Tri l={[{ n: nc(l.llegaron), t: 'Llegaron' }, { n: nc(l.vendidas), t: 'Vendidas' }, { n: nc(queda(l)), t: 'Quedan' }]} /><LoteBar l={l} /><p className="perd"><Ic n="crack" /><span>Dañados <b>{nc(l.danados)}</b></span><span>Picados <b>{nc(l.picados)}</b></span></p><Minis><Mini c="lleno" ir={`/lote/${l.id}`}>Ver todo el lote</Mini><Mini n="lock" ir={`/lote/${l.id}/cerrar`}>Cerrar</Mini></Minis></Tar>)}
    {cer.map((l) => { const en = l.cerradoEn ?? 0, re = Date.now() - en < DIA; return <Tar key={l.id}><div className="cabe"><Cua l={l.id} /><span className="t"><b>Lote {loteCorto(l.id)}</b><small>Cerrado el {diaC(diaDe(en))}, {hora(en)}{re ? `. Se puede reabrir hasta ${diaDe(en) === hoy() ? 'mañana' : 'hoy'} a esa hora` : ''}</small></span></div><Tri l={[{ n: nc(l.llegaron), t: 'Llegaron' }, { n: nc(l.vendidas), t: 'Vendidas' }, { n: nc(l.danados), t: 'Dañadas' }]} /><Minis><Mini ir={`/lote/${l.id}`}>Ver cómo le fue</Mini>{re && app.puede('inventario', 2) && <Mini n="sync" ir={() => { registrar('lote.reabrir', { lote: l.id }); app.aviso(`Lote ${loteCorto(l.id)} abierto otra vez`) }}>Reabrir</Mini>}</Minis></Tar> })}
    {viejos.length > 0 && <G t="Lotes de antes" c="ancho"><Caja>{viejos.map(({ x, l }) => <Fila key={x.desdeEv} i={<Cua l={x.id} />} t={`Lote ${loteCorto(x.id)}`} s={`Del ${fechaL(diaDe(x.desde))} al ${fechaL(diaDe(x.cerradoEn ?? x.desde))}. Vendidas ${nc(l.vendidas)} de ${nc(l.llegaron)}`} ir={`/lote/${x.id}/${x.desdeEv}`} />)}</Caja></G>}
  </Hub>
}

export function LoteVer({ id = 'R', q }: { id?: string; q?: string }) {
  const { estado: s } = useDatos()
  const app = useApp()
  if (q === 'cerrar') return <CerrarLote id={id} />
  const pas = q ? s.lotesPasados.find((x) => x.id === id && x.desdeEv === Number(q)) : undefined
  const l = infoLote(s, id, pas), nom = `Lote ${loteCorto(id)}`
  if (!l.desde) return <Paso t={nom} sub="Sin usar" pie={<Btn ir="/entrada">Llegó producto</Btn>}><p className="nota ancho">Este lote todavía no se ha abierto. Se abre solo al anotar lo que llega.</p></Paso>
  const qd = queda(l), suman = l.vendidas + l.carro + qd + l.danados, dif = l.llegaron - suman
  const canal: [string, number][] = [['Tienda', l.canal.tienda], ['Domicilios', l.canal.domicilio], ['Por mayor', l.canal.mayor]]
  const juntos = l.danados + l.picados
  return <Paso t={nom} sub={l.abierto ? abiertoEl(l) : `Del ${fechaL(diaDe(l.desde))} al ${fechaL(diaDe(l.cerradoEn ?? l.desde))}, cerrado`} pie={l.abierto ? <><Btn ir="/mover">Mover cubetas</Btn><Btn c="dos" ir={`/lote/${id}/cerrar`}>Cerrar este lote</Btn></> : <Btn c="dos" ir="/lotes">Volver a los lotes</Btn>}>
    <div className="ficha lo ancho"><p className="cif">{nc(l.llegaron)}</p><p className="rot">cubetas llegaron, {l.llegaron.toLocaleString('es-CO')} huevos</p><Tri c="vi cua4" l={[{ n: nc(l.vendidas), t: 'Vendidas' }, { n: nc(qd), t: 'Quedan' }, { n: nc(l.carro), t: 'En el carro' }, { n: nc(l.danados), t: 'Dañadas' }]} /></div>
    <Tar><Cabe n="chart" t={`En qué van las ${nc(l.llegaron)} cubetas`} s={`${l.llegaron ? Math.round((l.vendidas / l.llegaron) * 100) : 0} % ya se vendió`} /><LoteBar l={l} /><p className="igual">Vendidas + carro + quedan + dañadas <b>{nc(suman)}</b></p>{Math.abs(dif) >= 1 && <p className="gris chic">{dif > 0 ? 'Faltan' : 'Sobran'} {cubetasTexto(Math.abs(dif))} frente a lo que llegó. Pasa si se anotó mal una entrada o una venta.</p>}</Tar>
    <Tar><Cabe n="crack" t="Lo que se perdió" s={`${pct(l)} de lo que llegó`} /><Tabla cab={['', 'Huevos', 'En cubetas']} f={[['Dañados', l.danados, <b>{nc(l.danados)}</b>], ['Picados', l.picados, <b>{nc(l.picados)}</b>], ['Juntos', juntos, <b>{nc(juntos)}</b>]]} /><p className="gris chic">Los picados se venden más baratos, por eso ya están en lo vendido o en lo que queda.</p></Tar>
    <Tar><Cabe n="box" t="Por cada cubeta" s="Vendidas, en el carro y las que quedan" /><Tabla cab={['', 'Vendió', 'Carro', 'Queda']} f={[...l.refs.sort((a, b) => orden(a.item) - orden(b.item)).map((r) => [nombreItem(r.item), nc(r.vendio), nc(r.carro), <b>{nc(r.queda)}</b>]), ['Total', nc(l.vendidas), nc(l.carro), <b>{nc(qd)}</b>]]} /></Tar>
    <Tar><Cabe n="store" t="Dónde están las que quedan" />{qd ? <><Barra l={[[l.bodega], [l.local, 'y']]} t={qd} /><Leyenda l={[['Bodega', nc(l.bodega)], ['Local', nc(l.local), 'y']]} /></> : <p className="gris">No queda ninguna.</p>}</Tar>
    <Tar><Cabe n="cart" t="Por dónde se vendió" s={app.puede('negocio') ? `Entraron ${$m(l.plata)}` : undefined} />{canal.map(([t, n]) => <Linea key={t} t={t} v={nc(n)} n={n} max={l.vendidas || 1} />)}</Tar>
    {l.perdidas.length > 0 && <G t="Daños y picados, uno por uno"><Caja>{l.perdidas.map((x, i) => <Fila key={i} n="crack" t={`${x.huevos} ${nombreItem(x.item)}`} s={`${may(diaC(diaDe(x.en)))}, ${nombreDe(s, x.por)}. ${x.texto}`} v={<Eti c={x.tipo === 'Picados' ? 'ye' : 'al'}>{x.tipo}</Eti>} />)}</Caja></G>}
  </Paso>
}
const ORDEN = [...PESADAS.flatMap((p) => [`${p.id}.R`, `${p.id}.D`]), ...OTRAS.map((x) => x.id as string), ...SIN_PESAR.map((x) => x.id as string)]
const orden = (i: string) => ORDEN.indexOf(i)

function CerrarLote({ id }: { id: string }) {
  const { estado: s, registrar } = useDatos()
  const app = useApp()
  const [q, setQ] = useState<'busco' | 'ya'>('busco')
  const l = s.lotes[id], nom = `lote ${loteCorto(id)}`, sob = sobrantesLote(s, id), total = sob.reduce((a, x) => a + x.huevos, 0), carro = stockTotal(s, { lote: id, lugar: 'carro' as Lugar })
  const es = (i: string) => (i.startsWith('SP.') ? 'Sin pesar' : i.endsWith('.R') ? 'Rojo' : i.endsWith('.D') ? 'Decolorado' : refDe(i) === 'PIC' ? 'Picado' : 'Criollo')
  const su = (g: string | null, lu?: string) => sob.filter((x) => (!g || es(x.item) === g) && (!lu || x.lugar === lu)).reduce((a, x) => a + x.huevos, 0)
  const gr = ['Rojo', 'Decolorado', 'Criollo', 'Picado', 'Sin pesar'].filter((g) => su(g))
  if (!l?.abierto) return <Paso t={`Cerrar ${nom}`} pie={<Btn c="dos" ir="/lotes">Volver a los lotes</Btn>}><p className="nota ancho">Este lote ya está cerrado.</p></Paso>
  return <Paso t={`Cerrar ${nom}`} sub={`Desde el ${fechaL(diaDe(l.desde))}`} pie={<><Btn disabled={total > 0 && q === 'busco'} ir={() => app.confirmar({ q: `¿Cerrar el ${nom}?`, s: total ? `${cubetasTexto(total)} quedan como dañadas. Se puede reabrir durante 24 horas.` : 'Se puede reabrir durante 24 horas.', si: 'Sí, cerrar lote', aviso: `${may(nom)} cerrado`, hacer: () => { registrar('lote.cerrar', { lote: id }); app.ir('/lotes') } })}>Cerrar el lote</Btn><p className="chi">Lo puedes reabrir durante 24 horas</p></>}>
    <p className={`nota ancho ${total ? 'al' : 'ok'}`}>{total ? `Según la app quedan ${cubetasTexto(total)}. Si ya no están, al cerrar quedan como dañadas.` : 'No queda ninguna cubeta de este lote. Puedes cerrarlo.'}</p>
    {carro > 0 && <p className="nota al ancho">Hay {cubetasTexto(carro)} de este lote en el carro. Es mejor cerrar primero el viaje.</p>}
    {total > 0 && <G t="Lo que aparece"><Tar><Tabla cab={['', 'Bodega', 'Local', 'Total']} f={[...gr, null].map((g) => [g ?? 'Total', nc(su(g, 'bodega')), nc(su(g, 'local')), <b>{nc(su(g))}</b>])} /></Tar></G>}
    {total > 0 && <G t="Cuáles son"><Caja><Det a={<span className="t"><b>Ver una por una</b><small>{sob.length} renglones</small></span>}>{sob.map((x, i) => <p key={i} className="gris">{nombreItem(x.item)}, en {lugarT(x.lugar)}: <b>{cubetasTexto(x.huevos)}</b></p>)}</Det></Caja></G>}
    {total > 0 && <G t="¿Qué hacemos con ellas?"><Ops n={1} l={[{ id: 'busco', t: 'Las busco primero', s: 'No cierra todavía', i: <Ic n="search" /> }, { id: 'ya', t: 'Ya busqué, no están', s: 'Quedan como dañadas', i: <Ic n="check" /> }]} v={q} pon={setQ} /></G>}
  </Paso>
}
