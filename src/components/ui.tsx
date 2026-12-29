import { Image, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { CATS, pick, type Strings } from '../i18n';
import { track } from '../lib/analytics';
import { bgFor } from '../lib/data';
import { parseDay, todayLocal } from '../lib/dates';
import { C } from '../theme';
import type { Ad, EventItem, Lang } from '../types';

export const mapsUrl = (place: string) =>
  'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(place + ', Panamá');
export const open = (url?: string) => { if (url) Linking.openURL(url).catch(() => {}); };

export function Chip({ label, on, onPress, red, icon }: { label: string; on: boolean; onPress: () => void; red?: boolean; icon?: string }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={label}
      style={[s.chip, on && { backgroundColor: red ? C.red : C.deep, borderColor: red ? C.red : C.deep }]}>
      {icon ? <Text style={s.chipI}>{icon}</Text> : null}
      <Text style={[s.chipT, on && { color: C.white, fontWeight: '700' }]}>{label}</Text>
    </Pressable>
  );
}

export function Tag({ label, kind }: { label: string; kind?: 'free' | 'now' | 'gold' }) {
  const bg = kind === 'free' ? C.freeBg : kind === 'now' ? C.red : kind === 'gold' ? C.gold : C.soft;
  const fg = kind === 'free' ? C.freeInk : kind === 'now' ? C.white : C.ink;
  return <View style={[s.tag, { backgroundColor: bg }]}><Text style={[s.tagT, { color: fg }]}>{label}</Text></View>;
}

export function Btn({ label, onPress, on }: { label: string; onPress: () => void; on?: boolean }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={[s.btn, on && { backgroundColor: C.red, borderColor: C.red }]}>
      <Text style={[s.btnT, on && { color: C.white }]}>{label}</Text>
    </Pressable>
  );
}

export function EventCard({ e, lang, t, fav, onFav, onOpen, onDirections }: {
  e: EventItem; lang: Lang; t: Strings; fav: boolean; onFav: () => void; onOpen: () => void; onDirections?: () => void;
}) {
  const today = todayLocal();
  const s0 = parseDay(e.start)!, s1 = parseDay(e.end) ?? s0;
  const multi = +s1 !== +s0, ongoing = s0 <= today && s1 >= today;
  const show = ongoing ? today : s0;
  const top = ongoing && multi ? t.ongoing : t.days[show.getDay()];
  const range = multi ? `${s0.getDate()} ${t.mons[s0.getMonth()]} – ${s1.getDate()} ${t.mons[s1.getMonth()]}` : '';
  const dateBg = e.featured ? C.gold : e.category === 'feriado' ? C.blue : C.red;
  const dateFg = e.featured ? C.ink : C.white;
  return (
    <Pressable onPress={onOpen} style={[s.card, e.featured && { borderColor: C.gold, borderWidth: 2 }]} accessibilityRole="button">
      <View style={[s.date, { backgroundColor: dateBg }]}>
        <Text style={[s.dateS, { color: dateFg }]}>{top}</Text>
        <Text style={[s.dateB, { color: dateFg }]}>{show.getDate()}</Text>
        <Text style={[s.dateS, { color: dateFg }]}>{t.mons[show.getMonth()]}</Text>
      </View>
      <View style={s.body}>
        {e.image ? <Image source={{ uri: e.image }} style={s.img} resizeMode="cover" /> : null}
        <Text style={s.h3}>{pick(lang, e.title, e.titleEn)}</Text>
        <Text style={s.meta}>{[e.time, range, e.place].filter(Boolean).join(' · ')}</Text>
        <View style={s.tags}>
          {e.featured ? <Tag label={t.featured} kind="gold" /> : null}
          {ongoing ? <Tag label={t.now} kind="now" /> : null}
          <Tag label={CATS[e.category][lang === 'es' ? 0 : 1]} />
          {e.free ? <Tag label={t.free} kind="free" /> : e.price ? <Tag label={e.price} /> : null}
          {e.tbc ? <Tag label={t.tbc} /> : null}
        </View>
        <View style={s.acts}>
          <Btn label={fav ? t.unsave : t.save} on={fav} onPress={onFav} />
          {e.place && e.place !== 'Nacional' ? <Btn label={t.directions} onPress={() => { onDirections?.(); open(mapsUrl(e.place)); }} /> : null}
        </View>
      </View>
      {/* Imagen del evento a la derecha, nítida, para reconocerlo de un vistazo. */}
      <Image source={{ uri: bgFor(e) }} style={s.thumb} resizeMode="cover" accessibilityIgnoresInvertColors />
    </Pressable>
  );
}

