// Gastos: los de la caja van aparte de los fijos, los variables y los personales. Al final suman todos.
import { useState } from 'react'
import { GastoFila, useDesdeElPrimero } from './compartidas'
import { $m, CATEGORIAS, cuando, fechaL, iconoGasto, idNuevo, may, mesSolo, pl } from './cuentas'
import { useDatos } from './datos'
import { cuentaDe, fijosDelMes, hoy, mesAnterior, mesDe, resumenGastos, sumarDias, turnoAbierto, type Banco, type Gasto as TGasto } from './motor'
import { Bancos, Barra, Btn, Cabe, Caja, Cam, Enlace, Fila, G, Hub, Ic, Linea, Listo, Mini, Minis, Monto, Nada, Num, Ops, PAGO, Paso, Pesos, Suma, Tabs, Tar, Tile, Tot, useApp } from './piezas'

const deQuien = (g: TGasto) => (cuentaDe(g) === 'personal' ? g.persona ?? '' : cuentaDe(g))
const NOMBRE: Record<string, string> = { caja: 'Gasto de la caja', fijo: 'Gasto fijo', variable: 'Gasto variable' }
const nomQ = (q: string) => NOMBRE[q] ?? `Personal de ${q}`
const porFecha = (l: TGasto[]) => [...l].sort((a, b) => b.fecha.localeCompare(a.fecha) || b.en - a.en)
// El mes que se está mirando se comparte entre las pantallas del negocio.
let mesVisto = ''

export function GastosCaja() {
  const { estado: s } = useDatos()
  const app = useApp()
  const H = hoy(), mes = mesDe(H), [ver, setVer] = useState(30)
  const todos = porFecha(s.gastos.filter((g) => !g.anulado && cuentaDe(g) === 'caja')), l = todos.filter((g) => mesDe(g.fecha) === mes), de = todos.filter((g) => g.fecha === H), antes = todos.filter((g) => g.fecha !== H)
  const cat: Record<string, number> = {}
  for (const g of l) cat[g.categoria] = (cat[g.categoria] ?? 0) + g.valor
  const cs = Object.entries(cat).sort((a, b) => b[1] - a[1])
  return <Hub id="gastos" titulo="Caja" esc={<><p className="rot">Gastos de la caja en {mesSolo(mes)}</p><Num plata v={l.reduce((a, g) => a + g.valor, 0)} /><p className="rot"><small>Salen del efectivo de la caja y se restan al cerrar</small></p><Btn c="ama" ir="/gasto/caja">Anotar gasto de la caja</Btn></>}>
    <G t="Hoy"><Caja>{de.map((g) => <GastoFila key={g.id} g={g} />)}{!de.length && <Nada>Hoy no ha salido nada de la caja</Nada>}</Caja></G>
    {antes.length > 0 && <G t="Días anteriores"><Caja>{antes.slice(0, ver).map((g) => <GastoFila key={g.id} g={g} dia />)}</Caja>{antes.length > ver && <button type="button" className="mini cen" onClick={() => setVer(ver + 50)}>Ver más</button>}</G>}
    {cs.length > 0 && <Tar><Cabe n="chart" tono="gasto" t="En qué se va la caja" s={may(mesSolo(mes))} />{cs.map(([t, n]) => <Linea key={t} t={t} v={$m(n)} n={n} max={cs[0][1]} />)}</Tar>}
    {app.puede('negocio') && <Tar><Cabe n="lock" t="Los demás gastos van aparte" s={`Fijos, variables, ${s.personas.join(' y ')}`} /><Minis><Mini ir="/negocio">Ver gastos del negocio</Mini></Minis></Tar>}
  </Hub>
}

