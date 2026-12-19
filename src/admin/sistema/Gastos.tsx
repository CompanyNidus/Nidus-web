// Gastos del mes: empresa (fijos + variables) y personales (Ana y David).
import { useState, type ReactNode } from 'react'
import { CampoFecha, Dinero, Pago, iconoGasto, idNuevo } from './comunes'
import { useDatos } from './datos'
import type { NombreIcono } from './iconos'
import { fijosDelMes, hoy, mesAnterior, mesDe, moneda, resumenGastos, type Gasto } from './motor'
import { Barra, Boton, Campo, Confirmar, Etiqueta, Ficha, Fila, Hecho, Icono, Interruptor, Nota, NotaPie, Pantalla, Rejilla, Tarjeta, Titulo, Total, Vacio, Volver, diaCorto, mayus, mesNombre, mesSolo } from './ui'

type Nav = { ir: (r: string) => void; atras: () => void }
const sigMes = (m: string) => { const [y, n] = m.split('-').map(Number); return n === 12 ? `${y + 1}-01` : `${y}-${String(n + 1).padStart(2, '0')}` }
const COLOR = { empresa: 'var(--bo)', fijo: '#6B0F1A', variable: '#E0912F', personal: '#2F7D8C' }
const TONOS_PERSONA = ['linear-gradient(145deg,#3B97A6,#1C5763)', 'linear-gradient(145deg,#7C6BC9,#463A8C)', 'linear-gradient(145deg,#D9804A,#A24A1E)']
/** Inicial de una persona sobre su color. */
export const Avatar = ({ nombre, i = 0, size = 46 }: { nombre: string; i?: number; size?: number }) => <span aria-hidden className="grid shrink-0 place-items-center rounded-full font-semibold text-white" style={{ width: size, height: size, fontSize: size * 0.42, background: TONOS_PERSONA[i % 3] }}>{nombre.charAt(0).toUpperCase()}</span>

/** «‹ diciembre ›» */
export function SelectorMes({ mes, onChange, claro }: { mes: string; onChange: (m: string) => void; claro?: boolean }) {
  const b = `btn-press grid h-10 w-10 shrink-0 place-items-center rounded-full disabled:opacity-30 ${claro ? 'bg-white/14' : 'bg-white text-(--bo) shadow-[0_0_0_1px_#1b0e1014]'}`
  return <div className="flex shrink-0 items-center sm:gap-1.5"><button type="button" aria-label="Mes anterior" onClick={() => onChange(mesAnterior(mes))} className={b}><Icono n="back" size={18} /></button><span className="min-w-[94px] text-center text-[0.95rem] font-semibold">{mayus(mes.slice(0, 4) === hoy().slice(0, 4) ? mesSolo(mes) : mesNombre(mes))}</span><button type="button" aria-label="Mes siguiente" disabled={mes >= mesDe(hoy())} onClick={() => onChange(sigMes(mes))} className={b}><Icono n="right" size={18} /></button></div>
}

const Mas = ({ onClick, etiqueta }: { onClick: () => void; etiqueta: string }) => <button type="button" aria-label={etiqueta} onClick={onClick} className="btn-press sis-grad grid h-10 w-10 shrink-0 place-items-center rounded-full"><Icono n="plus" size={18} /></button>

