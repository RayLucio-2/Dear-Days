import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useStore } from '@/lib/store';
import { addDays, key, today } from '@/lib/dates';
import { HAB_CORES, uid } from '@/lib/planner';
import {
  acertoPorSemana, agendarRevisoes, assuntosDoTexto, diasAte, Disciplina, discsDe, evolucao, MateriaPlus, materias, minutosPorSemana, progresso, questoesDe, resumoQuestoes,
} from '@/lib/estudos';
import { success } from '@/lib/actions';
import { Anel, Colunas, Evolucao, frase, Marcos } from '@/components/progresso';
import { Btn, Card, Field, IconBtn, Row, Screen, T } from '@/components/ui';
import { C, F, R } from '@/lib/theme';

/** Sugestões comuns em concursos de tribunal. Confira sempre no edital. */
const SUGESTOES = ['Língua Portuguesa', 'Direito Constitucional', 'Direito Administrativo', 'Direito Civil', 'Direito Processual Civil', 'Direito Penal', 'Direito Processual Penal', 'Raciocínio Lógico', 'Informática', 'Legislação específica'];
/**
 * Modelo inicial para o TJDFT (técnico e analista), com base no último edital de servidores (2022, FGV).
 * Ordem pensada para estudar: base primeiro, depois o que mais cai. "(analista)" = só no edital de analista.
 * Confira tudo no novo edital quando sair.
 */
const MODELO_TJDFT: { n: string; top: string[] }[] = [
  { n: 'Direito Constitucional', top: [
    'Princípios fundamentais (arts. 1º a 4º)',
    'Direitos e deveres individuais e coletivos (art. 5º): parte 1',
    'Direitos e deveres individuais e coletivos (art. 5º): parte 2 e remédios constitucionais',
    'Direitos sociais (arts. 6º a 11)',
    'Nacionalidade e direitos políticos (arts. 12 a 16)',
    'Organização do Estado: União, estados e municípios (arts. 18 a 31)',
    'Distrito Federal e territórios (arts. 32 e 33)',
    'Administração pública e servidores (arts. 37 a 41)',
    'Poder Legislativo e processo legislativo (arts. 44 a 69)',
    'Fiscalização e Tribunal de Contas (arts. 70 a 75)',
    'Poder Executivo (arts. 76 a 91)',
    'Poder Judiciário: disposições gerais e CNJ (arts. 92 a 103-B)',
    'Poder Judiciário: STF, STJ e tribunais (arts. 101 a 126)',
    'Funções essenciais à Justiça (arts. 127 a 135)',
    'Controle de constitucionalidade (analista)',
  ] },
  { n: 'Direito Administrativo', top: [
    'Princípios da administração pública (explícitos, implícitos e autotutela)',
    'Organização administrativa: direta e indireta, desconcentração e descentralização',
    'Autarquias, fundações, empresas públicas e sociedades de economia mista',
    'Agentes públicos: classificação e regras da Constituição',
    'Lei 8.112/1990: provimento, vacância, posse e exercício (arts. 1º a 39)',
    'Lei 8.112/1990: direitos e vantagens',
    'Lei 8.112/1990: deveres, proibições, responsabilidades e penalidades (arts. 116 a 142)',
    'Lei 8.112/1990: processo administrativo disciplinar',
    'Poderes administrativos (hierárquico, disciplinar, normativo e de polícia) e abuso de poder',
    'Atos administrativos: elementos, atributos e classificação',
    'Atos administrativos: anulação, revogação, cassação e convalidação',
    'Processo administrativo: Lei 9.784/1999 e Lei distrital 2.834/2001',
    'Controle da administração: administrativo, legislativo, Tribunais de Contas e judicial',
    'Responsabilidade civil do Estado',
    'Improbidade administrativa (Lei 8.429/1992, com a reforma de 2021)',
    'Licitações e contratos: Lei 14.133/2021',
    'Serviços públicos, concessões e PPP (Leis 8.987/1995 e 11.079/2004) (analista)',
    'Bens públicos e intervenção na propriedade (analista)',
    'Terceiro setor (analista)',
    'LINDB e Lei Anticorrupção 12.846/2013 (analista)',
  ] },
];

const pc = (x: number) => `${Math.round(x * 100)}%`;
const horas = (min: number) => (min >= 60 ? `${Math.floor(min / 60)}h${min % 60 ? String(min % 60).padStart(2, '0') : ''}` : `${min}m`);

