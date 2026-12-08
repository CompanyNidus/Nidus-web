import { useEffect, useState } from 'react'
import { SITE } from '@/site'

// Horario real de la ficha de Google, en hora de Colombia. Se calcula en el
// navegador (después de cargar) para no desajustar el HTML pre-renderizado.
export default function useOpenStatus() {
  const [status, setStatus] = useState<null | { open: boolean; text: string; short: string }>(null)
  useEffect(() => {
    const h = SITE.hours[0]
    if (!h) return
    const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5))
    const fmt = (t: string) => {
      const hh = Number(t.slice(0, 2))
      return `${hh % 12 || 12}${t.slice(3, 5) !== '00' ? ':' + t.slice(3, 5) : ''} ${hh < 12 ? 'a. m.' : 'p. m.'}`
    }
    const update = () => {
      const parts = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Bogota' })
        .format(new Date())
        .split(':')
      const now = Number(parts[0]) * 60 + Number(parts[1])
      const [o, c] = [toMin(h.opens), toMin(h.closes)]
      if (now >= o && now < c) setStatus({ open: true, text: `Abierto · hasta las ${fmt(h.closes)}`, short: 'Abierto ahora' })
      else setStatus({ open: false, text: `${now < o ? 'Abre hoy' : 'Abre mañana'} ${fmt(h.opens)}`, short: `Abre ${fmt(h.opens)}` })
    }
    update()
    const t = setInterval(update, 60_000)
    return () => clearInterval(t)
  }, [])
  return status
}
