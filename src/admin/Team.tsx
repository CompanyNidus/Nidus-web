// Equipo: quién puede entrar al panel, y cambio de la propia contraseña.
import { useEffect, useState, type FormEvent } from 'react'
import { ApiError, addUser, changePassword, listUsers, removeUser, type Session, type User } from './api'

export default function Team({ session, onExpired }: { session: Session; onExpired: () => void }) {
  const [users, setUsers] = useState<User[]>([])
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [email, setEmail] = useState('')
  const [pass, setPass] = useState('')
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirm, setConfirm] = useState<number | null>(null)

  const handle = (err: unknown) => {
    if (err instanceof ApiError && err.expired) return onExpired()
    setMsg({ ok: false, text: (err as Error).message })
  }
  const refresh = () => listUsers(session).then(setUsers).catch(handle)
  useEffect(() => void refresh(), [])

  const run = async (action: () => Promise<unknown>, done: string) => {
    setBusy(true)
    setMsg(null)
    try {
      await action()
      setMsg({ ok: true, text: done })
      await refresh()
      return true
    } catch (err) {
      handle(err)
      return false
    } finally {
      setBusy(false)
    }
  }

  const add = async (e: FormEvent) => {
    e.preventDefault()
    if (await run(() => addUser(session, email, pass), `Listo: ${email.trim()} ya puede entrar con esa contraseña.`)) {
      setEmail('')
      setPass('')
    }
  }
  const change = async (e: FormEvent) => {
    e.preventDefault()
    if (await run(() => changePassword(session, current, next), 'Contraseña cambiada.')) {
      setCurrent('')
      setNext('')
    }
  }

  const title = 'cursor-pointer select-none py-1 text-sm font-semibold text-terra'
  const button = 'btn-press h-12 w-full rounded-xl bg-terra text-sm font-semibold text-cream-lt disabled:opacity-50'

  return (
    <section aria-label="Equipo" className="mt-6 rounded-[1.5rem] bg-cream-lt p-5 text-ink ring-1 ring-terra/10">
      <h2 className="font-display text-2xl font-semibold text-terra">Equipo</h2>
      <p className="mt-0.5 text-xs text-bark">Personas que pueden cambiar precios y promociones.</p>

      <ul className="mt-3 divide-y divide-terra/10">
        {users.map((u) => (
          <li key={u.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
            <span className="min-w-0 truncate font-medium">{u.email}</span>
            {u.me ? (
              <span className="shrink-0 text-xs text-bark">Tú</span>
            ) : (
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  if (confirm !== u.id) return setConfirm(u.id)
                  setConfirm(null)
                  run(() => removeUser(session, u.id), `${u.email} ya no puede entrar.`)
                }}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${confirm === u.id ? 'bg-terra text-cream-lt' : 'text-terra ring-1 ring-terra/30'}`}
              >
                {confirm === u.id ? '¿Seguro?' : 'Quitar'}
              </button>
            )}
          </li>
        ))}
      </ul>

      {msg && (
        <p role="alert" className={`mt-2 rounded-xl px-3 py-2 text-sm font-medium ${msg.ok ? 'bg-wa/10 text-wa' : 'bg-terra/10 text-terra'}`}>
          {msg.text}
        </p>
      )}

      <details className="mt-3">
        <summary className={title}>Agregar una persona</summary>
        <form onSubmit={add} className="mt-2 space-y-2">
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Correo de la persona" aria-label="Correo de la persona" autoComplete="off" className="field h-12" />
          <input type="text" required minLength={8} value={pass} onChange={(e) => setPass(e.target.value)} placeholder="Contraseña (mínimo 8 caracteres)" aria-label="Contraseña para la persona" autoComplete="off" className="field h-12" />
          <button type="submit" disabled={busy} className={button}>
            Crear cuenta
          </button>
        </form>
      </details>

      <details className="mt-2">
        <summary className={title}>Cambiar mi contraseña</summary>
        <form onSubmit={change} className="mt-2 space-y-2">
          <input type="password" required value={current} onChange={(e) => setCurrent(e.target.value)} placeholder="Contraseña actual" aria-label="Contraseña actual" autoComplete="current-password" className="field h-12" />
          <input type="password" required minLength={8} value={next} onChange={(e) => setNext(e.target.value)} placeholder="Contraseña nueva" aria-label="Contraseña nueva" autoComplete="new-password" className="field h-12" />
          <button type="submit" disabled={busy} className={button}>
            Guardar contraseña
          </button>
        </form>
      </details>
    </section>
  )
}
