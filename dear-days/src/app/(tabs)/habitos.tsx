import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useStore } from '@/lib/store';
import { fromKey, key, mkey, today } from '@/lib/dates';
import { HAB_CORES, habits, streakInfo, uid } from '@/lib/planner';
import { depoisDe, HabitoPlano, IDENTIDADES, marcaEm, MINIMO, ontemNaoDeu, proximosDaPilha, votosDoMes } from '@/lib/atomico';
import { success, tap } from '@/lib/actions';
import { Btn, Card, Field, IconBtn, Row, Screen, T, s as ui } from '@/components/ui';
import { MonthNav } from '@/components/MonthNav';
import { C, F, R } from '@/lib/theme';

/** Cor do hábito: campo novo "cor"; os antigos usavam "cat" (azul, rosa, verde, areia). */
const corDe = (h: any) => HAB_CORES[(typeof h.cor === 'number' ? h.cor : [1, 0, 5, 4][h.cat || 0]) % HAB_CORES.length].c;

export default function Habitos() {
  const cur = useStore((s) => s.cur);
  const docs = useStore((s) => s.docs);
  const { push } = useStore.getState();
  const d = fromKey(cur);
  const y = d.getFullYear(), m = d.getMonth();
  const n = new Date(y, m + 1, 0).getDate();
  const t = today();
  const mesAtual = y === t.getFullYear() && m === t.getMonth();
  const hs = habits(docs) as HabitoPlano[];
  const passed = y < t.getFullYear() || (y === t.getFullYear() && m < t.getMonth()) ? n : mesAtual ? t.getDate() : 0;
  const [novo, setNovo] = useState('');
  const [aberto, setAberto] = useState<string | null>(null);
  const votos = votosDoMes(docs, d);

  function add() {
    const nome = novo.trim();
    if (!nome) return;
    const id = uid('h');
    push('t-habs', 'hl', { id, n: nome, cor: hs.length % HAB_CORES.length, criado: key(t) });
    setNovo('');
    setAberto(id); // já abre o plano do hábito
  }

  return (
    <Screen>
      <MonthNav eyebrow="Hábitos" />

      {hs.length ? (
        <View style={st.votos}>
          <Text style={st.votosN}>{votos}</Text>
          <View style={{ flex: 1 }}>
            <Text style={st.votosT}>voto{votos === 1 ? '' : 's'} {mesAtual ? 'este mês' : 'neste mês'} para quem você quer ser</Text>
            <T muted small style={{ lineHeight: 18 }}>Cada vez que você faz, mesmo na versão de 2 minutos, é um voto a favor de quem quer se tornar.</T>
          </View>
        </View>
      ) : (
        <Card>
          <T muted style={{ lineHeight: 21 }}>Escolha poucos hábitos para começar. Dois ou três já fazem diferença. Para cada um, vamos pensar em quem você quer ser, quando e onde vai fazer, e uma versão tão pequena que dá para fazer até no pior dia.</T>
        </Card>
      )}

      {hs.map((h) => (
        <HabitoCard key={h.id} h={h} docs={docs} ano={y} mes={m} n={n} passed={passed} mesAtual={mesAtual}
          aberto={aberto === h.id} onPlano={() => setAberto(aberto === h.id ? null : h.id)} />
      ))}

      {hs.length ? <T muted small style={{ marginBottom: 12, textAlign: 'center', lineHeight: 18 }}>A regra é nunca falhar duas vezes seguidas. Perdeu um dia? Hoje vale a versão de 2 minutos.</T> : null}

      <Card title="Novo hábito">
        <Row>
          <TextInput style={ui.input} value={novo} onChangeText={setNovo} placeholder="ex.: ler 10 páginas" placeholderTextColor={C.placeholder} onSubmitEditing={add} returnKeyType="done" />
          <Btn title="Adicionar" onPress={add} />
        </Row>
      </Card>
    </Screen>
  );
}

