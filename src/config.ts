/**
 * De dónde descarga la app sus datos.
 *
 * Por defecto lee los archivos de la carpeta `datos/` de este repositorio en GitHub
 * (el repositorio debe ser público para que los teléfonos puedan leerlos).
 * La actualización automática edita esos archivos; también puedes editarlos tú en github.com.
 *
 * Para usar otra fuente (por ejemplo una hoja de Google Sheets publicada como CSV),
 * define las variables EXPO_PUBLIC_* en eas.json o en .env.
 *
 * Si la descarga falla, la app usa la última copia guardada en el teléfono
 * y, si no hay ninguna, los datos incluidos en la app.
 */
const RAW = 'https://raw.githubusercontent.com/Enrique0471/agenda-panama-app/main/datos/';

// Un valor que no empieza con https:// o / (por ejemplo un texto PEGA_AQUI...) se ignora.
const url = (v: string | undefined, fallback: string) => (v && /^(https:\/\/|\.?\/)/.test(v) ? v : fallback);
export const EVENTS_URL = url(process.env.EXPO_PUBLIC_EVENTS_CSV_URL, RAW + 'eventos.csv');
export const PLACES_URL = url(process.env.EXPO_PUBLIC_PLACES_CSV_URL, RAW + 'lugares.csv');
export const ADS_URL = url(process.env.EXPO_PUBLIC_ADS_CSV_URL, RAW + 'anuncios.csv');

/** Carpeta con las imágenes de fondo de las tarjetas (datos/img/fondos/<nombre>.jpg). */
export const BG_BASE = url(process.env.EXPO_PUBLIC_BG_BASE_URL, RAW + 'img/fondos/');

/** Correo que aparece en "Anúnciate aquí" y "Publica tu evento". */
const mail = process.env.EXPO_PUBLIC_CONTACT_EMAIL ?? '';
export const CONTACT_EMAIL = mail.includes('@') ? mail : 'enriquerivera@hotmail.com';

/** Página de la política de privacidad (GitHub Pages de la carpeta docs/). */
export const CREDITS_URL = 'https://enrique0471.github.io/agenda-panama-app/creditos.html';
export const PRIVACY_URL = url(process.env.EXPO_PUBLIC_PRIVACY_URL, 'https://enrique0471.github.io/agenda-panama-app/privacidad.html');

/**
 * Estadísticas anónimas (PostHog). Sin clave, la app no envía nada.
 * Crea un proyecto gratis en posthog.com y copia su "Project API key" (empieza por phc_).
 */
// Clave pública del proyecto de PostHog (no es secreta: va dentro de la app).
// Está aquí también para que las actualizaciones por internet (EAS Update) la conserven.
const PH_DEFAULT = 'phc_nvard3o8hGt6vZ3AHbETrgmqCtcUToH4G3WocCBipCnG';
export const POSTHOG_KEY = process.env.EXPO_PUBLIC_POSTHOG_KEY || PH_DEFAULT;
export const POSTHOG_HOST = url(process.env.EXPO_PUBLIC_POSTHOG_HOST, 'https://us.i.posthog.com');

/** Cada cuántas tarjetas de la agenda se muestra un banner publicitario. */
export const AD_EVERY = 4;
