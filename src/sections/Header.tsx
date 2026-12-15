import { useEffect, useState } from 'react'
import Logo from '@/components/Brand'
import { Container } from '@/components/ui'
import { useCart } from '@/components/Cart'
import { IconBag, IconClose, IconMenu, IconTruck, IconWhatsApp } from '@/components/Icons'
import { MIN_HOGAR, SITE, WA_GENERAL, ZONES } from '@/site'
import Contraentrega from '@/components/Contraentrega'

const NAV = [
  { href: '#hogar', label: 'Pide aquí' },
  { href: '#negocio', label: 'Para negocios' },
  { href: '#cobertura', label: 'Domicilios' },
  { href: '#resenas', label: 'Reseñas' },
  { href: '/#nosotros', label: 'Nosotros' }, // solo existe en el inicio
  { href: '#preguntas', label: 'Preguntas' },
]

// Franja superior animada: el beneficio principal (domicilio gratis) con un brillo
// dorado que la recorre, el camión «en marcha» y mensajes que rotan.
function FreeBar() {
  const msgs = [
    <>
      <span className="freebar-pill">Gratis</span> Domicilio en {ZONES.free.join(' y ')}
    </>,
    <>
      <Contraentrega size="sm" text="Contraentrega" /> Pagas al recibir tus huevos
    </>,
    <>
      Pedido mínimo · <strong className="font-semibold text-yolk-lt">desde {MIN_HOGAR} cubetas</strong>
    </>,
    <>{SITE.hoursText}</>,
  ]
  const [i, setI] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setI((k) => (k + 1) % msgs.length), 3800)
    return () => clearInterval(t)
  }, [msgs.length])

  return (
    <div className="freebar relative isolate overflow-hidden text-cream-lt">
      <Container className="flex h-10 items-center justify-center gap-3 text-[0.8rem] sm:justify-between sm:text-[0.84rem]">
        <a href="#hogar" className="flex min-w-0 items-center gap-2.5" aria-label={`Domicilio gratis y contraentrega en ${ZONES.free.join(' y ')}, desde ${MIN_HOGAR} cubetas. Pide aquí`}>
          <span className="freebar-truck relative shrink-0" aria-hidden="true">
            <span className="freebar-speed">
              <i />
              <i />
              <i />
            </span>
            <IconTruck size={19} />
          </span>
          <span className="relative h-5 min-w-0 overflow-hidden" aria-hidden="true">
            <span key={i} className="freebar-msg flex h-5 items-center gap-1.5 whitespace-nowrap">
              {msgs[i]}
            </span>
          </span>
          <span className="sr-only">Domicilio gratis y contraentrega</span>
        </a>
        <a href={`tel:${SITE.phoneCall}`} className="relative hidden font-medium underline-offset-4 hover:underline sm:block">
          {SITE.phoneDisplay}
        </a>
      </Container>
    </div>
  )
}

export default function Header() {
  const { count, setOpen } = useCart()
  const [scrolled, setScrolled] = useState(false)
  const [menu, setMenu] = useState(false)

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  return (
    <>
      <FreeBar />

      <header
        className={`sticky top-0 z-30 transition-[background-color,box-shadow] duration-300 ${
          scrolled || menu ? 'bg-cream-lt/90 shadow-[0_1px_0_rgba(107,15,26,0.10)] backdrop-blur-md' : 'bg-transparent'
        }`}
      >
        <Container className="flex h-[68px] items-center justify-between gap-4">
          <a href="#inicio" aria-label={`${SITE.name}, ir al inicio`} className="shrink-0">
            <Logo />
          </a>

          <nav aria-label="Principal" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {NAV.map((n) => (
                <li key={n.href}>
                  <a
                    href={n.href}
                    className="rounded-full px-3.5 py-2 text-[0.95rem] font-medium text-ink/80 transition-colors hover:bg-terra/[0.07] hover:text-terra"
                  >
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="btn-press relative grid h-11 w-11 place-items-center rounded-full text-ink hover:bg-terra/[0.07]"
              aria-label={`Ver pedido (${count} cubetas)`}
            >
              <IconBag size={22} />
              {count > 0 && (
                <span key={count} className="bump absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-terra px-1 text-[0.68rem] font-bold text-cream-lt">
                  {count}
                </span>
              )}
            </button>
            <a
              href={WA_GENERAL}
              target="_blank"
              rel="noopener"
              className="btn-press hidden h-11 items-center gap-2 rounded-full bg-terra px-5 text-[0.95rem] font-semibold text-cream-lt transition-colors hover:bg-terra-br sm:inline-flex"
            >
              <IconWhatsApp size={19} />
              Pedir por WhatsApp
            </a>
            <button
              type="button"
              onClick={() => setMenu((m) => !m)}
              className="grid h-11 w-11 place-items-center rounded-full text-ink hover:bg-terra/[0.07] lg:hidden"
              aria-expanded={menu}
              aria-controls="menu-movil"
              aria-label={menu ? 'Cerrar menú' : 'Abrir menú'}
            >
              {menu ? <IconClose /> : <IconMenu />}
            </button>
          </div>
        </Container>

        {menu && (
          <nav id="menu-movil" aria-label="Menú móvil" className="border-t border-terra/10 lg:hidden">
            <Container className="py-3">
              <ul className="grid gap-1">
                {NAV.map((n) => (
                  <li key={n.href}>
                    <a
                      href={n.href}
                      onClick={() => setMenu(false)}
                      className="block rounded-xl px-3 py-3 text-lg font-medium text-ink hover:bg-terra/[0.07]"
                    >
                      {n.label}
                    </a>
                  </li>
                ))}
              </ul>
              <a
                href={WA_GENERAL}
                target="_blank"
                rel="noopener"
                className="mt-2 flex h-12 items-center justify-center gap-2 rounded-xl bg-terra font-semibold text-cream-lt"
              >
                <IconWhatsApp size={20} /> Pedir por WhatsApp
              </a>
            </Container>
          </nav>
        )}
      </header>
    </>
  )
}
