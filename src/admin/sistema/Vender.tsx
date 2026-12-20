// Ventas: en la tienda (tocar la foto y cobrar) y por mayor.
import { useState, useSyncExternalStore } from 'react'
import { useDesdeElPrimero } from './compartidas'
import { $m, cub, direccionDe, MAYOR, nc, nombreRef, precioDetal, precioMayor, promoDe, suma, totalDetal, useCatalogo } from './cuentas'
import { useDatos } from './datos'
import { FilaCuenta } from './Huevos'
import { CUBETA, existencias, hay, loteNombre, moneda, nombreItem, refDe, turnoAbierto, type Banco, type Linea } from './motor'
import { Bancos, Btn, Cabe, Caja, Cam, Con, Eti, Fila, Foto, G, Ic, Ini, Listo, LUGARES, Mas, Nada, NotaPasa, Ops, Ovo, PAGO, Paso, Pesos, sePasa, Suma, Sw, Tabs, Tar, Tot, useApp } from './piezas'

// ─── La venta en curso ──────────────────────────────────────────────────────
// Vive fuera de la pantalla: si la persona va a mirar otra cosa, la cuenta sigue ahí.

type Curso = { /** Huevos de cada artículo. */ v: Record<string, number>; /** Precio por cubeta cambiado. */ o: Record<string, number>; raz: string; nota: string }
const NUEVA: Curso = { v: {}, o: {}, raz: '', nota: '' }
let curso = NUEVA
const oyen = new Set<() => void>()
const poner = (c: Partial<Curso>) => { curso = { ...curso, ...c }; oyen.forEach((f) => f()) }
const useCurso = () => useSyncExternalStore((f) => { oyen.add(f); return () => { oyen.delete(f) } }, () => curso, () => curso)

const RAZONES = ['Cliente frecuente', 'Cubeta incompleta', 'Promoción del día', 'Otra razón']
const REFS: [string[], string[]] = [['AA', 'EX', 'JU', 'A', 'B'], ['AA', 'A', 'B', 'EX', 'JU']]

