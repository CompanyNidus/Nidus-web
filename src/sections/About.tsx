import pallets from '@/assets/img/bodega-pedidos-mayoristas-720.webp'
import cuarto from '@/assets/img/cuarto-de-almacenamiento-720.webp'
import { Container, Eyebrow, H2 } from '@/components/ui'

const STAGES = [
  { t: 'Origen', d: 'Trabajamos con granjas seleccionadas, con buen manejo de las aves y alimentación balanceada.' },
  { t: 'Clasificación', d: 'Cada huevo se revisa por tamaño y estado de la cáscara. Separamos B, A, AA, Extra y Jumbo.' },
  { t: 'Almacenamiento', d: 'Guardamos las cubetas en nuestra bodega de Mosquera, con rotación constante de inventario.' },
  { t: 'Entrega', d: 'Llevamos el pedido a tu casa o negocio en el tiempo acordado contigo.' },
]

const VALUES = [
  { t: 'Frescura', d: 'Rotación constante: lo que entra, sale rápido hacia tu mesa.' },
  { t: 'Tamaño parejo', d: 'Clasificamos por calibre para que cada cubeta sea uniforme.' },
  { t: 'Puntualidad', d: 'Entregamos cuando lo acordamos. Tu negocio no se queda sin huevos.' },
  { t: 'Trato directo', d: 'Hablas con nosotros por WhatsApp, sin intermediarios.' },
]

export default function About() {
  return (
    <section id="nosotros" aria-labelledby="nosotros-titulo" className="scroll-mt-24 bg-cream py-20 sm:py-28">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <div>
            <div data-reveal>
              <Eyebrow>Nosotros</Eyebrow>
              <H2 id="nosotros-titulo">Del origen a tu mesa, desde Mosquera</H2>
              <p className="mt-5 max-w-xl text-[1.05rem] leading-relaxed text-bark text-pretty">
                Avícola Nidus es una distribuidora de huevos en Mosquera, Cundinamarca. Surtimos hogares y negocios de
                la Sabana de Occidente con huevo fresco y bien clasificado.
              </p>
            </div>

            <ol className="mt-10 space-y-0">
              {STAGES.map((s, i) => (
                <li key={s.t} className="grid grid-cols-[3rem_1fr] gap-4 border-t border-terra/15 py-5" data-reveal>
                  <span className="font-display text-2xl font-semibold tabular-nums text-terra/60">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-semibold text-ink">{s.t}</h3>
                    <p className="mt-1 leading-relaxed text-bark">{s.d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="grid grid-cols-2 gap-3 self-start" data-reveal>
            <img
              src={pallets}
              width={720}
              height={540}
              loading="lazy"
              decoding="async"
              alt="Cubetas de huevo apiladas en la bodega de Avícola Nidus, listas para pedidos al por mayor"
              className="col-span-2 aspect-[4/3] w-full rounded-[1.6rem] object-cover"
            />
            <img
              src={cuarto}
              width={720}
              height={540}
              loading="lazy"
              decoding="async"
              alt="Cuarto de almacenamiento de huevos con estantes y cubetas clasificadas por tamaño"
              className="aspect-square w-full rounded-[1.6rem] object-cover"
            />
            <div className="flex aspect-square flex-col justify-end rounded-[1.6rem] bg-terra p-5 text-cream-lt">
              <p className="font-display text-5xl font-semibold leading-none">30</p>
              <p className="mt-2 text-sm text-cream/85">huevos por cubeta, clasificados por tamaño</p>
            </div>
          </div>
        </div>

        <ul className="mt-16 grid gap-px overflow-hidden rounded-[1.6rem] bg-terra/15 sm:grid-cols-2 lg:grid-cols-4" data-reveal>
          {VALUES.map((v) => (
            <li key={v.t} className="bg-cream-lt p-6">
              <h3 className="font-display text-xl font-semibold text-terra">{v.t}</h3>
              <p className="mt-2 text-[0.95rem] leading-relaxed text-bark">{v.d}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
