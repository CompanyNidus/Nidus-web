// Promociones por cantidad: la página lee el texto que se escribe en el panel
// («2 cubetas x 30.000») y calcula el total con ese precio.
//
// Formas que entiende, por ejemplo:
//   2 cubetas x 30.000     2 cubetas por $30.000     2x30000
//   Lleva 3 por 45 mil     2 cubetas a 15.000 c/u
// Si el texto no dice cantidad y precio («¡Oferta de la semana!»), el total no cambia.

export type Deal = { qty: number; total: number }

const DEAL =
  /(\d{1,3})(?![\d.,])[^\d$]{0,30}?(?:(?:x|×|=|:|\bpor\b|\ba\b|\ben\b)\s*(?:tan\s+)?(?:s[oó]lo\s+)?\$?|\$)\s*(\d{1,3}(?:[.,' ]\d{3})+|\d+)(\s*(?:mil\b|k\b))?(\s*(?:pesos\s*)?(?:c\s*\/\s*u\b|cada\s+una?\b))?/g

/** Busca en el texto «tantas cubetas por tanto dinero». `unit` es el precio de una cubeta. */
export function parseDeal(text: string, unit: number): Deal | null {
  for (const m of text.toLowerCase().replace(/\s+/g, ' ').matchAll(DEAL)) {
    const qty = Number(m[1])
    let total = Number(m[2].replace(/\D/g, ''))
    if (m[3]) total *= 1000
    if (m[4]) total *= qty // precio «cada una»
    // Solo si de verdad es un descuento creíble: así un número suelto del texto
    // (por ejemplo «30 huevos») nunca cambia los precios por error.
    if (qty >= 2 && total < unit * qty && total >= unit * qty * 0.5) return { qty, total }
  }
  return null
}

/** Total de `n` cubetas: los grupos completos van al precio de la promoción y las que sobran, al normal. */
export function lineTotal(unit: number, n: number, deal: Deal | null) {
  if (!deal) return unit * n
  return Math.floor(n / deal.qty) * deal.total + (n % deal.qty) * unit
}
