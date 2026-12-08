import { IconGoogle, IconStar } from '@/components/Icons'
import { GOOGLE_COUNT, GOOGLE_RATING, REVIEWS, initials, ratingText, tone, type Review } from '@/data/reviews'

/** Foto de Google del autor; si no hay o falla, quedan sus iniciales debajo. */
export function Avatar({ r, size = 44, ring = '' }: { r: Review; size?: number; ring?: string }) {
  return (
    <span
      className={`relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full font-semibold text-cream-lt ${ring}`}
      style={{ width: size, height: size, background: tone(r.author), fontSize: size * 0.36 }}
      aria-hidden="true"
    >
      {initials(r.author)}
      {r.photo && (
        <img
          src={r.photo}
          alt=""
          width={size}
          height={size}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
    </span>
  )
}

export function Stars({ value, size = 16, className = '', animate = false }: { value: number; size?: number; className?: string; animate?: boolean }) {
  return (
    <span className={`inline-flex gap-0.5 ${className}`} role="img" aria-label={`${ratingText(value)} de 5 estrellas`}>
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} className={animate ? 'star-in' : undefined} style={animate ? { animationDelay: `${0.15 + i * 0.09}s` } : undefined}>
          <IconStar size={size} filled={i < Math.round(value)} />
        </span>
      ))}
    </span>
  )
}

/** Sello de confianza compacto (portada): caras reales + 5,0 en Google. */
export function RatingBadge({ dark = false }: { dark?: boolean }) {
  const faces = REVIEWS.slice(0, 4)
  return (
    <a
      href="#resenas"
      className={`group inline-flex items-center gap-3 rounded-full py-1.5 pl-1.5 pr-4 backdrop-blur transition-colors ${
        dark ? 'bg-cream-lt/10 ring-1 ring-cream-lt/15 hover:bg-cream-lt/15' : 'bg-cream-lt ring-1 ring-ink/10 hover:ring-terra/30'
      }`}
    >
      <span className="flex -space-x-1.5">
        {faces.map((r) => (
          <Avatar key={r.id} r={r} size={30} ring={dark ? 'ring-2 ring-coal' : 'ring-2 ring-cream-lt'} />
        ))}
      </span>
      <span className="flex flex-col leading-tight">
        <span className="flex items-center gap-1.5">
          <strong className={`text-sm font-semibold ${dark ? 'text-cream-lt' : 'text-coal'}`}>{ratingText(GOOGLE_RATING)}</strong>
          <Stars value={GOOGLE_RATING} size={13} className="text-yolk" />
        </span>
        <span className={`flex items-center gap-1 text-xs ${dark ? 'text-cream/70' : 'text-bark'}`}>
          <IconGoogle size={11} /> {GOOGLE_COUNT} reseñas en Google
        </span>
      </span>
    </a>
  )
}
