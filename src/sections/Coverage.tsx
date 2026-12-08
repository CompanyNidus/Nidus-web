import bodega720 from '@/assets/img/bodega-nidus-mosquera-720.webp'
import bodega1152 from '@/assets/img/bodega-nidus-mosquera-1152.webp'
import pallets from '@/assets/img/bodega-pedidos-mayoristas-720.webp'
import { Container, Eyebrow, H2 } from '@/components/ui'
import { EggScale, IconBag, IconHome, IconPin, IconWhatsApp } from '@/components/Icons'
import { SITE, ZONES } from '@/site'

// Posiciones aproximadas según coordenadas reales (mapa ilustrativo).
const PLACES = [
  { name: 'Madrid', x: 98, y: 128, kind: 'mayor', lx: -8, ly: -16, anchor: 'end' },
  { name: 'Mosquera', x: 171, y: 190, kind: 'base', lx: 0, ly: 34, anchor: 'middle' },
  { name: 'Funza', x: 214, y: 160, kind: 'free', lx: 12, ly: -14, anchor: 'start' },
  { name: 'Bogotá', x: 500, y: 176, kind: 'mayor', lx: 0, ly: 58, anchor: 'middle' },
] as const

const STEPS = [
  { icon: IconBag, t: 'Elige', d: 'Tamaño y número de cubetas.' },
  { icon: IconWhatsApp, t: 'Envía', d: 'El pedido sale listo por WhatsApp.' },
  { icon: IconHome, t: 'Recibe', d: 'Te lo llevamos hasta la puerta.' },
]

