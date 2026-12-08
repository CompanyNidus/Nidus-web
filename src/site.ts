// ─────────────────────────────────────────────────────────────────────────────
//  DATOS DEL NEGOCIO
//  Este es el único archivo que necesitas editar para cambiar teléfono,
//  horario, redes, zonas, productos, preguntas frecuentes o reseñas.
//  Lo que se deje vacío ('') simplemente no se muestra en la página.
// ─────────────────────────────────────────────────────────────────────────────

export const SITE = {
  name: 'Avícola Nidus',
  shortName: 'Nidus',
  url: 'https://avicolanidus.com',
  slogan: 'Huevos frescos, calidad a tus antojos',

  // Contacto
  whatsapp: '573102166781', // con indicativo 57, sin espacios ni +
  phoneDisplay: '310 216 6781',
  phoneCall: '+573102166781', // número para llamadas (tel:)
  email: '', // ej.: 'pedidos@avicolanidus.com'

  // Ubicación. streetAddress vacío = no se muestra dirección exacta.
  address: {
    streetAddress: 'Cra. 14c Este #19-83',
    neighborhood: '',
    locality: 'Mosquera',
    region: 'Cundinamarca',
    regionCode: 'CO-CUN',
    country: 'CO',
  },
  // Coordenadas del local (de la ficha de Google Maps).
  geo: { lat: 4.7023648, lng: -74.2125327 } as null | { lat: number; lng: number },

  // Horario de atención. Días: Mo Tu We Th Fr Sa Su. Vacío = no se muestra.
  hours: [
    { days: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'], opens: '10:00', closes: '20:00' },
  ] as { days: string[]; opens: string; closes: string }[],
  hoursText: 'Todos los días, 10:00 a. m. – 8:00 p. m.',

  // Google Business Profile (ficha "Nidus · Proveedor de huevos")
  googlePlaceId: 'ChIJ2YZe06ydP44RXeQ0MOVls44',
  googleMapsUrl: 'https://maps.google.com/?cid=10282674409247663197',
  googleReviewUrl: 'https://search.google.com/local/writereview?placeid=ChIJ2YZe06ydP44RXeQ0MOVls44',

  // Redes sociales (opcional)
  instagram: 'https://www.instagram.com/distribudoranidus',
  facebook: '',
  tiktok: 'https://www.tiktok.com/@distribuidoranidus',
}

// Zonas de entrega
export const ZONES = {
  free: ['Mosquera', 'Funza'], // domicilio gratis, sin pedido mínimo
  wholesale: ['Madrid', 'Bogotá'], // solo pedidos al por mayor
}

// ─── Productos ───────────────────────────────────────────────────────────────

export type EggSize = 1 | 2 | 3 | 4 | 5

export type Product = {
  id: string
  name: string
  size: string
  short?: string // etiqueta corta para botones (AA, Jumbo…)
  sizeRank: EggSize
  desc: string
  badge?: string
  shell?: 'red' | 'blue'
  min?: number // mínimo de cubetas (solo al por mayor)
}

export const RETAIL: Product[] = [
  { id: 'aa', short: 'AA', name: 'Huevo AA', size: 'Mediano-grande', sizeRank: 3, badge: 'Más pedido',
    desc: 'Huevo de primera, ideal para el desayuno y la cocina de todos los días.' },
  { id: 'a', short: 'A', name: 'Huevo A', size: 'Mediano', sizeRank: 2,
    desc: 'El tamaño de siempre, rinde para toda la familia sin desperdicio.' },
  { id: 'b', short: 'B', name: 'Huevo B', size: 'Pequeño', sizeRank: 1, badge: 'Económico',
    desc: 'La opción más económica para el consumo diario.' },
  { id: 'ex', short: 'EX', name: 'Huevo Extra (EX)', size: 'Grande', sizeRank: 4,
    desc: 'Un huevo grande en cada plato. Rinde más en preparaciones.' },
  { id: 'jumbo', short: 'Jumbo', name: 'Huevo Jumbo', size: 'Extragrande', sizeRank: 5,
    desc: 'Nuestros huevos más grandes, con más contenido por unidad.' },
  { id: 'azul', short: 'Azul', name: 'Huevo campesino azul', size: 'Grande', sizeRank: 4, shell: 'blue', badge: 'Especial',
    desc: 'Huevos de cáscara azul, para un desayuno diferente.' },
]

export const WHOLESALE: Product[] = [
  { id: 'b', name: 'Huevo B', size: 'Pequeño', sizeRank: 1, min: 10,
    desc: 'Para cocinas con producción constante.' },
  { id: 'a', name: 'Huevo A', size: 'Mediano', sizeRank: 2, min: 20,
    desc: 'Para tiendas y distribuidores de alto volumen.' },
  { id: 'aa', name: 'Huevo AA', size: 'Mediano-grande', sizeRank: 3, min: 20,
    desc: 'El más vendido en tiendas y supermercados.' },
  { id: 'pack', name: 'Pack restaurante', size: 'Surtido A, AA, EX o Jumbo', sizeRank: 3, min: 5,
    desc: 'Pensado para restaurantes, panaderías y cafeterías.' },
  { id: 'decolorado', name: 'Huevo decolorado', size: 'Surtido A, AA, EX y Jumbo', sizeRank: 3, min: 50,
    desc: 'Cubetas sin pesar, a precio especial.' },
  { id: 'manchado', name: 'Huevo manchado', size: 'Surtido A, AA, EX y Jumbo', sizeRank: 3, min: 50,
    desc: 'Cubetas sin pesar, a precio especial.' },
]

// ─── Reseñas reales de Google ────────────────────────────────────────────────
// Se actualizan solas: scripts/fetch-reviews.mjs las descarga de la ficha de Google
// (Places API) en cada publicación y una vez al día, y las guarda en src/data/reviews.json.

// ─── Preguntas frecuentes (también ayudan a Google y a los asistentes de IA) ──

const free = ZONES.free.join(' y ')
const wholesale = ZONES.wholesale.join(' y ')

export const FAQ: { q: string; a: string }[] = [
  { q: '¿Hacen domicilios de huevos en Mosquera?',
    a: `Sí. Llevamos huevos a domicilio a todo Mosquera, hasta la puerta de tu casa. El domicilio es gratis y no hay pedido mínimo: puedes pedir desde una cubeta.` },
  { q: '¿Tienen domicilio de huevos en Funza?',
    a: `Sí, también entregamos en todo Funza con domicilio gratis y sin pedido mínimo.` },
  { q: `¿Envían huevos a ${wholesale}?`,
    a: `Sí, para pedidos al por mayor enviamos a ${wholesale}. Escríbenos por WhatsApp con la cantidad de cubetas y te confirmamos precio y fecha de entrega.` },
  { q: '¿Cuánto vale la cubeta de huevos?',
    a: 'El precio de la cubeta cambia según el tamaño del huevo y el mercado de la semana. Envíanos tu pedido por WhatsApp y te confirmamos el precio del día antes de despachar.' },
  { q: '¿Qué tamaños de huevo venden?',
    a: 'Vendemos cubetas de 30 huevos B, A, AA, Extra (EX) y Jumbo, además de huevo campesino de cáscara azul. Al por mayor también manejamos huevo decolorado y manchado.' },
  { q: '¿Cuál es el pedido mínimo al por mayor?',
    a: 'Depende de la referencia: el pack restaurante va desde 5 cubetas, el huevo B desde 10, el A y el AA desde 20, y el decolorado y el manchado desde 50 cubetas.' },
  { q: '¿Cómo hago un pedido?',
    a: `Elige tus huevos en esta página, toca "Enviar pedido por WhatsApp" y te respondemos para confirmar precio y hora de entrega. También puedes escribirnos directo al ${SITE.phoneDisplay}.` },
  { q: '¿Cuántos huevos trae una cubeta?',
    a: 'Cada cubeta trae 30 huevos.' },
]

// ─── Utilidades ──────────────────────────────────────────────────────────────

export function waLink(text: string) {
  return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`
}

export const WA_GENERAL = waLink(
  `Hola ${SITE.shortName}, quiero pedir huevos a domicilio. ¿Me ayudan con precio y disponibilidad?`,
)

export const ZONES_TEXT = { free, wholesale }
