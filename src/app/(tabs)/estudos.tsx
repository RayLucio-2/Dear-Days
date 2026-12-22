import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useStore } from '@/lib/store';
import { addDays, DIAS, key, today } from '@/lib/dates';
import { HAB_CORES, monthColor, uid } from '@/lib/planner';
import {
  Ativo, Escolha, estudouEm, Materia, MateriaPlus, materias, progresso, minutosSemana, ontemSemEstudo, quandoBR, revisoes, revisoesHoje, salvarSessao, sessoesDia, SUGESTOES_MAT,
} from '@/lib/estudos';
import { EscolherAssunto } from '@/components/EscolherAssunto';
import { PainelEstudos } from '@/components/PainelEstudos';
import { paraHoje } from '@/lib/ingles';
import { Mostrador } from '@/components/Mostrador';
import { success } from '@/lib/actions';
import { router } from 'expo-router';
import { Btn, Card, Field, H1, IconBtn, Row, Screen, Section, T } from '@/components/ui';
import { C, F, R, SOMBRA } from '@/lib/theme';

const cores = (m: Materia) => HAB_CORES[(m.cor || 0) % HAB_CORES.length].c;
const mmss = (ms: number) => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const horas = (min: number) => (min >= 60 ? `${Math.floor(min / 60)}h${min % 60 ? String(min % 60).padStart(2, '0') : ''}` : `${min} min`);
/** Hora de início de uma sessão (fora do componente para não chamar o relógio durante a renderização). */
const agoraISO = () => new Date().toISOString();

