// Inventario: existencias, entrada, mover, pesaje, huevos dañados, lotes e historial.
import { useState } from 'react'
import FOTO_TOTAL from '@/assets/img/cubeta-portada.webp'
import { CantidadHuevos, conCubetas, ElegirLote, ListaItems, nombreRef, numCubetas, refsSinPesar, refsVenta, SelectorItems, totalHuevos, type RefInfo } from './comunes'
import { useDatos } from './datos'
import type { NombreIcono } from './iconos'
import {
  CUBETA, LOTES, OTRAS, PESADAS, SIN_PESAR, colorDe, cubetasTexto, detalleItem, diaDe, existencias, hoy, loteNombre, mesDe, moneda, nombreDe, nombreItem, resumenInventario, sobrantesLote, sumarDias, totalesLote,
  type Lugar, type Movimiento,
} from './motor'
import {
  Barra, Boton, Campo, ChipLote, ConHuevo, Confirmar, Contador, ElegirLugar, Enlace, Etiqueta, Ficha, Fila, Foto, Hecho, Icono, Interruptor, Nota, NotaPie, Opciones, Pantalla, Pasos, Segmentos, Tarjeta, Titulo, Total, Vacio,
  colorLote, diaCorto, diaNombre, hora, mayus, mesSolo,
} from './ui'

type Nav = { ir: (r: string) => void; atras: () => void }
const lugarNombre = (l?: string) => (l === 'local' ? 'Local' : l === 'carro' ? 'Carro' : 'Bodega')
const sumar = (a: Record<string, number>, b: Record<string, number>) => { const r = { ...a }; for (const [k, v] of Object.entries(b)) r[k] = (r[k] ?? 0) + v; return r }
const aFilas = (v: Record<string, number>) => Object.entries(v).filter(([, h]) => h > 0).map(([item, huevos]) => ({ item, huevos }))

/** Lo elegido, para la columna derecha del computador (en el celular ya está en la lista). */
export const ResumenPie = ({ v }: { v: Record<string, number> }) => {
  const f = aFilas(v)
  return f.length ? <ul className="hidden max-h-[38vh] flex-col gap-2 overflow-y-auto border-b border-(--li) pb-3 lg:flex">{f.map((x) => <li key={x.item} className="flex items-center gap-3"><Foto item={x.item} w={46} /><span className="min-w-0 flex-1 text-[0.92rem]">{nombreItem(x.item)}</span><b className="text-right text-[0.92rem] font-semibold">{cubetasTexto(x.huevos)}</b></li>)}</ul> : null
}

// ─── Inventario ─────────────────────────────────────────────────────────────

