// Inventario: existencias, entrada, mover, pesaje, huevos dañados, lotes e historial.
import { useState } from 'react'
import { useDatos } from './datos'
import { Dinero as _d, SelectorItems, refsSinPesar, refsVenta, resumenItems, totalHuevos, CantidadCubetas, CantidadHuevos } from './comunes'
import {
  CUBETA, LOTES, OTRAS, PESADAS, SIN_PESAR, cubetasTexto, detalleItem, existencias, hoy, loteNombre, nombreItem, resumenInventario, sobrantesLote, totalesLote,
  type Lugar,
} from './motor'
import { Boton, Campo, Confirmar, Etiqueta, Fila, Ficha, Icono, Pantalla, Segmentos, Tarjeta, Titulo, Vacio, diaNombre, hora } from './ui'
void _d

type Nav = { ir: (r: string) => void; atras: () => void }

const LUGARES = [{ id: 'bodega', nombre: 'Bodega' }, { id: 'local', nombre: 'Local' }] as const
const lugarNombre = (l?: string) => (l === 'local' ? 'Local' : l === 'carro' ? 'Carro' : 'Bodega')

function ElegirLote({ valor, onChange }: { valor: string; onChange: (l: string) => void }) {
  return <Segmentos opciones={LOTES.map((l) => ({ id: l.id, nombre: l.nombre.replace('Lote ', ''), color: l.color }))} valor={valor} onChange={onChange} />
}

// ─── Inventario ─────────────────────────────────────────────────────────────