export function Venta({ p }: { p?: string }) {
  const { estado: s, registrar, deshacer } = useDatos()
  const app = useApp(), cat = useCatalogo(), c = useCurso()
  const [g, setG] = useState(0)
  const [pago, setPago] = useState<'efectivo' | 'transferencia'>('efectivo')
  const [banco, setBanco] = useState<Banco>('Nequi')
  const [da, setDa] = useState(0)
  const [cid, setCid] = useState('')
  const ex = existencias(s, 'local'), abierta = !!turnoAbierto(s)

  const lista = (i: string) => precioDetal(i, cat, s)
  const unidad = (i: string) => c.o[i] ?? lista(i)
  const valor = (i: string) => (c.o[i] != null ? Math.round((c.o[i] * c.v[i]) / CUBETA) : totalDetal(i, c.v[i] / CUBETA, cat, s))
  const items = Object.keys(c.v), n = suma(c.v), total = items.reduce((a, i) => a + valor(i), 0)
  const cambiados = items.filter((i) => c.o[i] != null && lista(i) > 0 && c.o[i] !== lista(i)), sinPrecio = items.find((i) => !unidad(i))
  const pon = (i: string, h: number) => { const v = { ...c.v }, o = { ...c.o }; if (h > 0) v[i] = h; else { delete v[i]; delete o[i] } poner({ v, o }) }

  useDesdeElPrimero((p === 'cobrar' && !items.length) || (p === 'ok' && !cid), '/venta')

  if (p === 'ok' && cid) {
    const v = s.ventas.find((x) => x.id === s.porCid[cid])
    return <Listo t="Venta guardada" s="Quedó a tu nombre, con la hora" pie={<><Btn ir="/venta">Otra venta</Btn><Btn c="dos" ir="/caja">Ver la caja</Btn></>} deshacer={() => { deshacer(cid); app.ir('/venta'); app.aviso('Listo, se deshizo') }}>
      {v && <Suma l={[...v.lineas.map((l): [string, string] => [`${nc(l.huevos)} ${nombreItem(l.item)}`, $m(l.total)]), ['Se descontó del', `Local, ${[...new Set(v.salidas.map((x) => loteNombre(x.lote).toLowerCase()))].join(' y ')}`], ['Entró a', v.pago === 'efectivo' ? (v.turno ? 'La caja de hoy' : 'Efectivo, con la caja cerrada') : v.banco ?? 'Transferencia']]} r={['Total', $m(v.total)]} />}
    </Listo>
  }

  if (p === 'cobrar') {
    const billetes = [...new Set([...[10000, 20000, 50000, 100000].filter((b) => b > total).slice(0, 2), Math.ceil(total / 50000) * 50000, Math.ceil(total / 100000) * 100000])].filter((b) => b > total).sort((a, b) => a - b).slice(0, 2)
    const falta = cambiados.length > 0 && !c.raz, vuelve = (da || total) - total
    const guardar = () => {
      const lineas: Linea[] = items.map((i) => ({ item: i, huevos: c.v[i], unit: unidad(i), total: valor(i), ...(cambiados.includes(i) ? { normal: lista(i) } : {}) }))
      setCid(registrar('venta.registrar', { tipo: 'tienda', lugar: 'local', lineas, total, pago, ...(pago === 'transferencia' ? { banco } : {}), enCaja: true, ...(cambiados.length ? { cambio: { razon: c.raz, nota: c.nota.trim() || undefined } } : {}) }))
      poner(NUEVA); setDa(0); setPago('efectivo'); app.ir('/venta/ok', true)
    }
    return <Paso t={<>Cobrar {$m(total)}</>} sub="Venta en la tienda" pie={<><NotaPasa v={c.v} hay={ex} /><Btn disabled={!n || falta || !!sinPrecio || !!sePasa(c.v, ex)} ir={guardar}>{sinPrecio ? `Falta el precio de ${nombreItem(sinPrecio)}` : falta ? 'Falta la razón del precio' : 'Guardar venta'}</Btn><p className="chi">Queda a tu nombre{abierta ? ' y suma en la caja' : ''}</p></>}>
      <G c="ancho" t="La cuenta" d={<button type="button" onClick={() => app.ir('/venta')}>Agregar más</button>}><Caja>{items.map((i) => { const otro = c.o[i] != null || !lista(i), pr = promoDe(i, cat, s), conP = !otro && pr && c.v[i] >= pr.qty * CUBETA, su = c.v[i] % CUBETA
        return <div key={i} className="fila con-n"><Foto i={i} /><span className="t"><b>{nombreItem(i)}</b><small>{otro ? (lista(i) ? 'Precio cambiado' : 'No tiene precio: escríbelo') : conP ? `${pr.qty} por ${$m(pr.total)}` : `${$m(lista(i))} cada una`}{su ? `, con ${su} sueltos` : ''}</small>{!otro && <button type="button" className="cpre" onClick={() => poner({ o: { ...c.o, [i]: lista(i) } })}>Cambiar precio</button>}</span><Con v={Math.ceil(c.v[i] / CUBETA)} pon={(x) => pon(i, x * CUBETA)} que={nombreItem(i)} />{otro && <div className="ov"><label>Cada cubeta a<Pesos v={c.o[i] ?? 0} pon={(x) => poner({ o: { ...c.o, [i]: x } })} que={`Precio de ${nombreItem(i)}`} foco /></label>{lista(i) > 0 && <button type="button" onClick={() => { const o = { ...c.o }; delete o[i]; poner({ o }) }}>Volver al normal</button>}</div>}</div> })}{!items.length && <Nada>No hay nada en la cuenta</Nada>}</Caja></G>
      {cambiados.length > 0 && <Tar c="ancho"><Cabe n="tag" t="¿Por qué cambió el precio?" s="Queda guardado con tu nombre" /><Ops l={RAZONES.map((r) => ({ id: r, t: r }))} v={c.raz} pon={(raz) => poner({ raz })} /><Cam t="Explícalo (opcional)" v={c.nota} pon={(nota) => poner({ nota })} ph="Ej. le faltaban dos huevos" /></Tar>}
      <Sueltas v={c.v} pon={pon} />
      <G t="¿Cómo paga?"><Ops l={PAGO} v={pago} pon={setPago} /></G>
      {pago === 'efectivo' ? <G c="ancho" t="¿Con cuánto paga?"><Ops n={3} l={[{ id: '0', t: 'Exacto' }, ...billetes.map((b) => ({ id: String(b), t: $m(b) }))]} v={String(da)} pon={(x) => setDa(Number(x))} /><label className="otro">Otro valor<Pesos c="" v={da && !billetes.includes(da) ? da : 0} pon={setDa} que="Otro valor" /></label><p className={`nota vue ${vuelve < 0 ? 'al' : 'ok'}`}><span>{vuelve < 0 ? 'Falta' : 'Devuelves'}</span><b>{$m(Math.abs(vuelve))}</b></p></G>
        : <G c="ancho" t="¿A qué cuenta llegó?"><Bancos v={banco} pon={setBanco} /></G>}
      {!abierta && <p className="nota al ancho">La caja está cerrada. Puedes vender igual, pero esta venta no sale en el conteo hasta que la abras.</p>}
    </Paso>
  }

  const grupos = [[...REFS[0].map((r) => r + '.R'), 'CM'], REFS[1].filter((r) => !/EX|JU/.test(r) || ex[r + '.D'] > 0).map((r) => r + '.D'), ['CM', 'CG', 'PIC', 'CP']]
  return <div className="pan vd"><header className="banda"><div className="arr"><h2>Vender</h2>{items.length > 0 && <button type="button" className="red vid" onClick={() => poner(NUEVA)}>Vaciar</button>}<Mas /></div><Tabs l={['Tienda', 'Por mayor', 'Domicilio']} on={0} pon={(i) => i && app.ir(i === 1 ? '/mayor' : '/domicilio/nuevo')} /></header>
    <div className="cue"><Tabs l={[<><Ovo />Rojo</>, <><Ovo d />Decolorado</>, 'Criollo, picado']} on={g} pon={setG} />
      <div className="vit">{grupos[g].map((i) => { const h = ex[i] ?? 0, v = c.v[i] ?? 0, pr = promoDe(i, cat, s), k = nombreRef(i) + (g === 1 ? ' decolorado' : '')
        return <div key={i} data-k={k} data-n={Math.ceil(v / CUBETA)}><button type="button" className="pro" disabled={!h} onClick={() => { const q = Math.min(CUBETA, h - v); if (q > 0) pon(i, v + q); else app.aviso(`Solo hay ${cub(h)} en el local`) }}><Foto i={i} />{pr && h > 0 && <em className="pro-m">{pr.qty} por {$m(pr.total)}</em>}<b>{nombreRef(i)}</b><small className="pre-p">{lista(i) ? $m(lista(i)) : 'Falta el precio'}</small><small className={`hay ${h && h < 4 * CUBETA ? 'po' : ''}`}>{h ? `hay ${nc(h)}` : 'Agotado'}</small></button><div className="cu"><button type="button" aria-label={`Quitar una de ${k}`} onClick={() => pon(i, v - (v % CUBETA || CUBETA))}><Ic n="minus" /></button><span key={v} className={v ? 'late' : ''}>{nc(v)}</span></div></div> })}</div>
    </div>
    <div className={`dock ${n ? '' : 'vacio'}`}><ul id="lin"><li className="tit">Esta venta</li>{items.map((i) => { const pr = promoDe(i, cat, s); return <li key={i}><span>{nc(c.v[i])} {nombreItem(i)}{c.o[i] == null && pr && c.v[i] >= pr.qty * CUBETA && <small>Con promoción</small>}</span><span>{unidad(i) ? $m(valor(i)) : 'Sin precio'}</span></li> })}{!n && <li>Toca una foto para sumar</li>}</ul><p className="res"><span>{cub(n)}</span><b>{$m(total)}</b></p><button type="button" className="btn" disabled={!n} onClick={() => app.ir('/venta/cobrar')}>Cobrar</button></div>
  </div>
}

