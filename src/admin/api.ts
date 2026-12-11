// Conexión del panel con Firebase usando sus servicios web directos (sin SDK,
// así el panel carga rápido en el celular):
//  · Inicio de sesión: Firebase Authentication (correo y contraseña)
//  · Datos: Firestore, documento site/catalog (lectura pública, escritura solo admin)
import { FIREBASE } from '@/firebase-config'
import { docUrl, fetchCatalog, EMPTY_CATALOG, writeCachedCatalog, type Catalog } from '@/data/catalog'

export type Session = { email: string; idToken: string; refreshToken: string; expiresAt: number; demo?: boolean }

const KEY = 'nidus-admin-session'
const AUTH = 'https://identitytoolkit.googleapis.com/v1/accounts'

export function loadSession(): Session | null {
  try {
    const s = localStorage.getItem(KEY)
    return s ? (JSON.parse(s) as Session) : null
  } catch {
    return null
  }
}
const saveSession = (s: Session) => localStorage.setItem(KEY, JSON.stringify(s))
export const clearSession = () => localStorage.removeItem(KEY)

export const demoSession = (): Session => ({ email: 'demo@nidus', idToken: '', refreshToken: '', expiresAt: Infinity, demo: true })

// Mensajes de error de Firebase en palabras sencillas.
function explain(code = ''): string {
  if (/INVALID_LOGIN_CREDENTIALS|INVALID_PASSWORD|EMAIL_NOT_FOUND/.test(code)) return 'Correo o contraseña incorrectos.'
  if (/INVALID_EMAIL/.test(code)) return 'Ese correo no es válido.'
  if (/MISSING_PASSWORD/.test(code)) return 'Escribe tu contraseña.'
  if (/TOO_MANY_ATTEMPTS/.test(code)) return 'Demasiados intentos. Espera unos minutos y vuelve a intentar.'
  if (/USER_DISABLED/.test(code)) return 'Esta cuenta está desactivada.'
  if (/PERMISSION_DENIED|403/.test(code)) return 'Tu cuenta no tiene permiso para publicar cambios.'
  if (/API_KEY|API key/.test(code)) return 'La conexión con Firebase no está bien configurada.'
  return 'No se pudo conectar. Revisa tu internet e inténtalo otra vez.'
}

async function json(res: Response) {
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(explain(body?.error?.message ?? String(res.status)))
  return body
}

export async function signIn(email: string, password: string): Promise<Session> {
  const r = await json(
    await fetch(`${AUTH}:signInWithPassword?key=${FIREBASE.apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim(), password, returnSecureToken: true }),
    }),
  )
  const s: Session = { email: r.email, idToken: r.idToken, refreshToken: r.refreshToken, expiresAt: Date.now() + Number(r.expiresIn) * 1000 }
  saveSession(s)
  return s
}

export async function sendReset(email: string) {
  await json(
    await fetch(`${AUTH}:sendOobCode?key=${FIREBASE.apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Firebase-Locale': 'es' },
      body: JSON.stringify({ requestType: 'PASSWORD_RESET', email: email.trim() }),
    }),
  )
}

/** Renueva el permiso de la sesión cuando está por vencer (dura 1 hora). */
async function fresh(s: Session): Promise<Session> {
  if (s.expiresAt - Date.now() > 60_000) return s
  const r = await json(
    await fetch(`https://securetoken.googleapis.com/v1/token?key=${FIREBASE.apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: s.refreshToken }),
    }),
  )
  const next: Session = { ...s, idToken: r.id_token, refreshToken: r.refresh_token, expiresAt: Date.now() + Number(r.expires_in) * 1000 }
  saveSession(next)
  return next
}

export async function loadCatalog(demo = false): Promise<Catalog> {
  if (demo) {
    try {
      const s = localStorage.getItem('nidus-catalog-v1')
      return s ? (JSON.parse(s) as Catalog) : EMPTY_CATALOG
    } catch {
      return EMPTY_CATALOG
    }
  }
  return (await fetchCatalog()) ?? EMPTY_CATALOG
}

/** Publica el catálogo. Devuelve la fecha de publicación. */
export async function saveCatalog(s: Session, c: Catalog): Promise<{ session: Session; updatedAt: string }> {
  const updatedAt = new Date().toISOString()
  const data: Catalog = { ...c, updatedAt }
  if (s.demo) {
    // Demostración: se guarda solo en este navegador (la página principal lo
    // muestra aquí mismo, pero nadie más lo ve).
    writeCachedCatalog(data)
    return { session: s, updatedAt }
  }
  const session = await fresh(s)
  await json(
    await fetch(`${docUrl()}?key=${FIREBASE.apiKey}&updateMask.fieldPaths=data&updateMask.fieldPaths=updatedAt`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.idToken}` },
      body: JSON.stringify({ fields: { data: { stringValue: JSON.stringify(data) }, updatedAt: { timestampValue: updatedAt } } }),
    }),
  )
  writeCachedCatalog(data)
  return { session, updatedAt }
}
