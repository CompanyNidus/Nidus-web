// «Más»: accesos a clientes, gastos, caja, precios, equipo y salir. Y los precios por mayor.
import { useState } from 'react'
import { SITE } from '@/site'
import type { Session } from '../api'
import Team from '../Team'
import { Panel } from '../AdminApp'
import { useDatos } from './datos'
import { Dinero } from './comunes'
import { Boton, Campo, Fila, Interruptor, Pantalla, Tarjeta, Titulo } from './ui'

type Nav = { ir: (r: string) => void; atras: () => void }

export function Mas({ ir, onLogout }: { ir: (r: string) => void; onLogout: () => void }) {
  const { email, nombre } = useDatos()
  return (
    <Pantalla titulo="Más" sub={`${nombre} · ${email}`}>
      <Titulo>Negocio</Titulo>
      <Tarjeta className="flex flex-col gap-3">
        <Fila n="users" tono="azul" titulo="Clientes" sub="Por mayor, Novaterra y al detal" onClick={() => ir('/clientes')} />
        <Fila n="truck" tono="naranja" titulo="Novaterra" sub="Viajes y dinero" onClick={() => ir('/viajes')} />
        <Fila n="receipt" tono="borgona" titulo="Gastos" sub="Empresa y personales" onClick={() => ir('/gastos')} />
        <Fila n="caja" tono="verde" titulo="Caja del local" sub="Abrir y cerrar el día" onClick={() => ir('/caja')} />
        <Fila n="box" tono="gris" titulo="Lotes" sub="Ver y cerrar lotes" onClick={() => ir('/lotes')} />
        <Fila n="history" tono="gris" titulo="Historial" sub="Quién hizo qué" onClick={() => ir('/historial')} />
      </Tarjeta>
      <Titulo>Precios</Titulo>
      <Tarjeta className="flex flex-col gap-3">
        <Fila n="tag" tono="dorado" titulo="Precios al detal" sub="Los de la página, con promociones" onClick={() => ir('/precios')} />
        <Fila n="store" tono="azul" titulo="Precios por mayor" sub="Decolorado, manchado, criollo, B, A, AA" onClick={() => ir('/precios/mayor')} />
      </Tarjeta>
      <Titulo>Cuenta</Titulo>
      <Tarjeta className="flex flex-col gap-3">
        <Fila n="user" tono="morado" titulo="Mi nombre y el equipo" sub="Quién entra al panel" onClick={() => ir('/equipo')} />
        <a href={SITE.url} target="_blank" rel="noopener" className="block"><Fila n="globe" tono="gris" titulo="Ver la página" sub="Cómo la ven los clientes" /></a>
      </Tarjeta>
      <Boton tipo="peligro" onClick={onLogout}>Salir</Boton>
    </Pantalla>
  )
}

export function Precios({ session, onLogout, atras }: { session: Session; onLogout: () => void; atras: () => void }) {
  return (
    <Pantalla titulo="Precios al detal" sub="Lo que se ve en la página" atras={atras}>
      <Panel session={session} onLogout={onLogout} embedded />
    </Pantalla>
  )
}

const LISTA_MAYOR = [
  { id: 'SP.DEC', nombre: 'Decolorado' }, { id: 'SP.MAN', nombre: 'Manchado' }, { id: 'SP.CRI', nombre: 'Criollo sin pesar' },
  { id: 'B', nombre: 'B' }, { id: 'A', nombre: 'A' }, { id: 'AA', nombre: 'AA' },
]
export function PreciosMayor({ atras }: Nav) {
  const { estado: s, registrar } = useDatos()
  const [p, setP] = useState<Record<string, number>>(() => ({ ...s.preciosMayor }))
  const [a, setA] = useState<Record<string, boolean>>(() => ({ ...s.agotadoMayor }))
  return (
    <Pantalla titulo="Precios por mayor" sub="Por cubeta" atras={atras} pie={<Boton onClick={() => { registrar('precios.mayor', { precios: p, agotado: a }); atras() }}>Guardar precios</Boton>}>
      {LISTA_MAYOR.map((x) => (
        <Tarjeta key={x.id} className="flex flex-col gap-3">
          <Dinero grande={false} etiqueta={x.nombre} valor={p[x.id] ?? 0} onChange={(n) => setP({ ...p, [x.id]: n })} />
          <div className="flex items-center justify-between"><span className="text-[0.92rem]">Agotado por el momento</span><Interruptor valor={!!a[x.id]} onChange={(v) => setA({ ...a, [x.id]: v })} etiqueta={`${x.nombre} agotado`} /></div>
        </Tarjeta>
      ))}
      <p className="px-1 text-[0.85rem] text-[#706264]">Cada cliente por mayor puede tener su propio precio: se pone en su ficha.</p>
    </Pantalla>
  )
}

export function Equipo({ session, onLogout, atras }: { session: Session; onLogout: () => void; atras: () => void }) {
  const { nombre, estado: s, registrar } = useDatos()
  const [n, setN] = useState(nombre)
  const [pers, setPers] = useState(s.personas.join(', '))
  return (
    <Pantalla titulo="Mi cuenta" atras={atras}>
      <Tarjeta className="flex flex-col gap-3">
        <Campo etiqueta="Tu nombre (así te saludo)" valor={n} onChange={setN} />
        <Boton disabled={!n.trim() || n.trim() === nombre} onClick={() => registrar('usuario.nombre', { email: session.email, nombre: n.trim() })}>Guardar nombre</Boton>
      </Tarjeta>
      <Tarjeta className="flex flex-col gap-3">
        <Campo etiqueta="Gastos personales de…" valor={pers} onChange={setPers} ayuda="Nombres separados por coma." />
        <Boton tipo="borde" onClick={() => registrar('personas.guardar', { personas: pers.split(',').map((x) => x.trim()).filter(Boolean) })}>Guardar</Boton>
      </Tarjeta>
      <Team session={session} onExpired={onLogout} />
    </Pantalla>
  )
}
