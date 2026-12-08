// Reseñas de la ficha de Google. El archivo reviews.json lo actualiza solo
// scripts/fetch-reviews.mjs en cada publicación (ver .github/workflows).
import data from './reviews.json'

export type Review = {
  id: string
  author: string
  authorUrl: string
  photo: string
  rating: number
  text: string
  when: string
  publishTime: string
}

export const GOOGLE_RATING = data.rating as number
export const GOOGLE_COUNT = data.count as number
export const REVIEWS = data.reviews as Review[]
export const REVIEWS_UPDATED = data.updatedAt as string

/** Las más recientes primero (sin fecha, al final). */
const newest = (a: Review, b: Review) => (b.publishTime || '').localeCompare(a.publishTime || '')

/** Primero las reseñas con comentario y después las de solo estrellas; cada grupo, de la más reciente a la más antigua. */
export const WITH_TEXT = REVIEWS.filter((r) => r.text).sort(newest)
export const STARS_ONLY = REVIEWS.filter((r) => !r.text).sort(newest)

/** Nombre y primer apellido, sin iniciales sueltas: ["Leydi", "Rodriguez"]. */
function nameParts(name: string) {
  const p = name.trim().split(/\s+/).filter((w) => !/^\p{L}\.?$/u.test(w))
  if (p.length === 0) return [name.trim()]
  if (p.length === 1) return p
  return [p[0], p.length >= 4 ? p[2] : p[p.length - 1]]
}

export function initials(name: string) {
  return nameParts(name)
    .map((w) => w.charAt(0))
    .join('')
    .toLocaleUpperCase('es')
}

const TONES = ['#8b2e1a', '#3d4958', '#d4890a', '#6e6257', '#a53822', '#128c48']
export function tone(name: string) {
  let h = 0
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return TONES[h % TONES.length]
}

const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
/** Fecha fija (sin Intl) para que el HTML del servidor y el navegador coincidan. */
export function updatedLabel() {
  const d = new Date(REVIEWS_UPDATED)
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`
}

export const ratingText = (r: number) => r.toFixed(1).replace('.', ',')
