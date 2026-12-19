// Viajes a Novaterra: cargar el carro, contar lo que volvió y registrar el dinero.
import { useState } from 'react'
import { CampoFecha, CantidadHuevos, conCubetas, Dinero, ElegirBanco, idNuevo, ListaItems, nombreRef, numCubetas, refsVenta, SelectorItems, SelloBanco, totalDetal, totalHuevos, useCatalogo } from './comunes'
import { useDatos } from './datos'
import { ResumenPie } from './Inventario'
import { CUBETA, colorDe, cubetasTexto, diaSemana, existencias, hoy, moneda, nombreItem, sumarDias, vendidoViaje, type Banco, type Viaje } from './motor'
import { Barra, Boton, Campo, ConHuevo, ElegirLugar, Enlace, Etiqueta, Ficha, Fila, Foto, Hecho, Icono, Interruptor, Nota, NotaPie, Pantalla, Pasos, Rejilla, Tarjeta, Titulo, Total, Vacio, diaCorto, diaNombre, diaSemanaNombre, hora12, mayus } from './ui'

type Nav = { ir: (r: string) => void; atras: () => void }

/** Próxima fecha de salida a partir de hoy, según los días de viaje. */
export function proximaSalida(dias: number[], desde = hoy()): string {
  if (!dias.length) return desde
  for (let i = 0; i < 8; i++) { const d = sumarDias(desde, i); if (dias.includes(diaSemana(d))) return d }
  return desde
}

const cargadoDe = (v: Viaje) => v.cargado.reduce((a, c) => a + c.huevos, 0)

export function Viajes({ ir, atras }: Nav) {
  const { estado: s } = useDatos()
  const viajes = Object.values(s.viajes).sort((a, b) => b.cargadoEn - a.cargadoEn)
  const abiertos = viajes.filter((v) => v.estado !== 'cerrado'), cerrados = viajes.filter((v) => v.estado === 'cerrado')
  return (
    <Pantalla titulo="Viajes a Novaterra" sub="Lo que sale, lo que vuelve y el dinero" atras={atras} pie={<><Boton icono="truck" onClick={() => ir('/viajes/cargar')}>Cargar el carro</Boton><Boton tipo="borde" icono="calendar" onClick={() => ir('/viajes/dias')}>Días de viaje</Boton></>}>
      {!viajes.length && <Vacio n="truck" texto="Todavía no hay viajes. Carga el carro para empezar." />}
      {abiertos.length > 0 && <><Titulo>Por cerrar</Titulo><Rejilla>{abiertos.map((v) => <TarjetaViaje key={v.id} v={v} ir={ir} />)}</Rejilla></>}
      {cerrados.length > 0 && <><Titulo>Anteriores</Titulo><Rejilla>{cerrados.slice(0, 20).map((v) => <TarjetaViaje key={v.id} v={v} ir={ir} />)}</Rejilla></>}
    </Pantalla>
  )
}

export function TarjetaViaje({ v, ir }: { v: Viaje; ir: (r: string) => void }) {
  if (v.estado === 'cerrado') return <Tarjeta onClick={() => ir(`/viajes/${v.id}`)}><Fila n="truck" titulo={mayus(diaNombre(v.fecha))} sub={`${cubetasTexto(Object.values(vendidoViaje(v)).reduce((a, b) => a + b, 0))} vendidas`} derecha={<b className="text-[1.1rem] font-semibold text-(--ok)">{moneda(v.total ?? 0)}</b>} /></Tarjeta>
  const contado = v.estado === 'contado'
  return (
    <button type="button" onClick={() => ir(`/viajes/${v.id}`)} className="btn-press block w-full rounded-[24px] bg-(--als) p-4 text-left text-(--al) shadow-[0_0_0_1px_#b8893e26,0_20px_40px_-28px_#70490a80]">
      <Fila n="truck" titulo={contado ? 'Falta anotar el dinero' : 'Falta cerrar el viaje'} sub={`${v.destino}, ${diaCorto(v.fecha)} · salieron ${cubetasTexto(cargadoDe(v))}`} />
      <span className="mt-3 flex min-h-11 items-center justify-center rounded-full bg-white/75 text-[0.94rem] font-semibold text-(--bo)">{contado ? 'Anotar el dinero' : 'Cerrar el viaje'}</span>
    </button>
  )
}

