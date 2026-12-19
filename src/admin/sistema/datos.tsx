// Conexión del sistema con el servidor: baja los registros, los junta con los que todavía
// se están enviando y entrega el estado completo (inventario, caja, gastos…) a toda la app.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ApiError, loadEvents, sendEvent, type Session } from '../api'
import { construir, nombreDe, type Estado, type Registro } from './motor'

type Pendiente = { cid: string; tipo: string; datos: unknown; por: string; en: number; n: number }

type Datos = {
  estado: Estado
  email: string
  nombre: string
  cargando: boolean
  /** Registros que aún no llegaron al servidor (sin internet). */
  pendientes: number
  aviso: string | null
  /** Guarda una acción del negocio. Se ve de inmediato y se envía en segundo plano. */
  registrar: (tipo: string, datos: unknown) => void
  recargar: () => void
}

const Ctx = createContext<Datos | null>(null)
export const useDatos = () => {
  const c = useContext(Ctx)
  if (!c) throw new Error('useDatos fuera de DatosProvider')
  return c
}

const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => { const r = (Math.random() * 16) | 0; return (c === 'x' ? r : (r & 3) | 8).toString(16) }))
const COLA = 'nidus-sistema-cola'
const leerTodo = (): Pendiente[] => {
  try { return JSON.parse(localStorage.getItem(COLA) ?? '[]') } catch { return [] }
}
/** Solo lo de esta persona: lo que dejó pendiente otra cuenta espera a que ella vuelva a entrar. */
const leerColaDe = (email: string) => leerTodo().filter((p) => p.por === email)

// Copia de los registros en el celular: abre al instante y funciona sin internet.
const COPIA = 'nidus-sistema-registros'
const leerCopia = (email: string): Registro[] => {
  try { const c = JSON.parse(localStorage.getItem(COPIA) ?? 'null'); return c?.email === email ? c.registros : [] } catch { return [] }
}
/** Al salir de la cuenta no queda información del negocio en el aparato. */
export const olvidarRegistros = () => { try { localStorage.removeItem(COPIA) } catch { /* nada */ } }

export function DatosProvider({ session, onExpired, children }: { session: Session; onExpired: () => void; children: ReactNode }) {
  const leerCola = () => leerColaDe(session.email)
  const [confirmados, setConfirmados] = useState<Registro[]>(() => leerCopia(session.email))
  const [pend, setPend] = useState<Pendiente[]>(leerCola)
  const [cargando, setCargando] = useState(!confirmados.length)
  const [aviso, setAviso] = useState<string | null>(null)
  const ultimo = useRef(confirmados.reduce((a, r) => Math.max(a, r.id), 0))
  const enVuelo = useRef(new Set<string>())
  const contador = useRef(0)

  const guardarCola = (l: Pendiente[]) => {
    try { localStorage.setItem(COLA, JSON.stringify([...leerTodo().filter((p) => p.por !== session.email), ...l])) } catch { /* sin espacio: se queda en memoria */ }
  }
  const quitar = useCallback((cid: string) => setPend((p) => { const n = p.filter((x) => x.cid !== cid); guardarCola(n); return n }), [])

  const fallo = useCallback((e: unknown) => {
    if (e instanceof ApiError && e.expired) return onExpired()
    const sinRed = !(e instanceof ApiError) || !navigator.onLine || /internet/i.test(e.message)
    setAviso(sinRed ? 'Sin internet. Sigue registrando: se envía solo cuando vuelva.' : e.message)
  }, [onExpired])

  /** Trae los registros que faltan (de a 2.000 hasta ponerse al día). */
  const cola = useRef<Promise<void>>(Promise.resolve())
  const bajar = useCallback(() => {
    // Una sola descarga a la vez: si dos coinciden, la segunda espera a la primera.
    cola.current = cola.current.then(descargar, descargar)
    return cola.current
    async function descargar() {
    try {
      for (;;) {
        const lote = await loadEvents(session, ultimo.current)
        if (!lote.length) break
        ultimo.current = lote[lote.length - 1].id
        const nuevos: Registro[] = lote.map((e) => ({ id: e.id, cid: e.cid, tipo: e.type, datos: e.data, por: e.by, en: e.at }))
        setConfirmados((c) => { const ya = new Set(c.map((x) => x.id)); return [...c, ...nuevos.filter((x) => !ya.has(x.id))] })
        const cids = new Set(nuevos.map((n) => n.cid))
        setPend((p) => { const n = p.filter((x) => !cids.has(x.cid)); if (n.length !== p.length) guardarCola(n); return n })
        if (lote.length < 2000) break
      }
      setAviso(null)
    } catch (e) {
      fallo(e)
    } finally {
      setCargando(false)
    }
    }
  }, [session, fallo])

  /** Envía lo que esté esperando, de a uno y en orden. */
  const enviar = useCallback(async (lista: Pendiente[]) => {
    for (const p of lista) {
      if (enVuelo.current.has(p.cid)) continue
      enVuelo.current.add(p.cid)
      try {
        await sendEvent(session, p.cid, p.tipo, p.datos)
        quitar(p.cid)
      } catch (e) {
        if (e instanceof ApiError && !e.expired && /no válid|demasiado grandes/i.test(e.message)) quitar(p.cid) // el servidor lo rechazó: reintentar no sirve
        fallo(e)
        enVuelo.current.delete(p.cid)
        break
      }
      enVuelo.current.delete(p.cid)
    }
    void bajar()
  }, [session, quitar, fallo, bajar])

  useEffect(() => {
    void bajar().then(() => enviar(leerCola()))
    const t = setInterval(() => { void bajar().then(() => enviar(leerCola())) }, 15000)
    const v = () => { if (document.visibilityState === 'visible') void bajar() }
    const volvio = () => { void bajar().then(() => enviar(leerCola())) }
    document.addEventListener('visibilitychange', v)
    window.addEventListener('online', volvio)
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', v); window.removeEventListener('online', volvio) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session.token])

  useEffect(() => {
    if (!confirmados.length) return
    try { localStorage.setItem(COPIA, JSON.stringify({ email: session.email, registros: confirmados })) } catch { olvidarRegistros() /* no cupo: se baja completo la próxima vez */ }
  }, [confirmados, session.email])

  const registrar = useCallback((tipo: string, datos: unknown) => {
    const p: Pendiente = { cid: uid(), tipo, datos, por: session.email, en: Date.now(), n: ++contador.current }
    setPend((l) => { const n = [...l, p]; guardarCola(n); return n })
    void enviar([p])
  }, [session.email, enviar])

  const estado = useMemo(() => {
    const base = 9_000_000_000_000
    const extra: Registro[] = pend.map((p, i) => ({ id: base + i, cid: p.cid, tipo: p.tipo, datos: p.datos, por: p.por, en: p.en }))
    return construir([...confirmados, ...extra])
  }, [confirmados, pend])

  const valor = useMemo<Datos>(() => ({
    estado, email: session.email, nombre: nombreDe(estado, session.email), cargando, pendientes: pend.length, aviso, registrar,
    recargar: () => { void bajar().then(() => enviar(leerCola())) },
  }), [estado, session.email, cargando, pend.length, aviso, registrar, bajar, enviar])

  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>
}