const mesSig = (m: string) => mesDe(sumarDias(m + '-28', 5))
export function Negocio() {
  const { estado: s } = useDatos()
  const app = useApp(), actual = mesDe(hoy())
  const [mes, setM] = useState(mesVisto || actual)
  const pon = (m: string) => { mesVisto = m === actual ? '' : m; setM(m) }
  const r = resumenGastos(s, mes), an = resumenGastos(s, mesAnterior(mes)).total, dif = r.total - an, fij = fijosDelMes(s, mes), falta = fij.filter((f) => !f.pagado)
  const n = (q: string) => r.lista.filter((g) => deQuien(g) === q).length, nombres = [...new Set([...s.personas, ...Object.keys(r.porPersona)])]
  const linea = (i: Parameters<typeof Tile>[0]['n'], t: string, sub: string, v: number, ir: string, q: string) => <div key={q} className="lg"><button type="button" onClick={() => app.ir(ir)}><Tile n={i} tono={i === 'user' ? 'gente' : 'gasto'} /><span className="t"><b>{t}</b><small>{sub}</small></span><span className="v">{$m(v)}</span></button>{app.deja(`/gasto/${q}`) && <button type="button" className="suma-b" aria-label={`Anotar en ${t}`} onClick={() => app.ir(`/gasto/${q}`)}><Ic n="plus" /></button>}<Barra l={[[v]]} t={r.total} /></div>
  const puede = ['caja', 'variable'].find((q) => app.deja(`/gasto/${q}`))
  const partes: [string, number][] = [['Caja', r.caja], ['Fijos', r.fijos], ['Variables', r.variables], ...nombres.map((p): [string, number] => [p, r.porPersona[p] ?? 0])], max = Math.max(...partes.map((x) => x[1]), 1)
  return <Hub id="negocio" titulo="Caja" esc={<><div className="mes"><button type="button" className="vid" aria-label="Mes anterior" onClick={() => pon(mesAnterior(mes))}><Ic n="back" /></button><span>Todo el negocio, {mesSolo(mes)}{mes.slice(0, 4) !== actual.slice(0, 4) ? ` de ${mes.slice(0, 4)}` : ''}</span><button type="button" className="vid" disabled={mes >= actual} aria-label="Mes siguiente" onClick={() => pon(mesSig(mes))}><Ic n="right" /></button></div><Num plata v={r.total} /><p className="rot"><small>{an ? (dif ? `${$m(Math.abs(dif))} ${dif < 0 ? 'menos' : 'más'} que en ${mesSolo(mesAnterior(mes))}` : `Igual que en ${mesSolo(mesAnterior(mes))}`) : `${pl(r.lista.length, 'gasto anotado', 'gastos anotados')}`}</small></p><button type="button" className="tope vid" onClick={() => app.ir('/tope')}>{s.tope ? <><span>{r.total > s.tope ? 'Se pasaron' : 'Quedan'} <b>{$m(Math.abs(s.tope - r.total))}</b></span><span>Tope {$m(s.tope)}</span><Barra l={[[r.total]]} t={s.tope} /></> : <span>Poner un <b>tope para el mes</b></span>}</button>{puede && <Btn c="ama" ir={`/gasto/${puede}`}>Anotar un gasto</Btn>}</>}>
    <p className="solo ancho"><Ic n="lock" />Esto solo lo ven quienes tienen permiso{app.puede('negocio', 2) ? '' : '. Puedes mirar, pero no anotar ni cambiar'}</p>
    <Tar><Cabe n="caja" t="De la caja" s="Efectivo del día a día" v={<b className="cif gr2">{$m(r.caja)}</b>} />{linea('receipt', 'Caja', pl(n('caja'), 'gasto', 'gastos'), r.caja, '/gastos', 'caja')}</Tar>
    <Tar><Cabe n="store" t="De la empresa" s="No salen de la caja" v={<b className="cif gr2">{$m(r.empresa)}</b>} />{linea('calendar', 'Fijos', fij.length ? `${fij.length - falta.length} de ${fij.length} pagados` : 'Arriendo, luz, nómina…', r.fijos, '/fijos', 'fijo')}{linea('truck', 'Variables', n('variable') ? pl(n('variable'), 'gasto', 'gastos') : 'Flete, publicidad…', r.variables, '/variables', 'variable')}</Tar>
    <Tar><Cabe n="users" t={s.personas.join(' y ')} s="Lo que gastan en la casa" v={<b className="cif gr2">{$m(r.personal)}</b>} />{nombres.map((p) => linea('user', p, pl(n(p), 'gasto', 'gastos'), r.porPersona[p] ?? 0, `/personal/${p}`, p))}</Tar>
    <Tar><Cabe n="chart" tono="gasto" t="Así suma todo" />{partes.map(([t, v]) => <Linea key={t} t={t} v={$m(v)} n={v} max={max} />)}<p className="igual">Todo el negocio <b>{$m(r.total)}</b></p></Tar>
    {falta.length > 0 && <G t="Fijos por pagar" d={<Enlace ir="/fijos">Ver fijos</Enlace>}><Caja>{falta.map((f) => <Pendiente key={f.id} f={f} s="Se paga cada mes" />)}</Caja></G>}
  </Hub>
}
const Pendiente = ({ f, s, abrir }: { f: { id: string; nombre: string; valor: number }; s: string; abrir?: () => void }) => <div className="fila pen"><Tile n={iconoGasto(f.nombre)} tono="gasto" /><span className="t"><b>{f.nombre}</b><small>{s}{abrir && <>. <button type="button" className="enl2" onClick={abrir}>Cambiar</button></>}</small></span><span className="v">{$m(f.valor)}</span><Mini c="lleno" ir={`/gasto/fijo/3/${f.id}`}>Pagar</Mini></div>

