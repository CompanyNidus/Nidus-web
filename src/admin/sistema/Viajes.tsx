// Viajes a Novaterra: cargar el carro, contar lo que volvió y registrar el dinero.
import { useState } from 'react'
import { useDatos } from './datos'
import { CantidadHuevos, CampoFecha, Dinero, SelectorItems, idNuevo, refsVenta, resumenItems, totalDetal, totalHuevos, useCatalogo } from './comunes'
import { Hecho } from './Inventario'
import { BANCOS, CUBETA, cubetasTexto, diaSemana, existencias, hoy, moneda, nombreItem, sumarDias, vendidoViaje, type Banco, type Viaje } from './motor'
import { Boton, Campo, Etiqueta, Fila, Icono, Pantalla, Segmentos, Tarjeta, Titulo, Vacio, diaNombre, diaSemanaNombre } from './ui'

type Nav = { ir: (r: string) => void; atras: () => void }

/** Próxima fecha de salida a partir de hoy, según los días de viaje. */
export function proximaSalida(dias: number[], desde = hoy()): string {
  if (!dias.length) return desde
  for (let i = 0; i < 8; i++) { const d = sumarDias(desde, i); if (dias.includes(diaSemana(d))) return d }
  return desde
}

export function Viajes({ ir, atras }: Nav) {
  const { estado: s } = useDatos()
  const viajes = Object.values(s.viajes).sort((a, b) => b.cargadoEn - a.cargadoEn)
  const abiertos = viajes.filter((v) => v.estado !== 'cerrado')
  return (
    <Pantalla titulo="Novaterra" sub="Viajes y dinero" atras={atras} pie={<Boton icono="truck" onClick={() => ir('/viajes/cargar')}>Cargar el carro</Boton>}>
      {abiertos.length > 0 && <Titulo>Pendientes</Titulo>}
      {abiertos.map((v) => <TarjetaViaje key={v.id} v={v} ir={ir} />)}
      <Titulo derecha={<button onClick={() => ir('/viajes/dias')} className="text-[0.85rem] font-semibold text-terra">Días de viaje</button>}>Anteriores</Titulo>
      {viajes.filter((v) => v.estado === 'cerrado').slice(0, 20).map((v) => <TarjetaViaje key={v.id} v={v} ir={ir} />)}
      {!viajes.length && <Vacio n="truck" texto="Todavía no hay viajes. Carga el carro para empezar." />}
    </Pantalla>
  )
}

export function TarjetaViaje({ v, ir }: { v: Viaje; ir: (r: string) => void }) {
  const cargado = v.cargado.reduce((a, c) => a + c.huevos, 0)
  return (
    <Tarjeta onClick={() => ir(`/viajes/${v.id}`)}>
      <Fila n="truck" tono="naranja" titulo={`${v.destino} · ${diaNombre(v.fecha, true)}`} sub={`Salieron ${cubetasTexto(cargado)}`}
        derecha={v.estado === 'cerrado' ? <Etiqueta tono="verde">{moneda(v.total ?? 0)}</Etiqueta> : v.estado === 'contado' ? <Etiqueta tono="dorado">Falta el dinero</Etiqueta> : <Etiqueta tono="borgona">En el carro</Etiqueta>} />
    </Tarjeta>
  )
}

// ─── Cargar el carro ────────────────────────────────────────────────────────

export function Cargar({ atras }: Nav) {
  const { estado: s, registrar } = useDatos()
  const dest = s.destinos.filter((d) => d.activo && d.zona === 'novaterra')
  const [fecha, setFecha] = useState(() => proximaSalida(dest.flatMap((d) => d.dias)))
  const [v, setV] = useState<Record<string, number>>({})
  const [listo, setListo] = useState(false)
  const hay = existencias(s, 'bodega')
  const refs = refsVenta(true).filter((r) => (r.color ? [`${r.id}.R`, `${r.id}.D`] : [r.id]).some((i) => (hay[i] ?? 0) > 0))
  const items = Object.fromEntries(Object.entries(v).filter(([k, h]) => h > 0 && h <= (hay[k] ?? 0)))
  if (listo) return <Hecho titulo="Carro cargado" texto={resumenItems(items)} atras={atras} />
  return (
    <Pantalla titulo="Cargar el carro" sub="Sale de la bodega" atras={atras} pie={<Boton disabled={!totalHuevos(items)} onClick={() => { registrar('carro.cargar', { viajeId: idNuevo('v'), destino: 'Novaterra', fecha, items }); setListo(true) }}>Cargar {cubetasTexto(totalHuevos(items))}</Boton>}>
      <CampoFecha etiqueta="¿Para qué día?" valor={fecha} onChange={setFecha} />
      {refs.length ? <Tarjeta className="!py-2"><SelectorItems refs={refs} valores={v} onChange={setV} hay={hay} /></Tarjeta> : <Vacio n="box" texto="No hay huevos en la bodega." />}
    </Pantalla>
  )
}

