import { useState } from 'react'
import fondo from '@/assets/img/fondo-bodega-mayoristas-1160.webp'
import { Container, Eyebrow, H2 } from '@/components/ui'
import { Stepper } from '@/components/Cart'
import { IconCheck, IconWhatsApp } from '@/components/Icons'
import { WHOLESALE, ZONES, waLink } from '@/site'

const CLIENTS = ['Tiendas', 'Restaurantes', 'Panaderías', 'Hoteles', 'Cafeterías', 'Distribuidores']

export default function Wholesale() {
  return (
    <section id="mayoristas" aria-labelledby="mayoristas-titulo" className="scroll-mt-24 py-14 sm:py-20">
      <Container>
        <div className="relative isolate overflow-hidden rounded-[2.4rem] bg-ink text-cream-lt" data-reveal>
          {/* Foto real: cubetas listas para despachar a negocios */}
          <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-[340px] bg-ink sm:h-[420px] lg:h-[520px]">
            <img
              src={fondo}
              alt=""
              width={1160}
              height={430}
              loading="lazy"
              decoding="async"
              className="photo-fade h-full w-full object-cover object-[30%_40%] opacity-55 mix-blend-luminosity"
            />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(61_73_88/0.25)_0%,rgb(61_73_88/0.7)_55%,var(--color-ink)_95%)]" />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-32 -top-32 -z-10 h-96 w-96 rounded-full bg-[radial-gradient(closest-side,rgba(212,137,10,0.25),transparent)]"
          />

          <div className="relative grid gap-10 p-6 sm:p-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12 lg:p-14">
            <div>
              <Eyebrow light>Mayoristas</Eyebrow>
              <H2 id="mayoristas-titulo" light>
                Huevos al por mayor en Mosquera, Funza, Madrid y Bogotá
              </H2>
              <p className="mt-5 max-w-lg text-[1.05rem] leading-relaxed text-cream/75 text-pretty">
                Surtimos negocios con huevo clasificado y entregas a tiempo. En {ZONES.free.join(' y ')} el domicilio es
                gratis; a {ZONES.wholesale.join(' y ')} enviamos pedidos al por mayor.
              </p>
              <ul className="mt-6 flex flex-wrap gap-2">
                {CLIENTS.map((c) => (
                  <li key={c} className="inline-flex items-center gap-1.5 rounded-full bg-cream-lt/[0.08] px-3.5 py-1.5 text-sm">
                    <IconCheck size={14} className="text-yolk" />
                    {c}
                  </li>
                ))}
              </ul>
              <Calculator />
            </div>

            <ul className="grid content-start gap-3 sm:grid-cols-2">
              {WHOLESALE.map((p) => (
                <li
                  key={p.id}
                  className="spot spot-dark flex flex-col rounded-[1.6rem] border border-cream-lt/10 bg-cream-lt/[0.05] p-5 transition-colors hover:border-cream-lt/25"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-display text-xl font-semibold">{p.name}</h3>
                    <span className="shrink-0 rounded-md bg-yolk px-2 py-1 text-xs font-bold text-coal">Desde {p.min}</span>
                  </div>
                  <p className="mt-1 text-sm text-cream/60">{p.size}</p>
                  <p className="mt-2 flex-1 text-sm text-cream/80">{p.desc}</p>
                  <div className="mt-5">
                    <Stepper line="mayor" product={p} dark />
                  </div>
                </li>
              ))}
            </ul>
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
    <div className="mt-10 rounded-[1.6rem] bg-cream-lt p-6 text-ink sm:p-7">
      <h3 className="font-display text-2xl font-semibold">¿Cuántas cubetas necesita tu negocio?</h3>
      <p className="mt-1 text-sm text-bark">Un cálculo de referencia. Lo ajustamos contigo por WhatsApp.</p>

      <fieldset className="mt-5">
        <legend className="text-sm font-semibold">Tipo de negocio</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {TYPES.map((x) => (
            <Chip key={x.id} on={type === x.id} onClick={() => setType(x.id)}>
              {x.l}
            </Chip>
          ))}
        </div>
      </fieldset>
      <fieldset className="mt-4">
        <legend className="text-sm font-semibold">Tamaño</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {SIZES.map((x) => (
            <Chip key={x.id} on={size === x.id} onClick={() => setSize(x.id)}>
              {x.l}
            </Chip>
          ))}
        </div>
      </fieldset>

      <div className="mt-6 flex flex-col gap-4 rounded-2xl bg-cream p-5 sm:flex-row sm:items-center sm:justify-between" aria-live="polite">
        {weekly ? (
          <>
            <p>
              Unas <strong className="font-display text-4xl font-semibold tabular-nums text-terra">{weekly}</strong> cubetas
              por semana
            </p>
            <a
              href={waLink(
                `Hola Nidus, tengo un/a ${t!.l.toLowerCase()} de tamaño ${s!.l.toLowerCase()} y necesito unas ${weekly} cubetas por semana. ¿Me pasan precio al por mayor?`,
              )}
              target="_blank"
              rel="noopener"
              className="btn-press inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-wa px-5 text-sm font-semibold text-white"
            >
              <IconWhatsApp size={18} /> Cotizar
            </a>
          </>
        ) : (
          <p className="text-sm text-bark">Elige el tipo y el tamaño de tu negocio.</p>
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
        on ? 'bg-terra text-cream-lt' : 'bg-cream text-ink hover:bg-cream-dk'
      }`}
    >
      {children}
    </button>
  )
}
