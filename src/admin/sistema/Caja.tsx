// Caja del local: abrir el día, ver el resumen y cerrar contando los billetes.
import { useState, type ReactNode } from 'react'
import { Dinero, ListaItems, SelloBanco, iconoGasto, nombreItem, numCubetas } from './comunes'
import { useDatos } from './datos'
import { CUBETA, cubetasTexto, diaDe, existencias, hoy, mesDe, moneda, nombreDe, resumenCaja, sumarDias } from './motor'
import { Boton, Campo, Contador, Enlace, Etiqueta, Ficha, Fila, Foto, Hecho, Nota, NotaPie, Pantalla, Rejilla, Tarjeta, Titulo, Total, Vacio, diaNombre, hora, mayus, mesSolo } from './ui'

type Nav = { ir: (r: string) => void; atras: () => void }
const BILLETES = [100000, 50000, 20000, 10000, 5000, 2000]
const Renglon = ({ a, b, fuerte }: { a: ReactNode; b: ReactNode; fuerte?: boolean }) => <p className={`flex items-baseline justify-between gap-3 ${fuerte ? 'font-semibold' : ''}`}><span>{a}</span><b className="text-right font-semibold">{b}</b></p>

export function Caja({ ir, atras }: Nav) {
  const { estado: s, registrar } = useDatos()
  const dia = hoy()
  const c = s.caja[dia]
  const r = resumenCaja(s, dia)
  const [efectivo, setEfectivo] = useState(() => s.caja[sumarDias(dia, -1)]?.cerrada?.quedaManana ?? 0)
  const local = existencias(s, 'local')
  const huevosLocal = Object.values(local).reduce((a, b) => a + b, 0)

  if (!c?.abierta) return (
    <Pantalla titulo="Abrir el día" sub={mayus(diaNombre(dia))} atras={atras} derecha={<Ficha n="sun" size={48} />} pie={<><Total a="Empiezas con" b={moneda(efectivo)} /><Boton onClick={() => registrar('caja.abrir', { fecha: dia, efectivo, huevos: local })}>Abrir la caja</Boton><Enlace onClick={() => ir('/caja/dias')}>Ver días anteriores</Enlace></>}>
      <Titulo sub="Cuenta los billetes y las monedas que quedaron">¿Cuánto efectivo hay?</Titulo>
      <Dinero grande valor={efectivo} onChange={setEfectivo} />
      <Titulo sub="Con esto empieza el día" derecha={<b className="font-semibold">{cubetasTexto(huevosLocal)}</b>}>Huevos en el local</Titulo>
      {huevosLocal ? <ListaItems items={Object.entries(local).map(([item, huevos]) => ({ item, huevos }))} /> : <Vacio foto="A.R" texto="No hay huevos en el local. Puedes mover cubetas desde la bodega."><Boton className="max-w-xs" tipo="borde" icono="swap" onClick={() => ir('/mover')}>Mover cubetas</Boton></Vacio>}
    </Pantalla>
  )

  // Huevos del local: con cuánto empezó, cuánto vendió y cuánto hay.
  const vendio: Record<string, number> = {}
  for (const v of s.ventas) if (!v.anulada && v.dia === dia && v.lugar === 'local') for (const l of v.lineas) vendio[l.item] = (vendio[l.item] ?? 0) + l.huevos
  const abrio = c.abierta.huevos
  const refs = [...new Set([...Object.keys(abrio), ...Object.keys(local), ...Object.keys(vendio)])].sort()
  const ventas = r.ventasEfectivo + r.ventasTransferencia
  return (
    <Pantalla titulo="Caja del local" sub={mayus(diaNombre(dia))} atras={atras} derecha={<Etiqueta tono={c.cerrada ? 'gris' : 'verde'}>{c.cerrada ? 'Cerrada' : 'Abierta'}</Etiqueta>}
      lado={<>
        <Titulo>Ventas de hoy</Titulo>
        {r.ventas.length ? <div className="sis-tarjeta max-h-[520px] overflow-y-auto px-4 py-1.5">{[...r.ventas].reverse().map((v) => <div key={v.id} className="flex items-center gap-3 border-b border-(--li) py-3 last:border-0"><Foto item={v.lineas[0]?.item ?? 'AA.R'} w={54} /><div className="min-w-0 flex-1"><p className="font-semibold">{moneda(v.total)}</p><p className="truncate text-[0.83rem] text-(--se)">{v.lineas.map((l) => `${numCubetas(l.huevos)} ${nombreItem(l.item)}`).join(', ')}</p><p className="text-[0.8rem] text-(--se)">{hora(v.en)} · {v.pago === 'efectivo' ? 'Efectivo' : v.banco ?? 'Transferencia'}</p></div></div>)}</div> : <Vacio foto="AA.R" texto="Todavía no hay ventas hoy." />}
        {r.gastos.length > 0 && <><Titulo>Gastos de la caja</Titulo><div className="sis-tarjeta px-4 py-1.5">{r.gastos.map((g) => <div key={g.id} className="border-b border-(--li) py-3 last:border-0"><Fila n={iconoGasto(g.categoria)} size={42} titulo={g.categoria} sub={g.nota || nombreDe(s, g.por)} derecha={<b className="font-semibold">{moneda(g.valor)}</b>} /></div>)}</div></>}
        <Boton tipo="borde" icono="history" onClick={() => ir('/caja/dias')}>Días anteriores</Boton>
      </>}
      pie={c.cerrada ? undefined : <><Total a="Debe haber" b={moneda(r.esperado)} /><Boton onClick={() => ir('/caja/cerrar')}>Contar y cerrar caja</Boton></>}>
      {c.cerrada && <Nota n={c.cerrada.diferencia ? 'alert' : 'check'} tono={c.cerrada.diferencia ? 'dorado' : 'verde'}>{c.cerrada.diferencia === 0 ? 'La caja de hoy cuadró' : c.cerrada.diferencia > 0 ? `Sobraron ${moneda(c.cerrada.diferencia)}` : `Faltaron ${moneda(-c.cerrada.diferencia)}`}. Contaron {moneda(c.cerrada.contado)}{c.cerrada.quedaManana ? ` y quedan ${moneda(c.cerrada.quedaManana)} para mañana` : ''}.</Nota>}
      <Tarjeta lleno className="!p-5"><p className="opacity-85">Debe haber en la caja</p><p className="sis-grande mt-1 text-[clamp(2.5rem,12vw,3.4rem)]">{moneda(r.esperado)}</p>
        <div className="mt-4 flex flex-col gap-2 border-t border-white/20 pt-4 text-[0.95rem]"><Renglon a={`Abrió ${nombreDe(s, c.abierta.por)}, ${hora(c.abierta.en)}`} b={moneda(r.apertura)} /><Renglon a="Ventas en efectivo" b={`+ ${moneda(r.ventasEfectivo)}`} /><Renglon a="Gastos que salieron de aquí" b={`− ${moneda(r.gastosEfectivo)}`} /></div></Tarjeta>
      {!c.cerrada && <div className="flex gap-2.5"><Boton icono="cart" className="!px-2" onClick={() => ir('/venta')}>Nueva venta</Boton><Boton tipo="borde" icono="receipt" className="!px-2" onClick={() => ir('/gastos/nuevo/variable')}>Nuevo gasto</Boton></div>}
      <Tarjeta><div className="flex items-baseline justify-between"><span className="text-(--se)">Ventas de hoy</span><b className="text-[1.6rem] font-semibold tracking-[-0.035em]">{moneda(ventas)}</b></div>
        <div className="mt-3 flex h-3 gap-[3px] overflow-hidden rounded-full bg-(--sv)"><i className="rounded-full bg-(--ok)" style={{ width: `${ventas ? (r.ventasEfectivo / ventas) * 100 : 0}%` }} /><i className="rounded-full bg-[#5B86E5]" style={{ width: `${ventas ? (r.ventasTransferencia / ventas) * 100 : 0}%` }} /></div>
        <div className="mt-3 flex flex-wrap justify-between gap-x-5 gap-y-1 text-[0.9rem]"><span><i className="mr-2 inline-block h-2.5 w-2.5 rounded-full bg-(--ok)" />Efectivo {moneda(r.ventasEfectivo)}</span><span><i className="mr-2 inline-block h-2.5 w-2.5 rounded-full bg-[#5B86E5]" />Transferencia {moneda(r.ventasTransferencia)}</span></div>
        {Object.keys(r.porBanco).length > 0 && <div className="mt-3 flex flex-wrap gap-2">{Object.entries(r.porBanco).map(([b, v]) => <span key={b} className="flex items-center gap-2 rounded-full bg-(--sv) py-1 pl-1 pr-3 text-[0.86rem] font-medium"><SelloBanco banco={b} size={26} />{moneda(v)}</span>)}</div>}</Tarjeta>
      <Titulo sub="En cubetas">Huevos en el local</Titulo>
      <div className="sis-tarjeta overflow-hidden px-4 py-2"><table className="w-full text-[0.94rem]"><thead><tr className="text-[0.8rem] text-(--se)"><th className="py-2 text-left font-medium">Referencia</th><th className="font-medium">Empezó</th><th className="font-medium">Vendió</th><th className="text-right font-medium">Hay</th></tr></thead>
        <tbody>{refs.map((i) => <tr key={i} className="border-t border-(--li)"><td className="py-2"><span className="flex items-center gap-2.5"><Foto item={i} w={42} /><span className="leading-tight">{nombreItem(i)}</span></span></td><td className="text-center text-(--se)">{numCubetas(abrio[i] ?? 0)}</td><td className="text-center text-(--se)">{numCubetas(vendio[i] ?? 0)}</td><td className="text-right text-[1.05rem] font-semibold">{numCubetas(local[i] ?? 0)}</td></tr>)}</tbody></table>
        {!refs.length && <p className="py-4 text-center text-(--se)">No hay huevos en el local.</p>}</div>
    </Pantalla>
  )
}

