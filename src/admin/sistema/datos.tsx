// Conexión del sistema con el servidor: baja los registros, los junta con los que todavía
// se están enviando y entrega el estado completo (inventario, caja, gastos…) a toda la app.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ApiError, loadEvents, saveAccess, sendEvent, type PermisosServidor, type Rol, type Session } from '../api'
import { permisosDe, seccionDe, type Permisos } from './permisos'
import { construir, nombreDe, type Estado, type Registro } from './motor'

type Pendiente = { cid: string; tipo: string; datos: unknown; por: string; en: number; n: number }

type Datos = {
  estado: Estado
  email: string
  nombre: string
  cargando: boolean
  /** Administra el sistema: tiene todos los permisos y maneja las cuentas. */
  admin: boolean
  /** Lo que puede ver (1) o editar (2) en cada sección. */
  permisos: Permisos
  /** Registros que aún no llegaron al servidor (sin internet). */
  pendientes: number
  aviso: string | null
  /** Guarda una acción del negocio. Se ve de inmediato y se envía en segundo plano. */
  registrar: (tipo: string, datos: unknown) => string
  /** Deshace lo que se acaba de guardar, aunque todavía no haya llegado al servidor. */
  deshacer: (...cids: string[]) => void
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
/** La copia solo sirve si se guardó viendo lo mismo del negocio que ahora. */
const leerCopia = (email: string, negocio: boolean): Registro[] => {
  try { const c = JSON.parse(localStorage.getItem(COPIA) ?? 'null'); return c?.email === email && c.negocio === negocio ? c.registros : [] } catch { return [] }
}
/** Al salir de la cuenta no queda información del negocio en el aparato. */
export const olvidarRegistros = () => { try { localStorage.removeItem(COPIA) } catch { /* nada */ } }

export function DatosProvider({ session, onExpired, children }: { session: Session; onExpired: () => void; children: ReactNode }) {
  const leerCola = () => leerColaDe(session.email)
  const [rol, setRol] = useState<Rol>(session.role ?? 'admin')
  const [perms, setPerms] = useState<PermisosServidor | undefined>(session.perms)
  const permisos = useMemo(() => permisosDe(rol, perms), [rol, perms])
  const rolAhora = useRef(rol), permsAhora = useRef(perms), verNegocio = useRef(permisos.negocio > 0)
  const [confirmados, setConfirmados] = useState<Registro[]>(() => leerCopia(session.email, permisos.negocio > 0))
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
        const { events: lote, role = 'admin', perms: p } = await loadEvents(session, ultimo.current)
        const ve = permisosDe(role, p).negocio > 0
        if (role !== rolAhora.current || JSON.stringify(p ?? null) !== JSON.stringify(permsAhora.current ?? null)) {
          rolAhora.current = role; permsAhora.current = p
          setRol(role); setPerms(p); saveAccess(session, role, p)
        }
        if (ve !== verNegocio.current) {
          // Cambió lo que esta cuenta puede ver: se baja todo otra vez con lo que sí le corresponde.
          verNegocio.current = ve
          olvidarRegistros(); setConfirmados([])
          ultimo.current = 0
          continue
        }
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
        if (e instanceof ApiError && !e.expired && /no válid|demasiado grandes|administrador|permiso/i.test(e.message)) quitar(p.cid) // el servidor lo rechazó: reintentar no sirve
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
    try { localStorage.setItem(COPIA, JSON.stringify({ email: session.email, negocio: permisos.negocio > 0, registros: confirmados })) } catch { olvidarRegistros() /* no cupo: se baja completo la próxima vez */ }
  }, [confirmados, session.email, permisos.negocio])

  const permisosAhora = useRef(permisos)
  permisosAhora.current = permisos
  const registrar = useCallback((tipo: string, datos: unknown) => {
    // Red de seguridad: las pantallas ya esconden lo que no se puede, y el servidor lo rechaza igual.
    const sec = seccionDe(tipo, (datos ?? {}) as Record<string, unknown>)
    if (sec && permisosAhora.current[sec] < 2) { setAviso('No tienes permiso para eso. Pídeselo a un administrador.'); return '' }
    const p: Pendiente = { cid: uid(), tipo, datos, por: session.email, en: Date.now(), n: ++contador.current }
    setPend((l) => { const n = [...l, p]; guardarCola(n); return n })
    void enviar([p])
    return p.cid
  }, [session.email, enviar])
  const deshacer = useCallback((...cids: string[]) => cids.forEach((cid) => registrar('anular', { cid })), [registrar])

  const estado = useMemo(() => {
    const base = 9_000_000_000_000
    const extra: Registro[] = pend.map((p, i) => ({ id: base + i, cid: p.cid, tipo: p.tipo, datos: p.datos, por: p.por, en: p.en }))
    return construir([...confirmados, ...extra])
  }, [confirmados, pend])

  const valor = useMemo<Datos>(() => ({
    estado, email: session.email, nombre: nombreDe(estado, session.email), cargando, pendientes: pend.length, aviso, registrar, deshacer, admin: rol !== 'empleado', permisos,
    recargar: () => { void bajar().then(() => enviar(leerCola())) },
  }), [estado, session.email, cargando, pend.length, aviso, registrar, deshacer, rol, permisos, bajar, enviar])

  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>
}
