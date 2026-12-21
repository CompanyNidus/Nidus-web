// Clientes: Novaterra, al detal y por mayor. Dónde viven, qué compran y sus precios.
import { useState } from 'react'
import { Tres } from './compartidas'
import { $m, cuando, direccionDe, idNuevo, MAYOR, nc, nombreMayor, textoPedido, totalPedido, useCatalogo } from './cuentas'
import { useDatos } from './datos'
import { nombreItem, type Cliente, type Estado } from './motor'
import { Btn, Caja, Cam, Elegir, Eti, Fila, Foto, G, Hub, Ini, Nada, Num, Paso, Pesos, Sw, Tabs, Tar, Tri, useApp } from './piezas'
import { CONJUNTOS, conjuntoDe } from './ruta'

const TIPOS = ['novaterra', 'detal', 'mayor'] as const
type Tipo = (typeof TIPOS)[number]
const TIPO: Record<Tipo, string> = { novaterra: 'Novaterra', detal: 'Al detal', mayor: 'Por mayor' }
export const zonaDe = (c: Cliente | undefined): 'novaterra' | 'detal' => (c && (c.tipo === 'novaterra' || conjuntoDe(c)) ? 'novaterra' : 'detal')

const CAMPOS = ['nombre', 'tel', 'nit', 'conjunto', 'torre', 'apto', 'direccion', 'barrio', 'municipio', 'indicaciones'] as const
export type Borrador = Record<(typeof CAMPOS)[number], string> & { tipo: Tipo; vivienda: 'conjunto' | 'casa' }
export const BORRADOR: Borrador = { nombre: '', tel: '', nit: '', conjunto: 'Novaterra Cedro', torre: '', apto: '', direccion: '', barrio: '', municipio: 'Mosquera', indicaciones: '', tipo: 'novaterra', vivienda: 'conjunto' }
export const borradorDe = (c: Cliente | undefined): Borrador => (c ? { ...(Object.fromEntries(CAMPOS.map((k) => [k, c[k] ?? (k === 'direccion' ? c.punto ?? '' : '')])) as Record<(typeof CAMPOS)[number], string>), tipo: c.tipo, vivienda: c.vivienda ?? 'conjunto' } : BORRADOR)
export function guardarCliente(registrar: (t: string, d: unknown) => string, b: Borrador, id = idNuevo('c'), mas: Partial<Cliente> = {}) {
  registrar('cliente.guardar', { id, ...Object.fromEntries(CAMPOS.map((k) => [k, b[k].trim()])), tipo: b.tipo, vivienda: b.tipo === 'mayor' ? 'casa' : b.vivienda, ...mas })
  return id
}

/** Nombre, celular y dónde vive. La misma parte en la ficha y en un domicilio nuevo. */
export function DatosCliente({ v, pon }: { v: Borrador; pon: (v: Borrador) => void }) {
  const p = (k: keyof Borrador) => (x: string) => pon({ ...v, [k]: x })
  const nova = v.conjunto === '' ? null : conjuntoDe({ conjunto: v.conjunto, vivienda: 'conjunto' })
  return <>
    <div className="gru">
      <div className="par"><Cam t="Nombre" v={v.nombre} pon={p('nombre')} ph="Ej. Diana Rojas" /><Cam t="Celular" tipo="tel" v={v.tel} pon={p('tel')} ph="300 000 0000" /></div>
      {v.tipo !== 'mayor' && <Tabs l={['Conjunto', 'Casa']} on={v.vivienda === 'casa' ? 1 : 0} pon={(i) => pon({ ...v, vivienda: i ? 'casa' : 'conjunto' })} />}
      {v.tipo === 'mayor' ? <><Cam t="NIT o cédula" v={v.nit} pon={p('nit')} /><Cam t="Dirección" v={v.direccion} pon={p('direccion')} ph="Ej. Cll 7 # 4-15" /></> : v.vivienda === 'casa' ? <><Cam t="Dirección" v={v.direccion} pon={p('direccion')} ph="Ej. Cra 5 # 10-20" /><Cam t="Barrio" v={v.barrio} pon={p('barrio')} /></> : <>
        <Elegir t="Conjunto" v={nova ?? 'otro'} pon={(x) => pon({ ...v, conjunto: x === 'otro' ? '' : `Novaterra ${x}` })} l={[...CONJUNTOS.map((x): [string, string] => [x, `Novaterra ${x}`]), ['otro', 'Otro conjunto']]} />
        {!nova && <Cam t="¿Cómo se llama el conjunto?" v={v.conjunto} pon={p('conjunto')} ph="Ej. Los Arrayanes de la 5" />}
        <div className="par"><Cam t="Torre" num v={v.torre} pon={p('torre')} /><Cam t="Apartamento" num v={v.apto} pon={p('apto')} /></div>
      </>}
    </div>
    <div className="gru"><Cam t="Municipio" v={v.municipio} pon={p('municipio')} /><Cam t="Indicaciones (opcional)" v={v.indicaciones} pon={p('indicaciones')} ph="Ej. portería norte" /></div>
  </>
}

