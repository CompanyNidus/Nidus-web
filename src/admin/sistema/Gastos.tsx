// Gastos del mes: empresa (fijos + variables) y personales (Ana y David).
import { useState } from 'react'
import { useDatos } from './datos'
import { CampoFecha, Dinero, Pago, idNuevo } from './comunes'
import { Hecho } from './Inventario'
import { fijosDelMes, hoy, mesAnterior, mesDe, moneda, resumenGastos, type Gasto } from './motor'
import { Boton, Campo, Confirmar, Etiqueta, Fila, Icono, Pantalla, Segmentos, Tarjeta, Titulo, Vacio, diaNombre, mesNombre } from './ui'

type Nav = { ir: (r: string) => void; atras: () => void }
const sigMes = (m: string) => { const [y, n] = m.split('-').map(Number); return n === 12 ? `${y + 1}-01` : `${y}-${String(n + 1).padStart(2, '0')}` }

function Barra({ valor, max, color = '#6B0F1A' }: { valor: number; max: number; color?: string }) {
  return <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EFE9E4]"><div className="h-full rounded-full" style={{ width: `${max ? Math.min(100, (valor / max) * 100) : 0}%`, background: color }} /></div>
}

export function Gastos({ ir, atras }: Nav) {
  const { estado: s } = useDatos()
  const [mes, setMes] = useState(mesDe(hoy()))
  const g = resumenGastos(s, mes)
  const ant = resumenGastos(s, mesAnterior(mes)).total
  const personas = s.personas.length ? s.personas : ['Ana', 'David']
  const max = Math.max(g.fijos, g.variables, ...personas.map((p) => g.porPersona[p] ?? 0), 1)
  return (
    <Pantalla titulo="Gastos" sub="Lo más importante del mes" atras={atras} pie={<Boton icono="plus" onClick={() => ir('/gastos/nuevo')}>Nuevo gasto</Boton>}>
      <div className="flex items-center justify-between rounded-full bg-white p-1.5 shadow-[0_8px_20px_-14px_#0005]">
        <button aria-label="Mes anterior" onClick={() => setMes(mesAnterior(mes))} className="grid h-11 w-11 place-items-center rounded-full bg-[#F5E6E4] text-terra"><Icono n="back" size={18} /></button>
        <b className="capitalize">{mesNombre(mes)}</b>
        <button aria-label="Mes siguiente" onClick={() => setMes(sigMes(mes))} disabled={mes >= mesDe(hoy())} className="grid h-11 w-11 place-items-center rounded-full bg-[#F5E6E4] text-terra disabled:opacity-30"><Icono n="right" size={18} /></button>
      </div>

      <div className="rounded-[1.8rem] bg-[linear-gradient(150deg,#8A1B2E,#6B0F1A_55%,#3D0710)] p-5 text-cream-lt shadow-[0_28px_50px_-28px_#6b0f1a]">
        <p className="text-[0.8rem] uppercase tracking-[0.12em] text-yolk-lt">Gastos del mes</p>
        <p className="mt-1 text-[2.4rem] font-semibold leading-none tracking-tight">{moneda(g.total)}</p>
        {s.tope > 0 && <div className="mt-3"><div className="h-2.5 overflow-hidden rounded-full bg-white/20"><div className="h-full rounded-full" style={{ width: `${Math.min(100, (g.total / s.tope) * 100)}%`, background: g.total > s.tope ? '#F0574E' : '#E2C48C' }} /></div>
          <p className="mt-1.5 text-[0.82rem] text-cream/80">{g.total > s.tope ? `Te pasaste ${moneda(g.total - s.tope)} del tope` : `Quedan ${moneda(s.tope - g.total)} del tope de ${moneda(s.tope)}`}</p></div>}
        {ant > 0 && <p className="mt-2 text-[0.82rem] text-cream/75">Mes anterior: {moneda(ant)}</p>}
      </div>

      <Titulo>Empresa · {moneda(g.empresa)}</Titulo>
      <Tarjeta className="flex flex-col gap-4">
        <button onClick={() => ir('/gastos/fijos')} className="btn-press text-left"><div className="mb-1.5 flex justify-between"><span className="font-semibold">Fijos</span><b>{moneda(g.fijos)}</b></div><Barra valor={g.fijos} max={max} /></button>
        <button onClick={() => ir('/gastos/variables')} className="btn-press text-left"><div className="mb-1.5 flex justify-between"><span className="font-semibold">Variables</span><b>{moneda(g.variables)}</b></div><Barra valor={g.variables} max={max} color="#B8893E" /></button>
      </Tarjeta>
      <Titulo>Personal · {moneda(g.personal)}</Titulo>
      <Tarjeta className="flex flex-col gap-4">
        {personas.map((p) => <button key={p} onClick={() => ir(`/gastos/personal/${p}`)} className="btn-press text-left"><div className="mb-1.5 flex justify-between"><span className="font-semibold">{p}</span><b>{moneda(g.porPersona[p] ?? 0)}</b></div><Barra valor={g.porPersona[p] ?? 0} max={max} color="#4C8DF0" /></button>)}
      </Tarjeta>
      <Tarjeta className="!bg-[#F5E6E4]"><p className="flex justify-between font-semibold"><span>Empresa + Personal</span><span className="text-terra">{moneda(g.total)}</span></p></Tarjeta>

      {g.porCategoria.length > 0 && (<><Titulo>En qué se va</Titulo><Tarjeta className="flex flex-col gap-3">{g.porCategoria.slice(0, 8).map((c) => <div key={c.tipo + c.nombre}><div className="mb-1 flex justify-between text-[0.92rem]"><span>{c.nombre} <span className="text-[#706264]">· {c.tipo === 'personal' ? 'personal' : c.tipo}</span></span><b>{moneda(c.valor)}</b></div><Barra valor={c.valor} max={g.porCategoria[0].valor} color={c.tipo === 'personal' ? '#4C8DF0' : c.tipo === 'fijo' ? '#6B0F1A' : '#B8893E'} /></div>)}</Tarjeta></>)}
      <button onClick={() => ir('/gastos/tope')} className="btn-press text-center text-[0.9rem] font-semibold text-terra">{s.tope ? 'Cambiar el tope mensual' : 'Poner un tope mensual'}</button>
    </Pantalla>
  )
}