export default function Estudos() {
  const docs = useStore((s) => s.docs);
  const ativo: Ativo | null = useStore((s) => s.docs['t-est']?.ativo) || null;
  const { set, push } = useStore.getState();
  const [, strong] = monthColor(today());
  const mats = materias(docs);
  const rev = revisoesHoje(docs);
  const [novo, setNovo] = useState('');
  const [aberto, setAberto] = useState<string | null>(null);
  const [manual, setManual] = useState<string | null>(null);
  const semana = minutosSemana(docs);
  const hojeMin = sessoesDia(docs, today()).reduce((a, s) => a + (Number(s.min) || 0), 0);

  function add(nome = novo) {
    const n = nome.trim();
    if (!n) return;
    const id = uid('e');
    push('t-est', 'mat', { id, n, cor: mats.length % HAB_CORES.length, meta: 120, criado: key(today()) });
    setNovo('');
    setAberto(id);
  }
  const comecar = (m: string, alvo: number) => { set('t-est', 'ativo', { m, ini: agoraISO(), alvo }); success(); };

  return (
    <Screen largo>
      <H1 sub="Um pouco todo dia" color={strong}>Estudos</H1>

      {ativo ? <SessaoAtiva ativo={ativo} mat={mats.find((x) => x.id === ativo.m)} /> : null}
      <Pressable onPress={() => router.push('/linguas')} style={st.ingles} accessibilityRole="button" accessibilityLabel="Abrir Inglês: flash cards e textos">
        <View style={st.inglesIc}><Ionicons name="language-outline" size={24} color="#7F68AA" /></View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={st.inglesT}>Inglês</Text>
          <Text style={st.inglesS} numberOfLines={1}>{paraHoje(docs).length ? `${paraHoje(docs).length} flash cards para revisar hoje` : 'Flash cards e textos para treinar'}</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={C.ink} />
      </Pressable>
      <PainelEstudos onAbrir={(i) => setAberto(i)} onComecar={(i) => (ativo ? null : comecar(i, 25))} />
      {mats.length ? <Section title="Seus estudos" /> : null}

      {/* com o placar colorido ligado, esses números já aparecem lá em cima */}
      {docs['t-cfg']?.app?.jogo === false ? <Row style={{ gap: 8, marginBottom: 12 }}>
        <View style={st.tile}><Text style={st.tileL}>Hoje</Text><Text style={st.tileV}>{horas(hojeMin)}</Text></View>
        <View style={st.tile}><Text style={st.tileL}>Últimos 7 dias</Text><Text style={st.tileV}>{horas(semana)}</Text></View>
        <View style={st.tile}><Text style={st.tileL}>Revisar hoje</Text><Text style={st.tileV}>{rev.length}</Text></View>
      </Row> : null}

      {rev.length ? (
        <Card title="Revisar hoje">
          <T muted small style={{ marginBottom: 8, lineHeight: 18 }}>Revisar no dia certo faz a memória durar. São só alguns minutos.</T>
          {rev.slice(0, 8).map((r) => {
            const mt = mats.find((x) => x.id === r.m);
            const [, , forte] = mt ? cores(mt) : ['', '', strong];
            return (
              <Row key={r.id} style={st.rev}>
                <View style={[st.revDot, { backgroundColor: forte }]} />
                <View style={{ flex: 1 }}>
                  <Text style={st.revT}>{r.t}</Text>
                  <T muted small>{mt?.n || 'Estudo'} · revisão {r.n} de 3{r.d < key(today()) ? ` · era para ${quandoBR(r.d)}` : ''}</T>
                </View>
                <Pressable onPress={() => { const l = revisoes(docs); const i = l.findIndex((x) => x.id === r.id); if (i >= 0) { set('t-est', `rev.${i}.ok`, true); success(); } }}
                  accessibilityRole="button" style={[st.mini, { backgroundColor: forte }]}><Text style={st.miniT}>Revisei</Text></Pressable>
              </Row>
            );
          })}
          {rev.length > 8 ? <T muted small>e mais {rev.length - 8}.</T> : null}
        </Card>
      ) : null}

      {mats.map((m) => (
        <MateriaCard key={m.id} m={m} docs={docs} aberto={aberto === m.id} onPlano={() => setAberto(aberto === m.id ? null : m.id)}
          ocupado={!!ativo} onComecar={comecar} manual={manual === m.id} onManual={() => setManual(manual === m.id ? null : m.id)} />
      ))}

      <Card title={mats.length ? 'Novo estudo' : 'O que você quer estudar?'}>
        <Row>
          <TextInput style={[st.inp, { minWidth: 0 }]} value={novo} onChangeText={setNovo} placeholder="ex.: Inglês" placeholderTextColor={C.placeholder} onSubmitEditing={() => add()} returnKeyType="done" />
          <Btn title="Adicionar" onPress={() => add()} color={strong} style={{ flexShrink: 0, paddingHorizontal: 14 }} />
        </Row>
        <View style={st.chips}>
          {SUGESTOES_MAT.filter((s) => !mats.some((x) => x.n === s)).map((s) => (
            <Pressable key={s} onPress={() => add(s)} style={st.chip}><Text style={st.chipT}>+ {s}</Text></Pressable>
          ))}
        </View>
      </Card>

      <Card title="Como estudar sem desistir">
        {[
          ['Seja quem estuda', 'Não é "preciso estudar", é "sou uma pessoa que aprende". Cada sessão é um voto.'],
          ['Óbvio', 'Dia, hora e lugar certos. Empilhe: "depois do jantar, abro o caderno".'],
          ['Fácil', 'Comece com 2 minutos. Quase sempre você continua, e se não continuar, já contou.'],
          ['Satisfatório', 'Marque a sessão e ganhe sua recompensa logo depois.'],
          ['Nunca duas vezes', 'Faltou um dia? Normal. No dia seguinte, nem que seja 2 minutos.'],
        ].map(([t, d]) => (
          <View key={t} style={{ marginBottom: 8 }}><Text style={st.dicaT}>{t}</Text><T muted style={{ lineHeight: 20 }}>{d}</T></View>
        ))}
      </Card>
    </Screen>
  );
}

