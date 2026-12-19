// Domicilios: agenda de entregas, nuevo domicilio y «no puedo ir este día».
import { useState } from 'react'
import { CamposUbicacion, linkMapa, linkWhatsApp } from './Clientes'
import { CampoFecha, conCubetas, idNuevo, numCubetas, precioDetal, refsVenta, SelectorItems, totalDetal, totalHuevos, useCatalogo } from './comunes'
import { useDatos } from './datos'
import { ResumenPie } from './Inventario'
import { CUBETA, diaSemana, hoy, moneda, nombreItem, sumarDias, ubicacion, type Cliente, type Domicilio } from './motor'
import { Accion, Boton, Campo, Confirmar, Etiqueta, Ficha, Fila, Foto, Hecho, Hoja, Icono, NotaPie, Opciones, Pantalla, Rejilla, Segmentos, Tarjeta, Titulo, Total, Vacio, diaNombre, diaSemanaNombre, hora12, mayus } from './ui'
import { ElegirCliente } from './Ventas'
import { proximaSalida } from './Viajes'

type Nav = { ir: (r: string) => void; atras: () => void }
type Zona = 'novaterra' | 'detal'
const enHuevos = (d: Domicilio) => Object.fromEntries(d.lineas.map((l) => [l.item, l.cubetas * CUBETA]))
const cuando = (f: string) => (f === hoy() ? 'Hoy' : f === sumarDias(hoy(), 1) ? 'Mañana' : mayus(diaNombre(f)))

export function Domicilios({ ir, atras }: Nav) {
  const { estado: s } = useDatos()
  const [zona, setZona] = useState<'todos' | Zona>('todos')
  const [dia, setDia] = useState<string | null>(null)
  const [cancelar, setCancelar] = useState<{ zona: Zona; fecha: string } | null>(null)
  const lista = Object.values(s.domicilios).filter((d) => d.estado !== 'entregado' && d.estado !== 'cancelado' && (zona === 'todos' || d.zona === zona)).sort((a, b) => a.fecha.localeCompare(b.fecha) || (a.hora ?? '').localeCompare(b.hora ?? ''))
  const porConfirmar = lista.filter((d) => d.estado === 'por_confirmar')
  const pend = lista.filter((d) => d.estado === 'pendiente')
  const semana = Array.from({ length: 7 }, (_, i) => sumarDias(hoy(), i))
  const dias = [...new Set(pend.map((d) => d.fecha))].filter((f) => !dia || f === dia)
  return (
    <Pantalla titulo="Domicilios" sub={pend.length ? `${pend.length} por entregar` : 'Entregas por hacer'} atras={atras} derecha={<button type="button" onClick={() => ir('/domicilios/nuevo')} className="btn-press sis-grad flex h-12 shrink-0 items-center gap-2 rounded-full px-4 font-semibold"><Icono n="plus" size={19} />Nuevo</button>}>
      <div className="-mx-4 flex gap-2.5 overflow-x-auto px-4 pb-2 pt-1 [scrollbar-width:none] lg:mx-0 lg:px-0">
        {semana.map((f) => { const n = pend.filter((d) => d.fecha === f).length, on = dia === f; return (
          <button key={f} type="button" aria-pressed={on} aria-label={`${diaNombre(f)}: ${n} domicilios`} onClick={() => setDia(on ? null : f)} className={`btn-press flex min-w-[62px] flex-col items-center rounded-[20px] px-2 py-2.5 lg:flex-1 ${on ? 'sis-grad' : 'bg-white shadow-[0_0_0_1px_#1b0e1009]'}`}>
            <span className="text-[0.78rem] opacity-75">{f === hoy() ? 'Hoy' : mayus(diaSemanaNombre(diaSemana(f)).slice(0, 3))}</span><b className="text-[1.3rem] font-semibold leading-tight">{Number(f.slice(8))}</b>
            <span className={`mt-1 h-5 min-w-5 rounded-full px-1.5 text-[0.75rem] font-semibold leading-5 ${n ? (on ? 'bg-white text-(--bo)' : 'bg-(--bs) text-(--bo)') : 'text-transparent'}`}>{n || '·'}</span>
          </button>) })}
      </div>
      <div className="w-full max-w-xl"><Segmentos opciones={[{ id: 'todos', nombre: 'Todos' }, { id: 'novaterra', nombre: 'Novaterra' }, { id: 'detal', nombre: 'Al detal' }]} valor={zona} onChange={setZona} /></div>
      {porConfirmar.length > 0 && <><Titulo sub="Avísales y anota lo que contesten">Esperando respuesta</Titulo><Rejilla tres>{porConfirmar.map((d) => <Pregunta key={d.id} d={d} />)}</Rejilla></>}
      {dias.map((f) => (
        <section key={f} className="flex flex-col gap-3.5">
          <Titulo>{cuando(f)}</Titulo>
          <Rejilla>{(['novaterra', 'detal'] as const).map((z) => { const ds = pend.filter((d) => d.fecha === f && d.zona === z); if (!ds.length) return null
            const dest = s.destinos.find((x) => x.zona === z); const cub = ds.reduce((a, d) => a + totalHuevos(enHuevos(d)), 0)
            return <Tarjeta key={z} lleno><Fila n={z === 'novaterra' ? 'truck' : 'house'} titulo={z === 'novaterra' ? 'Viaje a Novaterra' : 'Entregas al detal'} sub={`${dest?.hora ? `Sale ${hora12(dest.hora)} · ` : ''}${ds.length} ${ds.length === 1 ? 'entrega' : 'entregas'}, ${numCubetas(cub)} ${cub === 30 ? 'cubeta' : 'cubetas'}`} /><button type="button" onClick={() => setCancelar({ zona: z, fecha: f })} className="btn-press mt-3.5 min-h-11 w-full rounded-full bg-white/14 font-semibold ring-1 ring-white/20">No puedo ir este día</button></Tarjeta> })}</Rejilla>
          <Rejilla tres>{pend.filter((d) => d.fecha === f).map((d, i) => <TarjetaDomicilio key={d.id} d={d} n={i + 1} ir={ir} />)}</Rejilla>
        </section>
      ))}
      {!dias.length && !porConfirmar.length && <Vacio foto="AA.R" texto={dia ? `No hay domicilios para el ${diaNombre(dia)}.` : 'No hay domicilios pendientes.'}><Boton className="max-w-xs" icono="plus" onClick={() => ir('/domicilios/nuevo')}>Nuevo domicilio</Boton></Vacio>}
      <Boton tipo="suave" icono="calendar" onClick={() => ir('/viajes/dias')}>Cambiar los días de viaje</Boton>
      {cancelar && <NoPuedoIr {...cancelar} onCerrar={() => setCancelar(null)} />}
    </Pantalla>
  )
}

