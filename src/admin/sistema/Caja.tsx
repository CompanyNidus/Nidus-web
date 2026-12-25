// Caja: se puede abrir y cerrar varias veces al día. Se cuentan billetes, monedas y cubetas,
// y queda guardado con qué billetes se quedó cada noche.
import { useState, type ReactNode } from 'react'
import { GastoFila, useAnular, useDesdeElPrimero } from './compartidas'
import { $m, BILLETES, cuando, diaC, foto, hora, may, mesSolo, nc, pl, suma } from './cuentas'
import { useDatos } from './datos'
import { Sueltos } from './piezas'
import { RetiroFila } from './Retiros'
import { BANCOS, cajaAhora, CUBETA, diaDe, diaSemana, enCaja, existencias, hoy, loteNombre, mesDe, nombreDe, nombreItem, resumenCaja, retiradoCerrada, stockTotal, sumarDias, todosRetiros, turnoAbierto, ultimoCierre, type Plata, type Turno, type Venta } from './motor'
import { Barra, Btn, Cabe, Caja as Marco, Cam, Chs, Con, Det, Enlace, Eti, Foto, G, Hub, Ic, Leyenda, Listo, Mini, Minis, Num, Ops, Paso, Pesos, sumaPlata, Suma, Tabla, Tar, Tile, Tira, Tri, useApp } from './piezas'

const difT = (d: number) => (d ? `${d > 0 ? 'Sobraron' : 'Faltaron'} ${$m(Math.abs(d))}` : 'Cuadró')
const COLORES = (h: Record<string, number>) => Object.entries(h).filter(([, n]) => n > 0)

/** Las cubetas de un conteo. Los de antes eran solo los de la tienda, no los de todo el negocio. */
const Conto = ({ h, completo }: { h: Record<string, number>; completo: boolean }) => <> y <b>{nc(suma(h))} cubetas</b>{completo ? '' : ' en la tienda'}</>

/** Un turno: con qué se abrió, con qué se cerró y qué billetes quedaron. */
function TurnoDet({ t, i, abre }: { t: Turno; i: number; abre?: boolean }) {
  const { estado: s } = useDatos()
  const c = t.cierre
  return <Det abre={abre} a={<><i className="nro">{i + 1}</i><span className="t"><b>{hora(t.en)} a {c ? hora(c.en) : t.sinCerrar ? 'sin cerrar' : 'ahora'}</b><small>Abrió {nombreDe(s, t.por)}{c ? `, cerró ${nombreDe(s, c.por)}` : ''}</small></span><span className="v">{c ? <Eti c={c.diferencia ? 'mal' : 'bien'}>{difT(c.diferencia)}</Eti> : t.sinCerrar ? <Eti c="al">No se cerró</Eti> : <Eti c="ok">Abierta</Eti>}</span></>}>
    <p className="sb">Abrió con <b>{$m(t.efectivo)}</b>{suma(t.huevos) > 0 && <Conto h={t.huevos} completo={t.completo} />}</p><Tira p={t.plata} />
    {s.retiros.filter((x) => x.turno === t.id && !x.anulado).map((x) => <p key={x.id} className="sb">{nombreDe(s, x.por)} retiró <b>{$m(x.valor)}</b> a las {hora(x.en)}, {x.motivo.toLowerCase()}</p>)}
    {c && <><p className="sb">Cerró y dejó <b>{$m(c.queda)}</b>{c.huevos && <Conto h={c.huevos} completo={c.completo} />}</p><Tira p={c.plata} />{c.sacado > 0 && <p className="gris">Se sacaron {$m(c.sacado)}.</p>}{(c.rato || c.nota) && <p className="nota">{[c.rato ? 'Se cerró por un rato' : '', c.nota].filter(Boolean).join('. ')}</p>}</>}
  </Det>
}