export function Inventario({ ir, atras }: Nav) {
  const { estado: s } = useDatos()
  const [lugar, setLugar] = useState<'todo' | 'bodega' | 'local'>('todo')
  const r = resumenInventario(s, lugar === 'todo' ? undefined : lugar)
  const ex = lugar === 'todo' ? sumar(existencias(s, 'bodega'), existencias(s, 'local')) : existencias(s, lugar)
  const carro = Object.values(existencias(s, 'carro')).reduce((a, b) => a + b, 0)
  const lotes = totalesLote(s).filter((l) => l.abierto).sort((a, b) => a.desde - b.desde)
  const partes = [['Pesadas', r.pesadas], ['Por pesar', r.porPesar], ['Criollo y picado', r.otras]] as const
  return (
    <Pantalla titulo="Inventario" sub="Lo que hay ahora, en cubetas de 30" atras={atras} lado={<>
      <Titulo sub="Toca una para pesarla y pasarla a su referencia">Por pesar</Titulo>
      <Referencias refs={SIN_PESAR.map((x) => ({ id: x.id, nombre: x.nombre, color: false }))} ex={ex} lugar={lugar} onTocar={() => ir('/pesaje')} />
      <Titulo>Criollo y picado</Titulo>
      <Referencias refs={OTRAS.map((x) => ({ id: x.id, nombre: x.nombre, color: false }))} ex={ex} lugar={lugar} />
      <Titulo derecha={<Enlace onClick={() => ir('/lotes')}>Ver y cerrar</Enlace>}>Lotes abiertos</Titulo>
      <div className="grid grid-cols-3 gap-2.5">
        {lotes.map((l) => <Tarjeta key={l.id} onClick={() => ir(`/lotes/${l.id}`)} className="!px-2 !py-3.5 text-center"><i className="mx-auto mb-2 block h-8 w-8 rounded-[10px]" style={{ background: colorLote(l.id) }} /><b className="sis-grande block text-[1.5rem]">{numCubetas(l.huevos)}</b><span className="mt-1 block text-[0.8rem] text-(--se)">{loteNombre(l.id)}</span></Tarjeta>)}
        {!lotes.length && <p className="col-span-3 text-(--se)">No hay lotes abiertos.</p>}
      </div>
      <Boton tipo="suave" icono="history" onClick={() => ir('/historial')}>Ver historial</Boton>
    </>}>
      <Segmentos opciones={[{ id: 'todo', nombre: 'Todo' }, { id: 'bodega', nombre: 'Bodega' }, { id: 'local', nombre: 'Local' }]} valor={lugar} onChange={setLugar} />

      <Tarjeta lleno className="relative overflow-hidden !p-5">
        <img src={FOTO_TOTAL} alt="" className="pointer-events-none absolute -right-14 top-2 w-[200px] drop-shadow-[0_18px_16px_#1b030799] lg:right-4 lg:top-3 lg:w-[230px]" />
        <div className="relative"><p className="text-[0.92rem] opacity-85">{lugar === 'todo' ? 'En total tienes' : `En ${lugar === 'bodega' ? 'la bodega' : 'el local'}`}</p>
          <p className="sis-grande mt-1 text-[3.4rem]">{numCubetas(r.total)}</p><p className="mt-1 text-[0.95rem]">cubetas{carro > 0 && <span className="opacity-75"> · {numCubetas(carro)} más en el carro</span>}</p></div>
        <div className="relative mt-5 grid grid-cols-3 gap-2">
          {partes.map(([n, v]) => <div key={n} className="rounded-2xl bg-[#3d0710]/45 px-1.5 py-2.5 text-center ring-1 ring-white/15 backdrop-blur-[2px]"><p className="text-[1.3rem] font-semibold leading-tight tracking-[-0.03em]">{numCubetas(v)}</p><p className="text-[0.76rem] leading-tight text-(--gl)">{n}</p></div>)}
        </div>
      </Tarjeta>

      <div className="grid grid-cols-4 gap-2.5">
        {([['in', 'Entrada', '/entrada'], ['scale', 'Pesaje', '/pesaje'], ['swap', 'Mover', '/mover'], ['crack', 'Dañados', '/danados']] as const).map(([n, t, ruta]) => (
          <Tarjeta key={t} onClick={() => ir(ruta)} className="!px-1 !py-3"><span className="flex flex-col items-center gap-2 text-[0.84rem] font-medium lg:flex-row lg:justify-center lg:gap-3 lg:text-[0.95rem]"><Ficha n={n} size={46} />{t}</span></Tarjeta>
        ))}
      </div>

      <Titulo sub="Toca una referencia para ver en qué lote y lugar está" derecha={<span className="flex gap-3 text-[0.82rem] text-(--se)"><ConHuevo c="R">Rojo</ConHuevo><ConHuevo c="D">Decolorado</ConHuevo></span>}>Pesadas</Titulo>
      {r.total ? <Referencias refs={PESADAS.map((x) => ({ id: x.id, nombre: x.nombre, color: true }))} ex={ex} lugar={lugar} /> : <Vacio foto="AA.R" texto="Todavía no hay huevos. Empieza registrando lo que llegó de la granja."><Boton className="max-w-xs" icono="in" onClick={() => ir('/entrada')}>Registrar entrada</Boton></Vacio>}
    </Pantalla>
  )
}

