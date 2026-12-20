// Entrada al sistema de Nidus (admin.avicolanidus.com): inicio de sesión y, adentro, el sistema.
import { useEffect, useState } from 'react'
import { LogoMark, Wordmark } from '@/components/Brand'
import { IconArrow } from '@/components/Icons'
import { SITE } from '@/site'
import { activate, loadSession, needsSetup, signIn, signOut, type Session } from './api'
import { olvidarRegistros } from './sistema/datos'
import { EnlaceInstalar } from './sistema/instalar'
import Sistema from './sistema/Sistema'

export default function AdminApp() {
  const [session, setSession] = useState<Session | null>(loadSession)
  const logout = () => {
    if (session) signOut(session)
    olvidarRegistros()
    setSession(null)
  }
  return session ? <Sistema session={session} onLogout={logout} /> : <Login onIn={setSession} />
}

// ─── Inicio de sesión ────────────────────────────────────────────────────────

function Login({ onIn }: { onIn: (s: Session) => void }) {
  const [email, setEmail] = useState('')
  const [pass, setPass] = useState('')
  const [code, setCode] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)
  const [setup, setSetup] = useState(false) // true = todavía no existe ninguna cuenta

  useEffect(() => {
    needsSetup()
      .then(setSetup)
      .catch(() => {})
  }, [])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setMsg(null)
    try {
      onIn(setup ? await activate(code, email, pass) : await signIn(email, pass))
    } catch (err) {
      setMsg((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="relative isolate overflow-hidden flex min-h-dvh flex-col bg-[linear-gradient(170deg,#86182A_0%,#6B0F1A_38%,#3D0710_100%)] text-cream-lt">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(70%_45%_at_50%_0%,rgb(226_196_140/0.22),transparent_70%)]" />
      <LogoMark size={340} color="rgb(226 196 140 / 0.06)" className="pointer-events-none absolute -right-24 top-24 -z-10 rotate-[-10deg]" />

      <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-6 pb-8 pt-[max(3.5rem,env(safe-area-inset-top))]">
        <div className="hero-in flex flex-col items-center text-center">
          <span className="grid h-24 w-24 place-items-center rounded-full bg-cream-lt shadow-[0_20px_50px_-20px_rgba(0,0,0,0.7),inset_0_0_0_2px_rgba(184,137,62,0.6)]">
            <LogoMark size={62} />
          </span>
          <Wordmark className="mt-5 text-[2.4rem] text-cream-lt" />
          <p className="mt-1 font-brand text-[0.7rem] font-semibold tracking-[0.4em] text-yolk-lt">PANEL DE ADMINISTRADOR</p>
        </div>

        <form onSubmit={submit} className="hero-in mt-10 rounded-[2rem] bg-cream-lt p-6 text-ink shadow-[0_40px_80px_-30px_rgba(0,0,0,0.7)]" style={{ animationDelay: '0.1s' }}>
          <h1 className="font-display text-[1.9rem] font-semibold leading-none text-terra">{setup ? 'Crea tu cuenta' : 'Bienvenido'}</h1>
          <p className="mt-1.5 text-sm text-bark">
            {setup ? 'Es la primera vez: usa tu código de activación y elige una contraseña.' : 'Ingresa para manejar el inventario, las ventas y los precios.'}
          </p>

          {setup && (
            <label className="mt-5 block">
              <span className="text-sm font-semibold">Código de activación</span>
              <input
                required
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                autoCapitalize="characters"
                autoComplete="off"
                className="field mt-1.5 h-12 tracking-widest"
                placeholder="NIDUS-XXXX-XXXX"
              />
            </label>
          )}

          <label className="mt-5 block">
            <span className="text-sm font-semibold">Correo</span>
            <input
              type="email"
              inputMode="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field mt-1.5 h-12"
              placeholder="tucorreo@ejemplo.com"
            />
          </label>
          <label className="mt-4 block">
            <span className="text-sm font-semibold">Contraseña</span>
            <span className="relative mt-1.5 block">
              <input
                type={show ? 'text' : 'password'}
                autoComplete={setup ? 'new-password' : 'current-password'}
                required
                minLength={setup ? 8 : undefined}
                value={pass}
                onChange={(e) => setPass(e.target.value)}
                className="field h-12 pr-20"
                placeholder={setup ? 'Mínimo 8 caracteres' : '••••••••'}
              />
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                className="absolute right-1.5 top-1/2 h-9 -translate-y-1/2 rounded-lg px-3 text-xs font-semibold text-terra hover:bg-terra/10"
              >
                {show ? 'Ocultar' : 'Mostrar'}
              </button>
            </span>
          </label>

          {msg && (
            <p role="alert" className="mt-4 rounded-xl bg-terra/10 px-3.5 py-2.5 text-sm font-medium text-terra">
              {msg}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="btn-press shine relative mt-5 flex h-14 w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#86182A,#6B0F1A_60%,#4A0A12)] text-[1.02rem] font-semibold text-cream-lt shadow-[0_18px_34px_-16px_rgba(107,15,26,0.9)] disabled:opacity-50"
          >
            {busy ? <Spinner /> : <>{setup ? 'Crear mi cuenta' : 'Ingresar'} <IconArrow size={18} /></>}
          </button>
          {!setup && (
            <p className="mt-3 text-center text-xs leading-relaxed text-bark">¿Olvidaste tu contraseña? Otro administrador puede quitar tu cuenta y crearla de nuevo.</p>
          )}
        </form>

        <EnlaceInstalar />
        <a href={SITE.url} className="mx-auto mt-auto pt-8 text-xs text-cream/60 hover:text-cream-lt">
          ← Volver a avicolanidus.com
        </a>
      </div>
    </div>
  )
}

function Spinner() {
  return <span className="h-5 w-5 animate-spin rounded-full border-2 border-current/25 border-t-current" aria-label="Cargando" />
}
