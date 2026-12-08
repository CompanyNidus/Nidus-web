import bodega from '@/assets/img/bodega-nidus-mosquera-1152.webp'
import Logo from '@/components/Brand'
import { Container } from '@/components/ui'
import { RatingBadge, Stars } from '@/components/ReviewBits'
import { TRAYS } from '@/components/trays'
import useOpenStatus from '@/components/useOpenStatus'
import { GOOGLE_RATING, ratingText } from '@/data/reviews'
import { EggShape, IconArrow, IconClock, IconPhone, IconPin, IconInstagram, IconTikTok, IconTruck, IconWhatsApp } from '@/components/Icons'
import { SITE, WA_GENERAL, ZONES } from '@/site'

export function FinalCta() {
  return (
    <section aria-labelledby="cta-titulo" className="pb-16 sm:pb-24">
      <Container>
        <div
          className="relative isolate overflow-hidden rounded-[2.4rem] bg-[linear-gradient(135deg,#5a1a0c_0%,#8b2e1a_55%,#a53822_100%)] text-cream-lt shadow-[0_50px_90px_-50px_rgba(139,46,26,0.9)]"
          data-reveal
        >
          {/* Foto real de la bodega teñida con el color de la marca */}
          <div aria-hidden="true" className="absolute inset-0 -z-10">
            <img
              src={bodega}
              alt=""
              width={1152}
              height={822}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover opacity-30 mix-blend-multiply grayscale-[30%]"
            />
            <div className="absolute inset-0 bg-[linear-gradient(100deg,rgb(90_26_12/0.85)_0%,rgb(139_46_26/0.55)_60%,rgb(139_46_26/0.2)_100%)]" />
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-48 -right-24 -z-10 h-[560px] w-[560px] rounded-full bg-[radial-gradient(closest-side,rgba(242,182,90,0.45),transparent)]" />
          <div aria-hidden="true" className="gold-line absolute inset-x-10 top-0" />
          <div aria-hidden="true" className="gold-ring pointer-events-none absolute inset-0 rounded-[inherit]" />

          <div className="grid items-center gap-6 px-6 py-10 sm:px-12 sm:py-16 lg:grid-cols-[1.2fr_0.8fr] lg:gap-10">
            {/* Composición: cubetas Jumbo con huevos sueltos */}
            <div aria-hidden="true" className="relative mx-auto h-44 w-full max-w-[340px] sm:h-60 lg:order-last lg:h-72 lg:max-w-[420px]">
              <span className="absolute bottom-1 left-1/2 h-[12%] w-[80%] -translate-x-1/2 rounded-[50%] bg-black/40 blur-lg" />
              <div className="absolute inset-x-[6%] bottom-[6%] aspect-[800/440]">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="absolute inset-0" style={{ transform: `translateY(${-i * 13}%)`, zIndex: i }}>
                    <img src={TRAYS[5]} alt="" width={800} height={440} loading="lazy" decoding="async" className="h-full w-full drop-shadow-[0_12px_14px_rgba(0,0,0,0.35)]" />
                  </div>
                ))}
              </div>
              <EggShape className="float-slow absolute -left-1 top-0 z-10 h-16 w-14 -rotate-12 drop-shadow-[0_14px_14px_rgba(0,0,0,0.35)] sm:h-20 sm:w-16" />
              <EggShape shell="blue" className="float-slow absolute -right-1 top-[8%] z-10 h-20 w-16 rotate-12 drop-shadow-[0_14px_14px_rgba(0,0,0,0.35)] [animation-delay:-2.5s] sm:h-24 sm:w-20" />
            </div>

            <div>
              <h2 id="cta-titulo" className="font-display text-[clamp(2.2rem,5vw,3.8rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-balance">
                ¿Se acabaron los huevos? <em className="gold-text italic">Te los llevamos.</em>
              </h2>
              <p className="mt-4 max-w-xl text-lg text-cream/85">
                Domicilio gratis en {ZONES.free.join(' y ')}. Escríbenos y te confirmamos tu pedido.
              </p>
              <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-cream/85">
                <li className="inline-flex items-center gap-1.5">
                  <Stars value={GOOGLE_RATING} size={14} className="text-yolk-lt" />
                  <strong className="font-semibold">{ratingText(GOOGLE_RATING)}</strong> en Google
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <IconTruck size={16} className="text-yolk-lt" /> Domicilio gratis
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <IconClock size={16} className="text-yolk-lt" /> Todos los días
                </li>
              </ul>
              <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                <a
                  href={WA_GENERAL}
                  target="_blank"
                  rel="noopener"
                  className="btn-press shine relative inline-flex h-14 items-center justify-center gap-2.5 overflow-hidden rounded-full bg-cream-lt px-7 text-[1.05rem] font-semibold text-terra shadow-[0_18px_36px_-18px_rgba(0,0,0,0.6)] hover:bg-white"
                >
                  <IconWhatsApp size={22} className="text-wa" /> Pedir por WhatsApp
                </a>
                <a
                  href={`tel:${SITE.phoneCall}`}
                  className="btn-press inline-flex h-14 items-center justify-center gap-2.5 rounded-full px-7 text-[1.05rem] font-semibold ring-1 ring-yolk-lt/50 hover:bg-cream-lt/10"
                >
                  <IconPhone size={20} /> Llamar · {SITE.phoneDisplay}
                </a>
              </div>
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
  const status = useOpenStatus()
  const socials = [
    { l: 'TikTok', h: SITE.tiktok, icon: IconTikTok },
    { l: 'Instagram', h: SITE.instagram, icon: IconInstagram },
    { l: 'Facebook', h: SITE.facebook, icon: null },
  ].filter((s) => s.h)
  const links = [
    { l: 'Huevos al detal', h: '#productos' },
    { l: 'Huevos al por mayor', h: '#mayoristas' },
    { l: 'Zonas de domicilio', h: '#cobertura' },
    { l: 'Reseñas en Google', h: '#resenas' },
    { l: 'Preguntas frecuentes', h: '#preguntas' },
  ]
  const head = 'mb-4 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-yolk-lt'

  return (
    <footer className="relative isolate overflow-hidden bg-coal pb-28 pt-16 text-cream/75 sm:pt-20">
      <div aria-hidden="true" className="gold-line absolute inset-x-0 top-0" />
      <div aria-hidden="true" className="absolute -right-40 -top-40 -z-10 h-[460px] w-[460px] rounded-full bg-[radial-gradient(closest-side,rgba(139,46,26,0.4),transparent)]" />
      <Container>
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:gap-8">
          <div>
            <Logo light />
            <p className="mt-5 max-w-sm text-sm leading-relaxed">
              Venta y distribución de huevos frescos en {a.locality}, {a.region}. Domicilio gratis en{' '}
              {ZONES.free.join(' y ')}; al por mayor a {ZONES.wholesale.join(' y ')}.
            </p>
            <div className="mt-6">
              <RatingBadge dark />
            </div>
            {socials.length > 0 && (
              <div className="mt-6">
                <p className="mb-2.5 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-yolk-lt">Síguenos</p>
                <ul className="flex flex-wrap gap-2">
                  {socials.map((s) => (
                    <li key={s.l}>
                      <a
                        href={s.h}
                        target="_blank"
                        rel="noopener"
                        className="luxe-dark inline-flex h-11 items-center gap-2.5 rounded-full pl-1.5 pr-4 text-sm font-semibold text-cream-lt transition-colors hover:bg-cream-lt/10"
                      >
                        <span className="grid h-8 w-8 place-items-center rounded-full bg-cream-lt text-coal">
                          {s.icon ? <s.icon size={16} /> : s.l.charAt(0)}
                        </span>
                        {s.l === 'TikTok' ? '@distribuidoranidus' : s.l === 'Instagram' ? '@distribudoranidus' : s.l}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Nombre, dirección y teléfono: deben coincidir con la ficha de Google */}
          <address className="not-italic">
            <h2 className={head}>Contacto</h2>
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
            <h2 className={head}>Horario</h2>
            {SITE.hoursText && (
              <p className="flex gap-3 text-sm">
                <IconClock size={18} className="mt-0.5 shrink-0 text-yolk" />
                {SITE.hoursText}
              </p>
            )}
            {status && (
              <p className={`mt-3 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ring-1 ${status.open ? 'text-[#7fd9a4] ring-[#7fd9a4]/30' : 'text-yolk-lt ring-yolk-lt/30'}`}>
                {status.open && <span className="live-dot" aria-hidden="true" />}
                {status.text}
              </p>
            )}
            {SITE.googleMapsUrl && (
              <a
                href={SITE.googleMapsUrl}
                target="_blank"
                rel="noopener"
                className="luxe-dark mt-5 flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-cream-lt transition-colors hover:bg-cream-lt/10"
              >
                <span className="inline-flex items-center gap-2">
                  <IconPin size={16} className="text-yolk-lt" /> Cómo llegar
                </span>
                <IconArrow size={16} />
              </a>
            )}
          </div>

          <nav aria-label="Enlaces del pie de página">
            <h2 className={head}>Explora</h2>
            <ul className="space-y-2.5 text-sm">
              {links.map((l) => (
                <li key={l.h}>
                  <a href={l.h} className="group inline-flex items-center gap-2 hover:text-cream-lt">
                    <span className="h-px w-3 bg-yolk/60 transition-all duration-300 group-hover:w-5 group-hover:bg-yolk-lt" aria-hidden="true" />
                    {l.l}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <p
          aria-hidden="true"
          className="wordmark pointer-events-none mt-14 select-none text-center font-display text-[clamp(6.5rem,30vw,19rem)] font-semibold italic leading-[0.8] tracking-[-0.05em]"
        >
          Nidus
        </p>

        <div className="mt-6 flex flex-col gap-2 border-t border-cream/10 pt-6 text-xs text-cream/50 sm:flex-row sm:justify-between">
          <p suppressHydrationWarning>
            © {year} {SITE.name} · {a.locality}, {a.region}
          </p>
          <p>{SITE.slogan}.</p>
        </div>
      </Container>
    </footer>
  )
}