/** Cuánto ha comprado cada cliente, con lo que pagó en los viajes. */
function compras(s: Estado) {
  const r: Record<string, { v: number; n: number }> = {}
  const mas = (id: string | undefined, v: number) => { if (id) { const x = (r[id] ??= { v: 0, n: 0 }); x.v += v; x.n++ } }
  for (const v of s.ventas) if (!v.anulada) mas(v.clienteId, v.total)
  for (const v of Object.values(s.viajes)) for (const c of v.cobros) if (c.domicilioId) mas(s.domicilios[c.domicilioId]?.clienteId, c.valor)
  return r
}

export function Clientes() {
  const { estado: s } = useDatos()
  const [t, setT] = useState(0)
  const [b, setB] = useState('')
  const l = Object.values(s.clientes).sort((x, y) => x.nombre.localeCompare(y.nombre)), c = compras(s), q = b.toLowerCase()
  const ve = l.filter((x) => (!t || x.tipo === TIPOS[t - 1]) && [x.nombre, x.tel, x.nit, x.punto, direccionDe(x)].join(' ').toLowerCase().includes(q)), n = (k: Tipo) => l.filter((x) => x.tipo === k).length
  const eti = (x: Cliente) => (x.tipo === 'mayor' ? (Object.keys(x.precios ?? {}).length ? <Eti c="ye">Precios propios</Eti> : null) : x.vivienda !== 'casa' && !x.conjunto ? <Eti c="al">Falta el conjunto</Eti> : x.extraJumbo ? <Eti c="ye">Extra-jumbo</Eti> : null)
  return <Hub id="clientes" titulo="Domicilios" esc={<><Num v={l.length * 30} /><p className="rot">{l.length === 1 ? 'cliente' : 'clientes'}<br /><small>Con su dirección y lo que compran</small></p><Tri c="vi" l={[{ n: n('novaterra'), t: 'Novaterra' }, { n: n('detal'), t: 'Al detal' }, { n: n('mayor'), t: 'Por mayor' }]} /></>}>
    <Cam c="bu ancho" v={b} pon={setB} ph="Nombre, celular o conjunto" />
    <Tabs l={['Todos', 'Novaterra', 'Al detal', 'Por mayor']} on={t} pon={setT} />
    <section className="gru ancho"><Caja>
      {ve.map((x) => { const e = eti(x); return <Fila key={x.id} i={<Ini n={x.nombre} />} t={x.nombre} s={<>{x.tipo === 'mayor' ? [x.nit && `NIT ${x.nit}`, x.municipio || x.punto].filter(Boolean).join(', ') || x.tel : direccionDe(x)}{e && <><br />{e}</>}</>} v={c[x.id] ? $m(c[x.id].v) : ''} ir={`/cliente/${x.id}`} /> })}
      {!ve.length && <Nada>{l.length ? 'Nadie con ese dato' : 'Todavía no hay clientes'}</Nada>}
      <Fila n="plus" t="Agregar un cliente" ir={`/cliente/nuevo/${t ? TIPOS[t - 1] : 'novaterra'}`} />
    </Caja></section>
  </Hub>
}

