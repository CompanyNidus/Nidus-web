// Registrar una venta: en la tienda, por mayor o a domicilio.
import { useMemo, useState } from 'react'
import { CantidadHuevos, colorInicial, conCubetas, Dinero, ListaItems, nombreRef, numCubetas, Pago, precioMayor, refsSinPesar, refsVenta, SelectorItems, totalDetal, totalHuevos, totalPorCubetas, type RefInfo, useCatalogo } from './comunes'
import { useDatos } from './datos'
import { CUBETA, cubetasTexto, existencias, moneda, nombreItem, refDe, type Cliente, type Linea } from './motor'
import { Boton, Campo, ElegirColor, ElegirLugar, Enlace, Etiqueta, Ficha, Fila, Foto, Hecho, Hoja, Icono, Interruptor, Nota, NotaPie, Pantalla, Segmentos, Tarjeta, Titulo, Total, Vacio } from './ui'

type Tipo = 'tienda' | 'mayor' | 'domicilio'

export function ElegirCliente({ tipos, valor, onChange }: { tipos: Cliente['tipo'][]; valor?: string; onChange: (id?: string) => void }) {
  const { estado: s } = useDatos()
  const [abierta, setAbierta] = useState(false)
  const [q, setQ] = useState('')
  const lista = Object.values(s.clientes).filter((c) => tipos.includes(c.tipo) && (c.nombre.toLowerCase().includes(q.toLowerCase()) || (q.length > 3 && c.tel?.includes(q)))).sort((a, b) => a.nombre.localeCompare(b.nombre))
  const c = valor ? s.clientes[valor] : undefined
  const ic = (x: Cliente) => (x.tipo === 'mayor' ? 'store' : x.vivienda === 'casa' ? 'house' : 'building')
  return (
    <>
      <Tarjeta onClick={() => setAbierta(true)}><Fila n={c ? ic(c) : 'users'} titulo={c?.nombre ?? 'Elegir el cliente'} sub={c ? c.tel || c.punto : 'Toca para buscarlo o crear uno nuevo'} derecha={<span className="shrink-0 text-[0.9rem] font-semibold text-(--bo)">{c ? 'Cambiar' : 'Elegir'}</span>} /></Tarjeta>
      <Hoja abierta={abierta} onCerrar={() => setAbierta(false)} titulo="¿Para quién es?">
        <Campo icono="search" valor={q} onChange={setQ} placeholder="Buscar por nombre o celular" />
        <div className="mt-3 flex flex-col gap-2.5">
          {lista.map((x) => <Tarjeta key={x.id} elegida={x.id === valor} onClick={() => { onChange(x.id); setAbierta(false) }} className="!p-3.5"><Fila n={ic(x)} size={42} titulo={x.nombre} sub={x.tel} /></Tarjeta>)}
          {!lista.length && <p className="py-4 text-center text-(--se)">{q ? 'Nadie con ese nombre.' : 'Todavía no hay clientes de este tipo.'}</p>}
          <Boton tipo="borde" icono="plus" onClick={() => { location.hash = `/clientes/nuevo/${tipos[0]}` }}>Crear un cliente</Boton>
        </div>
      </Hoja>
    </>
  )
}

