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
  // WhatsApp «Para mi hogar» y botón flotante (pedidos al detal)
  whatsappHogar: '573223834678', // con indicativo 57, sin espacios ni +
  whatsappHogarDisplay: '322 383 4678',
  // WhatsApp «Para mi negocio» (pedidos al por mayor) y llamadas
  whatsapp: '573102166781',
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
  instagram: 'https://www.instagram.com/distribuidoranidus',
  facebook: '',
  tiktok: 'https://www.tiktok.com/@distribuidoranidus',
}

// Zonas de entrega
export const ZONES = {
  free: ['Mosquera', 'Funza'], // domicilio gratis y contraentrega, desde MIN_HOGAR cubetas
  wholesale: ['Madrid', 'Bogotá'], // solo pedidos al por mayor
}

// Pedido mínimo para el hogar (domicilio): se cuenta el total de cubetas del pedido.
// El cliente puede agregar de a una (o las que quiera) hasta completarlo.
export const MIN_HOGAR = 3
// Domicilio para el hogar: se paga al recibir.
export const DOMICILIO_TEXT = 'Domicilio gratis y contraentrega'

// Pedido mínimo al por mayor: se cuenta el total de cubetas del pedido,
// sumando las referencias que quiera el cliente (una sola o varias).
export const MIN_MAYOR = 30
export const MIN_MAYOR_BOGOTA = 60
export const wholesaleMin = (zone: string) => (zone === 'Bogotá' ? MIN_MAYOR_BOGOTA : MIN_MAYOR)
export const MIN_MAYOR_TEXT = `${MIN_MAYOR} cubetas en total (${MIN_MAYOR_BOGOTA} en Bogotá), de una sola referencia o combinando varias`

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
  { id: 'criollo', short: 'Criollo', name: 'Huevo criollo', size: 'Grande', sizeRank: 4, shell: 'blue', badge: 'Especial',
    desc: 'Huevo criollo de cáscara azulada, para un desayuno diferente.' },
]

export const WHOLESALE: Product[] = [
  { id: 'b', short: 'B', name: 'Huevo B', size: 'Pequeño', sizeRank: 1,
    desc: 'Para cocinas con producción constante.' },
  { id: 'a', short: 'A', name: 'Huevo A', size: 'Mediano', sizeRank: 2,
    desc: 'Para tiendas y distribuidores de alto volumen.' },
  { id: 'aa', short: 'AA', name: 'Huevo AA', size: 'Mediano-grande', sizeRank: 3, badge: 'Más vendido',
    desc: 'El más vendido en tiendas y supermercados.' },
  { id: 'pack', short: 'Rotura', name: 'Huevo de rotura', size: 'Surtido A, AA, EX o Jumbo', sizeRank: 3,
    desc: 'Pensado para restaurantes, panaderías y cafeterías.' },
  { id: 'semicriollo', short: 'Semicriollo', name: 'Huevo semicriollo', size: 'Surtido A, AA, EX y Jumbo', sizeRank: 3, badge: 'Precio especial',
    desc: 'Cubetas sin pesar, a precio especial.' },
  { id: 'manchado', short: 'Manchado', name: 'Huevo manchado', size: 'Surtido A, AA, EX y Jumbo', sizeRank: 3, badge: 'Precio especial',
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
    a: `Sí. Llevamos huevos a domicilio a todo Mosquera, hasta la puerta de tu casa. El domicilio es gratis y contraentrega: pagas al recibir. El pedido mínimo es de ${MIN_HOGAR} cubetas en total, combinando los tamaños que quieras.` },
  { q: '¿Tienen domicilio de huevos en Funza?',
    a: `Sí, también entregamos en todo Funza con domicilio gratis y contraentrega, desde ${MIN_HOGAR} cubetas en total.` },
  { q: '¿El domicilio es contraentrega?',
    a: `Sí. En ${free} el domicilio es gratis y contraentrega: no pagas nada por adelantado, pagas cuando recibes tus huevos.` },
  { q: '¿Cuál es el pedido mínimo para domicilio?',
    a: `Para el hogar el pedido mínimo es de ${MIN_HOGAR} cubetas en total. Puedes agregarlas de a una y combinar tamaños: por ejemplo, 2 de AA y 1 de criollo.` },
  { q: '¿Dónde comprar huevos cerca de mí?',
    a: `Si estás en ${free}, te llevamos los huevos hasta tu casa con domicilio gratis y contraentrega desde nuestra bodega en Mosquera. Si tienes un negocio en ${wholesale}, hacemos venta de huevos al por mayor.` },
  { q: `¿Envían huevos a ${wholesale}?`,
    a: `Sí, para pedidos al por mayor enviamos a ${wholesale}. Escríbenos por WhatsApp con la cantidad de cubetas y te confirmamos precio y fecha de entrega.` },
  { q: '¿Cuánto vale la cubeta de huevos?',
    a: 'El precio de cada cubeta para el hogar aparece en «Pide aquí» y cambia según el tamaño del huevo y el mercado de la semana. Al por mayor el precio depende del volumen. Siempre te confirmamos el valor por WhatsApp antes de despachar.' },
  { q: '¿Qué tamaños de huevo venden?',
    a: 'Vendemos cubetas de 30 huevos B, A, AA, Extra (EX) y Jumbo, además de huevos criollos de cáscara azulada. Al por mayor también manejamos huevo semicriollo y manchado.' },
  { q: '¿Cuál es el pedido mínimo al por mayor?',
    a: `El pedido mínimo es de ${MIN_MAYOR_TEXT}. Por ejemplo: 20 cubetas de AA y 10 de A.` },
  { q: '¿Cómo hago la compra de huevos a domicilio?',
    a: `Elige tus huevos en «Pide aquí» (para tu hogar o para tu negocio), toca el botón de WhatsApp y te respondemos para confirmar precio y hora de entrega. También puedes escribirnos directo al ${SITE.whatsappHogarDisplay}.` },
  { q: '¿Cuántos huevos trae una cubeta?',
    a: 'Cada cubeta trae 30 huevos.' },
]

// ─── Utilidades ──────────────────────────────────────────────────────────────

/** Enlace de WhatsApp. «hogar» va al número de pedidos al detal; «negocio», al de mayoristas. */
export function waLink(text: string, line: 'hogar' | 'negocio' = 'hogar') {
  const number = line === 'negocio' ? SITE.whatsapp : SITE.whatsappHogar
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`
}

export const WA_GENERAL = waLink(
  [
    `*MENSAJE DESDE LA PÁGINA WEB*\n${SITE.url.replace('https://', '')}`,
    `Hola ${SITE.shortName}, quiero pedir huevos a domicilio.`,
    '*MI PEDIDO*\n- Tipo de huevo: \n- Cantidad de cubetas: ',
    '*DATOS DE ENTREGA*\n- Municipio y barrio: \n- Nombre: ',
    '*Por favor confírmenme:*\n1. Precio total\n2. Si hay disponibilidad\n3. Hora de entrega',
    '¡Gracias!',
  ].join('\n\n'),
)

export const ZONES_TEXT = { free, wholesale }
