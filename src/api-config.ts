// ─────────────────────────────────────────────────────────────────────────────
//  BASE DE DATOS (Hostinger)
//  Aquí se guardan los precios y promociones que se editan en el panel de
//  administrador (admin.avicolanidus.com).
//
//  Esta dirección no es secreta: leer los precios es público y cambiarlos exige
//  iniciar sesión. Las claves de la base de datos viven solo en el servidor.
// ─────────────────────────────────────────────────────────────────────────────

// En desarrollo se puede apuntar a un servidor de prueba con VITE_API_URL (ver scripts/mock-api.mjs).
export const API_URL: string = (import.meta.env.VITE_API_URL as string | undefined) ?? 'https://admin.avicolanidus.com/api/'
