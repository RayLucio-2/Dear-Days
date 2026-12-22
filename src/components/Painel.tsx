/**
 * Peças do Início no estilo "Dear Days rosé": progresso do dia, data e clima,
 * agenda em linha do tempo, tarefas prioritárias, hábitos, finanças, estudos e frase.
 */
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import Svg, { Circle, Path, Polyline, Circle as Ponto, Defs, LinearGradient, Stop } from 'react-native-svg';
import { useStore } from '@/lib/store';
import { addDays, addMonths, DIASL, key, MESES, minutes, mkey, today } from '@/lib/dates';
import { brl } from '@/lib/money';
import { dayQueue, finSums, habits, habOn, PRIORIDADE } from '@/lib/planner';
import { materias, MateriaPlus, minutosSemana, progresso } from '@/lib/estudos';
import { useClima } from '@/lib/clima';
import { useWide } from '@/lib/layout';
import { success, tap } from '@/lib/actions';
import { BARRAS, C, DARK, F, PASTEL, R, SOMBRA, Tom } from '@/lib/theme';

export const ILUSTRA = {
  folhas: require('../../assets/ilustracoes/folhas.png'),
  xicara: require('../../assets/ilustracoes/xicara.png'),
};
const SALVIA = '#7E9470';
const FRASES = [
  'Você é capaz de grandes conquistas!',
  'Um passo de cada vez também chega lá.',
  'Grandes conquistas começam com pequenos passos.',
  'Você já venceu tantos desafios. Continue!',
  'Disciplina é o que te leva onde você sonha chegar.',
  'Feito é melhor que perfeito.',
  'Hoje é um bom dia para recomeçar.',
];
/** "Segunda-feira", "Sábado"… */
export const diaSemana = (d: Date) => { const n = DIASL[d.getDay()]; return n.charAt(0).toUpperCase() + n.slice(1) + (d.getDay() % 6 ? '-feira' : ''); };
export const fraseDoDia = (d = today()) => FRASES[(d.getDate() + d.getMonth()) % FRASES.length];

/** Cabeçalho de cartão: ícone de linha + título + "Ver todos". */
function Cab({ icon, titulo, ver, onVer }: { icon: any; titulo: string; ver?: string; onVer?: () => void }) {
  return (
    <View style={st.cab}>
      <Ionicons name={icon} size={22} color={C.ink} />
      <Text style={st.cabT} numberOfLines={1}>{titulo}</Text>
      {onVer ? (
        <Pressable onPress={onVer} hitSlop={8} accessibilityRole="link" style={st.ver}>
          <Text style={st.verT}>{ver ?? 'Ver todos'}</Text>
          <Ionicons name="arrow-forward" size={13} color={C.muted} />
        </Pressable>
      ) : null}
    </View>
  );
}

