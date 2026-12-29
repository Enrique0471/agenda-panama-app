import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AppState, type ListViewToken, FlatList, Image, ImageBackground, Modal, Pressable, RefreshControl, ScrollView, Share, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { AdBanner, Btn, Chip, EventCard, mapsUrl, open, Tag } from './src/components/ui';
import { AD_EVERY, CONTACT_EMAIL, CREDITS_URL, PRIVACY_URL } from './src/config';
import { flushNow, track, trackViewOnce } from './src/lib/analytics';
import { CAT_ICON, CATS, pick, STR, ZONES } from './src/i18n';
import { activeAds, bundled, placeImg, loadCached, loadFavs, loadLang, refresh, remoteConfigured, saveFavs, saveLang } from './src/lib/data';
import { parseDay, rangeFor, todayLocal, type When } from './src/lib/dates';
import { C } from './src/theme';
import type { Ad, Category, Content, EventItem, Lang } from './src/types';

type Tab = 'agenda' | 'places' | 'saved';
type Row = { k: string; ev?: EventItem; ad?: Ad; house?: boolean };
const STALE_MS = 6 * 60 * 60 * 1000; // refrescar al volver a la app si pasaron 6 h

export default function App() {
  return (
    <SafeAreaProvider>
      <Main />
    </SafeAreaProvider>
  );
}