function VentaDet({ v }: { v: Venta }) {
  const { estado: s } = useDatos(), app = useApp(), anular = useAnular()
  return <Det a={<><Foto i={v.lineas[0]?.item ?? 'AA.R'} /><span className="t"><b>{v.lineas.map((l) => `${nc(l.huevos)} ${nombreItem(l.item)}`).join(', ')}</b><small>{hora(v.en)}, {nombreDe(s, v.por)}</small></span><span className="v">{$m(v.total)}</span></>}>
    <Eti>{v.pago === 'efectivo' ? 'Efectivo' : v.banco ?? 'Transferencia'}</Eti>
    {[...new Set(v.salidas.map((x) => x.lote))].map((l) => <Eti key={l}>{loteNombre(l)}</Eti>)}
    {v.cambio && <p className="nota">Precio cambiado: {v.cambio.razon.toLowerCase()}{v.lineas.filter((l) => l.normal).map((l) => `, ${nombreItem(l.item)} de ${$m(l.normal!)} a ${$m(l.unit ?? 0)}`)}{v.cambio.nota ? `. ${v.cambio.nota}` : ''}</p>}
    <button type="button" className="enl2" onClick={() => app.confirmar({ q: '¿Anular esta venta?', s: 'Las cubetas vuelven al inventario y el dinero sale de la caja.', si: 'Sí, anular', aviso: 'Venta anulada', hacer: () => anular(v.id) })}>Anular</button>
  </Det>
}