// ─── Cargar el carro ────────────────────────────────────────────────────────

export function Cargar({ atras, ir }: Nav) {
  const { estado: s, registrar } = useDatos()
  const [fecha, setFecha] = useState(() => proximaSalida(s.destinos.filter((d) => d.activo && d.zona === 'novaterra').flatMap((d) => d.dias)))
  const [v, setV] = useState<Record<string, number>>({})
  const [listo, setListo] = useState(false)
  const hay = existencias(s, 'bodega')
  const pasado = Object.entries(v).some(([k, h]) => h > (hay[k] ?? 0))
  const pedidos = Object.values(s.domicilios).filter((d) => d.zona === 'novaterra' && d.fecha === fecha && d.estado === 'pendiente')
  const pedido: Record<string, number> = {}
  for (const d of pedidos) for (const l of d.lineas) pedido[l.item] = (pedido[l.item] ?? 0) + l.cubetas * CUBETA
  const hayPedido = totalHuevos(pedido) > 0
  if (listo) return <Hecho titulo={`${cubetasTexto(totalHuevos(v))} en el carro`} texto={`Para el ${diaNombre(fecha)}. Cuando vuelvas, cierra el viaje.`} atras={() => ir('/')}><ListaItems items={Object.entries(v).map(([item, huevos]) => ({ item, huevos }))} /></Hecho>
  return (
    <Pantalla titulo="Cargar el carro" sub="Sale de la bodega para Novaterra" atras={atras} pie={<><ResumenPie v={v} /><Total a="En el carro" b={`${conCubetas(totalHuevos(v))}`} />{pasado && <Nota n="alert" tono="rojo">Hay una cantidad mayor a lo que tienes.</Nota>}<Boton disabled={!totalHuevos(v) || pasado} onClick={() => { registrar('carro.cargar', { viajeId: idNuevo('v'), destino: 'Novaterra', fecha, items: v }); setListo(true); window.scrollTo({ top: 0 }) }}>Salir con esta carga</Boton><NotaPie>La venta se registra cuando cierres el viaje</NotaPie></>}>
      <CampoFecha etiqueta="¿Para qué día?" valor={fecha} onChange={setFecha} />
      {hayPedido && <div className="rounded-[24px] bg-(--als) p-4 text-(--al)"><Fila n="house" titulo="Ya pedido por clientes" sub={`${pedidos.length} ${pedidos.length === 1 ? 'domicilio' : 'domicilios'}: ${Object.entries(pedido).map(([k, h]) => `${numCubetas(h)} ${nombreItem(k)}`).join(', ')}`} /><button type="button" onClick={() => setV((x) => { const n = { ...x }; for (const [k, h] of Object.entries(pedido)) n[k] = Math.max(n[k] ?? 0, h); return n })} className="btn-press mt-3 min-h-11 w-full rounded-full bg-white/75 font-semibold text-(--bo)">Agregar lo pedido</button></div>}
      <Titulo>¿Cuántas cubetas llevas?</Titulo>
      {Object.keys(hay).length ? <SelectorItems refs={refsVenta(true)} valores={v} onChange={setV} hay={hay} /> : <Vacio foto="AA.R" texto="No hay huevos en la bodega. Registra primero una entrada." />}
    </Pantalla>
  )
}

// ─── Cerrar viaje ───────────────────────────────────────────────────────────

