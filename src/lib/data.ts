import AsyncStorage from '@react-native-async-storage/async-storage';
import { ADS_URL, BG_BASE, EVENTS_URL, PLACES_URL } from '../config';
import { SEED_ADS, SEED_EVENTS, SEED_PLACES } from '../data/seed';
import { CATS } from '../i18n';
import type { Ad, Category, Content, EventItem, Place } from '../types';
import { parseCSV } from './csv';
import { isoDay, parseDay, todayLocal } from './dates';

const CACHE_KEY = 'content-v1';
const yes = (v?: string) => /^(si|sí|yes|y|x|1|true|verdadero)$/i.test((v ?? '').trim());
const https = (v?: string) => (v && /^https:\/\//i.test(v.trim()) ? v.trim() : undefined);
const cat = (v?: string): Category => {
  const k = (v ?? '').trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '') as Category;
  return k in CATS ? k : 'otro';
};
/** Columna fondo: URL https, o el nombre de una imagen de datos/img/fondos/ (sin .jpg). */
const bgUrl = (v?: string) => {
  const t = (v ?? '').trim();
  if (!t) return undefined;
  return https(t) ?? (/^[a-z0-9-]+$/i.test(t) ? `${BG_BASE}${t}.jpg${BG_V}` : undefined);
};
/** Fondo de una tarjeta: el de la fila, o el de su categoría. */
const BG_V = '?v=5'; // súbelo si se reemplazan las imágenes, para que los teléfonos no usen la copia vieja
export const placeImg = (p: Place) => p.image ?? `${BG_BASE}${p.category}.jpg${BG_V}`;
export const bgFor = (e: EventItem) => e.bg ?? `${BG_BASE}${e.category}.jpg${BG_V}`;
const day = (v?: string) => { const d = parseDay(v); return d ? isoDay(d) : ''; };

/** Fila de la pestaña "eventos" → EventItem. Filas sin título o fecha, o con publicado=no, se ignoran. */
export function toEvent(r: Record<string, string>, i: number): EventItem | null {
  const start = day(r.fecha_inicio);
  if (!r.titulo || !start) return null;
  if (r.publicado !== undefined && r.publicado !== '' && !yes(r.publicado)) return null;
  const end = day(r.fecha_fin) || start;
  return {
    id: r.id || `e${i}`, title: r.titulo, titleEn: r.titulo_en || undefined,
    desc: r.descripcion || undefined, descEn: r.descripcion_en || undefined,
    start, end: end < start ? start : end, time: r.hora || undefined,
    place: r.lugar || '', zone: r.zona || 'Toda la ciudad', category: cat(r.categoria),
    free: yes(r.gratis), price: r.precio || undefined, url: https(r.enlace),
    featured: yes(r.destacado), image: https(r.imagen), bg: bgUrl(r.fondo), tbc: yes(r.por_confirmar),
  };
}
export function toPlace(r: Record<string, string>, i: number): Place | null {
  if (!r.titulo) return null;
  return {
    id: r.id || `p${i}`, title: r.titulo, titleEn: r.titulo_en || undefined, desc: r.descripcion || undefined,
    descEn: r.descripcion_en || undefined, zone: r.zona || 'Toda la ciudad', category: cat(r.categoria), place: r.lugar || r.titulo,
    image: bgUrl(r.imagen),
  };
}
export function toAd(r: Record<string, string>, i: number): Ad | null {
  if (!r.anunciante || !(r.texto || r.imagen)) return null;
  if (r.activo !== undefined && r.activo !== '' && !yes(r.activo)) return null;
  return {
    id: r.id || `a${i}`, advertiser: r.anunciante, text: r.texto || '', textEn: r.texto_en || undefined,
    image: https(r.imagen), url: https(r.enlace), from: day(r.desde) || undefined, to: day(r.hasta) || undefined,
  };
}

const keep = <T,>(xs: (T | null)[]) => xs.filter((x): x is T => x !== null);

async function fetchCSV(url: string): Promise<Record<string, string>[] | null> {
  if (!url) return null;
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 12000);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { 'Cache-Control': 'no-cache' } });
    if (!res.ok) return null;
    return parseCSV(await res.text());
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

export const bundled = (): Content => ({ events: SEED_EVENTS, places: SEED_PLACES, ads: SEED_ADS, updatedAt: null, source: 'bundled' });

export async function loadCached(): Promise<Content | null> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    return raw ? { ...(JSON.parse(raw) as Content), source: 'cache' } : null;
  } catch {
    return null;
  }
}

/**
 * Descarga las tres pestañas. Cada pestaña que falle conserva lo anterior (caché o datos incluidos),
 * así un error de red nunca deja la app vacía.
 */
export async function refresh(prev: Content): Promise<Content> {
  const [ev, pl, ad] = await Promise.all([fetchCSV(EVENTS_URL), fetchCSV(PLACES_URL), fetchCSV(ADS_URL)]);
  if (!ev && !pl && !ad) return prev;
  const next: Content = {
    events: ev ? keep(ev.map(toEvent)) : prev.events,
    places: pl ? keep(pl.map(toPlace)) : prev.places,
    ads: ad ? keep(ad.map(toAd)) : prev.ads,
    updatedAt: Date.now(),
    source: 'remote',
  };
  try { await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(next)); } catch {}
  return next;
}

export const remoteConfigured = () => Boolean(EVENTS_URL || PLACES_URL || ADS_URL);

/** Anuncios vigentes hoy. */
export function activeAds(ads: Ad[]): Ad[] {
  const t = isoDay(todayLocal());
  return ads.filter(a => (!a.from || a.from <= t) && (!a.to || a.to >= t));
}

const FAV_KEY = 'favs-v1';
export async function loadFavs(): Promise<string[]> {
  try { return JSON.parse((await AsyncStorage.getItem(FAV_KEY)) ?? '[]'); } catch { return []; }
}
export async function saveFavs(f: string[]) {
  try { await AsyncStorage.setItem(FAV_KEY, JSON.stringify(f)); } catch {}
}
const LANG_KEY = 'lang-v1';
export async function loadLang() { try { return (await AsyncStorage.getItem(LANG_KEY)) as 'es' | 'en' | null; } catch { return null; } }
export async function saveLang(l: string) { try { await AsyncStorage.setItem(LANG_KEY, l); } catch {} }
