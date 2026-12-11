// ─────────────────────────────────────────────────────────────────────────────
//  CONEXIÓN CON LA BASE DE DATOS (Firebase)
//  Aquí se guardan los precios y promociones que se editan en el panel de
//  administrador (avicolanidus.com/admin-nidus/).
//
//  Estos dos datos NO son secretos: Firebase los usa para identificar el
//  proyecto. Quién puede modificar los precios lo deciden las reglas de
//  seguridad de Firestore (solo el correo del administrador).
//  Mientras estén vacíos, la página funciona igual, sin precios publicados.
// ─────────────────────────────────────────────────────────────────────────────

export const FIREBASE = {
  apiKey: '',
  projectId: '',
}

export const firebaseReady = () => Boolean(FIREBASE.apiKey && FIREBASE.projectId)