export function Caja() {
  const { estado: s } = useDatos()
  const app = useApp(), H = hoy()
  const c = cajaAhora(s), t = c.turno, hayN = existencias(s, 'negocio'), r = resumenCaja(s, H), turnos = s.turnos.filter((x) => x.dia === H || x === t)
  const total = r.ventasEfectivo + r.ventasTransferencia
  const veces = turnos.length > 0 && <G t={`Hoy se ha abierto ${pl(turnos.length, 'vez', 'veces')}`}><Marco>{turnos.map((x, i) => <TurnoDet key={x.id} t={x} i={i} />)}</Marco><p className="gris chic">Toca una para ver billetes y cubetas</p></G>
  const ventas = <>
    <Tar><Cabe n="chart" tono="dinero" t="Ventas de hoy" s={`${pl(r.ventas.length, 'venta', 'ventas')}, ${nc(r.cubetasVendidas * CUBETA)} cubetas`} v={<b className="cif gr2">{$m(total)}</b>} /><Barra l={[[r.ventasEfectivo], [r.ventasTransferencia, 'y']]} t={total} /><Leyenda l={[['Efectivo', $m(r.ventasEfectivo)], ['Transferencia', $m(r.ventasTransferencia), 'y']]} /><Chs l={BANCOS.map((b) => [b, $m(r.porBanco[b] ?? 0)])} /></Tar>
    {r.ventas.length > 0 && <G t="Ventas, una por una"><Marco>{[...r.ventas].reverse().map((v) => <VentaDet key={v.id} v={v} />)}</Marco></G>}
    {r.gastos.length > 0 && <G t="Gastos de la caja hoy" d={<Enlace ir="/gastos">Ver todos</Enlace>}><Marco>{[...r.gastos].reverse().map((g) => <GastoFila key={g.id} g={g} />)}</Marco></G>}
  </>
  // Con la caja abierta «Retirar» ya está entre los botones de arriba; cerrada, se saca de lo que quedó.
  const rets = todosRetiros(s).filter((x) => x.dia === H), sacado = rets.filter((x) => !x.anulado).reduce((a, x) => a + x.valor, 0)
  const retiros = (rets.length > 0 || (!t && enCaja(s) > 0)) && <Tar><Cabe n="manocoins" t="Retiros de hoy" s={rets.length ? 'Quién sacó dinero y a qué hora' : 'Nadie ha sacado dinero'} v={sacado > 0 && <b className="cif gr2">{$m(sacado)}</b>} />{rets.length > 0 && <Marco>{rets.map((x) => <RetiroFila key={x.id} x={x} />)}</Marco>}<Minis><Mini ir="/retiros">Ver todos</Mini>{enCaja(s) > 0 && <Mini c="lleno" ir="/retirar">Retirar dinero</Mini>}</Minis></Tar>
  if (!t) {
    const u = ultimoCierre(s), k = u?.cierre, menos = retiradoCerrada(s), abiertaHoy = s.turnos.some((x) => x.dia === H)
    return <Hub id="caja" titulo="Caja" arr={<Eti>Cerrada</Eti>} esc={<><p className="rot">{k ? (menos ? 'Hay en la caja' : 'Quedó en la caja') : 'La caja está cerrada'}</p><p className="num pl">{$m(enCaja(s))}</p><div className="cue-c">{k ? <><p><span>Cerró {nombreDe(s, k.por)}, {diaDe(k.en) === H ? '' : cuando(diaDe(k.en)).toLowerCase() + ', '}{hora(k.en)}</span><b>{difT(k.diferencia)}</b></p>{menos > 0 && <p><span>Se retiró después de cerrar</span><b>− {$m(menos)}</b></p>}<p><span>Cubetas en el negocio</span><b>{nc(suma(k.completo && k.huevos ? k.huevos : hayN))}</b></p></> : <p><span>Ábrela contando billetes y cubetas</span></p>}</div><Btn c="ama" ir="/abrir">{abiertaHoy ? 'Volver a abrir' : 'Abrir la caja'}</Btn></>}>
      {k?.plata && <Tar c="ancho"><Cabe n="cash" t="Billetes que quedaron" s={menos ? `Al cerrar. Después se retiraron ${$m(menos)}` : 'Para revisar cuando quieras'} /><Tira p={k.plata} /></Tar>}
      {retiros}
      {suma(hayN) > 0 && <Tar><Cabe n="box" t="Cubetas en el negocio" s="Lo que hay ahora" v={<b className="cif gr2">{nc(suma(hayN))}</b>} /><Chs l={Object.entries(hayN).map(([i, h]) => [nombreItem(i), nc(h)])} /></Tar>}
      {veces}
      {ventas}
    </Hub>
  }
  // Cómo va cada referencia desde que se abrió: todo lo que se vendió del negocio, entre o no a la caja.
  const vend: Record<string, number> = {}
  for (const v of s.ventas) if (!v.anulada && v.id > t.id && v.lugar === 'negocio') for (const l of v.lineas) vend[l.item] = (vend[l.item] ?? 0) + l.huevos
  // Si al abrir solo se contó la tienda, ese número no se puede comparar con todo el negocio: no se muestra.
  const emp = t.completo ? t.huevos : null, it = [...new Set([...Object.keys(emp ?? {}), ...Object.keys(hayN), ...Object.keys(vend)])], nv = suma(vend), otros = emp ? suma(hayN) - suma(emp) + nv : 0
  return <Hub id="caja" titulo="Caja" arr={<Eti c="ok">Abierta</Eti>} esc={<><p className="rot">Debe haber en efectivo</p><Num plata v={c.debe} /><div className="cue-c"><p><span>Abrió {nombreDe(s, t.por)}, {t.dia === H ? '' : `el ${diaC(t.dia)}, `}{hora(t.en)}</span><b>{$m(c.base)}</b></p><p><span>Ventas en efectivo</span><b>+ {$m(c.efectivo)}</b></p><p><span>Gastos de la caja</span><b>− {$m(c.gasto)}</b></p>{c.retirado > 0 && <p><span>Retiros</span><b>− {$m(c.retirado)}</b></p>}</div><Btn c="ama" ir="/cerrar">Contar y cerrar</Btn></>}>
    {t.dia !== H && <p className="nota al ancho">Esta caja está abierta desde el {diaC(t.dia)}. Ciérrala y ábrela otra vez para empezar el día.</p>}
    <div className="acc2 ancho">{([['cart', 'Vender', '/venta'], ['receipt', 'Gasto', '/gasto/caja'], ['manocoins', 'Retirar', '/retirar'], ['history', 'Historial', '/historial']] as const).filter(([, , r2]) => app.deja(r2)).map(([i, x, r2]) => <button key={x} type="button" onClick={() => app.ir(r2)}><Tile n={i} />{x}</button>)}</div>
    <Tar><Cabe n="box" t="Cubetas en el negocio" s={emp ? `Empezó con ${nc(suma(emp))}, se vendieron ${nc(nv)}` : `Se vendieron ${nc(nv)} desde que se abrió`} v={<b className="cif gr2">{nc(suma(hayN))}</b>} />{it.length ? <Tabla cab={['', ...(emp ? ['Empezó'] : []), 'Vendió', 'Hay']} f={it.map((i) => [nombreItem(i), ...(emp ? [nc(emp[i] ?? 0)] : []), vend[i] ? <b className="re">{nc(vend[i])}</b> : '0', <b>{nc(hayN[i] ?? 0)}</b>])} /> : <p className="gris">No hay cubetas en el negocio.</p>}{Math.abs(otros) >= 1 && <p className="gris chic">{otros > 0 ? 'Hay más' : 'Hay menos'} por lo que llegó, lo que salió o volvió en el carro y lo dañado.</p>}</Tar>
    {retiros}
    {veces}
    {ventas}
  </Hub>
}