export function Gastos({ ir, atras }: Nav) {
  const { estado: s } = useDatos()
  const [mes, setMes] = useState(mesDe(hoy()))
  const g = resumenGastos(s, mes)
  const ant = resumenGastos(s, mesAnterior(mes)).total
  const dif = g.total - ant
  const personas = [...new Set([...s.personas, ...Object.keys(g.porPersona)])]
  const fijos = fijosDelMes(s, mes), faltan = fijos.filter((f) => !f.pagado)
  const sub = (n: ReactNode, t: string, v: number, d: string, color: string, ruta: string, nuevo: string) => (
    <div className="rounded-[20px] bg-(--sv) p-3.5"><div className="flex items-center gap-3"><button type="button" onClick={() => ir(ruta)} className="btn-press flex min-w-0 flex-1 items-center gap-3 text-left">{n}<span className="min-w-0 flex-1"><span className="block text-[0.9rem] text-(--se)">{t}</span><b className="block text-[1.3rem] font-semibold leading-tight tracking-[-0.03em]">{moneda(v)}</b></span></button><Mas etiqueta={`Agregar gasto: ${t}`} onClick={() => ir(nuevo)} /></div>
      <div className="mt-3"><Barra valor={v} max={g.total} color={color} fondo="#E3DBD4" alto={7} /></div><p className="mt-2 text-[0.82rem] text-(--se)">{d}</p></div>
  )
  return (
    <Pantalla titulo="Gastos" atras={atras} pie={<Boton icono="plus" onClick={() => ir('/gastos/nuevo')}>Anotar un gasto</Boton>}
      cabeza={<header className="sis-portada relative overflow-hidden rounded-b-[38px] px-4 pb-24 pt-[max(1.1rem,env(safe-area-inset-top))] lg:rounded-[34px] lg:px-9 lg:py-9">
        <div className="flex items-center justify-between gap-3"><div className="flex min-w-0 items-center gap-3"><Volver claro onClick={atras} /><h1 className="text-[1.45rem] font-semibold tracking-[-0.035em] lg:text-[2.1rem]">Gastos</h1></div><SelectorMes claro mes={mes} onChange={setMes} /></div>
        <p className="mt-7 opacity-85">En {mesSolo(mes)} se han ido</p>
        <p className="sis-grande mt-1.5 text-[clamp(2.7rem,13vw,4rem)]">{moneda(g.total)}</p>
        {ant > 0 && <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/14 px-3.5 py-1.5 text-[0.9rem]"><Icono n={dif > 0 ? 'up' : 'down'} size={16} />{dif === 0 ? `Igual que ${mesSolo(mesAnterior(mes))}` : `${moneda(Math.abs(dif))} ${dif > 0 ? 'más' : 'menos'} que en ${mesSolo(mesAnterior(mes))}`}</p>}
      </header>}
      lado={<>
        {faltan.length > 0 && <><Titulo>Fijos por pagar</Titulo><div className="sis-tarjeta px-4 py-1.5">{faltan.map((f) => <div key={f.id} className="border-b border-(--li) py-3 last:border-0"><Fila n={iconoGasto(f.nombre)} size={42} titulo={f.nombre} sub={moneda(f.valor)} derecha={<button type="button" onClick={() => ir(`/gastos/nuevo/fijo/-/${f.id}`)} className="btn-press min-h-10 rounded-full bg-(--bs) px-4 text-[0.9rem] font-semibold text-(--bo)">Pagar</button>} /></div>)}</div></>}
        {g.porCategoria.length > 0 && <><Titulo>En qué se va más</Titulo><Tarjeta className="flex flex-col gap-4">{g.porCategoria.slice(0, 6).map((c) => <div key={c.tipo + c.nombre} className="flex items-center gap-3"><Ficha n={c.tipo === 'personal' ? 'user' : iconoGasto(c.nombre)} size={38} /><div className="min-w-0 flex-1"><p className="mb-1.5 flex justify-between gap-3 text-[0.92rem]"><span className="truncate">{c.nombre}</span><b className="font-semibold">{moneda(c.valor)}</b></p><Barra valor={c.valor} max={g.porCategoria[0].valor} color={COLOR[c.tipo]} alto={7} /></div></div>)}</Tarjeta></>}
      </>}>
      <Tarjeta className="relative z-10 -mt-[72px] lg:mt-0" onClick={() => ir('/gastos/tope')}>
        {s.tope > 0 ? <><Fila n="target" titulo={g.total > s.tope ? `Te pasaste ${moneda(g.total - s.tope)}` : `Te quedan ${moneda(s.tope - g.total)}`} sub={`Tope del mes: ${moneda(s.tope)}`} /><span className="mt-3.5 block"><Barra valor={g.total} max={s.tope} color={g.total > s.tope ? '#B3261E' : g.total > s.tope * 0.85 ? 'var(--va)' : 'var(--ok)'} /></span></> : <Fila n="target" titulo="Ponle un tope al mes" sub="Te avisa cuando estés cerca de gastarlo" />}
      </Tarjeta>
      <Titulo>De dónde sale ese total</Titulo>
      <div className="grid items-start gap-3.5 md:grid-cols-2">
        <Tarjeta className="flex flex-col gap-3"><Fila n="store" titulo="Empresa" sub="Lo que cuesta trabajar" derecha={<b className="text-[1.25rem] font-semibold tracking-[-0.03em]">{moneda(g.empresa)}</b>} />
          {sub(<Ficha n="calendar" size={44} />, 'Fijos', g.fijos, fijos.length ? `${fijos.length - faltan.length} de ${fijos.length} pagados` : 'Arriendo, servicios, sueldos…', COLOR.fijo, '/gastos/fijos', '/gastos/nuevo/fijo')}
          {sub(<Ficha n="fuel" size={44} />, 'Variables', g.variables, 'Gasolina, empaques, arreglos…', COLOR.variable, '/gastos/variables', '/gastos/nuevo/variable')}</Tarjeta>
        <Tarjeta className="flex flex-col gap-3"><Fila n="users" titulo="Personal" sub={`Lo de ${personas.join(' y ')}`} derecha={<b className="text-[1.25rem] font-semibold tracking-[-0.03em]">{moneda(g.personal)}</b>} />
          {personas.map((p, i) => { const n = g.lista.filter((x) => x.tipo === 'personal' && x.persona === p).length; return <div key={p}>{sub(<Avatar nombre={p} i={i} size={44} />, p, g.porPersona[p] ?? 0, `${n} ${n === 1 ? 'gasto' : 'gastos'} en ${mesSolo(mes)}`, COLOR.personal, `/gastos/personal/${p}`, `/gastos/nuevo/personal/${p}`)}</div> })}</Tarjeta>
      </div>
      <Tarjeta><p className="flex flex-wrap items-baseline justify-between gap-2"><span className="text-(--se)">Empresa {moneda(g.empresa)} + Personal {moneda(g.personal)}</span><b className="text-[1.4rem] font-semibold tracking-[-0.03em]">= {moneda(g.total)}</b></p></Tarjeta>
    </Pantalla>
  )
}

export function Tope({ atras }: Nav) {
  const { estado: s, registrar } = useDatos()
  const [v, setV] = useState(s.tope)
  const ant = resumenGastos(s, mesAnterior(mesDe(hoy()))).total
  return (
    <Pantalla titulo="Tope del mes" sub="Lo máximo que quieres gastar" atras={atras} pie={<Boton onClick={() => { registrar('config.tope', { valor: v }); atras() }}>Guardar el tope</Boton>}>
      <Dinero grande etiqueta="¿Cuánto como máximo?" valor={v} onChange={setV} />
      <Nota n="target">{ant ? `El mes pasado se fueron ${moneda(ant)}. ` : ''}Déjalo vacío si no quieres usar tope.</Nota>
    </Pantalla>
  )
}

export function ListaGastos({ tipo, persona, ir, atras }: { tipo: Gasto['tipo']; persona?: string; ir: (r: string) => void; atras: () => void }) {
  const { estado: s, registrar } = useDatos()
  const [mes, setMes] = useState(mesDe(hoy()))
  const [anular, setAnular] = useState<number | null>(null)
  const [quitar, setQuitar] = useState<string | null>(null)
  const [nuevo, setNuevo] = useState(false)
  const [nom, setNom] = useState('')
  const [val, setVal] = useState(0)
  const lista = resumenGastos(s, mes).lista.filter((g) => g.tipo === tipo && (!persona || g.persona === persona)).sort((a, b) => b.fecha.localeCompare(a.fecha) || b.id - a.id)
  const total = lista.reduce((a, g) => a + g.valor, 0)
  const cats = Object.entries(lista.reduce<Record<string, number>>((a, g) => ({ ...a, [g.categoria]: (a[g.categoria] ?? 0) + g.valor }), {})).sort((a, b) => b[1] - a[1])
  const fijos = tipo === 'fijo' ? fijosDelMes(s, mes) : []
  const color = COLOR[tipo]
  const titulo = tipo === 'fijo' ? 'Gastos fijos' : tipo === 'variable' ? 'Gastos variables' : `Gastos de ${persona}`
  return (
    <Pantalla titulo={titulo} atras={atras} pie={<Boton icono="plus" onClick={() => ir(`/gastos/nuevo/${tipo}${persona ? '/' + persona : ''}`)}>Anotar un gasto</Boton>}
      lado={<><Titulo>Pagos del mes</Titulo>{lista.length ? <div className="sis-tarjeta px-4 py-1.5">{lista.map((g) => <div key={g.id} className="flex items-center gap-3 border-b border-(--li) py-3 last:border-0"><Ficha n={iconoGasto(g.categoria)} size={42} /><div className="min-w-0 flex-1"><p className="font-medium leading-tight">{g.categoria}</p><p className="mt-0.5 text-[0.82rem] leading-snug text-(--se)">{diaCorto(g.fecha)} · {g.pago === 'efectivo' ? (g.deCaja ? 'De la caja' : 'Efectivo') : g.banco ?? 'Transferencia'}{g.nota ? ` · ${g.nota}` : ''}</p></div><b className="font-semibold">{moneda(g.valor)}</b>{g.id < 9e12 && <button type="button" aria-label={`Anular ${g.categoria}`} onClick={() => setAnular(g.id)} className="btn-press -mr-2 grid h-10 w-10 place-items-center rounded-full text-(--se)"><Icono n="trash" size={17} /></button>}</div>)}</div> : <Vacio n="receipt" texto={`Sin gastos en ${mesSolo(mes)}.`} />}</>}>
      <div className="flex justify-center md:justify-start"><SelectorMes mes={mes} onChange={setMes} /></div>
      <Tarjeta className="!p-5"><p className="text-(--se)">{tipo === 'fijo' ? 'Pagado' : 'Van'} en {mesSolo(mes)}</p><p className="sis-grande mt-1 text-[2.5rem]">{moneda(total)}</p>
        {cats.length > 0 && tipo !== 'fijo' && <div className="mt-5 flex flex-col gap-4">{cats.map(([c, x]) => <div key={c} className="flex items-center gap-3"><Ficha n={iconoGasto(c)} size={40} /><div className="min-w-0 flex-1"><p className="mb-1.5 flex justify-between gap-3"><span className="truncate">{c}</span><b className="font-semibold">{moneda(x)}</b></p><Barra valor={x} max={cats[0][1]} color={color} /></div></div>)}</div>}</Tarjeta>
      {tipo === 'fijo' && <>
        <Titulo sub="Se repiten cada mes: así sabes cuáles faltan" derecha={<button type="button" onClick={() => setNuevo(!nuevo)} className="btn-press shrink-0 py-1 font-semibold text-(--bo)">{nuevo ? 'Cerrar' : 'Agregar'}</button>}>Los de cada mes</Titulo>
        {nuevo && <Tarjeta className="flex flex-col gap-4"><Campo etiqueta="¿Cuál es?" valor={nom} onChange={setNom} placeholder="Ej. Arriendo de la bodega" /><Dinero etiqueta="¿Cuánto vale al mes?" valor={val} onChange={setVal} /><Boton disabled={!nom.trim() || !val} onClick={() => { registrar('fijo.guardar', { id: idNuevo('f'), nombre: nom.trim(), valor: val }); setNom(''); setVal(0); setNuevo(false) }}>Agregar a los fijos</Boton></Tarjeta>}
        <Rejilla>{fijos.map((f) => <Tarjeta key={f.id} className="flex flex-col gap-3"><Fila n={iconoGasto(f.nombre)} titulo={f.nombre} sub={f.pagado ? `Pagado el ${diaCorto(f.pagadoEl!)}` : moneda(f.valor)} derecha={f.pagado ? <Etiqueta tono="verde">Pagado</Etiqueta> : <Etiqueta tono="dorado">Falta</Etiqueta>} />
          {!f.pagado && <div className="flex gap-2"><Boton tipo="suave" className="!min-h-12" onClick={() => ir(`/gastos/nuevo/fijo/-/${f.id}`)}>Pagar</Boton><button type="button" aria-label={`Quitar ${f.nombre} de los fijos`} onClick={() => setQuitar(f.id)} className="btn-press grid h-12 w-12 shrink-0 place-items-center rounded-full bg-(--sv) text-(--se)"><Icono n="trash" size={18} /></button></div>}</Tarjeta>)}</Rejilla>
        {!fijos.length && !nuevo && <Vacio n="calendar" texto="Agrega arriendo, servicios y sueldos para saber cuáles ya pagaste." />}
      </>}
      <Confirmar abierta={anular !== null} titulo="¿Anular este gasto?" texto="Se resta del mes. Queda anotado en el historial." si="Sí, anular" onSi={() => { registrar('anular', { ref: anular }); setAnular(null) }} onNo={() => setAnular(null)} />
      <Confirmar abierta={quitar !== null} titulo="¿Quitarlo de los fijos?" texto="Los pagos que ya hiciste se quedan." si="Sí, quitar" onSi={() => { registrar('fijo.borrar', { id: quitar }); setQuitar(null) }} onNo={() => setQuitar(null)} />
    </Pantalla>
  )
}

const CATS: Record<Gasto['tipo'], string[]> = {
  fijo: [], variable: ['Gasolina', 'Empaques', 'Arreglos', 'Transporte', 'Aseo', 'Otro'], personal: ['Mercado', 'Casa', 'Transporte', 'Salud', 'Regalos', 'Otro'],
}
const TIPOS: { id: Gasto['tipo']; nombre: string; n: NombreIcono; sub: string }[] = [{ id: 'fijo', nombre: 'Fijo', n: 'calendar', sub: 'Empresa, cada mes' }, { id: 'variable', nombre: 'Variable', n: 'fuel', sub: 'Empresa, cambia' }, { id: 'personal', nombre: 'Personal', n: 'users', sub: 'De la casa' }]

export function NuevoGasto({ tipoInicial, persona, fijoId, atras }: { tipoInicial?: Gasto['tipo']; persona?: string; fijoId?: string; atras: () => void }) {
  const { estado: s, registrar } = useDatos()
  const fijo = fijoId ? s.fijos.find((f) => f.id === fijoId) : undefined
  const [tipo, setTipo] = useState<Gasto['tipo']>(tipoInicial ?? 'variable')
  const [cat, setCat] = useState(fijo?.nombre ?? '')
  const [otra, setOtra] = useState('')
  const [quien, setQuien] = useState(persona && persona !== '-' ? persona : s.personas[0] ?? 'Ana')
  const [valor, setValor] = useState(fijo?.valor ?? 0)
  const [fecha, setFecha] = useState(hoy())
  const [pago, setPago] = useState<'efectivo' | 'transferencia'>('efectivo')
  const [banco, setBanco] = useState('Bancolombia')
  const [deCaja, setDeCaja] = useState(false)
  const [nota, setNota] = useState('')
  const [listo, setListo] = useState(false)
  const pagados = new Set(fijosDelMes(s, mesDe(fecha)).filter((f) => f.pagado).map((f) => f.nombre))
  const categorias = tipo === 'fijo' ? [...s.fijos.map((f) => f.nombre), 'Otro'] : CATS[tipo]
  const categoria = cat === 'Otro' ? otra.trim() : cat
  const guardar = () => {
    const f = tipo === 'fijo' ? s.fijos.find((x) => x.nombre === cat) : undefined
    registrar('gasto.registrar', { tipo, categoria, persona: tipo === 'personal' ? quien : undefined, valor, fecha, pago, banco: pago === 'transferencia' ? banco : undefined, deCaja: pago === 'efectivo' && deCaja, nota: nota || undefined, fijoId: f?.id })
    setListo(true)
    window.scrollTo({ top: 0 })
  }
  if (listo) return <Hecho titulo={moneda(valor)} texto={`${categoria}${tipo === 'personal' ? `, personal de ${quien}` : ', de la empresa'}`} atras={atras} otra={() => { setValor(0); setNota(''); setCat(''); setOtra(''); setListo(false) }} otraTexto="Anotar otro gasto" />
  return (
    <Pantalla titulo="Nuevo gasto" atras={atras} pie={<><Total a={categoria || 'Elige qué fue'} b={moneda(valor)} /><Boton disabled={!valor || !categoria} onClick={guardar}>{!valor ? 'Escribe el valor' : !categoria ? 'Elige qué fue' : 'Guardar gasto'}</Boton><NotaPie>Queda a tu nombre, con la hora</NotaPie></>}>
      <Dinero grande etiqueta="¿Cuánto fue?" valor={valor} onChange={setValor} />
      <Titulo>¿De qué tipo?</Titulo>
      <div className="grid grid-cols-3 gap-2.5">{TIPOS.map((t) => <Tarjeta key={t.id} elegida={tipo === t.id} onClick={() => { setTipo(t.id); setCat('') }} className="flex flex-col !px-1.5 !py-3.5 text-center"><span className="flex flex-col items-center gap-2"><Ficha n={t.n} size={46} /><b className="font-semibold">{t.nombre}</b><span className="-mt-1.5 text-[0.76rem] leading-tight text-(--se)">{t.sub}</span></span></Tarjeta>)}</div>
      {tipo === 'personal' && <><Titulo>¿De quién?</Titulo><div className="flex gap-2.5">{s.personas.map((p, i) => <button key={p} type="button" aria-pressed={quien === p} onClick={() => setQuien(p)} className={`btn-press flex min-h-[58px] min-w-0 flex-1 items-center gap-3 rounded-full bg-white pl-2 pr-4 font-medium ${quien === p ? 'shadow-[inset_0_0_0_2.5px_var(--bo)]' : 'shadow-[inset_0_0_0_1px_#1b0e1014]'}`}><Avatar nombre={p} i={i} size={42} />{p}</button>)}</div></>}
      <Titulo>¿En qué se fue?</Titulo>
      <div className="grid grid-cols-3 gap-2.5 md:grid-cols-6">{categorias.map((c) => <Tarjeta key={c} elegida={cat === c} onClick={() => { setCat(c); const f = tipo === 'fijo' && s.fijos.find((x) => x.nombre === c); if (f && !valor) setValor(f.valor) }} className="!px-1 !py-3 text-center"><span className="flex flex-col items-center gap-2 text-[0.86rem] font-medium leading-tight"><Ficha n={c === 'Otro' ? 'plus' : iconoGasto(c)} size={40} /><span className="line-clamp-2 break-words">{c}</span>{tipo === 'fijo' && pagados.has(c) && <Etiqueta tono="verde">Pagado</Etiqueta>}</span></Tarjeta>)}</div>
      {cat === 'Otro' && <Campo etiqueta="¿Qué fue?" valor={otra} onChange={setOtra} placeholder="Escríbelo en pocas palabras" />}
      <Titulo>¿Cómo se pagó?</Titulo>
      <Pago pago={pago} banco={banco} onPago={setPago} onBanco={setBanco} />
      {pago === 'efectivo' && <Tarjeta><Fila n="caja" titulo="Salió de la caja del local" sub="Se resta de lo que debe haber hoy" derecha={<Interruptor valor={deCaja} onChange={setDeCaja} etiqueta="Salió de la caja del local" />} /></Tarjeta>}
      <div className="grid gap-4 md:grid-cols-2"><CampoFecha etiqueta="Fecha" valor={fecha} onChange={setFecha} /><Campo etiqueta="Nota (opcional)" valor={nota} onChange={setNota} placeholder="Ej. tanqueada para Novaterra" /></div>
    </Pantalla>
  )
}
