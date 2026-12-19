// Domicilios: agenda de entregas, nuevo domicilio y «no puedo ir este día».
import { useState } from 'react'
import { useDatos } from './datos'
import { CampoFecha, SelectorItems, idNuevo, refsVenta, resumenItems } from './comunes'
import { ElegirCliente } from './Ventas'
import { linkMapa, linkWhatsApp } from './Clientes'
import { Hecho } from './Inventario'
import { CUBETA, cubetasTexto, diaSemana, hoy, sumarDias, ubicacion, type Domicilio } from './motor'
import { Boton, Campo, Etiqueta, Fila, Hoja, Icono, Pantalla, Segmentos, Tarjeta, Titulo, Vacio, diaNombre } from './ui'
import { proximaSalida } from './Viajes'

type Nav = { ir: (r: string) => void; atras: () => void }

export function Domicilios({ ir, atras }: Nav) {
  const { estado: s } = useDatos()
  const [zona, setZona] = useState<'todos' | 'novaterra' | 'detal'>('todos')
  const [cancelar, setCancelar] = useState(false)
  const lista = Object.values(s.domicilios).filter((d) => d.estado !== 'entregado' && d.estado !== 'cancelado' && (zona === 'todos' || d.zona === zona)).sort((a, b) => a.fecha.localeCompare(b.fecha) || (a.hora ?? '').localeCompare(b.hora ?? ''))
  const porConfirmar = lista.filter((d) => d.estado === 'por_confirmar')
  const dias = [...new Set(lista.filter((d) => d.estado === 'pendiente').map((d) => d.fecha))]
  return (
    <Pantalla titulo="Domicilios" sub="Entregas por hacer" atras={atras} derecha={<button onClick={() => setCancelar(true)} className="btn-press rounded-full bg-[#FCE4E2] px-3 py-2 text-[0.8rem] font-semibold text-[#B3261E]">No puedo ir</button>}>
      <Boton icono="plus" onClick={() => ir('/domicilios/nuevo')}>Nuevo domicilio</Boton>
      <Segmentos opciones={[{ id: 'todos', nombre: 'Todos' }, { id: 'novaterra', nombre: 'Novaterra' }, { id: 'detal', nombre: 'Al detal' }]} valor={zona} onChange={setZona} />
      {porConfirmar.length > 0 && (<>
        <Titulo>Esperando respuesta</Titulo>
        {porConfirmar.map((d) => <Pregunta key={d.id} d={d} />)}
      </>)}
      {dias.map((dia) => (
        <div key={dia} className="flex flex-col gap-3">
          <Titulo>{dia === hoy() ? 'Hoy' : dia === sumarDias(hoy(), 1) ? 'Mañana' : diaNombre(dia)}</Titulo>
          {lista.filter((d) => d.fecha === dia && d.estado === 'pendiente').map((d) => <TarjetaDomicilio key={d.id} d={d} ir={ir} />)}
        </div>
      ))}
      {!lista.length && <Vacio n="house" texto="No hay domicilios pendientes." />}
      <NoPuedoIr abierta={cancelar} onCerrar={() => setCancelar(false)} />
    </Pantalla>
  )
}