export default function Estudo() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const docs = useStore((s) => s.docs);
  const { set, push } = useStore.getState();
  const mats = materias(docs) as MateriaPlus[];
  const mi = mats.findIndex((m) => m.id === id);
  const m = mats[mi];
  const rawIdx = (Array.isArray(docs['t-est']?.mat) ? docs['t-est'].mat : []).findIndex((x: any) => x?.id === id);
  const [nova, setNova] = useState('');
  const [aberta, setAberta] = useState<string | null>(null);
  const [q, setQ] = useState({ disc: '', f: '', a: '' });
  const [msgQ, setMsgQ] = useState('');
  const [festa, setFesta] = useState('');

  if (!m || rawIdx < 0) {
    return (
      <Screen>
        <T muted>Esse estudo não foi encontrado.</T>
        <Btn kind="link" title="Voltar para Estudos" color={C.accent} onPress={() => router.replace('/estudos')} />
      </Screen>
    );
  }
  const [fundo, vazia, forte] = HAB_CORES[(m.cor || 0) % HAB_CORES.length].c;
  const base = `mat.${rawIdx}`;
  const ds = discsDe(m);
  const P = progresso(m);
  const ev = evolucao(m);
  const semana = ev.length > 1 ? ev[ev.length - 1].v - ev[ev.length - 2].v : 0;
  const Q = resumoQuestoes(m);
  const acerto = acertoPorSemana(m);
  const horasSem = minutosPorSemana(docs, m.id);
  const faltam = diasAte(m.prova);

  const salvarDiscs = (l: Disciplina[]) => set('t-est', `${base}.disc`, l);
  function addDisc(nome = nova) {
    const n = nome.trim();
    if (!n) return;
    const id2 = uid('d');
    salvarDiscs([...ds, { id: id2, n, top: [] }]);
    setNova(''); setAberta(id2);
  }
  function marcar(di: number, ti: number) {
    const d = ds[di], t = d.top[ti];
    const ok = t.ok ? undefined : key(today());
    const nl = ds.map((x, i) => (i === di ? { ...x, top: x.top.map((y, j) => (j === ti ? { ...y, ok } : y)) } : x));
    salvarDiscs(nl);
    if (ok) {
      agendarRevisoes(m.id, `${d.n}: ${t.t}`);
      success();
      const feitos = nl[di].top.filter((y) => y.ok).length;
      if (feitos === nl[di].top.length) setFesta(`Você concluiu ${d.n}! Agora é revisar e treinar com questões.`);
      else setFesta('');
    }
  }
  function salvarQ() {
    const f = parseInt(q.f, 10) || 0, a = Math.min(f, parseInt(q.a, 10) || 0);
    if (!f) return;
    push('t-est', `${base}.q`, { d: key(today()), disc: q.disc || undefined, f, a });
    setMsgQ(`${a} de ${f} (${pc(a / f)}). ${a / f >= 0.8 ? 'Mandou muito bem!' : a / f >= 0.6 ? 'Bom caminho. Revise o que errou.' : 'Erro também ensina: anote o que errou para revisar.'}`);
    setQ({ disc: q.disc, f: '', a: '' }); success();
  }

  return (
    <Screen>
      <Row style={{ justifyContent: 'space-between' }}>
        <Pressable onPress={() => router.navigate('/estudos')} accessibilityRole="button" hitSlop={8}>
          <Row style={{ gap: 4 }}><Ionicons name="chevron-back" size={18} color={C.muted} /><Text style={st.voltar}>Estudos</Text></Row>
        </Pressable>
      </Row>
      <Text style={st.h1}>{m.n}</Text>
      {m.quem ? <Text style={st.quem}>Sou uma pessoa que {m.quem}</Text> : null}

      {/* Resumo e motivação */}
      <View style={[st.card, { backgroundColor: fundo }]}>
        <Row style={{ gap: 18 }}>
          <Anel pc={P.pc} cor={forte} vazia={vazia} tam={124} rotulo="do conteúdo" />
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={st.big}>{P.feitos} <Text style={st.bigL}>de {P.total} assuntos</Text></Text>
            <T style={{ lineHeight: 20 }}>{frase(P.pc, semana)}</T>
            {faltam != null && faltam >= 0 ? <Text style={st.prova}>{faltam === 0 ? 'A prova é hoje. Você se preparou!' : `Faltam ${faltam} dias para a prova`}</Text> : null}
          </View>
        </Row>
        <View style={{ marginTop: 14 }}><Marcos pc={P.pc} cor={forte} /></View>
        {festa ? (
          <Row style={[st.festa, { borderColor: forte }]}>
            <Ionicons name="trophy" size={22} color={forte} />
            <Text style={st.festaT}>{festa}</Text>
          </Row>
        ) : null}
      </View>

      {P.total ? (
        <Card title="Sua evolução">
          <T muted small style={{ marginBottom: 6 }}>Assuntos concluídos, semana a semana</T>
          <Evolucao pts={ev} cor={forte} max={Math.max(P.total, 1)} />
        </Card>
      ) : null}

      <Card title="Horas por semana">
        <Colunas pts={horasSem} cor={forte} vazia={vazia} fmt={horas} />
      </Card>

      {/* Disciplinas e assuntos */}
      <Text style={st.sec}>Disciplinas</Text>
      {ds.map((d, di) => {
        const p = P.por[di];
        const open = aberta === d.id;
        return (
          <View key={d.id} style={st.disc}>
            <Pressable onPress={() => setAberta(open ? null : d.id)} accessibilityRole="button" accessibilityState={{ expanded: open }}>
              <Row style={{ gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <Text style={st.discN}>{d.n}</Text>
                  <T muted small>{p.feitos} de {p.total} assuntos{p.total && p.feitos === p.total ? ' · concluída' : ''}</T>
                </View>
                <Text style={[st.discP, { color: forte }]}>{pc(p.pc)}</Text>
                <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={C.faint} />
              </Row>
              <View style={[st.barra, { backgroundColor: vazia }]}><View style={[st.barraIn, { width: `${p.pc * 100}%`, backgroundColor: forte }]} /></View>
            </Pressable>
            {open ? <Assuntos d={d} di={di} ds={ds} forte={forte} onMarcar={marcar} onSalvar={salvarDiscs} /> : null}
          </View>
        );
      })}
      <Card title={ds.length ? 'Nova disciplina' : 'Monte seu edital'}>
        {!ds.length ? <T muted style={{ marginBottom: 8, lineHeight: 20 }}>Adicione as disciplinas e, dentro de cada uma, cole os assuntos do edital. Cada assunto que você marcar faz o gráfico subir.</T> : null}
        {!ds.some((d) => MODELO_TJDFT.some((x) => x.n === d.n)) ? (
          <Pressable accessibilityRole="button" style={[st.modelo, { borderColor: forte }]}
            onPress={() => { salvarDiscs([...ds, ...MODELO_TJDFT.filter((x) => !ds.some((d) => d.n === x.n)).map((x) => ({ id: uid('d'), n: x.n, top: x.top.map((t) => ({ id: uid('t'), t })) }))]); if (!m.meta) set('t-est', `${base}.meta`, 300); success(); }}>
            <Ionicons name="sparkles-outline" size={18} color={forte} />
            <View style={{ flex: 1 }}>
              <Text style={st.modeloT}>Usar o plano TJDFT: Constitucional e Administrativo</Text>
              <T muted small style={{ lineHeight: 17 }}>35 assuntos na ordem de estudo, com base no último edital (2022, FGV). Os marcados “(analista)” são só do cargo de analista.</T>
            </View>
          </Pressable>
        ) : null}
        <Row>
          <TextInput value={nova} onChangeText={setNova} placeholder="ex.: Direito Constitucional" placeholderTextColor={C.placeholder} style={st.inp} onSubmitEditing={() => addDisc()} />
          <Btn title="Adicionar" color={forte} onPress={() => addDisc()} />
        </Row>
        <View style={st.chips}>
          {SUGESTOES.filter((s) => !ds.some((d) => d.n === s)).map((s) => (
            <Pressable key={s} onPress={() => addDisc(s)} style={st.chip}><Text style={st.chipT}>+ {s}</Text></Pressable>
          ))}
        </View>
        <T muted small style={{ marginTop: 8 }}>Sugestões comuns em concursos de tribunal. Confira as disciplinas do seu edital.</T>
      </Card>

      {/* Questões */}
      <Card title="Questões">
        {Q.f ? (
          <Row style={{ gap: 16, marginBottom: 12 }}>
            <Anel pc={Q.pc} cor={forte} vazia={vazia} tam={92} rotulo="de acerto" />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={st.big}>{Q.f} <Text style={st.bigL}>questões feitas</Text></Text>
              <T muted>{Q.a} acertos</T>
            </View>
          </Row>
        ) : <T muted style={{ marginBottom: 10, lineHeight: 20 }}>Fazer questões é o melhor treino para a prova. Anote quantas fez e quantas acertou para ver sua taxa de acerto subir.</T>}
        {acerto.some((x) => x.v != null) ? (
          <>
            <T muted small>% de acerto por semana</T>
            <Evolucao pts={acerto} cor={forte} max={100} sufixo="%" altura={130} />
          </>
        ) : null}
        {Q.por.length ? (
          <View style={{ gap: 8, marginTop: 10 }}>
            {Q.por.map((x) => (
              <View key={x.id}>
                <Row style={{ justifyContent: 'space-between' }}><Text style={st.qN}>{x.n}</Text><T muted small>{x.a}/{x.f} · {pc(x.pc)}</T></Row>
                <View style={[st.barra, { backgroundColor: vazia, marginTop: 4 }]}><View style={[st.barraIn, { width: `${x.pc * 100}%`, backgroundColor: x.pc >= 0.7 ? C.ok : forte }]} /></View>
              </View>
            ))}
          </View>
        ) : null}
        <View style={{ gap: 8, marginTop: 14 }}>
          {ds.length ? (
            <View style={st.chips}>
              {ds.map((d) => (
                <Pressable key={d.id} onPress={() => setQ({ ...q, disc: q.disc === d.id ? '' : d.id })} style={[st.chip, q.disc === d.id && { backgroundColor: forte, borderColor: forte }]}>
                  <Text style={[st.chipT, q.disc === d.id && { color: '#fff' }]}>{d.n}</Text>
                </Pressable>
              ))}
            </View>
          ) : null}
          <Row style={{ gap: 8 }}>
            <TextInput value={q.f} onChangeText={(v) => setQ({ ...q, f: v.replace(/\D/g, '') })} keyboardType="number-pad" placeholder="Fiz" placeholderTextColor={C.placeholder} style={st.inp} accessibilityLabel="Questões feitas" />
            <TextInput value={q.a} onChangeText={(v) => setQ({ ...q, a: v.replace(/\D/g, '') })} keyboardType="number-pad" placeholder="Acertei" placeholderTextColor={C.placeholder} style={st.inp} accessibilityLabel="Acertos" />
            <Btn title="Salvar" color={forte} onPress={salvarQ} disabled={!parseInt(q.f, 10)} />
          </Row>
          {msgQ ? <T>{msgQ}</T> : null}
          {questoesDe(m).length ? (
            <Btn kind="link" title="Desfazer o último" color={C.muted} style={{ alignSelf: 'flex-start' }}
              onPress={() => { set('t-est', `${base}.q`, questoesDe(m).slice(0, -1)); setMsgQ(''); }} />
          ) : null}
        </View>
      </Card>

      <Card title="Data da prova">
        <T muted small style={{ marginBottom: 6 }}>Opcional. Aparece a contagem regressiva no topo.</T>
        <View style={{ width: 160 }}><Field doc="t-est" path={`${base}.prova`} placeholder="AAAA-MM-DD" /></View>
        {faltam == null ? <T muted small style={{ marginTop: 6 }}>Ex.: {key(addDays(today(), 90))}</T> : null}
      </Card>
    </Screen>
  );
}

function Assuntos({ d, di, ds, forte, onMarcar, onSalvar }: { d: Disciplina; di: number; ds: Disciplina[]; forte: string; onMarcar: (di: number, ti: number) => void; onSalvar: (l: Disciplina[]) => void }) {
  const [txt, setTxt] = useState('');
  const [apagar, setApagar] = useState(false);
  const add = () => {
    const l = assuntosDoTexto(txt);
    if (!l.length) return;
    onSalvar(ds.map((x, i) => (i === di ? { ...x, top: [...x.top, ...l.map((t) => ({ id: uid('t'), t }))] } : x)));
    setTxt('');
  };
  return (
    <View style={{ marginTop: 10, gap: 2 }}>
      {d.top.map((t, ti) => (
        <Row key={t.id} style={{ minHeight: 40, gap: 6 }}>
          <Pressable style={st.top} onPress={() => onMarcar(di, ti)} hitSlop={4} accessibilityRole="checkbox" accessibilityState={{ checked: !!t.ok }}>
            <Ionicons name={t.ok ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={t.ok ? forte : C.faint} />
            <Text style={[st.topT, t.ok && { color: C.muted, textDecorationLine: 'line-through' }]}>{t.t}</Text>
          </Pressable>
          <IconBtn icon="close" label={`Apagar ${t.t}`} size={14} color={C.faint}
            onPress={() => onSalvar(ds.map((x, i) => (i === di ? { ...x, top: x.top.filter((y) => y.id !== t.id) } : x)))} />
        </Row>
      ))}
      <TextInput value={txt} onChangeText={setTxt} multiline placeholder={'Cole os assuntos do edital, um por linha:\n1. Princípios fundamentais\n2. Direitos e garantias fundamentais'}
        placeholderTextColor={C.placeholder} style={[st.inp, { minHeight: 80, textAlignVertical: 'top', paddingTop: 10, marginTop: 6 }]} accessibilityLabel={`Assuntos de ${d.n}`} />
      <Row style={{ justifyContent: 'space-between', marginTop: 6 }}>
        <Btn kind="soft" title={assuntosDoTexto(txt).length > 1 ? `Adicionar ${assuntosDoTexto(txt).length} assuntos` : 'Adicionar'} color={forte} onPress={add} disabled={!assuntosDoTexto(txt).length} />
        {apagar ? (
          <Row style={{ gap: 10 }}>
            <Btn kind="link" title="Apagar disciplina" color={C.danger} onPress={() => onSalvar(ds.filter((_, i) => i !== di))} />
            <Btn kind="link" title="Voltar" color={C.muted} onPress={() => setApagar(false)} />
          </Row>
        ) : <Btn kind="link" title="Apagar" color={C.muted} onPress={() => setApagar(true)} />}
      </Row>
      <T muted small>Ao marcar um assunto, o Dear Days agenda as revisões (amanhã, em 7 e em 30 dias).</T>
    </View>
  );
}

const st = StyleSheet.create({
  voltar: { fontFamily: F.bodyMed, fontSize: 14, color: C.muted },
  h1: { fontFamily: F.title, fontSize: 34, color: C.ink, marginTop: 6 },
  quem: { fontFamily: F.titleItalic, fontSize: 18, color: C.ink, marginBottom: 10 },
  card: { borderRadius: R.lg, padding: 18, marginBottom: 12, marginTop: 6 },
  big: { fontFamily: F.title, fontSize: 30, color: C.ink },
  bigL: { fontFamily: F.body, fontSize: 14, color: C.muted },
  prova: { fontFamily: F.bodySemi, fontSize: 14, color: C.ink, marginTop: 4 },
  festa: { gap: 10, borderWidth: 1.5, borderRadius: R.md, padding: 12, marginTop: 12, backgroundColor: C.surface },
  festaT: { flex: 1, fontFamily: F.bodyMed, fontSize: 15, color: C.ink },
  sec: { fontFamily: F.title, fontSize: 22, color: C.ink, marginBottom: 8, marginTop: 4 },
  disc: { backgroundColor: C.surface, borderRadius: R.md, padding: 14, marginBottom: 8 },
  discN: { fontFamily: F.bodySemi, fontSize: 15, color: C.ink },
  discP: { fontFamily: F.bodySemi, fontSize: 16 },
  barra: { height: 8, borderRadius: 4, overflow: 'hidden', marginTop: 8 },
  barraIn: { height: 8, borderRadius: 4 },
  top: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  topT: { flex: 1, fontFamily: F.body, fontSize: 14, color: C.ink, lineHeight: 19 },
  inp: { flex: 1, fontFamily: F.body, fontSize: 15, color: C.ink, borderWidth: 1, borderColor: C.line, borderRadius: R.sm, paddingHorizontal: 12, minHeight: 44, backgroundColor: C.surface },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  chip: { borderWidth: 1, borderColor: C.line, borderRadius: 999, paddingHorizontal: 10, minHeight: 32, justifyContent: 'center', backgroundColor: C.surface },
  chipT: { fontFamily: F.body, fontSize: 12, color: C.ink },
  qN: { fontFamily: F.bodyMed, fontSize: 14, color: C.ink },
  modelo: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1.5, borderRadius: R.md, padding: 12, marginBottom: 12, backgroundColor: C.surface },
  modeloT: { fontFamily: F.bodySemi, fontSize: 14, color: C.ink },
});