function Main() {
  const [lang, setLang] = useState<Lang>('es');
  const [content, setContent] = useState<Content>(bundled());
  const [loading, setLoading] = useState(false);
  const [offline, setOffline] = useState(false);
  const [favs, setFavs] = useState<string[]>([]);
  const [tab, setTab] = useState<Tab>('agenda');
  const [when, setWhen] = useState<When>('all');
  const [cat, setCat] = useState<Category | ''>('');
  const [zone, setZone] = useState('');
  const [free, setFree] = useState(false);
  const [q, setQ] = useState('');
  const [detail, setDetail] = useState<EventItem | null>(null);
  const t = STR[lang];
  const contentRef = useRef(content);
  contentRef.current = content;

  const doRefresh = useCallback(async () => {
    if (!remoteConfigured()) return;
    setLoading(true);
    const next = await refresh(contentRef.current);
    setOffline(next === contentRef.current);
    setContent(next);
    setLoading(false);
  }, []);

  useEffect(() => {
    (async () => {
      const [cached, f, l] = await Promise.all([loadCached(), loadFavs(), loadLang()]);
      if (cached) setContent(cached);
      setFavs(f);
      if (l === 'es' || l === 'en') setLang(l);
      await doRefresh();
    })();
    const sub = AppState.addEventListener('change', st => {
      const u = contentRef.current.updatedAt;
      if (st === 'active' && (!u || Date.now() - u > STALE_MS)) doRefresh();
      if (st === 'background') flushNow();
    });
    return () => sub.remove();
  }, [doRefresh]);

  const evProps = (e: EventItem) => ({ event_id: e.id, title: e.title, featured: e.featured });
  const openDetail = (e: EventItem) => {
    setDetail(e);
    track('event_open', evProps(e));
    if (e.featured) track('featured_open', evProps(e));
  };
  // Vistas reales: solo cuenta lo que aparece en pantalla, una vez por sesión.
  const onViewable = useRef(({ viewableItems }: { viewableItems: ListViewToken[] }) => {
    for (const v of viewableItems) {
      const r = v.item as Row;
      if (r.ad) trackViewOnce('ad_view', r.ad.id, { ad_id: r.ad.id, advertiser: r.ad.advertiser });
      else if (r.ev?.featured) trackViewOnce('featured_view', r.ev.id, { event_id: r.ev.id, title: r.ev.title });
    }
  }).current;
  const viewConfig = useRef({ itemVisiblePercentThreshold: 60, minimumViewTime: 800 }).current;

  const toggleFav = (id: string) => {
    if (!favs.includes(id)) {
      const e = content.events.find(x => x.id === id);
      if (e) track('event_save', evProps(e));
    }
    const next = favs.includes(id) ? favs.filter(x => x !== id) : [...favs, id];
    setFavs(next);
    saveFavs(next);
  };
  const changeLang = (l: Lang) => { setLang(l); saveLang(l); };

  const events = useMemo(() => {
    const [a, b] = rangeFor(when);
    const today = todayLocal();
    const needle = q.trim().toLowerCase();
    return content.events
      .filter(e => {
        const s = parseDay(e.start), en = parseDay(e.end) ?? s;
        if (!s || !en || en < today) return false;
        if (tab === 'saved') return favs.includes(e.id);
        if (en < a || s > b) return false;
        if (cat && e.category !== cat) return false;
        if (zone && e.zone !== zone) return false;
        if (free && !e.free) return false;
        if (needle && ![e.title, e.titleEn, e.desc, e.descEn, e.place, e.zone].join(' ').toLowerCase().includes(needle)) return false;
        return true;
      })
      .sort((x, y) => {
        if (x.featured !== y.featured) return x.featured ? -1 : 1; // destacados primero
        const xs = Math.max(+parseDay(x.start)!, +today), ys = Math.max(+parseDay(y.start)!, +today);
        return xs - ys || x.end.localeCompare(y.end);
      });
  }, [content.events, when, cat, zone, free, q, tab, favs]);

  const rows: Row[] = useMemo(() => {
    const ads = activeAds(content.ads);
    const out: Row[] = [];
    let n = 0;
    events.forEach((ev, i) => {
      out.push({ k: 'e' + ev.id, ev });
      if (tab === 'agenda' && (i + 1) % AD_EVERY === 0) {
        out.push(ads.length ? { k: 'a' + i, ad: ads[n++ % ads.length] } : { k: 'h' + i, house: true });
      }
    });
    if (tab === 'agenda' && events.length > 0 && events.length < AD_EVERY) {
      out.push(ads.length ? { k: 'a-end', ad: ads[0] } : { k: 'h-end', house: true });
    }
    return out;
  }, [events, content.ads, tab]);

  const places = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return content.places.filter(p => (!cat || p.category === cat) && (!zone || p.zone === zone) &&
      (!needle || [p.title, p.titleEn, p.desc, p.descEn].join(' ').toLowerCase().includes(needle)));
  }, [content.places, cat, zone, q]);

  const status = offline ? t.offline : content.source === 'bundled' ? t.sample
    : content.updatedAt ? `${t.updated}: ${fmtUpdated(new Date(content.updatedAt), t.mons, lang)}` : '';

  const whenOpts: [When, string][] = [['all', t.all], ['today', t.today], ['weekend', t.weekend], ['week', t.week], ['month', t.month]];

  const filters = tab === 'saved' ? undefined : (
    <View style={st.filters}>
      {tab === 'agenda' ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.chips}>
          {whenOpts.map(([k, v]) => <Chip key={k} label={v} on={when === k} onPress={() => setWhen(k)} />)}
          <Chip label={t.onlyFree} on={free} red onPress={() => setFree(!free)} />
        </ScrollView>
      ) : null}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.chips}>
        <Chip label={t.allCats} on={!cat} onPress={() => setCat('')} />
        {(Object.keys(CATS) as Category[]).filter(k => tab === 'agenda' || k !== 'feriado').map(k =>
          <Chip key={k} icon={CAT_ICON[k]} label={CATS[k][lang === 'es' ? 0 : 1]} on={cat === k} onPress={() => setCat(cat === k ? '' : k)} />)}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.chips}>
        <Chip label={t.allZones} on={!zone} onPress={() => setZone('')} />
        {ZONES.map(z => <Chip key={z} label={z} on={zone === z} onPress={() => setZone(zone === z ? '' : z)} />)}
      </ScrollView>
    </View>
  );

  const footer = (
    <View style={st.footer}>
      <Text style={st.footT}>{t.check}</Text>
      <Pressable onPress={() => open(`mailto:${CONTACT_EMAIL}?subject=Evento`)}><Text style={st.link}>{t.postEvent}</Text></Pressable>
      <Pressable onPress={() => open(`mailto:${CONTACT_EMAIL}?subject=Publicidad`)}><Text style={st.link}>{t.advertise}</Text></Pressable>
      <Text style={st.footT}>{CONTACT_EMAIL}</Text>
      <Pressable onPress={() => open(PRIVACY_URL)}><Text style={st.footLink}>{t.privacy}</Text></Pressable>
      <Pressable onPress={() => open(CREDITS_URL)}><Text style={st.footLink}>{t.credits}</Text></Pressable>
    </View>
  );

  return (
    <SafeAreaView style={st.root} edges={['top', 'left', 'right']}>
      <StatusBar style="light" />
      <ImageBackground source={require('./assets/header-skyline.jpg')} style={[st.header, tab === 'saved' && { paddingBottom: 22 }]} imageStyle={st.headerImg} resizeMode="cover">
        <View style={st.headerTint} pointerEvents="none" />
        <View style={st.headerFade} pointerEvents="none" />
        <View style={st.lang}>
          {(['es', 'en'] as Lang[]).map(l => (
            <Pressable key={l} onPress={() => changeLang(l)} style={[st.langB, lang === l && st.langOn]} accessibilityRole="button" accessibilityState={{ selected: lang === l }}>
              <Text style={[st.langT, lang === l && { color: C.white }]}>{l.toUpperCase()}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={st.h1a} accessibilityRole="header">{t.titleA}</Text>
        <View style={st.h1row}>
          <View>
            <Text style={st.h1b}>{t.titleB}</Text>
            <View style={st.swoosh} />
          </View>
          <Text style={st.flag}>🇵🇦</Text>
        </View>
        <View style={st.leadRow}>
          <Text style={st.leadI}>{offline ? '📡' : '📅'}</Text>
          <Text style={st.lead} numberOfLines={2}>{status || t.lead}</Text>
        </View>
      </ImageBackground>
      {tab !== 'saved' ? (
        <View style={st.searchWrap}>
          <View style={st.search}>
            <Text style={st.searchI}>🔍</Text>
            <TextInput value={q} onChangeText={setQ} placeholder={t.search} placeholderTextColor="#7b8aa3" style={st.searchIn}
              clearButtonMode="while-editing" returnKeyType="search" accessibilityLabel={t.search} />
          </View>
        </View>
      ) : null}

      {tab === 'places' ? (
        <FlatList
          key="places" // listas distintas: evita reutilizar la misma con otras props (error de onViewableItemsChanged)
          data={places}
          keyExtractor={p => p.id}
          ListHeaderComponent={filters}
          ListFooterComponent={footer}
          contentContainerStyle={st.list}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={doRefresh} />}
          ListEmptyComponent={<Text style={st.empty}>{t.empty}</Text>}
          renderItem={({ item: p }) => (
            <View style={st.place}>
              <View style={st.placeImgBox}>
                <Image source={{ uri: placeImg(p) }} style={st.placeImg} resizeMode="cover" accessibilityLabel={pick(lang, p.title, p.titleEn)} />
                <View style={st.placeTag}><Text style={st.placeTagT}>{CATS[p.category][lang === 'es' ? 0 : 1]}</Text></View>
              </View>
              <View style={st.placeBody}>
                <Text style={st.h3}>{pick(lang, p.title, p.titleEn)}</Text>
                <Text style={st.meta}>📍 {p.zone}</Text>
                {p.desc ? <Text style={st.p}>{pick(lang, p.desc, p.descEn)}</Text> : null}
                <View style={{ flexDirection: 'row', marginTop: 4 }}><Btn label={t.directions} onPress={() => open(mapsUrl(p.place))} /></View>
              </View>
            </View>
          )}
        />
      ) : (
        <FlatList
          key="events"
          data={rows}
          keyExtractor={r => r.k}
          onViewableItemsChanged={onViewable}
          viewabilityConfig={viewConfig}
          ListHeaderComponent={filters}
          ListFooterComponent={footer}
          contentContainerStyle={st.list}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={doRefresh} />}
          ListEmptyComponent={<Text style={st.empty}>{tab === 'saved' ? t.emptySaved : t.empty}</Text>}
          renderItem={({ item: r }) =>
            r.ev ? <EventCard e={r.ev} lang={lang} t={t} fav={favs.includes(r.ev.id)} onFav={() => toggleFav(r.ev!.id)} onOpen={() => openDetail(r.ev!)} onDirections={() => track('directions', evProps(r.ev!))} />
              : <AdBanner ad={r.ad} lang={lang} t={t} contact={CONTACT_EMAIL} />}
        />
      )}

      <SafeAreaView edges={['bottom']} style={st.tabs}>
        {([['agenda', t.agenda, '📅'], ['places', t.places, '📍'], ['saved', `${t.saved} (${favs.length})`, favs.length ? '❤️' : '🤍']] as [Tab, string, string][]).map(([k, v, ic]) => (
          <Pressable key={k} onPress={() => setTab(k)} style={st.tab} accessibilityRole="tab" accessibilityState={{ selected: tab === k }}>
            <Text style={[st.tabI, tab !== k && { opacity: 0.55 }]}>{ic}</Text>
            <Text style={[st.tabT, tab === k && { color: C.blue, fontWeight: '800' }]}>{v}</Text>
            <View style={[st.tabBar, tab === k && { backgroundColor: C.blue }]} />
          </Pressable>
        ))}
      </SafeAreaView>

      <Modal visible={!!detail} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setDetail(null)}>
        {detail ? (
          <SafeAreaView style={{ flex: 1, backgroundColor: C.white }}>
            <ScrollView contentContainerStyle={{ padding: 20, gap: 12 }}>
              <View style={st.tagsRow}>
                {detail.featured ? <Tag label={t.featured} kind="gold" /> : null}
                <Tag label={CATS[detail.category][lang === 'es' ? 0 : 1]} />
                {detail.free ? <Tag label={t.free} kind="free" /> : detail.price ? <Tag label={detail.price} /> : null}
                {detail.tbc ? <Tag label={t.tbc} /> : null}
              </View>
              <Text style={st.dh}>{pick(lang, detail.title, detail.titleEn)}</Text>
              <Text style={st.meta}>{[fmtRange(detail, t), detail.time, detail.place, detail.zone].filter(Boolean).join(' · ')}</Text>
              {detail.desc ? <Text style={st.p}>{pick(lang, detail.desc, detail.descEn)}</Text> : null}
              <View style={st.tagsRow}>
                <Btn label={favs.includes(detail.id) ? t.unsave : t.save} on={favs.includes(detail.id)} onPress={() => toggleFav(detail.id)} />
                {detail.place && detail.place !== 'Nacional' ? <Btn label={t.directions} onPress={() => { track('directions', evProps(detail)); open(mapsUrl(detail.place)); }} /> : null}
                {detail.url ? <Btn label={t.info} onPress={() => { track('more_info', evProps(detail)); open(detail.url); }} /> : null}
                <Btn label={t.share} onPress={() => { track('share', evProps(detail)); Share.share({ message: [pick(lang, detail.title, detail.titleEn), fmtRange(detail, t), detail.place, detail.url].filter(Boolean).join('\n') }).catch(() => {}); }} />
              </View>
              <Text style={st.footT}>{t.check}</Text>
              <Btn label={t.close} onPress={() => setDetail(null)} />
            </ScrollView>
          </SafeAreaView>
        ) : null}
      </Modal>
    </SafeAreaView>
  );
}

