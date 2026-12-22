import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useStore } from '@/lib/store';
import { addDays, DIAS, fromKey, holiday, key, MESES, minutes, pad, sunday, today } from '@/lib/dates';
import { dayInfo, dayQueue, habits, habOn, MOODC, monthColor } from '@/lib/planner';
import { materias, sessoesDia } from '@/lib/estudos';
import { fraseDoDia, ILUSTRA } from '@/components/Painel';
import { useWide } from '@/lib/layout';
import { Btn, Cabecalho, Card, DocCheck, Field, Fold, IconBtn, Row, Screen, Section, T } from '@/components/ui';
import { Face } from '@/components/art';
import { C, DARK, F, PASTEL, R, SOMBRA, Tom } from '@/lib/theme';

const TONS: Tom[] = ['menta', 'ceu', 'lilas', 'rosa', 'sol', 'pessego'];
const DIAS_C = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

/** Semana (igual ao planner web): compromissos de cada dia, prioridades e a fazer em w-<domingo>. */
export default function Semana() {
  const cur = useStore((s) => s.cur);
  const setCur = useStore((s) => s.setCur);
  const docs = useStore((s) => s.docs);
  const wide = useWide();
  const d = fromKey(cur);
  const s0 = sunday(d), e = addDays(s0, 6);
  const id = 'w-' + key(s0);
  const tk = key(today());
  const [, strong] = monthColor(d);
  const thisWeek = key(sunday(today())) === key(s0);

  // tarefas de cada dia, para a grade
  const dias = Array.from({ length: 7 }, (_, i) => {
    const x = addDays(s0, i);
    const itens = dayQueue(docs, x)
      .map((q) => (q.kind === 'task' ? { t: String(q.task.t || ''), time: q.task.time || '', ok: q.ok, cat: Number(q.task.cat) || 0 }
        : q.kind === 'rule' ? { t: q.r.t, time: q.r.time || '', ok: q.ok, cat: Number(q.r.cat) || 0 } : null))
      .filter((q): q is NonNullable<typeof q> => !!q && !!q.t.trim());
    return { x, k: key(x), itens, inf: dayInfo(docs, x) };
  });
  const feitas = dias.reduce((a, d0) => a + d0.inf.done, 0), total = dias.reduce((a, d0) => a + d0.inf.total, 0);
  // minutos de estudo dos 7 dias desta semana
  const estMin = dias.reduce((a, d0) => a + sessoesDia(docs, d0.x).reduce((t, x) => t + (Number(x.min) || 0), 0), 0);
  const hs = habits(docs).slice(0, 3);
  const habN = (h: string) => dias.filter((d0) => habOn(docs, h, d0.x)).length;
  const horas = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? pad(m % 60) : ''}` : `${m}min`);
  const metaEst = materias(docs).reduce((a, m) => a + (Number((m as any).meta) || 0), 0);

  const grade = (
    <View style={[st.card, { padding: 14 }]}>
      <Row style={{ justifyContent: 'center', gap: 10, marginBottom: 10 }}>
        <IconBtn icon="chevron-back" label="Semana anterior" onPress={() => setCur(key(addDays(d, -7)))} size={16} />
        <Text style={st.semT}>{DIAS_C[0]} {pad(s0.getDate())}/{pad(s0.getMonth() + 1)} – {DIAS_C[6]} {pad(e.getDate())}/{pad(e.getMonth() + 1)}</Text>
        <IconBtn icon="chevron-forward" label="Próxima semana" onPress={() => setCur(key(addDays(d, 7)))} size={16} />
      </Row>
      <ScrollView horizontal={!wide} showsHorizontalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }}>
        <View style={{ flexDirection: 'row', gap: 6, flexGrow: 1 }}>
          {dias.map(({ x, k, itens, inf }, i) => {
            const hoje = k === tk;
            return (
              <View key={k} style={[st.col7, !wide && { width: 118 }]}>
                <Pressable onPress={() => { setCur(k); router.navigate('/dia'); }} accessibilityRole="button" accessibilityLabel={`Abrir ${DIAS[i]} ${x.getDate()}`}
                  style={[st.colHead, hoje && { backgroundColor: '#61784F' }]}>
                  <Text style={[st.colD, hoje && { color: '#fff' }]}>{DIAS_C[i]}</Text>
                  <Text style={[st.colN, hoje && { color: '#fff' }]}>{pad(x.getDate())}/{pad(x.getMonth() + 1)}</Text>
                </Pressable>
                {holiday(x) ? <Text style={st.fer} numberOfLines={1}>{holiday(x)}</Text> : null}
                {itens.slice(0, 6).map((q, j) => {
                  const tom = PASTEL[TONS[(q.cat + j) % TONS.length]];
                  return (
                    <Pressable key={j} onPress={() => { setCur(k); router.navigate('/dia'); }} style={[st.bloco, { backgroundColor: tom.bg }, q.ok && { opacity: 0.55 }]}>
                      {q.time && minutes(q.time) != null ? <Text style={[st.blocoH, { color: tom.fg }]}>{q.time}</Text> : null}
                      <Text style={[st.blocoT, q.ok && { textDecorationLine: 'line-through' }]} numberOfLines={2}>{q.t}</Text>
                    </Pressable>
                  );
                })}
                {itens.length > 6 ? <Text style={st.mais}>+{itens.length - 6}</Text> : null}
                {!itens.length ? <Text style={st.vazio}>livre</Text> : null}
                {inf.mood ? <View style={[st.dot, { backgroundColor: MOODC[inf.mood - 1], alignSelf: 'center', marginTop: 4 }]} /> : null}
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );

  const lado = (
    <>
      <Card title="Prioridades da semana">
        {[0, 1, 2, 3, 4].map((i) => (
          <Row key={i}><View style={st.num}><Text style={st.numT}>{i + 1}</Text></View><Field doc={id} path={`prios.${i}`} placeholder={i === 0 ? 'O que precisa acontecer' : ''} /></Row>
        ))}
      </Card>
      <Card title="Metas da semana">
        <View style={st.meta}>
          <Ionicons name="school-outline" size={20} color="#61784F" />
          <View style={{ flex: 1, gap: 6 }}>
            <Row style={{ justifyContent: 'space-between' }}><Text style={st.metaT}>Estudar{metaEst ? ` ${horas(metaEst)}` : ''}</Text><Text style={st.metaN}>{horas(estMin)}{metaEst ? `/${horas(metaEst)}` : ''}</Text></Row>
            <View style={st.trilho}><View style={[st.enche, { width: `${metaEst ? Math.min(1, estMin / metaEst) * 100 : estMin ? 100 : 0}%`, backgroundColor: '#8FA382' }]} /></View>
          </View>
        </View>
        {hs.map((h, j) => (
          <View key={h.id} style={st.meta}>
            <Ionicons name="leaf-outline" size={20} color={['#C9707A', '#B08A68', '#9A84C4'][j % 3]} />
            <View style={{ flex: 1, gap: 6 }}>
              <Row style={{ justifyContent: 'space-between' }}><Text style={st.metaT} numberOfLines={1}>{h.n}</Text><Text style={st.metaN}>{habN(h.id)}/7</Text></Row>
              <View style={st.trilho}><View style={[st.enche, { width: `${(habN(h.id) / 7) * 100}%`, backgroundColor: ['#E89AA2', '#DDB48E', '#B9A5DA'][j % 3] }]} /></View>
            </View>
          </View>
        ))}
      </Card>
    </>
  );

  const resumo = (
    <View style={st.card}>
      <Row style={{ gap: 10, marginBottom: 12 }}><Ionicons name="bar-chart-outline" size={20} color={C.ink} /><Text style={st.cardT}>Resumo da semana</Text></Row>
      <Row style={{ justifyContent: 'space-around' }}>
        <View style={st.res}><Text style={st.resN}>{horas(estMin)}</Text><Text style={st.resL}>Estudos</Text></View>
        <View style={st.res}><Text style={st.resN}>{feitas}/{total}</Text><Text style={st.resL}>Tarefas</Text></View>
        <View style={st.res}><Text style={st.resN}>{hs.length ? Math.round((hs.reduce((a, h) => a + habN(h.id), 0) / (hs.length * 7)) * 100) : 0}%</Text><Text style={st.resL}>Hábitos</Text></View>
      </Row>
    </View>
  );
  const frase = (
    <View style={[st.card, st.frase]}>
      <Text style={st.fraseT}>{fraseDoDia(addDays(s0, 5))}</Text>
      <Image source={ILUSTRA.folhas} style={st.fraseImg} resizeMode="contain" accessibilityIgnoresInvertColors />
    </View>
  );

  return (
    <Screen largo>
      <Cabecalho titulo="Semana" linha={`${pad(s0.getDate())} a ${pad(e.getDate())} de ${MESES[e.getMonth()]} de ${e.getFullYear()}`}
        direita={!thisWeek ? <Btn kind="soft" title="Esta semana" onPress={() => setCur(tk)} style={{ minHeight: 34, paddingHorizontal: 12 }} /> : undefined} />

      {wide ? (
        <View style={st.cols}>
          <View style={{ flex: 2.2, minWidth: 0 }}>{grade}</View>
          <View style={{ flex: 1, minWidth: 0 }}>{lado}</View>
        </View>
      ) : (<>{grade}{lado}</>)}
      {wide ? <View style={st.cols}><View style={{ flex: 1 }}>{resumo}</View><View style={{ flex: 1.3 }}>{frase}</View></View> : (<>{resumo}{frase}</>)}

      <Section title="Planejar" />
      <View style={wide ? st.cols : null}>
        <View style={wide ? { flex: 1 } : null}>
          <Card title="A fazer">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <Row key={i}>
                <DocCheck doc={id} path={`todo.${i}.ok`} color={strong} label="Feito" />
                <Field doc={id} path={`todo.${i}.t`} placeholder={i === 0 ? 'Tarefas da semana' : ''} style={docs[id]?.todo?.[i]?.ok ? { textDecorationLine: 'line-through', color: C.muted } : undefined} />
              </Row>
            ))}
          </Card>
          <Card title="Humor da semana">
            <Row style={{ justifyContent: 'space-between' }}>
              {dias.map(({ inf }, i) => (
                <View key={i} style={{ alignItems: 'center', gap: 4 }}>
                  <T muted small>{DIAS[i]}</T>
                  {inf.mood ? <Face i={inf.mood - 1} size={32} /> : <View style={st.empty} />}
                </View>
              ))}
            </Row>
            <T muted small style={{ marginTop: 8 }}>Marque o humor na página de cada dia.</T>
          </Card>
        </View>
        <View style={wide ? { flex: 1.3 } : null}>
          <Fold id="sem-comp" title="Compromissos e lembretes" icon="reader-outline" color={strong} summary="um campo para cada dia">
            {dias.map(({ x }, i) => (
              <View key={i} style={{ marginBottom: 8 }}>
                <Text style={[st.colD, { color: x.getDay() === today().getDay() && thisWeek ? strong : C.muted, marginBottom: 2 }]}>{DIAS[i]} {pad(x.getDate())}/{pad(x.getMonth() + 1)}</Text>
                <Field doc={id} path={`days.${i}`} multiline placeholder="Compromissos e lembretes" style={st.area} />
              </View>
            ))}
          </Fold>
        </View>
      </View>
    </Screen>
  );
}

const st = StyleSheet.create({
  card: { ...SOMBRA, backgroundColor: C.surface, borderRadius: R.lg, padding: 20, marginBottom: 16 },
  cardT: { fontFamily: F.title, fontSize: 20, color: C.ink },
  cols: { flexDirection: 'row', gap: 18, alignItems: 'flex-start' },
  semT: { fontFamily: F.bodySemi, fontSize: 14, color: C.ink },
  col7: { flex: 1, minWidth: 0, gap: 6 },
  colHead: { alignItems: 'center', paddingVertical: 8, borderRadius: 12, backgroundColor: DARK ? '#2C2421' : '#F8EEE9' },
  colD: { fontFamily: F.bodySemi, fontSize: 13, color: C.ink },
  colN: { fontFamily: F.body, fontSize: 11, color: C.muted },
  fer: { fontFamily: F.body, fontSize: 10, color: C.danger, textAlign: 'center' },
  bloco: { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 7, minHeight: 44 },
  blocoH: { fontFamily: F.bodySemi, fontSize: 10.5 },
  blocoT: { fontFamily: F.body, fontSize: 12, color: C.ink, lineHeight: 15 },
  mais: { fontFamily: F.body, fontSize: 11, color: C.muted, textAlign: 'center' },
  vazio: { fontFamily: F.titleItalic, fontSize: 13, color: C.faint, textAlign: 'center', marginTop: 10 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  num: { width: 26, height: 26, borderRadius: 13, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  numT: { fontFamily: F.bodyMed, fontSize: 12, color: C.ink },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  metaT: { fontFamily: F.body, fontSize: 14, color: C.ink, flex: 1 },
  metaN: { fontFamily: F.body, fontSize: 13, color: C.ink },
  trilho: { height: 7, borderRadius: 4, backgroundColor: DARK ? '#3A2F2B' : '#F1E5DE', overflow: 'hidden' },
  enche: { height: 7, borderRadius: 4 },
  res: { alignItems: 'center', gap: 2 },
  resN: { fontFamily: F.bodySemi, fontSize: 24, color: C.ink, fontVariant: ['tabular-nums'] },
  resL: { fontFamily: F.body, fontSize: 12, color: C.muted },
  frase: { minHeight: 130, justifyContent: 'center', backgroundColor: DARK ? '#33262A' : '#F8E1DD', overflow: 'hidden', paddingRight: 120 },
  fraseT: { fontFamily: F.titleItalic, fontSize: 22, color: C.ink, lineHeight: 30, textAlign: 'center' },
  fraseImg: { position: 'absolute', right: -10, bottom: -30, width: 130, height: 150, opacity: 0.7 },
  area: { minHeight: 56 },
  empty: { width: 32, height: 32, borderRadius: 16, backgroundColor: C.sand },
});