/** Vender huevos sueltos es raro: se abre solo si hace falta. */
function Sueltas({ v, pon }: { v: Record<string, number>; pon: (i: string, h: number) => void }) {
  const [ver, setVer] = useState(false)
  if (!ver) return <div className="gru cen ancho"><button type="button" className="enl2" onClick={() => setVer(true)}>Vender huevos sueltos</button></div>
  return <G c="ancho" t="Cubetas y huevos sueltos"><Caja>{Object.keys(v).map((i) => <FilaCuenta key={i} item={i} t={nombreItem(i)} v={v[i]} pon={(h) => pon(i, h)} />)}</Caja></G>
}

// ─── Por mayor ──────────────────────────────────────────────────────────────

export function Mayor({ p }: { p?: string }) {
  const { estado: s, registrar, deshacer } = useDatos()
  const app = useApp()
  const [cli, setCli] = useState('')
  const [b, setB] = useState('')
  const [v, setV] = useState<Record<string, number>>({})
  const [f, setF] = useState({ lugar: 'bodega' as 'bodega' | 'local', pago: 'transferencia' as 'efectivo' | 'transferencia', banco: 'Nequi' as Banco, enCaja: true, otro: 0, nota: '' })
  const [cid, setCid] = useState('')
  const c = s.clientes[cli]
  useDesdeElPrimero((!!p && p !== 'ok' && !c) || (p === '3' && !suma(v)) || (p === 'ok' && !cid), '/mayor')
  const todo = (i: string) => hay(s, i, 'bodega') + hay(s, i, 'local')
  const precio = (i: string) => precioMayor(refDe(i), c, s)
  const items = Object.keys(v), n = suma(v), bruto = items.map((i) => Math.round((precio(i) * v[i]) / CUBETA)), lista = bruto.reduce((a, x) => a + x, 0), total = f.otro || lista
  if (p === 'ok' && cid) {
    const x = s.ventas.find((y) => y.id === s.porCid[cid])
    return <Listo t="Venta guardada" s={s.clientes[x?.clienteId ?? '']?.nombre ?? 'Por mayor'} pie={<><Btn ir="/venta">Listo</Btn><Btn c="dos" ir="/mayor">Otra por mayor</Btn></>} deshacer={() => { deshacer(cid); app.ir('/venta'); app.aviso('Listo, se deshizo') }}>{x && <Suma l={[...x.lineas.map((l): [string, string] => [`${nc(l.huevos)} ${nombreItem(l.item)}`, $m(l.total)]), ['Salieron de', x.lugar === 'local' ? 'El local' : 'La bodega'], ['Pagó con', x.pago === 'efectivo' ? (x.enCaja ? 'Efectivo, en la caja' : 'Efectivo, fuera de la caja') : x.banco ?? 'Transferencia']]} r={['Total', $m(x.total)]} />}</Listo>
  }
  if (p === '2' && c) {
    const filas = [...MAYOR.flatMap((k) => (k.startsWith('SP.') ? [k] : [k + '.R', k + '.D'])).filter((i) => !i.endsWith('.D') || todo(i) > 0), ...(c.extraJumbo ? ['XJ.R'] : [])], ex = Object.fromEntries(filas.map((i) => [i, todo(i)]))
    return <Paso t="¿Qué lleva?" sub={`${c.nombre}${Object.keys(c.precios ?? {}).length ? ', con sus precios' : ''}`} n={2} de={3} uno pie={<><NotaPasa v={v} hay={ex} /><Tot a={cub(n)} b={$m(lista)} /><Btn disabled={!n || !!sePasa(v, ex)} ir={() => { const alcanza = (l: 'bodega' | 'local') => items.every((i) => hay(s, i, l) >= v[i]); setF({ ...f, otro: 0, lugar: !alcanza('bodega') && alcanza('local') ? 'local' : 'bodega' }); app.ir('/mayor/3') }}>Cobrar</Btn></>}>
      <G c="ancho"><Caja>{filas.map((i) => { const q = v[i] ?? 0; return <div key={i} className={`fila ${q ? 'con-n' : ''}`}><Foto i={i} /><span className="t"><b>{i.endsWith('.D') ? nombreItem(i) : nombreRef(i)}{i === 'XJ.R' ? <Eti c="ye">Autorizado</Eti> : c.precios?.[refDe(i)] ? <Eti c="ye">Su precio</Eti> : null}</b><small>{precio(i) ? $m(precio(i)) : 'Falta el precio'}, {ex[i] > 0 ? `hay ${nc(ex[i])}` : 'no hay'}</small></span><Con v={Math.ceil(q / CUBETA)} pon={(x) => { const y = { ...v }; if (x) y[i] = Math.min(x * CUBETA, Math.max(ex[i], x * CUBETA - CUBETA + 1)); else delete y[i]; setV(y) }} que={nombreItem(i)} /></div> })}</Caja></G>
    </Paso>
  }
  if (p === '3' && c) {
    const ex = existencias(s, f.lugar), sin = items.find((i) => !precio(i))
    const guardar = () => {
      let q = total
      const lineas: Linea[] = items.map((i, k) => { const t = k === items.length - 1 ? q : Math.round(lista ? (total * bruto[k]) / lista : (total * v[i]) / n); q -= t; return { item: i, huevos: v[i], unit: Math.round((t * CUBETA) / v[i]), total: t } })
      setCid(registrar('venta.registrar', { tipo: 'mayor', clienteId: cli, lugar: f.lugar, lineas, total, pago: f.pago, ...(f.pago === 'transferencia' ? { banco: f.banco } : {}), enCaja: f.pago === 'efectivo' && f.enCaja, nota: [f.otro && f.otro !== lista ? `Precio de lista ${moneda(lista)}` : '', f.nota.trim()].filter(Boolean).join('. ') || undefined }))
      setV({}); setCli(''); setF({ ...f, otro: 0, nota: '' }); app.ir('/mayor/ok', true)
    }
    return <Paso t={<>Cobrar {$m(total)}</>} sub={c.nombre} n={3} de={3} pie={<><NotaPasa v={v} hay={ex} /><Btn disabled={!total || (!!sin && !f.otro) || !!sePasa(v, ex)} ir={guardar}>{sin && !f.otro ? 'Escribe cuánto cobras' : 'Guardar venta'}</Btn></>}>
      <G t="¿De dónde salen las cubetas?"><Ops l={LUGARES} v={f.lugar} pon={(lugar) => setF({ ...f, lugar })} /></G>
      <G t="¿Cómo paga?"><Ops l={PAGO} v={f.pago} pon={(pago) => setF({ ...f, pago })} /></G>
      {f.pago === 'transferencia' ? <G c="ancho" t="¿A qué cuenta llegó?"><Bancos v={f.banco} pon={(banco) => setF({ ...f, banco })} /></G> : <div className="ancho"><Caja><Sw t="Entró a la caja del local" s="Suma en lo que debe haber hoy" v={f.enCaja} pon={(enCaja) => setF({ ...f, enCaja })} /></Caja></div>}
      {sin && <p className="nota al ancho">{nombreItem(sin)} no tiene precio por mayor. Escribe el total que vas a cobrar.</p>}
      <label className="cam">Cobrar otro valor{sin ? '' : ' (opcional)'}<Pesos c="" v={f.otro} pon={(otro) => setF({ ...f, otro })} que="Cobrar otro valor" ph={$m(lista)} /></label>
      <Cam t="Nota (opcional)" v={f.nota} pon={(nota) => setF({ ...f, nota })} ph="Ej. factura pendiente" />
    </Paso>
  }
  const l = Object.values(s.clientes).filter((x) => x.tipo === 'mayor').sort((x, y) => x.nombre.localeCompare(y.nombre)), q = b.toLowerCase(), ve = l.filter((x) => [x.nombre, x.nit, x.tel, x.punto, x.direccion].join(' ').toLowerCase().includes(q))
  return <Paso t="¿A qué cliente?" sub="Venta por mayor" n={1} de={3} pie={<Btn c="dos" ir="/cliente/nuevo/mayor">Es cliente nuevo</Btn>}>
    {l.length > 4 && <Cam c="ancho" t="Buscar" v={b} pon={setB} ph="Nombre, NIT o celular" />}
    <G c="ancho" t="Clientes por mayor"><Caja>{ve.map((x) => <Fila key={x.id} i={<Ini n={x.nombre} />} t={x.nombre} s={<>{[x.nit && `NIT ${x.nit}`, x.punto || x.direccion || (x.conjunto ? direccionDe(x) : ''), x.tel].filter(Boolean).slice(0, 2).join(', ')}{Object.keys(x.precios ?? {}).length > 0 && <><br /><Eti c="ye">Precios propios</Eti></>}</>} ir={() => { setCli(x.id); setV({}); app.ir('/mayor/2') }} />)}{!ve.length && <Nada>{l.length ? 'Nadie con ese dato' : 'Todavía no hay clientes por mayor. Crea el primero.'}</Nada>}</Caja></G>
  </Paso>
}
