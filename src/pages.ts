// ─────────────────────────────────────────────────────────────────────────────
//  PÁGINAS POR MUNICIPIO (SEO local)
//  Cada ciudad tiene su propia dirección, título y contenido para que Google la
//  muestre a quien busca «huevos en Funza», «huevos al por mayor Bogotá», etc.
//  Regla: cada página debe decir algo útil y propio de esa ciudad; no copiar
//  el mismo texto cambiando solo el nombre (Google castiga eso).
//  Para enriquecerlas, agrega en `sectors` los barrios o veredas a los que llegas.
// ─────────────────────────────────────────────────────────────────────────────
import { MIN_HOGAR, MIN_MAYOR, MIN_MAYOR_BOGOTA, MIN_MAYOR_TEXT, SITE } from './site'

export type CityPage = {
  slug: string // dirección: avicolanidus.com/<slug>/
  city: string // debe coincidir con ZONES y con el mapa
  kind: 'detal' | 'mayor' // detal = domicilio para el hogar; mayor = solo negocios
  title: string // <title> (≈ 60 caracteres, la palabra «huevos» primero)
  description: string // meta descripción (≈ 155 caracteres)
  h1: string
  h1Em: string // parte del título en cursiva dorada
  lead: string
  infoTitle: string
  info: string[] // párrafos propios de la ciudad
  points: { t: string; d: string }[]
  steps?: { t: string; d: string }[] // «Cómo cotizar» (solo páginas al por mayor)
  sectors: string[] // barrios o sectores (vacío = no se muestra)
  faq: { q: string; a: string }[]
}

const a = SITE.address
const mins = `pedido mínimo de ${MIN_MAYOR_TEXT}`
const minHogar = `${MIN_HOGAR} cubetas`

/** Pasos para cotizar en una página al por mayor: mismo flujo que «Para mi negocio». */
const cotizar = (city: string, min: number): { t: string; d: string }[] => [
  {
    t: 'Elige la referencia',
    d: 'En «Para mi negocio» eliges AA, A, B, criollo, rotura, semicriollo o manchado, y cuántas cubetas necesitas.',
  },
  {
    t: 'Envíanos el pedido',
    d: `Toca el botón de WhatsApp indicando la entrega en ${city}. El pedido mínimo es de ${min} cubetas en total.`,
  },
  {
    t: 'Acordamos precio y entrega',
    d: 'Te confirmamos el precio por volumen y el día de entrega en tu negocio.',
  },
]

