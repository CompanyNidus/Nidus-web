import { Container, Eyebrow, H2 } from '@/components/ui'
import { FAQ, SITE, WA_GENERAL } from '@/site'

// Preguntas visibles (sin acordeón): Google y los lectores ven todo el texto.
export default function Faq() {
  return (
    <section id="preguntas" aria-labelledby="preguntas-titulo" className="scroll-mt-24 border-t border-terra/10 py-20 sm:py-28">
      <Container className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start" data-reveal>
          <Eyebrow>Preguntas frecuentes</Eyebrow>
          <H2 id="preguntas-titulo">Todo sobre tus pedidos de huevos</H2>
          <p className="mt-5 text-[1.05rem] leading-relaxed text-bark">
            ¿Tienes otra pregunta? Escríbenos al{' '}
            <a href={WA_GENERAL} target="_blank" rel="noopener" className="font-semibold text-terra underline underline-offset-4">
              WhatsApp {SITE.phoneDisplay}
            </a>
            .
          </p>
        </div>

        <dl className="divide-y divide-terra/15 border-y border-terra/15">
          {FAQ.map((f) => (
            <div key={f.q} className="py-6" data-reveal>
              <dt className="font-display text-xl font-semibold leading-snug text-ink">{f.q}</dt>
              <dd className="mt-2 max-w-2xl leading-relaxed text-bark">{f.a}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  )
}
