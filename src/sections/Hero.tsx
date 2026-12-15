import bg720 from '@/assets/img/bodega-nidus-mosquera-720.webp'
import bg1152 from '@/assets/img/bodega-nidus-mosquera-1152.webp'
import avif720 from '@/assets/img/bodega-nidus-mosquera-720.avif'
import avif1152 from '@/assets/img/bodega-nidus-mosquera-1152.avif'
import { Container } from '@/components/ui'
import { LogoMark } from '@/components/Brand'
import type { CityPage } from '@/pages'
import Contraentrega from '@/components/Contraentrega'
import { IconTruck } from '@/components/Icons'
import { MIN_HOGAR } from '@/site'

// Portada compacta: solo el título, con la foto real de la bodega detrás.
// Deja todo el espacio posible para «Pide aquí», que va justo debajo.
// En las páginas por municipio muestra la ruta (Inicio › ciudad), su título y una línea.
export default function Hero({ page }: { page?: CityPage | null }) {
  return (
    <section id="inicio" aria-labelledby="hero-titulo" className="pb-3 pt-2 sm:pb-5 sm:pt-4">
      <Container>
        <div className="hero-in relative isolate overflow-hidden rounded-[1.8rem] bg-coal px-6 py-6 text-cream-lt shadow-[0_30px_60px_-40px_rgba(28,10,12,0.9)] sm:rounded-[2.2rem] sm:px-10 sm:py-10 lg:px-14 lg:py-12">
          <div className="hero-foto absolute inset-0 -z-10">
            {/* En celular va siempre la versión liviana: está detrás de un velo oscuro */}
            <picture>
              <source type="image/avif" media="(max-width: 767px)" srcSet={avif720} />
              <source type="image/avif" srcSet={avif1152} />
              <source media="(max-width: 767px)" srcSet={bg720} />
              <img
                src={bg1152}
                alt={
                  page
                    ? `${page.kind === 'detal' ? 'Huevos a domicilio' : 'Huevos al por mayor'} en ${page.city}: cubetas en la bodega de Nidus`
                    : 'Compra de huevos frescos: cubetas en la bodega de Nidus en Mosquera'
                }
                width={1152}
                height={822}
                fetchPriority="high"
                decoding="async"
                className="ken-burns h-full w-full object-cover object-[50%_55%]"
              />
            </picture>
            <div aria-hidden="true" className="hero-veil absolute inset-0" />
          </div>
          {/* Filo dorado y sello de la marca */}
          <div aria-hidden="true" className="gold-line absolute inset-x-8 top-0" />
          <div aria-hidden="true" className="absolute inset-[7px] rounded-[1.5rem] ring-1 ring-yolk-lt/20 sm:inset-[9px] sm:rounded-[1.8rem]" />
          <LogoMark
            size={150}
            color="rgb(226 196 140 / 0.13)"
            className="pointer-events-none absolute -bottom-6 -right-4 rotate-[-8deg] sm:-bottom-10 sm:right-6 sm:h-[230px] sm:w-auto"
          />

          {page && (
            <nav aria-label="Ruta de navegación" className="relative mb-2.5 text-[0.72rem] font-medium text-cream/75 sm:mb-3 sm:text-[0.8rem]">
              <ol className="flex flex-wrap items-center gap-1.5">
                <li>
                  <a href="/" className="underline-offset-4 hover:text-cream-lt hover:underline">
                    Inicio
                  </a>
                </li>
                <li aria-hidden="true" className="text-yolk-lt/70">›</li>
                <li aria-current="page" className="text-yolk-lt">
                  {page.kind === 'detal' ? 'Huevos en' : 'Huevos al por mayor en'} {page.city}
                </li>
              </ol>
            </nav>
          )}
          <h1
            id="hero-titulo"
            className="relative max-w-[15ch] font-display text-[clamp(2.15rem,6.2vw,4.4rem)] font-semibold leading-[0.98] tracking-[-0.01em] text-cream-lt text-balance [text-shadow:0_2px_24px_rgb(28_10_12/0.5)] sm:max-w-[22ch]"
          >
            {page ? (
              <>
                {page.h1} <em className="italic text-yolk-lt">{page.h1Em}</em>
              </>
            ) : (
              <>
                Huevos frescos a domicilio en <em className="italic text-yolk-lt">Mosquera</em> y <em className="italic text-yolk-lt">Funza</em>
              </>
            )}
          </h1>
          {page && (
            <p className="relative mt-3 max-w-[46ch] text-[0.92rem] leading-snug text-cream/85 [text-shadow:0_1px_12px_rgb(28_10_12/0.6)] sm:mt-4 sm:text-[1.05rem]">
              {page.lead}
            </p>
          )}
          {/* Lo esencial del domicilio, bien a la vista: gratis, contraentrega y mínimo */}
          {(!page || page.kind === 'detal') && (
            <ul className="relative mt-3.5 flex flex-wrap items-center gap-1.5 sm:mt-5 sm:gap-2" aria-label="Condiciones del domicilio">
              <li>
                <Contraentrega size="lg" />
              </li>
              <li className="inline-flex items-center gap-1.5 rounded-full bg-cream-lt/12 px-3 py-1.5 text-[0.8rem] font-semibold text-cream-lt ring-1 ring-yolk-lt/35 backdrop-blur-sm sm:text-[0.88rem]">
                <IconTruck size={16} className="text-yolk-lt" /> Domicilio gratis
              </li>
              <li className="inline-flex items-center gap-1.5 rounded-full bg-cream-lt/12 px-3 py-1.5 text-[0.8rem] font-semibold text-cream-lt ring-1 ring-yolk-lt/35 backdrop-blur-sm sm:text-[0.88rem]">
                Desde {MIN_HOGAR} cubetas
              </li>
            </ul>
          )}
        </div>
      </Container>
    </section>
  )
}