/** Anel de progresso com a porcentagem no meio. */
export function Anel({ pc, size = 120, cor = SALVIA, texto }: { pc: number; size?: number; cor?: string; texto?: string }) {
  const r = size / 2 - 9, c = 2 * Math.PI * r, p = Math.max(0, Math.min(1, pc));
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={DARK ? '#3A2F2B' : '#F1E2D9'} strokeWidth={10} fill="none" />
        {p > 0 ? <Circle cx={size / 2} cy={size / 2} r={r} stroke={cor} strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray={`${c * p} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} /> : null}
      </Svg>
      <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
        <Text style={[st.anelT, { fontSize: size * 0.24 }]}>{texto ?? `${Math.round(p * 100)}%`}</Text>
      </View>
    </View>
  );
}

function Barra({ pc, cor }: { pc: number; cor: string }) {
  return <View style={st.trilho}><View style={[st.enche, { width: `${Math.max(0, Math.min(1, pc)) * 100}%`, backgroundColor: cor }]} /></View>;
}

/* ---------- Progresso do dia ---------- */
export function Progresso({ feitas, total, onAbrir }: { feitas: number; total: number; onAbrir: () => void }) {
  const wide = useWide();
  const pc = total ? feitas / total : 0;
  const msg = !total ? 'Seu dia está em branco' : pc >= 1 ? 'Dia concluído. Que orgulho!' : pc >= 0.6 ? 'Seu dia está indo muito bem!' : pc > 0 ? 'Bom começo, continue assim!' : 'Vamos começar pelo primeiro passo?';
  return (
    <Pressable onPress={onAbrir} style={[st.card, st.prog]} accessibilityRole="button" accessibilityLabel={`Progresso do dia: ${feitas} de ${total}`}>
      <Anel pc={pc} size={132} />
      <View style={{ flex: 1.3, minWidth: 210, gap: 6 }}>
        <Text style={st.progT}>{msg}</Text>
        <Text style={st.muted}>{total ? `Você já concluiu ${feitas} de ${total} tarefas.` : 'Adicione até 3 prioridades e as tarefas de hoje.'}</Text>
        <View style={{ marginTop: 8 }}><Barra pc={pc} cor={SALVIA} /></View>
      </View>
      <View style={[st.progFrase, !wide && { borderLeftWidth: 0, paddingLeft: 0, flexBasis: '100%' }]}>
        <Text style={st.frase}>“{fraseDoDia()}” <Ionicons name="heart-outline" size={18} color={C.ink} /></Text>
      </View>
    </Pressable>
  );
}

/* ---------- Data e clima ---------- */
export function Data() {
  const cidade = useStore((s) => s.docs['t-cfg']?.app?.cidade) as string | undefined;
  const cl = useClima(cidade);
  const t = today();
  return (
    <View style={[st.card, st.data]}>
      <View style={{ flex: 1, zIndex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Ionicons name="calendar-outline" size={18} color={C.ink} />
          <Text style={st.dataDia}>{diaSemana(t)}</Text>
        </View>
        <Text style={st.dataN}>{String(t.getDate()).padStart(2, '0')}</Text>
        <Text style={st.dataM}>{MESES[t.getMonth()]}, {t.getFullYear()}</Text>
        {cl ? (
          <View style={st.clima}>
            <Ionicons name={cl.icone as any} size={18} color="#E3A33B" />
            <Text style={st.climaT}>{cl.temp}°C · {cl.cidade}</Text>
          </View>
        ) : (
          <Pressable onPress={() => router.navigate('/personalizar')} accessibilityRole="link" style={st.clima}>
            <Ionicons name="partly-sunny-outline" size={16} color={C.muted} />
            <Text style={[st.climaT, { color: C.muted }]}>Ver o clima</Text>
          </Pressable>
        )}
      </View>
      <Image source={ILUSTRA.xicara} style={st.dataImg} resizeMode="contain" accessibilityIgnoresInvertColors />
    </View>
  );
}

/* ---------- Agenda em linha do tempo ---------- */
const BLOCOS: Tom[] = ['menta', 'rosa', 'lilas', 'ceu', 'sol', 'pessego'];
export function Agenda({ dia, compacto }: { dia: Date; compacto?: boolean }) {
  const docs = useStore((s) => s.docs);
  const id = 'd-' + key(dia);
  const { set } = useStore.getState();
  const itens = dayQueue(docs, dia)
    .filter((x) => x.kind !== 'meta')
    .map((x) => x.kind === 'task'
      ? { k: 't' + x.i, t: String(x.task.t || ''), sub: String(x.task.desc || ''), time: x.task.time || '', end: x.task.end || '', ok: x.ok, cat: Number(x.task.cat) || 0, toggle: () => set(id, `tl.${x.i}.ok`, !x.ok) }
      : x.kind === 'rule' ? { k: 'r' + x.r.id, t: x.r.t, sub: String(x.r.desc || ''), time: x.r.time || '', end: x.r.end || '', ok: x.ok, cat: Number(x.r.cat) || 0, toggle: () => set(id, `rd.${x.r.id}`, !x.ok) } : null)
    .filter((x): x is NonNullable<typeof x> => !!x && !!x.t.trim() && minutes(x.time) != null)
    .slice(0, compacto ? 5 : 20);
  return (
    <View style={st.card}>
      <Cab icon="calendar-number-outline" titulo={compacto ? 'Agenda do Dia' : 'Sua Agenda'} ver="Ver tudo" onVer={() => router.navigate('/dia')} />
      {!itens.length ? <Text style={st.muted}>Nada com horário. Coloque a hora nas tarefas para ver sua agenda aqui.</Text> : null}
      {itens.map((x, j) => {
        const tom = PASTEL[BLOCOS[(x.cat + j) % BLOCOS.length]];
        return (
          <View key={x.k} style={st.linha}>
            <Text style={st.hora}>{x.time}</Text>
            <View style={st.trilhoV}>
              <View style={[st.pontoV, { backgroundColor: tom.fg }]} />
              {j < itens.length - 1 ? <View style={st.fioV} /> : null}
            </View>
            <Pressable onPress={() => { x.toggle(); if (!x.ok) success(); else tap(); }} accessibilityRole="checkbox" accessibilityState={{ checked: x.ok }}
              style={[st.bloco, { backgroundColor: tom.bg }]}>
              <Ionicons name={x.ok ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={x.ok ? SALVIA : tom.fg} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={[st.blocoT, x.ok && { color: C.muted }]} numberOfLines={1}>{x.t}</Text>
                <Text style={st.blocoS} numberOfLines={1}>{x.sub || (x.end ? `até ${x.end}` : ' ')}</Text>
              </View>
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}

/* ---------- Tarefas prioritárias ---------- */
export function Prioritarias({ dia }: { dia: Date }) {
  const docs = useStore((s) => s.docs);
  const id = 'd-' + key(dia);
  const { set } = useStore.getState();
  const l = dayQueue(docs, dia)
    .filter((x) => x.kind === 'task' && String(x.task.t || '').trim())
    .map((x: any) => ({ i: x.i as number, t: String(x.task.t), ok: !!x.ok, pri: Number(x.task.pri) || 9, time: x.task.time || '' }))
    .sort((a, b) => Number(a.ok) - Number(b.ok) || a.pri - b.pri || (a.time || '99').localeCompare(b.time || '99'))
    .slice(0, 6);
  return (
    <View style={st.card}>
      <Cab icon="checkmark-circle-outline" titulo="Tarefas Prioritárias" ver="Ver todas" onVer={() => router.navigate('/dia')} />
      {!l.length ? <Text style={st.muted}>Nenhuma tarefa hoje. Use o + para anotar.</Text> : null}
      {l.map((x) => {
        const p = PRIORIDADE[x.pri];
        return (
          <Pressable key={x.i} onPress={() => { set(id, `tl.${x.i}.ok`, !x.ok); if (!x.ok) success(); }} style={st.tarefa} accessibilityRole="checkbox" accessibilityState={{ checked: x.ok }}>
            <View style={[st.bola, x.ok && { backgroundColor: SALVIA, borderColor: SALVIA }]}>{x.ok ? <Ionicons name="checkmark" size={15} color="#fff" /> : null}</View>
            <Text style={[st.tarefaT, x.ok && st.feito]} numberOfLines={1}>{x.t}</Text>
            {p ? <View style={[st.chip, { backgroundColor: p.bg }]}><Text style={[st.chipT, { color: p.fg }]}>{p.n}</Text></View> : x.time ? <Text style={st.muted}>{x.time}</Text> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

/* ---------- Hábitos da semana ---------- */
const COR_HAB = [BARRAS.salvia, BARRAS.rosa, BARRAS.caramelo, BARRAS.lavanda, BARRAS.azul];
function iconeHabito(n: string) {
  const s = n.toLowerCase();
  if (/água|agua|beber/.test(s)) return ['water-outline', '#7FA3C9'];
  if (/exerc|academia|treino|caminh|corr/.test(s)) return ['barbell-outline', '#C9707A'];
  if (/ler|leitura|livro|página/.test(s)) return ['book-outline', '#B08A68'];
  if (/dorm|sono/.test(s)) return ['moon-outline', '#9A84C4'];
  if (/medit|respir/.test(s)) return ['flower-outline', '#9A84C4'];
  if (/estud/.test(s)) return ['school-outline', '#7E9470'];
  return ['leaf-outline', '#7E9470'];
}
export function Habitos() {
  const docs = useStore((s) => s.docs);
  const hs = habits(docs).slice(0, 5);
  const t = today();
  return (
    <View style={st.card}>
      <Cab icon="flower-outline" titulo="Meus Hábitos" onVer={() => router.navigate('/habitos')} />
      {!hs.length ? <Text style={st.muted}>Crie hábitos pequenos em Hábitos, como “beber água”.</Text> : null}
      {hs.map((h, j) => {
        const n = Array.from({ length: 7 }, (_, i) => habOn(docs, h.id, addDays(t, -i))).filter(Boolean).length;
        const [ic, cor] = iconeHabito(h.n);
        return (
          <View key={h.id} style={st.hab}>
            <Ionicons name={ic as any} size={24} color={cor} />
            <View style={{ flex: 1, gap: 6 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={st.habT} numberOfLines={1}>{h.n || 'Sem nome'}</Text>
                <Text style={st.habN}>{n}/7</Text>
              </View>
              <Barra pc={n / 7} cor={COR_HAB[j % COR_HAB.length]} />
            </View>
          </View>
        );
      })}
    </View>
  );
}

/* ---------- Finanças: saldo e linha dos últimos meses ---------- */
export function Financas() {
  const docs = useStore((s) => s.docs);
  const t = today();
  const meses = Array.from({ length: 5 }, (_, i) => addMonths(t, i - 4));
  const saldos = meses.map((m) => finSums(docs, m).bal);
  const S = finSums(docs, t);
  const ant = saldos[3];
  const varPc = ant ? Math.round(((S.bal - ant) / Math.abs(ant)) * 100) : null;
  const W = 230, H = 90, min = Math.min(...saldos, 0), max = Math.max(...saldos, 1);
  const pts = saldos.map((v, i) => [10 + (i * (W - 20)) / 4, H - 10 - ((v - min) / (max - min || 1)) * (H - 24)]);
  return (
    <View style={st.card}>
      <Cab icon="bar-chart-outline" titulo="Finanças" ver="Ver detalhes" onVer={() => router.navigate('/financas')} />
      <View style={{ flexDirection: 'row', gap: 16, flexWrap: 'wrap' }}>
        <View style={{ flex: 1, minWidth: 160 }}>
          <Text style={[st.saldo, S.bal < 0 && { color: C.danger }]}>{brl(S.bal)}</Text>
          <Text style={st.muted}>
            Saldo previsto{varPc != null && Math.abs(varPc) < 999 ? <Text style={[st.var, { color: varPc >= 0 ? SALVIA : C.danger }]}>  {varPc >= 0 ? '↑' : '↓'} {Math.abs(varPc)}% vs mês passado</Text> : null}
          </Text>
          <Svg width="100%" height={H + 18} viewBox={`0 0 ${W} ${H + 18}`}>
            <Defs>
              <LinearGradient id="g" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#DDB48E" stopOpacity="0.45" /><Stop offset="1" stopColor="#DDB48E" stopOpacity="0" /></LinearGradient>
            </Defs>
            <Path d={`M${pts.map((p) => p.join(',')).join(' L')} L${pts[4][0]},${H} L${pts[0][0]},${H} Z`} fill="url(#g)" />
            <Polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke="#B48A66" strokeWidth={2} />
            {pts.map((p, i) => <Ponto key={i} cx={p[0]} cy={p[1]} r={3.5} fill={C.surface} stroke="#B48A66" strokeWidth={2} />)}
          </Svg>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 2 }}>
            {meses.map((m) => <Text key={mkey(m)} style={st.mesL}>{MESES[m.getMonth()].slice(0, 3)}</Text>)}
          </View>
        </View>
        <View style={st.finLado}>
          <View style={st.finLinha}><Ionicons name="arrow-down" size={20} color={SALVIA} /><View><Text style={st.muted}>Entradas</Text><Text style={st.finV}>{brl(S.inc)}</Text></View></View>
          <View style={st.finLinha}><Ionicons name="arrow-up" size={20} color={C.danger} /><View><Text style={st.muted}>Saídas</Text><Text style={st.finV}>{brl(S.out)}</Text></View></View>
        </View>
      </View>
    </View>
  );
}

/* ---------- Estudos ---------- */
export function Estudos() {
  const docs = useStore((s) => s.docs);
  const m = materias(docs)[0] as MateriaPlus | undefined;
  const p = m ? progresso(m) : null;
  const sem = m ? minutosSemana(docs, m.id) : 0;
  const meta = Number((m as any)?.meta) || 0;
  const h = (min: number) => (min >= 60 ? `${Math.floor(min / 60)}h${min % 60 ? String(min % 60).padStart(2, '0') : ''}` : `${min} min`);
  return (
    <View style={[st.card, { overflow: 'hidden' }]}>
      <Cab icon="school-outline" titulo="Meus Estudos" ver="Ver detalhes" onVer={() => router.navigate('/estudos')} />
      {m ? (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <Anel pc={p?.total ? p.pc : meta ? sem / meta : 0} size={104} />
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={st.estN} numberOfLines={2}>{m.n}</Text>
              <Text style={st.muted}>{meta ? `${h(sem)} de ${h(meta)} na semana` : `${h(sem)} na semana`}</Text>
              {p?.total ? <Text style={st.muted}>{p.feitos} de {p.total} assuntos</Text> : null}
            </View>
          </View>
          <Pressable onPress={() => router.navigate('/estudos')} style={st.btnSalvia} accessibilityRole="button">
            <Text style={st.btnSalviaT}>Continuar estudo</Text>
            <Ionicons name="arrow-forward" size={16} color="#fff" />
          </Pressable>
        </>
      ) : (
        <>
          <Text style={st.muted}>Crie um estudo para acompanhar seu progresso aqui.</Text>
          <Pressable onPress={() => router.navigate('/estudos')} style={st.btnSalvia} accessibilityRole="button"><Text style={st.btnSalviaT}>Começar</Text></Pressable>
        </>
      )}
    </View>
  );
}

/* ---------- Frase do dia (cartão de destaque) ---------- */
export function Frase() {
  return (
    <View style={[st.card, st.fraseCard]}>
      <Image source={ILUSTRA.folhas} style={st.fraseImg} resizeMode="contain" accessibilityIgnoresInvertColors />
      <Text style={st.fraseG}>“{fraseDoDia(addDays(today(), 3))}”</Text>
      <Ionicons name="heart-outline" size={26} color={C.ink} style={{ alignSelf: 'center', marginTop: 8 }} />
    </View>
  );
}

const st = StyleSheet.create({
  card: { ...SOMBRA, backgroundColor: C.surface, borderRadius: R.lg, padding: 20, marginBottom: 16 },
  cab: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  cabT: { fontFamily: F.title, fontSize: 21, color: C.ink, flex: 1 },
  ver: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  verT: { fontFamily: F.body, fontSize: 13, color: C.muted },
  muted: { fontFamily: F.body, fontSize: 13, color: C.muted, lineHeight: 19 },
  anelT: { fontFamily: F.bodySemi, color: C.ink, letterSpacing: -0.5 },
  trilho: { height: 8, borderRadius: 4, backgroundColor: DARK ? '#3A2F2B' : '#F1E5DE', overflow: 'hidden' },
  enche: { height: 8, borderRadius: 4 },
  prog: { flexDirection: 'row', alignItems: 'center', gap: 22, flexWrap: 'wrap', backgroundColor: DARK ? '#2C2421' : '#FDF5F1' },
  progT: { fontFamily: F.bodyMed, fontSize: 19, color: C.ink },
  progFrase: { flex: 1, minWidth: 180, borderLeftWidth: 1, borderLeftColor: C.line, paddingLeft: 22, justifyContent: 'center' },
  frase: { fontFamily: F.titleItalic, fontSize: 21, color: C.ink, lineHeight: 30, textAlign: 'center' },
  data: { flexDirection: 'row', overflow: 'hidden', minHeight: 170, backgroundColor: DARK ? '#2C2421' : '#FDF5F1' },
  dataDia: { fontFamily: F.body, fontSize: 15, color: C.ink },
  dataN: { fontFamily: F.bodySemi, fontSize: 46, color: C.ink, lineHeight: 52, marginTop: 6 },
  dataM: { fontFamily: F.body, fontSize: 15, color: C.ink },
  dataImg: { position: 'absolute', right: -14, bottom: -10, width: 150, height: 160, opacity: 0.95 },
  clima: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10 },
  climaT: { fontFamily: F.bodyMed, fontSize: 13, color: C.ink },
  linha: { flexDirection: 'row', alignItems: 'stretch', minHeight: 62 },
  hora: { fontFamily: F.body, fontSize: 14, color: C.ink, width: 50, paddingTop: 16 },
  trilhoV: { width: 18, alignItems: 'center' },
  pontoV: { width: 9, height: 9, borderRadius: 5, marginTop: 21 },
  fioV: { flex: 1, width: 1.5, backgroundColor: C.line, marginTop: 2 },
  bloco: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 9, marginBottom: 6 },
  blocoT: { fontFamily: F.bodyMed, fontSize: 14, color: C.ink },
  blocoS: { fontFamily: F.body, fontSize: 12, color: C.muted },
  tarefa: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, borderBottomWidth: 1, borderBottomColor: C.hair },
  bola: { width: 24, height: 24, borderRadius: 12, borderWidth: 1.6, borderColor: C.faint, alignItems: 'center', justifyContent: 'center' },
  tarefaT: { flex: 1, fontFamily: F.body, fontSize: 15, color: C.ink },
  feito: { textDecorationLine: 'line-through', color: C.muted },
  chip: { borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4 },
  chipT: { fontFamily: F.bodyMed, fontSize: 12 },
  hab: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 10 },
  habT: { fontFamily: F.body, fontSize: 15, color: C.ink, flex: 1 },
  habN: { fontFamily: F.body, fontSize: 14, color: C.ink },
  saldo: { fontFamily: F.bodySemi, fontSize: 26, color: C.ink, fontVariant: ['tabular-nums'] },
  var: { fontFamily: F.bodyMed, fontSize: 12 },
  mesL: { fontFamily: F.body, fontSize: 11, color: C.muted },
  finLado: { gap: 18, justifyContent: 'center', borderLeftWidth: 1, borderLeftColor: C.line, paddingLeft: 14, minWidth: 118 },
  finLinha: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  finV: { fontFamily: F.bodySemi, fontSize: 15, color: C.ink, fontVariant: ['tabular-nums'] },
  estN: { fontFamily: F.bodyMed, fontSize: 16, color: C.ink, marginBottom: 4 },
  btnSalvia: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#61784F', borderRadius: 999, minHeight: 46, paddingHorizontal: 22, marginTop: 16, alignSelf: 'flex-start' },
  btnSalviaT: { fontFamily: F.bodyMed, fontSize: 15, color: '#fff' },
  fraseCard: { minHeight: 220, justifyContent: 'center', backgroundColor: DARK ? '#3A2A27' : '#F6DCD2', overflow: 'hidden' },
  fraseImg: { position: 'absolute', right: -30, bottom: -36, width: 170, height: 190, opacity: 0.55 },
  fraseG: { fontFamily: F.titleItalic, fontSize: 24, color: C.ink, textAlign: 'center', lineHeight: 32 },
});
