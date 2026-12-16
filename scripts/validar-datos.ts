/**
 * Revisa datos/*.csv con el mismo lector que usa la app.
 * Uso: npm run validar      (termina con error si algo está mal)
 */
import { existsSync, readFileSync } from 'node:fs';
import { parseCSV } from '../src/lib/csv';
import { toAd, toEvent, toPlace } from '../src/lib/data';
import { CATS, ZONES } from '../src/i18n';

const errors: string[] = [];
const warn: string[] = [];
const read = (f: string) => parseCSV(readFileSync(new URL(`../datos/${f}`, import.meta.url), 'utf8'));
for (const k of Object.keys(CATS))
  if (!existsSync(new URL(`../datos/img/fondos/${k}.jpg`, import.meta.url))) errors.push(`falta el fondo de la categoría ${k}: datos/img/fondos/${k}.jpg`);
const date = /^\d{4}-\d{2}-\d{2}$/;

const EV_COLS = ['id', 'titulo', 'titulo_en', 'descripcion', 'descripcion_en', 'fecha_inicio', 'fecha_fin', 'hora', 'lugar', 'zona', 'categoria', 'gratis', 'precio', 'enlace', 'destacado', 'imagen', 'por_confirmar', 'publicado'];
const ev = read('eventos.csv');
const missing = EV_COLS.filter(c => ev.length && !(c in ev[0]));
if (missing.length) errors.push(`eventos.csv: faltan columnas ${missing.join(', ')}`);
const ids = new Set<string>();
ev.forEach((r, i) => {
  const line = `eventos.csv fila ${i + 2} (${r.id || r.titulo})`;
  if (!r.id) errors.push(`${line}: falta id`);
  else if (ids.has(r.id)) errors.push(`${line}: id repetido`);
  ids.add(r.id);
  if (!r.titulo) errors.push(`${line}: falta titulo`);
  if (!date.test(r.fecha_inicio)) errors.push(`${line}: fecha_inicio debe ser AAAA-MM-DD`);
  if (r.fecha_fin && !date.test(r.fecha_fin)) errors.push(`${line}: fecha_fin debe ser AAAA-MM-DD`);
  if (r.fecha_fin && r.fecha_fin < r.fecha_inicio) errors.push(`${line}: fecha_fin es anterior a fecha_inicio`);
  if (!(r.categoria in CATS)) errors.push(`${line}: categoria "${r.categoria}" no existe (${Object.keys(CATS).join(', ')})`);
  if (r.zona && !ZONES.includes(r.zona)) errors.push(`${line}: zona "${r.zona}" no existe`);
  if (r.enlace && !r.enlace.startsWith('https://')) errors.push(`${line}: enlace debe empezar por https://`);
  if (r.imagen && !r.imagen.startsWith('https://')) errors.push(`${line}: imagen debe empezar por https://`);
  for (const c of ['gratis', 'destacado', 'por_confirmar', 'publicado']) if (r[c] && !/^(si|sí|no)$/i.test(r[c])) errors.push(`${line}: ${c} debe ser si o no`);
  const fondo = (r.fondo ?? '').trim();
  if (fondo && !/^https:\/\//.test(fondo) && !existsSync(new URL(`../datos/img/fondos/${fondo}.jpg`, import.meta.url)))
    errors.push(`${line}: fondo "${fondo}" no existe en datos/img/fondos/`);
  if (r.categoria !== 'feriado' && r.categoria !== 'religion' && !r.enlace && r.categoria !== 'tour') warn.push(`${line}: sin enlace a la fuente`);
  if (!r.titulo_en) warn.push(`${line}: sin título en inglés`);
});
const okEv = ev.map(toEvent).filter(Boolean).length;
const okPl = read('lugares.csv').map(toPlace).filter(Boolean).length;
const okAd = read('anuncios.csv').map(toAd).filter(Boolean).length;

warn.forEach(w => console.log('Aviso:', w));
if (errors.length) {
  errors.forEach(e => console.error('ERROR:', e));
  process.exit(1);
}
console.log(`OK: ${okEv} eventos publicados de ${ev.length}, ${okPl} lugares, ${okAd} anuncios activos.`);