export const CITY_PAGES: CityPage[] = [
  {
    slug: 'huevos-a-domicilio-mosquera',
    city: 'Mosquera',
    kind: 'detal',
    title: 'Distribuidora de huevos en Mosquera a domicilio | Nidus',
    description:
      `Compra huevos en Mosquera con domicilio gratis y contraentrega, desde ${minHogar}. Cubetas de 30 huevos AA, A, B, Extra, Jumbo y criollos desde nuestra bodega.`,
    h1: 'Huevos a domicilio en',
    h1Em: 'Mosquera',
    lead: `Desde nuestra bodega en Mosquera hasta tu puerta. Domicilio gratis y contraentrega: pagas al recibir. Pedido mínimo de ${minHogar}.`,
    infoTitle: 'Comprar huevos en Mosquera',
    info: [
      `Avícola Nidus es una distribuidora de huevos con bodega propia en Mosquera, en la ${a.streetAddress}. Los huevos salen de aquí mismo hacia tu casa: no viajan desde otra ciudad.`,
      'Vendemos la cubeta de 30 huevos en todos los tamaños —B, A, AA, Extra (EX) y Jumbo— y huevos criollos de cáscara azulada. El precio del día aparece arriba, en «Pide aquí», y te lo confirmamos por WhatsApp antes de despachar.',
      `El domicilio en Mosquera es gratis y contraentrega: no pagas nada por adelantado, pagas cuando recibes tus huevos. El pedido mínimo es de ${minHogar} en total, combinando los tamaños que quieras.`,
      'Si tienes tienda, restaurante, panadería o cafetería en Mosquera, también te surtimos al por mayor con precio por volumen.',
      'Desde nuestra bodega en Mosquera llevamos huevos a domicilio gratis y contraentrega a Cuatro Esquinas, La Arboleda, Santana, Alicante, El Poblado, El Diamante y La Esperanza, y también a las veredas Balsillas, San José, San Jorge, San Francisco, Siete Trojes y Serrezuelita.',
    ],
    points: [
      { t: 'Bodega en Mosquera', d: `${a.streetAddress}. Despachamos dentro del mismo municipio.` },
      { t: 'Domicilio gratis', d: 'Sin costo de envío a cualquier parte de Mosquera.' },
      { t: 'Pago contraentrega', d: `Pagas al recibir. Pedido mínimo de ${minHogar} en total.` },
      { t: 'Horario', d: SITE.hoursText },
    ],
    sectors: [
      'Cuatro Esquinas',
      'La Arboleda',
      'Santana',
      'Alicante',
      'El Poblado',
      'El Diamante',
      'La Esperanza',
      'Balsillas',
      'San José',
      'San Jorge',
      'San Francisco',
      'Siete Trojes',
      'Serrezuelita',
    ],
    faq: [
      { q: '¿Dónde comprar huevos en Mosquera?',
        a: `En Avícola Nidus, distribuidora de huevos en Mosquera (${a.streetAddress}). Pide por WhatsApp o desde esta página y te los llevamos a domicilio gratis y contraentrega.` },
      { q: '¿Hay venta de huevos cerca de mí en Mosquera?',
        a: `Sí. La bodega de Nidus está en Mosquera (${a.streetAddress}). Haces la compra de huevos por WhatsApp y te los llevamos a tu casa sin costo.` },
      { q: '¿Cuánto cuesta el domicilio de huevos en Mosquera?',
        a: `Nada: el domicilio es gratis en todo Mosquera y contraentrega, así que pagas al recibir. El pedido mínimo es de ${minHogar} en total.` },
      { q: '¿Cuál es el precio de la cubeta de huevos en Mosquera?',
        a: 'Depende del tamaño (B, A, AA, Extra, Jumbo o criollo) y del mercado de la semana. El precio del día está en «Pide aquí» y te lo confirmamos por WhatsApp antes de despachar.' },
      { q: '¿En qué horario venden huevos en Mosquera?',
        a: `Atendemos ${SITE.hoursText.charAt(0).toLowerCase() + SITE.hoursText.slice(1)}. Al confirmar tu pedido por WhatsApp acordamos la hora de entrega.` },
      { q: '¿Venden huevos al por mayor en Mosquera?',
        a: `Sí. En «Para mi negocio» cotizas por volumen: ${mins}.` },
      { q: '¿Dónde comprar cubetas de huevos en Mosquera?',
        a: `En Avícola Nidus, desde nuestra bodega en Mosquera (${a.streetAddress}). Eliges el tamaño y la cantidad aquí, nos escribes por WhatsApp y te llevamos la cubeta a tu casa con domicilio gratis y contraentrega.` },
      { q: '¿Cuánto cuesta una cubeta de huevos AA en Mosquera?',
        a: 'El precio del día aparece en «Pide aquí» según el tamaño. Te lo confirmamos por WhatsApp antes de despachar, y el domicilio en Mosquera es gratis y contraentrega.' },
      { q: '¿Hay distribuidora de huevos en Mosquera?',
        a: `Sí. Avícola Nidus tiene bodega propia en Mosquera (${a.streetAddress}) y atiende a hogares y negocios.` },
      { q: '¿Hay distribuidora de huevos cerca de mí en Mosquera?',
        a: `Sí. Nuestra bodega está en Mosquera (${a.streetAddress}). Pides por WhatsApp o desde esta página y te llevamos los huevos a casa con domicilio gratis y contraentrega.` },
      { q: '¿Qué es el huevo AA?',
        a: 'Es un tamaño mediano-grande, ideal para la cocina diaria y para hornear. Lo puedes pedir en cubetas de 30 desde «Pide aquí».' },
      { q: '¿Cuántos huevos trae una cubeta de huevos?',
        a: 'Cada cubeta trae 30 huevos. Eliges el tamaño (B, A, AA, Extra, Jumbo o criollo) y la cantidad en «Pide aquí».' },
    ],
  },
  {
    slug: 'huevos-a-domicilio-funza',
    city: 'Funza',
    kind: 'detal',
    title: 'Huevos en Funza a domicilio gratis y contraentrega | Nidus',
    description:
      `Compra huevos en Funza sin salir de casa: domicilio gratis y contraentrega, desde ${minHogar}. Cubetas de 30 huevos AA, A, B, Extra, Jumbo y criollos.`,
    h1: 'Huevos a domicilio en',
    h1Em: 'Funza',
    lead: `Llevamos huevos frescos a tu casa en Funza desde Mosquera, el municipio vecino. Domicilio gratis y contraentrega, desde ${minHogar}.`,
    infoTitle: 'Comprar huevos en Funza',
    info: [
      'Somos una distribuidora de huevos con bodega en Mosquera, municipio vecino de Funza, así que el recorrido hasta tu casa es corto y el huevo llega fresco.',
      'Pide la cubeta de 30 huevos del tamaño que prefieras —B, A, AA, Extra (EX) o Jumbo— o huevos criollos de cáscara azulada. El domicilio a Funza es gratis y contraentrega: pagas al recibir. El pedido mínimo es de ' + minHogar + ' en total.',
      'Llevamos huevos a domicilio en Funza, en barrios como Ciudad Jardín, Renacer, La Fortuna, Senderos, Nueva Gerona y Altos de Gualí, y en sectores como La Florida, El Cocli, El Papayo, San Antonio Los Pinos y Tienda Nueva.',
      'Para negocios de Funza (tiendas, restaurantes, panaderías) hacemos venta de huevos al por mayor con precio por volumen.',
    ],
    points: [
      { t: 'Domicilio gratis', d: `Sin costo de envío a Funza, desde ${minHogar}.` },
      { t: 'Pago contraentrega', d: 'No pagas nada por adelantado: pagas al recibir.' },
      { t: 'Al lado de Funza', d: 'Despachamos desde nuestra bodega en Mosquera, el municipio vecino.' },
      { t: 'Todos los tamaños', d: 'B, A, AA, Extra, Jumbo y criollo, en cubetas de 30.' },
      { t: 'Horario', d: SITE.hoursText },
    ],
    sectors: [
      'Ciudad Jardín',
      'Renacer',
      'La Fortuna',
      'Senderos',
      'Nueva Gerona',
      'Altos de Gualí',
      'La Florida',
      'El Cocli',
      'El Papayo',
      'San Antonio Los Pinos',
      'Tienda Nueva',
    ],
    faq: [
      { q: '¿Dónde comprar huevos en Funza?',
        a: 'Con Avícola Nidus haces la compra de huevos sin salir de casa: los eliges aquí, nos escribes por WhatsApp y te los llevamos a Funza con domicilio gratis y contraentrega.' },
      { q: '¿Dónde encuentro huevos cerca de mí en Funza?',
        a: 'No tienes que salir a buscarlos: la bodega está en Mosquera, el municipio vecino, y te llevamos los huevos hasta tu casa en Funza con domicilio gratis y contraentrega.' },
      { q: '¿El domicilio de huevos a Funza tiene costo?',
        a: `No. El domicilio a Funza es gratis y contraentrega: pagas al recibir. El pedido mínimo es de ${minHogar} en total.` },
      { q: '¿Qué huevos puedo pedir en Funza?',
        a: 'Cubetas de 30 huevos B, A, AA, Extra (EX) y Jumbo, además de huevo criollo de cáscara azulada.' },
      { q: '¿Cuánto vale la cubeta de huevos en Funza?',
        a: 'El mismo precio que en Mosquera, porque el domicilio es gratis. Lo ves en «Pide aquí» según el tamaño y te lo confirmamos por WhatsApp.' },
      { q: '¿Venden huevos al por mayor en Funza?',
        a: `Sí, para negocios de Funza: ${mins}. Cotiza en «Para mi negocio».` },
      { q: '¿Hay distribuidora de huevos en Funza?',
        a: 'Sí. Nuestra bodega está en Mosquera, municipio vecino, y desde allí llevamos huevos a domicilio a Funza gratis y contraentrega, desde ' + minHogar + '.' },
      { q: '¿Cuánto cuesta una cubeta de huevos AA en Funza?',
        a: 'Es el mismo precio que en Mosquera, porque el domicilio es gratis. El precio del día está en «Pide aquí» y te lo confirmamos por WhatsApp.' },
    ],
  },
  {
    slug: 'huevos-al-por-mayor-madrid',
    city: 'Madrid',
    kind: 'mayor',
    title: 'Distribuidora de huevos al por mayor en Madrid, Cundinamarca | Nidus',
    description:
      'Compra y venta de huevos frescos en Madrid, Cundinamarca. Cubeta de huevos de 30 para tiendas, restaurantes y panaderías. Huevos al por mayor AA, A, B, criollos y de rotura. Cotiza por WhatsApp.',
    h1: 'Huevos al por mayor en',
    h1Em: 'Madrid',
    lead: 'Surtimos tiendas, restaurantes y panaderías de Madrid, Cundinamarca, con huevo por cubetas desde nuestra bodega en Mosquera.',
    infoTitle: 'Distribuidora de huevos para negocios en Madrid',
    info: [
      'Madrid limita con Mosquera, donde está nuestra bodega. Desde allí hacemos venta de huevos al por mayor para negocios del municipio, con fecha de entrega acordada contigo.',
      `Somos distribuidora de huevos al por mayor en Madrid: compra de huevos y venta de huevos por cubeta de 30, con huevos frescos AA, A, B, criollos y de rotura. Manejamos un ${mins}. El precio de cada cubeta es por volumen y te lo confirmamos por WhatsApp.`,
      'Si buscas huevos cerca de ti para tu negocio en Madrid, escríbenos: te cotizamos la cubeta de 30 y acordamos la entrega a tu local.',
      'Somos también proveedor de huevos al por mayor para tiendas, restaurantes y panaderías de Madrid, con cubetas de 30 en la referencia que necesites.',
      'Hacemos venta de huevos al por mayor para Madrid y sus alrededores, con la fecha de entrega acordada contigo. Vendemos huevo al por mayor en cubetas de 30 para tu negocio.',
      'En Madrid atendemos solo pedidos al por mayor; el domicilio para el hogar es en Mosquera y Funza.',
      'Atendemos negocios en Madrid, Cundinamarca, en zonas como San Pablo, El Triunfo, Lorena, Serrezuela y La Virgen, y en las veredas Los Árboles, Carrasquillita, Valle del Abra y Santa Cruz. Si tu tienda, restaurante o panadería está en alguno de estos sectores, cotiza tu cubeta de 30 por WhatsApp.',
    ],
    points: [
      { t: 'Precio por volumen', d: 'El precio depende de la cantidad. Cotiza sin compromiso.' },
      { t: 'Mezcla referencias', d: 'Completa 30 cubetas con una sola referencia o con varias.' },
      { t: 'Precio especial', d: 'Huevo semicriollo y manchado para preparaciones.' },
      { t: 'Entrega acordada', d: 'Definimos contigo el día de entrega en Madrid.' },
    ],
    steps: cotizar('Madrid', MIN_MAYOR),
    sectors: [
      'San Pablo',
      'El Triunfo',
      'Lorena',
      'Serrezuela',
      'La Virgen',
      'Los Árboles',
      'Carrasquillita',
      'Valle del Abra',
      'Santa Cruz',
    ],
    faq: [
      { q: '¿Venden huevos al por mayor en Madrid, Cundinamarca?',
        a: 'Sí. Despachamos huevo por cubetas a negocios de Madrid desde nuestra bodega en Mosquera, el municipio vecino.' },
      { q: '¿Dónde comprar huevos cerca de mí al por mayor en Madrid?',
        a: 'La bodega de Nidus está en Mosquera, el municipio vecino. Haces la compra de huevos por WhatsApp y te los llevamos hasta tu negocio en Madrid.' },
      { q: '¿Cuál es el pedido mínimo de huevos al por mayor?',
        a: `Es un ${mins}. Por ejemplo: 20 cubetas de AA y 10 de A.` },
      { q: '¿Hacen domicilio de huevos para el hogar en Madrid?',
        a: 'No. En Madrid solo atendemos pedidos al por mayor. El domicilio para el hogar (gratis, contraentrega y con huevos criollos disponibles) es en Mosquera y Funza.' },
      { q: '¿Qué es el huevo semicriollo y el manchado?',
        a: 'Es huevo surtido entre A, AA, EX y Jumbo, a precio especial, pensado para negocios que usan mucho huevo en preparaciones.' },
      { q: '¿Dónde comprar huevos al por mayor en Madrid, Cundinamarca?',
        a: 'En Avícola Nidus, desde nuestra bodega en Mosquera. Cotizas por WhatsApp o desde «Para mi negocio», eliges Madrid como lugar de entrega y acordamos la fecha.' },
      { q: '¿Cuánto cuesta la cubeta de huevos al por mayor en Madrid?',
        a: 'El precio es por volumen: cuantas más cubetas pidas, mejor precio. Lo cotizamos por WhatsApp según la referencia y la cantidad.' },
      { q: '¿Cuál es el precio de huevos al por mayor para negocio en Madrid?',
        a: 'El precio depende de la referencia y de la cantidad. Cotiza por WhatsApp o desde «Para mi negocio» y te respondemos con el precio por volumen.' },
      { q: '¿Cómo cotizo huevos al por mayor para mi negocio en Madrid?',
        a: 'Elige la referencia y la cantidad en «Para mi negocio», selecciona Madrid como lugar de entrega y toca el botón de WhatsApp. Te respondemos con precio por volumen y fecha de entrega.' },
    ],
  },
  {
    slug: 'huevos-al-por-mayor-bogota',
    city: 'Bogotá',
    kind: 'mayor',
    title: 'Distribuidora de huevos al por mayor en Bogotá para negocios | Nidus',
    description:
      'Compra y venta de huevos frescos en Bogotá por cubeta de 30 para restaurantes, panaderías y tiendas. Huevos al por mayor AA, A, B, criollos y de rotura desde Mosquera. Cotiza por WhatsApp.',
    h1: 'Huevos al por mayor en',
    h1Em: 'Bogotá',
    lead: 'Proveedor de huevo por cubetas para restaurantes, panaderías, cafeterías y tiendas de Bogotá, desde Mosquera, al occidente de la ciudad.',
    infoTitle: 'Proveedor de huevos para negocios en Bogotá',
    info: [
      'Nuestra bodega está en Mosquera, a pocos minutos de Bogotá por el occidente de la ciudad. Desde allí hacemos venta de huevos al por mayor a negocios de la ciudad, en la fecha que acordemos.',
      'Para cocinas con alto consumo manejamos el huevo de rotura (surtido A, AA, EX o Jumbo), el huevo AA y huevo semicriollo o manchado a precio especial.',
      `Somos distribuidora de huevos al por mayor para Bogotá: compra de huevos y venta de huevos por cubeta de 30, con huevos frescos AA, A, B, criollos y de rotura. En Bogotá el pedido mínimo es de 60 cubetas en total, de una sola referencia o combinando varias. Vendemos huevo al por mayor en cubetas de 30 para tu negocio en Bogotá, con precio por volumen y entrega acordada.`,
      'Si buscas huevos cerca de ti para tu negocio en Bogotá, escríbenos por WhatsApp: cotizamos por volumen y acordamos la entrega a tu local.',
      'Entregamos a negocios en las 20 localidades de Bogotá, como Usaquén, Chapinero, Suba, Kennedy, Fontibón, Engativá y Puente Aranda. Cotiza tu pedido por WhatsApp y acordamos el día de entrega.',
    ],
    points: [
      { t: 'Para tu negocio', d: 'Restaurantes, panaderías, cafeterías, tiendas y supermercados.' },
      { t: 'Mínimo 60 cubetas', d: 'Puedes combinar AA, A, B y las demás referencias.' },
      { t: 'Precio por volumen', d: 'Cotización por WhatsApp según cantidad y referencia.' },
      { t: 'Entrega acordada', d: 'Definimos contigo el día de entrega en Bogotá.' },
    ],
    steps: cotizar('Bogotá', MIN_MAYOR_BOGOTA),
    sectors: [
      'Usaquén',
      'Chapinero',
      'Santa Fe',
      'San Cristóbal',
      'Usme',
      'Tunjuelito',
      'Bosa',
      'Kennedy',
      'Fontibón',
      'Engativá',
      'Suba',
      'Barrios Unidos',
      'Teusaquillo',
      'Los Mártires',
      'Antonio Nariño',
      'Puente Aranda',
      'La Candelaria',
      'Rafael Uribe Uribe',
      'Ciudad Bolívar',
      'Sumapaz',
    ],
    faq: [
      { q: '¿Hay un proveedor de huevos cerca de mí para mi negocio en Bogotá?',
        a: 'Sí. Somos una distribuidora de huevos con bodega en Mosquera, al lado de Bogotá, y llevamos pedidos al por mayor a restaurantes, panaderías, cafeterías y tiendas de la ciudad.' },
      { q: '¿Cómo es la compra de huevos para negocio en Bogotá?',
        a: 'Eliges la referencia y la cantidad, cotizas por WhatsApp y te llevamos los huevos desde nuestra bodega en Mosquera, al occidente de Bogotá, en la fecha que acordemos.' },
      { q: '¿Cuál es el mínimo para comprar huevos al por mayor en Bogotá?',
        a: 'En Bogotá el pedido mínimo es de 60 cubetas en total. No tienen que ser de la misma referencia: por ejemplo, 40 de AA y 20 de A.' },
      { q: '¿Cuánto cuesta la cubeta de huevos al por mayor?',
        a: 'El precio es por volumen y cambia con el mercado. Elige la referencia y la cantidad en «Para mi negocio» y te enviamos la cotización por WhatsApp.' },
      { q: '¿Hacen domicilio de huevos para el hogar en Bogotá?',
        a: 'No. En Bogotá solo atendemos pedidos al por mayor. El domicilio para el hogar (gratis, contraentrega y con huevos criollos disponibles) es en Mosquera y Funza.' },
      { q: '¿Dónde comprar huevos al por mayor en Bogotá?',
        a: 'Desde nuestra bodega en Mosquera, al occidente de Bogotá. Cotizas por WhatsApp, pides en cubetas de 30 (mínimo 60 en total) y acordamos la entrega a tu negocio.' },
      { q: '¿Hay proveedor de huevos al por mayor en Bogotá?',
        a: 'Sí. Somos proveedor de huevos al por mayor para restaurantes, panaderías, cafeterías y tiendas de Bogotá, con precio por volumen.' },
      { q: '¿Cuál es el precio de huevos al por mayor para negocio en Bogotá?',
        a: 'El precio es por volumen y depende de la referencia y la cantidad. Elige en «Para mi negocio» y te enviamos la cotización por WhatsApp.' },
      { q: '¿Qué huevo conviene para un restaurante o panadería?',
        a: 'El huevo de rotura (surtido A, AA, EX o Jumbo), o huevo semicriollo y manchado a precio especial para preparaciones.' },
    ],
  },
]

/** Página de ciudad para una ruta (o null si es la página principal). */
export function cityPageFor(pathname: string): CityPage | null {
  const slug = pathname.replace(/^\/+|\/+$/g, '')
  return CITY_PAGES.find((p) => p.slug === slug) ?? null
}

export const cityUrl = (p: CityPage) => `/${p.slug}/`