// ─── Contar ─────────────────────────────────────────────────────────────────

type Conteo = { b: Record<string, number>; l: { t: string; v: number }[] }
const VACIO: Conteo = { b: {}, l: [{ t: '', v: 0 }] }
const aPlata = (c: Conteo): Plata => ({ b: Object.fromEntries(Object.entries(c.b).filter(([, n]) => n > 0)), m: c.l.reduce((a, x) => a + x.v, 0), ml: c.l.filter((x) => x.v) })

function ContarPlata({ c, pon }: { c: Conteo; pon: (c: Conteo) => void }) {
  const mon = (i: number, x: Partial<{ t: string; v: number }>) => pon({ ...c, l: c.l.map((y, k) => (k === i ? { ...y, ...x } : y)) })
  return <>
    <G t="Billetes"><div className="caja cb">{BILLETES.map(([b, img]) => { const n = c.b[b] ?? 0; return <div key={b} className={`fila ${n ? 'con-n' : ''}`}><img className="bi" src={img} alt={`Billete de ${$m(b)}`} /><span className="t"><b>{$m(b)}</b><small>{n ? `= ${$m(n * b)}` : 'Ninguno'}</small></span><Con v={n} pon={(x) => pon({ ...c, b: { ...c.b, [b]: x } })} que={`Billetes de ${$m(b)}`} /></div> })}</div></G>
    <G t="Monedas"><Marco>{c.l.map((x, i) => <div key={i} className="fila fm"><i className="mon"><Ic n="coins" /></i><input className="mt" value={x.t} placeholder="De $ 500" aria-label="Cuáles monedas" onChange={(e) => mon(i, { t: e.target.value })} /><Pesos c="vl mv" v={x.v} pon={(v) => mon(i, { v })} que="Cuánto suman" /><button type="button" className="qui" aria-label="Quitar este recuadro" onClick={() => pon({ ...c, l: c.l.length > 1 ? c.l.filter((_, k) => k !== i) : VACIO.l })}><Ic n="trash" /></button></div>)}</Marco><button type="button" className="mini cen" onClick={() => pon({ ...c, l: [...c.l, { t: '', v: 0 }] })}><Ic n="plus" />Agregar otro recuadro de monedas</button></G>
  </>
}

/** Se pone verde cuando cuadra y rojo cuando no, mientras se escribe. */
function Cuadro({ debe, va, vacio, f, texto }: { debe: number; va: number; vacio?: boolean; f: (n: number) => string; texto: ReactNode }) {
  const d = va - debe, una = f(Math.abs(d)) === '1'
  return <div className={`cuad ${vacio ? '' : d ? 'mal' : 'bien'}`} role="status"><span className="cu-i"><Ic n={vacio ? 'cash' : d ? 'x' : 'check'} /></span><span className="t"><b>{vacio ? 'Empieza a contar' : d ? `${d > 0 ? 'Sobra' : 'Falta'}${una ? '' : 'n'} ${f(Math.abs(d))}` : 'Cuadra'}</b><small>{texto}</small></span><strong>{f(va)}</strong></div>
}

