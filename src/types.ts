export type Lang = 'es' | 'en';

export type Category =
  | 'navidad' | 'cultura' | 'musica' | 'gastronomia' | 'naturaleza'
  | 'familia' | 'deporte' | 'tour' | 'feriado' | 'religion' | 'congresos' | 'otro';

export interface EventItem {
  id: string;
  title: string;
  titleEn?: string;
  desc?: string;
  descEn?: string;
  start: string; // YYYY-MM-DD
  end: string; // YYYY-MM-DD
  time?: string;
  place: string;
  zone: string;
  category: Category;
  free: boolean;
  price?: string;
  url?: string;
  featured: boolean; // evento destacado (patrocinado)
  image?: string;
  bg?: string; // imagen de fondo de la tarjeta (columna fondo)
  tbc?: boolean; // por confirmar
}

export interface Place {
  id: string;
  title: string;
  titleEn?: string;
  desc?: string;
  descEn?: string;
  zone: string;
  category: Category;
  place: string;
  image?: string; // foto del lugar (columna imagen)
}

export interface Ad {
  id: string;
  advertiser: string;
  text: string;
  textEn?: string;
  image?: string;
  url?: string;
  from?: string;
  to?: string;
}

export interface Content {
  events: EventItem[];
  places: Place[];
  ads: Ad[];
  updatedAt: number | null; // última descarga exitosa
  source: 'remote' | 'cache' | 'bundled';
}
