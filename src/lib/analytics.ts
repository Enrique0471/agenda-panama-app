import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { POSTHOG_HOST, POSTHOG_KEY } from '../config';

/**
 * Estadísticas anónimas para medir la publicidad: vistas y toques de cada anuncio y evento destacado.
 * Usa un identificador aleatorio guardado en el teléfono; no envía nombre, correo, ubicación ni contactos.
 * Si no hay POSTHOG_KEY, no hace nada.
 *
 * Eventos que se envían:
 *  ad_view / ad_click             anuncio (banner) visto / tocado          { ad_id, advertiser }
 *  featured_view / featured_open  evento destacado visto / abierto         { event_id, title }
 *  event_open, event_save, directions, more_info, share                   { event_id, title }
 *  house_ad_click                 toque en "Anúnciate aquí"
 */
type Props = Record<string, string | number | boolean | undefined>;

const enabled = POSTHOG_KEY.startsWith('phc_');
let id: string | null = null;
let queue: { event: string; properties: Props; timestamp: string }[] = [];
let timer: ReturnType<typeof setTimeout> | null = null;
const seenThisSession = new Set<string>();

async function distinctId() {
  if (id) return id;
  try {
    id = await AsyncStorage.getItem('anon-id');
    if (!id) {
      id = 'a-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
      await AsyncStorage.setItem('anon-id', id);
    }
  } catch {
    id = 'a-' + Math.random().toString(36).slice(2, 12);
  }
  return id;
}

async function flush() {
  timer = null;
  if (!queue.length) return;
  const batch = queue;
  queue = [];
  const did = await distinctId();
  try {
    await fetch(POSTHOG_HOST.replace(/\/$/, '') + '/batch/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: POSTHOG_KEY,
        batch: batch.map(b => ({ ...b, distinct_id: did, properties: { ...b.properties, $process_person_profile: false, platform: Platform.OS } })),
      }),
    });
  } catch {
    // Sin conexión: se pierden estas estadísticas, la app sigue igual.
  }
}

export function track(event: string, properties: Props = {}) {
  if (!enabled) return;
  queue.push({ event, properties, timestamp: new Date().toISOString() });
  if (queue.length >= 20) { flush(); return; }
  if (!timer) timer = setTimeout(flush, 10000);
}

/** Cuenta una vista una sola vez por sesión de la app (para no inflar números al desplazarse). */
export function trackViewOnce(event: string, key: string, properties: Props) {
  if (seenThisSession.has(event + key)) return;
  seenThisSession.add(event + key);
  track(event, properties);
}

export const flushNow = () => { if (timer) clearTimeout(timer); return flush(); };