function HabitoCard({ h, docs, ano, mes, n, passed, mesAtual, aberto, onPlano }: {
  h: HabitoPlano; docs: any; ano: number; mes: number; n: number; passed: number; mesAtual: boolean; aberto: boolean; onPlano: () => void;
}) {
  const { set } = useStore.getState();
  const [fundo, vazia, cheia] = corDe(h);
  const t = today();
  const mid = 'm-' + mkey(new Date(ano, mes, 1));
  const hk = docs[mid]?.hk?.[h.id] || {};
  let k = 0;
  for (let i = 1; i <= n; i++) if (hk[i]) k++;
  const pc = Math.round((k / (passed || n)) * 100);
  const { n: sk, folgas } = streakInfo(docs, h.id);
  const hoje = marcaEm(docs, h.id, t);
  const tmid = 'm-' + mkey(t);
  const marcarHoje = (v: true | 'm' | false) => { set(tmid, `hk.${h.id}.${t.getDate()}`, v); if (v) success(); };
  const pilha = proximosDaPilha(docs, h.id).filter((x) => !marcaEm(docs, x.id, t));
  const depois = depoisDe(docs, h);
  const falhou = ontemNaoDeu(docs, h);
  const plano = [h.quando, h.onde ? `em ${h.onde}` : '', depois ? `depois de ${depois.toLowerCase()}` : ''].filter(Boolean).join(' · ');

  return (
    <View style={[st.card, { backgroundColor: fundo }]}>
      <Row style={{ gap: 10 }}>
        <Text style={[st.name, { flex: 1 }]}>{h.n || 'Sem nome'}</Text>
        <View style={[st.pill, { backgroundColor: vazia }]}><Text style={[st.pillT, { color: cheia }]}>{pc}%</Text></View>
        <IconBtn icon={aberto ? 'chevron-up' : 'options-outline'} label={aberto ? 'Fechar o plano do hábito' : 'Plano do hábito'} size={20} color={C.muted} onPress={onPlano} />
      </Row>
      {h.quem ? <Text style={st.quem}>Sou uma pessoa que {h.quem}</Text> : null}
      {plano ? (
        <Row style={{ gap: 6, marginTop: 4 }}>
          <Ionicons name="time-outline" size={14} color={C.muted} />
          <Text style={st.plano}>{plano}</Text>
        </Row>
      ) : null}

      {aberto ? <Plano h={h} docs={docs} onFechar={onPlano} /> : null}

      {/* Hoje */}
      {mesAtual && !aberto ? (
        <View style={[st.hoje, { backgroundColor: C.glass }]}>
          {hoje ? (
            <>
              <Row style={{ gap: 8 }}>
                <Ionicons name="checkmark-circle" size={20} color={cheia} />
                <Text style={st.hojeT}>{hoje === 'm' ? 'Feito hoje, na versão de 2 minutos. Conta!' : 'Feito hoje. Mais um voto!'}</Text>
                <Pressable onPress={() => marcarHoje(false)} hitSlop={8} accessibilityRole="button"><Text style={st.desfaz}>desfazer</Text></Pressable>
              </Row>
              {h.premio ? <Text style={st.premio}>Sua recompensa agora: {h.premio}</Text> : null}
              {pilha.map((x) => (
                <Row key={x.id} style={{ gap: 8, marginTop: 6 }}>
                  <Ionicons name="arrow-forward-circle-outline" size={18} color={cheia} />
                  <Text style={[st.hojeT, { fontFamily: F.body }]}>Próximo da pilha: <Text style={{ fontFamily: F.bodySemi }}>{x.n}</Text></Text>
                  <Pressable onPress={() => { set(tmid, `hk.${x.id}.${t.getDate()}`, true); success(); }} hitSlop={6} accessibilityRole="button"
                    style={[st.miniBtn, { backgroundColor: cheia }]}><Text style={st.miniBtnT}>Fiz</Text></Pressable>
                </Row>
              ))}
            </>
          ) : (
            <>
              {falhou ? <Text style={st.falhou}>Ontem não deu, e tudo bem. A regra é não deixar virar dois dias: hoje vale a versão de 2 minutos.</Text> : null}
              <Row style={{ gap: 8, flexWrap: 'wrap' }}>
                <Pressable onPress={() => marcarHoje(true)} accessibilityRole="button" style={[st.acao, { backgroundColor: cheia }]}>
                  <Ionicons name="checkmark" size={16} color="#fff" /><Text style={st.acaoT}>Fiz hoje</Text>
                </Pressable>
                <Pressable onPress={() => (h.min2 ? marcarHoje(MINIMO) : onPlano())} accessibilityRole="button" style={[st.acao, st.acao2, { borderColor: cheia }]}>
                  <Ionicons name="timer-outline" size={16} color={cheia} />
                  <Text style={[st.acaoT, { color: C.ink }]} numberOfLines={1}>{h.min2 ? `2 min: ${h.min2}` : 'Criar versão de 2 min'}</Text>
                </Pressable>
              </Row>
            </>
          )}
        </View>
      ) : null}

      <View style={[st.dots, { marginTop: 12 }]}>
        {Array.from({ length: n }, (_, i) => {
          const dd = new Date(ano, mes, i + 1);
          const v = hk[i + 1];
          const isT = key(dd) === key(t);
          const futuro = dd > t && !isT;
          // toque: vazio -> completo -> 2 minutos (se tiver) -> vazio
          const prox = !v ? true : v === MINIMO ? false : h.min2 ? MINIMO : false;
          return (
            <Pressable key={i} disabled={futuro} onPress={() => { set(mid, `hk.${h.id}.${i + 1}`, prox); tap(); }} hitSlop={4}
              accessibilityRole="checkbox" accessibilityState={{ checked: !!v, disabled: futuro }} accessibilityLabel={`${h.n}, dia ${i + 1}${v === MINIMO ? ', versão de 2 minutos' : ''}`}
              style={[st.bol, { backgroundColor: v ? cheia : vazia, opacity: futuro ? 0.45 : v === MINIMO ? 0.5 : 1 }, isT && { borderWidth: 2, borderColor: C.ink }]} />
          );
        })}
      </View>
      <Text style={st.meta}>
        {k} voto{k === 1 ? '' : 's'} em {passed || n} dias{sk ? ` · ${sk} dia${sk > 1 ? 's' : ''} seguido${sk > 1 ? 's' : ''}${folgas ? ` (${folgas} folga${folgas > 1 ? 's' : ''})` : ''}` : ''}
        {h.min2 ? ' · bolinha clarinha = 2 minutos' : ''}
      </Text>
    </View>
  );
}