// ─── Cerrar viaje ───────────────────────────────────────────────────────────

export function Viaje({ id, atras }: { id: string; atras: () => void }) {
  const { estado: s, registrar } = useDatos()
  const cat = useCatalogo()
  const v = s.viajes[id]
  const [paso, setPaso] = useState<1 | 2>(v?.estado === 'contado' ? 2 : 1)
  const items = v ? [...new Set(v.cargado.map((c) => c.item))] : []
  const cargado = (item: string) => v!.cargado.filter((c) => c.item === item).reduce((a, c) => a + c.huevos, 0)
  const [vuelve, setVuelve] = useState<Record<string, number>>(() => Object.fromEntries(Object.entries(v?.volvio ?? {}).map(([k, x]) => [k, x.huevos])))
  const [lugares, setLugares] = useState<Record<string, 'bodega' | 'local'>>(() => Object.fromEntries(Object.entries(v?.volvio ?? {}).map(([k, x]) => [k, x.lugar])))
  const [efectivo, setEfectivo] = useState(v?.dinero?.efectivo ?? 0)
  const [trans, setTrans] = useState<{ banco: Banco; valor: number }[]>(v?.dinero?.transferencias ?? [])
  const [nuevoBanco, setNuevoBanco] = useState<Banco>('Bancolombia')
  const [nuevoValor, setNuevoValor] = useState(0)
  const [precios, setPrecios] = useState<Record<string, number>>(v?.dinero?.precios ?? {})
  const [confirmo, setConfirmo] = useState(false)
  const [listo, setListo] = useState<string | null>(null)

  if (!v) return <Pantalla titulo="Viaje" atras={atras}><Vacio n="truck" texto="No encontré este viaje." /></Pantalla>
  const cerrado = v.estado === 'cerrado'
  if (listo) return <Hecho titulo={listo} atras={atras} />

  // Lo vendido, con lo que escribió el usuario (antes de guardar el conteo).
  const vendido = Object.fromEntries(items.map((i) => [i, Math.max(0, cargado(i) - Math.min(vuelve[i] ?? 0, cargado(i)))]).filter(([, h]) => (h as number) > 0)) as Record<string, number>
  const vend = paso === 2 || cerrado ? vendidoViaje(v) : vendido
  const guardarConteo = () => {
    const vu = Object.fromEntries(items.map((i) => [i, { huevos: Math.min(vuelve[i] ?? 0, cargado(i)), lugar: lugares[i] ?? 'bodega' }]))
    registrar('viaje.volvio', { viajeId: id, vuelve: vu })
    setPaso(2)
  }

  if (cerrado) {
    return (
      <Pantalla titulo={`Viaje a ${v.destino}`} sub={diaNombre(v.fecha)} atras={atras}>
        <Tarjeta className="text-center"><p className="text-[0.8rem] uppercase tracking-wider text-[#706264]">Total del viaje</p><p className="text-[2.2rem] font-semibold text-terra">{moneda(v.total ?? 0)}</p></Tarjeta>
        <Tarjeta className="flex flex-col gap-2">{Object.entries(vend).map(([k, h]) => <p key={k} className="flex justify-between"><span>{nombreItem(k)}</span><b>{cubetasTexto(h)}</b></p>)}
          <div className="h-px bg-[#F0EAE5]" /><p className="flex justify-between"><span>Efectivo</span><b>{moneda(v.dinero?.efectivo ?? 0)}</b></p>
          {v.dinero?.transferencias.map((t, i) => <p key={i} className="flex justify-between"><span>Transferencia · {t.banco}</span><b>{moneda(t.valor)}</b></p>)}</Tarjeta>
      </Pantalla>
    )
  }

  if (paso === 1) {
    return (
      <Pantalla titulo="Lo que volvió" sub={`Viaje a ${v.destino} · ${diaNombre(v.fecha, true)}`} atras={atras} pie={<Boton disabled={false} onClick={guardarConteo}>Guardar lo que volvió</Boton>}>
        <Tarjeta className="!bg-[#FFF6E0] text-[0.9rem] text-[#4A3F41]">Cuenta lo que <b>no se vendió</b> y dime a dónde vuelve. Todavía no se cierra el viaje ni se envía nada a Siigo.</Tarjeta>
        {items.map((i) => (
          <Tarjeta key={i} className="flex flex-col gap-2">
            <div className="flex justify-between"><b>{nombreItem(i)}</b><span className="text-[0.85rem] text-[#706264]">salieron {cubetasTexto(cargado(i))}</span></div>
            <CantidadHuevos huevos={vuelve[i] ?? 0} onChange={(h) => setVuelve({ ...vuelve, [i]: h })} max={cargado(i)} etiqueta={nombreItem(i)} />
            {(vuelve[i] ?? 0) > 0 && <><p className="text-[0.85rem] font-semibold">Vuelve a</p><Segmentos opciones={[{ id: 'bodega', nombre: 'Bodega' }, { id: 'local', nombre: 'Local' }]} valor={lugares[i] ?? 'bodega'} onChange={(l) => setLugares({ ...lugares, [i]: l })} /></>}
            <p className="text-[0.82rem] text-[#706264]">Se vendieron {cubetasTexto(Math.max(0, cargado(i) - (vuelve[i] ?? 0)))}</p>
          </Tarjeta>
        ))}
      </Pantalla>
    )
  }

  // Paso 2: dinero
  const esperado = Object.entries(vend).reduce((a, [item, h]) => a + (precios[item] != null ? Math.round((precios[item] * h) / CUBETA) : totalDetal(item, h, cat, s).total), 0)
  const recibido = efectivo + trans.reduce((a, t) => a + t.valor, 0)
  const diff = recibido - esperado
  const cerrarViaje = () => {
    registrar('viaje.dinero', { viajeId: id, efectivo, transferencias: trans, precios, promos: {}, total: recibido, cerrar: true })
    setListo('Viaje cerrado y venta registrada')
  }
  const guardarTemporal = () => { registrar('viaje.dinero', { viajeId: id, efectivo, transferencias: trans, precios, promos: {}, cerrar: false }); setListo('Guardado. Lo terminas después.') }
  return (
    <Pantalla titulo="Dinero del viaje" sub={`Viaje a ${v.destino} · ${diaNombre(v.fecha, true)}`} atras={() => setPaso(1)}
      pie={<div className="flex flex-col gap-2"><Boton disabled={recibido <= 0 || (diff !== 0 && !confirmo)} onClick={cerrarViaje}>Cerrar viaje y registrar venta</Boton><Boton tipo="borde" onClick={guardarTemporal}>Guardar y terminar después</Boton></div>}>
      <Tarjeta className="flex flex-col gap-1">
        <p className="text-[0.8rem] uppercase tracking-wider text-[#706264]">Se vendió</p>
        {Object.entries(vend).map(([k, h]) => <p key={k} className="flex items-center justify-between"><span>{cubetasTexto(h)} · {nombreItem(k)}</span><b>{moneda(precios[k] != null ? Math.round((precios[k] * h) / CUBETA) : totalDetal(k, h, cat, s).total)}</b></p>)}
        <div className="my-1 h-px bg-[#F0EAE5]" /><p className="flex justify-between text-[1.05rem]"><span>Debe haber</span><b className="text-terra">{moneda(esperado)}</b></p>
      </Tarjeta>
      <Titulo>¿Cuánto llegó?</Titulo>
      <Tarjeta className="flex flex-col gap-3">
        <Dinero etiqueta="Efectivo" valor={efectivo} onChange={setEfectivo} />
        <div><p className="mb-1.5 px-1 text-[0.85rem] font-semibold">Transferencias (una por una)</p>
          {trans.map((t, i) => <div key={i} className="mb-2 flex items-center gap-2 rounded-2xl bg-[#F7F1EC] px-3 py-2"><Icono n="bank" className="text-terra" /><span className="flex-1 font-semibold">{t.banco}</span><b>{moneda(t.valor)}</b><button aria-label="Quitar" onClick={() => setTrans(trans.filter((_, j) => j !== i))} className="grid h-9 w-9 place-items-center text-[#B3261E]"><Icono n="trash" size={18} /></button></div>)}
          <div className="flex gap-2">{BANCOS.map((b) => <button key={b} onClick={() => setNuevoBanco(b)} className={`btn-press flex-1 rounded-2xl px-1 py-2.5 text-[0.82rem] font-semibold ${nuevoBanco === b ? 'bg-terra text-white' : 'bg-white shadow-[inset_0_0_0_1px_#6b0f1a22]'}`}>{b}</button>)}</div>
          <div className="mt-2 flex items-end gap-2"><div className="flex-1"><Dinero grande={false} valor={nuevoValor} onChange={setNuevoValor} /></div><button onClick={() => { if (nuevoValor > 0) { setTrans([...trans, { banco: nuevoBanco, valor: nuevoValor }]); setNuevoValor(0) } }} disabled={!nuevoValor} className="btn-press h-13 shrink-0 rounded-2xl bg-terra px-4 font-semibold text-white disabled:bg-[#D8CFCA]">Agregar</button></div>
        </div>
      </Tarjeta>
      <Tarjeta className={diff === 0 && recibido > 0 ? '!bg-[#E2F5E9]' : '!bg-[#FFF6E0]'}>
        <p className="flex justify-between text-[1.05rem]"><span>Recibido</span><b>{moneda(recibido)}</b></p>
        <p className="mt-1 font-semibold">{recibido === 0 ? 'Anota lo que llegó' : diff === 0 ? 'Cuadra perfecto' : diff < 0 ? `Falta ${moneda(-diff)}` : `Sobra ${moneda(diff)}`}</p>
        {diff !== 0 && recibido > 0 && <label className="mt-2 flex items-center gap-3 text-[0.9rem]"><input type="checkbox" checked={confirmo} onChange={(e) => setConfirmo(e.target.checked)} className="h-6 w-6 accent-[#6B0F1A]" />Confirmo que este es el total recibido</label>}
      </Tarjeta>
      <details className="rounded-2xl bg-white px-4 py-3"><summary className="cursor-pointer font-semibold">Cambiar precios de este viaje</summary>
        <div className="mt-3 flex flex-col gap-2">{Object.keys(vend).map((k) => <Dinero key={k} grande={false} etiqueta={`${nombreItem(k)} · por cubeta`} valor={precios[k] ?? totalDetal(k, CUBETA, cat, s).unit} onChange={(n) => setPrecios({ ...precios, [k]: n })} />)}</div></details>
    </Pantalla>
  )
}