function SessaoAtiva({ ativo, mat }: { ativo: Ativo; mat?: Materia }) {
  const { set } = useStore.getState();
  const [agora, setAgora] = useState(() => Date.now());
  const [fim, setFim] = useState(false);
  const [o, setO] = useState('');
  const [agendar, setAgendar] = useState(true);
  const [concluir, setConcluir] = useState(false);
  const esc: Escolha = { d: ativo.d, tp: ativo.tp, concluir };
  /** A escolha fica guardada na sessão, para não se perder se você sair da tela. */
  const escolher = (e: Escolha) => { set('t-est', 'ativo', { ...ativo, d: e.d, tp: e.tp }); setConcluir(!!e.concluir); };
  useEffect(() => { const t = setInterval(() => setAgora(Date.now()), 1000); return () => clearInterval(t); }, []);
  const ms = agora - new Date(ativo.ini).getTime();
  const alvoMs = ativo.alvo * 60000;
  const passou = ms >= alvoMs;
  const [fundo, vazia, forte] = mat ? cores(mat) : HAB_CORES[0].c;
  const pc = Math.min(1, ms / alvoMs);

  function terminar() {
    salvarSessao(ativo.m, ms / 60000, o, agendar, today(), esc);
    set('t-est', 'ativo', null);
    success();
  }
  return (
    <View style={[st.sessao, { backgroundColor: fundo }]}>
      <Text style={st.eyebrow}>Estudando agora</Text>
      <Text style={st.sessaoN}>{mat?.n || 'Estudo'}</Text>
      <Row style={{ gap: 16, marginTop: 6 }}>
        <Mostrador size={128} cor={forte} minutos={Math.max(0, alvoMs - ms) / 60000} numeros={false} />
        <View style={{ flex: 1 }}>
          <Text style={st.timer}>{mmss(ms)}</Text>
          <T muted small>{passou ? `${mmss(ms - alvoMs)} além da meta` : `faltam ${mmss(alvoMs - ms)}`}</T>
        </View>
      </Row>
      <View style={[st.barra, { backgroundColor: vazia }]}><View style={[st.barraIn, { width: `${pc * 100}%`, backgroundColor: forte }]} /></View>
      <T style={{ marginTop: 8, lineHeight: 20 }}>
        {passou ? (ativo.alvo <= 2 ? 'Pronto, os 2 minutos já contaram! Quer continuar mais um pouco?' : 'Tempo cumprido! Pode parar aqui ou seguir no embalo.') : ativo.alvo <= 2 ? `Só ${ativo.alvo} minutos. Depois você decide.` : `Meta: ${ativo.alvo} minutos.`}
      </T>
      {mat ? <View style={{ marginTop: 10 }}><EscolherAssunto m={mat as MateriaPlus} valor={esc} onChange={escolher} forte={forte} comConcluir={fim} /></View> : null}
      {fim ? (
        <View style={{ gap: 8, marginTop: 12 }}>
          <TextInput value={o} onChangeText={setO} placeholder={ativo.d ? 'Anotação (opcional, ex.: parei na página 40)' : 'O que você estudou? (ex.: verbos irregulares)'} placeholderTextColor={C.placeholder} style={st.inp} accessibilityLabel="O que estudou" />
          <Row style={{ gap: 10 }}>
            <Switch value={agendar} onValueChange={setAgendar} trackColor={{ true: forte }} accessibilityLabel="Agendar revisões" />
            <T style={{ flex: 1, lineHeight: 19 }}>Lembrar de revisar amanhã, em 7 e em 30 dias</T>
          </Row>
          <Row style={{ gap: 12 }}>
            <Btn title={`Salvar ${Math.max(1, Math.round(ms / 60000))} min`} icon="checkmark" color={forte} onPress={terminar} />
            <Btn kind="link" title="Voltar" color={C.muted} onPress={() => setFim(false)} />
          </Row>
          {mat?.premio ? <T muted small>Depois de salvar: {mat.premio}. Você merece.</T> : null}
        </View>
      ) : (
        <Row style={{ gap: 12, marginTop: 12 }}>
          <Btn title="Terminei" icon="checkmark" color={forte} onPress={() => setFim(true)} />
          <Btn kind="link" title="Cancelar" color={C.muted} onPress={() => set('t-est', 'ativo', null)} />
        </Row>
      )}
    </View>
  );
}