function TarjetaDomicilio({ d, n, ir }: { d: Domicilio; n: number; ir: (r: string) => void }) {
  const { estado: s, registrar } = useDatos()
  const cat = useCatalogo()
  const [conf, setConf] = useState(false)
  const c = s.clientes[d.clienteId]
  const u = ubicacion(c)
  const total = Object.entries(enHuevos(d)).reduce((a, [k, h]) => a + totalDetal(k, h, cat, s).total, 0)
  const sinPrecio = d.lineas.some((l) => !precioDetal(l.item, cat, s))
  // Si ese día ya salió el carro, la venta se registra al cerrar el viaje: aquí solo se marca la entrega.
  const enViaje = d.zona === 'novaterra' && Object.values(s.viajes).some((v) => v.fecha === d.fecha)
  return (
    <Tarjeta className="flex flex-col gap-3.5">
      <div className="flex items-center gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-(--ti) font-semibold text-white">{n}</span><div className="min-w-0 flex-1"><p className="truncate text-[1.08rem] font-semibold">{c?.nombre ?? 'Cliente'}</p>{d.hora && <p className="text-[0.86rem] text-(--se)">{hora12(d.hora)}</p>}</div><Etiqueta tono={d.zona === 'novaterra' ? 'dorado' : 'verde'}>{d.zona === 'novaterra' ? 'Novaterra' : 'Al detal'}</Etiqueta></div>
      <div className={`rounded-[20px] p-3.5 ${u.falta ? 'bg-(--als)' : 'bg-(--sv)'}`}>
        <div className="flex items-center gap-3"><Ficha n={u.falta ? 'alert' : u.casa ? 'house' : 'building'} size={46} /><div className="min-w-0 flex-1"><p className="text-[1.15rem] font-semibold leading-tight tracking-[-0.02em]">{u.titulo}</p>{u.casa && u.sub && <p className="text-[0.9rem] text-(--se)">{u.sub}</p>}{!u.casa && c?.municipio && <p className="text-[0.9rem] text-(--se)">{c.municipio}</p>}</div></div>
        {!u.casa && (c?.torre || c?.apto) && <div className="mt-3 flex gap-2.5">{([['Torre', c.torre], ['Apto', c.apto]] as const).filter(([, x]) => x).map(([t, x]) => <div key={t} className="flex-1 rounded-2xl bg-white px-3 py-2 text-center"><p className="text-[0.78rem] text-(--se)">{t}</p><p className="text-[1.45rem] font-semibold leading-tight tracking-[-0.03em]">{x}</p></div>)}</div>}
        {c?.indicaciones && <p className="mt-2.5 text-[0.9rem]">{c.indicaciones}</p>}
        {u.falta && c?.tel && <div className="mt-3 flex"><Accion n="chat" tono="verde" href={linkWhatsApp(c.tel, `Hola ${c.nombre}, ¿me confirmas el nombre del conjunto y la torre/apartamento para entregarte tu pedido de Avícola Nidus?`)} onClick={() => registrar('cliente.guardar', { id: c.id, pidioDato: true })}>{c.pidioDato ? 'Volver a pedir el dato' : 'Pedir el dato por WhatsApp'}</Accion></div>}
      </div>
      <ul className="flex flex-col gap-2">{d.lineas.map((l) => <li key={l.item} className="flex items-center gap-3"><Foto item={l.item} w={48} /><span className="min-w-0 flex-1">{nombreItem(l.item)}</span><b className="font-semibold">{l.cubetas} {l.cubetas === 1 ? 'cubeta' : 'cubetas'}</b></li>)}</ul>
      {d.nota && <p className="text-[0.9rem] text-(--se)">{d.nota}</p>}
      <div className="flex items-baseline justify-between border-t border-(--li) pt-3"><span className="text-(--se)">Cobrar</span><b className="text-[1.4rem] font-semibold tracking-[-0.03em]">{sinPrecio ? 'Sin precio' : moneda(total)}</b></div>
      <div className="flex gap-2"><Accion n="pin" href={linkMapa(c)}>Mapa</Accion>{c?.tel && <><Accion n="phone" href={`tel:${c.tel}`}>Llamar</Accion><Accion n="chat" tono="verde" href={linkWhatsApp(c.tel)}>Chat</Accion></>}</div>
      <Boton icono="check" onClick={() => (enViaje ? registrar('domicilio.estado', { id: d.id, estado: 'entregado' }) : ir(`/venta/domicilio/${d.id}`))}>{enViaje ? 'Ya lo entregué' : 'Entregar y cobrar'}</Boton>
      {enViaje && <NotaPie>Su venta se registra al cerrar el viaje</NotaPie>}
      <button type="button" onClick={() => setConf(true)} className="text-[0.88rem] font-semibold text-(--se)">Cancelar este domicilio</button>
      <Confirmar abierta={conf} titulo="¿Cancelar este domicilio?" texto={`El pedido de ${c?.nombre ?? 'este cliente'} sale de la agenda.`} si="Sí, cancelarlo" onSi={() => { setConf(false); registrar('domicilio.estado', { id: d.id, estado: 'cancelado' }) }} onNo={() => setConf(false)} />
    </Tarjeta>
  )
}