/** Cubetas de todo el negocio: viene lleno con lo que dice la app y se cambia solo lo que no coincida. */
function ContarCubetas({ debe, v, pon }: { debe: Record<string, number>; v: Record<string, number>; pon: (v: Record<string, number>) => void }) {
  const { estado: s } = useDatos()
  const l = COLORES(debe), carro = stockTotal(s, { lugar: 'carro' })
  return <G c="ancho" t="Cuenta todo lo que hay en el negocio">{carro > 0 && <p className="nota">Lo del carro no se cuenta aquí: van {nc(carro)}.</p>}<Marco>{l.map(([i, n]) => { const h = v[i] ?? n, d = h - n, cu = Math.floor(h / CUBETA), su = h % CUBETA; return <div key={i} className={`fila con-n ${d ? 'malf' : ''}`}><img src={foto(i)} alt="" /><span className="t"><b>{nombreItem(i)}</b><small>Debe haber {nc(n)}{d ? `, ${d > 0 ? 'sobra' : 'falta'}${nc(Math.abs(d)) === '1' ? '' : 'n'} ${nc(Math.abs(d))}` : ''}</small>{(n % CUBETA > 0 || su > 0) && <Sueltos v={su} pon={(x) => pon({ ...v, [i]: cu * CUBETA + x })} que={nombreItem(i)} />}</span><Con v={cu} pon={(x) => pon({ ...v, [i]: x * CUBETA + su })} que={nombreItem(i)} /></div> })}{!l.length && <div className="fila"><span className="t"><b>No hay cubetas en el negocio</b><small>Según la app. Puedes seguir.</small></span></div>}</Marco></G>
}
const contado = (debe: Record<string, number>, v: Record<string, number>) => Object.fromEntries(COLORES(debe).map(([i, n]) => [i, v[i] ?? n]))

// ─── Abrir ──────────────────────────────────────────────────────────────────

export function Abrir({ p }: { p?: string }) {
  const { estado: s, registrar } = useDatos()
  const app = useApp()
  const [c, setC] = useState<Conteo>(VACIO)
  const [v, setV] = useState<Record<string, number>>({})
  const [toco, setToco] = useState(false)
  const u = ultimoCierre(s)?.cierre, menos = retiradoCerrada(s), habia = enCaja(s), pl2 = aPlata(c), va = sumaPlata(pl2), hayN = existencias(s, 'negocio'), hs = contado(hayN, v)
  useDesdeElPrimero(p === '2' && !toco, '/abrir')
  if (turnoAbierto(s)) return <Paso t="Abrir la caja" pie={<Btn ir="/caja">Ver la caja</Btn>}><p className="nota ancho">La caja ya está abierta.</p></Paso>
  if (p === '2') return <Paso t="Cuenta las cubetas" sub="Con cuántas empieza el negocio" n={2} de={2} uno pie={<><Cuadro debe={suma(hayN)} va={suma(hs)} f={nc} texto={`Debe haber ${nc(suma(hayN))}`} /><Btn ir={() => { registrar('caja.abrir', { fecha: hoy(), efectivo: va, plata: pl2, huevos: hs, cuenta: 'negocio' }); app.aviso('Caja abierta'); app.ir('/caja') }}>Abrir la caja</Btn></>}>
    <ContarCubetas debe={hayN} v={v} pon={setV} />
    {suma(hs) !== suma(hayN) && <p className="nota al ancho">Queda anotado como lo contaste. Si se quebraron, regístralos en «Dañados» para que el inventario cuadre.</p>}
  </Paso>
  return <Paso t="Abrir la caja" sub="Cuenta los billetes antes de vender" n={1} de={2} pie={<>{u ? <Cuadro debe={habia} va={va} vacio={!va && habia > 0} f={$m} texto={`Debe haber ${$m(habia)}`} /> : <div className="tot"><span>Empieza con</span><b>{$m(va)}</b></div>}<Btn ir={() => { setToco(true); app.ir('/abrir/2') }}>Seguir con las cubetas</Btn></>}>
    {u && <Tar c="ancho"><Cabe n="moon" t="Así quedó la última vez" s={menos ? `${$m(u.queda)}. Después se retiraron ${$m(menos)}` : $m(u.queda)} v={u.plata && !menos && <Mini c="lleno" ir={() => setC({ b: { ...u.plata!.b }, l: u.plata!.ml?.length ? u.plata!.ml.map((x) => ({ ...x })) : [{ t: '', v: u.plata!.m }] })}>Está igual</Mini>} />{u.plata ? <Tira p={u.plata} /> : <p className="gris">Ese cierre no guardó cuáles billetes quedaron.</p>}</Tar>}
    <ContarPlata c={c} pon={setC} />
  </Paso>
}