const PASOS = ['Lo que volvió', 'El dinero', 'Cerrado']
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
  const fecha = mayus(diaNombre(v.fecha))
  if (listo) return <Hecho titulo={listo} texto={v.total ? `Entraron ${moneda(v.total)}` : undefined} atras={atras} />

  if (v.estado === 'cerrado') {
    const vend = vendidoViaje(v)
    const pagos = [...(v.dinero?.efectivo ? [{ n: 'Efectivo', v: v.dinero.efectivo }] : []), ...(v.dinero?.transferencias ?? []).map((t) => ({ n: t.banco as string, v: t.valor }))]
    return (
      <Pantalla titulo={`Viaje a ${v.destino}`} sub={fecha} atras={atras} lado={<><Titulo>El dinero</Titulo><div className="sis-tarjeta px-4 py-1.5">{pagos.map((p, i) => <div key={i} className="flex items-center gap-3 border-b border-(--li) py-3 last:border-0">{p.n === 'Efectivo' ? <Ficha n="cash" size={38} /> : <SelloBanco banco={p.n} size={38} />}<span className="flex-1">{p.n}</span><b className="font-semibold">{moneda(p.v)}</b></div>)}</div></>}>
        <Tarjeta lleno className="!p-5"><p className="opacity-85">Entraron en total</p><p className="sis-grande mt-1 text-[2.6rem]">{moneda(v.total ?? 0)}</p><p className="mt-2 text-(--gl)">Salieron {cubetasTexto(cargadoDe(v))} y se vendieron {cubetasTexto(totalHuevos(vend))}</p></Tarjeta>
        <Titulo>Lo que se vendió</Titulo>
        <ListaItems items={Object.entries(vend).map(([item, huevos]) => ({ item, huevos }))} />
      </Pantalla>
    )
  }

  if (paso === 1) {
    const vendidos = items.reduce((a, i) => a + Math.max(0, cargado(i) - (vuelve[i] ?? 0)), 0)
    const guardarConteo = () => {
      registrar('viaje.volvio', { viajeId: id, vuelve: Object.fromEntries(items.map((i) => [i, { huevos: Math.min(vuelve[i] ?? 0, cargado(i)), lugar: lugares[i] ?? 'bodega' }])) })
      setPaso(2)
      window.scrollTo({ top: 0 })
    }
    return (
      <Pantalla titulo="Lo que volvió" sub={`${v.destino} · ${fecha}`} atras={atras} pie={<><Total a="Se vendieron" b={<span className="text-(--ok)">{cubetasTexto(vendidos)}</span>} /><Boton onClick={guardarConteo}>Seguir con el dinero</Boton><NotaPie>El viaje todavía no se cierra</NotaPie></>}>
        <Pasos pasos={PASOS} actual={0} />
        <Titulo sub="Si no volvió nada, déjalo en cero">Cuenta lo que no se vendió</Titulo>
        <Rejilla>
          {items.map((i) => { const vu = vuelve[i] ?? 0, c = colorDe(i); return (
            <Tarjeta key={i} className="flex flex-col gap-3.5">
              <div className="flex items-center gap-3.5"><Foto item={i} w={76} /><div className="min-w-0 flex-1"><p className="text-[1.05rem] font-semibold">{nombreRef(i)}</p>{c && <p className="text-[0.86rem] text-(--se)"><ConHuevo c={c}>{c === 'R' ? 'Rojo' : 'Decolorado'}</ConHuevo></p>}<p className="text-[0.86rem] text-(--se)">Salieron {cubetasTexto(cargado(i))}</p></div></div>
              <CantidadHuevos huevos={vu} onChange={(h) => setVuelve({ ...vuelve, [i]: h })} max={cargado(i)} etiqueta={nombreItem(i)} />
              {vu > 0 && <div className="flex flex-col gap-2"><p className="text-[0.88rem] font-semibold">¿Dónde quedaron?</p><ElegirLugar valor={lugares[i] ?? 'bodega'} onChange={(l) => setLugares({ ...lugares, [i]: l })} /></div>}
              <p className="rounded-xl bg-(--oks) px-3 py-2 text-[0.9rem] font-semibold text-(--ok)">Se vendieron {cubetasTexto(Math.max(0, cargado(i) - vu))}</p>
            </Tarjeta>) })}
        </Rejilla>
      </Pantalla>
    )
  }

  // Paso 2: dinero
  const vend = vendidoViaje(v)
  const valorDe = (item: string, h: number) => (precios[item] != null ? Math.round((precios[item] * h) / CUBETA) : totalDetal(item, h, cat, s).total)
  const esperado = Object.entries(vend).reduce((a, [item, h]) => a + valorDe(item, h), 0)
  const recibido = efectivo + trans.reduce((a, t) => a + t.valor, 0)
  const diff = recibido - esperado
  const cerrar = (fin: boolean) => {
    registrar('viaje.dinero', { viajeId: id, efectivo, transferencias: trans, precios, promos: {}, ...(fin ? { total: recibido } : {}), cerrar: fin })
    setListo(fin ? 'Viaje cerrado' : 'Guardado. Lo terminas después')
    window.scrollTo({ top: 0 })
  }
  return (
    <Pantalla titulo="El dinero" sub={`${v.destino} · ${fecha}`} atras={() => setPaso(1)}
      pie={<>
        <Total a="Anotado" b={moneda(recibido)} />
        {recibido > 0 && (diff === 0 ? <Nota n="check" tono="verde">Cuadra perfecto</Nota> : <Nota n="alert" tono="dorado"><span className="flex items-center justify-between gap-3"><span>{diff < 0 ? `Faltan ${moneda(-diff)}` : `Sobran ${moneda(diff)}`}. ¿Está bien así?</span><Interruptor valor={confirmo} onChange={setConfirmo} etiqueta="Está bien así" /></span></Nota>)}
        <Boton disabled={recibido <= 0 || (diff !== 0 && !confirmo)} onClick={() => cerrar(true)}>Cerrar viaje y registrar venta</Boton>
        <Boton tipo="borde" onClick={() => cerrar(false)}>Guardar y terminar después</Boton></>}>
      <Pasos pasos={PASOS} actual={1} />
      <Tarjeta lleno className="!p-5"><p className="opacity-85">Debe haber entrado</p><p className="sis-grande mt-1 text-[2.7rem]">{moneda(esperado)}</p>
        <div className="mt-4"><Barra valor={recibido} max={esperado} color="#F0CFA0" fondo="#ffffff2e" /></div>
        <p className="mt-2.5 flex justify-between gap-3 text-[0.9rem]"><span>Anotado {moneda(recibido)}</span><span className="text-(--gl)">{diff < 0 ? `Falta ${moneda(-diff)}` : diff > 0 ? `Sobra ${moneda(diff)}` : 'Completo'}</span></p></Tarjeta>
      <div className="grid items-start gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-3"><Titulo>Efectivo</Titulo><Tarjeta className="flex flex-col gap-3"><Fila n="cash" titulo="Billetes y monedas" sub="Todo lo que trajeron" /><Dinero grande valor={efectivo} onChange={setEfectivo} etiqueta="Total en efectivo" /></Tarjeta></div>
        <div className="flex flex-col gap-3"><Titulo sub="Anótalas una por una">Transferencias</Titulo>
          <Tarjeta className="flex flex-col gap-3">
            {trans.map((t, i) => <div key={i} className="flex items-center gap-3 border-b border-(--li) pb-3"><SelloBanco banco={t.banco} size={38} /><span className="flex-1">{t.banco}</span><b className="font-semibold">{moneda(t.valor)}</b><button type="button" aria-label="Quitar transferencia" onClick={() => setTrans(trans.filter((_, j) => j !== i))} className="btn-press grid h-10 w-10 place-items-center rounded-full text-(--bo)"><Icono n="trash" size={18} /></button></div>)}
            <ElegirBanco banco={nuevoBanco} onBanco={(b) => setNuevoBanco(b as Banco)} />
            <Dinero valor={nuevoValor} onChange={setNuevoValor} etiqueta="Valor de la transferencia" />
            <Boton tipo="suave" icono="plus" disabled={!nuevoValor} onClick={() => { setTrans([...trans, { banco: nuevoBanco, valor: nuevoValor }]); setNuevoValor(0) }}>Agregar transferencia</Boton>
          </Tarjeta></div>
      </div>
      <Titulo sub="Con los precios y promociones de la página. Si vendiste a otro precio, cámbialo">Lo que se vendió</Titulo>
      <div className="sis-tarjeta px-4 py-1.5">{Object.entries(vend).map(([k, h]) => <div key={k} className="flex flex-wrap items-center gap-3 border-b border-(--li) py-3 last:border-0"><Foto item={k} w={56} /><div className="min-w-0 flex-1"><p className="font-medium">{nombreItem(k)}</p><p className="text-[0.84rem] text-(--se)">{cubetasTexto(h)} · {moneda(valorDe(k, h))}</p></div><div className="w-[132px]"><Dinero chico etiqueta={`Precio por cubeta de ${nombreItem(k)}`} valor={precios[k] ?? totalDetal(k, CUBETA, cat, s).unit} onChange={(n) => setPrecios({ ...precios, [k]: n })} /></div></div>)}
        {!Object.keys(vend).length && <p className="py-5 text-center text-(--se)">No se vendió nada en este viaje.</p>}</div>
    </Pantalla>
  )
}