/** Banner de un anunciante, o "Anúnciate aquí" si no hay anuncios vigentes. */
export function AdBanner({ ad, lang, t, contact }: { ad?: Ad; lang: Lang; t: Strings; contact: string }) {
  if (!ad) {
    return (
      <Pressable style={[s.ad, s.house]} onPress={() => { track('house_ad_click'); open(`mailto:${contact}?subject=Publicidad`); }} accessibilityRole="link">
        <Text style={s.adLbl}>{t.sponsored}</Text>
        <Text style={s.houseT}>{t.advertise}</Text>
        <Text style={s.meta}>{t.contactUs} {contact}</Text>
      </Pressable>
    );
  }
  return (
    <Pressable style={s.ad} onPress={() => { track('ad_click', { ad_id: ad.id, advertiser: ad.advertiser }); open(ad.url); }} accessibilityRole="link">
      <Text style={s.adLbl}>{t.sponsored} · {ad.advertiser}</Text>
      {ad.image ? <Image source={{ uri: ad.image }} style={s.adImg} resizeMode="cover" /> : null}
      {ad.text ? <Text style={s.adT}>{pick(lang, ad.text, ad.textEn)}</Text> : null}
    </Pressable>
  );
}

export const s = StyleSheet.create({
  chip: { minHeight: 42, paddingHorizontal: 16, borderRadius: 999, borderWidth: 1, borderColor: C.line, backgroundColor: C.white, flexDirection: 'row', alignItems: 'center', gap: 6, marginRight: 8,
    shadowColor: '#0d1b2e', shadowOpacity: 0.06, shadowRadius: 4, shadowOffset: { width: 0, height: 1 }, elevation: 1 },
  chipI: { fontSize: 15 },
  chipT: { fontSize: 15, fontWeight: '600', color: C.ink },
  tag: { paddingHorizontal: 10, paddingVertical: 2, borderRadius: 999 },
  tagT: { fontSize: 13, fontWeight: '500' },
  btn: { minHeight: 38, paddingHorizontal: 9, borderRadius: 8, borderWidth: 1.5, borderColor: C.line, backgroundColor: 'rgba(255,255,255,0.92)', justifyContent: 'center' },
  btnT: { fontSize: 13.5, fontWeight: '600', color: C.ink },
  card: { flexDirection: 'row', backgroundColor: C.white, borderWidth: 1, borderColor: C.line, borderRadius: 14, overflow: 'hidden', marginBottom: 14 },
  date: { width: 64, alignItems: 'center', justifyContent: 'center', paddingVertical: 14, gap: 2 },
  dateB: { fontSize: 30, fontWeight: '800' },
  dateS: { fontSize: 13, fontWeight: '600', textAlign: 'center' },
  body: { flex: 1, paddingVertical: 12, paddingHorizontal: 12, gap: 6 },
  thumb: { width: 84, alignSelf: 'stretch', backgroundColor: C.soft },
  img: { width: '100%', height: 140, borderRadius: 8 },
  h3: { fontSize: 19, fontWeight: '800', color: C.ink },
  meta: { fontSize: 14, color: '#2f3d52', fontWeight: '500' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  acts: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  ad: { backgroundColor: C.soft, borderRadius: 14, padding: 14, marginBottom: 14, gap: 8 },
  house: { borderWidth: 1.5, borderColor: C.blue, borderStyle: 'dashed', alignItems: 'center' },
  houseT: { fontSize: 18, fontWeight: '800', color: C.blue },
  adLbl: { fontSize: 13, color: C.mut, fontWeight: '600' },
  adImg: { width: '100%', aspectRatio: 3, borderRadius: 8 },
  adT: { fontSize: 16, color: C.ink, fontWeight: '600' },
});