function fmtRange(e: EventItem, t: (typeof STR)['es']) {
  const a = parseDay(e.start)!, b = parseDay(e.end) ?? a;
  const f = (d: Date) => `${t.days[d.getDay()]} ${d.getDate()} ${t.mons[d.getMonth()]} ${d.getFullYear()}`;
  return +a === +b ? f(a) : `${f(a)} – ${f(b)}`;
}

const st = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.blue },
  // Encabezado con el skyline de la ciudad visto desde la Cinta Costera (assets/header-skyline.jpg)
  header: { backgroundColor: C.deep, paddingHorizontal: 22, paddingTop: 30, paddingBottom: 60, minHeight: 250, overflow: 'hidden' },
  headerImg: { width: '100%', height: '100%' },
  headerTint: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(4,16,44,0.15)' },
  headerFade: { position: 'absolute', top: 0, bottom: 0, left: 0, width: '65%', backgroundColor: 'rgba(4,16,44,0.25)' },
  h1a: { color: C.white, fontSize: 28, fontWeight: '700', marginTop: 26, textShadowColor: 'rgba(0,10,40,0.8)', textShadowRadius: 8 },
  h1row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  h1b: { color: C.white, fontSize: 54, fontWeight: '900', lineHeight: 60, letterSpacing: -0.5, textShadowColor: 'rgba(0,10,40,0.85)', textShadowRadius: 10 },
  swoosh: { height: 6, width: '96%', backgroundColor: C.gold, borderRadius: 3, marginTop: 1, transform: [{ rotate: '-1.5deg' }] },
  flag: { fontSize: 40, marginTop: -6 },
  leadRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 18 },
  leadI: { fontSize: 15 },
  lead: { flexShrink: 1, color: C.white, fontSize: 15, fontWeight: '600', textShadowColor: 'rgba(0,10,40,0.9)', textShadowRadius: 6 },
  lang: { position: 'absolute', top: 16, right: 16, zIndex: 2, flexDirection: 'row', backgroundColor: C.white, borderRadius: 999, padding: 3,
    shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 4 },
  langB: { minHeight: 36, minWidth: 48, paddingHorizontal: 12, borderRadius: 999, justifyContent: 'center', alignItems: 'center' },
  langOn: { backgroundColor: C.deep },
  langT: { color: C.deep, fontWeight: '800', fontSize: 15 },
  searchWrap: { backgroundColor: C.white, paddingHorizontal: 16 },
  search: { marginTop: -28, minHeight: 54, borderRadius: 999, backgroundColor: C.white, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, gap: 10,
    borderWidth: 1, borderColor: '#e6ebf3', shadowColor: '#0d1b2e', shadowOpacity: 0.14, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 6 },
  searchI: { fontSize: 17 },
  searchIn: { flex: 1, fontSize: 16, color: C.ink, paddingVertical: 12 },
  list: { padding: 16, backgroundColor: C.white, flexGrow: 1 },
  filters: { gap: 10, marginBottom: 16, marginTop: 4 },
  chips: { paddingRight: 16 },
  empty: { textAlign: 'center', color: C.mut, padding: 32, borderWidth: 1.5, borderStyle: 'dashed', borderColor: C.line, borderRadius: 14 },
  place: { backgroundColor: C.white, borderRadius: 16, borderWidth: 1, borderColor: C.line, overflow: 'hidden', marginBottom: 16,
    shadowColor: '#0d1b2e', shadowOpacity: 0.08, shadowRadius: 10, shadowOffset: { width: 0, height: 3 }, elevation: 2 },
  placeImgBox: { width: '100%', aspectRatio: 16 / 9, backgroundColor: C.soft },
  placeImg: { width: '100%', height: '100%' },
  placeTag: { position: 'absolute', top: 12, left: 12, backgroundColor: 'rgba(255,255,255,0.94)', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  placeTagT: { fontSize: 12, fontWeight: '700', color: C.deep, letterSpacing: 0.3 },
  placeBody: { padding: 16, gap: 6 },
  h3: { fontSize: 19, fontWeight: '700', color: C.ink },
  meta: { fontSize: 14, color: C.mut },
  p: { fontSize: 16, color: C.ink, lineHeight: 23 },
  footer: { paddingVertical: 24, gap: 10, alignItems: 'center' },
  footT: { fontSize: 13, color: C.mut, textAlign: 'center' },
  footLink: { fontSize: 13, color: C.mut, textDecorationLine: 'underline', paddingVertical: 6 },
  link: { fontSize: 16, color: C.blue, fontWeight: '700', paddingVertical: 6 },
  tabs: { flexDirection: 'row', backgroundColor: C.white, borderTopWidth: 1, borderTopColor: C.line },
  tab: { flex: 1, alignItems: 'center', paddingTop: 8, minHeight: 58, gap: 2 },
  tabI: { fontSize: 20 },
  tabBar: { height: 3, width: '55%', marginTop: 6, borderRadius: 2 },
  tabT: { fontSize: 15, color: C.mut, fontWeight: '600' },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  dh: { fontSize: 28, fontWeight: '800', color: C.ink, lineHeight: 32 },
});

// Android no trae los formatos de fecha de Panamá: lo armamos a mano (16 dic 2026, 2:52 p. m.)
function fmtUpdated(d: Date, mons: string[], lang: string) {
  const h = d.getHours(), m = String(d.getMinutes()).padStart(2, '0'), h12 = h % 12 || 12;
  const ampm = lang === 'es' ? (h < 12 ? 'a. m.' : 'p. m.') : (h < 12 ? 'AM' : 'PM');
  return lang === 'es'
    ? `${d.getDate()} ${mons[d.getMonth()]} ${d.getFullYear()}, ${h12}:${m} ${ampm}`
    : `${mons[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}, ${h12}:${m} ${ampm}`;
}