export function FichaCliente({ id, tipo }: { id?: string; tipo?: string }) {
  const { estado: s, registrar } = useDatos()
  const app = useApp(), cat = useCatalogo()
  const c = id ? s.clientes[id] : undefined
  const [v, setV] = useState<Borrador>(() => ({ ...borradorDe(c), ...(c ? {} : { tipo: (TIPOS.includes(tipo as Tipo) ? tipo : 'novaterra') as Tipo, conjunto: tipo === 'detal' ? '' : BORRADOR.conjunto }) }))
  const [xj, setXj] = useState(!!c?.extraJumbo)
  const [pr, setPr] = useState<Record<string, number>>(c?.precios ?? {})
  if (id && !c) return <Paso t="Cliente"><p className="nota ancho">Este cliente ya no existe.</p></Paso>
  const mayor = v.tipo === 'mayor', co = id ? compras(s)[id] : undefined, tl = v.tel.replace(/\D/g, '').slice(-10)
  const rep = tl.length >= 7 ? Object.values(s.clientes).find((x) => x.id !== id && x.tel && x.tel.replace(/\D/g, '').slice(-10) === tl) : undefined
  const ventas = id ? [
    ...Object.values(s.domicilios).filter((d) => d.clienteId === id && d.estado !== 'cancelado').map((d) => ({ k: d.id, f: d.fecha, item: d.lineas[0]?.item, t: textoPedido(d), s: d.estado === 'entregado' ? 'entregado' : 'por entregar', v: totalPedido(d, cat, s) })),
    ...s.ventas.filter((x) => x.clienteId === id && !x.anulada && x.tipo !== 'domicilio').map((x) => ({ k: 'v' + x.id, f: x.dia, item: x.lineas[0]?.item, t: x.lineas.map((l) => `${nc(l.huevos)} ${nombreItem(l.item)}`).join(', '), s: x.pago === 'efectivo' ? 'efectivo' : x.banco ?? 'transferencia', v: x.total })),
  ].sort((a, b) => b.f.localeCompare(a.f)).slice(0, 8) : []
  const otros = Object.values(s.clientes).filter((x) => x.id !== id && Object.keys(x.precios ?? {}).length)
  const guardar = () => {
    guardarCliente(registrar, v, id, { extraJumbo: xj, ...(app.puede('precios', 2) && mayor ? { precios: Object.fromEntries(Object.entries(pr).filter(([, x]) => x > 0)) } : {}), ...(v.conjunto || v.direccion ? { pidioDato: false } : {}) })
    app.aviso('Cliente guardado'); app.atras()
  }
  return <Paso t={c?.nombre ?? 'Cliente nuevo'} sub={mayor ? 'Cliente por mayor' : v.tipo === 'novaterra' ? 'Cliente de Novaterra' : 'Cliente al detal'} pie={app.puede('clientes', 2) ? <Btn disabled={!v.nombre.trim()} ir={guardar}>Guardar cliente</Btn> : <p className="nota">Solo puedes mirar. Para cambiar clientes pide permiso a un administrador.</p>}>
    {c && <Tar c="ancho"><div className="cabe"><Ini n={c.nombre} /><span className="t"><b>{$m(co?.v ?? 0)}</b><small>{co ? `Te ha comprado en ${co.n} ${co.n === 1 ? 'venta' : 'ventas'}` : 'Todavía no ha comprado'}</small></span></div><Tres c={c} /></Tar>}
    <div className="ancho"><Tabs l={TIPOS.map((x) => TIPO[x])} on={TIPOS.indexOf(v.tipo)} pon={(i) => setV({ ...v, tipo: TIPOS[i] })} /></div>
    <DatosCliente v={v} pon={setV} />
    {rep && <p className="nota al ancho">Ese celular ya es de {rep.nombre}. Revisa que no quede repetido.</p>}
    {v.tipo !== 'detal' && <div className="gru ancho"><Caja><Sw t="Puede comprar Extra-jumbo" s={mayor ? 'Cliente autorizado' : 'No se vende en la tienda'} v={xj} pon={setXj} /></Caja></div>}
    {mayor && app.puede('precios') && <G c="ancho" t="Sus precios por cubeta" d={otros.length > 0 && <button type="button" onClick={() => app.abrir('¿De quién los copio?', <Caja>{otros.map((x) => <Fila key={x.id} i={<Ini n={x.nombre} />} t={x.nombre} s={Object.entries(x.precios!).map(([k, n]) => `${nombreMayor(k)} ${$m(n)}`).join(', ')} ir={() => { setPr({ ...x.precios }); app.cerrar() }} />)}</Caja>)}>Copiar de otro</button>}><Caja>{[...MAYOR, ...(xj ? ['XJ'] : [])].map((k) => <div key={k} className="fila"><Foto i={k} /><span className="t"><b>{nombreMayor(k)}</b><small>{s.preciosMayor[k] ? `general ${$m(s.preciosMayor[k])}` : 'sin precio general'}</small></span><Pesos v={pr[k] ?? 0} pon={(x) => setPr({ ...pr, [k]: x })} que={`Precio de ${nombreMayor(k)}`} ph="igual" /></div>)}</Caja></G>}
    {ventas.length > 0 && <G c="ancho" t="Últimos pedidos"><Caja>{ventas.map((x) => <Fila key={x.k} item={x.item} t={x.t} s={`${cuando(x.f)}, ${x.s}`} v={x.v ? $m(x.v) : ''} />)}</Caja></G>}
    {c && app.puede('clientes', 2) && <div className="gru cen ancho"><button type="button" className="enl" onClick={() => app.confirmar({ q: `¿Quitar a ${c.nombre}?`, s: 'Sus ventas anteriores no se borran.', si: 'Sí, quitar', aviso: 'Cliente quitado', hacer: () => { registrar('cliente.borrar', { id }); app.ir('/clientes') } })}>Quitar cliente</button></div>}
  </Paso>
}