function Referencias({ refs, ex, lugar, onTocar }: { refs: RefInfo[]; ex: Record<string, number>; lugar: 'todo' | Lugar; onTocar?: () => void }) {
  const { estado: s } = useDatos()
  const [abierto, setAbierto] = useState<string | null>(null)
  return (
    <div className="sis-tarjeta px-4 py-1">
      {refs.map((ref) => {
        const items = ref.color ? [`${ref.id}.R`, `${ref.id}.D`] : [ref.id]
        const total = items.reduce((a, i) => a + (ex[i] ?? 0), 0)
        const open = abierto === ref.id
        const filas = items.flatMap((it) => Object.entries(detalleItem(s, it)).filter(([k, v]) => v !== 0 && (lugar === 'todo' || k.endsWith('|' + lugar))).map(([k, v]) => ({ it, lote: k.split('|')[0], lug: k.split('|')[1], v })))
        return (
          <div key={ref.id} className="border-b border-(--li) last:border-0">
            <button type="button" aria-expanded={onTocar ? undefined : open} onClick={() => (onTocar ? total > 0 && onTocar() : setAbierto(open ? null : ref.id))} className="flex w-full items-center gap-3.5 py-3 text-left">
              <Foto item={items[0]} w={64} />
              <span className="min-w-0 flex-1"><span className="block text-[1.02rem] font-semibold">{ref.nombre}</span>
                {ref.color ? <span className="mt-1 flex flex-wrap gap-x-3.5 text-[0.86rem] text-(--se)">{(['R', 'D'] as const).map((c) => <ConHuevo key={c} c={c}>{numCubetas(ex[`${ref.id}.${c}`] ?? 0)}</ConHuevo>)}</span>
                  : <span className="text-[0.84rem] text-(--se)">{total ? (onTocar ? 'Tocar para pesar' : cubetasTexto(total)) : 'No hay'}</span>}</span>
              <span className={`sis-grande text-[1.75rem] ${total > 0 ? '' : total < 0 ? 'text-[#B3261E]' : 'text-[#c9bdb8]'}`}>{numCubetas(total)}</span>
              <Icono n={onTocar ? 'right' : open ? 'up' : 'down'} size={16} className="text-(--se)" />
            </button>
            {open && !onTocar && (
              <div className="mb-3 rounded-2xl bg-(--sv) px-3.5 py-1.5 text-[0.9rem]">
                {filas.map((f) => <p key={f.it + f.lote + f.lug} className="flex items-center gap-2.5 border-b border-[#e0d8d1] py-2 last:border-0">
                  <i className="h-3.5 w-3.5 rounded-[4px]" style={{ background: colorLote(f.lote) }} /><span className="min-w-0 flex-1">{loteNombre(f.lote)} · {lugarNombre(f.lug)}</span>{colorDe(f.it) && <ConHuevo c={colorDe(f.it)!}>{''}</ConHuevo>}<b className="text-right font-semibold">{cubetasTexto(f.v)}</b></p>)}
                {!filas.length && <p className="py-2 text-(--se)">No hay de esta referencia.</p>}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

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
  if (listo) return <Hecho titulo={`Entraron ${cubetasTexto(total)}`} texto={`${loteNombre(lote)}, en ${lugar === 'local' ? 'el local' : 'la bodega'}`} atras={atras} otra={() => { setV({}); setListo(false) }} otraTexto="Registrar otra entrada"><ListaItems items={aFilas(v)} /></Hecho>
  return (
    <Pantalla titulo="Entrada de producto" sub="Lo que llegó de la granja" atras={atras} pie={<><ResumenPie v={v} /><Total a={`${conCubetas(total)}`} b={`${total.toLocaleString('es-CO')} huevos`} /><Boton disabled={total < CUBETA} onClick={guardar}>Guardar entrada</Boton><NotaPie>Queda a tu nombre, con la hora</NotaPie></>}>
      <Titulo>1. ¿De qué lote?</Titulo>
      <ElegirLote valor={lote} onChange={setLote} />
      {!s.lotes[lote]?.abierto && <Nota n="box">El {loteNombre(lote).toLowerCase()} se abre hoy con esta entrada.</Nota>}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-3"><Titulo>2. ¿Dónde queda?</Titulo><ElegirLugar valor={lugar} onChange={setLugar} /></div>
        <div className="flex flex-col gap-3"><Titulo>3. ¿Cómo llegaron?</Titulo><Opciones opciones={[{ id: 'pesadas', nombre: 'Ya pesadas', n: 'check' }, { id: 'sin', nombre: 'Sin pesar', n: 'scale' }]} valor={tipo} onChange={(t) => { setTipo(t); setV({}) }} /></div>
      </div>
      <Titulo sub="Cuenta cubetas completas. Toca el número para escribirlo">4. ¿Cuántas cubetas?</Titulo>
      <SelectorItems key={tipo} refs={tipo === 'sin' ? refsSinPesar : refsVenta(true)} valores={v} onChange={setV} />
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
  const refs = [...refsVenta(true), ...refsSinPesar]
  const vacio = !Object.keys(hay).length
  const pasado = Object.entries(v).some(([k, h]) => h > (hay[k] ?? 0))
  const guardar = () => { registrar('mover', { de, a, items: v }); setListo(true) }
  if (listo) return <Hecho titulo={`${cubetasTexto(totalHuevos(v))} en ${a === 'local' ? 'el local' : 'la bodega'}`} texto={`Salieron de ${de === 'local' ? 'el local' : 'la bodega'}`} atras={atras} otra={() => { setV({}); setListo(false) }} otraTexto="Mover otras"><ListaItems items={aFilas(v)} /></Hecho>
  const punto = (l: string, t: string) => <div className="flex min-w-0 flex-1 flex-col items-center gap-2 text-center"><Ficha n={l === 'local' ? 'shop' : 'store'} size={54} /><span className="text-[0.82rem] text-(--se)">{t}</span><b className="-mt-1.5 text-[1.1rem] font-semibold">{lugarNombre(l)}</b></div>
  return (
    <Pantalla titulo="Mover cubetas" sub="Entre la bodega y el local" atras={atras} pie={<><ResumenPie v={v} /><Total a="Pasan" b={cubetasTexto(totalHuevos(v)) === '0' ? '0 cubetas' : cubetasTexto(totalHuevos(v))} />{pasado && <Nota n="alert" tono="rojo">Hay una cantidad mayor a lo que tienes.</Nota>}<Boton disabled={!totalHuevos(v) || pasado} onClick={guardar}>Mover a {a === 'local' ? 'local' : 'bodega'}</Boton><NotaPie>Sale primero del lote más antiguo</NotaPie></>}>
      <Tarjeta><div className="flex items-center gap-2">{punto(de, 'Sale de')}
        <button type="button" onClick={() => { setDe(a); setV({}) }} className="btn-press flex shrink-0 flex-col items-center gap-1.5 text-[0.82rem] font-semibold text-(--bo)"><span className="grid h-12 w-12 place-items-center rounded-full bg-(--bs)"><Icono n="swap" size={22} /></span>Invertir</button>
        {punto(a, 'Llega a')}</div></Tarjeta>
      <Titulo>¿Cuántas cubetas pasas?</Titulo>
      {vacio ? <Vacio foto="A.R" texto={`No hay huevos en ${de === 'local' ? 'el local' : 'la bodega'}.`} /> : <SelectorItems key={de} refs={refs} valores={v} onChange={setV} hay={hay} unidad="huevos" />}
    </Pantalla>
  )
}

// ─── Pesaje ─────────────────────────────────────────────────────────────────

export function Pesaje({ atras, ir }: Nav) {
  const { registrar, estado: s } = useDatos()
  const sinPesar = Object.entries(s.stock).map(([k, huevos]) => { const [lote, lugar, item] = k.split('|'); return { k, lote, lugar, item, huevos } }).filter((x) => x.item?.startsWith('SP.') && x.lugar !== 'carro' && x.huevos > 0)
  const [sel, setSel] = useState<string | null>(() => (sinPesar.length === 1 ? sinPesar[0].k : null))
  const [cubetas, setCubetas] = useState(0)
  const [salio, setSalio] = useState<Record<string, number>>({})
  const [paso, setPaso] = useState(0)
  const [listo, setListo] = useState<{ entran: number; sale: number; falta: number; item: string } | null>(null)
  const o = sinPesar.find((x) => x.k === sel)
  const maxCub = o ? Math.floor(o.huevos / CUBETA) : 0
  const entran = cubetas * CUBETA
  const sale = totalHuevos(salio)
  const falta = Math.max(0, entran - sale)
  const exceso = sale > entran
  const pasos = ['Elige', 'Clasifica', 'Listo']
  if (listo) return (
    <Hecho titulo="Pesaje guardado" texto={`${cubetasTexto(listo.entran)} de ${nombreItem(listo.item).toLowerCase()} ya están clasificadas`} atras={atras} otra={() => { setListo(null); setPaso(0); setSel(null); setCubetas(0); setSalio({}) }} otraTexto="Pesar más">
      <Pasos pasos={pasos} actual={3} />
      <div className="grid grid-cols-3 gap-2.5">{[['Pesaste', listo.entran, ''], ['Salieron', listo.sale, 'text-(--ok)'], ['Dañados', listo.falta, listo.falta ? 'text-(--bo)' : '']].map(([t, n, c]) => <Tarjeta key={t} className="!px-1 text-center"><p className="text-[0.82rem] text-(--se)">{t}</p><p className={`sis-grande mt-1 text-[1.7rem] ${c}`}>{n}</p><p className="mt-1 text-[0.78rem] text-(--se)">huevos</p></Tarjeta>)}</div>
      <ListaItems items={aFilas(salio)} />
    </Hecho>
  )
  if (!sinPesar.length) return <Pantalla titulo="Pesaje" atras={atras}><Vacio foto="SP.MAN" texto="No hay cubetas por pesar. Cuando entre producto «sin pesar», aparece aquí."><Boton className="max-w-xs" icono="in" onClick={() => ir('/entrada')}>Registrar entrada</Boton></Vacio></Pantalla>
  const guardar = () => {
    if (!o) return
    registrar('pesaje.registrar', { lote: o.lote, lugar: o.lugar, origen: o.item, cubetas, salio })
    setListo({ entran, sale, falta, item: o.item })
    window.scrollTo({ top: 0 })
  }
  if (paso === 0) return (
    <Pantalla titulo="Pesaje" sub="Pasar las cubetas a su referencia" atras={atras} pie={<><Total a="Vas a pesar" b={`${cubetas} cubetas`} /><Boton disabled={!o || !cubetas} onClick={() => { setPaso(1); window.scrollTo({ top: 0 }) }}>Seguir</Boton></>}>
      <Pasos pasos={pasos} actual={0} />
      <Titulo>¿Qué vas a pesar?</Titulo>
      <div className="grid gap-2.5 md:grid-cols-2">
        {sinPesar.map((x) => <Tarjeta key={x.k} elegida={sel === x.k} onClick={() => { setSel(x.k); setCubetas(Math.min(cubetas, Math.floor(x.huevos / CUBETA))) }}>
          <span className="flex items-center gap-3.5"><Foto item={x.item} w={78} /><span className="min-w-0 flex-1"><b className="block font-semibold">{nombreItem(x.item)}</b><span className="block text-[0.86rem] text-(--se)">{cubetasTexto(x.huevos)} · {lugarNombre(x.lugar)}</span><span className="mt-1.5 inline-block"><ChipLote lote={x.lote} /></span></span></span>
        </Tarjeta>)}
      </div>
      {o && <><Titulo>¿Cuántas cubetas?</Titulo><Tarjeta className="flex flex-col items-center gap-3 !py-6"><Contador grande valor={cubetas} onChange={setCubetas} max={maxCub} etiqueta="Cubetas a pesar" /><p className="text-(--se)">Son {entran} huevos</p>{cubetas < maxCub && <button type="button" onClick={() => setCubetas(maxCub)} className="btn-press rounded-full bg-(--bs) px-5 py-2.5 text-[0.9rem] font-semibold text-(--bo)">Pesar todas ({maxCub})</button>}</Tarjeta></>}
    </Pantalla>
  )
  return (
    <Pantalla titulo="¿Qué salió?" sub={`${cubetasTexto(entran)} de ${o ? nombreItem(o.item).toLowerCase() : ''}`} atras={() => setPaso(0)} derecha={o && <ChipLote lote={o.lote} />}
      pie={<><div><Total a="Anotado" b={<span className={exceso ? 'text-[#B3261E]' : ''}>{sale} <small className="text-[1rem] font-medium text-(--se)">de {entran} huevos</small></span>} /><div className="mt-2"><Barra valor={sale} max={entran} color={exceso ? '#B3261E' : sale === entran ? 'var(--ok)' : 'var(--bo)'} /></div></div>
        {exceso ? <Nota n="alert" tono="rojo">Te pasaste por {sale - entran} huevos. Revisa las cantidades.</Nota> : falta > 0 && sale > 0 ? <Nota n="crack" tono="dorado">Faltan {falta} huevos. Si guardas, quedan como dañados.</Nota> : null}
        <Boton disabled={!sale || exceso} onClick={guardar}>Guardar pesaje</Boton></>}>
      <Pasos pasos={pasos} actual={1} />
      <Titulo sub="Toca una referencia para escribir cubetas y huevos sueltos">Anota cada referencia</Titulo>
      <SelectorItems refs={refsVenta(true)} valores={salio} onChange={setSalio} unidad="huevos" />
    </Pantalla>
  )
}

// ─── Dañados ────────────────────────────────────────────────────────────────

const MOTIVOS = [{ id: 'Se quebraron', nombre: 'Quebrados' }, { id: 'Se dañaron', nombre: 'Dañados' }, { id: 'Otro', nombre: 'Otro' }]
export function Danados({ atras }: Nav) {
  const { registrar, estado: s } = useDatos()
  const [lugar, setLugar] = useState<'bodega' | 'local'>('bodega')
  const [item, setItem] = useState('')
  const [h, setH] = useState(0)
  const [motivo, setMotivo] = useState('Se quebraron')
  const [nota, setNota] = useState('')
  const [listo, setListo] = useState(false)
  const hay = existencias(s, lugar)
  const mes = mesDe(hoy())
  const lista = s.danados.filter((d) => !d.anulado && mesDe(diaDe(d.en)) === mes)
  const total = lista.reduce((a, d) => a + d.huevos, 0)
  const porMotivo = Object.entries(lista.reduce<Record<string, number>>((a, d) => ({ ...a, [d.motivo]: (a[d.motivo] ?? 0) + d.huevos }), {})).sort((a, b) => b[1] - a[1])
  const guardar = () => { registrar('danado.registrar', { item, huevos: h, lugar, motivo, nota: nota || undefined }); setListo(true) }
  if (listo) return <Hecho titulo={`${cubetasTexto(h)} fuera del inventario`} texto={`${nombreItem(item)} · ${motivo.toLowerCase()}`} atras={atras} otra={() => { setH(0); setItem(''); setNota(''); setListo(false) }} otraTexto="Anotar otros" />
  return (
    <Pantalla titulo="Huevos dañados" sub="Rotos o perdidos" atras={atras} lado={<>
      <Tarjeta className="!p-5"><p className="text-(--se)">En {mesSolo(mes)} van</p><p className="sis-grande mt-1 text-[2.6rem]">{total} <small className="text-[1rem] font-medium tracking-normal text-(--se)">huevos</small></p>
        {porMotivo.length > 0 && <div className="mt-4 flex flex-col gap-3">{porMotivo.map(([m, n]) => <div key={m}><p className="mb-1.5 flex justify-between gap-3 text-[0.9rem]"><span>{m}</span><b className="font-semibold">{n}</b></p><Barra valor={n} max={porMotivo[0][1]} /></div>)}</div>}</Tarjeta>
      {lista.length > 0 && <><Titulo>Últimos</Titulo><ListaItems items={lista.slice(-6).reverse().map((d) => ({ item: d.item, huevos: d.huevos, sub: <span>{d.motivo} · {diaCorto(diaDe(d.en))}</span> }))} /></>}
    </>} pie={<><Total a={item ? nombreItem(item) : 'Elige cuáles fueron'} b={h ? cubetasTexto(h) : '0 huevos'} /><Boton disabled={!item || !h} onClick={guardar}>Anotar huevos dañados</Boton></>}>
      <Titulo>1. ¿Dónde estaban?</Titulo>
      <ElegirLugar valor={lugar} onChange={(x) => { setLugar(x); setItem(''); setH(0) }} />
      <Titulo>2. ¿Cuáles fueron?</Titulo>
      <div className="grid grid-cols-3 gap-2.5 md:grid-cols-4 xl:grid-cols-5">
        {Object.keys(hay).sort().map((k) => <Tarjeta key={k} elegida={item === k} onClick={() => { setItem(k); setH(0) }} className="flex flex-col items-center !p-2 text-center"><Foto item={k} className="aspect-[4/3] w-full" /><span className="mt-1.5 flex items-center justify-center gap-1.5 text-[0.88rem] font-semibold leading-tight">{colorDe(k) && <ConHuevo c={colorDe(k)!}>{''}</ConHuevo>}{nombreRef(k)}</span><span className="mt-0.5 block text-[0.78rem] text-(--se)">hay {numCubetas(hay[k])}</span></Tarjeta>)}
      </div>
      {!Object.keys(hay).length && <Vacio foto="B.R" texto={`No hay huevos en ${lugar === 'local' ? 'el local' : 'la bodega'}.`} />}
      {item && <><Titulo>3. ¿Cuántos y por qué?</Titulo><Tarjeta className="flex flex-col gap-4"><CantidadHuevos huevos={h} onChange={setH} max={hay[item] ?? 0} etiqueta="Dañados" /><Segmentos opciones={MOTIVOS} valor={motivo} onChange={setMotivo} /><Campo etiqueta="Nota (opcional)" valor={nota} onChange={setNota} placeholder="Ej. se cayó una cubeta" /></Tarjeta></>}
    </Pantalla>
  )
}

// ─── Lotes ──────────────────────────────────────────────────────────────────

export function Lotes({ ir, atras }: Nav) {
  const { estado: s } = useDatos()
  const l = totalesLote(s)
  const viejo = l.filter((x) => x.abierto).sort((a, b) => a.desde - b.desde)[0]?.id
  return (
    <Pantalla titulo="Lotes" sub="Siempre se vende primero el más antiguo" atras={atras}>
      <div className="grid gap-3.5 md:grid-cols-2 xl:grid-cols-3">
        {LOTES.map((x) => {
          const e = l.find((y) => y.id === x.id)
          const filas = sobrantesLote(s, x.id)
          const en = (g: string) => filas.filter((f) => f.lugar === g).reduce((a, f) => a + f.huevos, 0)
          return (
            <Tarjeta key={x.id} className="flex flex-col gap-4 !p-5">
              <div className="flex items-center gap-3.5"><i className="h-13 w-13 shrink-0 rounded-2xl shadow-[inset_0_1px_0_#ffffff59,inset_0_-8px_14px_-8px_#00000059]" style={{ background: x.color }} /><div className="min-w-0 flex-1"><p className="text-[1.15rem] font-semibold">{x.nombre}</p><p className="text-[0.86rem] text-(--se)">{e?.abierto ? `Desde el ${diaCorto(diaDe(e.desde))}` : e ? 'Cerrado' : 'Todavía no se ha usado'}</p></div>{e && (e.abierto ? x.id === viejo && <Etiqueta tono="dorado">El más antiguo</Etiqueta> : <Etiqueta>Cerrado</Etiqueta>)}</div>
              {e?.abierto && <><div><p className="text-[0.86rem] text-(--se)">Quedan</p><p className="sis-grande text-[2.3rem]">{numCubetas(e.huevos)} <small className="text-[1rem] font-medium tracking-normal text-(--se)">cubetas</small></p><p className="mt-2 flex gap-4 text-[0.88rem] text-(--se)"><span>Bodega <b className="text-(--ti)">{numCubetas(en('bodega'))}</b></span><span>Local <b className="text-(--ti)">{numCubetas(en('local'))}</b></span></p></div><Boton tipo="suave" onClick={() => ir(`/lotes/${x.id}`)}>Ver y cerrar lote</Boton></>}
              {e && !e.abierto && <Boton tipo="borde" onClick={() => ir(`/lotes/${x.id}`)}>Ver</Boton>}
            </Tarjeta>
          )
        })}
      </div>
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
  const nombre = loteNombre(id)
  if (!e) return <Pantalla titulo={nombre} atras={atras}><Vacio n="box" texto="Este lote todavía no tiene movimientos." /></Pantalla>
  const cierre = idCierre ? s.cierres[idCierre] : undefined
  return (
    <Pantalla titulo={e.abierto ? `Cerrar ${nombre.toLowerCase()}` : nombre} sub={e.abierto ? `Abierto desde el ${diaCorto(diaDe(e.desde))}` : `Cerrado el ${diaCorto(diaDe(e.cerradoEn ?? 0))}`} atras={atras} derecha={<i className="h-11 w-11 shrink-0 rounded-[14px]" style={{ background: colorLote(id) }} />}
      pie={e.abierto ? <><Total a="Pasan a dañados" b={total ? `${total.toLocaleString('es-CO')} huevos` : 'Ninguno'} /><Boton disabled={total > 0 && !busque} onClick={() => setConf(true)}>Cerrar el lote</Boton><NotaPie>Lo puedes reabrir durante 24 horas</NotaPie></> : reabrible ? <><Boton tipo="borde" onClick={() => registrar('lote.reabrir', { lote: id })}>Reabrir el lote</Boton><NotaPie>Sus huevos vuelven al inventario</NotaPie></> : undefined}>
      {e.abierto ? (<>
        <div className="rounded-[24px] bg-(--als) p-5 text-(--al)"><p className="text-[1.3rem] font-semibold leading-tight tracking-[-0.03em]">{total ? `Todavía aparecen ${cubetasTexto(total)}` : 'No queda nada de este lote'}</p><p className="mt-1.5 text-[0.92rem]">{total ? 'Si no los encuentras es porque ya no existen: al cerrar, quedan anotados como dañados.' : 'Puedes cerrarlo sin problema.'}</p></div>
        {sob.length > 0 && <><Titulo>Lo que aparece</Titulo><ListaItems items={sob.map((x) => ({ item: x.item, huevos: x.huevos, sub: <span>{lugarNombre(x.lugar)}</span> }))} />
          <Tarjeta><Fila titulo="Ya los busqué" sub="Revisé la bodega y el local, y no están" derecha={<Interruptor valor={busque} onChange={setBusque} etiqueta="Ya los busqué" />} /></Tarjeta></>}
      </>) : (<>
        <div className="flex flex-col items-center gap-3 rounded-[26px] bg-(--oks) px-6 py-8 text-center text-(--ok)"><Ficha n="check" size={64} /><h2 className="text-[1.35rem] font-semibold">Lote cerrado</h2><p>{reabrible ? 'Si fue un error, lo puedes reabrir durante las primeras 24 horas.' : 'La próxima entrada con este color lo abre de nuevo.'}</p></div>
        {!!cierre?.sobrantes.length && <><Titulo>Quedaron como dañados</Titulo><ListaItems items={cierre.sobrantes.map((x) => ({ item: x.item, huevos: x.huevos, sub: <span>{lugarNombre(x.lugar)}</span> }))} /></>}
      </>)}
      <Confirmar abierta={conf} titulo={`¿Cerrar el ${nombre.toLowerCase()}?`} texto={total ? `${cubetasTexto(total)} pasan a huevos dañados.` : undefined} si="Sí, cerrar lote" onSi={() => { registrar('lote.cerrar', { lote: id }); setConf(false) }} onNo={() => setConf(false)} />
    </Pantalla>
  )
}

// ─── Historial ──────────────────────────────────────────────────────────────

const CLASES: Record<string, NombreIcono> = { in: 'in', scale: 'scale', swap: 'swap', cart: 'cart', truck: 'truck', receipt: 'receipt', gasto: 'receipt', caja: 'caja', crack: 'crack', repeat: 'repeat' }
const FILTROS = [{ id: 'todo', nombre: 'Todo' }, { id: 'inventario', nombre: 'Huevos' }, { id: 'ventas', nombre: 'Ventas' }, { id: 'gastos', nombre: 'Gastos' }]
export const iconoMov = (m: Movimiento) => CLASES[m.clase] ?? 'history'

export function FilaMov({ m, onAnular }: { m: Movimiento; onAnular?: () => void }) {
  const { estado: s } = useDatos()
  const dinero = m.clase === 'gasto' || m.clase === 'receipt'
  return (
    <div className={`flex gap-3.5 border-b border-(--li) py-3.5 last:border-0 ${m.anulado ? 'opacity-55' : ''}`}>
      <Ficha n={iconoMov(m)} size={44} />
      <div className="min-w-0 flex-1"><p className={`font-semibold leading-snug ${m.anulado ? 'line-through' : ''}`}>{m.titulo}</p>{m.detalle && <p className="mt-0.5 text-[0.88rem] leading-snug text-(--se)">{m.detalle}</p>}
        <p className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[0.8rem] text-(--se)"><span>{hora(m.en)} · {nombreDe(s, m.por)}</span>{m.lote && <ChipLote lote={m.lote} />}{m.pago && <Etiqueta>{m.pago}</Etiqueta>}{m.anulado && <Etiqueta tono="rojo">Anulado</Etiqueta>}{onAnular && !m.anulado && <button type="button" onClick={onAnular} className="py-1 font-semibold text-(--bo)">Anular</button>}</p></div>
      {!!m.cantidad && <b className={`shrink-0 text-right font-semibold ${m.cantidad > 0 && !dinero ? 'text-(--ok)' : ''}`}>{dinero ? moneda(m.cantidad) : `${m.cantidad > 0 && m.clase === 'in' ? '+' : m.cantidad < 0 ? '−' : ''}${numCubetas(Math.abs(m.cantidad))}`}</b>}
    </div>
  )
}

export function Historial({ atras }: Nav) {
  const { estado: s, registrar } = useDatos()
  const [anular, setAnular] = useState<number | null>(null)
  const [filtro, setFiltro] = useState('todo')
  const [ver, setVer] = useState(60)
  const lista = s.movimientos.filter((m) => filtro === 'todo' || (filtro === 'inventario' ? ['in', 'scale', 'swap', 'crack', 'repeat', 'truck'].includes(m.clase) : filtro === 'ventas' ? m.clase === 'cart' : m.clase === 'gasto' || m.clase === 'receipt'))
  const vista = lista.slice(0, ver)
  const dias = [...new Set(vista.map((m) => diaDe(m.en)))]
  return (
    <Pantalla titulo="Historial" sub="Quién hizo qué y a qué hora" atras={atras}>
      <div className="w-full max-w-xl"><Segmentos opciones={FILTROS} valor={filtro} onChange={setFiltro} /></div>
      {!lista.length && <Vacio n="history" texto="Todavía no hay movimientos." />}
      {dias.map((d) => <section key={d} className="flex flex-col gap-3"><Titulo>{d === hoy() ? 'Hoy' : d === sumarDias(hoy(), -1) ? 'Ayer' : mayus(diaNombre(d))}</Titulo>
        <div className="sis-tarjeta px-4 py-1">{vista.filter((m) => diaDe(m.en) === d).map((m) => <FilaMov key={m.id} m={m} onAnular={m.id < 9e12 && ['venta.registrar', 'gasto.registrar', 'danado.registrar', 'entrada.registrar', 'mover'].includes(m.tipo) ? () => setAnular(m.id) : undefined} />)}</div></section>)}
      {lista.length > ver && <Boton tipo="borde" onClick={() => setVer(ver + 100)}>Ver más</Boton>}
      <Confirmar abierta={anular !== null} titulo="¿Anular este registro?" texto="Todo vuelve a como estaba antes. Queda anotado en el historial." si="Sí, anular" onSi={() => { registrar('anular', { ref: anular }); setAnular(null) }} onNo={() => setAnular(null)} />
    </Pantalla>
  )
}
