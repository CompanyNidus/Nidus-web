// Registrar una venta: en la tienda, por mayor o a domicilio.
import { useMemo, useState } from 'react'
import { useDatos } from './datos'
import { Dinero, Pago, SelectorItems, refsSinPesar, refsVenta, totalDetal, totalHuevos, totalPorCubetas, precioMayor, useCatalogo, resumenItems } from './comunes'
import { Hecho } from './Inventario'
import { PESADAS, cubetasTexto, existencias, moneda, nombreItem, refDe, type Cliente, type Linea } from './motor'
import { Boton, Campo, Etiqueta, Fila, Hoja, Icono, Pantalla, Segmentos, Tarjeta, Titulo, Vacio } from './ui'

type Tipo = 'tienda' | 'mayor' | 'domicilio'

export function ElegirCliente({ tipos, valor, onChange, vacio }: { tipos: Cliente['tipo'][]; valor?: string; onChange: (id?: string) => void; vacio?: string }) {
  const { estado: s } = useDatos()
  const [abierta, setAbierta] = useState(false)
  const [q, setQ] = useState('')
  const lista = Object.values(s.clientes).filter((c) => tipos.includes(c.tipo) && c.nombre.toLowerCase().includes(q.toLowerCase())).sort((a, b) => a.nombre.localeCompare(b.nombre))
  const c = valor ? s.clientes[valor] : undefined
  return (
    <>
      <button type="button" onClick={() => setAbierta(true)} className="btn-press flex min-h-14 w-full items-center gap-3 rounded-2xl bg-white px-4 text-left shadow-[inset_0_0_0_1px_#6b0f1a22]">
        <Icono n="user" className="text-terra" /><span className="flex-1 font-semibold">{c?.nombre ?? vacio ?? 'Elegir cliente'}</span><Icono n="down" size={16} className="text-[#B7A9A6]" />
      </button>
      <Hoja abierta={abierta} onCerrar={() => setAbierta(false)} titulo="Elegir cliente">
        <Campo valor={q} onChange={setQ} placeholder="Buscar por nombre" />
        <div className="mt-3 flex flex-col gap-2">
          {vacio && <Tarjeta onClick={() => { onChange(undefined); setAbierta(false) }}><Fila n="user" tono="gris" titulo={vacio} /></Tarjeta>}
          {lista.map((x) => <Tarjeta key={x.id} onClick={() => { onChange(x.id); setAbierta(false) }}><Fila n="user" tono="borgona" titulo={x.nombre} sub={x.tel} /></Tarjeta>)}
          {!lista.length && <Vacio n="users" texto="No hay clientes de este tipo. Créalos en «Clientes»." />}
        </div>
      </Hoja>
    </>
  )
}

