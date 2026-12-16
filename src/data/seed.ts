import type { Ad, EventItem, Place } from '../types';

/**
 * Datos incluidos en la app. Solo se usan la primera vez que se abre sin internet
 * o si todavía no configuraste la hoja de Google Sheets (ver src/config.ts).
 * Fuentes de diciembre 2026: Telemetro y La Estrella de Panamá (festival City of Stars de la Alcaldía).
 */
export const SEED_EVENTS: EventItem[] = [
  { id: 'calles', category: 'navidad', start: '2026-12-01', end: '2026-12-18', zone: 'Toda la ciudad', place: 'Varios barrios', free: true, featured: false,
    time: 'Por la noche', title: 'Calles que Brillan', titleEn: 'Calles que Brillan (Shining Streets)',
    desc: 'Iluminación y decoración navideña en barrios de toda la ciudad, parte del festival City of Stars de la Alcaldía.',
    descEn: 'Christmas lights and decorations in neighborhoods across the city, part of the City Hall’s City of Stars festival.',
    url: 'https://www.laestrella.com.pa/home/navidad-en-panama-2026-estas-son-las-actividades-de-la-alcaldia-para-diciembre-GL27792646' },
  { id: 'arbol', category: 'navidad', start: '2026-12-06', end: '2026-12-31', zone: 'Cinta Costera', place: 'Mirador del Pacífico, Cinta Costera', free: true, featured: false,
    time: 'Temporada navideña', title: 'Árbol de Navidad City of Stars', titleEn: 'City of Stars Christmas tree',
    desc: 'El gran árbol encendido el 6 de diciembre frente a la bahía. Ideal para fotos y paseo al atardecer.',
    descEn: 'The giant tree lit on December 6 by the bay. Great for photos and a sunset walk.',
    url: 'https://www.laestrella.com.pa/panama/nacional/cinta-costera-se-iluminara-con-el-gran-encendido-del-arbol-navideno-este-6-de-diciembre-PI27853518' },
  { id: 'festival', category: 'familia', start: '2026-12-01', end: '2027-01-31', zone: 'Toda la ciudad', place: 'Cinta Costera', free: true, featured: false,
    time: 'Varias fechas', title: 'Festival Internacional Navideño City of Stars', titleEn: 'City of Stars International Christmas Festival',
    desc: 'Más de 30 actividades de la Alcaldía entre diciembre y enero: conciertos, desfiles y actividades familiares gratuitas.',
    descEn: '30+ City Hall activities from December to January: concerts, parades and free family events.',
    url: 'https://www.telemetro.com/nacionales/alcaldia-panama-anuncia-calendario-actividades-encendido-del-arbol-y-desfile-navidad-n6099626' },
  { id: 'fin', category: 'musica', start: '2026-12-31', end: '2026-12-31', zone: 'Cinta Costera', place: 'Cinta Costera', free: true, featured: false, tbc: true,
    time: 'Noche', title: 'Fiesta de Fin de Año', titleEn: 'New Year’s Eve party',
    desc: 'Celebración de fin de año al aire libre frente a la bahía. Hora por confirmar.',
    descEn: 'Open-air New Year’s Eve celebration by the bay. Time to be confirmed.',
    url: 'https://www.telemetro.com/diciembre/que-hacer-diciembre-panama-desfiles-navidenos-conciertos-y-actividades-gratuitas-n6100548' },
  { id: 'h1', category: 'feriado', start: '2026-12-20', end: '2026-12-20', zone: 'Toda la ciudad', place: 'Nacional', free: false, featured: false,
    time: 'Todo el día', title: 'Día de Duelo Nacional', titleEn: 'National Day of Mourning',
    desc: 'Conmemoración de la invasión de 1989. Algunos comercios y oficinas cambian su horario.',
    descEn: 'Commemorates the 1989 invasion. Some shops and offices change their hours.' },
  { id: 'h2', category: 'feriado', start: '2026-12-25', end: '2026-12-25', zone: 'Toda la ciudad', place: 'Nacional', free: false, featured: false,
    time: 'Todo el día', title: 'Navidad', titleEn: 'Christmas Day',
    desc: 'Feriado nacional. Muchos comercios cierran o abren con horario reducido.', descEn: 'National holiday. Many shops close or open with reduced hours.' },
  { id: 'h3', category: 'feriado', start: '2027-01-01', end: '2027-01-01', zone: 'Toda la ciudad', place: 'Nacional', free: false, featured: false,
    time: 'Todo el día', title: 'Año Nuevo', titleEn: 'New Year’s Day',
    desc: 'Feriado nacional. Planifica transporte y comidas con antelación.', descEn: 'National holiday. Plan transport and meals ahead.' },
  { id: 'h4', category: 'feriado', start: '2027-01-09', end: '2027-01-09', zone: 'Toda la ciudad', place: 'Nacional', free: false, featured: false,
    time: 'Todo el día', title: 'Día de los Mártires', titleEn: 'Martyrs’ Day',
    desc: 'Feriado nacional en memoria de los hechos del 9 de enero de 1964.', descEn: 'National holiday remembering the events of January 9, 1964.' },
];

