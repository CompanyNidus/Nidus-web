import { useState } from 'react'
import fondo from '@/assets/img/fondo-bodega-mayoristas-1160.webp'
import { Container, Eyebrow, H2 } from '@/components/ui'
import { Stepper } from '@/components/Cart'
import { TRAYS } from '@/components/trays'
import { IconCheck, IconWhatsApp } from '@/components/Icons'
import { WHOLESALE, ZONES, waLink, type Product } from '@/site'

const CLIENTS = ['Tiendas', 'Restaurantes', 'Panaderías', 'Hoteles', 'Cafeterías', 'Distribuidores']

// Foto de cubeta para cada referencia. El decolorado se ve con la cáscara más clara.
const LOOK: Record<string, { src: string; cls?: string }> = {
  decolorado: { src: TRAYS[3], cls: 'saturate-[0.35] brightness-[1.12]' },
  pack: { src: TRAYS[4] },
}
const lookFor = (p: Product) => LOOK[p.id] ?? { src: TRAYS[p.sizeRank] }

const minOrder = Math.min(...WHOLESALE.map((p) => p.min ?? Infinity))
const STATS = [
  { n: `${minOrder}`, pre: 'Desde', l: 'cubetas por pedido' },
  { n: `${WHOLESALE.length}`, l: 'referencias para negocio' },
  { n: `${ZONES.free.length + ZONES.wholesale.length}`, l: 'municipios con entrega' },
  { n: '7', l: 'días a la semana' },
]

