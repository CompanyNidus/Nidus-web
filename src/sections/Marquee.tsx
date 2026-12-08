import { ZONES } from '@/site'

const ITEMS = [
  `Domicilio gratis en ${ZONES.free[0]}`,
  'Huevo AA',
  'Sin pedido mínimo',
  `Domicilio gratis en ${ZONES.free[1]}`,
  'Huevo Jumbo',
  `Al por mayor a ${ZONES.wholesale.join(' y ')}`,
  'Huevo campesino azul',
  'Cubetas de 30 huevos',
]

function Row({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul className="flex shrink-0 items-center gap-8 pr-8" aria-hidden={hidden || undefined}>
      {ITEMS.map((t) => (
        <li key={t} className="flex items-center gap-8 whitespace-nowrap font-display text-xl font-medium sm:text-2xl">
          {t}
          <svg viewBox="0 0 20 24" className="h-5 w-4 text-yolk" aria-hidden="true">
            <path d="M10 1C5 1 1 9 1 14.5 1 19.5 5 23 10 23s9-3.5 9-8.5C19 9 15 1 10 1z" fill="currentColor" />
          </svg>
        </li>
      ))}
    </ul>
  )
}

export default function Marquee() {
  return (
    <div className="relative z-10 my-6 -rotate-[1.4deg] overflow-hidden bg-ink py-4 text-cream-lt sm:my-10">
      <div className="marquee flex w-max">
        <Row />
        <Row hidden />
      </div>
    </div>
  )
}
