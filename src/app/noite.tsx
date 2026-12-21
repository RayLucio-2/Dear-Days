import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { useStore } from '@/lib/store';
import { addDays, key, today } from '@/lib/dates';
import { Task, monthColor } from '@/lib/planner';
import { moveTask, success, tap } from '@/lib/actions';
import { nivel, proximoAssunto, resumoDia, sequencia } from '@/lib/jogo';
import { Field, IconBtn, Screen } from '@/components/ui';
import { C, F, R, SOMBRA } from '@/lib/theme';

const NOITE = '#2E3445';
const NOTAS: [string, string][] = [['😩', 'difícil'], ['😕', 'meio assim'], ['🙂', 'ok'], ['😊', 'bom'], ['🤩', 'incrível']];
type Opcao = { e: string; t: string; s: string; i?: number };

/** Fechar o dia: 1 minuto à noite. Confere o que fez, guarda uma coisa boa e escolhe como amanhã começa. */
export default function Noite() {
  const docs = useStore((s) => s.docs);
  const set = useStore((s) => s.set);
  const push = useStore((s) => s.push);
  const t = today();
  const tk = key(t);
  const amanhaK = key(addDays(t, 1));
  const id = 'd-' + tk;
  const d = docs[id] || {};
  const [soft, strong] = monthColor(t);
  const r = resumoDia(docs, t);
  const seq = useMemo(() => sequencia(docs), [docs]);
  const nv = useMemo(() => nivel(docs), [docs]);
  const px = useMemo(() => proximoAssunto(docs), [docs]);
  const [pick, setPick] = useState(0);
  const [outra, setOutra] = useState('');

  const tl: (Task & { i: number })[] = (Array.isArray(d.tl) ? d.tl : []).map((x: Task, i: number) => ({ ...x, i })).filter((x: Task) => String(x?.t || '').trim());
  const feitas = tl.filter((x) => x.ok).length;
  const nota = Number(d.nota) || 0;

  const opcoes: Opcao[] = [
    ...tl.filter((x) => !x.ok).slice(0, 2).map((x) => ({ e: '⏭️', t: String(x.t), s: 'ficou de hoje · vai para amanhã', i: x.i })),
    ...(px?.assunto ? [{ e: '📚', t: `Estudar ${px.assunto}`, s: `${px.disc || px.mat.n} · 25 min` }] : []),
    { e: '✏️', t: '', s: 'outra coisa' },
  ];
  const escolha = opcoes[Math.min(pick, opcoes.length - 1)];
  const texto = escolha.t || outra.trim();

  function fechar() {
    if (texto) {
      set('d-' + amanhaK, 'comeca', texto);
      if (escolha.i != null) moveTask(tk, escolha.i, amanhaK);
      else {
        const ja = (Array.isArray(docs['d-' + amanhaK]?.tl) ? docs['d-' + amanhaK].tl : []).some((x: Task) => String(x?.t || '').trim() === texto);
        if (!ja) push('d-' + amanhaK, 'tl', { t: texto, ok: false });
      }
    }
    set(id, 'fechado', true);
    success();
  }

  return (
    <Screen>
      <View style={[st.topo, { backgroundColor: NOITE }]}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Text style={st.topoEy}>🌙 Leva 1 minuto</Text>
          <IconBtn icon="close" label="Fechar" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} size={24} color="#fff" />
        </View>
        <Text style={st.topoH}>Fechar o <Text style={{ fontFamily: F.titleItalic }}>dia</Text> ✨</Text>
        <Text style={st.topoS}>3 toques e você dorme sabendo que amanhã começa fácil.</Text>
      </View>

      {d.fechado ? (
        <View style={[st.card, { backgroundColor: soft, alignItems: 'center' }]}>
          <Text style={{ fontSize: 22, letterSpacing: 6 }}>🎉✨🌿✨🎉</Text>
          <Text style={[st.h2, { fontSize: 28, marginVertical: 8 }]}>Dia fechado!</Text>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
            <Text style={st.chip}>🔥 {seq.dias} {seq.dias === 1 ? 'dia' : 'dias'}</Text>
            <Text style={st.chip}>🌱 +1 broto</Text>
            <Text style={st.chip}>⭐ +{nv.xpHoje} XP hoje</Text>
          </View>
          {docs['d-' + amanhaK]?.comeca ? <Text style={[st.p, { textAlign: 'center', marginTop: 12 }]}>Amanhã começa com: <Text style={{ fontFamily: F.bodySemi }}>{String(docs['d-' + amanhaK].comeca)}</Text>. Boa noite 😴</Text> : <Text style={[st.p, { marginTop: 12 }]}>Boa noite 😴</Text>}
          <Pressable onPress={() => router.replace('/')} style={[st.btn, { backgroundColor: strong, marginTop: 16, alignSelf: 'stretch' }]} accessibilityRole="button"><Text style={st.btnT}>Voltar ao Início</Text></Pressable>
          <Pressable onPress={() => set(id, 'fechado', false)} style={{ padding: 10 }} accessibilityRole="button"><Text style={[st.muted, { color: C.ink }]}>Reabrir o dia</Text></Pressable>
        </View>
      ) : (
        <>
          <View style={st.card}>
            <Text style={st.h2}>1 · ✅ O que você fez hoje</Text>
            {tl.length ? (
              <View style={{ gap: 6, marginTop: 10 }}>
                {tl.map((x) => (
                  <Pressable key={x.i} onPress={() => { set(id, `tl.${x.i}.ok`, !x.ok); tap(); }} accessibilityRole="checkbox" accessibilityState={{ checked: !!x.ok }}
                    style={[st.linha, { backgroundColor: x.ok ? C.sand : C.bg }]}>
                    <Text style={{ fontSize: 18 }}>{x.ok ? '✅' : '⏳'}</Text>
                    <Text style={[st.p, { flex: 1 }, !x.ok && { color: C.muted }]}>{x.t}</Text>
                  </Pressable>
                ))}
              </View>
            ) : <Text style={[st.muted, { marginTop: 8 }]}>Nenhuma tarefa anotada hoje.</Text>}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
              {r.estMin ? <Text style={st.tag}>📚 {r.estMin} min de estudo</Text> : null}
              {r.pags ? <Text style={st.tag}>📖 {r.pags} páginas</Text> : null}
              {r.habs ? <Text style={st.tag}>✨ {r.habs} hábito{r.habs > 1 ? 's' : ''}</Text> : null}
              {r.agua ? <Text style={st.tag}>💧 {r.agua} copos</Text> : null}
              {r.desafio ? <Text style={st.tag}>🎯 desafio feito</Text> : null}
            </View>
            {tl.length ? <Text style={[st.muted, { marginTop: 10 }]}>{feitas} de {tl.length}. {feitas === tl.length ? 'Dia completo! 🏆' : feitas ? 'Ótimo dia, de verdade! 👏' : 'Amanhã é outro dia. Você apareceu, e isso conta. 💛'}</Text> : null}
          </View>

          <View style={st.card}>
            <Text style={st.h2}>2 · 💛 Como foi o dia?</Text>
            <View style={{ flexDirection: 'row', gap: 6, marginVertical: 12 }}>
              {NOTAS.map(([e, n], i) => {
                const on = nota === i + 1;
                return (
                  <Pressable key={n} onPress={() => { set(id, 'nota', on ? 0 : i + 1); tap(); }} accessibilityRole="radio" accessibilityState={{ selected: on }} accessibilityLabel={n}
                    style={[st.nota, on && { backgroundColor: soft, borderColor: strong }]}>
                    <Text style={{ fontSize: 26 }}>{e}</Text>
                  </Pressable>
                );
              })}
            </View>
            <Text style={st.muted}>Uma coisa boa de hoje. Daqui a 30 dias ela volta como 🎁 surpresa no Início.</Text>
            <Field doc={id} path="bom" placeholder="ex.: entendi a diferença entre anular e revogar 🤓" style={{ fontFamily: F.titleItalic, fontSize: 18 }} />
          </View>

          <View style={st.card}>
            <Text style={st.h2}>3 · 🌅 Amanhã começa com</Text>
            <View style={{ gap: 8, marginTop: 10 }}>
              {opcoes.map((o, i) => {
                const on = escolha === o;
                return (
                  <Pressable key={i} onPress={() => setPick(i)} accessibilityRole="radio" accessibilityState={{ selected: on }}
                    style={[st.opcao, on && { backgroundColor: soft, borderColor: strong }]}>
                    <Text style={{ fontSize: 22 }}>{o.e}</Text>
                    <View style={{ flex: 1 }}>
                      {o.t ? <Text style={st.t}>{o.t}</Text> : (
                        on ? <TextInput value={outra} onChangeText={setOutra} placeholder="ex.: caminhar 20 min" placeholderTextColor={C.placeholder} autoFocus style={[st.t, st.inp]} /> : <Text style={st.t}>Outra coisa</Text>
                      )}
                      <Text style={st.muted}>{o.s}</Text>
                    </View>
                    <View style={[st.radio, on && { borderWidth: 6, borderColor: strong }]} />
                  </Pressable>
                );
              })}
            </View>
          </View>

          <Pressable onPress={fechar} style={[st.btn, { backgroundColor: NOITE, marginBottom: 30 }]} accessibilityRole="button">
            <Text style={st.btnT}>🌙 Fechar o dia e ganhar o broto</Text>
          </Pressable>
        </>
      )}
    </Screen>
  );
}

