import { useState } from 'react'
import bodega720 from '@/assets/img/bodega-nidus-mosquera-720.webp'
import bodega1152 from '@/assets/img/bodega-nidus-mosquera-1152.webp'
import { Container, Eyebrow, H2 } from '@/components/ui'
import { Stepper } from '@/components/Cart'
import { IconCheck, IconWhatsApp } from '@/components/Icons'
import { WHOLESALE, ZONES, waLink } from '@/site'

const CLIENTS = ['Tiendas y minimercados', 'Restaurantes y cafeterías', 'Panaderías y pastelerías', 'Hoteles y casinos', 'Distribuidores']

export default function Wholesale() {
  return (
    <section id="mayoristas" aria-labelledby="mayoristas-titulo" className="scroll-mt-24 bg-cream py-20 sm:py-28">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          {/* Foto real de la bodega */}
          <div className="relative" data-reveal>
            <div className="overflow-hidden rounded-[2rem] lg:sticky lg:top-28">
              <img
                src={bodega720}
                srcSet={`${bodega720} 720w, ${bodega1152} 1152w`}
                sizes="(min-width: 1024px) 520px, 92vw"
                width={1152}
                height={822}
                loading="lazy"
                decoding="async"
                alt="Bodega de Avícola Nidus en Mosquera con estantes llenos de cubetas de huevos listas para despacho"
                className="aspect-[4/5] h-full w-full object-cover sm:aspect-[4/3] lg:aspect-[4/5]"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-coal/80 to-transparent p-6 pt-20 text-cream-lt lg:rounded-b-[2rem]">
                <p className="font-display text-2xl font-semibold">Nuestra bodega en Mosquera</p>
                <p className="mt-1 text-sm text-cream/80">Inventario listo para despachar a tu negocio.</p>
              </div>
            </div>
          </div>

          <div>
            <div data-reveal>
              <Eyebrow>Mayoristas</Eyebrow>
              <H2 id="mayoristas-titulo">
                Huevos al por mayor en Mosquera, Funza, Madrid y Bogotá
              </H2>
              <p className="mt-5 max-w-xl text-[1.05rem] leading-relaxed text-bark text-pretty">
                Surtimos negocios con huevo clasificado por tamaño y entregas a tiempo. En {ZONES.free.join(' y ')} el
                domicilio es gratis; a {ZONES.wholesale.join(' y ')} enviamos pedidos al por mayor.
              </p>
              <ul className="mt-6 flex flex-wrap gap-2">
                {CLIENTS.map((c) => (
                  <li key={c} className="inline-flex items-center gap-1.5 rounded-full bg-cream-lt px-3.5 py-1.5 text-sm text-ink">
                    <IconCheck size={14} className="text-terra" />
                    {c}
                  </li>
                ))}
              </ul>
            </div>

            <ul className="mt-10 divide-y divide-terra/10 overflow-hidden rounded-[1.6rem] bg-cream-lt" data-reveal>
              {WHOLESALE.map((p) => (
                <li key={p.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                  <div>
                    <h3 className="font-display text-xl font-semibold text-ink">{p.name}</h3>
                    <p className="mt-0.5 text-sm text-bark">
                      <span className="font-semibold text-terra">Desde {p.min} cubetas</span> · {p.size}
                    </p>
                    <p className="mt-1 text-sm text-bark">{p.desc}</p>
                  </div>
                  <div className="shrink-0 sm:w-[14rem]">
                    <Stepper line="mayor" product={p} />
                  </div>
                </li>
              ))}
            </ul>

            <Calculator />
          </div>
        </div>
      </Container>
    </section>
  )
}

// ─── Calculadora de consumo para negocios ────────────────────────────────────

const TYPES = [
  { id: 'tienda', l: 'Tienda', base: 20 },
  { id: 'restaurante', l: 'Restaurante', base: 50 },
  { id: 'panaderia', l: 'Panadería', base: 80 },
  { id: 'hotel', l: 'Hotel', base: 35 },
  { id: 'super', l: 'Supermercado', base: 150 },
  { id: 'dist', l: 'Distribuidor', base: 300 },
]
const SIZES = [
  { id: 'p', l: 'Pequeño', m: 1 },
  { id: 'm', l: 'Mediano', m: 2.5 },
  { id: 'g', l: 'Grande', m: 5 },
]

function Calculator() {
  const [type, setType] = useState('')
  const [size, setSize] = useState('')
  const t = TYPES.find((x) => x.id === type)
  const s = SIZES.find((x) => x.id === size)
  // base = huevos por día de un negocio pequeño
  const weekly = t && s ? Math.ceil((t.base * s.m * 7) / 30) : 0

  return (
    <div className="mt-10 rounded-[1.6rem] border border-terra/15 p-6 sm:p-7" data-reveal>
      <h3 className="font-display text-2xl font-semibold text-ink">¿Cuántas cubetas necesita tu negocio?</h3>
      <p className="mt-1 text-sm text-bark">Un cálculo rápido de referencia. Lo ajustamos contigo por WhatsApp.</p>

      <fieldset className="mt-5">
        <legend className="text-sm font-semibold text-ink">Tipo de negocio</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {TYPES.map((x) => (
            <Chip key={x.id} on={type === x.id} onClick={() => setType(x.id)}>
              {x.l}
            </Chip>
          ))}
        </div>
      </fieldset>
      <fieldset className="mt-4">
        <legend className="text-sm font-semibold text-ink">Tamaño</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {SIZES.map((x) => (
            <Chip key={x.id} on={size === x.id} onClick={() => setSize(x.id)}>
              {x.l}
            </Chip>
          ))}
        </div>
      </fieldset>

      <div className="mt-6 flex flex-col gap-4 rounded-2xl bg-cream-lt p-5 sm:flex-row sm:items-center sm:justify-between" aria-live="polite">
        {weekly ? (
          <>
            <p className="text-ink">
              Unas <strong className="font-display text-3xl font-semibold tabular-nums text-terra">{weekly}</strong>{' '}
              cubetas por semana
            </p>
            <a
              href={waLink(
                `Hola Nidus, tengo un/a ${t!.l.toLowerCase()} de tamaño ${s!.l.toLowerCase()} y necesito unas ${weekly} cubetas por semana. ¿Me pasan precio al por mayor?`,
              )}
              target="_blank"
              rel="noopener"
              className="btn-press inline-flex h-11 items-center justify-center gap-2 rounded-full bg-wa px-5 text-sm font-semibold text-white"
            >
              <IconWhatsApp size={18} /> Cotizar esta cantidad
            </a>
          </>
        ) : (
          <p className="text-sm text-bark">Elige el tipo y el tamaño de tu negocio para ver el cálculo.</p>
        )}
      </div>
    </div>
  )
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`btn-press h-10 rounded-full px-4 text-sm font-medium transition-colors ${
        on ? 'bg-ink text-cream-lt' : 'bg-cream-lt text-ink hover:bg-cream-dk'
      }`}
    >
      {children}
    </button>
  )
}
