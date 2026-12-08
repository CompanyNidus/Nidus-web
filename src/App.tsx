import { CartBar, CartProvider, CartToast, OrderDrawer, TikTokFab } from '@/components/Cart'
import { useRevealOnScroll, useSpotlight } from '@/components/ui'
import Header from '@/sections/Header'
import Hero from '@/sections/Hero'
import Marquee from '@/sections/Marquee'
import Products from '@/sections/Products'
import Coverage from '@/sections/Coverage'
import Wholesale from '@/sections/Wholesale'
import About from '@/sections/About'
import Reviews from '@/sections/Reviews'
import Faq from '@/sections/Faq'
import Footer, { FinalCta } from '@/sections/Footer'

// Orden pensado para vender: pedir primero, prueba social, luego confianza y detalles.
export default function App() {
  useRevealOnScroll()
  useSpotlight()

  return (
    <CartProvider>
      <a href="#contenido" className="skip-link">
        Saltar al contenido
      </a>
      <Header />
      <main id="contenido">
        <Hero />
        <Marquee />
        <Products />
        <Reviews />
        <Coverage />
        <Wholesale />
        <About />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
      <CartToast />
      <CartBar />
      <TikTokFab />
      <OrderDrawer />
    </CartProvider>
  )
}
