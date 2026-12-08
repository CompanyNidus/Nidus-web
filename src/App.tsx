import { CartBar, CartProvider, OrderDrawer } from '@/components/Cart'
import { useRevealOnScroll } from '@/components/ui'
import Header from '@/sections/Header'
import Hero from '@/sections/Hero'
import Products from '@/sections/Products'
import HowToOrder from '@/sections/HowToOrder'
import Wholesale from '@/sections/Wholesale'
import Coverage from '@/sections/Coverage'
import About from '@/sections/About'
import Reviews from '@/sections/Reviews'
import Faq from '@/sections/Faq'
import Footer, { FinalCta } from '@/sections/Footer'

export default function App() {
  useRevealOnScroll()

  return (
    <CartProvider>
      <a href="#contenido" className="skip-link">
        Saltar al contenido
      </a>
      <Header />
      <main id="contenido">
        <Hero />
        <Products />
        <HowToOrder />
        <Wholesale />
        <Coverage />
        <About />
        <Reviews />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
      <CartBar />
      <OrderDrawer />
    </CartProvider>
  )
}