export default function Coverage() {
  return (
    <section id="cobertura" aria-labelledby="cobertura-titulo" className="scroll-mt-24 py-14 sm:py-20">
      <Container>
        <div className="mb-10 max-w-2xl" data-reveal>
          <Eyebrow>Por qué pedir a Nidus</Eyebrow>
          <H2 id="cobertura-titulo">Huevos frescos, sin salir de casa</H2>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-6 lg:grid-cols-12">
          {/* Bodega */}
          <figure className="group relative min-h-[340px] overflow-hidden rounded-[2rem] md:col-span-3 lg:col-span-5 lg:row-span-2" data-reveal>
            <img
              src={bodega720}
              srcSet={`${bodega720} 720w, ${bodega1152} 1152w`}
              sizes="(min-width: 1024px) 500px, 92vw"
              width={1152}
              height={822}
              loading="lazy"
              decoding="async"
              alt="Bodega de Avícola Nidus en Mosquera con estantes llenos de cubetas de huevos"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-105"
            />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-coal/85 via-coal/40 to-transparent p-6 pt-24 text-cream-lt">
              <p className="font-display text-2xl font-semibold">Nuestra bodega en {SITE.address.locality}</p>
              <p className="mt-1 text-sm text-cream/80">Inventario constante, listo para despachar.</p>
            </figcaption>
          </figure>

          {/* Mapa de cobertura */}
          <div className="spot relative overflow-hidden rounded-[2rem] bg-cream p-6 sm:p-7 md:col-span-3 lg:col-span-7" data-reveal>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h3 className="font-display text-2xl font-semibold text-ink">¿Hasta dónde llegamos?</h3>
                <p className="mt-1 text-sm text-bark">Despachamos desde {SITE.address.locality}.</p>
              </div>
              <ul className="grid gap-1 text-sm">
                <li className="flex items-center gap-2 text-ink">
                  <span className="h-2.5 w-2.5 rounded-full bg-terra" />
                  <strong className="font-semibold">Gratis:</strong> todo {ZONES.free.join(' y todo ')}
                </li>
                <li className="flex items-center gap-2 text-ink">
                  <span className="h-2.5 w-2.5 rounded-full bg-ink" />
                  <strong className="font-semibold">Por mayor:</strong> {ZONES.wholesale.join(' y ')}
                </li>
              </ul>
            </div>
            <svg viewBox="0 30 620 260" className="mt-2 h-auto w-full" role="img" aria-labelledby="mapa-titulo">
              <title id="mapa-titulo">
                Mapa de cobertura: domicilio gratis en Mosquera y Funza; envíos al por mayor a Madrid y Bogotá
              </title>
              <defs>
                <pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse">
                  <circle cx="2" cy="2" r="1.1" fill="#8B2E1A" opacity="0.13" />
                </pattern>
              </defs>
              <rect y="30" width="620" height="260" rx="20" fill="url(#dots)" />
              <path d="M440 70c40-18 100-8 120 30s10 120-30 150-100 20-120-20-20-140 30-160z" fill="#3D4958" opacity="0.08" />
              <ellipse cx="192" cy="176" rx="70" ry="50" fill="#8B2E1A" opacity="0.10" />
              {PLACES.filter((p) => p.kind !== 'base').map((p) => (
                <path
                  key={p.name}
                  d={`M171 190 Q ${(171 + p.x) / 2} ${Math.min(190, p.y) - 40} ${p.x} ${p.y}`}
                  fill="none"
                  stroke={p.kind === 'free' ? '#8B2E1A' : '#3D4958'}
                  strokeWidth="2"
                  strokeDasharray="6 6"
                  className="route"
                />
              ))}
              {PLACES.map((p) => (
                <g key={p.name}>
                  {p.kind === 'base' && <circle cx={p.x} cy={p.y} r="18" fill="#8B2E1A" opacity="0.18" className="pulse" />}
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={p.kind === 'base' ? 9 : 6.5}
                    fill={p.kind === 'mayor' ? '#3D4958' : '#8B2E1A'}
                    stroke="#F2ECE3"
                    strokeWidth="3"
                  />
                  <text
                    x={p.x + p.lx}
                    y={p.y + p.ly}
                    textAnchor={p.anchor}
                    fontSize={p.kind === 'base' ? 17 : 15}
                    fontWeight={p.kind === 'base' ? 700 : 600}
                    fill={p.kind === 'mayor' ? '#3D4958' : '#8B2E1A'}
                    style={{ fontFamily: 'var(--font-sans)' }}
                  >
                    {p.name}
                  </text>
                </g>
              ))}
            </svg>
            {SITE.googleMapsUrl && (
              <a href={SITE.googleMapsUrl} target="_blank" rel="noopener" className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-terra underline underline-offset-4">
                <IconPin size={16} /> Ver en Google Maps
              </a>
            )}
          </div>

          {/* Precio del día */}
          <div className="spot flex flex-col justify-between rounded-[2rem] bg-ink p-6 text-cream-lt sm:p-7 md:col-span-3 lg:col-span-3" data-reveal>
            <p className="text-sm font-medium text-cream/70">Sin sorpresas</p>
            <div>
              <p className="mt-6 font-display text-[2rem] font-semibold leading-[1.02]">Precio del día por WhatsApp</p>
              <p className="mt-3 text-sm leading-relaxed text-cream/75">
                Te confirmamos el valor antes de despachar. Tú decides.
              </p>
            </div>
          </div>

          {/* Clasificados por tamaño */}
          <div className="spot rounded-[2rem] bg-cream p-6 sm:p-7 md:col-span-3 lg:col-span-4" data-reveal>
            <h3 className="font-display text-2xl font-semibold text-ink">Clasificados por tamaño</h3>
            <p className="mt-1 text-sm text-bark">Cada cubeta llega pareja, del tamaño que pediste.</p>
            <div className="mt-5 flex items-end justify-between gap-1">
              {(['B', 'A', 'AA', 'EX', 'Jumbo'] as const).map((l, i) => (
                <div key={l} className="flex flex-1 flex-col items-center">
                  <span className="egg-hover h-14 w-14">
                    <EggScale rank={(i + 1) as 1 | 2 | 3 | 4 | 5} />
                  </span>
                  <span className="text-xs font-semibold text-ink">{l}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Pasos */}
          <div className="spot rounded-[2rem] bg-terra p-6 text-cream-lt sm:p-8 md:col-span-6 lg:col-span-8" data-reveal>
            <h3 className="font-display text-2xl font-semibold">Pide en 3 pasos</h3>
            <ol className="mt-6 grid gap-5 sm:grid-cols-3">
              {STEPS.map((s, i) => (
                <li key={s.t} className="flex items-start gap-4 sm:flex-col">
                  <span className="relative grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-cream-lt text-terra">
                    <s.icon size={22} />
                    <span className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-yolk text-xs font-bold text-coal">
                      {i + 1}
                    </span>
                  </span>
                  <div>
                    <p className="font-display text-xl font-semibold">{s.t}</p>
                    <p className="mt-0.5 text-sm text-cream/80">{s.d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Foto pedidos */}
          <figure className="group relative min-h-[220px] overflow-hidden rounded-[2rem] md:col-span-6 lg:col-span-4" data-reveal>
            <img
              src={pallets}
              width={720}
              height={540}
              loading="lazy"
              decoding="async"
              alt="Cubetas de huevo apiladas en la bodega de Avícola Nidus, listas para pedidos"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-105"
            />
            <figcaption className="absolute bottom-4 left-4 rounded-full bg-cream-lt/90 px-4 py-2 text-sm font-medium text-ink backdrop-blur">
              Pedidos listos para salir
            </figcaption>
          </figure>
        </div>
      </Container>
    </section>
  )
}
