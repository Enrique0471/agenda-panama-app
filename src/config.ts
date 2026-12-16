/**
 * De dónde descarga la app sus datos.
 *
 * Publica cada pestaña de tu hoja de Google Sheets como CSV
 * (Archivo → Compartir → Publicar en la web → pestaña → CSV) y pega aquí los enlaces,
 * o defínelos como variables EXPO_PUBLIC_* en eas.json / .env.
 *
 * Si un enlace está vacío o falla, la app usa la última copia guardada en el teléfono
 * y, si no hay ninguna, los datos de ejemplo incluidos en la app.
 */
// Un valor que no empieza con https:// (por ejemplo el texto PEGA_AQUI... de eas.json) se ignora.
const url = (v?: string) => (v && /^(https:\/\/|\/)/.test(v) ? v : '');
export const EVENTS_URL = url(process.env.EXPO_PUBLIC_EVENTS_CSV_URL);
export const PLACES_URL = url(process.env.EXPO_PUBLIC_PLACES_CSV_URL);
export const ADS_URL = url(process.env.EXPO_PUBLIC_ADS_CSV_URL);

/** Correo que aparece en "Anúnciate aquí" y "Publica tu evento". */
const mail = process.env.EXPO_PUBLIC_CONTACT_EMAIL ?? '';
export const CONTACT_EMAIL = mail.includes('@') ? mail : 'anuncios@ejemplo.com';

/** Cada cuántas tarjetas de la agenda se muestra un banner publicitario. */
export const AD_EVERY = 4;
