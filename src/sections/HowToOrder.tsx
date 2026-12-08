import { Container, Eyebrow, H2 } from '@/components/ui'
import { IconBag, IconHome, IconWhatsApp } from '@/components/Icons'
import { ZONES } from '@/site'

const STEPS = [
  { icon: IconBag, t: 'Elige tus huevos', d: 'Escoge el tamaño y cuántas cubetas quieres. Puedes pedir desde una sola.' },
  { icon: IconWhatsApp, t: 'Envía el pedido por WhatsApp', d: 'El mensaje sale listo. Te respondemos con el precio del día y la hora de entrega.' },
  { icon: IconHome, t: 'Recíbelos en tu puerta', d: `Llevamos tu pedido hasta tu casa en ${ZONES.free.join(' o ')}, con domicilio gratis.` },
]

export default function HowToOrder() {
  return (
    <section aria-labelledby="como-pedir-titulo" className="py-20 sm:py-24">
      <Container>
        <div className="mb-12 max-w-2xl" data-reveal>
          <Eyebrow>Así de fácil</Eyebrow>
          <H2 id="como-pedir-titulo">Pide en tres pasos, sin salir de casa</H2>
        </div>

        <ol className="relative grid gap-10 md:grid-cols-3 md:gap-8">
          <span aria-hidden="true" className="absolute left-7 right-7 top-7 hidden h-px border-t border-dashed border-terra/30 md:block" />
          {STEPS.map((s, i) => (
            <li key={s.t} className="relative" data-reveal style={{ transitionDelay: `${i * 90}ms` }}>
              <span className="relative grid h-14 w-14 place-items-center rounded-2xl bg-terra text-cream-lt shadow-[0_12px_24px_-12px_rgba(139,46,26,0.7)]">
                <s.icon size={24} />
              </span>
              <p className="mt-5 text-sm font-semibold tabular-nums text-terra">Paso {i + 1}</p>
              <h3 className="mt-1 font-display text-[1.6rem] font-semibold leading-tight text-ink">{s.t}</h3>
              <p className="mt-2 max-w-xs leading-relaxed text-bark">{s.d}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  )
}
