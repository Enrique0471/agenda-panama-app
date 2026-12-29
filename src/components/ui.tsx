import { Image, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { CAT_ICON, CATS, pick, type Strings } from '../i18n';
import { track } from '../lib/analytics';
import { bgFor, placeImg } from '../lib/data';
import { parseDay, todayLocal } from '../lib/dates';
import { C } from '../theme';
import type { Ad, EventItem, Lang, Place } from '../types';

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

export function Tag({ label, kind }: { label: string; kind?: 'free' | 'now' | 'gold' | 'tbc' }) {
  const bg = kind === 'free' ? C.freeBg : kind === 'now' ? C.red : kind === 'gold' ? C.gold : kind === 'tbc' ? '#fdf0dc' : C.soft;
  const fg = kind === 'free' ? C.freeInk : kind === 'now' ? C.white : kind === 'tbc' ? '#8a4b00' : C.ink;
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
  const badgeBg = e.featured ? C.gold : ongoing ? C.red : 'rgba(8,28,64,0.82)';
  const badgeFg = e.featured ? C.ink : C.white;
  const canGo = !!e.place && e.place !== 'Nacional';
  return (
    <Pressable onPress={onOpen} style={[s.card, e.featured && { borderColor: C.gold, borderWidth: 2 }]} accessibilityRole="button">
      {/* Foto del evento a la izquierda, con la fecha encima. */}
      <View style={s.pic}>
        <Image source={{ uri: e.image ?? bgFor(e) }} style={s.picImg} resizeMode="cover" accessibilityIgnoresInvertColors />
        <View style={[s.badge, { backgroundColor: badgeBg }]}>
          <Text style={[s.badgeS, { color: badgeFg }]}>{top}</Text>
          <Text style={[s.badgeB, { color: badgeFg }]}>{show.getDate()}</Text>
          <Text style={[s.badgeS, { color: badgeFg }]}>{t.mons[show.getMonth()]}</Text>
        </View>
      </View>
      <View style={s.body}>
        <View style={s.titleRow}>
          <Text style={s.h3}>{pick(lang, e.title, e.titleEn)}</Text>
          <Pressable onPress={onFav} hitSlop={10} accessibilityRole="button" accessibilityLabel={fav ? t.unsave : t.save} accessibilityState={{ selected: fav }}>
            <Text style={[s.heart, { color: fav ? C.red : C.deep }]}>{fav ? '♥' : '♡'}</Text>
          </Pressable>
        </View>
        <Text style={s.meta}>🕒 {[e.time, range, e.place].filter(Boolean).join(' · ')}</Text>
        <View style={s.tags}>
          {e.featured ? <Tag label={t.featured} kind="gold" /> : null}
          {ongoing ? <Tag label={t.now} kind="now" /> : null}
          <Tag label={CATS[e.category][lang === 'es' ? 0 : 1]} />
          {e.free ? <Tag label={t.free} kind="free" /> : e.price ? <Tag label={e.price} /> : null}
          {e.tbc ? <Tag label={t.tbc} kind="tbc" /> : null}
        </View>
        {canGo ? (
          <Pressable onPress={() => { onDirections?.(); open(mapsUrl(e.place)); }} style={s.go} accessibilityRole="button" accessibilityLabel={t.directions}>
            <Text style={s.goT}>📍 {t.directions} →</Text>
          </Pressable>
        ) : null}
      </View>
    </Pressable>
  );
}

/** Tarjeta de un lugar: mismo estilo que la de eventos (foto a la izquierda con la categoría encima). */
export function PlaceCard({ p, lang, t }: { p: Place; lang: Lang; t: Strings }) {
  const title = pick(lang, p.title, p.titleEn);
  return (
    <View style={s.card}>
      <View style={s.pic}>
        <Image source={{ uri: placeImg(p) }} style={s.picImg} resizeMode="cover" accessibilityLabel={title} />
        <View style={[s.badge, s.catBadge]}>
          <Text style={s.catI}>{CAT_ICON[p.category]}</Text>
          <Text style={[s.badgeS, { color: C.white }]} numberOfLines={1}>{CATS[p.category][lang === 'es' ? 0 : 1]}</Text>
        </View>
      </View>
      <View style={s.body}>
        <Text style={s.h3}>{title}</Text>
        <Text style={s.meta}>📍 {p.zone}</Text>
        {p.desc ? <Text style={s.desc} numberOfLines={4}>{pick(lang, p.desc, p.descEn)}</Text> : null}
        <Pressable onPress={() => { track('directions', { place_id: p.id }); open(mapsUrl(p.place)); }} style={s.go} accessibilityRole="button" accessibilityLabel={`${t.directions}: ${title}`}>
          <Text style={s.goT}>📍 {t.directions} →</Text>
        </Pressable>
      </View>
    </View>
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
  card: { flexDirection: 'row', backgroundColor: C.white, borderWidth: 1, borderColor: '#e6ebf3', borderRadius: 18, overflow: 'hidden', marginBottom: 14,
    shadowColor: '#0d1b2e', shadowOpacity: 0.08, shadowRadius: 10, shadowOffset: { width: 0, height: 3 }, elevation: 2 },
  pic: { width: 128, minHeight: 150, alignSelf: 'stretch', backgroundColor: C.soft },
  picImg: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  badge: { position: 'absolute', top: 10, left: 10, minWidth: 52, paddingVertical: 6, paddingHorizontal: 6, borderRadius: 12, alignItems: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)' },
  badgeB: { fontSize: 24, fontWeight: '800', lineHeight: 27 },
  badgeS: { fontSize: 12, fontWeight: '700', textAlign: 'center' },
  catBadge: { backgroundColor: 'rgba(8,28,64,0.82)', maxWidth: 108, paddingHorizontal: 8, gap: 1 },
  catI: { fontSize: 18 },
  desc: { fontSize: 14, color: C.ink, lineHeight: 20 },
  body: { flex: 1, paddingVertical: 12, paddingHorizontal: 14, gap: 7 },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  heart: { fontSize: 28, lineHeight: 28, marginTop: -2 },
  h3: { flex: 1, fontSize: 18, fontWeight: '800', color: C.ink, lineHeight: 23 },
  meta: { fontSize: 14, color: '#2f3d52', fontWeight: '500', lineHeight: 20 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  go: { alignSelf: 'flex-end', backgroundColor: C.deep, borderRadius: 999, paddingHorizontal: 16, minHeight: 40, justifyContent: 'center', marginTop: 2 },
  goT: { color: C.white, fontSize: 14, fontWeight: '700' },
  ad: { backgroundColor: C.soft, borderRadius: 14, padding: 14, marginBottom: 14, gap: 8 },
  house: { borderWidth: 1.5, borderColor: C.blue, borderStyle: 'dashed', alignItems: 'center' },
  houseT: { fontSize: 18, fontWeight: '800', color: C.blue },
  adLbl: { fontSize: 13, color: C.mut, fontWeight: '600' },
  adImg: { width: '100%', aspectRatio: 3, borderRadius: 8 },
  adT: { fontSize: 16, color: C.ink, fontWeight: '600' },
});