/** O plano do hábito, com as 4 leis: óbvio (quando, onde, depois de), atraente/satisfatório (recompensa), fácil (2 minutos). */
function Plano({ h, docs, onFechar }: { h: HabitoPlano; docs: any; onFechar: () => void }) {
  const { set, remove } = useStore.getState();
  const hl: HabitoPlano[] = (docs['t-habs']?.hl || []).filter(Boolean);
  const hi = hl.findIndex((x) => x.id === h.id);
  const outros = hl.filter((x) => x.id !== h.id);
  const p = `hl.${hi}`;
  const [apagar, setApagar] = useState(false);
  const [, , cheia] = corDe(h);
  if (hi < 0) return null;
  return (
    <View style={st.plan}>
      <Text style={st.lab}>Nome</Text>
      <Field doc="t-habs" path={`${p}.n`} placeholder="Nome do hábito" />

      <Text style={st.lab}>Quem você quer ser? (identidade)</Text>
      <Row style={{ gap: 6 }}>
        <Text style={st.pre}>Sou uma pessoa que</Text>
        <Field doc="t-habs" path={`${p}.quem`} placeholder="se movimenta" />
      </Row>
      <View style={st.chips}>
        {IDENTIDADES.map((x) => (
          <Pressable key={x} onPress={() => set('t-habs', `${p}.quem`, x)} style={[st.chip, h.quem === x && { backgroundColor: cheia, borderColor: cheia }]}>
            <Text style={[st.chipT, h.quem === x && { color: '#fff' }]}>{x}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={st.lab}>Torne óbvio: quando e onde?</Text>
      <Row style={{ gap: 8 }}>
        <View style={{ width: 92 }}><Field doc="t-habs" path={`${p}.quando`} time placeholder="07:00" /></View>
        <Field doc="t-habs" path={`${p}.onde`} placeholder="onde? (ex.: na sala)" />
      </Row>

      <Text style={st.lab}>Empilhar: depois de qual hábito?</Text>
      <View style={st.chips}>
        {outros.map((o) => (
          <Pressable key={o.id} onPress={() => { set('t-habs', `${p}.depois`, h.depois === o.id ? '' : o.id); set('t-habs', `${p}.depoisT`, ''); }}
            style={[st.chip, h.depois === o.id && { backgroundColor: cheia, borderColor: cheia }]}>
            <Text style={[st.chipT, h.depois === o.id && { color: '#fff' }]}>{o.n}</Text>
          </Pressable>
        ))}
      </View>
      {!h.depois ? <Field doc="t-habs" path={`${p}.depoisT`} placeholder="ou algo que você já faz (ex.: passar o café)" /> : null}

      <Text style={st.lab}>Torne fácil: a versão de 2 minutos</Text>
      <Field doc="t-habs" path={`${p}.min2`} placeholder="ex.: calçar o tênis, ler 1 página" />
      <T muted small style={{ lineHeight: 18 }}>Pequena a ponto de dar para fazer até no pior dia. O importante é aparecer.</T>

      <Text style={st.lab}>Torne satisfatório: a recompensa logo depois</Text>
      <Field doc="t-habs" path={`${p}.premio`} placeholder="ex.: um café gostoso, um episódio" />

      <Text style={st.lab}>Cor</Text>
      <Row style={{ gap: 8, flexWrap: 'wrap' }}>
        {HAB_CORES.map((c, j) => (
          <Pressable key={c.n} onPress={() => set('t-habs', `${p}.cor`, j)} accessibilityLabel={`Cor ${c.n}`}
            style={[st.cat, { backgroundColor: c.c[2] }, corDe(h)[2] === c.c[2] && { borderColor: C.ink }]} />
        ))}
      </Row>

      <Row style={{ justifyContent: 'space-between', marginTop: 14 }}>
        <Btn kind="soft" title="Pronto" icon="checkmark" color={cheia} onPress={onFechar} />
        {apagar ? (
          <Row style={{ gap: 12 }}>
            <Btn kind="link" title="Apagar mesmo" color={C.danger} onPress={() => remove('t-habs', 'hl', hi)} />
            <Btn kind="link" title="Voltar" color={C.muted} onPress={() => setApagar(false)} />
          </Row>
        ) : <Btn kind="link" title="Apagar hábito" color={C.muted} onPress={() => setApagar(true)} />}
      </Row>
    </View>
  );
}

const st = StyleSheet.create({
  votos: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: C.surface, borderRadius: R.lg, padding: 16, marginBottom: 12 },
  votosN: { fontFamily: F.title, fontSize: 44, color: C.ink, lineHeight: 48 },
  votosT: { fontFamily: F.bodyMed, fontSize: 15, color: C.ink },
  card: { borderRadius: R.lg, padding: 18, marginBottom: 12 },
  name: { fontFamily: F.bodyMed, fontSize: 17, color: C.ink },
  quem: { fontFamily: F.titleItalic, fontSize: 17, color: C.ink, marginTop: 2 },
  plano: { flex: 1, fontFamily: F.body, fontSize: 13, color: C.muted },
  pill: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  pillT: { fontFamily: F.bodySemi, fontSize: 13 },
  hoje: { borderRadius: R.md, padding: 12, marginTop: 12, gap: 8 },
  hojeT: { flex: 1, fontFamily: F.bodyMed, fontSize: 14, color: C.ink },
  desfaz: { fontFamily: F.body, fontSize: 12, color: C.muted, textDecorationLine: 'underline' },
  premio: { fontFamily: F.body, fontSize: 14, color: C.ink },
  falhou: { fontFamily: F.body, fontSize: 14, color: C.ink, lineHeight: 20 },
  acao: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, paddingHorizontal: 14, minHeight: 42 },
  acao2: { borderWidth: 1.5, backgroundColor: 'transparent', flexShrink: 1, maxWidth: '100%' },
  acaoT: { fontFamily: F.bodyMed, fontSize: 14, color: '#fff', flexShrink: 1 },
  miniBtn: { borderRadius: 999, paddingHorizontal: 12, minHeight: 32, justifyContent: 'center' },
  miniBtnT: { fontFamily: F.bodyMed, fontSize: 13, color: '#fff' },
  meta: { fontFamily: F.body, fontSize: 12, color: C.muted, marginTop: 12 },
  cat: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: 'transparent' },
  dots: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  bol: { width: 22, height: 22, borderRadius: 11 },
  plan: { backgroundColor: C.glass, borderRadius: R.md, padding: 14, marginTop: 12, gap: 4 },
  lab: { fontFamily: F.bodySemi, fontSize: 12, color: C.muted, textTransform: 'uppercase', letterSpacing: 1, marginTop: 12 },
  pre: { fontFamily: F.body, fontSize: 15, color: C.ink },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  chip: { borderWidth: 1, borderColor: C.line, borderRadius: 999, paddingHorizontal: 10, minHeight: 32, justifyContent: 'center', backgroundColor: C.surface },
  chipT: { fontFamily: F.body, fontSize: 12, color: C.ink },
});
