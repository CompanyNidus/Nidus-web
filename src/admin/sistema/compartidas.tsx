// Trozos que necesitan los datos del negocio y salen en varias pantallas.
import { useEffect, type ReactNode } from 'react'
import { $m, cub, direccionDe, hora, iconoGasto, linkMapa, linkWhatsApp, may, diaC } from './cuentas'
import { useDatos } from './datos'
import { hoy, nombreDe, type Cliente, type Gasto } from './motor'
import { Det, Eti, Mini, Minis, Tile, useApp } from './piezas'

/** Anula un registro. Sirve también para lo que todavía no ha llegado al servidor. */
export function useAnular() {
  const { estado: s, deshacer, registrar } = useDatos()
  return (id: number) => { const cid = s.movimientos.find((m) => m.id === id)?.cid; if (cid) deshacer(cid); else registrar('anular', { ref: id }) }
}

/** Si alguien abre un paso adelantado (o recarga la página), vuelve al primero. */
export function useDesdeElPrimero(falta: boolean, primero: string) {
  const app = useApp()
  // Espera un momento: al guardar se limpian los datos justo antes de que cambie la dirección.
  useEffect(() => { if (!falta) return; const t = setTimeout(() => app.ir(primero, true), 80); return () => clearTimeout(t) }, [falta, primero, app])
}

/** El conjunto, la torre y el apartamento en grande: es lo que más se busca al entregar. */
export function Placa({ c }: { c?: Cliente }) {
  if (c?.vivienda === 'casa' || !c?.conjunto) return <div className="placa una"><span><small>{c?.vivienda === 'casa' ? 'Dirección' : 'Falta'}</small><b>{c?.vivienda === 'casa' ? direccionDe(c) : 'El conjunto'}</b></span></div>
  return <div className="placa"><span><small>Conjunto</small><b>{c.conjunto}</b></span>{c.torre && <span><small>Torre</small><b>{c.torre}</b></span>}<span><small>{c.torre ? 'Apto' : 'Casa o apto'}</small><b>{(c.apto || 'Falta').replace(/^casa /i, '')}</b></span></div>
}
/** Mapa, llamar y WhatsApp. */
export const Tres = ({ c, texto }: { c?: Cliente; texto?: string }) => <Minis>
  <Mini n="pin" href={linkMapa(c)}>Mapa</Mini>
  {c?.tel && <><Mini n="phone" href={`tel:${c.tel.replace(/\s/g, '')}`}>Llamar</Mini><Mini n="chat" href={linkWhatsApp(c.tel, texto)}>Chat</Mini></>}
</Minis>
export const pedirDato = (nombre: string) => `Hola ${nombre}, te escribimos de Nidus. Para llevarte tus huevos nos falta tu dirección: ¿en qué conjunto, torre y apartamento vives? Si es casa, envíanos la dirección y el barrio.`

export function GastoFila({ g, dia }: { g: Gasto; dia?: boolean }) {
  const { estado: s } = useDatos(), app = useApp(), anular = useAnular()
  const cuando = dia || g.fecha !== hoy() ? may(diaC(g.fecha)) : hora(g.en)
  return <Det a={<><Tile n={iconoGasto(g.categoria)} tono="gasto" /><span className="t"><b>{g.categoria}</b><small>{[`${cuando}, ${nombreDe(s, g.por)}`, g.nota].filter(Boolean).join('. ')}</small></span><span className="v">{$m(g.valor)}</span></>}>
    <Eti>{g.deCaja ? 'Salió de la caja' : g.pago === 'efectivo' ? 'Efectivo' : g.banco || 'Transferencia'}</Eti>
    <button type="button" className="enl2" onClick={() => app.confirmar({ q: '¿Borrar este gasto?', s: 'El total del mes y la caja se vuelven a calcular.', si: 'Sí, borrar', aviso: 'Gasto borrado', hacer: () => anular(g.id) })}>Borrar</button>
  </Det>
}
/** «Ahora hay 42». */
export const ahoraHay = (h: number): ReactNode => `Ahora hay ${cub(Math.max(0, h))}`
