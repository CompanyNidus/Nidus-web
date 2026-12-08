import { Container, Eyebrow, H2 } from '@/components/ui'
import { IconPin, IconStack, IconTruck } from '@/components/Icons'
import { SITE, ZONES } from '@/site'

// Posiciones aproximadas según coordenadas reales (mapa ilustrativo).
const PLACES = [
  { name: 'Madrid', x: 98, y: 128, kind: 'mayor', lx: -8, ly: -16, anchor: 'end' },
  { name: 'Mosquera', x: 171, y: 190, kind: 'base', lx: 0, ly: 34, anchor: 'middle' },
  { name: 'Funza', x: 214, y: 160, kind: 'free', lx: 12, ly: -14, anchor: 'start' },
  { name: 'Bogotá', x: 500, y: 176, kind: 'mayor', lx: 0, ly: 58, anchor: 'middle' },
] as const

export default function Coverage() {
  return (
    <section id="cobertura" aria-labelledby="cobertura-titulo" className="scroll-mt-24 py-20 sm:py-28">
      <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div data-reveal>
          <Eyebrow>Domicilios</Eyebrow>
          <H2 id="cobertura-titulo">¿Hasta dónde llevamos tus huevos?</H2>
          <p className="mt-5 max-w-lg text-[1.05rem] leading-relaxed text-bark">
            Despachamos desde nuestra bodega en {SITE.address.locality}. Estas son nuestras zonas de entrega:
          </p>

          <div className="mt-8 space-y-4">
            <ZoneCard
              icon={<IconTruck size={22} />}
              title="Domicilio gratis, sin pedido mínimo"
              zones={ZONES.free.map((z) => `Todo ${z}`)}
              note="A la puerta de tu casa o negocio, desde 1 cubeta."
              strong
            />
            <ZoneCard
              icon={<IconStack size={22} />}
              title="Pedidos al por mayor"
              zones={ZONES.wholesale}
              note="Envíos para negocios y distribuidores. Cotiza por WhatsApp."
            />
          </div>

          {SITE.googleMapsUrl && (
            <a
              href={SITE.googleMapsUrl}
              target="_blank"
              rel="noopener"
              className="mt-6 inline-flex items-center gap-2 font-semibold text-terra underline underline-offset-4"
            >
              <IconPin size={18} /> Ver Avícola Nidus en Google Maps
            </a>
          )}
        </div>

        <figure className="relative rounded-[2rem] bg-cream p-4 sm:p-6" data-reveal>
          <svg viewBox="0 0 620 330" className="h-auto w-full" role="img" aria-labelledby="mapa-titulo">
            <title id="mapa-titulo">
              Mapa de cobertura: domicilio gratis en Mosquera y Funza; envíos al por mayor a Madrid y Bogotá
            </title>
            <defs>
              <pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1.1" fill="#8B2E1A" opacity="0.13" />
              </pattern>
            </defs>
            <rect width="620" height="330" rx="20" fill="url(#dots)" />

            {/* Zona de Bogotá */}
            <path d="M440 70c40-18 100-8 120 30s10 120-30 150-100 20-120-20-20-140 30-160z" fill="#3D4958" opacity="0.08" />
            {/* Zona de domicilio gratis */}
            <ellipse cx="192" cy="176" rx="70" ry="50" fill="#8B2E1A" opacity="0.10" />

            {/* Rutas desde Mosquera */}
            {PLACES.filter((p) => p.kind !== 'base').map((p) => (
              <path
                key={p.name}
                d={`M171 190 Q ${(171 + p.x) / 2} ${Math.min(190, p.y) - 40} ${p.x} ${p.y}`}
                fill="none"
                stroke={p.kind === 'free' ? '#8B2E1A' : '#3D4958'}
                strokeWidth="2"
                strokeDasharray={p.kind === 'free' ? '0' : '6 6'}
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
                  stroke="#FAF7F2"
                  strokeWidth="3"
                />
                <text
                  x={p.x + p.lx}
                  y={p.y + p.ly}
                  textAnchor={p.anchor}
                  className="font-sans"
                  fontSize={p.kind === 'base' ? 17 : 15}
                  fontWeight={p.kind === 'base' ? 700 : 600}
                  fill={p.kind === 'mayor' ? '#3D4958' : '#8B2E1A'}
                >
                  {p.name}
                </text>
              </g>
            ))}
          </svg>
          <figcaption className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 px-2 text-sm text-bark">
            <span className="inline-flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-terra" /> Domicilio gratis
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-ink" /> Solo al por mayor
            </span>
            <span className="ml-auto text-xs">Mapa ilustrativo</span>
          </figcaption>
        </figure>
      </Container>
    </section>
  )
}

function ZoneCard({
  icon,
  title,
  zones,
  note,
  strong = false,
}: {
  icon: React.ReactNode
  title: string
  zones: string[]
  note: string
  strong?: boolean
}) {
  return (
    <div className={`flex gap-4 rounded-2xl p-5 ${strong ? 'bg-terra text-cream-lt' : 'bg-cream text-ink'}`}>
      <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${strong ? 'bg-cream-lt/15' : 'bg-cream-lt text-terra'}`}>
        {icon}
      </span>
      <div>
        <h3 className="font-semibold">{title}</h3>
        <p className={`mt-1 font-display text-2xl font-semibold ${strong ? '' : 'text-ink'}`}>{zones.join(' · ')}</p>
        <p className={`mt-1 text-sm ${strong ? 'text-cream/80' : 'text-bark'}`}>{note}</p>
      </div>
    </div>
  )
}