export function Venta({ atras, inicial, domicilioId }: { atras: () => void; inicial?: Tipo; domicilioId?: string }) {
  const { estado: s, registrar } = useDatos()
  const cat = useCatalogo()
  const dom = domicilioId ? s.domicilios[domicilioId] : undefined
  const [tipo, setTipo] = useState<Tipo>(dom ? 'domicilio' : (inicial ?? 'tienda'))
  const [clienteId, setClienteId] = useState<string | undefined>(dom?.clienteId)
  const [v, setV] = useState<Record<string, number>>(() => (dom ? Object.fromEntries(dom.lineas.map((l) => [l.item, l.cubetas * 30])) : {}))
  const [pago, setPago] = useState<'efectivo' | 'transferencia'>('efectivo')
  const [banco, setBanco] = useState('Bancolombia')
  const [paga, setPaga] = useState(0)
  const [ajuste, setAjuste] = useState<number | null>(null)
  const [enCaja, setEnCaja] = useState(false)
  const [listo, setListo] = useState<string | null>(null)

  const lugar = tipo === 'tienda' ? 'local' : 'bodega'
  const cliente = clienteId ? s.clientes[clienteId] : undefined
  const hay = existencias(s, lugar)
  const permiteXJ = tipo !== 'tienda' && !!cliente?.extraJumbo
  const refs = tipo === 'mayor'
    ? [...refsSinPesar, ...refsVenta(false).filter((r) => ['B', 'A', 'AA'].includes(r.id))]
    : refsVenta(permiteXJ)
  const disponibles = refs.filter((r) => (r.color ? [`${r.id}.R`, `${r.id}.D`] : [r.id]).some((i) => (hay[i] ?? 0) > 0 || (v[i] ?? 0) > 0))

  const lineas = useMemo<(Linea & { promo?: string; sinPrecio: boolean })[]>(() =>
    Object.entries(v).filter(([, h]) => h > 0).map(([item, huevos]) => {
      if (tipo === 'mayor') {
        const unit = precioMayor(item, cliente, s)
        return { item, huevos, unit, total: totalPorCubetas(unit, huevos), sinPrecio: !unit }
      }
      const t = totalDetal(item, huevos, cat, s)
      return { item, huevos, unit: t.unit, total: t.total, promo: t.promo, sinPrecio: !t.unit }
    }), [v, tipo, cliente, cat, s])
  const calculado = lineas.reduce((a, l) => a + l.total, 0)
  const total = ajuste ?? calculado
  const vueltas = pago === 'efectivo' && paga > total ? paga - total : 0
  const falta = lineas.some((l) => l.sinPrecio) && ajuste === null
  const sobrepasa = lineas.some((l) => l.huevos > (hay[l.item] ?? 0))
  const puede = lineas.length > 0 && total > 0 && (tipo === 'tienda' || (tipo === 'mayor' ? !!clienteId : !!clienteId)) && !falta

  const guardar = () => {
    registrar('venta.registrar', {
      tipo, lugar, clienteId, lineas: lineas.map(({ item, huevos, unit, total: t }) => ({ item, huevos, unit, total: t })), total, pago, banco: pago === 'transferencia' ? banco : undefined, enCaja: tipo !== 'tienda' && enCaja,
    })
    if (dom) registrar('domicilio.estado', { id: dom.id, estado: 'entregado' })
    setListo(`${moneda(total)} · ${resumenItems(v)}`)
  }
  if (listo) return <Hecho titulo="Venta guardada" texto={listo + (vueltas ? ` · Vueltas: ${moneda(vueltas)}` : '')} atras={atras} otra={() => { setV({}); setAjuste(null); setPaga(0); setListo(null) }} otraTexto="Otra venta" />

  return (
    <Pantalla titulo="Registrar venta" sub={tipo === 'tienda' ? 'Sale del local' : 'Sale de la bodega'} atras={atras} pie={<Boton disabled={!puede} onClick={guardar}>Guardar venta · {moneda(total)}</Boton>}>
      {!dom && <Segmentos opciones={[{ id: 'tienda', nombre: 'Tienda' }, { id: 'mayor', nombre: 'Por mayor' }, { id: 'domicilio', nombre: 'Domicilio' }]} valor={tipo} onChange={(t) => { setTipo(t); setV({}); setAjuste(null) }} />}
      {tipo !== 'tienda' && !dom && <ElegirCliente tipos={tipo === 'mayor' ? ['mayor'] : ['novaterra', 'detal']} valor={clienteId} onChange={setClienteId} />}
      {dom && <Tarjeta><Fila n="home" tono="borgona" titulo={cliente?.nombre ?? 'Cliente'} sub="Entrega a domicilio" /></Tarjeta>}

      <Tarjeta className="!py-2">
        {disponibles.length ? <SelectorItems refs={disponibles} valores={v} onChange={setV} hay={hay} /> : <Vacio n="box" texto={`No hay huevos en ${lugar === 'local' ? 'el local' : 'la bodega'}. Registra una entrada o mueve huevos.`} />}
      </Tarjeta>

      {lineas.length > 0 && (<>
        <Titulo>La cuenta</Titulo>
        <Tarjeta className="flex flex-col gap-2">
          {lineas.map((l) => (
            <div key={l.item} className="flex items-start justify-between gap-3">
              <div className="min-w-0"><p className="font-semibold">{cubetasTexto(l.huevos)} · {nombreItem(l.item)}</p>
                {l.promo ? <Etiqueta tono="dorado">Promo: {l.promo}</Etiqueta> : <p className="text-[0.8rem] text-[#706264]">{l.sinPrecio ? 'Sin precio: escribe el total abajo' : `${moneda(l.unit ?? 0)} la cubeta`}</p>}
                {l.huevos > (hay[l.item] ?? 0) && <p className="text-[0.8rem] font-semibold text-[#B3261E]">Solo hay {cubetasTexto(hay[l.item] ?? 0)}</p>}</div>
              <b className="shrink-0">{moneda(l.total)}</b>
            </div>
          ))}
          <div className="my-1 h-px bg-[#F0EAE5]" />
          <div className="flex items-center justify-between"><span className="text-[1.05rem] font-semibold">Total</span><span className="text-[1.6rem] font-semibold tracking-tight text-terra">{moneda(total)}</span></div>
          <Dinero grande={false} etiqueta="Cambiar el total (si negociaste otro precio)" valor={ajuste ?? 0} onChange={(n) => setAjuste(n || null)} />
        </Tarjeta>

        <Titulo>¿Cómo pagó?</Titulo>
        <Tarjeta className="flex flex-col gap-3">
          <Pago pago={pago} banco={banco} onPago={setPago} onBanco={setBanco} />
          {pago === 'efectivo' && (<>
            <Dinero grande={false} etiqueta="¿Con cuánto paga? (para las vueltas)" valor={paga} onChange={setPaga} />
            {vueltas > 0 && <p className="rounded-2xl bg-[#E2F5E9] px-4 py-3 text-[1.1rem] font-semibold text-[#0E6B3A]">Devolver {moneda(vueltas)}</p>}
            {paga > 0 && paga < total && <p className="rounded-2xl bg-[#FCE4E2] px-4 py-3 font-semibold text-[#B3261E]">Faltan {moneda(total - paga)}</p>}
          </>)}
          {tipo !== 'tienda' && <label className="flex items-center gap-3"><input type="checkbox" checked={enCaja} onChange={(e) => setEnCaja(e.target.checked)} className="h-6 w-6 accent-[#6B0F1A]" /><span>Este dinero entró a la caja del local</span></label>}
        </Tarjeta>
        {sobrepasa && <p className="px-1 text-[0.85rem] text-[#B3261E]">Estás vendiendo más de lo que hay: el inventario quedará en negativo para que se note.</p>}
      </>)}
    </Pantalla>
  )
}

