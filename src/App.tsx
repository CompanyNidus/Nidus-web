import { CartBar, CartProvider, CartToast, OrderDrawer, TikTokFab } from '@/components/Cart'
import { useRevealOnScroll, useSpotlight } from '@/components/ui'
import { CatalogProvider } from '@/components/CatalogContext'
import Header from '@/sections/Header'
import Hero from '@/sections/Hero'
import Marquee from '@/sections/Marquee'
import Shop from '@/sections/Shop'
import Coverage from '@/sections/Coverage'
import About from '@/sections/About'
import Reviews from '@/sections/Reviews'
import Faq from '@/sections/Faq'
import Footer, { FinalCta } from '@/sections/Footer'
import CityInfo from '@/sections/CityInfo'
import type { CityPage } from '@/pages'

// Orden pensado para vender: título corto y la tienda de una vez («Pide aquí»),
// luego prueba social, cobertura, confianza y detalles.
// `page` = página de un municipio (/huevos-a-domicilio-funza/, …); null = inicio.
export default function App({ page = null }: { page?: CityPage | null }) {
  useRevealOnScroll()
  useSpotlight()

  return (
    <CatalogProvider>
    <CartProvider>
      <a href="#contenido" className="skip-link">
        Saltar al contenido
      </a>
      <Header />
      <main id="contenido">
        <Hero page={page} />
        <Shop initialMode={page?.kind === 'mayor' ? 'negocio' : 'hogar'} initialZone={page?.city} />
        <Marquee />
        <Reviews />
        <Coverage initialSel={page?.city} />
        {page && <CityInfo page={page} />}
        {!page && <About />}
        {page ? (
          <Faq
            items={page.faq}
            title={
              <>
                Preguntas sobre huevos en <em className="italic text-terra">{page.city}</em>
              </>
            }
          />
        ) : (
          <Faq />
        )}
        <FinalCta />
      </main>
      <Footer />
      <CartToast />
      <CartBar />
      <TikTokFab />
      <OrderDrawer />
    </CartProvider>
    </CatalogProvider>
  )
}