// ─── Cerrar ─────────────────────────────────────────────────────────────────

export function Cerrar({ p }: { p?: string }) {
  const { estado: s, registrar, deshacer } = useDatos()
  const app = useApp()
  const [c, setC] = useState<Conteo>(VACIO)
  const [v, setV] = useState<Record<string, number>>({})
  const [saca, setSaca] = useState<Record<string, number>>({})
  const [rato, setRato] = useState(false)
  const [nota, setNota] = useState('')
  const [toco, setToco] = useState(false)
  const [hecho, setHecho] = useState<{ cid: string; queda: Plata; h: number; saco: number; rato: boolean; ventas: number } | null>(null)
  const ca = cajaAhora(s), hayN = existencias(s, 'negocio')
  useDesdeElPrimero(((p === '2' || p === '3') && !toco) || (p === 'ok' && !hecho), '/cerrar')
  if (p === 'ok' && hecho) return <Listo t="Caja cerrada" s={hecho.rato ? 'La puedes volver a abrir cuando quieras' : `Mañana empiezas con ${$m(sumaPlata(hecho.queda))}`} pie={<Btn ir="/caja">Listo</Btn>} deshacer={() => { deshacer(hecho.cid); app.ir('/caja'); app.aviso('Listo, sigue abierta') }}>
    <Tar><Cabe n="cash" t="Quedó en la caja" s={$m(sumaPlata(hecho.queda))} /><Tira p={hecho.queda} /></Tar>
    <Suma l={[['Cubetas en el negocio', nc(hecho.h)], ['Se sacó', $m(hecho.saco)], ['Ventas de hoy', $m(hecho.ventas)]]} />
  </Listo>
  if (!ca.turno) return <Paso t="Cerrar la caja" pie={<Btn ir="/abrir">Abrir la caja</Btn>}><p className="nota ancho">La caja ya está cerrada.</p></Paso>
  const pla = aPlata(c), va = sumaPlata(pla), hs = contado(hayN, v), nh = suma(hs), dh = nh - suma(hayN), d = va - ca.debe
  if (p === '2') return <Paso t="Cuenta las cubetas" sub="Cambia solo las que no coincidan" n={2} de={3} uno pie={<><Cuadro debe={suma(hayN)} va={nh} f={nc} texto={`Debe haber ${nc(suma(hayN))}`} /><Btn ir="/cerrar/3">Seguir</Btn></>}><ContarCubetas debe={hayN} v={v} pon={setV} /></Paso>
  if (p === '3') {
    const saco = rato ? 0 : Object.entries(saca).reduce((a, [b, n]) => a + Number(b) * n, 0), queda: Plata = rato ? pla : { ...pla, b: Object.fromEntries(Object.entries(pla.b).map(([b, n]) => [b, n - (saca[b] ?? 0)]).filter(([, n]) => (n as number) > 0)) }
    const res = (n: number, f: (x: number) => string) => (n ? `${n > 0 ? 'Sobra' : 'Falta'}${f(Math.abs(n)) === '1' ? '' : 'n'} ${f(Math.abs(n))}` : 'Cuadró')
    const cerrar = () => {
      const r = resumenCaja(s, hoy())
      const cid = registrar('caja.cerrar', { fecha: ca.turno!.dia, contado: va, esperado: ca.debe, billetes: pla.b, monedas: pla.m, quedaManana: sumaPlata(queda), plata: queda, huevos: hs, huevosDebe: suma(hayN), cuenta: 'negocio', rato, nota: nota.trim() || undefined })
      setHecho({ cid, queda, h: nh, saco, rato, ventas: r.ventasEfectivo + r.ventasTransferencia }); app.ir('/cerrar/ok', true)
    }
    return <Paso t="Cerrar la caja" sub={d || dh ? 'Puedes cerrar así y dejar una nota' : 'Todo cuadró'} n={3} de={3} pie={<><Btn ir={cerrar}>Cerrar la caja</Btn><p className="chi">Queda a tu nombre, con la hora</p></>}>
      <div className="par ancho"><div className={`rsu ${d ? 'mal' : 'bien'}`}><Ic n={d ? 'x' : 'check'} /><small>Dinero</small><b>{res(d, $m)}</b><span>Contaste {$m(va)}</span></div><div className={`rsu ${dh ? 'mal' : 'bien'}`}><Ic n={dh ? 'x' : 'check'} /><small>Cubetas</small><b>{res(dh, nc)}</b><span>Contaste {nc(nh)}</span></div></div>
      <G c="ancho" t="¿Hasta cuándo se cierra?"><Ops l={[{ id: 'no', t: 'Hasta mañana', s: 'Cierre del día', i: <Ic n="moon" /> }, { id: 'si', t: 'Por un rato', s: 'Se abre más tarde', i: <Ic n="clock" /> }]} v={rato ? 'si' : 'no'} pon={(x) => setRato(x === 'si')} /></G>
      {rato ? <p className="nota ancho">El dinero se queda en la caja. Cuando vuelvas, la abres otra vez y sigues vendiendo.</p> : Object.keys(pla.b).length > 0 && <G c="ancho" t="¿Qué billetes sacas?"><Marco>{BILLETES.filter(([b]) => pla.b[b]).map(([b, img]) => <div key={b} className={`fila ${saca[b] ? 'con-n' : ''}`}><img className="bi" src={img} alt={`Billete de ${$m(b)}`} /><span className="t"><b>{$m(b)}</b><small>Hay {pla.b[b]}</small></span><Con v={saca[b] ?? 0} max={pla.b[b]} pon={(n) => setSaca({ ...saca, [b]: Math.min(n, pla.b[b]) })} que={`Sacar billetes de ${$m(b)}`} /></div>)}</Marco></G>}
      <Tar c="ancho"><Cabe n="cash" t="Queda en la caja" s={saco ? `Sacas ${$m(saco)}` : 'No sacas nada'} v={<b className="cif gr2">{$m(sumaPlata(queda))}</b>} /><Tira p={queda} /></Tar>
      {(d !== 0 || dh !== 0) && <Cam c="ancho" t="¿Qué pasó? (opcional)" v={nota} pon={setNota} ph="Ej. se dieron mal unas vueltas" />}
    </Paso>
  }
  return <Paso t="Cuenta el dinero" sub="Billetes y monedas que hay ahora" n={1} de={3} pie={<><Cuadro debe={ca.debe} va={va} vacio={!va && ca.debe !== 0} f={$m} texto={`Debe haber ${$m(ca.debe)}`} /><Btn ir={() => { setToco(true); setSaca({}); app.ir('/cerrar/2') }}>Seguir con las cubetas</Btn></>}><ContarPlata c={c} pon={setC} /></Paso>
}