// ─── Días de viaje ──────────────────────────────────────────────────────────

export function DiasViaje({ atras }: Nav) {
  const { estado: s, registrar } = useDatos()
  const [lista, setLista] = useState(() => s.destinos.length ? s.destinos : [{ id: 'novaterra', nombre: 'Novaterra', dias: [2, 5], hora: '10:00', activo: true, zona: 'novaterra' as const }, { id: 'detal', nombre: 'Domicilios al detal', dias: [1, 3, 5], hora: '15:00', activo: true, zona: 'detal' as const }])
  const cambiar = (i: number, p: Partial<(typeof lista)[number]>) => setLista(lista.map((d, j) => (j === i ? { ...d, ...p } : d)))
  const proximos = lista.filter((d) => d.activo && d.dias.length).flatMap((d) => { const a = proximaSalida(d.dias); return [a, proximaSalida(d.dias, sumarDias(a, 1))].map((f) => ({ d, f })) }).sort((a, b) => a.f.localeCompare(b.f))
  return (
    <Pantalla titulo="Días de viaje" sub="Cuándo se sale a entregar" atras={atras} lado={proximos.length > 0 && <><Titulo>Próximos viajes</Titulo><div className="sis-tarjeta px-4 py-1.5">{proximos.map(({ d, f }) => <div key={d.id + f} className="border-b border-(--li) py-3 last:border-0"><Fila n="calendar" size={40} titulo={mayus(diaNombre(f))} sub={`${d.nombre} · ${hora12(d.hora)}`} derecha={f === hoy() ? <Etiqueta tono="verde">Hoy</Etiqueta> : undefined} /></div>)}</div></>}
      pie={<Boton onClick={() => { registrar('destinos.guardar', { destinos: lista }); atras() }}>Guardar los días</Boton>}>
      <Rejilla>
        {lista.map((d, i) => (
          <Tarjeta key={d.id} className="flex flex-col gap-4">
            <Fila n={d.zona === 'novaterra' ? 'truck' : 'house'} titulo={d.nombre} sub={d.activo ? 'Activo' : 'En pausa'} derecha={<Interruptor valor={d.activo} onChange={(x) => cambiar(i, { activo: x })} etiqueta={`${d.nombre} activo`} />} />
            <div><p className="mb-2 text-[0.88rem] font-semibold">Días</p><div className="flex gap-1.5">{[1, 2, 3, 4, 5, 6, 0].map((n) => <button key={n} type="button" aria-label={diaSemanaNombre(n)} aria-pressed={d.dias.includes(n)} onClick={() => cambiar(i, { dias: d.dias.includes(n) ? d.dias.filter((x) => x !== n) : [...d.dias, n] })} className={`btn-press h-12 min-w-0 flex-1 rounded-2xl text-[0.88rem] font-semibold ${d.dias.includes(n) ? 'sis-grad' : 'bg-(--sv) text-(--se)'}`}>{mayus(diaSemanaNombre(n).slice(0, 2))}</button>)}</div></div>
            <div className="grid grid-cols-2 gap-3"><Campo etiqueta="Nombre" valor={d.nombre} onChange={(n) => cambiar(i, { nombre: n })} /><CampoFecha tipo="time" etiqueta="Hora" valor={d.hora} onChange={(h) => cambiar(i, { hora: h })} /></div>
          </Tarjeta>
        ))}
      </Rejilla>
      <span className="lg:hidden"><Enlace onClick={atras}>Volver sin guardar</Enlace></span>
    </Pantalla>
  )
}
