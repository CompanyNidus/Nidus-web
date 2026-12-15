import { EGG_IMG } from '@/components/Icons'
import { MIN_HOGAR, ZONES } from '@/site'

const ITEMS = [
  `Domicilio gratis en ${ZONES.free[0]}`,
  'Pago contraentrega',
  'Huevo AA',
  `Desde ${MIN_HOGAR} cubetas`,
  `Domicilio gratis en ${ZONES.free[1]}`,
  'Pagas al recibir',
  'Huevo Jumbo',
  `Al por mayor a ${ZONES.wholesale.join(' y ')}`,
  'Huevo criollo',
  'Cubetas de 30 huevos',
]

function Row({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul className="flex shrink-0 items-center gap-8 pr-8" aria-hidden={hidden || undefined}>
      {ITEMS.map((t, i) => (
        <li key={t} className="flex items-center gap-8 whitespace-nowrap font-display text-xl font-medium sm:text-2xl">
          <span className={i % 2 ? 'italic text-yolk-lt' : ''}>{t}</span>
          <img
            src={i % 4 === 3 ? EGG_IMG.blue : EGG_IMG.red}
            alt=""
            width={16}
            height={20}
            loading="lazy"
            decoding="async"
            className="h-6 w-auto -rotate-12 select-none drop-shadow-[0_3px_4px_rgba(0,0,0,0.4)]"
          />
        </li>
      ))}
    </ul>
  )
}

// Cinta de beneficios en movimiento, con filos dorados.
export default function Marquee() {
  return (
    <div className="relative z-10 my-6 overflow-hidden bg-coal py-4 text-cream-lt sm:my-10 sm:py-5">
      <div aria-hidden="true" className="gold-line absolute inset-x-0 top-0" />
      <div aria-hidden="true" className="gold-line absolute inset-x-0 bottom-0" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-coal to-transparent sm:w-32" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-coal to-transparent sm:w-32" />
      <div className="marquee flex w-max">
        <Row />
        <Row hidden />
      </div>
    </div>
  )
}
