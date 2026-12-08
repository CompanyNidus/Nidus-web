import { Container, Eyebrow, H2 } from '@/components/ui'
import { Stepper } from '@/components/Cart'
import { EggScale } from '@/components/Icons'
import { RETAIL, type Product } from '@/site'

export default function Products() {
  return (
    <section id="productos" aria-labelledby="productos-titulo" className="scroll-mt-24 bg-cream py-20 sm:py-28">
      <Container>
        <div className="mb-12 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end" data-reveal>
          <div>
            <Eyebrow>Al detal · para tu casa</Eyebrow>
            <H2 id="productos-titulo">Elige tus huevos por cubeta</H2>
          </div>
          <p className="max-w-md text-[1.05rem] leading-relaxed text-bark text-pretty">
            Agrega las cubetas que necesitas y envía el pedido por WhatsApp. Te confirmamos el precio del día y la hora
            de entrega.
          </p>
        </div>

        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {RETAIL.map((p, i) => (
            <li key={p.id} data-reveal style={{ transitionDelay: `${(i % 3) * 70}ms` }}>
              <ProductCard p={p} />
            </li>
          ))}
        </ul>

        <p className="mt-8 text-center text-sm text-bark" data-reveal>
          ¿Necesitas más de 5 cubetas para tu negocio?{' '}
          <a href="#mayoristas" className="font-semibold text-terra underline underline-offset-4">
            Mira las opciones al por mayor
          </a>
        </p>
      </Container>
    </section>
  )
}

function ProductCard({ p }: { p: Product }) {
  return (
    <article className="group flex h-full flex-col rounded-[1.6rem] bg-cream-lt p-6 shadow-[0_1px_0_rgba(139,46,26,0.06),0_20px_40px_-30px_rgba(139,46,26,0.35)] transition-transform duration-300 hover:-translate-y-1">
      <div className="flex items-start justify-between">
        <div className="h-24 w-24 transition-transform duration-500 group-hover:-rotate-6">
          <EggScale rank={p.sizeRank} shell={p.shell} />
        </div>
        {p.badge && (
          <span className="rounded-md bg-yolk/15 px-2.5 py-1 text-xs font-semibold text-[#8a5600]">{p.badge}</span>
        )}
      </div>

      <h3 className="mt-4 font-display text-2xl font-semibold tracking-[-0.01em] text-ink">{p.name}</h3>
      <p className="mt-1 text-sm font-medium text-terra">
        {p.size} · Cubeta de 30
      </p>
      <p className="mt-3 flex-1 text-[0.97rem] leading-relaxed text-bark">{p.desc}</p>

      <div className="mt-6 flex items-center justify-between gap-3 border-t border-terra/10 pt-5">
        <span className="shrink-0 whitespace-nowrap text-sm text-bark">
          Precio
          <br />
          <span className="font-semibold text-ink">por WhatsApp</span>
        </span>
        <div className="w-44 min-w-0">
          <Stepper line="detal" product={p} />
        </div>
      </div>
    </article>
  )
}
