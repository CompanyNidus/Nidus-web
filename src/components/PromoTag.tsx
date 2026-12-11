// Etiqueta de promoción: muestra el texto tal cual lo escribió el administrador,
// con el estilo que eligió (color, letra, mayúsculas, ícono y brillo).
// La usan la página principal y la vista previa del panel.
import type { Promo, PromoFont, PromoIcon, PromoTheme } from '@/data/catalog'

export const PROMO_THEMES: Record<PromoTheme, { label: string; cls: string; swatch: string }> = {
  dorado: {
    label: 'Dorado',
    cls: 'seal text-[#3b2606]',
    swatch: 'conic-gradient(from 210deg,#F3DFB4,#B8893E,#E2C48C,#9A6F2C,#F3DFB4)',
  },
  borgona: {
    label: 'Borgoña',
    cls: 'bg-[linear-gradient(135deg,#86182A,#6B0F1A_55%,#4A0A12)] text-[#F7F2E8] shadow-[0_10px_22px_-10px_rgba(107,15,26,0.8),inset_0_0_0_1px_rgba(226,196,140,0.45)]',
    swatch: 'linear-gradient(135deg,#86182A,#4A0A12)',
  },
  rojo: {
    label: 'Rojo oferta',
    cls: 'bg-[linear-gradient(135deg,#F0313F,#C8102E)] text-white shadow-[0_10px_22px_-10px_rgba(200,16,46,0.9),inset_0_0_0_1px_rgba(255,255,255,0.25)]',
    swatch: 'linear-gradient(135deg,#F0313F,#C8102E)',
  },
  verde: {
    label: 'Verde fresco',
    cls: 'bg-[linear-gradient(135deg,#1FA35A,#0E7A3D)] text-white shadow-[0_10px_22px_-10px_rgba(18,140,72,0.9),inset_0_0_0_1px_rgba(255,255,255,0.2)]',
    swatch: 'linear-gradient(135deg,#1FA35A,#0E7A3D)',
  },
  negro: {
    label: 'Negro y oro',
    cls: 'bg-[linear-gradient(135deg,#2a2422,#0d0b0b)] text-[#E2C48C] shadow-[0_10px_22px_-10px_rgba(0,0,0,0.8),inset_0_0_0_1px_rgba(226,196,140,0.55)]',
    swatch: 'linear-gradient(135deg,#2a2422,#0d0b0b)',
  },
  crema: {
    label: 'Crema',
    cls: 'bg-[#F7F2E8] text-[#6B0F1A] shadow-[0_8px_18px_-10px_rgba(107,15,26,0.5),inset_0_0_0_1.5px_rgba(107,15,26,0.55)]',
    swatch: '#F7F2E8',
  },
}

export const PROMO_FONTS: Record<PromoFont, { label: string; cls: string; sample: string }> = {
  elegante: { label: 'Elegante', cls: 'font-display italic font-semibold tracking-[0.01em]', sample: 'Aa' },
  moderna: { label: 'Moderna', cls: 'font-sans font-bold tracking-[-0.01em]', sample: 'Aa' },
  clasica: { label: 'Clásica', cls: 'font-brand font-semibold tracking-[0.06em]', sample: 'Aa' },
}

export const PROMO_ICONS: Record<PromoIcon, string> = {
  none: 'Sin ícono',
  destello: 'Destello',
  fuego: 'Fuego',
  estrella: 'Estrella',
  etiqueta: 'Descuento',
  regalo: 'Regalo',
}

export function PromoIcon({ icon, size = 16 }: { icon: PromoIcon; size?: number }) {
  const p = { width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': true as const, className: 'shrink-0' }
  switch (icon) {
    case 'destello':
      return (
        <svg {...p} fill="currentColor">
          <path d="M12 1.5l2.2 6.3 6.3 2.2-6.3 2.2L12 18.5l-2.2-6.3L3.5 10l6.3-2.2zM19 15l1 2.6 2.6 1-2.6 1L19 22.2l-1-2.6-2.6-1 2.6-1z" />
        </svg>
      )
    case 'fuego':
      return (
        <svg {...p} fill="currentColor">
          <path d="M12.5 2c.6 3.2-1 5-2.5 6.6C8.4 10.3 7 11.9 7 14.5A5 5 0 0 0 12 19.6a5 5 0 0 0 5-5.1c0-1.8-.8-3.2-1.7-4.3-.2 1.3-.9 2.3-2 2.7.6-3.4-.2-7.6-.8-10.9zM12 22a7.3 7.3 0 0 1-7.3-7.4c0-3.4 1.9-5.4 3.6-7.2C9.8 5.8 11 4.6 10.8 2l-.1-1.5 1.4.6c3.9 1.6 7.6 6 7.6 12.4A7.6 7.6 0 0 1 12 22z" />
        </svg>
      )
    case 'estrella':
      return (
        <svg {...p} fill="currentColor">
          <path d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.3 6.5L12 17.2l-5.9 3.2 1.3-6.5-4.9-4.6 6.6-.8z" />
        </svg>
      )
    case 'etiqueta':
      return (
        <svg {...p} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 12.6V4a1 1 0 0 1 1-1h8.6l8.4 8.4a1.4 1.4 0 0 1 0 2L13.4 21a1.4 1.4 0 0 1-2 0z" />
          <path d="M14.5 9.5l-5 5" />
          <circle cx="9.6" cy="9.4" r="0.6" fill="currentColor" />
          <circle cx="14.4" cy="14.6" r="0.6" fill="currentColor" />
        </svg>
      )
    case 'regalo':
      return (
        <svg {...p} fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="8" width="18" height="4.5" rx="1" />
          <path d="M5 12.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7.5M12 8v13M12 8S10.6 3 7.8 3.6C5.6 4 6.3 8 12 8zM12 8s1.4-5 4.2-4.4C18.4 4 17.7 8 12 8z" />
        </svg>
      )
    default:
      return null
  }
}

/** size: sm (botón de producto), md (detalle), lg (vitrina) */
export default function PromoTag({ promo, size = 'md', className = '' }: { promo: Promo; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const t = PROMO_THEMES[promo.theme] ?? PROMO_THEMES.dorado
  const f = PROMO_FONTS[promo.font] ?? PROMO_FONTS.elegante
  const big = promo.font === 'elegante' // la cursiva elegante se ve mejor un poco más grande
  const sz =
    size === 'sm'
      ? 'gap-1 px-2 py-0.5 text-[0.66rem]'
      : size === 'lg'
        ? `gap-2 px-4 py-2 ${big ? 'text-[1.25rem]' : 'text-[0.95rem]'}`
        : `gap-1.5 px-3 py-1.5 ${big ? 'text-[1.08rem]' : 'text-[0.82rem]'}`
  return (
    <span
      className={`relative inline-flex max-w-full items-center overflow-hidden rounded-full leading-tight ${t.cls} ${f.cls} ${sz} ${
        promo.upper ? 'uppercase' : ''
      } ${promo.upper && promo.font !== 'clasica' ? 'tracking-[0.08em]' : ''} ${promo.shine ? 'shine' : ''} ${className}`}
    >
      {promo.icon !== 'none' && <PromoIcon icon={promo.icon} size={size === 'sm' ? 11 : size === 'lg' ? 18 : 15} />}
      <span className="relative min-w-0 whitespace-pre-wrap break-words">{promo.text}</span>
    </span>
  )
}
