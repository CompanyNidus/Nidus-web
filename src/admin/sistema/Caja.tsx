// Caja del local: abrir el día, ver el resumen y cerrar contando los billetes.
import { useState } from 'react'
import { useDatos } from './datos'
import { Dinero } from './comunes'
import { Hecho } from './Inventario'
import { CUBETA, cubetasTexto, existencias, hoy, moneda, resumenCaja, sumarDias } from './motor'
import { Boton, Campo, Contador, Etiqueta, Fila, Icono, Pantalla, Tarjeta, Titulo, Vacio, diaNombre, hora } from './ui'

type Nav = { ir: (r: string) => void; atras: () => void }
const BILLETES = [100000, 50000, 20000, 10000, 5000, 2000]

export function Caja({ ir, atras }: Nav) {
  const { estado: s, registrar } = useDatos()
  const dia = hoy()
  const c = s.caja[dia]
  const r = resumenCaja(s, dia)
  const [efectivo, setEfectivo] = useState(() => { const ayer = s.caja[sumarDias(dia, -1)]?.cerrada; return ayer?.quedaManana ?? 0 })
  const local = existencias(s, 'local')
  const huevosLocal = Object.values(local).reduce((a, b) => a + b, 0)

  if (!c?.abierta) {
    return (
      <Pantalla titulo="Abrir el día" sub={diaNombre(dia)} atras={atras} pie={<Boton onClick={() => registrar('caja.abrir', { fecha: dia, efectivo, huevos: local })}>Abrir caja</Boton>}>
        <Tarjeta className="!bg-[#FFF6E0]"><p className="font-semibold">Antes de vender</p><p className="text-[0.9rem] text-[#4A3F41]">Cuenta el efectivo que hay en la caja y guarda el inventario con el que empieza el día.</p></Tarjeta>
        <Dinero etiqueta="Efectivo en la caja" valor={efectivo} onChange={setEfectivo} />
        <Tarjeta><Fila n="box" tono="azul" titulo="Inventario del local" sub="Con el que empieza el día" derecha={<b>{cubetasTexto(huevosLocal)}</b>} /></Tarjeta>
        <button onClick={() => ir('/caja/dias')} className="text-center font-semibold text-terra">Ver días anteriores</button>
      </Pantalla>
    )
  }
  return (
    <Pantalla titulo="Caja del local" sub={diaNombre(dia)} atras={atras} pie={c.cerrada ? undefined : <Boton onClick={() => ir('/caja/cerrar')}>Cerrar caja</Boton>}>
      <div className="rounded-[1.8rem] bg-[linear-gradient(150deg,#8A1B2E,#6B0F1A_55%,#3D0710)] p-5 text-cream-lt shadow-[0_28px_50px_-28px_#6b0f1a]">
        <p className="text-[0.8rem] uppercase tracking-[0.12em] text-yolk-lt">Debe haber en caja</p>
        <p className="mt-1 text-[2.4rem] font-semibold leading-none tracking-tight">{moneda(r.esperado)}</p>
        <p className="mt-2 text-[0.85rem] text-cream/75">Abrió con {moneda(r.apertura)} · {c.abierta && `${hora(c.abierta.en)}`}</p>
      </div>
      {c.cerrada && <Tarjeta className={c.cerrada.diferencia === 0 ? '!bg-[#E2F5E9]' : '!bg-[#FFF1D0]'}><p className="font-semibold">Caja cerrada · {c.cerrada.diferencia === 0 ? 'cuadró' : c.cerrada.diferencia > 0 ? `sobraron ${moneda(c.cerrada.diferencia)}` : `faltaron ${moneda(-c.cerrada.diferencia)}`}</p><p className="text-[0.88rem]">Contado {moneda(c.cerrada.contado)}</p></Tarjeta>}
      <Titulo>El día</Titulo>
      <Tarjeta className="flex flex-col gap-2.5">
        <p className="flex justify-between"><span>Ventas en efectivo</span><b>{moneda(r.ventasEfectivo)}</b></p>
        <p className="flex justify-between"><span>Gastos pagados de la caja</span><b>−{moneda(r.gastosEfectivo)}</b></p>
        <div className="h-px bg-[#F0EAE5]" />
        <p className="flex justify-between"><span>Transferencias</span><b>{moneda(r.ventasTransferencia)}</b></p>
        {Object.entries(r.porBanco).map(([b, v]) => <p key={b} className="flex justify-between pl-3 text-[0.9rem] text-[#706264]"><span>{b}</span><span>{moneda(v)}</span></p>)}
        <div className="h-px bg-[#F0EAE5]" />
        <p className="flex justify-between"><span>Cubetas vendidas</span><b>{Math.round((r.cubetasVendidas * CUBETA) / CUBETA * 10) / 10}</b></p>
      </Tarjeta>
      <Titulo>Ventas de hoy</Titulo>
      {r.ventas.map((v) => <Tarjeta key={v.id}><Fila n="cart" tono="borgona" titulo={moneda(v.total)} sub={`${hora(v.en)} · ${v.pago === 'efectivo' ? 'Efectivo' : v.banco ?? 'Transferencia'}`} /></Tarjeta>)}
      {!r.ventas.length && <Vacio n="cart" texto="Todavía no hay ventas hoy." />}
      <button onClick={() => ir('/caja/dias')} className="text-center font-semibold text-terra">Ver días anteriores</button>
    </Pantalla>
  )
}