export default function Wholesale() {
  return (
    <section id="mayoristas" aria-labelledby="mayoristas-titulo" className="scroll-mt-24 py-14 sm:py-20">
      <Container>
        <div className="relative isolate overflow-hidden rounded-[2.4rem] bg-ink text-cream-lt shadow-[0_50px_90px_-50px_rgba(26,21,16,0.8)]" data-reveal>
          {/* Foto real: cubetas listas para despachar a negocios */}
          <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-[380px] bg-ink sm:h-[440px] lg:h-[540px]">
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
          <div aria-hidden="true" className="pointer-events-none absolute -left-32 -top-32 -z-10 h-96 w-96 rounded-full bg-[radial-gradient(closest-side,rgba(212,137,10,0.28),transparent)]" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -right-40 -z-10 h-[520px] w-[520px] rounded-full bg-[radial-gradient(closest-side,rgba(139,46,26,0.45),transparent)]" />
          <div aria-hidden="true" className="gold-line absolute inset-x-10 top-0" />

          <div className="relative p-6 sm:p-10 lg:p-14">
            {/* Encabezado + cifras */}
            <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:gap-12">
              <div>
                <Eyebrow light>Mayoristas</Eyebrow>
                <H2 id="mayoristas-titulo" light>
                  Huevos al por mayor en <em className="italic text-yolk-lt">Mosquera, Funza, Madrid y Bogotá</em>
                </H2>
                <p className="mt-5 max-w-lg text-[1.05rem] leading-relaxed text-cream/75 text-pretty">
                  Surtimos negocios con huevo clasificado y entregas a tiempo. En {ZONES.free.join(' y ')} el domicilio es
                  gratis; a {ZONES.wholesale.join(' y ')} enviamos pedidos al por mayor.
                </p>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {CLIENTS.map((c) => (
                    <li key={c} className="inline-flex items-center gap-1.5 rounded-full bg-cream-lt/[0.07] px-3.5 py-1.5 text-sm ring-1 ring-cream-lt/10">
                      <IconCheck size={14} className="text-yolk-lt" />
                      {c}
                    </li>
                  ))}
                </ul>
              </div>

              <dl className="grid grid-cols-2 gap-2.5 sm:gap-3">
                {STATS.map((s) => (
                  <div key={s.l} className="luxe-dark rounded-[1.4rem] p-4 sm:p-5">
                    <dt className="sr-only">{s.l}</dt>
                    <dd>
                      <p className="flex items-baseline gap-1.5">
                        {s.pre && <span className="text-xs font-semibold uppercase tracking-[0.12em] text-cream/60">{s.pre}</span>}
                        <span className="gold-text font-display text-[2.6rem] font-semibold leading-none sm:text-5xl">{s.n}</span>
                      </p>
                      <p className="mt-1.5 text-sm leading-snug text-cream/70">{s.l}</p>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div aria-hidden="true" className="gold-line my-10 sm:my-12" />

            {/* Referencias */}
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h3 className="font-display text-[1.8rem] font-semibold leading-tight">Referencias al por mayor</h3>
                <p className="mt-1 text-sm text-cream/70">Agrega las cubetas y envía el pedido por WhatsApp. Precio por volumen.</p>
              </div>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
              {WHOLESALE.map((p) => {
                const look = lookFor(p)
                return (
                  <li
                    key={p.id}
                    className="luxe-dark spot spot-dark group grid grid-cols-[40%_1fr] overflow-hidden rounded-[1.6rem] sm:flex sm:flex-col"
                  >
                    <div className="vitrine-dark relative grid min-h-[120px] place-items-center px-1 sm:h-44">
                      <div className="relative w-full max-w-[250px] sm:w-[74%]">
                        <span aria-hidden="true" className="absolute -bottom-[2%] left-1/2 h-[16%] w-[86%] -translate-x-1/2 rounded-[50%] bg-black/45 blur-md" />
                        <img
                          src={look.src}
                          alt=""
                          width={800}
                          height={440}
                          loading="lazy"
                          decoding="async"
                          className={`relative w-full select-none transition-transform duration-500 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.03] ${look.cls ?? ''}`}
                        />
                      </div>
                      <span className="seal absolute right-4 top-4 hidden h-16 w-16 place-items-center rounded-full text-center leading-none sm:grid">
                        <span>
                          <span className="block text-[0.55rem] font-bold uppercase tracking-[0.08em]">desde</span>
                          <span className="block font-display text-xl font-bold">{p.min}</span>
                        </span>
                      </span>
                    </div>
                    <div className="flex min-w-0 flex-col p-4 sm:flex-1 sm:p-5 sm:pt-4">
                      <h4 className="font-display text-xl font-semibold leading-tight">{p.name}</h4>
                      <p className="mt-0.5 text-xs font-semibold uppercase tracking-[0.1em] text-yolk-lt/90">{p.size}</p>
                      <p className="seal mt-2 w-fit rounded-full px-2.5 py-0.5 text-[0.7rem] font-bold sm:hidden">Desde {p.min} cubetas</p>
                      <p className="mt-2 text-sm leading-snug text-cream/75">{p.desc}</p>
                    </div>
                    <div className="col-span-2 px-4 pb-4 sm:px-5 sm:pb-5">
                      <Stepper line="mayor" product={p} dark />
                    </div>
                  </li>
                )
              })}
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
  const layers = weekly ? Math.min(5, Math.max(1, Math.ceil(weekly / 12))) : 1

  return (
    <div className="luxe-card mt-10 grid overflow-hidden rounded-[2rem] bg-cream-lt text-ink sm:mt-12 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-terra">Calculadora</p>
        <h3 className="mt-2 font-display text-[1.7rem] font-semibold leading-tight">¿Cuántas cubetas necesita tu negocio?</h3>
        <p className="mt-1 text-sm text-bark">Un cálculo de referencia. Lo ajustamos contigo por WhatsApp.</p>

        <fieldset className="mt-6">
          <legend className="text-sm font-semibold">1 · Tipo de negocio</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {TYPES.map((x) => (
              <Chip key={x.id} on={type === x.id} onClick={() => setType(x.id)}>
                {x.l}
              </Chip>
            ))}
          </div>
        </fieldset>
        <fieldset className="mt-5">
          <legend className="text-sm font-semibold">2 · Tamaño</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {SIZES.map((x) => (
              <Chip key={x.id} on={size === x.id} onClick={() => setSize(x.id)}>
                {x.l}
              </Chip>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="vitrine relative flex flex-col items-center justify-center gap-4 p-6 text-center sm:p-8" aria-live="polite">
        {/* Torre de cubetas que crece con el consumo */}
        <div className="relative mt-2 aspect-[800/440] w-[62%] max-w-[240px]" aria-hidden="true">
          <span className="absolute -bottom-[6%] left-1/2 h-[14%] w-[90%] -translate-x-1/2 rounded-[50%] bg-coal/25 blur-md" />
          <div className="absolute inset-0 transition-transform duration-500" style={{ transform: `scale(${1 / (1 + 0.12 * (layers - 1))})`, transformOrigin: '50% 100%' }}>
            {Array.from({ length: layers }, (_, i) => (
              <div key={i} className="absolute inset-0" style={{ transform: `translateY(${-i * 12}%)`, zIndex: i }}>
                <img
                  src={TRAYS[3]}
                  alt=""
                  width={800}
                  height={440}
                  loading="lazy"
                  decoding="async"
                  className={`h-full w-full select-none drop-shadow-[0_8px_10px_rgba(26,21,16,0.25)] transition-[filter,opacity] duration-500 ${i > 0 && i === layers - 1 ? 'tray-drop' : ''} ${weekly ? '' : 'opacity-40 grayscale'}`}
                />
              </div>
            ))}
          </div>
        </div>

        {weekly ? (
          <div key={weekly} className="fade-swap w-full">
            <p className="text-sm font-medium text-bark">Unas</p>
            <p className="gold-text font-display text-7xl font-semibold leading-[0.9] tabular-nums">{weekly}</p>
            <p className="mt-1 font-display text-xl font-semibold">cubetas por semana</p>
            <p className="mt-0.5 text-sm text-bark">≈ {(weekly * 30).toLocaleString('es-CO')} huevos</p>
            <a
              href={waLink(
                `Hola Nidus, tengo un/a ${t!.l.toLowerCase()} de tamaño ${s!.l.toLowerCase()} y necesito unas ${weekly} cubetas por semana. ¿Me pasan precio al por mayor?`,
              )}
              target="_blank"
              rel="noopener"
              className="btn-press shine relative mt-5 inline-flex h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-wa px-5 text-[0.95rem] font-semibold text-white shadow-[0_14px_30px_-14px_rgba(18,140,72,0.9)] hover:brightness-110 sm:w-auto"
            >
              <IconWhatsApp size={19} /> Cotizar por WhatsApp
            </a>
          </div>
        ) : (
          <p className="max-w-[16rem] pb-2 text-sm text-bark">Elige el tipo y el tamaño de tu negocio para ver tu consumo estimado.</p>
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
        on ? 'bg-ink text-cream-lt shadow-[0_8px_18px_-10px_rgba(26,21,16,0.7)]' : 'bg-cream text-ink ring-1 ring-terra/10 hover:bg-cream-dk'
      }`}
    >
      {children}
    </button>
  )
}