export function CerrarCaja({ atras, ir }: Nav) {
  const { estado: s, registrar } = useDatos()
  const dia = hoy()
  const r = resumenCaja(s, dia)
  const [cuenta, setCuenta] = useState<Record<number, number>>({})
  const [monedas, setMonedas] = useState(0)
  const [queda, setQueda] = useState(0)
  const [nota, setNota] = useState('')
  const [listo, setListo] = useState<number | null>(null)
  const contado = BILLETES.reduce((a, b) => a + b * (cuenta[b] ?? 0), 0) + monedas
  const dif = contado - r.esperado
  if (listo !== null) return <Hecho titulo={listo === 0 ? 'La caja cuadró' : listo > 0 ? `Sobraron ${moneda(listo)}` : `Faltaron ${moneda(-listo)}`} texto={`Contaste ${moneda(contado)}${queda ? ` y quedan ${moneda(queda)} para mañana` : ''}`} atras={() => ir('/')} />
  if (!s.caja[dia]?.abierta) return <Pantalla titulo="Cerrar la caja" atras={atras}><Vacio n="caja" texto="Hoy todavía no se ha abierto la caja." /></Pantalla>
  return (
    <Pantalla titulo="Cerrar la caja" sub="Cuenta lo que hay, billete por billete" atras={atras} derecha={<Ficha n="moon" size={48} />}
      pie={<><Total a="Contaste" b={moneda(contado)} />
        {!contado ? <Nota n="coins">Debe haber {moneda(r.esperado)}</Nota> : dif === 0 ? <Nota n="check" tono="verde">La caja cuadra</Nota> : <Nota n="alert" tono="dorado">{dif > 0 ? `Sobran ${moneda(dif)}` : `Faltan ${moneda(-dif)}`}. Debe haber {moneda(r.esperado)}.</Nota>}
        <Boton disabled={!contado && r.esperado > 0} onClick={() => { registrar('caja.cerrar', { fecha: dia, contado, esperado: r.esperado, quedaManana: queda, nota: nota || undefined, billetes: cuenta, monedas }); setListo(dif); window.scrollTo({ top: 0 }) }}>Cerrar la caja</Boton><NotaPie>Queda a tu nombre, con la hora</NotaPie></>}>
      <Titulo>Billetes</Titulo>
      <div className="sis-tarjeta px-4 py-1.5 xl:grid xl:grid-cols-2 xl:gap-x-9">{BILLETES.map((b) => <div key={b} className="flex items-center gap-3 border-b border-(--li) py-3"><Ficha n="cash" size={42} /><div className="min-w-0 flex-1"><p className="font-semibold">{moneda(b)}</p><p className="text-[0.83rem] text-(--se)">{cuenta[b] ? `Suman ${moneda(b * cuenta[b])}` : 'Ninguno'}</p></div><Contador valor={cuenta[b] ?? 0} onChange={(n) => setCuenta({ ...cuenta, [b]: n })} etiqueta={`Billetes de ${moneda(b)}`} /></div>)}</div>
      <div className="grid gap-4 md:grid-cols-2"><Dinero etiqueta="Monedas, en total" valor={monedas} onChange={setMonedas} /><Dinero etiqueta="¿Cuánto dejas para mañana?" valor={queda} onChange={setQueda} /></div>
      {contado > 0 && <Tarjeta className="flex flex-col gap-2"><Renglon a="Se retira de la caja" b={moneda(Math.max(0, contado - queda))} /><Renglon a="Queda para mañana" b={moneda(queda)} /></Tarjeta>}
      <Campo etiqueta="Nota (opcional)" valor={nota} onChange={setNota} placeholder={dif ? 'Ej. faltó anotar un gasto' : ''} />
    </Pantalla>
  )
}