export function CerrarCaja({ atras }: Nav) {
  const { estado: s, registrar } = useDatos()
  const dia = hoy()
  const r = resumenCaja(s, dia)
  const [cuenta, setCuenta] = useState<Record<number, number>>({})
  const [monedas, setMonedas] = useState(0)
  const [queda, setQueda] = useState(0)
  const [nota, setNota] = useState('')
  const [listo, setListo] = useState<string | null>(null)
  const contado = BILLETES.reduce((a, b) => a + b * (cuenta[b] ?? 0), 0) + monedas
  const dif = contado - r.esperado
  if (listo) return <Hecho titulo="Caja cerrada" texto={listo} atras={atras} />
  return (
    <Pantalla titulo="Cerrar caja" sub="Cuenta lo que hay" atras={atras} pie={<Boton disabled={!contado} onClick={() => { registrar('caja.cerrar', { fecha: dia, contado, esperado: r.esperado, quedaManana: queda, nota: nota || undefined, billetes: cuenta, monedas }); setListo(dif === 0 ? 'La caja cuadró.' : dif > 0 ? `Sobraron ${moneda(dif)}.` : `Faltaron ${moneda(-dif)}.`) }}>Cerrar caja</Boton>}>
      <Tarjeta className="flex flex-col gap-1"><p className="flex justify-between"><span>La app dice que debe haber</span><b className="text-terra">{moneda(r.esperado)}</b></p></Tarjeta>
      <Tarjeta className="flex flex-col gap-2.5">
        {BILLETES.map((b) => <div key={b} className="flex items-center justify-between gap-2"><span className="font-semibold">{moneda(b)}</span><Contador valor={cuenta[b] ?? 0} onChange={(n) => setCuenta({ ...cuenta, [b]: n })} pequeno etiqueta={`Billetes de ${b}`} /></div>)}
        <Dinero grande={false} etiqueta="Monedas (total)" valor={monedas} onChange={setMonedas} />
      </Tarjeta>
      <Tarjeta className={dif === 0 && contado > 0 ? '!bg-[#E2F5E9]' : '!bg-[#FFF6E0]'}><p className="flex justify-between"><span>Contado</span><b>{moneda(contado)}</b></p>
        <p className="mt-1 text-[1.15rem] font-semibold">{!contado ? 'Cuenta los billetes' : dif === 0 ? 'Cuadra perfecto' : dif > 0 ? `Sobran ${moneda(dif)}` : `Faltan ${moneda(-dif)}`}</p></Tarjeta>
      <Dinero grande={false} etiqueta="¿Cuánto queda para mañana?" valor={queda} onChange={setQueda} />
      <Campo etiqueta="Nota (opcional)" valor={nota} onChange={setNota} />
    </Pantalla>
  )
}

export function DiasAnteriores({ atras }: Nav) {
  const { estado: s } = useDatos()
  const dias = Object.keys(s.caja).sort().reverse()
  return (
    <Pantalla titulo="Días anteriores" atras={atras}>
      {dias.map((d) => { const x = s.caja[d]; const r = resumenCaja(s, d); return (
        <Tarjeta key={d}><Fila n="caja" tono={x.cerrada ? (x.cerrada.diferencia === 0 ? 'verde' : 'dorado') : 'gris'} titulo={diaNombre(d, true)} sub={`Ventas en efectivo ${moneda(r.ventasEfectivo)}`} derecha={x.cerrada ? <Etiqueta tono={x.cerrada.diferencia === 0 ? 'verde' : 'dorado'}>{x.cerrada.diferencia === 0 ? 'Cuadró' : x.cerrada.diferencia > 0 ? `Sobró ${moneda(x.cerrada.diferencia)}` : `Faltó ${moneda(-x.cerrada.diferencia)}`}</Etiqueta> : <Etiqueta>Sin cerrar</Etiqueta>} /></Tarjeta>) })}
      {!dias.length && <Vacio n="caja" texto="Todavía no has abierto ninguna caja." />}
      <span hidden><Icono n="check" /></span>
    </Pantalla>
  )
}