/** La lista de una cuenta: fijos, variables o los de una persona. */
export function GastosDe({ q }: { q: string }) {
  const { estado: s, registrar } = useDatos()
  const app = useApp(), mes = mesVisto || mesDe(hoy())
  const l = porFecha(s.gastos.filter((g) => !g.anulado && mesDe(g.fecha) === mes && deQuien(g) === q)), total = l.reduce((a, g) => a + g.valor, 0)
  if (q === 'fijo') {
    const f = fijosDelMes(s, mes), falta = f.filter((x) => !x.pagado), otros = f.filter((x) => x.pagado)
    const cambiar = (x: (typeof f)[number]) => app.abrir(x.nombre, <EditarFijo f={x} guardar={(valor) => { registrar('fijo.guardar', { id: x.id, nombre: x.nombre, valor }); app.cerrar(); app.aviso('Guardado') }} quitar={() => app.confirmar({ q: `¿Quitar ${x.nombre}?`, s: 'Ya no sale cada mes. Lo que ya se pagó no se borra.', si: 'Sí, quitar', aviso: 'Gasto fijo quitado', hacer: () => registrar('fijo.borrar', { id: x.id }) })} />)
    return <Paso t="Gastos fijos" sub="Los que se repiten cada mes" pie={<><Tot a="Al mes" b={$m(f.reduce((a, x) => a + x.valor, 0))} /><Btn c="dos" ir="/gasto/fijo">Agregar uno fijo</Btn></>}>
      <G c="ancho" t={f.length ? `${otros.length} de ${f.length} pagados en ${mesSolo(mes)}` : undefined}><Caja>{falta.map((x) => <Pendiente key={x.id} f={x} s="Falta pagar" abrir={() => cambiar(x)} />)}{otros.map((x) => <Fila key={x.id} n={iconoGasto(x.nombre)} tono="gasto" t={x.nombre} s={`Pagado el ${fechaL(x.pagadoEl!)}`} v={$m(x.valor)} ir={() => cambiar(x)} />)}{!f.length && <Nada>Agrega el arriendo, la luz o la nómina: te recordamos cuál falta pagar.</Nada>}</Caja></G>
      {l.length > 0 && <G c="ancho" t="Pagos de este mes"><Caja>{l.map((g) => <GastoFila key={g.id} g={g} dia />)}</Caja></G>}
    </Paso>
  }
  const per = q !== 'variable'
  return <Paso t={per ? `Gastos de ${q}` : 'Gastos variables'} sub={`${per ? 'Personales' : 'De la empresa'}, en ${mesSolo(mes)}`} pie={<><Tot a="En total" b={$m(total)} /><Btn ir={`/gasto/${q}`}>Anotar un gasto</Btn></>}><G c="ancho"><Caja>{l.map((g) => <GastoFila key={g.id} g={g} dia />)}{!l.length && <Nada>No hay gastos en {mesSolo(mes)}</Nada>}</Caja></G></Paso>
}
function EditarFijo({ f, guardar, quitar }: { f: { valor: number }; guardar: (v: number) => void; quitar: () => void }) {
  const [v, setV] = useState(f.valor)
  return <><label className="cam">Cuánto se paga al mes<Pesos c="" v={v} pon={setV} que="Valor al mes" foco /></label><div className="par"><button type="button" className="btn dos" onClick={quitar}>Quitar</button><button type="button" className="btn" disabled={!v} onClick={() => guardar(v)}>Guardar</button></div></>
}

