import Logo from '@/components/Brand'
import { Container } from '@/components/ui'
import { IconClock, IconPhone, IconPin, IconWhatsApp } from '@/components/Icons'
import { SITE, WA_GENERAL, ZONES } from '@/site'

export function FinalCta() {
  return (
    <section aria-labelledby="cta-titulo" className="relative overflow-hidden bg-terra py-20 text-cream-lt sm:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -right-24 h-[480px] w-[480px] rounded-full bg-[radial-gradient(closest-side,rgba(212,137,10,0.35),transparent)]"
      />
      <Container className="relative flex flex-col items-start gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl" data-reveal>
          <h2 id="cta-titulo" className="font-display text-[clamp(2.2rem,5vw,3.8rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-balance">
            ¿Se acabaron los huevos? Te los llevamos.
          </h2>
          <p className="mt-4 text-lg text-cream/85">
            Domicilio gratis en {ZONES.free.join(' y ')}. Escríbenos y te confirmamos tu pedido.
          </p>
        </div>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row" data-reveal>
          <a
            href={WA_GENERAL}
            target="_blank"
            rel="noopener"
            className="btn-press inline-flex h-14 items-center justify-center gap-2.5 rounded-full bg-cream-lt px-7 text-[1.05rem] font-semibold text-terra hover:bg-white"
          >
            <IconWhatsApp size={22} className="text-wa" /> Pedir por WhatsApp
          </a>
          <a
            href={`tel:${SITE.phoneCall}`}
            className="btn-press inline-flex h-14 items-center justify-center gap-2.5 rounded-full border border-cream-lt/40 px-7 text-[1.05rem] font-semibold hover:bg-cream-lt/10"
          >
            <IconPhone size={20} /> Llamar
          </a>
        </div>
      </Container>
    </section>
  )
}

export default function Footer() {
  const a = SITE.address
  const year = new Date().getFullYear()
  const socials = [
    { l: 'Instagram', h: SITE.instagram },
    { l: 'Facebook', h: SITE.facebook },
    { l: 'TikTok', h: SITE.tiktok },
  ].filter((s) => s.h)

  return (
    <footer className="bg-coal pb-28 pt-16 text-cream/75">
      <Container>
        <div className="grid gap-10 md:grid-cols-[1.3fr_1fr_1fr]">
          <div>
            <Logo light />
            <p className="mt-5 max-w-sm text-sm leading-relaxed">
              Venta y distribución de huevos frescos en {a.locality}, {a.region}. Domicilio gratis en{' '}
              {ZONES.free.join(' y ')}; al por mayor a {ZONES.wholesale.join(' y ')}.
            </p>
          </div>

          {/* Nombre, dirección y teléfono: deben coincidir con la ficha de Google */}
          <address className="not-italic">
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-cream-lt">Contacto</h2>
            <ul className="space-y-3 text-sm">
              <li className="flex gap-3">
                <IconPin size={18} className="mt-0.5 shrink-0 text-yolk" />
                <span>
                  {SITE.name}
                  <br />
                  {[a.streetAddress, a.neighborhood].filter(Boolean).join(', ')}
                  {(a.streetAddress || a.neighborhood) && <br />}
                  {a.locality}, {a.region}, Colombia
                </span>
              </li>
              <li className="flex gap-3">
                <IconPhone size={18} className="mt-0.5 shrink-0 text-yolk" />
                <a href={`tel:${SITE.phoneCall}`} className="hover:text-cream-lt">
                  {SITE.phoneDisplay}
                </a>
              </li>
              <li className="flex gap-3">
                <IconWhatsApp size={18} className="mt-0.5 shrink-0 text-yolk" />
                <a href={WA_GENERAL} target="_blank" rel="noopener" className="hover:text-cream-lt">
                  WhatsApp {SITE.phoneDisplay}
                </a>
              </li>
              {SITE.hoursText && (
                <li className="flex gap-3">
                  <IconClock size={18} className="mt-0.5 shrink-0 text-yolk" />
                  {SITE.hoursText}
                </li>
              )}
              {SITE.email && (
                <li className="pl-[30px]">
                  <a href={`mailto:${SITE.email}`} className="hover:text-cream-lt">
                    {SITE.email}
                  </a>
                </li>
              )}
            </ul>
          </address>

          <div>
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-cream-lt">Explora</h2>
            <ul className="space-y-2.5 text-sm">
              <li><a href="#productos" className="hover:text-cream-lt">Huevos al detal</a></li>
              <li><a href="#mayoristas" className="hover:text-cream-lt">Huevos al por mayor</a></li>
              <li><a href="#cobertura" className="hover:text-cream-lt">Zonas de domicilio</a></li>
              <li><a href="#preguntas" className="hover:text-cream-lt">Preguntas frecuentes</a></li>
              {SITE.googleMapsUrl && (
                <li>
                  <a href={SITE.googleMapsUrl} target="_blank" rel="noopener" className="hover:text-cream-lt">
                    Google Maps
                  </a>
                </li>
              )}
              {socials.map((s) => (
                <li key={s.l}>
                  <a href={s.h} target="_blank" rel="noopener" className="hover:text-cream-lt">
                    {s.l}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="mt-14 border-t border-cream/10 pt-6 text-xs text-cream/50" suppressHydrationWarning>
          © {year} {SITE.name} · {a.locality}, {a.region}
        </p>
      </Container>
    </footer>
  )
}