/** Vitrina: cada toque en la foto suma una cubeta. */
function Vitrina({ refs, v, onChange, hay, precio }: { refs: RefInfo[]; v: Record<string, number>; onChange: (v: Record<string, number>) => void; hay: Record<string, number>; precio: (item: string) => { unit: number; promo?: string } }) {
  const [color, setColor] = useState(() => colorInicial(hay))
  const ver = refs.map((r) => ({ r, item: r.color ? `${r.id}.${color}` : r.id })).filter(({ r, item }) => (hay[item] ?? 0) > 0 || v[item] || (r.color && r.id !== 'XJ'))
  return (
    <>
      <ElegirColor valor={color} onChange={setColor} />
      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 xl:grid-cols-5">
        {ver.map(({ r, item }) => {
          const n = v[item] ?? 0, disp = hay[item] ?? 0, p = precio(item), agotado = disp <= 0 && !n
          return (
            <button key={item} type="button" disabled={agotado} onClick={() => onChange({ ...v, [item]: n + CUBETA })} aria-label={`Agregar una cubeta ${nombreItem(item)}`} className={`btn-press sis-tarjeta relative p-2 text-center ${n ? 'outline-[2.5px] -outline-offset-[2.5px] outline-(--bo) outline-solid' : ''} ${agotado ? 'opacity-50' : ''}`}>
              <Foto item={item} className="aspect-[4/3] w-full" />
              {n > 0 && <span className="sis-grad absolute -right-1.5 -top-1.5 grid h-8 min-w-8 place-items-center rounded-full px-1.5 text-[0.95rem] font-semibold ring-[3px] ring-white">{numCubetas(n)}</span>}
              <span className="mt-1.5 block text-[0.95rem] font-semibold leading-tight">{r.nombre}</span>
              <span className="mt-0.5 block text-[0.84rem] font-medium text-(--bo)">{p.unit ? moneda(p.unit) : 'Sin precio'}</span>
              {p.promo ? <span className="mt-1 block rounded-full bg-(--als) px-1 py-0.5 text-[0.7rem] font-semibold leading-tight text-(--al)">{p.promo}</span> : <span className="mt-0.5 block text-[0.74rem] text-(--se)">{agotado ? 'No hay' : `hay ${numCubetas(disp)}`}</span>}
            </button>
          )
        })}
      </div>
    </>
  )
}

