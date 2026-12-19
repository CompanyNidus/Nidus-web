// Clientes: por mayor, Novaterra y al detal.
import { useState } from 'react'
import { Dinero, idNuevo } from './comunes'
import { useDatos } from './datos'
import { PESADAS, SIN_PESAR, moneda, ubicacion, type Cliente } from './motor'
import { Accion, Boton, Campo, Confirmar, Enlace, Etiqueta, Fila, Foto, Hoja, Interruptor, Nota, Opciones, Pantalla, Rejilla, Segmentos, Tarjeta, Titulo, Vacio } from './ui'

type Nav = { ir: (r: string) => void; atras: () => void }
const TIPOS = [{ id: 'mayor', nombre: 'Por mayor' }, { id: 'novaterra', nombre: 'Novaterra' }, { id: 'detal', nombre: 'Al detal' }] as const
export const linkWhatsApp = (tel: string | undefined, texto = '') => `https://wa.me/${(tel ?? '').replace(/\D/g, '').replace(/^(\d{10})$/, '57$1')}${texto ? `?text=${encodeURIComponent(texto)}` : ''}`
export const linkMapa = (c: Cliente | undefined) => {
  const u = ubicacion(c)
  const q = c?.vivienda === 'casa' ? [c.direccion, c.barrio, c.municipio].filter(Boolean).join(', ') : [c?.conjunto, c?.municipio].filter(Boolean).join(', ')
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q || u.titulo)}`
}
/** Referencias que se venden por mayor. */
export const LISTA_MAYOR = [...SIN_PESAR.map((x) => ({ id: x.id as string, nombre: x.nombre as string })), ...['B', 'A', 'AA'].map((x) => ({ id: x, nombre: PESADAS.find((p) => p.id === x)!.nombre as string }))]

export function CamposUbicacion({ c, poner }: { c: Cliente; poner: (p: Partial<Cliente>) => void }) {
  const conjunto = (c.vivienda ?? 'conjunto') === 'conjunto'
  return (
    <>
      <Opciones opciones={[{ id: 'conjunto', nombre: 'Conjunto', n: 'building' }, { id: 'casa', nombre: 'Casa', n: 'house' }]} valor={c.vivienda ?? 'conjunto'} onChange={(v) => poner({ vivienda: v })} />
      {conjunto ? <>
        <Campo etiqueta="Nombre del conjunto" valor={c.conjunto ?? ''} onChange={(v) => poner({ conjunto: v })} placeholder="Ej. Los Arrayanes" ayuda="Si no lo sabes, déjalo vacío y se lo pides por WhatsApp." />
        <div className="grid grid-cols-2 gap-3"><Campo etiqueta="Torre" valor={c.torre ?? ''} onChange={(v) => poner({ torre: v })} placeholder="5" /><Campo etiqueta="Apartamento" valor={c.apto ?? ''} onChange={(v) => poner({ apto: v })} placeholder="302" /></div>
      </> : <div className="grid gap-4 md:grid-cols-2"><Campo etiqueta="Dirección" valor={c.direccion ?? ''} onChange={(v) => poner({ direccion: v })} placeholder="Cra. 8 #12-40" /><Campo etiqueta="Barrio" valor={c.barrio ?? ''} onChange={(v) => poner({ barrio: v })} /></div>}
      <div className="grid gap-4 md:grid-cols-2"><Campo etiqueta="Municipio" valor={c.municipio ?? ''} onChange={(v) => poner({ municipio: v })} placeholder="Ej. Mosquera" /><Campo etiqueta="Indicaciones (opcional)" valor={c.indicaciones ?? ''} onChange={(v) => poner({ indicaciones: v })} placeholder="Ej. dejar en portería" /></div>
    </>
  )
}

export function Clientes({ ir, atras }: Nav) {
  const { estado: s, registrar } = useDatos()
  const [tipo, setTipo] = useState<Cliente['tipo']>('mayor')
  const [q, setQ] = useState('')
  const todos = Object.values(s.clientes).filter((c) => c.tipo === tipo)
  const t = q.toLowerCase()
  const lista = todos.filter((c) => [c.nombre, c.tel, c.conjunto, c.direccion].some((x) => x?.toLowerCase().includes(t))).sort((a, b) => a.nombre.localeCompare(b.nombre))
  return (
    <Pantalla titulo="Clientes" sub={`${Object.keys(s.clientes).length} en total`} atras={atras} derecha={<button type="button" onClick={() => ir(`/clientes/nuevo/${tipo}`)} className="btn-press sis-grad h-12 shrink-0 rounded-full px-5 font-semibold">Nuevo</button>}>
      <div className="grid gap-3 lg:grid-cols-2"><Segmentos opciones={[...TIPOS]} valor={tipo} onChange={setTipo} /><Campo icono="search" valor={q} onChange={setQ} placeholder="Buscar por nombre, celular o conjunto" /></div>
      {tipo === 'novaterra' && <Nota n="star" tono="dorado">El Extra-jumbo solo aparece en los pedidos de los clientes que lo tengan activo.</Nota>}
      {tipo === 'detal' && <Nota n="tag">Compran con los precios y promociones de la página.</Nota>}
      <Rejilla tres>
        {lista.map((c) => {
          const u = ubicacion(c)
          return (
            <div key={c.id} className="sis-tarjeta p-4">
              <Fila n={tipo === 'mayor' ? 'store' : u.casa ? 'house' : 'building'} titulo={c.nombre} onClick={() => ir(`/clientes/${c.id}`)} sub={tipo === 'mayor' ? [c.nit && `NIT ${c.nit}`, c.tel].filter(Boolean).join(' · ') || 'Sin celular' : u.falta ? <span className="font-semibold text-(--al)">{u.titulo}</span> : `${u.titulo}${u.sub ? ' · ' + u.sub : ''}`} />
              {tipo === 'novaterra' && <div className="mt-3.5 flex items-center justify-between gap-3 border-t border-(--li) pt-3"><span className="text-[0.92rem]">Compra Extra-jumbo</span><Interruptor valor={!!c.extraJumbo} onChange={(x) => registrar('cliente.guardar', { id: c.id, extraJumbo: x })} etiqueta={`Extra-jumbo para ${c.nombre}`} /></div>}
              {tipo === 'mayor' && c.precios && Object.keys(c.precios).length > 0 && <p className="mt-3"><Etiqueta tono="dorado">Tiene precios propios</Etiqueta></p>}
            </div>
          )
        })}
      </Rejilla>
      {!lista.length && <Vacio n="users" texto={q ? 'Nadie con esos datos.' : 'Todavía no hay clientes de este tipo.'}>{!q && <Boton className="max-w-xs" icono="plus" onClick={() => ir(`/clientes/nuevo/${tipo}`)}>Crear el primero</Boton>}</Vacio>}
    </Pantalla>
  )
}

export function FichaCliente({ id, tipoNuevo, atras }: { id?: string; tipoNuevo?: Cliente['tipo']; ir: (r: string) => void; atras: () => void }) {
  const { estado: s, registrar } = useDatos()
  const base = id ? s.clientes[id] : undefined
  const [c, setC] = useState<Cliente>(() => base ?? { id: idNuevo('c'), tipo: tipoNuevo ?? 'mayor', nombre: '', vivienda: 'conjunto' })
  const [conf, setConf] = useState(false)
  const [copiar, setCopiar] = useState(false)
  const poner = (p: Partial<Cliente>) => setC((x) => ({ ...x, ...p }))
  const precios = c.precios ?? {}
  const otros = Object.values(s.clientes).filter((x) => x.id !== c.id && x.precios && Object.keys(x.precios).length)
  const ventas = base ? s.ventas.filter((v) => v.clienteId === base.id && !v.anulada) : []
  const guardar = () => { registrar('cliente.guardar', { ...c, nombre: c.nombre.trim() }); atras() }
  return (
    <Pantalla titulo={base ? base.nombre : 'Nuevo cliente'} sub={TIPOS.find((t) => t.id === c.tipo)?.nombre} atras={atras}
      lado={base && <>
        {ventas.length > 0 && <Tarjeta lleno className="!p-5"><p className="opacity-85">Te ha comprado</p><p className="sis-grande mt-1 text-[2.1rem]">{moneda(ventas.reduce((a, v) => a + v.total, 0))}</p><p className="mt-1.5 text-(--gl)">en {ventas.length} {ventas.length === 1 ? 'venta' : 'ventas'}</p></Tarjeta>}
        {c.tel && <div className="flex gap-2"><Accion n="chat" tono="verde" href={linkWhatsApp(c.tel)}>WhatsApp</Accion><Accion n="phone" href={`tel:${c.tel}`}>Llamar</Accion>{c.tipo !== 'mayor' && <Accion n="pin" href={linkMapa(c)}>Mapa</Accion>}</div>}
        <Boton tipo="suave" icono="trash" onClick={() => setConf(true)}>Quitar cliente</Boton>
      </>}
      pie={<Boton disabled={!c.nombre.trim()} onClick={guardar}>Guardar cliente</Boton>}>
      {!base && <Segmentos opciones={[...TIPOS]} valor={c.tipo} onChange={(t) => poner({ tipo: t })} />}
      <Tarjeta className="grid gap-4 md:grid-cols-2">
        <Campo etiqueta="Nombre" valor={c.nombre} onChange={(v) => poner({ nombre: v })} placeholder={c.tipo === 'mayor' ? 'Ej. Tienda La Esquina' : 'Ej. Marta Gómez'} />
        <Campo etiqueta="Celular" valor={c.tel ?? ''} onChange={(v) => poner({ tel: v })} tipo="tel" numerico placeholder="300 123 4567" />
        {c.tipo === 'mayor' && <><Campo etiqueta="NIT o cédula (opcional)" valor={c.nit ?? ''} onChange={(v) => poner({ nit: v })} /><Campo etiqueta="Dirección (opcional)" valor={c.direccion ?? ''} onChange={(v) => poner({ direccion: v })} /></>}
      </Tarjeta>

      {c.tipo !== 'mayor' && <><Titulo>¿Dónde vive?</Titulo><Tarjeta className="flex flex-col gap-4"><CamposUbicacion c={c} poner={poner} /></Tarjeta></>}
      {c.tipo === 'novaterra' && <Tarjeta><Fila n="star" titulo="Puede comprar Extra-jumbo" sub="Solo algunos clientes de Novaterra" derecha={<Interruptor valor={!!c.extraJumbo} onChange={(v) => poner({ extraJumbo: v })} etiqueta="Extra-jumbo" />} /></Tarjeta>}

      {c.tipo === 'mayor' && <>
        <Titulo sub="Vacío: paga el precio general" derecha={otros.length > 0 && <Enlace onClick={() => setCopiar(true)}>Copiar de otro</Enlace>}>Sus precios, por cubeta</Titulo>
        <div className="sis-tarjeta px-4 py-1.5 xl:grid xl:grid-cols-2 xl:gap-x-9">
          {LISTA_MAYOR.map((k) => <div key={k.id} className="flex items-center gap-3 border-b border-(--li) py-3 last:border-0"><Foto item={k.id} w={60} /><div className="min-w-0 flex-1"><p className="font-medium leading-tight">{k.nombre}</p><p className="text-[0.8rem] text-(--se)">{s.preciosMayor[k.id] ? `General ${moneda(s.preciosMayor[k.id])}` : 'Sin precio general'}</p></div>
            <div className="w-[128px]"><Dinero chico etiqueta={`Precio de ${k.nombre}`} valor={precios[k.id] ?? 0} onChange={(n) => { const p = { ...precios }; if (n) p[k.id] = n; else delete p[k.id]; poner({ precios: p }) }} /></div></div>)}
        </div>
      </>}

      <Hoja abierta={copiar} onCerrar={() => setCopiar(false)} titulo="Copiar precios de…"><div className="flex flex-col gap-2.5">{otros.map((x) => <Tarjeta key={x.id} onClick={() => { poner({ precios: { ...x.precios } }); setCopiar(false) }}><Fila n="store" titulo={x.nombre} sub={Object.entries(x.precios!).map(([k, v]) => `${LISTA_MAYOR.find((l) => l.id === k)?.nombre ?? k} ${moneda(v)}`).join(', ')} /></Tarjeta>)}</div></Hoja>
      <Confirmar abierta={conf} titulo="¿Quitar este cliente?" texto="Sus ventas anteriores se quedan en el historial." si="Sí, quitar" onSi={() => { registrar('cliente.borrar', { id: c.id }); atras() }} onNo={() => setConf(false)} />
    </Pantalla>
  )
}