// ─── Días anteriores ────────────────────────────────────────────────────────

export function CajaDias() {
  const { estado: s } = useDatos()
  const [ver, setVer] = useState(14)
  const H = hoy(), lunes = sumarDias(H, -((diaSemana(H) + 6) % 7)), sem = Array.from({ length: 7 }, (_, i) => sumarDias(lunes, i))
  const vende = (d: string) => { const r = resumenCaja(s, d); return r.ventasEfectivo + r.ventasTransferencia }
  const vs = sem.map(vende), max = Math.max(...vs, 1), mes = mesDe(H)
  const cer = s.turnos.filter((t) => t.cierre && mesDe(t.dia) === mes), mal = cer.filter((t) => t.cierre!.diferencia).length
  const dias = [...new Set([...s.turnos.map((t) => t.dia), ...s.ventas.filter((v) => v.enCaja && !v.anulada).map((v) => v.dia)])].filter((d) => d < H).sort().reverse()
  return <Hub id="cajadias" titulo="Caja" esc={<><p className="rot">Vendido esta semana</p><Num plata v={vs.reduce((a, b) => a + b, 0)} /><div className="bars cla" role="img" aria-label="Ventas por día">{sem.map((d, i) => <span key={d} className={d === H ? 'h' : ''}><em>{vs[i] ? Math.round(vs[i] / 1000).toLocaleString('es-CO') : ''}</em><i style={{ height: `${(vs[i] / max) * 62}%` }} />{d === H ? 'Hoy' : 'LMMJVSD'[i]}</span>)}</div><p className="rot"><small>En miles de pesos</small></p></>}>
    <Tar><Cabe n="check" t={`Cómo ha cerrado en ${mesSolo(mes)}`} /><Tri c="dos" l={[{ n: cer.length - mal, t: 'Cuadrados' }, { n: mal, t: 'Con diferencia' }]} /></Tar>
    <G c="ancho" t="Día por día">{dias.length ? <Marco>{dias.slice(0, ver).map((d, i) => { const r = resumenCaja(s, d), ts = s.turnos.filter((t) => t.dia === d), u = [...ts].reverse().find((t) => t.cierre), k = u?.cierre, dif = ts.reduce((a, t) => a + (t.cierre?.diferencia ?? 0), 0)
      return <Det key={d} abre={!i} a={<><span className="t"><b>{may(diaC(d))}</b><small>{k ? `Cerró ${nombreDe(s, k.por)}, ${hora(k.en)}` : 'No se cerró'}</small></span><span className="v">{$m(r.ventasEfectivo + r.ventasTransferencia)}{k && <Eti c={dif ? 'mal' : 'bien'}>{difT(dif)}</Eti>}</span></>}>
        <Tabla c="cen" cab={['Ventas', 'Gastos', 'Cubetas']} f={[[$m(r.ventasEfectivo + r.ventasTransferencia), $m(r.gastosEfectivo), nc(r.cubetasVendidas * CUBETA)]]} />
        <Leyenda l={[['Efectivo', $m(r.ventasEfectivo)], ['Transferencia', $m(r.ventasTransferencia), 'y']]} />
        {todosRetiros(s).filter((x) => x.dia === d && !x.anulado).map((x) => <p key={x.id} className="sb">{nombreDe(s, x.por)} {x.alCerrar ? 'sacó' : 'retiró'} <b>{$m(x.valor)}</b> a las {hora(x.en)}, {x.alCerrar ? 'al cerrar' : x.motivo.toLowerCase()}</p>)}
        {k && <><p className="sb">Esa noche quedaron <b>{$m(k.queda)}</b>{k.huevos && <Conto h={k.huevos} completo={k.completo} />}</p>{k.plata ? <Tira p={k.plata} /> : <p className="gris chic">Ese cierre no guardó cuáles billetes quedaron.</p>}{k.nota && <p className="nota">{k.nota}</p>}</>}
        {ts.length > 1 && <p className="gris">Ese día se abrió {ts.length} veces: {ts.map((t) => `${hora(t.en)} (${nombreDe(s, t.por)})`).join(', ')}.</p>}
      </Det> })}</Marco> : <p className="nota">Aquí van quedando los días a medida que cierres la caja.</p>}{dias.length > ver && <button type="button" className="mini cen" onClick={() => setVer(ver + 30)}>Ver más</button>}</G>
  </Hub>
}