export function DiasAnteriores({ atras }: Nav) {
  const { estado: s } = useDatos()
  const dias = Object.keys(s.caja).sort().reverse()
  const mes = mesDe(hoy())
  const del = dias.filter((d) => mesDe(d) === mes && s.caja[d].cerrada)
  const ok = del.filter((d) => s.caja[d].cerrada!.diferencia === 0).length
  return (
    <Pantalla titulo="Días anteriores" sub="Cómo cerró la caja" atras={atras}>
      {del.length > 0 && <div className="grid max-w-xl grid-cols-2 gap-3">{[['Cuadrados', ok, 'text-(--ok)'], ['Con diferencia', del.length - ok, 'text-(--al)']].map(([t, n, c]) => <Tarjeta key={t} className="text-center"><p className={`sis-grande text-[2.2rem] ${c}`}>{n}</p><p className="mt-1.5 text-[0.88rem] text-(--se)">{t} en {mesSolo(mes)}</p></Tarjeta>)}</div>}
      <Rejilla tres>{dias.map((d) => { const x = s.caja[d], r = resumenCaja(s, d), z = x.cerrada; return (
        <Tarjeta key={d} className="flex flex-col gap-3"><Fila n={z ? 'moon' : 'sun'} titulo={d === diaDe(Date.now()) ? 'Hoy' : mayus(diaNombre(d))} sub={z ? `Cerró ${nombreDe(s, z.por)}, ${hora(z.en)}` : 'Sin cerrar'} derecha={z && <Etiqueta tono={z.diferencia === 0 ? 'verde' : 'dorado'}>{z.diferencia === 0 ? 'Cuadró' : z.diferencia > 0 ? `Sobró ${moneda(z.diferencia)}` : `Faltó ${moneda(-z.diferencia)}`}</Etiqueta>} />
          <div className="flex flex-col gap-1.5 border-t border-(--li) pt-3 text-[0.92rem]"><Renglon a={<span className="text-(--se)">Ventas</span>} b={moneda(r.ventasEfectivo + r.ventasTransferencia)} /><Renglon a={<span className="text-(--se)">Gastos</span>} b={moneda(r.gastosEfectivo)} /><Renglon a={<span className="text-(--se)">Cubetas vendidas</span>} b={numCubetas(r.cubetasVendidas * CUBETA)} /></div>{z?.nota && <p className="text-[0.88rem] text-(--se)">{z.nota}</p>}</Tarjeta>) })}</Rejilla>
      {!dias.length && <Vacio n="caja" texto="Todavía no has abierto ninguna caja." />}
    </Pantalla>
  )
}
