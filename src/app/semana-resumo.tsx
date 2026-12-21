import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useStore } from '@/lib/store';
import { ABR, DIAS, today } from '@/lib/dates';
import { monthColor } from '@/lib/planner';
import { HUMOR_EMOJI, nivel, selos, semana, sequencia } from '@/lib/jogo';
import { Field, IconBtn, Screen } from '@/components/ui';
import { C, F, R, SOMBRA } from '@/lib/theme';

const hm = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, '0') : ''}` : `${m} min`);

/** Sua semana em um olhar: os últimos 7 dias, com selos e o prêmio da semana. */
export default function SemanaResumo() {
  const docs = useStore((s) => s.docs);
  const t = today();
  const [soft, strong] = monthColor(t);
  const w = useMemo(() => semana(docs), [docs]);
  const sl = useMemo(() => selos(docs), [docs]);
  const seq = useMemo(() => sequencia(docs), [docs]);
  const nv = useMemo(() => nivel(docs), [docs]);
  const ini = w.dias[0].d, fim = w.dias[6].d;
  const maxMin = Math.max(30, ...w.dias.map((x) => x.estMin));
  const melhorDia = w.dias.reduce((a, x) => (x.estMin > a.estMin ? x : a), w.dias[0]);
  const dif = w.est - w.estAntes;
  const ganhos = sl.filter((x) => x.ok);
  const proximo = sl.find((x) => !x.ok);

  return (
    <Screen>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <View style={{ flex: 1 }}>
          <Text style={[st.ey, { color: strong }]}>🗓️ {ini.getDate()} de {ABR[ini.getMonth()]} a {fim.getDate()} de {ABR[fim.getMonth()]}</Text>
          <Text style={st.h1}>Sua semana em <Text style={{ fontFamily: F.titleItalic }}>um olhar</Text> 👀</Text>
        </View>
        <IconBtn icon="close" label="Fechar" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} size={26} color={C.ink} />
      </View>

      <View style={[st.card, { backgroundColor: soft, flexDirection: 'row', alignItems: 'center', gap: 16 }]}>
        <Text style={{ fontSize: 50 }}>{w.ativos >= 5 ? '🔥' : w.ativos ? '🌱' : '💤'}</Text>
        <View style={{ flex: 1 }}>
          <Text style={st.big}>{w.ativos} <Text style={{ fontSize: 22 }}>de 7 dias</Text></Text>
          <Text style={st.p}>
            {w.ativos > w.ativosAntes ? `Melhor que a semana anterior (${w.ativosAntes}). 📈` : w.ativos === w.ativosAntes ? 'Igual à semana anterior. Constância! 🌿' : `Na anterior foram ${w.ativosAntes}. Bora recuperar 💪`}
          </Text>
        </View>
      </View>

      <View style={[st.card, { backgroundColor: '#2F2B27', alignItems: 'center' }]}>
        <Text style={{ fontSize: 18, letterSpacing: 6 }}>✨🏅✨</Text>
        <Text style={[st.h2, { color: '#fff', marginTop: 6 }]}>{nv.emoji} Nível {nv.n} · {nv.nome}</Text>
        <Text style={{ fontFamily: F.body, fontSize: 13, color: '#EEE7DE', marginTop: 4, textAlign: 'center' }}>
          {ganhos.length} selo{ganhos.length === 1 ? '' : 's'} conquistado{ganhos.length === 1 ? '' : 's'}: {ganhos.map((x) => x.e).join(' ') || 'o primeiro vem logo!'}
        </Text>
        {proximo ? <Text style={{ fontFamily: F.bodyMed, fontSize: 13, color: '#F1DCC2', marginTop: 6, textAlign: 'center' }}>Próximo: {proximo.e} {proximo.n}{proximo.info ? ` (${proximo.info})` : ''}</Text> : null}
      </View>

      <View style={st.card}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <Text style={st.h2}>📚 Estudo</Text>
          <Text style={st.t}>{hm(w.est)} {dif ? <Text style={{ color: dif > 0 ? '#4F6B48' : C.muted }}>{dif > 0 ? '▲' : '▼'} {hm(Math.abs(dif))}</Text> : null}</Text>
        </View>
        <View style={st.barras}>
          {w.dias.map((x, i) => (
            <View key={i} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 4 }}>
              <Text style={{ fontSize: 13 }}>{x.estMin && x === melhorDia ? '👑' : !x.ativo ? '💤' : ''}</Text>
              <Text style={st.mini}>{x.estMin ? x.estMin : ''}</Text>
              <View style={{ width: '70%', maxWidth: 26, borderRadius: 8, height: Math.max(4, (x.estMin / maxMin) * 80), backgroundColor: x === melhorDia && x.estMin ? strong : x.estMin ? soft : C.hair }} />
              <Text style={st.mini}>{DIAS[x.d.getDay()]}</Text>
            </View>
          ))}
        </View>
        {melhorDia.estMin ? <Text style={st.muted}>👑 Seu melhor dia foi {DIAS[melhorDia.d.getDay()]}: {hm(melhorDia.estMin)}.</Text> : <Text style={st.muted}>Nenhum estudo registrado nesses dias.</Text>}
      </View>

      <View style={{ flexDirection: 'row', gap: 12, marginBottom: 14 }}>
        <View style={[st.card, { flex: 1, marginBottom: 0 }]}>
          <Text style={{ fontSize: 24 }}>📖</Text>
          <Text style={st.big2}>{w.pags} pág.</Text>
          <Text style={st.muted}>lidas na semana</Text>
        </View>
        <View style={[st.card, { flex: 1, marginBottom: 0 }]}>
          <Text style={{ fontSize: 24 }}>✨</Text>
          <Text style={st.big2}>{w.habPc == null ? '--' : `${w.habPc}%`}</Text>
          <Text style={st.muted}>dos hábitos feitos</Text>
        </View>
      </View>

      <View style={st.card}>
        <Text style={st.h2}>💭 Como você se sentiu</Text>
        <View style={{ flexDirection: 'row', marginTop: 12 }}>
          {w.dias.map((x, i) => (
            <View key={i} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
              <View style={st.humor}><Text style={{ fontSize: 22 }}>{x.mood ? HUMOR_EMOJI[x.mood - 1] : '·'}</Text></View>
              <Text style={st.mini}>{DIAS[x.d.getDay()]}</Text>
            </View>
          ))}
        </View>
      </View>

      {w.melhor ? (
        <View style={[st.card, { backgroundColor: C.sand }]}>
          <Text style={st.ey}>💬 Melhor momento da semana</Text>
          <Text style={st.citacao}>“{w.melhor.bom}”</Text>
          <Text style={st.muted}>você escreveu na {DIAS[w.melhor.d.getDay()]}, ao fechar o dia</Text>
        </View>
      ) : null}

      <View style={[st.card, { flexDirection: 'row', alignItems: 'center', gap: 14 }]}>
        <Text style={{ fontSize: 34 }}>🍿</Text>
        <View style={{ flex: 1 }}>
          <Text style={[st.ey, { color: strong }]}>Seu prêmio da semana</Text>
          <Field doc="t-cfg" path="app.premioSemana" placeholder="ex.: um episódio da série, sem culpa" />
          <Text style={st.muted}>{seq.dias >= 7 ? 'Você mereceu! Pode usar 🎉' : 'Libera com 7 dias seguidos 🔥'}</Text>
        </View>
      </View>

      <Pressable onPress={() => router.push('/revisao')} style={[st.btn, { backgroundColor: strong }]} accessibilityRole="button">
        <Text style={st.btnT}>🚀 Planejar a próxima semana</Text>
      </Pressable>
    </Screen>
  );
}

const st = StyleSheet.create({
  ey: { fontFamily: F.bodySemi, fontSize: 12, letterSpacing: 1.2, textTransform: 'uppercase', color: C.muted },
  h1: { fontFamily: F.title, fontSize: 32, color: C.ink, marginTop: 4, marginBottom: 14 },
  h2: { fontFamily: F.title, fontSize: 21, color: C.ink },
  card: { ...SOMBRA, backgroundColor: C.surface, borderRadius: R.lg, padding: 18, marginBottom: 14 },
  big: { fontFamily: F.title, fontSize: 44, color: C.ink, lineHeight: 48 },
  big2: { fontFamily: F.title, fontSize: 30, color: C.ink },
  t: { fontFamily: F.bodySemi, fontSize: 14, color: C.ink },
  p: { fontFamily: F.body, fontSize: 14, color: C.ink, lineHeight: 20 },
  muted: { fontFamily: F.body, fontSize: 12, color: C.muted, lineHeight: 17 },
  mini: { fontFamily: F.body, fontSize: 10, color: C.muted },
  barras: { flexDirection: 'row', height: 140, alignItems: 'flex-end', marginVertical: 12 },
  humor: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.sand, alignItems: 'center', justifyContent: 'center' },
  citacao: { fontFamily: F.titleItalic, fontSize: 21, color: C.ink, lineHeight: 27, marginVertical: 8 },
  btn: { minHeight: 54, borderRadius: 999, alignItems: 'center', justifyContent: 'center', marginBottom: 30 },
  btnT: { fontFamily: F.bodySemi, fontSize: 16, color: '#fff' },
});