// ─── Anotar un gasto ────────────────────────────────────────────────────────

export function Gasto({ q: cual = 'caja', p, fijo }: { q?: string; p?: string; fijo?: string }) {
  const { estado: s, registrar, deshacer } = useDatos()
  const app = useApp()
  const q = app.deja(`/gasto/${cual}`) ? cual : 'caja', cj = q === 'caja', H = hoy()
  const fi = fijo ? s.fijos.find((x) => x.id === fijo) : undefined
  const [valor, setValor] = useState(fi?.valor ?? 0)
  const [cat, setCat] = useState(fi?.nombre ?? '')
  const [otra, setOtra] = useState('')
  const [nota, setNota] = useState('')
  const [pago, setPago] = useState<'efectivo' | 'transferencia'>('efectivo')
  const [banco, setBanco] = useState<Banco>('Nequi')
  const [ya, setYa] = useState(true)
  const [fecha, setFecha] = useState(H)
  const [libre, setLibre] = useState(false)
  const [hecho, setHecho] = useState<{ cids: string[]; cat: string; valor: number; q: string; fecha: string } | null>(null)
  const base = `/gasto/${q}`, lista = CATEGORIAS[(q in CATEGORIAS ? q : 'personal') as keyof typeof CATEGORIAS], nombre = cat === 'Otro' ? otra.trim() : cat, quienes = ['caja', 'fijo', 'variable', ...s.personas]
  useDesdeElPrimero(((p === '2' || p === '3') && !valor) || (p === '3' && !nombre) || (p === 'ok' && !hecho), base)
  const guardar = () => {
    const cids: string[] = []
    if (cj) cids.push(registrar('gasto.registrar', { tipo: 'caja', categoria: nombre, valor, pago: 'efectivo', deCaja: true, fecha: H, nota: nota.trim() || undefined }))
    else {
      let fijoId = fi?.id
      if (q === 'fijo' && !fijoId) {
        fijoId = s.fijos.find((x) => x.nombre.toLowerCase() === nombre.toLowerCase())?.id
        if (!fijoId) { fijoId = idNuevo('f'); registrar('fijo.guardar', { id: fijoId, nombre, valor }) }
      }
      if (q !== 'fijo' || ya) cids.push(registrar('gasto.registrar', { tipo: q === 'fijo' || q === 'variable' ? q : 'personal', categoria: nombre, ...(q === 'fijo' || q === 'variable' ? {} : { persona: q }), valor, pago, ...(pago === 'transferencia' ? { banco } : {}), deCaja: false, fecha, nota: nota.trim() || undefined, ...(fijoId ? { fijoId } : {}) }))
    }
    setHecho({ cids, cat: nombre, valor, q, fecha: cj ? H : fecha }); setValor(0); setCat(''); setOtra(''); setNota(''); setYa(true); app.ir(base + '/ok', true)
  }
  if (p === 'ok' && hecho) return <Listo t={hecho.cids.length ? 'Gasto guardado' : 'Gasto fijo agregado'} s={`${hecho.cat}, ${$m(hecho.valor)}`} pie={<><Btn ir={hecho.q === 'caja' ? '/gastos' : hecho.q === 'fijo' ? '/fijos' : '/negocio'}>Listo</Btn><Btn c="dos" ir={`/gasto/${hecho.q}`}>Anotar otro</Btn></>} deshacer={hecho.cids.length ? () => { deshacer(...hecho.cids); app.ir(hecho.q === 'caja' ? '/gastos' : '/negocio'); app.aviso('Listo, se deshizo') } : undefined}><Suma l={[['Tipo', nomQ(hecho.q)], ['Fecha', cuando(hecho.fecha)]]} /></Listo>
  if (p === '3' && !cj) return <Paso t="¿Cómo se pagó?" sub={`${nombre}, ${$m(valor)}`} n={3} de={3} pie={<Btn disabled={!valor} ir={guardar}>{q === 'fijo' && !ya ? 'Guardar gasto fijo' : 'Guardar gasto'}</Btn>}>
    {fi && <label className="cam ancho">¿Cuánto llegó este mes?<Pesos c="" v={valor} pon={setValor} que="Valor de este mes" /></label>}
    {q === 'fijo' && !fi && <G c="ancho" t="¿Ya se pagó este mes?"><Ops l={[{ id: 'si', t: 'Sí, ya' }, { id: 'no', t: 'Todavía no', s: 'Te lo recordamos' }]} v={ya ? 'si' : 'no'} pon={(x) => setYa(x === 'si')} /></G>}
    {(q !== 'fijo' || ya) && <>
      <G t="Pago"><Ops l={PAGO} v={pago} pon={setPago} /></G>
      {pago === 'efectivo' ? <div className="gru"><p className="nota">No se resta de la caja. Si salió de ahí, anótalo como gasto de la caja.</p></div> : <G t="¿De qué cuenta?"><Bancos v={banco} pon={setBanco} /></G>}
      <G c="ancho" t="¿Qué día?"><Ops n={3} l={[{ id: H, t: 'Hoy' }, { id: sumarDias(H, -1), t: 'Ayer' }, { id: 'otro', t: 'Otro día', s: libre ? cuando(fecha) : undefined }]} v={libre ? 'otro' : fecha} pon={(d) => { setLibre(d === 'otro'); if (d !== 'otro') setFecha(d) }} />{libre && <label className="cam">¿Cuál?<input type="date" max={H} value={fecha} onChange={(e) => e.target.value && setFecha(e.target.value)} /></label>}</G>
    </>}
  </Paso>
  if (p === '2') return <Paso t="¿En qué se fue?" sub={`${$m(valor)}, ${nomQ(q).toLowerCase()}`} n={2} de={cj ? 2 : 3} pie={cj ? <>{!turnoAbierto(s) && <p className="nota al">La caja está cerrada: este gasto no se va a restar hasta que la abras.</p>}<Btn disabled={!nombre} ir={guardar}>Guardar gasto</Btn></> : <Btn disabled={!nombre} ir={base + '/3'}>Seguir</Btn>}>
    <div className="ancho"><Ops l={lista.map(([i, t]) => ({ id: t, t, i: <Ic n={i} tono="gasto" /> }))} v={cat} pon={setCat} /></div>
    {cat === 'Otro' && <Cam c="ancho" t="¿En qué?" v={otra} pon={setOtra} ph="Escribe el nombre del gasto" />}
    {cj ? <p className="nota ancho">Se paga con el efectivo de la caja y se resta de lo que debe haber hoy.</p> : q === 'fijo' && <p className="nota ancho">Se repite cada mes. Te lo recordamos cuando falte pagarlo.</p>}
    <Cam c="ancho" t="Nota (opcional)" v={nota} pon={setNota} ph="Ej. tanqueada" />
  </Paso>
  return <Paso t="¿Cuánto fue?" sub={nomQ(q)} n={1} de={cj ? 2 : 3} pie={<Btn disabled={!valor} ir={base + '/2'}>Seguir</Btn>}>
    {quienes.filter((x) => app.deja(`/gasto/${x}`)).length > 1 ? <div className="ancho"><Tabs l={quienes.filter((x) => app.deja(`/gasto/${x}`)).map(may)} on={Math.max(0, quienes.filter((x) => app.deja(`/gasto/${x}`)).indexOf(q))} pon={(i) => { setCat(''); app.ir(`/gasto/${quienes.filter((x) => app.deja(`/gasto/${x}`))[i]}`, true) }} /></div> : <p className="nota ancho">Sale del efectivo de la caja.</p>}
    <Monto v={valor} pon={setValor} />
  </Paso>
}

export function Tope() {
  const { estado: s, registrar } = useDatos()
  const app = useApp()
  const [v, setV] = useState(s.tope)
  return <Paso t="Tope del mes" sub="Lo máximo que quieren gastar" pie={<Btn ir={() => { registrar('config.tope', { valor: v }); app.aviso('Tope guardado'); app.atras() }}>Guardar</Btn>}><Monto v={v} pon={setV} /><p className="gris cen ancho">Van {$m(resumenGastos(s, mesDe(hoy())).total)}. Déjalo en cero si no lo quieres usar</p></Paso>
}
