// Datos estructurados (schema.org) para que Google entienda el negocio local.
// Se insertan en el HTML final durante la compilación (scripts/prerender.mjs).
import { SITE, ZONES, RETAIL, WHOLESALE, FAQ, MIN_MAYOR_TEXT, MIN_HOGAR } from './site'
import { cityPageFor } from './pages'

const DAY: Record<string, string> = {
  Mo: 'Monday', Tu: 'Tuesday', We: 'Wednesday', Th: 'Thursday', Fr: 'Friday', Sa: 'Saturday', Su: 'Sunday',
}

const PHOTO_SQUARE = `${SITE.url}/huevos-nidus-mosquera.jpg`
const PHOTO_WIDE = `${SITE.url}/og-image.jpg`

const KEYWORDS = [
  'huevos', 'compra de huevos', 'comprar huevos', 'venta de huevos', 'huevos a domicilio', 'huevos cerca de mí',
  'huevos frescos', 'cubeta de huevos', 'distribuidora de huevos', 'huevos al por mayor', 'huevos criollos',
]

const city = (name: string) => ({
  '@type': 'City',
  name: `${name}, ${name === 'Bogotá' ? 'D. C.' : 'Cundinamarca'}`,
})

export function structuredData(path = '/') {
  const page = cityPageFor(path)
  const pageUrl = page ? `${SITE.url}/${page.slug}/` : `${SITE.url}/`
  const id = `${SITE.url}/#negocio`
  const a = SITE.address

  const business: Record<string, unknown> = {
    '@type': ['Store', 'WholesaleStore'],
    '@id': id,
    name: SITE.name,
    alternateName: SITE.shortName,
    slogan: SITE.slogan,
    keywords: KEYWORDS.join(', '),
    description:
      `Distribuidora de huevos: compra y venta de huevos frescos en ${a.locality}, ${a.region}. Domicilio gratis y contraentrega en ${ZONES.free.join(' y ')}, desde ${MIN_HOGAR} cubetas. ` +
      `Huevos al por mayor con envío a ${ZONES.wholesale.join(' y ')}.`,
    url: `${SITE.url}/`,
    telephone: SITE.phoneCall,
    image: [PHOTO_SQUARE, PHOTO_WIDE],
    logo: `${SITE.url}/icon-512.png`,
    currenciesAccepted: 'COP',
    address: {
      '@type': 'PostalAddress',
      ...(a.streetAddress ? { streetAddress: a.streetAddress } : {}),
      addressLocality: a.locality,
      addressRegion: a.region,
      addressCountry: a.country,
    },
    areaServed: [...ZONES.free, ...ZONES.wholesale].map(city),
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: SITE.phoneCall,
      contactType: 'sales',
      areaServed: 'CO',
      availableLanguage: 'es',
    },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Huevos por cubeta',
      itemListElement: [
        ...RETAIL.map((p) => offer(`${p.name} · cubeta de 30`, `Al detal. Tamaño ${p.size.toLowerCase()}.`)),
        ...WHOLESALE.map((p) => offer(`${p.name} al por mayor`, `${p.size}. Pedido mínimo de ${MIN_MAYOR_TEXT}.`)),
      ],
    },
  }

  if (SITE.email) business.email = SITE.email
  if (SITE.geo) business.geo = { '@type': 'GeoCoordinates', latitude: SITE.geo.lat, longitude: SITE.geo.lng }
  if (SITE.googleMapsUrl) business.hasMap = SITE.googleMapsUrl
  const sameAs = [SITE.googleMapsUrl, SITE.instagram, SITE.facebook, SITE.tiktok].filter(Boolean)
  if (sameAs.length) business.sameAs = sameAs
  if (SITE.hours.length) {
    business.openingHoursSpecification = SITE.hours.map((h) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: h.days.map((d) => DAY[d]),
      opens: h.opens,
      closes: h.closes,
    }))
  }

  const site = {
    '@type': 'WebSite',
    '@id': `${SITE.url}/#sitio`,
    url: `${SITE.url}/`,
    // Nombre que Google muestra encima del título en los resultados
    name: SITE.shortName,
    alternateName: SITE.name,
    inLanguage: 'es-CO',
    publisher: { '@id': id },
  }
  const meta = pageMeta(path)
  const webPage: Record<string, unknown> = {
    '@type': 'WebPage',
    '@id': `${pageUrl}#pagina`,
    url: pageUrl,
    name: meta.title,
    description: meta.description,
    inLanguage: 'es-CO',
    // La foto que queremos que Google ponga al lado del resultado: la bodega
    primaryImageOfPage: { '@type': 'ImageObject', url: PHOTO_SQUARE, width: 1200, height: 1200 },
    thumbnailUrl: PHOTO_SQUARE,
    isPartOf: { '@id': `${SITE.url}/#sitio` },
    about: { '@id': id },
  }
  const faq = (items: { q: string; a: string }[]) => ({
    '@type': 'FAQPage',
    '@id': `${pageUrl}#preguntas`,
    mainEntity: items.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  })

  if (!page) return { '@context': 'https://schema.org', '@graph': [business, site, webPage, faq(FAQ)] }

  // Página de un municipio: el servicio en esa ciudad + ruta de navegación.
  webPage.breadcrumb = { '@id': `${pageUrl}#ruta` }
  const service = {
    '@type': 'Service',
    '@id': `${pageUrl}#servicio`,
    name: page.kind === 'detal' ? `Huevos a domicilio en ${page.city}` : `Huevos al por mayor en ${page.city}`,
    serviceType: page.kind === 'detal' ? 'Venta y domicilio de huevos' : 'Distribución de huevos al por mayor',
    description: page.description,
    provider: { '@id': id },
    areaServed: city(page.city),
    url: pageUrl,
    ...(page.kind === 'detal' ? { offers: { '@type': 'Offer', name: `Domicilio gratis y contraentrega, desde ${MIN_HOGAR} cubetas`, price: 0, priceCurrency: 'COP' } } : {}),
  }
  const breadcrumb = {
    '@type': 'BreadcrumbList',
    '@id': `${pageUrl}#ruta`,
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: `${SITE.url}/` },
      { '@type': 'ListItem', position: 2, name: service.name, item: pageUrl },
    ],
  }
  return { '@context': 'https://schema.org', '@graph': [business, site, webPage, service, breadcrumb, faq(page.faq)] }
}

// Título, descripción y lugar de cada página (se insertan en el HTML al compilar).
export const HOME_META = {
  title: 'Huevos a domicilio en Mosquera y Funza | Nidus',
  description:
    'Distribuidora de huevos cerca de mí en Mosquera y Funza: domicilio gratis y contraentrega, desde 3 cubetas. Cubetas AA, A, B, Extra y Jumbo. Negocios: Madrid y Bogotá.',
}

export function pageMeta(path = '/') {
  const page = cityPageFor(path)
  if (!page) return { ...HOME_META, url: `${SITE.url}/`, place: `${SITE.address.locality}, ${SITE.address.region}` }
  return {
    title: page.title,
    description: page.description,
    url: `${SITE.url}/${page.slug}/`,
    place: page.city === 'Bogotá' ? 'Bogotá D. C.' : `${page.city}, Cundinamarca`,
  }
}

// Cada referencia va como oferta del catálogo, sin marcarla como «Product»:
// los precios se publican desde el panel después de cargar la página, y Google
// exige precio, reseña o calificación en todo «Product» (si no, lo marca como no válido).
function offer(name: string, description: string) {
  return { '@type': 'Offer', name, description, category: 'Huevos', availability: 'https://schema.org/InStock' }
}