export function Venta({ atras, inicial, domicilioId }: { atras: () => void; inicial?: Tipo; domicilioId?: string }) {
  const { estado: s, registrar } = useDatos()
  const cat = useCatalogo()
  const dom = domicilioId ? s.domicilios[domicilioId] : undefined
  const [tipo, setTipo] = useState<Tipo>(dom ? 'domicilio' : (inicial ?? 'tienda'))
  const [clienteId, setClienteId] = useState<string | undefined>(dom?.clienteId)
  const [v, setV] = useState<Record<string, number>>(() => (dom ? Object.fromEntries(dom.lineas.map((l) => [l.item, l.cubetas * CUBETA])) : {}))
  const [de, setDe] = useState<'bodega' | 'local'>('bodega')
  const [pago, setPago] = useState<'efectivo' | 'transferencia'>('efectivo')
  const [banco, setBanco] = useState('Bancolombia')
  const [paga, setPaga] = useState(0)
  const [ajuste, setAjuste] = useState<number | null>(null)
  const [enCaja, setEnCaja] = useState(false)
  const [editar, setEditar] = useState<string | null>(null)
  const [otro, setOtro] = useState(false)
  const [listo, setListo] = useState<{ total: number; vueltas: number; items: { item: string; huevos: number }[] } | null>(null)

  const lugar = tipo === 'tienda' ? 'local' : de
  const cliente = clienteId ? s.clientes[clienteId] : undefined
  const hay = existencias(s, lugar)
  const permiteXJ = tipo !== 'tienda' && !!cliente?.extraJumbo
  const refs = tipo === 'mayor' ? [...refsSinPesar, ...refsVenta(false).filter((r) => ['B', 'A', 'AA'].includes(r.id))] : refsVenta(permiteXJ)

  const cuenta = (item: string, huevos: number) => {
    if (tipo !== 'mayor') return totalDetal(item, huevos, cat, s)
    const unit = precioMayor(item, cliente, s)
    return { total: totalPorCubetas(unit, huevos), unit, promo: undefined }
  }
  const lineas = useMemo<(Linea & { promo?: string; sinPrecio: boolean })[]>(() => Object.entries(v).filter(([, h]) => h > 0).map(([item, huevos]) => {
    const t = cuenta(item, huevos)
    return { item, huevos, unit: t.unit, total: t.total, promo: t.promo, sinPrecio: !t.unit }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [v, tipo, cliente, cat, s])
  const total = ajuste ?? lineas.reduce((a, l) => a + l.total, 0)
  const vueltas = pago === 'efectivo' && paga > total ? paga - total : 0
  const falta = lineas.some((l) => l.sinPrecio) && ajuste === null
  const sobrepasa = lineas.some((l) => l.huevos > (hay[l.item] ?? 0))
  const puede = lineas.length > 0 && total > 0 && (tipo === 'tienda' || !!clienteId) && !falta
  const limpiar = () => { setV({}); setAjuste(null); setPaga(0); setOtro(false); setEditar(null) }
  const cambiar = (n: Record<string, number>) => { setV(n); setAjuste(null) }

  const guardar = () => {
    registrar('venta.registrar', {
      tipo, lugar, clienteId: tipo === 'tienda' ? undefined : clienteId, lineas: lineas.map(({ item, huevos, unit, total: t }) => ({ item, huevos, unit, total: t })), total, pago, banco: pago === 'transferencia' ? banco : undefined, enCaja: tipo !== 'tienda' && enCaja,
    })
    if (dom) registrar('domicilio.estado', { id: dom.id, estado: 'entregado' })
    setListo({ total, vueltas, items: lineas.map(({ item, huevos }) => ({ item, huevos })) })
    window.scrollTo({ top: 0 })
  }
  if (listo) return (
    <Hecho titulo={`Venta de ${moneda(listo.total)}`} texto={`${tipo === 'tienda' ? 'En la tienda' : cliente?.nombre ?? ''} · ${pago === 'efectivo' ? 'efectivo' : banco}`} atras={atras} otra={dom ? undefined : () => { limpiar(); setListo(null) }} otraTexto="Otra venta">
      {listo.vueltas > 0 && <Tarjeta lleno className="!p-5 text-center"><p className="opacity-85">Devuelve</p><p className="sis-grande mt-1 text-[2.6rem]">{moneda(listo.vueltas)}</p></Tarjeta>}
      <ListaItems items={listo.items} />
    </Hecho>
  )
  const sinNada = !Object.keys(hay).length

  return (
    <Pantalla titulo={dom ? 'Entregar domicilio' : tipo === 'tienda' ? 'Venta en la tienda' : tipo === 'mayor' ? 'Venta por mayor' : 'Venta a domicilio'} sub={tipo === 'tienda' ? 'Toca cada cubeta que vendiste' : `Sale ${lugar === 'local' ? 'del local' : 'de la bodega'}`} atras={atras}
      lado={lineas.length > 0 && <>
        <Titulo derecha={<Enlace onClick={limpiar}>Vaciar</Enlace>}>La cuenta</Titulo>
        <div className="sis-tarjeta px-4 py-1.5">
          {lineas.map((l) => (
            <div key={l.item} className="border-b border-(--li) py-3 last:border-0">
              <div className="flex items-center gap-3"><Foto item={l.item} w={50} />
                <div className="min-w-0 flex-1"><p className="font-medium leading-tight">{nombreItem(l.item)}</p><p className="mt-0.5 text-[0.84rem] text-(--se)">{cubetasTexto(l.huevos)}{l.unit && !l.promo ? ` × ${moneda(l.unit)}` : ''}</p></div>
                <b className="shrink-0 font-semibold">{l.sinPrecio ? 'Sin precio' : moneda(l.total)}</b>
                <button type="button" aria-label={`Cambiar cantidad de ${nombreItem(l.item)}`} aria-expanded={editar === l.item} onClick={() => setEditar(editar === l.item ? null : l.item)} className="btn-press -mr-1 grid h-10 w-10 shrink-0 place-items-center rounded-full bg-(--sv) text-(--bo)"><Icono n={editar === l.item ? 'check' : 'pencil'} size={18} /></button></div>
              {l.promo && <p className="mt-2"><Etiqueta tono="dorado">Promoción: {l.promo}</Etiqueta></p>}
              {l.huevos > (hay[l.item] ?? 0) && <p className="mt-1.5 text-[0.84rem] font-semibold text-[#B3261E]">Solo hay {cubetasTexto(hay[l.item] ?? 0)}</p>}
              {editar === l.item && <div className="pt-3"><CantidadHuevos huevos={l.huevos} onChange={(h) => { const n = { ...v }; if (h) n[l.item] = h; else delete n[l.item]; cambiar(n) }} etiqueta={nombreItem(l.item)} /></div>}
            </div>
          ))}
          <div className="py-2">{otro || falta ? <div className="py-1.5"><Dinero etiqueta={falta ? 'Escribe el total: hay algo sin precio' : 'Total que acordaste'} valor={ajuste ?? 0} onChange={(n) => setAjuste(n || null)} /></div> : <Enlace onClick={() => setOtro(true)}>Cobrar otro valor</Enlace>}</div>
        </div>
        <Titulo>¿Cómo pagó?</Titulo>
        <Pago pago={pago} banco={banco} onPago={setPago} onBanco={setBanco} />
        {pago === 'efectivo' && <Dinero etiqueta="¿Con cuánto paga? (opcional)" valor={paga} onChange={setPaga} />}
        {vueltas > 0 && <div className="flex items-center justify-between rounded-2xl bg-(--oks) p-4 text-(--ok)"><span className="font-medium">Devuelve</span><b className="text-[1.5rem] font-semibold tracking-[-0.03em]">{moneda(vueltas)}</b></div>}
        {pago === 'efectivo' && paga > 0 && paga < total && <Nota n="alert" tono="rojo">Faltan {moneda(total - paga)}</Nota>}
        {tipo !== 'tienda' && <Tarjeta><Fila n="caja" titulo="Entró a la caja del local" sub="Si no, queda por fuera de la caja" derecha={<Interruptor valor={enCaja} onChange={setEnCaja} etiqueta="Entró a la caja del local" />} /></Tarjeta>}
        {sobrepasa && <Nota n="alert" tono="dorado">Vendes más de lo que aparece: el inventario quedará en negativo para que se note.</Nota>}
      </>}
      pie={<><Total a={`${conCubetas(totalHuevos(v))}`} b={moneda(total)} /><Boton disabled={!puede} onClick={guardar}>{tipo !== 'tienda' && !clienteId ? 'Elige el cliente' : 'Guardar venta'}</Boton><NotaPie>Queda a tu nombre, con la hora</NotaPie></>}>
      {!dom && <Segmentos opciones={[{ id: 'tienda', nombre: 'Tienda' }, { id: 'mayor', nombre: 'Por mayor' }, { id: 'domicilio', nombre: 'Domicilio' }]} valor={tipo} onChange={(t) => { setTipo(t); limpiar(); setClienteId(undefined) }} />}
      {tipo !== 'tienda' && <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-3"><Titulo>Cliente</Titulo>{dom ? <Tarjeta><Fila n="house" titulo={cliente?.nombre ?? 'Cliente'} sub="Entrega a domicilio" /></Tarjeta> : <ElegirCliente tipos={tipo === 'mayor' ? ['mayor'] : ['novaterra', 'detal']} valor={clienteId} onChange={setClienteId} />}</div>
        <div className="flex flex-col gap-3"><Titulo>¿De dónde sale?</Titulo><ElegirLugar valor={de} onChange={(l) => { setDe(l); if (!dom) limpiar() }} /></div>
      </div>}
      {tipo !== 'tienda' && <Titulo sub={tipo === 'mayor' ? 'Con el precio de este cliente' : 'Con los precios y promociones de la página'}>¿Qué lleva?</Titulo>}
      {sinNada && !lineas.length ? <Vacio foto="AA.R" texto={`No hay huevos en ${lugar === 'local' ? 'el local' : 'la bodega'}. Mueve cubetas o registra una entrada.`}><div className="flex w-full max-w-xs flex-col gap-2.5"><Boton icono="swap" onClick={() => { location.hash = '/mover' }}>Mover cubetas</Boton><Boton tipo="borde" icono="in" onClick={() => { location.hash = '/entrada' }}>Registrar entrada</Boton></div></Vacio>
        : tipo === 'tienda' ? <Vitrina refs={refs} v={v} onChange={cambiar} hay={hay} precio={(i) => cuenta(i, CUBETA)} />
          : <SelectorItems key={tipo + lugar} refs={refs} valores={v} onChange={cambiar} hay={hay} nota={(i) => { const u = cuenta(i, CUBETA); return tipo === 'mayor' && s.agotadoMayor[i.startsWith('SP.') ? i : refDe(i)] ? 'Agotado' : u.unit ? moneda(u.unit) : 'Sin precio' }} />}
      {permiteXJ && <div className="flex items-center gap-3 rounded-2xl bg-(--als) p-3.5 text-[0.9rem] text-(--al)"><Ficha n="star" size={38} />{cliente?.nombre} puede comprar {nombreRef('XJ.R')}.</div>}
    </Pantalla>
  )
}
