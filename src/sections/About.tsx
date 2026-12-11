import cuarto from '@/assets/img/cuarto-de-almacenamiento-720.webp'
import pallets from '@/assets/img/bodega-pedidos-mayoristas-720.webp'
import { Container, Eyebrow, H2 } from '@/components/ui'
import { EggScale, EggShape, IconCheck } from '@/components/Icons'

type Stage = { t: string; d: string; tone: string; img?: string; alt?: string; veil?: string; art?: 'eggs' | 'sizes' }

const STAGES: Stage[] = [
  { t: 'Origen', d: 'Granjas seleccionadas, con buen manejo de las aves y alimentación balanceada.',
    tone: 'luxe-card bg-cream-lt text-ink', art: 'eggs' },
  { t: 'Clasificación', d: 'Revisamos cada huevo por tamaño y cáscara: B, A, AA, Extra y Jumbo.',
    tone: 'bg-[linear-gradient(150deg,#E2C48C,#B8893E_70%)] text-coal', art: 'sizes' },
  { t: 'Almacenamiento', d: 'En nuestra bodega de Mosquera, con rotación constante de inventario.', tone: 'gold-ring bg-terra text-cream-lt',
    img: cuarto, alt: 'Cuarto de almacenamiento de Nidus con estantes y cubetas clasificadas por tamaño',
    veil: 'bg-[linear-gradient(180deg,rgb(107_15_26/0.5),rgb(107_15_26/0.95)_70%)]' },
  { t: 'Entrega', d: 'A tu casa o negocio, en el tiempo acordado contigo.', tone: 'gold-ring bg-ink text-cream-lt',
    img: pallets, alt: 'Cubetas de huevos listas para despacho en la bodega de Nidus en Mosquera',
    veil: 'bg-[linear-gradient(180deg,rgb(46_18_22/0.45),rgb(46_18_22/0.95)_70%)]' },
]

const VALUES = ['Frescura', 'Tamaño parejo', 'Puntualidad', 'Trato directo']

// Versión compacta: texto corto a un lado y las 4 etapas en tarjetas 2 × 2.
export default function About() {
  return (
    <section id="nosotros" aria-labelledby="nosotros-titulo" className="relative isolate scroll-mt-24 overflow-hidden bg-cream py-10 sm:py-16">
      <div aria-hidden="true" className="gold-line absolute inset-x-0 top-0" />
      <div aria-hidden="true" className="absolute -left-40 top-10 -z-10 h-[420px] w-[420px] rounded-full bg-[radial-gradient(closest-side,rgba(184,137,62,0.14),transparent)]" />
      <Container className="grid items-center gap-6 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
        <div data-reveal>
          <Eyebrow>Nosotros</Eyebrow>
          <H2 id="nosotros-titulo">
            Del origen a tu mesa, <em className="italic text-terra">desde Mosquera</em>
          </H2>
          <p className="mt-3 max-w-lg text-[0.95rem] leading-relaxed text-bark text-pretty sm:text-[1.02rem]">
            Distribuidora de huevos en Mosquera, Cundinamarca. Surtimos hogares y negocios de la Sabana de Occidente con
            huevo fresco, bien clasificado y a tiempo.
          </p>
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {VALUES.map((v) => (
              <li key={v} className="inline-flex items-center gap-1.5 rounded-full bg-cream-lt py-1 pl-1 pr-3 text-[0.78rem] font-semibold text-ink ring-1 ring-[rgb(201_160_92/0.3)]">
                <span className="seal grid h-5 w-5 shrink-0 place-items-center rounded-full">
                  <IconCheck size={11} />
                </span>
                {v}
              </li>
            ))}
          </ul>
        </div>

        <ol className="grid grid-cols-2 gap-2.5 sm:gap-4">
          {STAGES.map((s, i) => (
            <li
              key={s.t}
              className={`relative isolate flex min-h-[150px] flex-col justify-between overflow-hidden rounded-[1.4rem] p-4 shadow-[0_18px_36px_-28px_rgba(28,10,12,0.6)] sm:min-h-[190px] sm:rounded-[1.8rem] sm:p-6 ${s.tone}`}
            >
              {s.img && (
                <div className="absolute inset-0 -z-10">
                  <img src={s.img} alt={s.alt} width={720} height={540} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                  <div aria-hidden="true" className={`absolute inset-0 ${s.veil}`} />
                </div>
              )}

              {/* Ilustración en las tarjetas sin foto */}
              {s.art === 'eggs' && (
                <div aria-hidden="true" className="pointer-events-none absolute right-2 top-2 h-14 w-14 sm:right-4 sm:top-4 sm:h-20 sm:w-20">
                  <EggShape className="float-slow absolute bottom-1 left-0 h-[72%] w-[52%] -rotate-6 drop-shadow-[0_8px_8px_rgba(28,10,12,0.2)]" />
                  <EggShape shell="blue" className="float-slow absolute bottom-1.5 right-0 h-[64%] w-[46%] rotate-[10deg] drop-shadow-[0_8px_8px_rgba(28,10,12,0.2)] [animation-delay:-3s]" />
                </div>
              )}
              {s.art === 'sizes' && (
                <div aria-hidden="true" className="pointer-events-none absolute right-3 top-3.5 flex items-end gap-px sm:right-5 sm:top-5 sm:gap-0.5">
                  {([1, 2, 3, 4, 5] as const).map((r) => (
                    <span key={r} className="h-[1.1rem] w-3 sm:h-7 sm:w-5">
                      <EggScale rank={r} />
                    </span>
                  ))}
                </div>
              )}

              <span
                className={`font-display text-[2.1rem] font-semibold italic leading-none tabular-nums sm:text-5xl ${
                  s.art === 'eggs' ? 'text-terra/25' : s.art === 'sizes' ? 'text-coal/25' : 'num-outline'
                }`}
              >
                {String(i + 1).padStart(2, '0')}
              </span>
              <div className="relative mt-3">
                <h3 className="font-display text-[1.12rem] font-semibold leading-tight tracking-[-0.01em] sm:text-2xl">{s.t}</h3>
                <p className="mt-1 text-[0.78rem] leading-snug opacity-85 sm:text-sm">{s.d}</p>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  )
}
