import bodega from '@/assets/img/bodega-nidus-mosquera-1152.webp'
import Logo from '@/components/Brand'
import { Container } from '@/components/ui'
import { EggShape, IconClock, IconPhone, IconPin, IconWhatsApp } from '@/components/Icons'
import { SITE, WA_GENERAL, ZONES } from '@/site'

export function FinalCta() {
  return (
    <section aria-labelledby="cta-titulo" className="pb-16 sm:pb-24">
      <Container>
      <div className="relative isolate overflow-hidden rounded-[2.4rem] bg-terra px-7 py-14 text-cream-lt sm:px-12 sm:py-20" data-reveal>
      {/* Foto real de la bodega teñida con el color de la marca */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-terra">
        <img
          src={bodega}
          alt=""
          width={1152}
          height={822}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover opacity-45 mix-blend-multiply grayscale-[30%]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(100deg,rgb(139_46_26/0.92)_0%,rgb(139_46_26/0.7)_55%,rgb(139_46_26/0.35)_100%)]" />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -right-24 h-[480px] w-[480px] rounded-full bg-[radial-gradient(closest-side,rgba(212,137,10,0.4),transparent)]"
      />
      {/* Huevos flotando */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden md:block">
        <EggShape className="float-slow absolute right-[22%] top-8 h-16 w-16 rotate-12 opacity-90" />
        <EggShape shell="blue" className="float-slow absolute right-[8%] top-[30%] h-24 w-24 -rotate-12 [animation-delay:-2s]" />
        <EggShape className="float-slow absolute right-[30%] bottom-6 h-12 w-12 rotate-[25deg] opacity-80 [animation-delay:-4s]" />
      </div>
      <div className="relative flex flex-col items-start gap-8">
        <div className="max-w-2xl">
          <h2 id="cta-titulo" className="font-display text-[clamp(2.2rem,5vw,3.8rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-balance">
            ¿Se acabaron los huevos? Te los llevamos.
          </h2>
          <p className="mt-4 text-lg text-cream/85">
            Domicilio gratis en {ZONES.free.join(' y ')}. Escríbenos y te confirmamos tu pedido.
          </p>
        </div>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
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
      </div>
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
