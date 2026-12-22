/**
 * Topo da página Estudos (estilo rosé): meta da semana, frase, cursos,
 * matérias em foco, cronograma semanal e últimas sessões. Os controles
 * completos (sessões, revisões, planos) continuam logo abaixo, na página.
 */
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useStore } from '@/lib/store';
import { addDays, today } from '@/lib/dates';
import { discsDe, materias, MateriaPlus, minutosSemana, progresso, sessoesDia } from '@/lib/estudos';
import { useWide } from '@/lib/layout';
import { Anel, ILUSTRA } from './Painel';
import { Field } from './ui';
import { C, DARK, F, R, SOMBRA } from '@/lib/theme';

const SALVIA = '#7E9470';
const DIAS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const h = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, '0') : ''}` : `${m}min`);

function Cab({ icon, t, onVer }: { icon: any; t: string; onVer?: () => void }) {
  return (
    <View style={st.cab}>
      <Ionicons name={icon} size={20} color={C.ink} />
      <Text style={st.cabT}>{t}</Text>
      {onVer ? <Pressable onPress={onVer} hitSlop={8}><Text style={st.ver}>Ver todos →</Text></Pressable> : null}
    </View>
  );
}

export function PainelEstudos({ onAbrir, onComecar }: { onAbrir: (id: string) => void; onComecar: (id: string) => void }) {
  const docs = useStore((s) => s.docs);
  const wide = useWide();
  const mats = materias(docs) as MateriaPlus[];
  const sem = minutosSemana(docs);
  const meta = mats.reduce((a, m) => a + (Number(m.meta) || 0), 0);
  const pc = meta ? sem / meta : 0;
  const foco = mats.find((m) => discsDe(m).length) ?? mats[0];
  const ultimas = Array.from({ length: 21 }, (_, i) => addDays(today(), -i))
    .flatMap((d) => sessoesDia(docs, d).map((x) => ({ ...x, d })).reverse())
    .slice(0, 4);
  const linha = (itens: React.ReactNode[], pesos?: number[]) => wide
    ? <View style={st.cols}>{itens.map((x, i) => <View key={i} style={{ flex: pesos?.[i] ?? 1, minWidth: 0 }}>{x}</View>)}</View>
    : <>{itens.map((x, i) => <View key={i}>{x}</View>)}</>;

  if (!mats.length) return null;

  return (
    <View>
      {linha([
        <View key="m" style={[st.card, st.meta]}>
          <View style={{ width: '100%' }}><Cab icon="locate-outline" t="Minha Meta de Estudos" /></View>
          <Anel pc={pc} size={110} />
          <View style={{ flex: 1, minWidth: 180, gap: 8 }}>
            <Text style={st.t}>{meta ? `Estudar ${h(meta)} nesta semana` : 'Estudos nos últimos 7 dias'}</Text>
            <View style={st.trilho}><View style={[st.enche, { width: `${Math.min(1, pc) * 100}%` }]} /></View>
            <Text style={[st.t, { alignSelf: 'flex-end', fontFamily: F.bodyMed }]}>{h(sem)}{meta ? ` / ${h(meta)}` : ''}</Text>
          </View>
        </View>,
        <View key="f" style={[st.card, st.frase]}>
          <Text style={st.fraseT}>{pc >= 1 ? 'Meta da semana cumprida. Que orgulho!' : pc >= 0.4 ? 'Você está no caminho certo!' : 'Um pouco todo dia já faz diferença.'}</Text>
          <Ionicons name="heart-outline" size={26} color={C.ink} style={{ alignSelf: 'center', marginTop: 8 }} />
          <Image source={ILUSTRA.xicara} style={st.fraseImg} resizeMode="contain" accessibilityIgnoresInvertColors />
        </View>,
      ], [1.5, 1])}

      {linha([
        <View key="c" style={st.card}>
          <Cab icon="library-outline" t="Meus Cursos" />
          {mats.slice(0, 3).map((m) => {
            const p = progresso(m);
            const ms = minutosSemana(docs, m.id), mt = Number(m.meta) || 0;
            const v = p.total ? p.pc : mt ? Math.min(1, ms / mt) : 0;
            return (
              <View key={m.id} style={st.curso}>
                <View style={st.cursoIc}><Ionicons name="school" size={22} color="#5C7A9C" /></View>
                <View style={{ flex: 1, minWidth: 0, gap: 5 }}>
                  <Text style={st.cursoN} numberOfLines={2}>{m.n}</Text>
                  <Text style={st.muted}>{mt ? `${h(ms)} de ${h(mt)} na semana` : `${h(ms)} na semana`}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <View style={[st.trilho, { flex: 1 }]}><View style={[st.enche, { width: `${v * 100}%` }]} /></View>
                    <Text style={st.muted}>{Math.round(v * 100)}%</Text>
                  </View>
                </View>
              </View>
            );
          })}
          <Pressable onPress={() => onComecar(mats[0].id)} style={st.btn} accessibilityRole="button">
            <Text style={st.btnT}>Continuar estudo</Text><Ionicons name="arrow-forward" size={16} color="#fff" />
          </Pressable>
        </View>,
        <View key="d" style={st.card}>
          <Cab icon="checkmark-done-outline" t="Matérias em Foco" onVer={foco ? () => router.push({ pathname: '/estudo', params: { id: foco.id } }) : undefined} />
          {foco && discsDe(foco).length ? discsDe(foco).slice(0, 6).map((d) => {
            const feita = d.top.length > 0 && d.top.every((x) => x.ok);
            return (
              <Pressable key={d.id} onPress={() => router.push({ pathname: '/estudo', params: { id: foco.id } })} style={st.disc}>
                <Ionicons name={feita ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={feita ? SALVIA : C.faint} />
                <Text style={[st.t, { flex: 1 }]} numberOfLines={1}>{d.n}</Text>
                {d.top.length ? <Text style={st.muted}>{d.top.filter((x) => x.ok).length}/{d.top.length}</Text> : null}
              </Pressable>
            );
          }) : (
            <Pressable onPress={() => foco && onAbrir(foco.id)}><Text style={st.muted}>Cadastre disciplinas e assuntos em “Ver progresso” para acompanhar aqui.</Text></Pressable>
          )}
        </View>,
        <View key="s" style={st.card}>
          <Cab icon="calendar-outline" t="Cronograma Semanal" />
          {DIAS.map((n, i) => (
            <View key={n} style={st.crono}>
              <View style={st.cronoD}><Text style={st.cronoDT}>{n}</Text></View>
              <Field doc="t-est" path={`crono.${i + 1}`} placeholder="o que estudar" style={st.cronoF} />
            </View>
          ))}
        </View>,
      ])}

      {linha([
        <View key="u" style={st.card}>
          <Cab icon="time-outline" t="Últimas Sessões" />
          {!ultimas.length ? <Text style={st.muted}>Quando você estudar, as sessões aparecem aqui.</Text> : null}
          {ultimas.map((x, i) => (
            <View key={i} style={st.sessao}>
              <Ionicons name="checkmark-circle" size={22} color={SALVIA} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={st.t} numberOfLines={1}>{x.o || mats.find((m) => m.id === x.m)?.n || 'Estudo'}</Text>
                <Text style={st.muted}>{h(Number(x.min) || 0)} · {String(x.d.getDate()).padStart(2, '0')}/{String(x.d.getMonth() + 1).padStart(2, '0')}</Text>
              </View>
            </View>
          ))}
        </View>,
        <View key="q" style={[st.card, st.frase, { minHeight: 170 }]}>
          <Text style={st.fraseT}>“O conhecimento é o primeiro passo para realizar seus sonhos.”</Text>
          <Image source={ILUSTRA.folhas} style={[st.fraseImg, { opacity: 0.6 }]} resizeMode="contain" accessibilityIgnoresInvertColors />
        </View>,
      ], [1, 1.6])}
    </View>
  );
}

const st = StyleSheet.create({
  cols: { flexDirection: 'row', gap: 18, alignItems: 'stretch' },
  card: { ...SOMBRA, backgroundColor: C.surface, borderRadius: R.lg, padding: 20, marginBottom: 16 },
  cab: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  cabT: { fontFamily: F.title, fontSize: 20, color: C.ink, flex: 1 },
  ver: { fontFamily: F.body, fontSize: 12, color: C.muted },
  t: { fontFamily: F.body, fontSize: 14, color: C.ink },
  muted: { fontFamily: F.body, fontSize: 12, color: C.muted },
  trilho: { height: 8, borderRadius: 4, backgroundColor: DARK ? '#3A2F2B' : '#F1E5DE', overflow: 'hidden' },
  enche: { height: 8, borderRadius: 4, backgroundColor: SALVIA },
  meta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 20 },
  frase: { justifyContent: 'center', backgroundColor: DARK ? '#33262A' : '#F8E1DD', overflow: 'hidden', paddingRight: 110 },
  fraseT: { fontFamily: F.titleItalic, fontSize: 21, color: C.ink, textAlign: 'center', lineHeight: 29 },
  fraseImg: { position: 'absolute', right: -10, bottom: -16, width: 130, height: 140 },
  curso: { flexDirection: 'row', gap: 12, alignItems: 'center', marginBottom: 12 },
  cursoIc: { width: 52, height: 52, borderRadius: 16, backgroundColor: '#E1EAF3', alignItems: 'center', justifyContent: 'center' },
  cursoN: { fontFamily: F.bodyMed, fontSize: 14, color: C.ink },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#61784F', borderRadius: 999, minHeight: 44, paddingHorizontal: 20, alignSelf: 'center', marginTop: 4 },
  btnT: { fontFamily: F.bodyMed, fontSize: 14, color: '#fff' },
  disc: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 38 },
  crono: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  cronoD: { width: 46, minHeight: 34, borderRadius: 10, backgroundColor: DARK ? '#2C2421' : '#ECE5F5', alignItems: 'center', justifyContent: 'center' },
  cronoDT: { fontFamily: F.bodyMed, fontSize: 13, color: C.ink },
  cronoF: { flex: 1, minHeight: 34, backgroundColor: DARK ? '#2C2421' : '#F8F1F8', borderRadius: 10, paddingHorizontal: 10, borderBottomWidth: 0 },
  sessao: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
});
