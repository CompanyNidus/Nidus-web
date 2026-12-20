// Instalar el sistema como una app en el celular o el computador.
// En Android, Chrome arma e instala un APK de verdad a partir de la página (queda con su ícono,
// en el menú de aplicaciones y a pantalla completa). En iPhone se agrega desde «Compartir».
import { useEffect, useState } from 'react'
import { Btn, Cabe, Fila, Tar, useApp } from './piezas'

type Aviso = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }
let aviso: Aviso | null = null
const oyentes = new Set<() => void>()
const avisar = () => oyentes.forEach((f) => f())

/** Se llama una sola vez al abrir: guarda el permiso de instalar y activa el modo sin internet. */
export function prepararApp() {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); aviso = e as Aviso; avisar() })
  window.addEventListener('appinstalled', () => { aviso = null; avisar() })
  if (import.meta.env.PROD && 'serviceWorker' in navigator) window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => {}) })
}

const instalada = () => matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true
const esIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
const esAndroid = () => /android/i.test(navigator.userAgent)
const pasos = () => esIOS()
  ? ['Abre esta página en Safari', 'Toca «Compartir», el cuadro con la flecha hacia arriba', 'Elige «Agregar a inicio» y toca «Agregar»']
  : esAndroid()
    ? ['Abre esta página en Chrome', 'Toca los tres puntos de arriba a la derecha', 'Elige «Instalar app» o «Agregar a la pantalla principal»']
    : ['Abre esta página en Chrome o Edge', 'Busca el ícono de instalar al final de la barra de direcciones', 'Toca «Instalar»']
const YA = 'Si ya la instalaste, búscala como «Nidus» entre tus aplicaciones.'

/** Instala de una vez si el navegador deja; si no, llama a `ayuda` para mostrar los pasos. */
function useInstalar(ayuda: () => void) {
  const [, set] = useState(0)
  useEffect(() => { const f = () => set((n) => n + 1); oyentes.add(f); return () => { oyentes.delete(f) } }, [])
  const instalar = async () => {
    if (!aviso) return ayuda()
    const a = aviso
    await a.prompt()
    await a.userChoice.catch(() => null)
    aviso = null // el navegador solo deja usarlo una vez
    avisar()
  }
  return { ya: instalada(), instalar }
}

function useInstalarApp() {
  const app = useApp()
  return useInstalar(() => app.abrir('Instalar la app', <>
    <div className="caja">{pasos().map((p, i) => <Fila key={p} i={<i className="nro">{i + 1}</i>} t={p} />)}</div>
    <p className="gris">{YA}</p>
    <Btn ir={app.cerrar}>Entendido</Btn>
  </>))
}
/** Tarjeta «Instala la app». No aparece si ya se abrió desde la app instalada. */
export function TarjetaInstalar() {
  const { ya, instalar } = useInstalarApp()
  return ya ? null : <Tar><Cabe n="phone" t="Instala la app" s="Con su ícono en tu pantalla" v={<button type="button" className="mini lleno" onClick={instalar}>Instalar</button>} /></Tar>
}
export function FilaInstalar() {
  const { ya, instalar } = useInstalarApp()
  return ya ? <Fila n="phone" t="App instalada" s="Se abre con su ícono" /> : <Fila n="phone" t="Instalar en este equipo" s="Se abre con su ícono" ir={instalar} />
}

/** Enlace discreto para la pantalla de ingreso. */
export function EnlaceInstalar() {
  const [ver, setVer] = useState(false)
  const { ya, instalar } = useInstalar(() => setVer(true))
  if (ya) return null
  return <>
    <button type="button" onClick={instalar} aria-expanded={ver} className="btn-press mx-auto mt-6 min-h-11 rounded-full px-5 text-sm font-semibold text-cream-lt ring-1 ring-cream-lt/30">Instalar la app en este equipo</button>
    {ver && <div role="status" className="mt-4 rounded-2xl bg-cream-lt/10 p-4 text-sm text-cream-lt"><ol className="list-decimal space-y-1.5 pl-5">{pasos().map((p) => <li key={p}>{p}</li>)}</ol><p className="mt-3 text-cream/70">{YA}</p></div>}
  </>
}
