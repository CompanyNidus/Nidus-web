// Datos estructurados (schema.org) para que Google entienda el negocio local.
// Se insertan en el HTML final durante la compilación (scripts/prerender.mjs).
import { SITE, ZONES, RETAIL, WHOLESALE, FAQ } from './site'

const DAY: Record<string, string> = {
  Mo: 'Monday', Tu: 'Tuesday', We: 'Wednesday', Th: 'Thursday', Fr: 'Friday', Sa: 'Saturday', Su: 'Sunday',
}

const city = (name: string) => ({
  '@type': 'City',
  name: `${name}, ${name === 'Bogotá' ? 'D. C.' : 'Cundinamarca'}`,
})

export function structuredData() {
  const id = `${SITE.url}/#negocio`
  const a = SITE.address

  const business: Record<string, unknown> = {
    '@type': ['Store', 'WholesaleStore'],
    '@id': id,
    name: SITE.name,
    alternateName: SITE.shortName,
    slogan: SITE.slogan,
    description:
      `Venta de huevos frescos en ${a.locality}, ${a.region}. Domicilio gratis y sin pedido mínimo en ${ZONES.free.join(' y ')}. ` +
      `Huevos al por mayor con envío a ${ZONES.wholesale.join(' y ')}.`,
    url: `${SITE.url}/`,
    telephone: SITE.phoneCall,
    image: [`${SITE.url}/og-image.jpg`],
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
        ...WHOLESALE.map((p) => offer(`${p.name} al por mayor`, `Desde ${p.min} cubetas. ${p.size}.`)),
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

  return {
    '@context': 'https://schema.org',
    '@graph': [
      business,
      {
        '@type': 'WebSite',
        '@id': `${SITE.url}/#sitio`,
        url: `${SITE.url}/`,
        name: SITE.name,
        inLanguage: 'es-CO',
        publisher: { '@id': id },
      },
      {
        '@type': 'FAQPage',
        '@id': `${SITE.url}/#preguntas`,
        mainEntity: FAQ.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  }
}

function offer(name: string, description: string) {
  return {
    '@type': 'Offer',
    availability: 'https://schema.org/InStock',
    itemOffered: { '@type': 'Product', name, description, category: 'Huevos' },
  }
}
