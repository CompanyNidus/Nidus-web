// Instalar el sistema como una app en el celular o el computador.
// En Android, Chrome arma e instala un APK de verdad a partir de la página (queda con su ícono,
// en el menú de aplicaciones y a pantalla completa). En iPhone se agrega desde «Compartir».
import { useEffect, useState } from 'react'
import { Boton, Fila, Hoja, Tarjeta } from './ui'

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

function useInstalar() {
  const [, set] = useState(0)
  const [ayuda, setAyuda] = useState(false)
  useEffect(() => { const f = () => set((n) => n + 1); oyentes.add(f); return () => { oyentes.delete(f) } }, [])
  const instalar = async () => {
    if (!aviso) return setAyuda(true)
    const a = aviso
    await a.prompt()
    await a.userChoice.catch(() => null)
    aviso = null // el navegador solo deja usarlo una vez
    avisar()
  }
  return { ya: instalada(), instalar, ayuda, cerrar: () => setAyuda(false) }
}

function Ayuda({ abierta, onCerrar }: { abierta: boolean; onCerrar: () => void }) {
  const pasos = esIOS()
    ? ['Abre esta página en Safari', 'Toca el botón «Compartir» (el cuadro con la flecha hacia arriba)', 'Elige «Agregar a inicio» y toca «Agregar»']
    : esAndroid()
      ? ['Abre esta página en Chrome', 'Toca los tres puntos de arriba a la derecha', 'Elige «Instalar app» o «Agregar a la pantalla principal»']
      : ['Abre esta página en Chrome o Edge', 'Busca el ícono de instalar al final de la barra de direcciones', 'Toca «Instalar»']
  return (
    <Hoja abierta={abierta} onCerrar={onCerrar} titulo="Instalar la app">
      <ol className="mb-5 flex flex-col gap-3">{pasos.map((p, i) => <li key={p} className="sis-tarjeta flex items-center gap-3.5 p-4"><span className="sis-grad grid h-9 w-9 shrink-0 place-items-center rounded-full font-semibold">{i + 1}</span><span>{p}</span></li>)}</ol>
      <p className="mb-5 text-[0.9rem] text-(--se)">Si ya la instalaste, búscala como «Nidus» entre tus aplicaciones.</p>
      <Boton onClick={onCerrar}>Entendido</Boton>
    </Hoja>
  )
}

/** Tarjeta «Instala la app». No aparece si ya se abrió desde la app instalada. */
export function TarjetaInstalar({ className }: { className?: string }) {
  const { ya, instalar, ayuda, cerrar } = useInstalar()
  if (ya) return null
  return <><Tarjeta className={className} onClick={instalar}><Fila n="phone" titulo="Instala la app" sub="Con su ícono, a pantalla completa y más rápida" derecha={<span className="sis-grad shrink-0 rounded-full px-4 py-2.5 text-[0.9rem] font-semibold">Instalar</span>} /></Tarjeta><Ayuda abierta={ayuda} onCerrar={cerrar} /></>
}

/** Enlace discreto para la pantalla de ingreso. */
export function EnlaceInstalar() {
  const { ya, instalar, ayuda, cerrar } = useInstalar()
  if (ya) return null
  return <><button type="button" onClick={instalar} className="btn-press mx-auto mt-6 min-h-11 rounded-full px-5 text-sm font-semibold text-cream-lt ring-1 ring-cream-lt/30">Instalar la app en este equipo</button><Ayuda abierta={ayuda} onCerrar={cerrar} /></>
}
