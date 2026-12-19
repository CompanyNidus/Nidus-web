// Clientes: por mayor, Novaterra y al detal.
import { useState } from 'react'
import { useDatos } from './datos'
import { Dinero, idNuevo } from './comunes'
import { SIN_PESAR, PESADAS, ubicacion, type Cliente } from './motor'
import { Boton, Campo, Confirmar, Etiqueta, Fila, Icono, Interruptor, Pantalla, Segmentos, Tarjeta, Titulo, Vacio } from './ui'

type Nav = { ir: (r: string) => void; atras: () => void }
const TIPOS = [{ id: 'mayor', nombre: 'Por mayor' }, { id: 'novaterra', nombre: 'Novaterra' }, { id: 'detal', nombre: 'Al detal' }] as const
export const linkWhatsApp = (tel: string | undefined, texto = '') => `https://wa.me/${(tel ?? '').replace(/\D/g, '').replace(/^(\d{10})$/, '57$1')}${texto ? `?text=${encodeURIComponent(texto)}` : ''}`
export const linkMapa = (c: Cliente | undefined) => {
  const u = ubicacion(c)
  const q = c?.vivienda === 'casa' ? [c.direccion, c.barrio, c.municipio].filter(Boolean).join(', ') : [c?.conjunto, c?.municipio].filter(Boolean).join(', ')
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q || u.titulo)}`
}

export function Clientes({ ir, atras }: Nav) {
  const { estado: s } = useDatos()
  const [tipo, setTipo] = useState<Cliente['tipo']>('mayor')
  const [q, setQ] = useState('')
  const lista = Object.values(s.clientes).filter((c) => c.tipo === tipo && c.nombre.toLowerCase().includes(q.toLowerCase())).sort((a, b) => a.nombre.localeCompare(b.nombre))
  return (
    <Pantalla titulo="Clientes" atras={atras} pie={<Boton icono="plus" onClick={() => ir(`/clientes/nuevo/${tipo}`)}>Nuevo cliente</Boton>}>
      <Segmentos opciones={[...TIPOS]} valor={tipo} onChange={setTipo} />
      <Campo valor={q} onChange={setQ} placeholder="Buscar por nombre" />
      {lista.map((c) => {
        const u = ubicacion(c)
        return <Tarjeta key={c.id} onClick={() => ir(`/clientes/${c.id}`)}><Fila n={tipo === 'mayor' ? 'store' : 'house'} tono={tipo === 'mayor' ? 'azul' : tipo === 'novaterra' ? 'naranja' : 'verde'} titulo={c.nombre} sub={tipo === 'mayor' ? c.tel : u.falta ? 'Falta el nombre del conjunto' : `${u.titulo}${u.sub ? ' · ' + u.sub : ''}`} derecha={c.extraJumbo ? <Etiqueta tono="dorado">Extra-jumbo</Etiqueta> : undefined} /></Tarjeta>
      })}
      {!lista.length && <Vacio n="users" texto={q ? 'Nadie con ese nombre.' : 'Todavía no hay clientes de este tipo.'} />}
    </Pantalla>
  )
}

export function FichaCliente({ id, tipoNuevo, ir, atras }: { id?: string; tipoNuevo?: Cliente['tipo']; ir: (r: string) => void; atras: () => void }) {
  const { estado: s, registrar } = useDatos()
  const base = id ? s.clientes[id] : undefined
  const [c, setC] = useState<Cliente>(() => base ?? { id: idNuevo('c'), tipo: tipoNuevo ?? 'mayor', nombre: '', vivienda: 'conjunto' })
  const [conf, setConf] = useState(false)
  const poner = (p: Partial<Cliente>) => setC((x) => ({ ...x, ...p }))
  const residencial = c.tipo !== 'mayor'
  const precios = c.precios ?? {}
  const guardar = () => { registrar('cliente.guardar', { ...c, nombre: c.nombre.trim() }); atras() }
  const claves = [...SIN_PESAR.map((x) => ({ id: x.id, nombre: x.nombre })), ...['B', 'A', 'AA'].map((x) => ({ id: x, nombre: PESADAS.find((p) => p.id === x)!.nombre }))]
  return (
    <Pantalla titulo={base ? base.nombre : 'Nuevo cliente'} sub={TIPOS.find((t) => t.id === c.tipo)?.nombre} atras={atras} pie={<Boton disabled={!c.nombre.trim()} onClick={guardar}>Guardar cliente</Boton>}>
      <Tarjeta className="flex flex-col gap-3">
        {!base && <Segmentos opciones={[...TIPOS]} valor={c.tipo} onChange={(t) => poner({ tipo: t })} />}
        <Campo etiqueta="Nombre" valor={c.nombre} onChange={(v) => poner({ nombre: v })} placeholder={c.tipo === 'mayor' ? 'Ej. Tienda La Esquina' : 'Ej. Marta Gómez'} />
        <Campo etiqueta="Celular" valor={c.tel ?? ''} onChange={(v) => poner({ tel: v })} tipo="tel" numerico placeholder="3001234567" />
        {c.tipo === 'mayor' && <Campo etiqueta="NIT o cédula (opcional)" valor={c.nit ?? ''} onChange={(v) => poner({ nit: v })} />}
      </Tarjeta>

      {residencial && (<>
        <Titulo>¿Dónde vive?</Titulo>
        <Tarjeta className="flex flex-col gap-3">
          <Segmentos opciones={[{ id: 'conjunto', nombre: 'Conjunto o edificio' }, { id: 'casa', nombre: 'Casa' }]} valor={c.vivienda ?? 'conjunto'} onChange={(v) => poner({ vivienda: v })} />
          {(c.vivienda ?? 'conjunto') === 'conjunto' ? (<>
            <Campo etiqueta="Nombre del conjunto" valor={c.conjunto ?? ''} onChange={(v) => poner({ conjunto: v })} placeholder="Ej. Los Arrayanes" ayuda="Se lo puedes pedir por WhatsApp la primera vez." />
            <div className="grid grid-cols-2 gap-3"><Campo etiqueta="Torre" valor={c.torre ?? ''} onChange={(v) => poner({ torre: v })} /><Campo etiqueta="Apartamento" valor={c.apto ?? ''} onChange={(v) => poner({ apto: v })} /></div>
          </>) : (<>
            <Campo etiqueta="Dirección" valor={c.direccion ?? ''} onChange={(v) => poner({ direccion: v })} placeholder="Cra. 8 #12-40" />
            <Campo etiqueta="Barrio" valor={c.barrio ?? ''} onChange={(v) => poner({ barrio: v })} />
          </>)}
          <Campo etiqueta="Municipio" valor={c.municipio ?? ''} onChange={(v) => poner({ municipio: v })} />
          <Campo etiqueta="Indicaciones para llegar" valor={c.indicaciones ?? ''} onChange={(v) => poner({ indicaciones: v })} placeholder="Ej. Portería, llamar al llegar" />
        </Tarjeta>
      </>)}

      {c.tipo === 'novaterra' && <Tarjeta><div className="flex items-center gap-3"><div className="flex-1"><p className="font-semibold">Puede comprar Extra-jumbo</p><p className="text-[0.85rem] text-[#706264]">Solo algunos clientes de Novaterra.</p></div><Interruptor valor={!!c.extraJumbo} onChange={(v) => poner({ extraJumbo: v })} etiqueta="Extra-jumbo" /></div></Tarjeta>}

      {c.tipo === 'mayor' && (<>
        <Titulo>Precios de este cliente</Titulo>
        <Tarjeta className="flex flex-col gap-3"><p className="text-[0.85rem] text-[#706264]">Déjalo en blanco para usar el precio general.</p>
          {claves.map((k) => <Dinero key={k.id} grande={false} etiqueta={`${k.nombre} · por cubeta`} valor={precios[k.id] ?? 0} onChange={(n) => { const p = { ...precios }; if (n) p[k.id] = n; else delete p[k.id]; poner({ precios: p }) }} />)}
        </Tarjeta>
      </>)}

      {base && <Boton tipo="peligro" icono="trash" onClick={() => setConf(true)}>Quitar cliente</Boton>}
      <Confirmar abierta={conf} titulo="¿Quitar este cliente?" texto="Sus ventas anteriores se quedan en el historial." si="Sí, quitar" peligro onSi={() => { registrar('cliente.borrar', { id: c.id }); atras() }} onNo={() => setConf(false)} />
      {base && c.tel && <a href={linkWhatsApp(c.tel)} target="_blank" rel="noopener" className="btn-press flex min-h-14 items-center justify-center gap-2 rounded-full bg-[#E2F5E9] font-semibold text-[#0E6B3A]"><Icono n="chat" size={20} />Escribir por WhatsApp</a>}
      <button hidden onClick={() => ir('/')} />
    </Pantalla>
  )
}