export function Tope({ atras }: Nav) {
  const { estado: s, registrar } = useDatos()
  const [v, setV] = useState(s.tope)
  return <Pantalla titulo="Tope mensual" sub="Cuánto quieres gastar como máximo" atras={atras} pie={<Boton onClick={() => { registrar('config.tope', { valor: v }); atras() }}>Guardar</Boton>}><Dinero etiqueta="Tope del mes" valor={v} onChange={setV} /><p className="px-1 text-[0.85rem] text-[#706264]">Déjalo en 0 para no usar tope.</p></Pantalla>
}

export function ListaGastos({ tipo, persona, ir, atras }: { tipo: Gasto['tipo']; persona?: string; ir: (r: string) => void; atras: () => void }) {
  const { estado: s, registrar } = useDatos()
  const [mes, setMes] = useState(mesDe(hoy()))
  const [anular, setAnular] = useState<number | null>(null)
  const [nuevo, setNuevo] = useState(false)
  const [nom, setNom] = useState('')
  const [val, setVal] = useState(0)
  const lista = resumenGastos(s, mes).lista.filter((g) => g.tipo === tipo && (!persona || g.persona === persona)).sort((a, b) => b.fecha.localeCompare(a.fecha))
  const fijos = tipo === 'fijo' ? fijosDelMes(s, mes) : []
  const titulo = tipo === 'fijo' ? 'Gastos fijos' : tipo === 'variable' ? 'Gastos variables' : `Gastos de ${persona}`
  return (
    <Pantalla titulo={titulo} sub={mesNombre(mes)} atras={atras} derecha={<div className="flex gap-1"><button aria-label="Mes anterior" onClick={() => setMes(mesAnterior(mes))} className="grid h-10 w-10 place-items-center rounded-full bg-white"><Icono n="back" size={16} /></button><button aria-label="Mes siguiente" disabled={mes >= mesDe(hoy())} onClick={() => setMes(sigMes(mes))} className="grid h-10 w-10 place-items-center rounded-full bg-white disabled:opacity-30"><Icono n="right" size={16} /></button></div>}
      pie={<Boton icono="plus" onClick={() => ir(`/gastos/nuevo/${tipo}${persona ? '/' + persona : ''}`)}>Nuevo gasto</Boton>}>
      {tipo === 'fijo' && (<>
        <Titulo derecha={<button onClick={() => setNuevo(!nuevo)} className="text-[0.85rem] font-semibold text-terra">{nuevo ? 'Cerrar' : 'Agregar fijo'}</button>}>Los de cada mes</Titulo>
        {nuevo && <Tarjeta className="flex flex-col gap-3"><Campo etiqueta="Nombre" valor={nom} onChange={setNom} placeholder="Ej. Arriendo" /><Dinero grande={false} etiqueta="Valor mensual" valor={val} onChange={setVal} /><Boton disabled={!nom.trim() || !val} onClick={() => { registrar('fijo.guardar', { id: idNuevo('f'), nombre: nom.trim(), valor: val }); setNom(''); setVal(0); setNuevo(false) }}>Guardar</Boton></Tarjeta>}
        {fijos.map((f) => <Tarjeta key={f.id}><Fila n="receipt" tono={f.pagado ? 'verde' : 'dorado'} titulo={f.nombre} sub={f.pagado ? `Pagado el ${diaNombre(f.pagadoEl!, true)}` : `Falta pagar · ${moneda(f.valor)}`} derecha={f.pagado ? <Etiqueta tono="verde">Pagado</Etiqueta> : <button onClick={() => ir(`/gastos/nuevo/fijo/-/${f.id}`)} className="btn-press rounded-full bg-terra px-4 py-2 text-[0.85rem] font-semibold text-white">Pagar</button>} /></Tarjeta>)}
        {!fijos.length && !nuevo && <Vacio n="receipt" texto="Agrega tus gastos fijos (arriendo, servicios…) para saber cuáles ya pagaste." />}
      </>)}
      <Titulo>Pagos del mes</Titulo>
      {lista.map((g) => <Tarjeta key={g.id}><Fila n="receipt" tono="gris" titulo={g.categoria} sub={`${diaNombre(g.fecha, true)} · ${g.pago === 'efectivo' ? 'Efectivo' : 'Transferencia'}${g.nota ? ' · ' + g.nota : ''}`} derecha={<span className="flex items-center gap-2"><b>{moneda(g.valor)}</b>{g.id < 9e12 && <button aria-label="Anular" onClick={() => setAnular(g.id)} className="grid h-9 w-9 place-items-center text-[#B3261E]"><Icono n="trash" size={17} /></button>}</span>} /></Tarjeta>)}
      {!lista.length && <Vacio n="receipt" texto="Sin gastos este mes." />}
      <Confirmar abierta={anular !== null} titulo="¿Anular este gasto?" si="Sí, anular" peligro onSi={() => { registrar('anular', { ref: anular }); setAnular(null) }} onNo={() => setAnular(null)} />
    </Pantalla>
  )
}

