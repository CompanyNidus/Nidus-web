// Mensaje de pedido que llega por WhatsApp (a los dos números).
// Siempre en el mismo orden, para que se lea y se responda fácil:
//   de dónde viene → productos → resumen → entrega → qué hay que confirmar
// WhatsApp muestra en negrita lo que va entre *asteriscos* y como lista las líneas con «- ».
import { money } from '@/data/catalog'
import { parseDeal } from '@/data/promos'
import { SITE, ZONES } from '@/site'
import { vienePorMaps } from '@/origen'

export type Item = {
  name: string
  /** Cantidad de cubetas */
  n: number
  /** Valor con la promoción aplicada (solo al detal y con precio publicado) */
  cost?: { unit: number; full: number; total: number; saving: number } | null
  /** Texto de la promoción activa */
  promo?: string
}

type Order = {
  retail: Item[]
  wholesale: Item[]
  zone: string
  address?: string
  name?: string
}

const trays = (n: number) => `${n} ${n === 1 ? 'cubeta' : 'cubetas'}`
const eggs = (n: number) => `${(n * 30).toLocaleString('es-CO')} huevos`

function itemBlock({ name, n, cost, promo }: Item, i: number, business: boolean) {
  const rows = [`*${i}. ${name}*`, `- Cantidad: ${trays(n)} (${eggs(n)})`]
  if (!business) {
    if (!cost) rows.push('- Valor: por confirmar')
    else if (cost.saving) rows.push(`- Valor: *${money(cost.total)}* (antes ${money(cost.full)})`)
    else rows.push(`- Valor: *${money(cost.total)}*${n > 1 ? ` (${money(cost.unit)} por cubeta)` : ''}`)
    // La promoción se nombra si ya se descontó, o si es un aviso que hay que revisar a mano.
    const text = promo?.trim()
    if (text && (!cost || cost.saving || !parseDeal(text, cost.unit))) rows.push(`- Promoción: ${text}`)
  }
  return rows.join('\n')
}

export function orderMessage({ retail, wholesale, zone, address = '', name = '' }: Order) {
  const business = wholesale.length > 0
  const all = [...retail, ...wholesale]
  const count = all.reduce((a, x) => a + x.n, 0)
  const priced = !business && retail.length > 0 && retail.every((x) => x.cost)
  const total = retail.reduce((a, x) => a + (x.cost?.total ?? 0), 0)
  const saving = retail.reduce((a, x) => a + (x.cost?.saving ?? 0), 0)
  const mixed = business && retail.length > 0

  let i = 0
  const products = mixed
    ? [
        '*PRODUCTOS AL DETAL*',
        ...retail.map((x) => itemBlock(x, ++i, false)),
        '*PRODUCTOS AL POR MAYOR*',
        ...wholesale.map((x) => itemBlock(x, ++i, true)),
      ]
    : ['*PRODUCTOS*', ...all.map((x) => itemBlock(x, ++i, business))]

  const summary = ['*RESUMEN*', `- Total: ${trays(count)} (${eggs(count)})`]
  summary.push(`- Domicilio: ${ZONES.free.includes(zone) ? (business ? 'gratis' : '*gratis y contraentrega* (pago al recibir)') : 'por acordar'}`)
  if (priced && saving) summary.push(`- Ahorro por promoción: ${money(saving)}`)
  summary.push(
    priced ? `- *TOTAL A PAGAR: ${money(total)}*` : `- *Precio: ${business ? 'por volumen, ' : ''}por confirmar*`,
  )

  const confirm = [
    ...(priced ? [] : [business ? 'Precio por volumen' : 'Precio total']),
    'Si hay disponibilidad',
    business ? 'Día y hora de entrega' : 'Hora de entrega',
  ]

  const maps = vienePorMaps()
  return [
    `*PEDIDO DESDE LA PÁGINA WEB*\n${SITE.url.replace('https://', '')} · ${business ? 'Para mi negocio (al por mayor)' : 'Para mi hogar'}${maps ? ' · desde Google Maps' : ''}`,
    `Hola ${SITE.shortName}, ${maps ? 'vengo de Google Maps 🗺️ y ' : ''}quiero ${business ? 'cotizar' : 'hacer'} este pedido:`,
    ...products,
    summary.join('\n'),
    ['*DATOS DE ENTREGA*', `- Municipio: ${zone || 'por definir'}`, `- Dirección o barrio: ${address.trim()}`, `- Nombre: ${name.trim()}`].join('\n'),
    ['*Por favor confírmenme:*', ...confirm.map((t, n) => `${n + 1}. ${t}`)].join('\n'),
    '¡Gracias!',
  ].join('\n\n')
}

/** Consulta por un producto agotado. */
export function soldOutMessage(product: string, business: boolean) {
  return [
    `*CONSULTA DESDE LA PÁGINA WEB*\n${SITE.url.replace('https://', '')} · ${business ? 'Para mi negocio (al por mayor)' : 'Para mi hogar'}`,
    `Hola ${SITE.shortName}, vi que el *${product}* aparece agotado por el momento.`,
    '*Quisiera saber:*\n1. ¿Cuándo vuelve a estar disponible?\n2. ¿Qué otra opción me recomiendan?',
    '¡Gracias!',
  ].join('\n\n')
}
