import cuarto from '@/assets/img/cuarto-de-almacenamiento-720.webp'
import pallets from '@/assets/img/bodega-pedidos-mayoristas-720.webp'
import { Container, Eyebrow, H2 } from '@/components/ui'

type Stage = { t: string; d: string; tone: string; img?: string; alt?: string; veil?: string }

const STAGES: Stage[] = [
  { t: 'Origen', d: 'Trabajamos con granjas seleccionadas, con buen manejo de las aves y alimentación balanceada.', tone: 'bg-cream-lt text-ink' },
  { t: 'Clasificación', d: 'Revisamos cada huevo por tamaño y estado de la cáscara. Separamos B, A, AA, Extra y Jumbo.', tone: 'bg-yolk text-coal' },
  { t: 'Almacenamiento', d: 'Guardamos las cubetas en nuestra bodega de Mosquera, con rotación constante de inventario.', tone: 'bg-terra text-cream-lt',
    img: cuarto, alt: 'Cuarto de almacenamiento de Nidus con estantes y cubetas clasificadas por tamaño',
    veil: 'bg-[linear-gradient(180deg,rgb(139_46_26/0.55),rgb(139_46_26/0.92)_60%)]' },
  { t: 'Entrega', d: 'Llevamos el pedido a tu casa o negocio en el tiempo acordado contigo.', tone: 'bg-ink text-cream-lt',
    img: pallets, alt: 'Cubetas de huevos listas para despacho en la bodega de Nidus en Mosquera',
    veil: 'bg-[linear-gradient(180deg,rgb(61_73_88/0.5),rgb(61_73_88/0.94)_60%)]' },
]

const VALUES = ['Frescura', 'Tamaño parejo', 'Puntualidad', 'Trato directo']

// Las tarjetas se quedan pegadas y se apilan una sobre otra al hacer scroll.
export default function About() {
  return (
    <section id="nosotros" aria-labelledby="nosotros-titulo" className="scroll-mt-24 bg-cream py-16 sm:py-24">
      <Container className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start" data-reveal>
          <Eyebrow>Nosotros</Eyebrow>
          <H2 id="nosotros-titulo">Del origen a tu mesa, desde Mosquera</H2>
          <p className="mt-5 max-w-lg text-[1.05rem] leading-relaxed text-bark text-pretty">
            Avícola Nidus es una distribuidora de huevos en Mosquera, Cundinamarca. Surtimos hogares y negocios de la
            Sabana de Occidente con huevo fresco y bien clasificado.
          </p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {VALUES.map((v) => (
              <li key={v} className="rounded-full border border-terra/20 px-4 py-1.5 text-sm font-medium text-terra">
                {v}
              </li>
            ))}
          </ul>
        </div>

        <ol className="relative grid gap-5 pb-4">
          {STAGES.map((s, i) => (
            <li
              key={s.t}
              className={`stack-card sticky isolate flex min-h-[240px] flex-col justify-between overflow-hidden rounded-[2rem] p-7 shadow-[0_-18px_40px_-28px_rgba(26,21,16,0.45)] sm:min-h-[260px] sm:p-9 ${s.tone}`}
              style={{ top: `calc(6.5rem + ${i * 1.25}rem)` }}
            >
              {s.img && (
                <div className="absolute inset-0 -z-10">
                  <img
                    src={s.img}
                    alt={s.alt}
                    width={720}
                    height={540}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                  <div aria-hidden="true" className={`absolute inset-0 ${s.veil}`} />
                </div>
              )}
              <span className="font-display text-6xl font-semibold leading-none opacity-30 tabular-nums">
                {String(i + 1).padStart(2, '0')}
              </span>
              <div>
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
