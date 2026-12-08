import cuarto from '@/assets/img/cuarto-de-almacenamiento-720.webp'
import pallets from '@/assets/img/bodega-pedidos-mayoristas-720.webp'
import { Container, Eyebrow, H2 } from '@/components/ui'
import { EggScale, EggShape, IconCheck } from '@/components/Icons'

type Stage = { t: string; d: string; tone: string; img?: string; alt?: string; veil?: string; art?: 'eggs' | 'sizes' }

const STAGES: Stage[] = [
  { t: 'Origen', d: 'Trabajamos con granjas seleccionadas, con buen manejo de las aves y alimentación balanceada.',
    tone: 'luxe-card bg-cream-lt text-ink', art: 'eggs' },
  { t: 'Clasificación', d: 'Revisamos cada huevo por tamaño y estado de la cáscara. Separamos B, A, AA, Extra y Jumbo.',
    tone: 'bg-[linear-gradient(150deg,#f2b65a,#d4890a_70%)] text-coal', art: 'sizes' },
  { t: 'Almacenamiento', d: 'Guardamos las cubetas en nuestra bodega de Mosquera, con rotación constante de inventario.', tone: 'gold-ring bg-terra text-cream-lt',
    img: cuarto, alt: 'Cuarto de almacenamiento de Nidus con estantes y cubetas clasificadas por tamaño',
    veil: 'bg-[linear-gradient(180deg,rgb(139_46_26/0.45),rgb(139_46_26/0.94)_62%)]' },
  { t: 'Entrega', d: 'Llevamos el pedido a tu casa o negocio en el tiempo acordado contigo.', tone: 'gold-ring bg-ink text-cream-lt',
    img: pallets, alt: 'Cubetas de huevos listas para despacho en la bodega de Nidus en Mosquera',
    veil: 'bg-[linear-gradient(180deg,rgb(61_73_88/0.4),rgb(61_73_88/0.95)_62%)]' },
]

const VALUES = ['Frescura', 'Tamaño parejo', 'Puntualidad', 'Trato directo']

// Las tarjetas se quedan pegadas y se apilan una sobre otra al hacer scroll.
export default function About() {
  return (
    <section id="nosotros" aria-labelledby="nosotros-titulo" className="relative isolate scroll-mt-24 overflow-hidden bg-cream py-16 sm:py-24">
      <div aria-hidden="true" className="gold-line absolute inset-x-0 top-0" />
      <div aria-hidden="true" className="absolute -left-40 top-20 -z-10 h-[480px] w-[480px] rounded-full bg-[radial-gradient(closest-side,rgba(212,137,10,0.14),transparent)]" />
      <Container className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start" data-reveal>
          <Eyebrow>Nosotros</Eyebrow>
          <H2 id="nosotros-titulo">
            Del origen a tu mesa, <em className="italic text-terra">desde Mosquera</em>
          </H2>
          <p className="mt-5 max-w-lg text-[1.05rem] leading-relaxed text-bark text-pretty">
            Avícola Nidus es una distribuidora de huevos en Mosquera, Cundinamarca. Surtimos hogares y negocios de la
            Sabana de Occidente con huevo fresco y bien clasificado.
          </p>

          <blockquote className="relative mt-8 max-w-lg pl-6">
            <span aria-hidden="true" className="absolute bottom-1 left-0 top-1 w-px bg-[linear-gradient(180deg,rgb(201_160_92/0.9),rgb(201_160_92/0.1))]" />
            <p className="font-display text-[1.6rem] font-medium italic leading-snug text-ink">
              Huevo fresco, bien clasificado y a tiempo. Así de simple.
            </p>
            <footer className="mt-2 text-xs font-semibold uppercase tracking-[0.16em] text-terra">Nuestra promesa</footer>
          </blockquote>

          <ul className="mt-8 grid max-w-md grid-cols-2 gap-2.5">
            {VALUES.map((v) => (
              <li key={v} className="flex items-center gap-2.5 rounded-2xl bg-cream-lt px-4 py-3 text-sm font-semibold text-ink ring-1 ring-[rgb(201_160_92/0.3)]">
                <span className="seal grid h-6 w-6 shrink-0 place-items-center rounded-full">
                  <IconCheck size={13} />
                </span>
                {v}
              </li>
            ))}
          </ul>
        </div>

        <ol className="relative grid gap-5 pb-4">
          {STAGES.map((s, i) => (
            <li
              key={s.t}
              className={`stack-card sticky isolate flex min-h-[250px] flex-col justify-between overflow-hidden rounded-[2rem] p-7 shadow-[0_-18px_40px_-28px_rgba(26,21,16,0.45)] sm:min-h-[270px] sm:p-9 ${s.tone}`}
              style={{ top: `calc(6.5rem + ${i * 1.25}rem)` }}
            >
              {s.img && (
                <div className="absolute inset-0 -z-10">
                  <img src={s.img} alt={s.alt} width={720} height={540} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                  <div aria-hidden="true" className={`absolute inset-0 ${s.veil}`} />
                </div>
              )}

              {/* Ilustración real en las tarjetas sin foto */}
              {s.art === 'eggs' && (
                <div aria-hidden="true" className="pointer-events-none absolute right-4 top-4 h-28 w-28 sm:right-6 sm:top-6 sm:h-44 sm:w-44">
                  <span className="absolute bottom-3 left-1/2 h-4 w-[80%] -translate-x-1/2 rounded-[50%] bg-coal/20 blur-md" />
                  <EggShape className="float-slow absolute bottom-4 left-2 h-[72%] w-[52%] -rotate-6 drop-shadow-[0_12px_12px_rgba(26,21,16,0.2)]" />
                  <EggShape shell="blue" className="float-slow absolute bottom-5 right-2 h-[64%] w-[46%] rotate-[10deg] drop-shadow-[0_12px_12px_rgba(26,21,16,0.2)] [animation-delay:-3s]" />
                </div>
              )}
              {s.art === 'sizes' && (
                <div aria-hidden="true" className="pointer-events-none absolute right-5 top-6 flex items-end gap-1 sm:right-8 sm:top-8">
                  {([1, 2, 3, 4, 5] as const).map((r) => (
                    <span key={r} className="h-11 w-8 sm:h-16 sm:w-12">
                      <EggScale rank={r} />
                    </span>
                  ))}
                </div>
              )}

              <span
                className={`font-display text-7xl font-semibold italic leading-none tabular-nums ${
                  s.art === 'eggs' ? 'text-terra/25' : s.art === 'sizes' ? 'text-coal/25' : 'num-outline'
                }`}
              >
                {String(i + 1).padStart(2, '0')}
              </span>
              <div className="relative">
                <h3 className="font-display text-3xl font-semibold">{s.t}</h3>
                <p className="mt-2 max-w-md leading-relaxed opacity-85">{s.d}</p>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  )
}
