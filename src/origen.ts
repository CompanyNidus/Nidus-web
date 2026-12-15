// Origen de la visita: si el cliente llega desde Google Maps con
// «?origen=maps» en el enlace de la web, el mensaje de pedido por WhatsApp lo dice.
// Se guarda solo en esta pestaña (sessionStorage) y solo se lee al enviar el pedido,
// así no cambia el HTML pre-renderizado.

const KEY = 'nidus-origen'

/** Llamar una vez al cargar la página (solo en el navegador). */
export function captureOrigen() {
  try {
    const o = new URLSearchParams(window.location.search).get('origen')
    if (o === 'maps') window.sessionStorage.setItem(KEY, 'maps')
  } catch {
    // Sin sessionStorage (modo privado estricto): simplemente no se marca el origen.
  }
}

/** true si esta visita vino desde Google Maps. */
export function vienePorMaps(): boolean {
  if (typeof window === 'undefined') return false
  try {
    return window.sessionStorage.getItem(KEY) === 'maps'
  } catch {
    return false
  }
}