// ─── Días de viaje ──────────────────────────────────────────────────────────

export function DiasViaje({ atras }: Nav) {
  const { estado: s, registrar } = useDatos()
  const [lista, setLista] = useState(() => s.destinos.length ? s.destinos : [{ id: 'novaterra', nombre: 'Novaterra', dias: [2, 5], hora: '10:00', activo: true, zona: 'novaterra' as const }, { id: 'detal', nombre: 'Domicilios al detal', dias: [1, 3, 5], hora: '15:00', activo: true, zona: 'detal' as const }])
  const cambiar = (i: number, p: Partial<(typeof lista)[number]>) => setLista(lista.map((d, j) => (j === i ? { ...d, ...p } : d)))
  return (
    <Pantalla titulo="Días de viaje" sub="Cuándo se sale a entregar" atras={atras} pie={<Boton onClick={() => { registrar('destinos.guardar', { destinos: lista }); atras() }}>Guardar</Boton>}>
      {lista.map((d, i) => (
        <Tarjeta key={d.id} className="flex flex-col gap-3">
          <Campo etiqueta="Nombre" valor={d.nombre} onChange={(n) => cambiar(i, { nombre: n })} />
          <div><p className="mb-1.5 px-1 text-[0.85rem] font-semibold">Días</p>
            <div className="flex gap-1.5">{[1, 2, 3, 4, 5, 6, 0].map((n) => <button key={n} aria-label={diaSemanaNombre(n)} onClick={() => cambiar(i, { dias: d.dias.includes(n) ? d.dias.filter((x) => x !== n) : [...d.dias, n] })} className={`btn-press h-11 flex-1 rounded-full text-[0.85rem] font-semibold ${d.dias.includes(n) ? 'bg-terra text-white' : 'bg-white shadow-[inset_0_0_0_1px_#6b0f1a22]'}`}>{diaSemanaNombre(n)[0].toUpperCase()}</button>)}</div></div>
          <label className="block"><span className="mb-1 block px-1 text-[0.85rem] font-semibold">Hora</span><input type="time" value={d.hora} onChange={(e) => cambiar(i, { hora: e.target.value })} className="h-13 w-full rounded-2xl border-0 bg-white px-4 text-[1.02rem] shadow-[inset_0_0_0_1px_#6b0f1a22]" /></label>
        </Tarjeta>
      ))}
    </Pantalla>
  )
}
