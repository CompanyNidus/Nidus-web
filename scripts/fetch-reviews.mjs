// Descarga la calificación y las reseñas de la ficha de Google de Nidus
// (Places API New) y las guarda en src/data/reviews.json antes de compilar.
//
// Uso: GOOGLE_PLACES_API_KEY=xxxx node scripts/fetch-reviews.mjs
//
// · La clave solo vive en los "secrets" de GitHub; nunca llega al navegador.
// · Si no hay clave o Google falla, se conserva el archivo actual y la
//   compilación sigue normal (la página nunca se rompe por esto).
// · Google entrega máximo 5 reseñas por consulta. Para que las nuevas se vayan
//   sumando, se combinan con las ya guardadas; cada reseña se conserva hasta
//   30 días desde la última vez que Google la devolvió (límite de caché de
//   las políticas de Google Maps Platform). Calificación y total siempre al día.
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const PLACE_ID = 'ChIJ2YZe06ydP44RXeQ0MOVls44'
const MAX_AGE_DAYS = 30
const MAX_REVIEWS = 20

const file = path.resolve(import.meta.dirname, '../src/data/reviews.json')
const key = process.env.GOOGLE_PLACES_API_KEY

const current = JSON.parse(await readFile(file, 'utf8'))

if (!key) {
  console.log('· reseñas: sin GOOGLE_PLACES_API_KEY, se usan las guardadas (%d).', current.reviews.length)
  process.exit(0)
}

let place
try {
  const res = await fetch(`https://places.googleapis.com/v1/places/${PLACE_ID}?languageCode=es&regionCode=CO`, {
    headers: {
      'X-Goog-Api-Key': key,
      'X-Goog-FieldMask': 'rating,userRatingCount,reviews',
    },
    signal: AbortSignal.timeout(15000),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`)
  place = await res.json()
} catch (err) {
  console.warn('⚠ reseñas: no se pudo consultar Google, se usan las guardadas.', err.message)
  process.exit(0)
}

if (!place.reviews?.length) {
  console.warn(
    '⚠ reseñas: Google devolvió la calificación (%s★, %d) pero ninguna reseña. ' +
      'Revisa que la clave sea de un proyecto con facturación activa (no una "Demo Key") y que tenga habilitada Places API (New).',
    place.rating,
    place.userRatingCount,
  )
} else {
  console.log('· reseñas: Google devolvió %d.', place.reviews.length)
}

const now = new Date()
const norm = (s) => (s || '').trim().toLowerCase()

const fresh = (place.reviews || []).map((r) => ({
  id: r.name,
  author: r.authorAttribution?.displayName || 'Cliente de Google',
  authorUrl: r.authorAttribution?.uri || '',
  photo: r.authorAttribution?.photoUri || '',
  rating: r.rating || 5,
  text: (r.text?.text || r.originalText?.text || '').trim(),
  when: r.relativePublishTimeDescription || '',
  publishTime: r.publishTime || '',
  seenAt: now.toISOString(),
}))

const freshIds = new Set(fresh.map((r) => r.id))
const freshAuthors = new Set(fresh.map((r) => norm(r.author)))
const maxAge = MAX_AGE_DAYS * 24 * 60 * 60 * 1000

const kept = current.reviews.filter(
  (r) =>
    !freshIds.has(r.id) &&
    !freshAuthors.has(norm(r.author)) &&
    now - new Date(r.seenAt) < maxAge,
)

const reviews = [...fresh, ...kept]
  .sort((a, b) => (b.publishTime || '').localeCompare(a.publishTime || ''))
  .slice(0, MAX_REVIEWS)

const data = {
  source: 'google-places',
  updatedAt: now.toISOString(),
  rating: place.rating ?? current.rating,
  count: place.userRatingCount ?? current.count,
  reviews,
}

await writeFile(file, JSON.stringify(data, null, 2) + '\n')
console.log('✓ reseñas: %s★ · %d en Google · %d en la página', data.rating, data.count, reviews.length)
