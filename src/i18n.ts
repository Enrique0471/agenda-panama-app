import type { Category, Lang } from './types';

export const CATS: Record<Category, [string, string]> = {
  navidad: ['Navidad', 'Christmas'], cultura: ['Cultura', 'Culture'], musica: ['Música', 'Music'],
  gastronomia: ['Gastronomía', 'Food'], naturaleza: ['Naturaleza', 'Nature'], familia: ['Familia', 'Family'],
  deporte: ['Deporte', 'Sports'], tour: ['Tours', 'Tours'], feriado: ['Feriado', 'Holiday'], religion: ['Religión', 'Religion'], congresos: ['Congresos y expos', 'Conventions & expos'], otro: ['Otro', 'Other'],
};

/** Ícono de cada categoría en los filtros. */
export const CAT_ICON: Record<Category, string> = {
  navidad: '🎄', cultura: '🎭', musica: '🎵', gastronomia: '🍴', naturaleza: '🌿', familia: '👨‍👩‍👧', deporte: '⚽',
  tour: '🧭', feriado: '🇵🇦', religion: '⛪', congresos: '🎤', otro: '✨',
};

export const ZONES = [
  'Toda la ciudad', 'Casco Antiguo', 'Cinta Costera', 'Calzada de Amador', 'Canal / Miraflores', 'Ancón',
  'Panamá Viejo', 'Ciudad del Saber', 'Obarrio / Bella Vista', 'Costa del Este', 'San Francisco', 'Provincias',
];

const es = {
  title: 'Qué hacer en Panamá 🇵🇦', titleA: 'Qué hacer en', titleB: 'Panamá', lead: 'Eventos y lugares de la ciudad de Panamá',
  search: 'Buscar actividad o lugar', agenda: 'Agenda', places: 'Lugares', saved: 'Guardados',
  all: 'Todo', today: 'Hoy', weekend: 'Fin de semana', week: '7 días', month: 'Este mes',
  free: 'Gratis', onlyFree: 'Solo gratis', allZones: 'Todas las zonas', allCats: 'Todas',
  ongoing: 'En curso', now: 'Hoy', featured: 'Destacado', sponsored: 'Publicidad', tbc: 'Por confirmar',
  directions: 'Cómo llegar', info: 'Más info', save: 'Guardar', unsave: 'Guardado', close: 'Cerrar', share: 'Compartir',
  empty: 'No hay actividades con estos filtros. Prueba otra fecha o categoría.',
  emptySaved: 'Aún no guardas nada. Toca "Guardar" en una actividad para verla aquí.',
  updated: 'Actualizado', offline: 'Sin conexión: mostrando la última copia guardada.',
  sample: 'Datos de ejemplo incluidos en la app.', advertise: 'Anúnciate aquí', postEvent: 'Publica tu evento',
  contactUs: 'Escríbenos a', privacy: 'Política de privacidad', credits: 'Créditos de fotos', check: 'Horarios y lugares pueden cambiar: confirma con el organizador.',
  days: ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'],
  mons: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
};
const en: typeof es = {
  title: 'Things to do in Panama 🇵🇦', titleA: 'Things to do in', titleB: 'Panama', lead: 'Events and places in Panama City',
  search: 'Search activity or place', agenda: 'Agenda', places: 'Places', saved: 'Saved',
  all: 'All', today: 'Today', weekend: 'Weekend', week: '7 days', month: 'This month',
  free: 'Free', onlyFree: 'Free only', allZones: 'All areas', allCats: 'All',
  ongoing: 'Ongoing', now: 'Today', featured: 'Featured', sponsored: 'Ad', tbc: 'To be confirmed',
  directions: 'Directions', info: 'More info', save: 'Save', unsave: 'Saved', close: 'Close', share: 'Share',
  empty: 'No activities match these filters. Try another date or category.',
  emptySaved: 'Nothing saved yet. Tap "Save" on an activity to see it here.',
  updated: 'Updated', offline: 'Offline: showing the last saved copy.',
  sample: 'Sample data bundled with the app.', advertise: 'Advertise here', postEvent: 'Post your event',
  contactUs: 'Write to us at', privacy: 'Privacy policy', credits: 'Photo credits', check: 'Times and places may change: check with the organizer.',
  days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  mons: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};
export const STR = { es, en };
export type Strings = typeof es;
export const pick = (lang: Lang, es: string, en?: string) => (lang === 'en' && en ? en : es);