function MateriaCard({ m, docs, aberto, onPlano, ocupado, onComecar, manual, onManual }: {
  m: Materia; docs: any; aberto: boolean; onPlano: () => void; ocupado: boolean; onComecar: (m: string, alvo: number) => void; manual: boolean; onManual: () => void;
}) {
  const [fundo, vazia, forte] = cores(m);
  const sem = minutosSemana(docs, m.id);
  const meta = Number(m.meta) || 0;
  const t = today();
  const dias = Array.from({ length: 7 }, (_, i) => addDays(t, i - 6));
  const falhou = ontemSemEstudo(docs, m);
  const hoje = estudouEm(docs, t, m.id);
  const [min, setMin] = useState('');
  const [o, setO] = useState('');
  const [esc, setEsc] = useState<Escolha>({});
  const plano = [m.quando, m.onde ? `em ${m.onde}` : '', m.depoisT ? `depois de ${m.depoisT.toLowerCase()}` : ''].filter(Boolean).join(' · ');

  return (
    <View style={[st.card, { backgroundColor: fundo }]}>
      <Row style={{ gap: 10 }}>
        <Text style={st.nome}>{m.n}</Text>
        <IconBtn icon={aberto ? 'chevron-up' : 'options-outline'} label={aberto ? 'Fechar o plano' : 'Plano de estudo'} size={20} color={C.muted} onPress={onPlano} />
      </Row>
      {m.quem ? <Text style={st.quem}>Sou uma pessoa que {m.quem}</Text> : null}
      {plano ? <Row style={{ gap: 6, marginTop: 4 }}><Ionicons name="time-outline" size={14} color={C.muted} /><Text style={st.plano}>{plano}</Text></Row> : null}

      {aberto ? <PlanoMateria m={m} docs={docs} onFechar={onPlano} /> : (
        <>
          <ProgressoMini m={m} forte={forte} vazia={vazia} />
          <Row style={{ gap: 6, marginTop: 12 }}>
            {dias.map((d) => {
              const on = estudouEm(docs, d, m.id);
              return (
                <View key={key(d)} style={{ alignItems: 'center', gap: 3, flex: 1 }}>
                  <View style={[st.dia, { backgroundColor: on ? forte : vazia }, key(d) === key(t) && { borderWidth: 2, borderColor: C.ink }]} />
                  <Text style={st.diaL}>{DIAS[d.getDay()][0].toUpperCase()}</Text>
                </View>
              );
            })}
          </Row>
          {meta ? (
            <>
              <View style={[st.barra, { backgroundColor: vazia, marginTop: 10 }]}><View style={[st.barraIn, { width: `${Math.min(1, sem / meta) * 100}%`, backgroundColor: forte }]} /></View>
              <T muted small style={{ marginTop: 4 }}>{horas(sem)} de {horas(meta)} na semana{sem >= meta ? '. Meta batida!' : ''}</T>
            </>
          ) : null}
          {!hoje && falhou ? <Text style={st.falhou}>Ontem não deu, e tudo bem. Hoje, nem que seja 2 minutos, para não virar dois dias.</Text> : null}
          {!ocupado ? (
            <Row style={{ gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
              <Pressable onPress={() => onComecar(m.id, 2)} accessibilityRole="button" style={[st.acao, { backgroundColor: forte }]}>
                <Ionicons name="play" size={14} color="#fff" />
                <Text style={st.acaoT} numberOfLines={1}>{m.min2 ? `2 min: ${m.min2}` : 'Começar com 2 min'}</Text>
              </Pressable>
              <Pressable onPress={() => onComecar(m.id, 25)} accessibilityRole="button" style={[st.acao, st.acao2, { borderColor: forte }]}>
                <Ionicons name="timer-outline" size={14} color={forte} /><Text style={[st.acaoT, { color: C.ink }]}>25 min</Text>
              </Pressable>
              <Pressable onPress={onManual} accessibilityRole="button" style={[st.acao, st.acao2, { borderColor: forte }]}>
                <Ionicons name="create-outline" size={14} color={forte} /><Text style={[st.acaoT, { color: C.ink }]}>Já estudei</Text>
              </Pressable>
            </Row>
          ) : null}
          {manual ? (
            <View style={{ gap: 8, marginTop: 10 }}>
              <EscolherAssunto m={m as MateriaPlus} valor={esc} onChange={setEsc} forte={forte} />
              <Row style={{ gap: 8 }}>
                <TextInput value={min} onChangeText={(v) => setMin(v.replace(/\D/g, ''))} placeholder="min" keyboardType="number-pad" placeholderTextColor={C.placeholder} style={[st.inp, { width: 72, flex: 0, textAlign: 'center' }]} accessibilityLabel="Minutos" />
                <TextInput value={o} onChangeText={setO} placeholder={esc.d ? 'Anotação (opcional)' : 'O que estudou? (para revisar depois)'} placeholderTextColor={C.placeholder} style={st.inp} accessibilityLabel="O que estudou" />
              </Row>
              <Row style={{ gap: 6, flexWrap: 'wrap' }}>
                {[15, 25, 30, 45, 60, 90].map((v) => (
                  <Pressable key={v} onPress={() => setMin(String(v))} style={[st.chip, min === String(v) && { backgroundColor: forte, borderColor: forte }]} accessibilityRole="button">
                    <Text style={[st.chipT, min === String(v) && { color: '#fff' }]}>{horas(v)}</Text>
                  </Pressable>
                ))}
              </Row>
              <Btn title="Salvar" icon="checkmark" color={forte} disabled={!parseInt(min, 10)} style={{ alignSelf: 'flex-start' }}
                onPress={() => { salvarSessao(m.id, parseInt(min, 10), o, true, today(), esc); setMin(''); setO(''); setEsc({}); onManual(); success(); }} />
              {m.premio ? <T muted small>Depois de salvar: {m.premio}.</T> : null}
            </View>
          ) : null}
        </>
      )}
    </View>
  );
}

/** Resumo do progresso no cartão, com atalho para o painel completo. */
function ProgressoMini({ m, forte, vazia }: { m: Materia; forte: string; vazia: string }) {
  const P = progresso(m as MateriaPlus);
  return (
    <Pressable onPress={() => router.push({ pathname: '/estudo', params: { id: m.id } })} accessibilityRole="button" style={st.prog}>
      {P.total ? (
        <>
          <Row style={{ justifyContent: 'space-between' }}>
            <Text style={st.progT}>{Math.round(P.pc * 100)}% do conteúdo · {P.feitos} de {P.total} assuntos</Text>
            <Ionicons name="stats-chart" size={16} color={forte} />
          </Row>
          <View style={[st.barra, { backgroundColor: vazia }]}><View style={[st.barraIn, { width: `${P.pc * 100}%`, backgroundColor: forte }]} /></View>
        </>
      ) : (
        <Row style={{ gap: 8 }}>
          <Ionicons name="stats-chart-outline" size={16} color={forte} />
          <Text style={[st.progT, { flex: 1 }]}>Ver progresso, disciplinas e questões</Text>
          <Ionicons name="chevron-forward" size={16} color={C.faint} />
        </Row>
      )}
    </Pressable>
  );
}

function PlanoMateria({ m, docs, onFechar }: { m: Materia; docs: any; onFechar: () => void }) {
  const { set, remove } = useStore.getState();
  const l: Materia[] = Array.isArray(docs['t-est']?.mat) ? docs['t-est'].mat : [];
  const i = l.findIndex((x) => x && x.id === m.id);
  const p = `mat.${i}`;
  const [, , forte] = cores(m);
  const [apagar, setApagar] = useState(false);
  if (i < 0) return null;
  return (
    <View style={st.plan}>
      <Text style={st.lab}>Nome</Text>
      <Field doc="t-est" path={`${p}.n`} placeholder="ex.: Inglês" />
      <Text style={st.lab}>Quem você quer ser?</Text>
      <Row style={{ gap: 6 }}><Text style={st.pre}>Sou uma pessoa que</Text><Field doc="t-est" path={`${p}.quem`} placeholder="fala inglês sem medo" /></Row>
      <Text style={st.lab}>Torne óbvio: quando, onde e depois de quê?</Text>
      <Row style={{ gap: 8 }}>
        <View style={{ width: 92 }}><Field doc="t-est" path={`${p}.quando`} time placeholder="20:00" /></View>
        <Field doc="t-est" path={`${p}.onde`} placeholder="onde? (ex.: na escrivaninha)" />
      </Row>
      <Field doc="t-est" path={`${p}.depoisT`} placeholder="depois de... (ex.: jantar)" />
      <Text style={st.lab}>Torne fácil: a versão de 2 minutos</Text>
      <Field doc="t-est" path={`${p}.min2`} placeholder="ex.: abrir o caderno, revisar 5 cartões" />
      <Text style={st.lab}>Torne satisfatório: a recompensa</Text>
      <Field doc="t-est" path={`${p}.premio`} placeholder="ex.: um chá, 10 min de série" />
      <Text style={st.lab}>Meta da semana</Text>
      <Row style={{ gap: 6, flexWrap: 'wrap' }}>
        {[30, 60, 120, 180, 300, 420].map((v) => (
          <Pressable key={v} onPress={() => set('t-est', `${p}.meta`, v)} style={[st.chip, Number(m.meta) === v && { backgroundColor: forte, borderColor: forte }]}>
            <Text style={[st.chipT, Number(m.meta) === v && { color: '#fff' }]}>{horas(v)}</Text>
          </Pressable>
        ))}
      </Row>
      <Text style={st.lab}>Cor</Text>
      <Row style={{ gap: 8, flexWrap: 'wrap' }}>
        {HAB_CORES.map((c, j) => (
          <Pressable key={c.n} onPress={() => set('t-est', `${p}.cor`, j)} accessibilityLabel={`Cor ${c.n}`}
            style={[st.cor, { backgroundColor: c.c[2] }, (m.cor || 0) % HAB_CORES.length === j && { borderColor: C.ink }]} />
        ))}
      </Row>
      <Row style={{ justifyContent: 'space-between', marginTop: 14 }}>
        <Btn kind="soft" title="Pronto" icon="checkmark" color={forte} onPress={onFechar} />
        {apagar ? (
          <Row style={{ gap: 12 }}>
            <Btn kind="link" title="Apagar mesmo" color={C.danger} onPress={() => remove('t-est', 'mat', i)} />
            <Btn kind="link" title="Voltar" color={C.muted} onPress={() => setApagar(false)} />
          </Row>
        ) : <Btn kind="link" title="Apagar" color={C.muted} onPress={() => setApagar(true)} />}
      </Row>
    </View>
  );
}

const st = StyleSheet.create({
  ingles: { ...SOMBRA, flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: C.surface, borderRadius: R.lg, padding: 16, marginBottom: 16 },
  inglesIc: { width: 50, height: 50, borderRadius: 14, backgroundColor: '#ECE5F5', alignItems: 'center', justifyContent: 'center' },
  inglesT: { fontFamily: F.title, fontSize: 20, color: C.ink },
  inglesS: { fontFamily: F.body, fontSize: 13, color: C.muted },
  prog: { backgroundColor: C.glass, borderRadius: R.md, padding: 12, marginTop: 12 },
  progT: { fontFamily: F.bodyMed, fontSize: 13, color: C.ink },
  tile: { flex: 1, backgroundColor: C.surface, borderRadius: R.md, padding: 12, gap: 2 },
  tileL: { fontFamily: F.body, fontSize: 12, color: C.muted },
  tileV: { fontFamily: F.bodySemi, fontSize: 20, color: C.ink },
  rev: { gap: 10, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: C.hair },
  revDot: { width: 10, height: 10, borderRadius: 5 },
  revT: { fontFamily: F.bodyMed, fontSize: 15, color: C.ink },
  mini: { borderRadius: 999, paddingHorizontal: 12, minHeight: 34, justifyContent: 'center' },
  miniT: { fontFamily: F.bodyMed, fontSize: 13, color: '#fff' },
  sessao: { borderRadius: R.lg, padding: 20, marginBottom: 12 },
  eyebrow: { fontFamily: F.bodySemi, fontSize: 11, color: C.muted, textTransform: 'uppercase', letterSpacing: 1.3 },
  sessaoN: { fontFamily: F.title, fontSize: 26, color: C.ink },
  timer: { fontFamily: F.bodySemi, fontSize: 48, color: C.ink, fontVariant: ['tabular-nums'], marginTop: 4 },
  barra: { height: 8, borderRadius: 4, overflow: 'hidden', marginTop: 8 },
  barraIn: { height: 8, borderRadius: 4 },
  card: { borderRadius: R.lg, padding: 18, marginBottom: 12 },
  nome: { flex: 1, fontFamily: F.title, fontSize: 24, color: C.ink },
  quem: { fontFamily: F.titleItalic, fontSize: 17, color: C.ink, marginTop: 2 },
  plano: { flex: 1, fontFamily: F.body, fontSize: 13, color: C.muted },
  dia: { width: 26, height: 26, borderRadius: 13 },
  diaL: { fontFamily: F.body, fontSize: 10, color: C.muted },
  falhou: { fontFamily: F.body, fontSize: 14, color: C.ink, lineHeight: 20, marginTop: 10 },
  acao: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, paddingHorizontal: 14, minHeight: 42, maxWidth: '100%' },
  acao2: { borderWidth: 1.5, backgroundColor: 'transparent' },
  acaoT: { fontFamily: F.bodyMed, fontSize: 14, color: '#fff', flexShrink: 1 },
  inp: { flex: 1, fontFamily: F.body, fontSize: 15, color: C.ink, borderWidth: 1, borderColor: C.line, borderRadius: R.sm, paddingHorizontal: 12, minHeight: 44, backgroundColor: C.surface },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  chip: { borderWidth: 1, borderColor: C.line, borderRadius: 999, paddingHorizontal: 12, minHeight: 34, justifyContent: 'center', backgroundColor: C.surface },
  chipT: { fontFamily: F.body, fontSize: 13, color: C.ink },
  dicaT: { fontFamily: F.bodySemi, fontSize: 14, color: C.ink },
  plan: { backgroundColor: C.glass, borderRadius: R.md, padding: 14, marginTop: 12, gap: 4 },
  lab: { fontFamily: F.bodySemi, fontSize: 12, color: C.muted, textTransform: 'uppercase', letterSpacing: 1, marginTop: 12 },
  pre: { fontFamily: F.body, fontSize: 15, color: C.ink },
  cor: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: 'transparent' },
});
