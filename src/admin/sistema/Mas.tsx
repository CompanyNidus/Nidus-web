// «Más»: accesos a todo lo demás, precios (detal y mayor) y la cuenta.
import { useState } from 'react'
import { SITE } from '@/site'
import type { Session } from '../api'
import { Panel } from '../AdminApp'
import Team from '../Team'
import { LISTA_MAYOR } from './Clientes'
import { Dinero } from './comunes'
import { useDatos } from './datos'
import { TarjetaInstalar } from './instalar'
import { hoy, mesDe, moneda, resumenGastos } from './motor'
import { Boton, Campo, Ficha, Fila, Foto, Nota, NotaPie, Pantalla, Segmentos, Tarjeta, Titulo, mesSolo } from './ui'

export function Mas({ ir, onLogout }: { ir: (r: string) => void; onLogout: () => void }) {
  const { nombre, estado: s } = useDatos()
  const mes = mesDe(hoy())
  const items = [['caja', 'Caja del local', 'Abrir y cerrar el día', '/caja'], ['users', 'Clientes', 'Por mayor, Novaterra y detal', '/clientes'], ['truck', 'Viajes', 'Lo que sale a Novaterra', '/viajes'], ['tag', 'Precios', 'Página y por mayor', '/precios'], ['box', 'Lotes', 'Rojo, negro y verde', '/lotes'], ['history', 'Historial', 'Quién hizo qué', '/historial']] as const
  return (
    <Pantalla titulo="Más" sub={`Entraste como ${nombre}`}>
      <Tarjeta lleno onClick={() => ir('/gastos')} className="!p-5"><Fila n="receipt" size={56} titulo={<span className="text-[0.95rem] font-medium opacity-85">Gastos de {mesSolo(mes)}</span>} sub={<b className="sis-grande block pt-1 text-[1.9rem] text-(--cl)">{moneda(resumenGastos(s, mes).total)}</b>} onClick={undefined} derecha={<span className="text-[0.9rem] font-semibold text-(--gl)">Ver</span>} /></Tarjeta>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">{items.map(([n, t, d, r]) => <Tarjeta key={r} onClick={() => ir(r)} className="flex flex-col items-start"><Ficha n={n} size={50} /><b className="mt-3 block text-[1.02rem] font-semibold">{t}</b><span className="mt-0.5 block text-[0.83rem] leading-snug text-(--se)">{d}</span></Tarjeta>)}</div>
      <TarjetaInstalar />
      <Titulo>Sistema</Titulo>
      <Tarjeta className="flex flex-col gap-4"><Fila n="user" size={42} titulo="Mi nombre y el equipo" sub="Cómo te saluda la app y quién puede entrar" onClick={() => ir('/equipo')} /><a href={SITE.url} target="_blank" rel="noreferrer"><Fila n="web" size={42} titulo="Ver la página" sub="Así la ven los clientes" /></a></Tarjeta>
      <Boton tipo="suave" onClick={onLogout}>Salir de la cuenta</Boton>
    </Pantalla>
  )
}

export function Precios({ session, onLogout, atras, inicial = 'detal' }: { session: Session; onLogout: () => void; atras: () => void; inicial?: 'detal' | 'mayor' }) {
  const { estado: s, registrar } = useDatos()
  const [tab, setTab] = useState(inicial)
  const [p, setP] = useState<Record<string, number>>(() => ({ ...s.preciosMayor }))
  const [a, setA] = useState<Record<string, boolean>>(() => ({ ...s.agotadoMayor }))
  const [ok, setOk] = useState(false)
  const cambio = LISTA_MAYOR.some((x) => (p[x.id] ?? 0) !== (s.preciosMayor[x.id] ?? 0) || !!a[x.id] !== !!s.agotadoMayor[x.id])
  return (
    <Pantalla titulo="Precios" sub={tab === 'detal' ? 'Lo que publiques aquí cambia en la página' : 'Para las ventas por mayor, por cubeta'} atras={atras}
      pie={tab === 'mayor' ? <><Boton disabled={!cambio} onClick={() => { registrar('precios.mayor', { precios: p, agotado: a }); setOk(true) }}>{!cambio && ok ? 'Precios guardados' : 'Guardar precios'}</Boton><NotaPie>Cada cliente puede tener su propio precio en su ficha</NotaPie></> : undefined}>
      <div className="w-full max-w-xl"><Segmentos opciones={[{ id: 'detal', nombre: 'Al detal' }, { id: 'mayor', nombre: 'Por mayor' }]} valor={tab} onChange={setTab} /></div>
      {tab === 'detal' ? <><Nota n="web" tono="verde">Conectado con avicolanidus.com: los precios y promociones son los mismos.</Nota><Panel session={session} onLogout={onLogout} embedded /></> : (
        <div className="grid gap-3 md:grid-cols-2">
          {LISTA_MAYOR.map((x) => { const ag = !!a[x.id]; return (
            <Tarjeta key={x.id} className={ag ? 'opacity-75' : ''}>
              <div className="flex items-center gap-3.5"><Foto item={x.id} w={84} /><div className="min-w-0 flex-1"><p className="mb-2 text-[1.05rem] font-semibold leading-tight">{x.nombre}</p>
                <div className="flex items-center gap-2.5"><button type="button" role="switch" aria-checked={!ag} aria-label={`${x.nombre} disponible`} onClick={() => setA({ ...a, [x.id]: !ag })} className={`btn-press min-h-11 shrink-0 rounded-full px-3.5 text-[0.82rem] font-semibold ${ag ? 'bg-(--als) text-(--al)' : 'bg-(--oks) text-(--ok)'}`}>{ag ? 'Agotado' : 'Disponible'}</button>
                <div className="min-w-0 flex-1"><Dinero chico etiqueta={`Precio de ${x.nombre}`} valor={p[x.id] ?? 0} onChange={(n) => setP({ ...p, [x.id]: n })} /></div></div></div></div>
            </Tarjeta>) })}
        </div>)}
    </Pantalla>
  )
}

export function Equipo({ session, onLogout, atras }: { session: Session; onLogout: () => void; atras: () => void }) {
  const { nombre, estado: s, registrar } = useDatos()
  const [n, setN] = useState(nombre)
  const [pers, setPers] = useState(s.personas.join(', '))
  const personas = pers.split(',').map((x) => x.trim()).filter(Boolean)
  return (
    <Pantalla titulo="Mi cuenta" sub={session.email} atras={atras}>
      <div className="grid items-start gap-4 md:grid-cols-2">
        <Tarjeta className="flex flex-col gap-4"><Campo etiqueta="Tu nombre" valor={n} onChange={setN} ayuda="Así te saluda la app y así quedas en el historial." /><Boton disabled={!n.trim() || n.trim() === nombre} onClick={() => registrar('usuario.nombre', { email: session.email, nombre: n.trim() })}>Guardar nombre</Boton></Tarjeta>
        <Tarjeta className="flex flex-col gap-4"><Campo etiqueta="Gastos personales de…" valor={pers} onChange={setPers} ayuda="Nombres separados por coma." /><Boton disabled={!personas.length || personas.join() === s.personas.join()} onClick={() => registrar('personas.guardar', { personas })}>Guardar personas</Boton></Tarjeta>
      </div>
      <div className="w-full max-w-xl"><Team session={session} onExpired={onLogout} /></div>
      <div className="lg:hidden"><Boton tipo="suave" onClick={onLogout}>Salir de la cuenta</Boton></div>
    </Pantalla>
  )
}