const mensaje = (nombre: string, motivo: string, nueva: string) => `Hola ${nombre}, hoy no podemos llegar (${motivo || 'imprevisto'}). ¿Te podemos entregar el ${diaNombre(nueva)}? Responde SÍ o NO. Gracias, Avícola Nidus.`

function Pregunta({ d }: { d: Domicilio }) {
  const { estado: s, registrar } = useDatos()
  const c = s.clientes[d.clienteId]
  const nueva = s.cancelados[`${d.zona}|${d.movidoDe}`]?.nueva ?? d.fecha
  return (
    <div className="flex flex-col gap-3 rounded-[24px] bg-(--als) p-4 text-(--al)">
      <Fila n="clock" titulo={c?.nombre ?? 'Cliente'} sub={`Le proponemos el ${diaNombre(nueva)}`} />
      <div className="flex"><Accion n="chat" tono="verde" href={linkWhatsApp(c?.tel, mensaje(c?.nombre ?? '', d.nota ?? '', nueva))}>Avisarle por WhatsApp</Accion></div>
      <div className="flex gap-2"><Accion n="check" tono="lleno" onClick={() => registrar('domicilio.respuesta', { id: d.id, respuesta: 'si', nuevaFecha: nueva })}>Dijo que sí</Accion><Accion n="x" onClick={() => registrar('domicilio.respuesta', { id: d.id, respuesta: 'no' })}>Dijo que no</Accion></div>
    </div>
  )
}