const st = StyleSheet.create({
  topo: { borderRadius: R.lg, padding: 20, marginBottom: 14 },
  topoEy: { fontFamily: F.bodySemi, fontSize: 12, letterSpacing: 1.2, textTransform: 'uppercase', color: '#C9D3E6', marginTop: 4 },
  topoH: { fontFamily: F.title, fontSize: 34, color: '#fff', marginTop: 4 },
  topoS: { fontFamily: F.body, fontSize: 14, color: '#E3E8F2', lineHeight: 20, marginTop: 4 },
  card: { ...SOMBRA, backgroundColor: C.surface, borderRadius: R.lg, padding: 18, marginBottom: 14 },
  h2: { fontFamily: F.title, fontSize: 21, color: C.ink },
  t: { fontFamily: F.bodyMed, fontSize: 15, color: C.ink },
  p: { fontFamily: F.body, fontSize: 14, color: C.ink, lineHeight: 20 },
  muted: { fontFamily: F.body, fontSize: 12, color: C.muted, lineHeight: 17 },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 12, paddingHorizontal: 10, minHeight: 44 },
  tag: { fontFamily: F.bodyMed, fontSize: 12, color: C.ink, backgroundColor: C.sand, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 5, overflow: 'hidden' },
  nota: { flex: 1, minHeight: 54, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: C.bg, borderWidth: 2, borderColor: 'transparent' },
  opcao: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 16, padding: 12, minHeight: 60, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.bg },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 1.6, borderColor: C.faint, backgroundColor: C.surface },
  inp: { padding: 0, minHeight: 28, outlineStyle: 'none' } as any,
  btn: { minHeight: 54, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  btnT: { fontFamily: F.bodySemi, fontSize: 16, color: '#fff' },
  chip: { fontFamily: F.bodySemi, fontSize: 13, color: '#2F2B27', backgroundColor: '#fff', borderRadius: 99, paddingHorizontal: 12, paddingVertical: 6, overflow: 'hidden' },
});
