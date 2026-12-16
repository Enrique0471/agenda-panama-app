export const todayLocal = () => {
  const n = new Date();
  return new Date(n.getFullYear(), n.getMonth(), n.getDate());
};
/** Interpreta YYYY-MM-DD (o DD/MM/YYYY de Google Sheets) como fecha local. */
export function parseDay(s?: string): Date | null {
  if (!s) return null;
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s);
  if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
  m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(s);
  if (m) return new Date(+m[3], +m[2] - 1, +m[1]);
  return null;
}
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const isoDay = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export type When = 'all' | 'today' | 'weekend' | 'week' | 'month';

export function rangeFor(when: When, today = todayLocal()): [Date, Date] {
  const w = today.getDay();
  switch (when) {
    case 'today': return [today, today];
    case 'weekend': {
      if (w === 6) return [today, addDays(today, 1)];
      if (w === 0) return [today, today];
      const sat = addDays(today, 6 - w);
      return [sat, addDays(sat, 1)];
    }
    case 'week': return [today, addDays(today, 6)];
    case 'month': return [today, new Date(today.getFullYear(), today.getMonth() + 1, 0)];
    default: return [today, addDays(today, 3650)];
  }
}