const MOTIVOS = ['El carro está dañado', 'Problemas en la vía', 'Problemas de salud', 'Otro']
function NoPuedoIr({ zona, fecha, onCerrar }: { zona: Zona; fecha: string; onCerrar: () => void }) {
  const { estado: s, registrar } = useDatos()
  const [motivo, setMotivo] = useState(MOTIVOS[0])
  const [otro, setOtro] = useState('')
  const dias = s.destinos.find((d) => d.zona === zona && d.activo)?.dias ?? []
  const op1 = proximaSalida(dias, sumarDias(fecha, 1)), op2 = proximaSalida(dias, sumarDias(op1, 1))
  const opciones = [op1, op2]
  const [nueva, setNueva] = useState(op1)
  const ds = Object.values(s.domicilios).filter((d) => d.zona === zona && d.fecha === fecha && d.estado === 'pendiente')
  const m = motivo === 'Otro' ? otro.trim() : motivo
  return (
    <Hoja abierta onCerrar={onCerrar} titulo="No puedo ir este día">
      <div className="flex flex-col gap-4">
        <p className="-mt-2 text-(--se)">{mayus(diaNombre(fecha))} · {ds.length} {ds.length === 1 ? 'domicilio' : 'domicilios'}</p>
        <Titulo>¿Qué pasó?</Titulo>
        <div className="flex flex-wrap gap-2">{MOTIVOS.map((x) => <button key={x} type="button" aria-pressed={motivo === x} onClick={() => setMotivo(x)} className={`btn-press min-h-11 rounded-full px-4 text-[0.92rem] font-medium ${motivo === x ? 'sis-grad' : 'bg-white shadow-[inset_0_0_0_1px_#1b0e1014]'}`}>{x}</button>)}</div>
        {motivo === 'Otro' && <Campo valor={otro} onChange={setOtro} placeholder="Cuéntalo en pocas palabras" />}
        <Titulo>¿Para qué día los pasamos?</Titulo>
        <div className="grid gap-2.5 sm:grid-cols-2">{opciones.map((f) => <Tarjeta key={f} elegida={nueva === f} onClick={() => setNueva(f)} className="!p-3.5"><Fila n="calendar" size={40} titulo={mayus(diaNombre(f))} /></Tarjeta>)}</div>
        <CampoFecha etiqueta="U otro día" valor={nueva} onChange={setNueva} />
        <div><p className="mb-1.5 text-[0.88rem] font-semibold">Así le llega a cada cliente</p><p className="rounded-[20px] rounded-tl-md bg-[#DCF8C6] p-4 text-[0.94rem] leading-relaxed">{mensaje(s.clientes[ds[0]?.clienteId]?.nombre ?? 'Marta', m, nueva)}</p></div>
        <Boton disabled={!m || nueva <= fecha} onClick={() => { registrar('viaje.cancelar_dia', { zona, fecha, motivo: m, nuevaFecha: nueva }); onCerrar() }}>Pasar los domicilios</Boton>
        <NotaPie>Después le avisas a cada uno con un toque</NotaPie>
      </div>
    </Hoja>
  )
}