const CATS: Record<Gasto['tipo'], string[]> = {
  fijo: [], variable: ['Gasolina', 'Empaques', 'Mantenimiento', 'Sueldos', 'Impuestos', 'Otro'], personal: ['Mercado', 'Salud', 'Transporte', 'Ocio', 'Educación', 'Otro'],
}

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
  const categorias = tipo === 'fijo' ? [...s.fijos.map((f) => f.nombre), 'Otro'] : CATS[tipo]
  const categoria = cat === 'Otro' ? otra.trim() : cat
  const guardar = () => {
    const f = tipo === 'fijo' ? s.fijos.find((x) => x.nombre === cat) : undefined
    registrar('gasto.registrar', { tipo, categoria: categoria || 'Otro', persona: tipo === 'personal' ? quien : undefined, valor, fecha, pago, banco: pago === 'transferencia' ? banco : undefined, deCaja: pago === 'efectivo' && deCaja, nota: nota || undefined, fijoId: f?.id })
    setListo(true)
  }
  if (listo) return <Hecho titulo="Gasto guardado" texto={`${categoria} · ${moneda(valor)}`} atras={atras} otra={() => { setValor(0); setNota(''); setListo(false) }} otraTexto="Otro gasto" />
  return (
    <Pantalla titulo="Nuevo gasto" atras={atras} pie={<Boton disabled={!valor || !categoria} onClick={guardar}>Guardar gasto · {moneda(valor)}</Boton>}>
      <Segmentos opciones={[{ id: 'variable', nombre: 'Variable' }, { id: 'fijo', nombre: 'Fijo' }, { id: 'personal', nombre: 'Personal' }]} valor={tipo} onChange={(t) => { setTipo(t); setCat('') }} />
      <Tarjeta className="flex flex-col gap-3">
        <div><p className="mb-1.5 px-1 text-[0.85rem] font-semibold">¿Qué fue?</p><div className="flex flex-wrap gap-2">{categorias.map((c) => <button key={c} onClick={() => setCat(c)} className={`btn-press rounded-full px-3.5 py-2 text-[0.88rem] font-semibold ${cat === c ? 'bg-terra text-white' : 'bg-[#F5E6E4] text-terra'}`}>{c}</button>)}</div></div>
        {cat === 'Otro' && <Campo valor={otra} onChange={setOtra} placeholder="¿Qué fue?" />}
        {tipo === 'personal' && <div><p className="mb-1.5 px-1 text-[0.85rem] font-semibold">¿De quién?</p><Segmentos opciones={s.personas.map((p) => ({ id: p, nombre: p }))} valor={quien} onChange={setQuien} /></div>}
      </Tarjeta>
      <Dinero etiqueta="Valor" valor={valor} onChange={setValor} />
      <CampoFecha etiqueta="Fecha" valor={fecha} onChange={setFecha} />
      <Tarjeta className="flex flex-col gap-3"><Pago pago={pago} banco={banco} onPago={setPago} onBanco={setBanco} />
        {pago === 'efectivo' && <label className="flex items-center gap-3"><input type="checkbox" checked={deCaja} onChange={(e) => setDeCaja(e.target.checked)} className="h-6 w-6 accent-[#6B0F1A]" />Salió de la caja del local</label>}</Tarjeta>
      <Campo etiqueta="Nota (opcional)" valor={nota} onChange={setNota} />
    </Pantalla>
  )
}
