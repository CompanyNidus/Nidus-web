// Conexión del panel con la base de datos de Nidus en Hostinger.
//  · Leer precios: público.  · Todo lo demás: requiere iniciar sesión.
import { API_URL } from '@/api-config'
import { writeCachedCatalog, type Catalog } from '@/data/catalog'

export { fetchCatalog as loadCatalog } from '@/data/catalog'

/** Las cuentas de antes no traían rol: todas son de administrador. */
export type Rol = 'admin' | 'empleado'
/** Permisos por sección: 0 no ve, 1 ve, 2 edita (ver sistema/permisos.ts). */
export type PermisosServidor = Partial<Record<string, number>>
export type Session = { email: string; token: string; expiresAt: number; role?: Rol; perms?: PermisosServidor }
export type User = { id: number; email: string; me: boolean; role?: Rol; perms?: PermisosServidor }

const KEY = 'nidus-admin-session'

export function loadSession(): Session | null {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Session | null
    return s?.token && s.expiresAt > Date.now() ? s : null
  } catch {
    return null
  }
}
export const clearSession = () => localStorage.removeItem(KEY)

/** Error del servidor; `expired` = hay que volver a iniciar sesión. */
export class ApiError extends Error {
  expired: boolean
  constructor(message: string, expired = false) {
    super(message)
    this.expired = expired
  }
}

async function call<T>(route: string, body?: unknown, token?: string): Promise<T> {
  let res: Response
  try {
    res = await fetch(`${API_URL}?r=${route}`, {
      method: body === undefined ? 'GET' : 'POST',
      cache: 'no-store',
      headers: {
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...(token ? { 'X-Nidus-Token': token } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError('No se pudo conectar. Revisa tu internet e inténtalo otra vez.')
  }
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(json?.error ?? 'No se pudo conectar. Inténtalo otra vez.', Boolean(token) && res.status === 401 && route !== 'password')
  return json as T
}

async function openSession(route: 'login' | 'setup', body: unknown): Promise<Session> {
  const s = await call<Session>(route, body)
  localStorage.setItem(KEY, JSON.stringify(s))
  return s
}

export const signIn = (email: string, password: string) => openSession('login', { email, password })
export const activate = (code: string, email: string, password: string) => openSession('setup', { code, email, password })
export const needsSetup = () => call<{ needsSetup: boolean }>('status').then((r) => r.needsSetup)

export function signOut(s: Session) {
  call('logout', {}, s.token).catch(() => {})
  clearSession()
}

/** Publica el catálogo. Devuelve la fecha de publicación. */
export async function saveCatalog(s: Session, c: Catalog): Promise<string> {
  const { updatedAt } = await call<{ updatedAt: string }>('catalog', { catalog: c }, s.token)
  writeCachedCatalog({ ...c, updatedAt })
  return updatedAt
}

export const listUsers = (s: Session) => call<{ users: User[] }>('users', undefined, s.token).then((r) => r.users)
export const addUser = (s: Session, email: string, password: string, role: Rol, perms?: PermisosServidor) => call('users', { email, password, role, perms }, s.token)
/** Cambia el rol y los permisos por sección de otra cuenta. */
export const changeAccess = (s: Session, id: number, role: Rol, perms?: PermisosServidor) => call('users-role', { id, role, perms }, s.token)
export const removeUser = (s: Session, id: number) => call('users-delete', { id }, s.token)
export const changePassword = (s: Session, current: string, password: string) => call('password', { current, password }, s.token)

// ─── Sistema de inventario: registros ───────────────────────────────────────

export type RegistroServidor = { id: number; cid: string; type: string; data: unknown; by: string; at: number }

/** Registros nuevos desde el número `since`, y el rol que tiene ahora la cuenta. */
export const loadEvents = (s: Session, since: number) => call<{ events: RegistroServidor[]; role?: Rol; perms?: PermisosServidor }>(`events&since=${since}`, undefined, s.token)
/** Deja anotados el rol y los permisos para la próxima vez que se abra. */
export const saveAccess = (s: Session, role: Rol, perms?: PermisosServidor) => localStorage.setItem(KEY, JSON.stringify({ ...s, role, perms }))
/** Guarda un registro. El `cid` evita que se duplique si se reenvía. */
export const sendEvent = (s: Session, cid: string, type: string, data: unknown) => call<{ id: number; at: number }>('event', { cid, type, data }, s.token)