export function NuevoDomicilio({ atras }: Nav) {
  const { estado: s, registrar } = useDatos()
  const cat = useCatalogo()
  const hayClientes = Object.values(s.clientes).some((x) => x.tipo !== 'mayor')
  const [modo, setModo] = useState<'ya' | 'nuevo'>(hayClientes ? 'ya' : 'nuevo')
  const [clienteId, setClienteId] = useState<string>()
  const [nuevo, setNuevo] = useState<Cliente>(() => ({ id: idNuevo('c'), tipo: 'novaterra', nombre: '', vivienda: 'conjunto' }))
  const c = modo === 'nuevo' ? nuevo : clienteId ? s.clientes[clienteId] : undefined
  const zona: Zona = c?.tipo === 'detal' ? 'detal' : 'novaterra'
  const sugerida = proximaSalida(s.destinos.find((d) => d.zona === zona && d.activo)?.dias ?? [], hoy())
  const [fechaPuesta, setFecha] = useState<string | null>(null)
  const fecha = fechaPuesta ?? sugerida
  const [hora, setHora] = useState('')
  const [v, setV] = useState<Record<string, number>>({})
  const [nota, setNota] = useState('')
  const [listo, setListo] = useState(false)
  const repetido = modo === 'nuevo' && (nuevo.tel?.length ?? 0) >= 10 ? Object.values(s.clientes).find((x) => x.tel === nuevo.tel && x.tipo !== 'mayor') : undefined
  const total = Object.entries(v).reduce((a, [k, h]) => a + totalDetal(k, h, cat, s).total, 0)
  const puede = !!c?.nombre.trim() && totalHuevos(v) > 0
  if (listo) return <Hecho titulo="Domicilio agendado" texto={`${c?.nombre} · ${diaNombre(fecha)}`} atras={atras} />
  const guardar = () => {
    if (modo === 'nuevo') registrar('cliente.guardar', { ...nuevo, nombre: nuevo.nombre.trim() })
    registrar('domicilio.guardar', { id: idNuevo('d'), clienteId: c!.id, zona, fecha, hora: hora || undefined, lineas: Object.entries(v).map(([item, h]) => ({ item, cubetas: Math.max(1, Math.round(h / CUBETA)) })), nota: nota || undefined })
    setListo(true)
    window.scrollTo({ top: 0 })
  }
  return (
    <Pantalla titulo="Nuevo domicilio" sub="Queda en la agenda del día" atras={atras} pie={<><ResumenPie v={v} /><Total a={`${conCubetas(totalHuevos(v))}`} b={moneda(total)} /><Boton disabled={!puede} onClick={guardar}>{!c?.nombre.trim() ? 'Falta el cliente' : !totalHuevos(v) ? 'Falta el pedido' : 'Agendar domicilio'}</Boton></>}>
      <Titulo>1. ¿Para quién es?</Titulo>
      {hayClientes && <Segmentos opciones={[{ id: 'ya', nombre: 'Ya es cliente' }, { id: 'nuevo', nombre: 'Cliente nuevo' }]} valor={modo} onChange={setModo} />}
      {modo === 'ya' ? <ElegirCliente tipos={['novaterra', 'detal']} valor={clienteId} onChange={setClienteId} /> : (
        <Tarjeta className="flex flex-col gap-4">
          <div className="grid gap-4 md:grid-cols-2"><Campo etiqueta="Celular" tipo="tel" numerico valor={nuevo.tel ?? ''} onChange={(x) => setNuevo({ ...nuevo, tel: x })} placeholder="300 123 4567" /><Campo etiqueta="Nombre" valor={nuevo.nombre} onChange={(x) => setNuevo({ ...nuevo, nombre: x })} placeholder="Ej. Marta Gómez" /></div>
          {repetido && <button type="button" onClick={() => { setClienteId(repetido.id); setModo('ya') }} className="btn-press rounded-2xl bg-(--oks) p-3.5 text-left text-[0.92rem] font-semibold text-(--ok)">Ese celular ya es de {repetido.nombre}. Toca para usarlo.</button>}
          <Opciones opciones={[{ id: 'novaterra', nombre: 'Novaterra', n: 'truck' }, { id: 'detal', nombre: 'Al detal', n: 'house' }]} valor={nuevo.tipo as Zona} onChange={(t) => setNuevo({ ...nuevo, tipo: t })} />
          <CamposUbicacion c={nuevo} poner={(p) => setNuevo((x) => ({ ...x, ...p }))} />
        </Tarjeta>
      )}
      <Titulo>2. ¿Qué día?</Titulo>
      <div className="grid grid-cols-2 gap-3"><CampoFecha etiqueta="Día" valor={fecha} onChange={setFecha} /><CampoFecha tipo="time" etiqueta="Hora (opcional)" valor={hora} onChange={setHora} /></div>
      <Titulo>3. ¿Qué pidió?</Titulo>
      <SelectorItems refs={refsVenta(!!c?.extraJumbo)} valores={v} onChange={setV} nota={(i) => { const p = precioDetal(i, cat, s); return p ? moneda(p) : 'Sin precio' }} />
      <Campo etiqueta="Nota (opcional)" valor={nota} onChange={setNota} placeholder="Ej. llamar antes de llegar" />
    </Pantalla>
  )
}