const p = (id: string, category: Place['category'], zone: string, place: string, title: string, titleEn: string, desc: string, descEn: string): Place =>
  ({ id, category, zone, place, title, titleEn, desc, descEn });

export const SEED_PLACES: Place[] = [
  p('miraflores', 'tour', 'Canal / Miraflores', 'Centro de Visitantes de Miraflores', 'Esclusas de Miraflores', 'Miraflores Locks',
    'Mira el paso de los barcos por el Canal desde las terrazas del centro de visitantes.', 'Watch ships cross the Canal from the visitor center terraces.'),
  p('casco', 'cultura', 'Casco Antiguo', 'Casco Antiguo, Panamá', 'Casco Antiguo', 'Casco Antiguo (Old Town)',
    'Barrio Patrimonio de la Humanidad: plazas, iglesias, rooftops y vida nocturna.', 'UNESCO World Heritage quarter: plazas, churches, rooftops and nightlife.'),
  p('biomuseo', 'cultura', 'Calzada de Amador', 'Biomuseo, Panamá', 'Biomuseo', 'Biomuseo',
    'Museo de biodiversidad en el edificio diseñado por Frank Gehry.', 'Biodiversity museum in the Frank Gehry–designed building.'),
  p('viejo', 'cultura', 'Panamá Viejo', 'Panamá Viejo, sitio arqueológico', 'Panamá Viejo', 'Panamá Viejo ruins',
    'Ruinas de la primera ciudad de Panamá, con museo y la torre de la catedral.', 'Ruins of the original city, with a museum and the cathedral tower.'),
  p('metropolitano', 'naturaleza', 'Toda la ciudad', 'Parque Natural Metropolitano, Panamá', 'Parque Natural Metropolitano', 'Metropolitan Natural Park',
    'Bosque tropical dentro de la ciudad, senderos y mirador.', 'Rainforest inside the city, with trails and a lookout.'),
  p('ancon', 'naturaleza', 'Ancón', 'Cerro Ancón, Panamá', 'Cerro Ancón', 'Ancon Hill',
    'Subida a pie hasta la gran bandera, con vista al Canal y a la ciudad.', 'Walk up to the giant flag for views of the Canal and the city.'),
  p('cinta', 'deporte', 'Cinta Costera', 'Cinta Costera, Panamá', 'Cinta Costera', 'Cinta Costera bayfront',
    'Paseo frente a la bahía para caminar, correr o pedalear.', 'Bayfront promenade for walking, running or cycling.'),
  p('amador', 'deporte', 'Calzada de Amador', 'Calzada de Amador, Panamá', 'Calzada de Amador', 'Amador Causeway',
    'Alquiler de bicicletas, restaurantes y vistas de los barcos que esperan el Canal.', 'Bike rentals, restaurants and views of ships waiting for the Canal.'),
  p('mariscos', 'gastronomia', 'Casco Antiguo', 'Mercado de Mariscos, Panamá', 'Mercado de Mariscos', 'Seafood Market',
    'Ceviche y pescado fresco junto al mar.', 'Ceviche and fresh fish by the sea.'),
  p('museocanal', 'cultura', 'Casco Antiguo', 'Museo del Canal, Plaza de la Independencia', 'Museo del Canal', 'Panama Canal Museum',
    'La historia del Canal en la Plaza de la Independencia.', 'The story of the Canal on Independence Plaza.'),
  p('pueblito', 'cultura', 'Ancón', 'Mi Pueblito, Panamá', 'Mi Pueblito', 'Mi Pueblito',
    'Réplicas de pueblos tradicionales panameños y artesanía.', 'Replicas of traditional Panamanian villages and crafts.'),
  p('mac', 'cultura', 'Ancón', 'Museo de Arte Contemporáneo, Panamá', 'MAC Panamá', 'Museum of Contemporary Art',
    'Arte panameño y latinoamericano en Ancón.', 'Panamanian and Latin American art in Ancón.'),
];

/** Sin anuncios de ejemplo: la app muestra "Anúnciate aquí" hasta que cargues anunciantes reales. */
export const SEED_ADS: Ad[] = [];