function TarjetaDomicilio({ d, ir }: { d: Domicilio; ir: (r: string) => void }) {
  const { estado: s, registrar } = useDatos()
  const c = s.clientes[d.clienteId]
  const u = ubicacion(c)
  const texto = d.lineas.map((l) => `${l.cubetas} × ${l.item}`).join(', ')
  void texto
  return (
    <Tarjeta className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2"><div><p className="text-[1.1rem] font-semibold">{c?.nombre ?? 'Cliente'}</p><p className="text-[0.85rem] text-[#706264]">{d.hora ? `${d.hora} · ` : ''}{resumenItems(Object.fromEntries(d.lineas.map((l) => [l.item, l.cubetas * CUBETA])))}</p></div>
        <Etiqueta tono={d.zona === 'novaterra' ? 'dorado' : 'verde'}>{d.zona === 'novaterra' ? 'Novaterra' : 'Al detal'}</Etiqueta></div>
      <div className="rounded-2xl bg-[#F7F1EC] p-3.5">
        <p className="flex items-center gap-1.5 text-[0.72rem] font-semibold uppercase tracking-wider text-[#706264]"><Icono n="pin" size={14} />{u.casa ? 'Casa' : 'Conjunto'}</p>
        <p className={`mt-0.5 text-[1.3rem] font-semibold leading-tight ${u.falta ? 'text-[#B3261E]' : ''}`}>{u.titulo}</p>
        {u.sub && <p className="mt-0.5 text-[1.05rem] font-semibold text-terra">{u.sub}</p>}
        {c?.indicaciones && <p className="mt-1.5 text-[0.88rem] text-[#4A3F41]">{c.indicaciones}</p>}
        {u.falta && c?.tel && <a href={linkWhatsApp(c.tel, `Hola ${c.nombre}, ¿me confirmas el nombre del conjunto y la torre/apartamento para entregarte tu pedido de Avícola Nidus?`)} target="_blank" rel="noopener" onClick={() => registrar('cliente.guardar', { id: c.id, pidioDato: true })} className="btn-press mt-2 flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#FFF1D0] font-semibold text-[#70490A]"><Icono n="chat" size={18} />Pedir el dato{c.pidioDato ? ' (ya lo pediste)' : ''}</a>}
      </div>
      <div className="grid grid-cols-3 gap-2">
        <a href={linkMapa(c)} target="_blank" rel="noopener" className="btn-press flex min-h-12 items-center justify-center gap-1.5 rounded-2xl bg-[#E8F0FE] text-[0.85rem] font-semibold text-[#2457C5]"><Icono n="pin" size={18} />Cómo llegar</a>
        <a href={c?.tel ? `tel:${c.tel}` : undefined} className="btn-press flex min-h-12 items-center justify-center gap-1.5 rounded-2xl bg-[#F5E6E4] text-[0.85rem] font-semibold text-terra"><Icono n="phone" size={18} />Llamar</a>
        <a href={linkWhatsApp(c?.tel)} target="_blank" rel="noopener" className="btn-press flex min-h-12 items-center justify-center gap-1.5 rounded-2xl bg-[#E2F5E9] text-[0.85rem] font-semibold text-[#0E6B3A]"><Icono n="chat" size={18} />Escribir</a>
      </div>
      <div className="flex gap-2"><Boton onClick={() => ir(`/venta/domicilio/${d.id}`)} icono="check">Entregado</Boton>
        <button onClick={() => registrar('domicilio.estado', { id: d.id, estado: 'cancelado' })} className="btn-press shrink-0 rounded-full bg-[#FCE4E2] px-5 font-semibold text-[#B3261E]">Cancelar</button></div>
    </Tarjeta>
  )
}

function Pregunta({ d }: { d: Domicilio }) {
  const { estado: s, registrar } = useDatos()
  const c = s.clientes[d.clienteId]
  const cancel = s.cancelados[`${d.zona}|${d.movidoDe}`]
  const nueva = cancel?.nueva ?? d.fecha
  const msg = `Hola ${c?.nombre ?? ''}, hoy no podemos llegar (${d.nota ?? 'imprevisto'}). ¿Te podemos entregar el ${diaNombre(nueva)}? Responde SÍ o NO. Gracias, Avícola Nidus.`
  return (
    <Tarjeta className="flex flex-col gap-3 !bg-[#FFF6E0]">
      <Fila n="clock" tono="dorado" titulo={c?.nombre ?? 'Cliente'} sub={`Propuesta: ${diaNombre(nueva, true)}`} />
      <div className="flex gap-2">
        <a href={linkWhatsApp(c?.tel, msg)} target="_blank" rel="noopener" className="btn-press flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-2xl bg-[#E2F5E9] font-semibold text-[#0E6B3A]"><Icono n="chat" size={18} />Avisar</a>
        <button onClick={() => registrar('domicilio.respuesta', { id: d.id, respuesta: 'si', nuevaFecha: nueva })} className="btn-press min-h-12 flex-1 rounded-2xl bg-terra font-semibold text-white">Dijo que sí</button>
        <button onClick={() => registrar('domicilio.respuesta', { id: d.id, respuesta: 'no' })} className="btn-press min-h-12 flex-1 rounded-2xl bg-[#FCE4E2] font-semibold text-[#B3261E]">Dijo que no</button>
      </div>
    </Tarjeta>
  )
}

function NoPuedoIr({ abierta, onCerrar }: { abierta: boolean; onCerrar: () => void }) {
  const { estado: s, registrar } = useDatos()
  const [zona, setZona] = useState<'novaterra' | 'detal'>('novaterra')
  const [fecha, setFecha] = useState(hoy())
  const [motivo, setMotivo] = useState('')
  const dias = s.destinos.find((d) => d.zona === zona)?.dias ?? []
  const sig = proximaSalida(dias, sumarDias(fecha, 1))
  const afectados = Object.values(s.domicilios).filter((d) => d.zona === zona && d.fecha === fecha && d.estado === 'pendiente').length
  return (
    <Hoja abierta={abierta} onCerrar={onCerrar} titulo="No puedo ir este día">
      <div className="flex flex-col gap-3">
        <Segmentos opciones={[{ id: 'novaterra', nombre: 'Novaterra' }, { id: 'detal', nombre: 'Al detal' }]} valor={zona} onChange={setZona} />
        <CampoFecha etiqueta="¿Qué día no puedes?" valor={fecha} onChange={setFecha} />
        <Campo etiqueta="¿Por qué?" valor={motivo} onChange={setMotivo} placeholder="Ej. el carro está dañado" />
        <p className="rounded-2xl bg-white p-3 text-[0.9rem]">Los {afectados} domicilios de ese día pasan a «esperando respuesta» y se les propone el <b>{diaNombre(sig)}</b>. Tú les avisas por WhatsApp.</p>
        <Boton disabled={!motivo.trim()} onClick={() => { registrar('viaje.cancelar_dia', { zona, fecha, motivo: motivo.trim(), nuevaFecha: sig }); onCerrar() }}>Mover los domicilios</Boton>
      </div>
    </Hoja>
  )
}

export function NuevoDomicilio({ atras }: Nav) {
  const { estado: s, registrar } = useDatos()
  const [clienteId, setClienteId] = useState<string>()
  const c = clienteId ? s.clientes[clienteId] : undefined
  const zona = c?.tipo === 'novaterra' ? 'novaterra' : 'detal'
  const dias = s.destinos.find((d) => d.zona === zona)?.dias ?? []
  const [fecha, setFecha] = useState(() => proximaSalida(dias, hoy()))
  const [hora, setHora] = useState('')
  const [v, setV] = useState<Record<string, number>>({})
  const [nota, setNota] = useState('')
  const [listo, setListo] = useState(false)
  const lineas = Object.entries(v).filter(([, h]) => h > 0).map(([item, h]) => ({ item, cubetas: Math.max(1, Math.round(h / CUBETA)) }))
  if (listo) return <Hecho titulo="Domicilio agendado" texto={`${c?.nombre} · ${diaNombre(fecha)}`} atras={atras} />
  void diaSemana; void cubetasTexto
  return (
    <Pantalla titulo="Nuevo domicilio" atras={atras} pie={<Boton disabled={!clienteId || !lineas.length} onClick={() => { registrar('domicilio.guardar', { id: idNuevo('d'), clienteId, zona, fecha, hora: hora || undefined, lineas, nota: nota || undefined }); setListo(true) }}>Agendar domicilio</Boton>}>
      <ElegirCliente tipos={['novaterra', 'detal']} valor={clienteId} onChange={setClienteId} />
      <CampoFecha etiqueta="¿Qué día?" valor={fecha} onChange={setFecha} />
      <label className="block"><span className="mb-1 block px-1 text-[0.85rem] font-semibold">Hora (opcional)</span><input type="time" value={hora} onChange={(e) => setHora(e.target.value)} className="h-13 w-full rounded-2xl border-0 bg-white px-4 text-[1.02rem] shadow-[inset_0_0_0_1px_#6b0f1a22]" /></label>
      <Tarjeta className="!py-2"><SelectorItems refs={refsVenta(!!c?.extraJumbo)} valores={v} onChange={setV} unidad="cubetas" /></Tarjeta>
      <Campo etiqueta="Nota (opcional)" valor={nota} onChange={setNota} />
    </Pantalla>
  )
}