export function Inventario({ ir, atras }: Nav) {
  const { estado: s } = useDatos()
  const [lugar, setLugar] = useState<'todo' | Lugar>('todo')
  const [abierto, setAbierto] = useState<string | null>(null)
  const r = resumenInventario(s, lugar === 'todo' ? undefined : lugar)
  const ex = lugar === 'todo' ? sumar(existencias(s, 'bodega'), existencias(s, 'local')) : existencias(s, lugar)
  const lotes = totalesLote(s)
  const abiertos = lotes.filter((l) => l.abierto)
  return (
    <Pantalla titulo="Inventario" sub="Lo que hay ahora" atras={atras}>
      <Segmentos opciones={[{ id: 'todo', nombre: 'Todo' }, { id: 'bodega', nombre: 'Bodega' }, { id: 'local', nombre: 'Local' }]} valor={lugar} onChange={setLugar} />

      <div className="relative overflow-hidden rounded-[1.8rem] bg-[linear-gradient(150deg,#8A1B2E,#6B0F1A_55%,#3D0710)] p-5 text-cream-lt shadow-[0_28px_50px_-28px_#6b0f1a]">
        <p className="text-[0.8rem] uppercase tracking-[0.12em] text-yolk-lt">Total de huevos</p>
        <p className="mt-1 text-[2.6rem] font-semibold leading-none tracking-tight">{Math.round(r.total / CUBETA).toLocaleString('es-CO')}<span className="ml-2 text-[1.1rem] font-medium text-cream/70">cubetas</span></p>
        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          {[['Pesadas', r.pesadas], ['Por pesar', r.porPesar], ['Criollo y picado', r.otras]].map(([n, v]) => (
            <div key={n as string} className="rounded-2xl bg-white/10 px-1 py-2.5"><p className="text-[1.15rem] font-semibold">{Math.round((v as number) / CUBETA)}</p><p className="text-[0.7rem] text-cream/75">{n}</p></div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {([['in', 'Entrada', 'verde', '/entrada'], ['scale', 'Pesaje', 'dorado', '/pesaje'], ['swap', 'Mover', 'azul', '/mover'], ['crack', 'Dañados', 'rojo', '/danados']] as const).map(([n, t, tono, ruta]) => (
          <button key={t} onClick={() => ir(ruta)} className="btn-press flex flex-col items-center gap-1.5 rounded-2xl bg-white p-2.5 text-[0.78rem] font-semibold shadow-[0_14px_28px_-22px_#1b0e1066]"><Ficha n={n} tono={tono} size={40} />{t}</button>
        ))}
      </div>

      {r.porPesar > 0 && (
        <Tarjeta className="!bg-[#FFF6E0]" onClick={() => ir('/pesaje')}>
          <Fila n="scale" tono="dorado" titulo={`${Math.round(r.porPesar / CUBETA)} cubetas por pesar`} sub="Toca para pesarlas y pasarlas a sus referencias" />
        </Tarjeta>
      )}

      <Titulo>Por referencia</Titulo>
      <Tarjeta className="!p-2">
        {[...PESADAS.map((p) => ({ id: p.id, nombre: p.nombre, color: true })), ...OTRAS.map((o) => ({ id: o.id, nombre: o.nombre, color: false })), ...SIN_PESAR.map((x) => ({ id: x.id, nombre: x.nombre, color: false }))].map((ref) => {
          const items = ref.color ? [`${ref.id}.R`, `${ref.id}.D`] : [ref.id]
          const total = items.reduce((a, i) => a + (ex[i] ?? 0), 0)
          if (!total && (ref.id === 'XJ' || ref.id.startsWith('SP.'))) return null
          const open = abierto === ref.id
          return (
            <div key={ref.id} className="border-b border-[#F0EAE5] last:border-0">
              <button onClick={() => setAbierto(open ? null : ref.id)} className="btn-press flex w-full items-center gap-3 px-2 py-3 text-left">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#F5E6E4] text-[0.85rem] font-bold text-terra">{ref.id.replace('SP.', '').slice(0, 3)}</span>
                <span className="min-w-0 flex-1"><span className="block font-semibold">{ref.nombre}</span>
                  {ref.color && <span className="text-[0.8rem] text-[#706264]">Rojo {Math.round((ex[`${ref.id}.R`] ?? 0) / CUBETA)} · Decolorado {Math.round((ex[`${ref.id}.D`] ?? 0) / CUBETA)}</span>}</span>
                <span className="text-right"><span className="block text-[1.2rem] font-semibold">{cubetasTexto(total)}</span></span>
                <Icono n={open ? 'up' : 'down'} size={16} className="text-[#B7A9A6]" />
              </button>
              {open && (
                <div className="mx-2 mb-3 rounded-2xl bg-[#F7F1EC] p-3 text-[0.9rem]">
                  {items.map((it) => {
                    const d = detalleItem(s, it)
                    const filas = Object.entries(d).filter(([, v]) => v > 0)
                    return (
                      <div key={it} className="py-1">
                        {ref.color && <p className="font-semibold">{nombreItem(it)}</p>}
                        {filas.length ? filas.map(([k, v]) => { const [l, g] = k.split('|'); return <p key={k} className="flex justify-between text-[#4A3F41]"><span>{loteNombre(l)} · {lugarNombre(g)}</span><span>{cubetasTexto(v)}</span></p> }) : <p className="text-[#706264]">Sin existencias</p>}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
        {!r.total && <Vacio n="box" texto="Todavía no hay huevos. Empieza con una «Entrada»." />}
      </Tarjeta>

      <Titulo derecha={<button onClick={() => ir('/lotes')} className="text-[0.85rem] font-semibold text-terra">Ver y cerrar lotes</button>}>Lotes abiertos</Titulo>
      {abiertos.length ? abiertos.map((l) => (
        <Tarjeta key={l.id} onClick={() => ir(`/lotes/${l.id}`)}>
          <Fila n="box" tono={l.id === 'R' ? 'rojo' : l.id === 'V' ? 'verde' : 'gris'} titulo={loteNombre(l.id)} sub={`Desde el ${diaNombre(new Date(l.desde).toLocaleDateString('en-CA', { timeZone: 'America/Bogota' }), true)}`} derecha={<span className="font-semibold">{cubetasTexto(l.huevos)}</span>} />
        </Tarjeta>
      )) : <Vacio n="box" texto="No hay lotes abiertos." />}

      <Boton tipo="suave" icono="history" onClick={() => ir('/historial')}>Ver historial</Boton>
    </Pantalla>
  )
}

const sumar = (a: Record<string, number>, b: Record<string, number>) => { const r = { ...a }; for (const [k, v] of Object.entries(b)) r[k] = (r[k] ?? 0) + v; return r }

// ─── Entrada ────────────────────────────────────────────────────────────────

export function Entrada({ atras }: Nav) {
  const { registrar, estado: s } = useDatos()
  const [lote, setLote] = useState('R')
  const [lugar, setLugar] = useState<'bodega' | 'local'>('bodega')
  const [tipo, setTipo] = useState<'pesadas' | 'sin'>('pesadas')
  const [v, setV] = useState<Record<string, number>>({})
  const [listo, setListo] = useState(false)
  const total = totalHuevos(v)
  const guardar = () => {
    // Una entrada se cuenta en cubetas completas.
    const items: Record<string, number> = {}
    for (const [k, h] of Object.entries(v)) if (h >= CUBETA) items[k] = Math.floor(h / CUBETA)
    registrar('entrada.registrar', { lote, lugar, items })
    setListo(true)
  }
  if (listo) return <Hecho titulo="Entrada guardada" texto={`${resumenItems(v)} · ${loteNombre(lote)} · ${lugarNombre(lugar)}`} atras={atras} otra={() => { setV({}); setListo(false) }} otraTexto="Otra entrada" />
  return (
    <Pantalla titulo="Entrada de producto" sub="Lo que llegó de la granja" atras={atras} pie={<Boton disabled={total < CUBETA} onClick={guardar}>Guardar entrada</Boton>}>
      <Tarjeta className="flex flex-col gap-3">
        <div><p className="mb-1.5 px-1 text-[0.85rem] font-semibold text-[#4A3F41]">¿De qué lote?</p><ElegirLote valor={lote} onChange={setLote} /></div>
        <div><p className="mb-1.5 px-1 text-[0.85rem] font-semibold text-[#4A3F41]">¿Dónde queda?</p><Segmentos opciones={[...LUGARES]} valor={lugar} onChange={setLugar} /></div>
        <div><p className="mb-1.5 px-1 text-[0.85rem] font-semibold text-[#4A3F41]">¿Cómo llegó?</p><Segmentos opciones={[{ id: 'pesadas', nombre: 'Ya pesadas' }, { id: 'sin', nombre: 'Sin pesar' }]} valor={tipo} onChange={(t) => { setTipo(t); setV({}) }} /></div>
      </Tarjeta>
      <Tarjeta className="!py-2"><SelectorItems refs={tipo === 'sin' ? refsSinPesar : refsVenta(true)} valores={v} onChange={setV} unidad="cubetas" /></Tarjeta>
      {!s.lotes[lote] && <p className="px-1 text-[0.85rem] text-[#706264]">Es la primera entrada del {loteNombre(lote).toLowerCase()}: se abre solo.</p>}
    </Pantalla>
  )
}

export function Hecho({ titulo, texto, atras, otra, otraTexto }: { titulo: string; texto?: string; atras: () => void; otra?: () => void; otraTexto?: string }) {
  return (
    <Pantalla titulo={titulo} pie={<div className="flex flex-col gap-2"><Boton onClick={atras}>Listo</Boton>{otra && <Boton tipo="borde" onClick={otra}>{otraTexto}</Boton>}</div>}>
      <div className="mt-10 flex flex-col items-center gap-3 text-center"><Ficha n="check" tono="verde" size={72} /><h2 className="text-[1.5rem] font-semibold">{titulo}</h2>{texto && <p className="max-w-xs text-[#4A3F41]">{texto}</p>}</div>
    </Pantalla>
  )
}

// ─── Mover ──────────────────────────────────────────────────────────────────

export function Mover({ atras }: Nav) {
  const { registrar, estado: s } = useDatos()
  const [de, setDe] = useState<'bodega' | 'local'>('bodega')
  const [v, setV] = useState<Record<string, number>>({})
  const [listo, setListo] = useState(false)
  const a = de === 'bodega' ? 'local' : 'bodega'
  const hay = existencias(s, de)
  const refs = refsVenta(true).filter((r) => (r.color ? [`${r.id}.R`, `${r.id}.D`] : [r.id]).some((i) => (hay[i] ?? 0) > 0))
  const sinPesar = refsSinPesar.filter((r) => (hay[r.id] ?? 0) > 0)
  const pasa = Object.fromEntries(Object.entries(v).filter(([k, h]) => h > 0 && h <= (hay[k] ?? 0)))
  const guardar = () => { registrar('mover', { de, a, items: pasa }); setListo(true) }
  if (listo) return <Hecho titulo="Movimiento guardado" texto={`De ${lugarNombre(de)} a ${lugarNombre(a)}: ${resumenItems(pasa)}`} atras={atras} otra={() => { setV({}); setListo(false) }} otraTexto="Otro movimiento" />
  return (
    <Pantalla titulo="Mover huevos" sub="Entre bodega y local" atras={atras} pie={<Boton disabled={!totalHuevos(pasa)} onClick={guardar}>Mover a {lugarNombre(a).toLowerCase()}</Boton>}>
      <Tarjeta><p className="mb-1.5 px-1 text-[0.85rem] font-semibold text-[#4A3F41]">¿De dónde salen?</p><Segmentos opciones={[...LUGARES]} valor={de} onChange={(x) => { setDe(x); setV({}) }} /></Tarjeta>
      {refs.length || sinPesar.length ? (
        <Tarjeta className="!py-2"><SelectorItems refs={[...refs, ...sinPesar]} valores={v} onChange={setV} hay={hay} /></Tarjeta>
      ) : <Vacio n="box" texto={`No hay huevos en ${lugarNombre(de).toLowerCase()}.`} />}
    </Pantalla>
  )
}

// ─── Pesaje ─────────────────────────────────────────────────────────────────

export function Pesaje({ atras }: Nav) {
  const { registrar, estado: s } = useDatos()
  const sinPesar = Object.entries(s.stock).filter(([k, v]) => k.split('|')[2]?.startsWith('SP.') && !k.includes('|carro|') && v > 0).map(([k, v]) => ({ k, lote: k.split('|')[0], lugar: k.split('|')[1], item: k.split('|')[2], huevos: v }))
  const [sel, setSel] = useState<string | null>(null)
  const [cubetas, setCubetas] = useState(0)
  const [salio, setSalio] = useState<Record<string, number>>({})
  const [paso, setPaso] = useState(1)
  const [listo, setListo] = useState<string | null>(null)
  const o = sinPesar.find((x) => x.k === sel)
  const maxCub = o ? Math.floor(o.huevos / CUBETA) : 0
  const entran = cubetas * CUBETA
  const sale = totalHuevos(salio)
  const falta = Math.max(0, entran - sale)
  const exceso = sale > entran
  const guardar = () => {
    if (!o) return
    registrar('pesaje.registrar', { lote: o.lote, lugar: o.lugar, origen: o.item, cubetas, salio })
    setListo(falta ? `Entraron ${cubetasTexto(entran)}. Faltaron ${falta} huevos y quedaron como dañados.` : `Entraron ${cubetasTexto(entran)} y se pasaron a sus referencias.`)
  }
  if (listo) return <Hecho titulo="Pesaje listo" texto={listo} atras={atras} />
  if (!sinPesar.length) return <Pantalla titulo="Pesaje" atras={atras}><Vacio n="scale" texto="No hay cubetas por pesar. Cuando entre producto «sin pesar», aparece aquí." /></Pantalla>
  return (
    <Pantalla titulo="Pesaje" sub={`Paso ${paso} de 3`} atras={paso === 1 ? atras : () => setPaso(paso - 1)}
      pie={paso === 1 ? <Boton disabled={!o || !cubetas} onClick={() => setPaso(2)}>Siguiente</Boton> : paso === 2 ? <Boton disabled={!sale || exceso} onClick={() => setPaso(3)}>Revisar</Boton> : <Boton onClick={guardar}>Guardar pesaje</Boton>}>
      {paso === 1 && (<>
        <Titulo>¿Qué vas a pesar?</Titulo>
        {sinPesar.map((x) => (
          <Tarjeta key={x.k} onClick={() => { setSel(x.k); setCubetas(Math.min(cubetas, Math.floor(x.huevos / CUBETA))) }} className={sel === x.k ? 'ring-2 ring-terra' : ''}>
            <Fila n="box" tono="dorado" titulo={nombreItem(x.item)} sub={`${loteNombre(x.lote)} · ${lugarNombre(x.lugar)}`} derecha={<span className="font-semibold">{cubetasTexto(x.huevos)}</span>} />
          </Tarjeta>
        ))}
        {o && <Tarjeta><p className="mb-2 font-semibold">¿Cuántas cubetas vas a pesar?</p><CantidadCubetas cubetas={cubetas} onChange={setCubetas} max={maxCub} etiqueta="Cubetas a pesar" /></Tarjeta>}
      </>)}
      {paso === 2 && (<>
        <Tarjeta className="!bg-[#FFF6E0]"><p className="font-semibold">Anota cuánto salió de cada referencia</p><p className="text-[0.88rem] text-[#4A3F41]">Entraron {cubetasTexto(entran)}. Lo que no anotes cuenta como dañado.</p>
          <p className={`mt-2 text-[1.1rem] font-semibold ${exceso ? 'text-[#B3261E]' : ''}`}>{exceso ? `Te pasaste por ${sale - entran} huevos` : `Anotado ${cubetasTexto(sale)} · faltan ${falta} huevos`}</p></Tarjeta>
        <Tarjeta className="!py-2"><SelectorItems refs={refsVenta(true)} valores={salio} onChange={setSalio} /></Tarjeta>
      </>)}
      {paso === 3 && o && (
        <Tarjeta className="flex flex-col gap-2">
          <p className="font-semibold">Se pesan {cubetasTexto(entran)} de {nombreItem(o.item).toLowerCase()}</p>
          <p className="text-[0.9rem] text-[#4A3F41]">{loteNombre(o.lote)} · {lugarNombre(o.lugar)}</p>
          <div className="my-1 h-px bg-[#F0EAE5]" />
          {Object.entries(salio).filter(([, h]) => h > 0).map(([k, h]) => <p key={k} className="flex justify-between"><span>{nombreItem(k)}</span><span className="font-semibold">{cubetasTexto(h)}</span></p>)}
          {falta > 0 && <p className="flex justify-between text-[#B3261E]"><span>Dañados (faltantes)</span><span className="font-semibold">{falta} huevos</span></p>}
        </Tarjeta>
      )}
    </Pantalla>
  )
}

// ─── Dañados ────────────────────────────────────────────────────────────────

export function Danados({ atras }: Nav) {
  const { registrar, estado: s } = useDatos()
  const [lugar, setLugar] = useState<'bodega' | 'local'>('bodega')
  const [item, setItem] = useState('')
  const [h, setH] = useState(0)
  const [motivo, setMotivo] = useState('Se quebraron')
  const [nota, setNota] = useState('')
  const [listo, setListo] = useState(false)
  const hay = existencias(s, lugar)
  const refs = refsVenta(true).filter((r) => (r.color ? [`${r.id}.R`, `${r.id}.D`] : [r.id]).some((i) => (hay[i] ?? 0) > 0))
  const todos = Object.keys(hay).filter((k) => !k.startsWith('SP.') || true)
  const mes = hoy().slice(0, 7)
  const lista = s.danados.filter((d) => !d.anulado && diaDe2(d.en).startsWith(mes))
  const total = lista.reduce((a, d) => a + d.huevos, 0)
  const guardar = () => { registrar('danado.registrar', { item, huevos: h, lugar, motivo, nota: nota || undefined }); setListo(true) }
  if (listo) return <Hecho titulo="Dañados guardados" texto={`${cubetasTexto(h)} de ${nombreItem(item)} salieron del inventario.`} atras={atras} otra={() => { setH(0); setItem(''); setNota(''); setListo(false) }} otraTexto="Registrar otros" />
  return (
    <Pantalla titulo="Huevos dañados" sub="Los que se quiebran o se pierden" atras={atras} pie={<Boton disabled={!item || !h || h > (hay[item] ?? 0)} onClick={guardar}>Registrar dañados</Boton>}>
      <Tarjeta className="flex flex-col gap-3">
        <div><p className="mb-1.5 px-1 text-[0.85rem] font-semibold">¿Dónde estaban?</p><Segmentos opciones={[...LUGARES]} valor={lugar} onChange={(x) => { setLugar(x); setItem('') }} /></div>
        <div><p className="mb-1.5 px-1 text-[0.85rem] font-semibold">¿Cuáles?</p>
          <div className="flex flex-wrap gap-2">{todos.map((k) => <button key={k} onClick={() => setItem(k)} className={`btn-press rounded-full px-3.5 py-2 text-[0.88rem] font-semibold ${item === k ? 'bg-terra text-white' : 'bg-[#F5E6E4] text-terra'}`}>{nombreItem(k)}</button>)}
            {!todos.length && <p className="text-[#706264]">No hay huevos en {lugarNombre(lugar).toLowerCase()}.</p>}</div></div>
        {item && <div><p className="mb-1.5 px-1 text-[0.85rem] font-semibold">¿Cuántos? <span className="font-normal text-[#706264]">(hay {cubetasTexto(hay[item] ?? 0)})</span></p><CantidadHuevos huevos={h} onChange={setH} max={hay[item] ?? 0} etiqueta="Dañados" /></div>}
        <Segmentos opciones={[{ id: 'Se quebraron', nombre: 'Quebrados' }, { id: 'Se dañaron', nombre: 'Dañados' }, { id: 'Otro', nombre: 'Otro' }]} valor={motivo} onChange={setMotivo} />
        <Campo etiqueta="Nota (opcional)" valor={nota} onChange={setNota} placeholder="Ej. se cayó una cubeta" />
      </Tarjeta>
      <Titulo>Este mes: {cubetasTexto(total)}</Titulo>
      {lista.slice(-8).reverse().map((d) => <Tarjeta key={d.id}><Fila n="crack" tono="rojo" titulo={`${cubetasTexto(d.huevos)} · ${nombreItem(d.item)}`} sub={`${d.motivo} · ${hora(d.en)}`} /></Tarjeta>)}
    </Pantalla>
  )
}
const diaDe2 = (ms: number) => new Date(ms).toLocaleDateString('en-CA', { timeZone: 'America/Bogota' })

// ─── Lotes ──────────────────────────────────────────────────────────────────

export function Lotes({ ir, atras }: Nav) {
  const { estado: s } = useDatos()
  const l = totalesLote(s)
  return (
    <Pantalla titulo="Lotes" sub="Cada lote se puede cerrar cuando quieras" atras={atras}>
      {LOTES.map((x) => {
        const e = l.find((y) => y.id === x.id)
        return (
          <Tarjeta key={x.id} onClick={e ? () => ir(`/lotes/${x.id}`) : undefined}>
            <Fila n="box" tono={x.id === 'R' ? 'rojo' : x.id === 'V' ? 'verde' : 'gris'} titulo={x.nombre} sub={e ? (e.abierto ? 'Abierto' : 'Cerrado') : 'Sin movimiento todavía'} derecha={e ? <span className="flex items-center gap-2">{e.abierto ? <Etiqueta tono="verde">Abierto</Etiqueta> : <Etiqueta>Cerrado</Etiqueta>}<b>{cubetasTexto(e.huevos)}</b></span> : undefined} />
          </Tarjeta>
        )
      })}
    </Pantalla>
  )
}

export function Lote({ id, atras }: { id: string; atras: () => void }) {
  const { estado: s, registrar } = useDatos()
  const e = s.lotes[id]
  const sob = sobrantesLote(s, id)
  const total = sob.reduce((a, x) => a + x.huevos, 0)
  const [busque, setBusque] = useState(false)
  const [conf, setConf] = useState(false)
  const idCierre = s.ultimoCierreLote[id]
  const reabrible = e && !e.abierto && idCierre && Date.now() - (e.cerradoEn ?? 0) < 24 * 3600_000
  if (!e) return <Pantalla titulo={loteNombre(id)} atras={atras}><Vacio n="box" texto="Este lote todavía no tiene movimientos." /></Pantalla>
  return (
    <Pantalla titulo={loteNombre(id)} sub={e.abierto ? 'Abierto' : 'Cerrado'} atras={atras}
      pie={e.abierto ? <Boton tipo={total ? 'peligro' : 'principal'} disabled={total > 0 && !busque} onClick={() => setConf(true)}>Cerrar {loteNombre(id).toLowerCase()}</Boton> : reabrible ? <Boton tipo="borde" onClick={() => registrar('lote.reabrir', { lote: id })}>Reabrir lote</Boton> : undefined}>
      {e.abierto ? (<>
        <Tarjeta><p className="text-[1.05rem] font-semibold">{total ? `Todavía quedan ${cubetasTexto(total)}` : 'No queda nada de este lote'}</p>
          <p className="mt-1 text-[0.9rem] text-[#4A3F41]">{total ? 'Si lo cierras, lo que quede cuenta como huevos dañados: si no se encuentra, es porque ya no existe.' : 'Puedes cerrarlo sin problema.'}</p></Tarjeta>
        {sob.length > 0 && <Tarjeta className="!py-2">{sob.map((x) => <p key={x.item + x.lugar} className="flex justify-between border-b border-[#F0EAE5] py-2.5 last:border-0"><span>{nombreItem(x.item)} <span className="text-[#706264]">· {lugarNombre(x.lugar)}</span></span><b>{cubetasTexto(x.huevos)}</b></p>)}</Tarjeta>}
        {total > 0 && <Tarjeta><label className="flex cursor-pointer items-center gap-3"><input type="checkbox" checked={busque} onChange={(ev) => setBusque(ev.target.checked)} className="h-6 w-6 accent-[#6B0F1A]" /><span className="font-semibold">Ya busqué y no los encontré</span></label></Tarjeta>}
      </>) : (
        <Tarjeta><p className="font-semibold">Lote cerrado</p><p className="mt-1 text-[0.9rem] text-[#4A3F41]">{reabrible ? 'Lo puedes reabrir durante las primeras 24 horas si fue un error.' : 'Ya pasó el tiempo para reabrirlo.'}</p></Tarjeta>
      )}
      <Confirmar abierta={conf} titulo={`¿Cerrar el ${loteNombre(id).toLowerCase()}?`} texto={total ? `${cubetasTexto(total)} pasan a huevos dañados.` : undefined} si="Sí, cerrar lote" peligro={total > 0} onSi={() => { registrar('lote.cerrar', { lote: id }); setConf(false) }} onNo={() => setConf(false)} />
    </Pantalla>
  )
}

// ─── Historial ──────────────────────────────────────────────────────────────

const ICONO_CLASE: Record<string, [any, any]> = { in: ['in', 'verde'], scale: ['scale', 'dorado'], swap: ['swap', 'azul'], cart: ['cart', 'borgona'], truck: ['truck', 'naranja'], receipt: ['receipt', 'gris'], caja: ['caja', 'verde'], crack: ['crack', 'rojo'], repeat: ['repeat', 'gris'] }
export function Historial({ atras }: Nav) {
  const { estado: s, registrar, nombre } = useDatos()
  const [anular, setAnular] = useState<number | null>(null)
  const [filtro, setFiltro] = useState('todo')
  const lista = s.movimientos.filter((m) => filtro === 'todo' || (filtro === 'inventario' ? ['in', 'scale', 'swap', 'crack', 'repeat'].includes(m.clase) : filtro === 'ventas' ? m.clase === 'cart' : m.clase === 'gasto' || m.clase === 'receipt'))
  void nombre
  return (
    <Pantalla titulo="Historial" sub="Quién hizo qué y a qué hora" atras={atras}>
      <Segmentos opciones={[{ id: 'todo', nombre: 'Todo' }, { id: 'inventario', nombre: 'Inventario' }, { id: 'ventas', nombre: 'Ventas' }, { id: 'gastos', nombre: 'Gastos' }]} valor={filtro} onChange={setFiltro} />
      {lista.length === 0 && <Vacio n="history" texto="Todavía no hay movimientos." />}
      {lista.slice(0, 120).map((m) => {
        const [ic, tono] = ICONO_CLASE[m.clase] ?? ['history', 'gris']
        return (
          <Tarjeta key={m.id} className={m.anulado ? 'opacity-50' : ''}>
            <Fila n={ic} tono={tono} titulo={<span className={m.anulado ? 'line-through' : ''}>{m.titulo}</span>} sub={`${m.detalle}`} derecha={undefined} />
            <p className="mt-1.5 flex items-center justify-between pl-[54px] text-[0.78rem] text-[#706264]"><span>{diaNombre(diaDe2(m.en), true)} · {hora(m.en)} · {m.por.split('@')[0]}</span>
              {!m.anulado && m.id < 9e12 && ['venta.registrar', 'gasto.registrar', 'danado.registrar', 'entrada.registrar', 'mover'].includes(m.tipo) && <button onClick={() => setAnular(m.id)} className="font-semibold text-[#B3261E]">Anular</button>}
              {m.anulado && <Etiqueta tono="rojo">Anulado</Etiqueta>}</p>
          </Tarjeta>
        )
      })}
      <Confirmar abierta={anular !== null} titulo="¿Anular este registro?" texto="Se devuelve todo a como estaba antes. Queda anotado quién lo anuló." si="Sí, anular" peligro onSi={() => { registrar('anular', { ref: anular }); setAnular(null) }} onNo={() => setAnular(null)} />
    </Pantalla>
  )
}
