import { useState } from 'react';
<<<<<<< HEAD
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useStore } from '@/lib/store';
import { CATN, CATS, CATSTRONG, ENERGIA, ENERGIA_ICON, Rule, Sub, Task } from '@/lib/planner';
import { moveTask, success, tap, tomorrowOf } from '@/lib/actions';
import { openGcal } from '@/lib/gcal';
import { Quebra, quebrarTarefa } from '@/lib/ia';
=======
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useStore } from '@/lib/store';
import { CATN, CATS, CATSTRONG, ENERGIA, ENERGIA_ICON, Sub, Task } from '@/lib/planner';
import { moveTask, success, tap, tomorrowOf } from '@/lib/actions';
import { openGcal } from '@/lib/gcal';
>>>>>>> 10c96717434241d43cfc92e2980b204ec3cd9a66
import { Check, DocCheck, Field, IconBtn, Row, T } from './ui';
import { C, F, R } from '@/lib/theme';

/** Marca ou desmarca uma subtarefa. Quando todas ficam feitas, a tarefa também fica. */
export function toggleSub(id: string, i: number, j: number) {
  const { get, set } = useStore.getState();
  const sub: Sub[] = (get(id, `tl.${i}.sub`) || []).map((x: Sub) => ({ ...x }));
  if (!sub[j]) return;
  sub[j].ok = !sub[j].ok;
  set(id, `tl.${i}.sub`, sub);
  const all = sub.length > 0 && sub.every((x) => x.ok);
  if (sub[j].ok) (all ? success : tap)();
  if (all !== !!get(id, `tl.${i}.ok`)) set(id, `tl.${i}.ok`, all);
}

export function subCount(t: Task) {
  const l = Array.isArray(t.sub) ? t.sub.filter((x) => x && String(x.t || '').trim()) : [];
  return { done: l.filter((x) => x.ok).length, total: l.length };
}

/** Lista de subtarefas para marcar (usada na lista e no modo foco). */
<<<<<<< HEAD
export function SubList({ id, i, t, color, big, onToggle }: { id: string; i: number; t: Task; color: string; big?: boolean; onToggle?: (j: number) => void }) {
=======
export function SubList({ id, i, t, color, big }: { id: string; i: number; t: Task; color: string; big?: boolean }) {
>>>>>>> 10c96717434241d43cfc92e2980b204ec3cd9a66
  const subs = (Array.isArray(t.sub) ? t.sub : []).map((x, j) => ({ ...x, j })).filter((x) => String(x.t || '').trim());
  if (!subs.length) return null;
  const next = subs.find((x) => !x.ok)?.j;
  return (
    <View style={{ gap: big ? 10 : 4, marginTop: big ? 4 : 2 }}>
      {subs.map((x) => (
<<<<<<< HEAD
        <Pressable key={x.j} onPress={() => (onToggle ? onToggle(x.j) : toggleSub(id, i, x.j))} accessibilityRole="checkbox" accessibilityState={{ checked: !!x.ok }}
=======
        <Pressable key={x.j} onPress={() => toggleSub(id, i, x.j)} accessibilityRole="checkbox" accessibilityState={{ checked: !!x.ok }}
>>>>>>> 10c96717434241d43cfc92e2980b204ec3cd9a66
          style={[st.sub, big && st.subBig, big && x.j === next && { borderColor: color, backgroundColor: C.surface }]}>
          <Ionicons name={x.ok ? 'checkbox' : 'square-outline'} size={big ? 22 : 18} color={x.ok ? color : C.muted} />
          <Text style={[st.subT, big && { fontSize: 16 }, x.ok && st.done]}>{x.t}</Text>
          {big && x.j === next ? <Text style={[st.nextTag, { color }]}>agora</Text> : null}
        </Pressable>
      ))}
    </View>
  );
}

/** Tarefa compacta: título, horário e subtarefas. Toque na seta para editar o resto. */
export function TaskItem({ id, i, t, strong, onRepeat, startOpen }: { id: string; i: number; t: Task; strong: string; onRepeat: () => void; startOpen?: boolean }) {
  const [open, setOpen] = useState(!!startOpen);
  const [novo, setNovo] = useState('');
  const { set, push, remove } = useStore.getState();
  const cat = t.cat || 0;
  const sc = subCount(t);
  const time = t.time ? `${t.time}${t.end ? '–' + t.end : ''}` : '';
  const est = Number(t.est || 0), real = Number(t.real || 0);
  const en = t.en == null ? null : Number(t.en);
  const day = id.slice(2);
<<<<<<< HEAD
  const [ia, setIa] = useState<{ carregando?: boolean; r?: Quebra; erro?: string } | null>(null);
=======
>>>>>>> 10c96717434241d43cfc92e2980b204ec3cd9a66

  function addSub() {
    const v = novo.trim();
    if (!v) return;
    push(id, `tl.${i}.sub`, { t: v, ok: false });
    if (t.ok) set(id, `tl.${i}.ok`, false);
    setNovo('');
  }
<<<<<<< HEAD
  async function pedirQuebra() {
    if (!String(t.t || '').trim()) { setOpen(true); setIa({ erro: 'Escreva o nome da tarefa primeiro.' }); return; }
    setOpen(true);
    setIa({ carregando: true });
    try { setIa({ r: await quebrarTarefa(String(t.t), t.desc, en) }); }
    catch (e) { setIa({ erro: e instanceof Error ? e.message : 'A ajuda não respondeu agora.' }); }
  }
  /** Coloca os passos sugeridos nas subtarefas (sem apagar as que já existem). */
  function usarQuebra(r: Quebra) {
    r.passos.forEach((p) => push(id, `tl.${i}.sub`, { t: p, ok: false }));
    if (!String(t.first || '').trim() && r.primeiro) set(id, `tl.${i}.first`, r.primeiro);
    if (!est && r.minutos) set(id, `tl.${i}.est`, [5, 15, 30, 45, 60, 90].find((m) => m >= r.minutos) ?? 90);
    if (t.ok) set(id, `tl.${i}.ok`, false);
    success();
    setIa(null);
  }
=======
>>>>>>> 10c96717434241d43cfc92e2980b204ec3cd9a66

  return (
    <View style={[st.wrap, { borderLeftColor: CATSTRONG[cat] }, t.ok && { opacity: 0.75 }]}>
      <Row style={{ alignItems: 'flex-start' }}>
        <View style={{ paddingTop: 9 }}><DocCheck doc={id} path={`tl.${i}.ok`} color={strong} label="Tarefa feita" /></View>
        <View style={{ flex: 1 }}>
          <Field doc={id} path={`tl.${i}.t`} placeholder="O que precisa fazer?" style={[st.title, t.ok && st.done]} />
          {time || sc.total || est || real || en != null || (!open && t.desc) ? (
            <Row style={{ gap: 6, flexWrap: 'wrap', marginTop: -2, marginBottom: 4 }}>
              {time ? <View style={[st.chip, { backgroundColor: CATS[cat] }]}><Ionicons name="time-outline" size={12} color={C.ink} /><Text style={st.chipT}>{time}</Text></View> : null}
              {sc.total ? <View style={[st.chip, { backgroundColor: C.sand }]}><Ionicons name="list-outline" size={12} color={C.ink} /><Text style={st.chipT}>{sc.done}/{sc.total}</Text></View> : null}
              {est || real ? <View style={[st.chip, { backgroundColor: C.sand }]}><Ionicons name="hourglass-outline" size={12} color={C.ink} /><Text style={st.chipT}>{real ? `levou ${real}${est ? ` de ~${est}` : ''} min` : `~${est} min`}</Text></View> : null}
              {en != null ? <View style={[st.chip, { backgroundColor: C.sand }]}><Ionicons name={ENERGIA_ICON[en] as any} size={12} color={C.ink} /><Text style={st.chipT}>{ENERGIA[en]}</Text></View> : null}
              {!open && t.desc ? <Text style={st.desc} numberOfLines={1}>{t.desc}</Text> : null}
            </Row>
          ) : null}
          {!open && t.first && !t.ok ? <Text style={st.first} numberOfLines={1}><Text style={{ fontFamily: F.bodySemi }}>Comece: </Text>{t.first}</Text> : null}
        </View>
        <IconBtn icon={open ? 'chevron-up' : 'chevron-down'} label={open ? 'Fechar detalhes' : 'Abrir detalhes'} onPress={() => setOpen(!open)} size={18} />
      </Row>

      {!open ? (
<<<<<<< HEAD
        <View style={{ paddingLeft: 32 }}>
          <SubList id={id} i={i} t={t} color={strong} />
          {!t.ok && !sc.total && String(t.t || '').trim() ? (
            <Pressable onPress={pedirQuebra} style={[st.action, { minHeight: 28 }]} accessibilityRole="button" accessibilityLabel="Quebrar a tarefa em passos com o Gemini">
              <Ionicons name="sparkles-outline" size={14} color={C.accent} /><Text style={[st.actionT, { color: C.accent, fontSize: 12 }]}>Travou? Quebrar em passos</Text>
            </Pressable>
          ) : null}
        </View>
=======
        <View style={{ paddingLeft: 32 }}><SubList id={id} i={i} t={t} color={strong} /></View>
>>>>>>> 10c96717434241d43cfc92e2980b204ec3cd9a66
      ) : (
        <View style={st.edit}>
          <Row>
            <Ionicons name="time-outline" size={16} color={C.muted} />
            <Field doc={id} path={`tl.${i}.time`} time placeholder="Início" style={st.tm} />
            <T muted small>até</T>
            <Field doc={id} path={`tl.${i}.end`} time placeholder="Fim" style={st.tm} />
          </Row>
          <Row>
            <Ionicons name="color-palette-outline" size={16} color={C.muted} />
            {CATS.map((c, j) => (
              <Pressable key={c} onPress={() => set(id, `tl.${i}.cat`, j)} accessibilityLabel={`Cor ${CATN[j]}`} accessibilityState={{ selected: cat === j }}
                style={[st.cat, { backgroundColor: c }, cat === j && { borderColor: CATSTRONG[j] }]} />
            ))}
          </Row>
          <Field doc={id} path={`tl.${i}.desc`} placeholder="Detalhes (opcional)" style={{ fontSize: 14 }} />

          <Text style={st.label}>Primeiro passo</Text>
          <Field doc={id} path={`tl.${i}.first`} placeholder="O menor passo possível. Ex.: abrir o notebook" style={{ fontSize: 14 }} />

          <Text style={st.label}>Quanto tempo vai levar</Text>
          <Row style={{ flexWrap: 'wrap', gap: 6 }}>
            {[5, 15, 30, 45, 60, 90].map((m) => (
              <Pressable key={m} onPress={() => set(id, `tl.${i}.est`, est === m ? undefined : m)} accessibilityRole="button" accessibilityState={{ selected: est === m }}
                style={[st.opt, est === m && { backgroundColor: strong, borderColor: strong }]}>
                <Text style={[st.optT, est === m && { color: '#fff' }]}>{m < 60 ? `${m} min` : `${m / 60}h`.replace('.5', ',5')}</Text>
              </Pressable>
            ))}
          </Row>
          {real ? <T muted small>Levou {real} min{est ? `, você estimou ${est}` : ''}.</T> : null}

          <Text style={st.label}>Energia que pede</Text>
          <Row style={{ gap: 6 }}>
            {ENERGIA.map((n, j) => (
              <Pressable key={n} onPress={() => set(id, `tl.${i}.en`, en === j ? undefined : j)} accessibilityRole="button" accessibilityState={{ selected: en === j }}
                style={[st.opt, { flexDirection: 'row', gap: 4 }, en === j && { backgroundColor: strong, borderColor: strong }]}>
                <Ionicons name={ENERGIA_ICON[j] as any} size={14} color={en === j ? '#fff' : C.muted} />
                <Text style={[st.optT, en === j && { color: '#fff' }]}>{n}</Text>
              </Pressable>
            ))}
          </Row>

<<<<<<< HEAD
          <Row style={{ justifyContent: 'space-between', marginTop: 6 }}>
            <Text style={[st.label, { marginTop: 0 }]}>Subtarefas</Text>
            <Pressable onPress={pedirQuebra} disabled={!!ia?.carregando} style={st.action} accessibilityRole="button" accessibilityLabel="Quebrar a tarefa em passos com o Gemini">
              <Ionicons name="sparkles-outline" size={16} color={C.accent} /><Text style={[st.actionT, { color: C.accent }]}>{sc.total ? 'Sugerir mais passos' : 'Me ajuda a quebrar'}</Text>
            </Pressable>
          </Row>
          {ia ? (
            <View style={st.ia}>
              {ia.carregando ? (
                <Row><ActivityIndicator color={strong} /><T muted small>Pensando em passos pequenos…</T></Row>
              ) : ia.erro ? (
                <Row style={{ justifyContent: 'space-between' }}>
                  <T muted small style={{ flex: 1 }}>{ia.erro}</T>
                  <IconBtn icon="close" label="Fechar" onPress={() => setIa(null)} size={16} />
                </Row>
              ) : ia.r ? (
                <>
                  {ia.r.frase ? <Text style={st.iaFrase}>{ia.r.frase}</Text> : null}
                  {ia.r.primeiro ? <Text style={st.first}><Text style={{ fontFamily: F.bodySemi }}>Comece: </Text>{ia.r.primeiro}</Text> : null}
                  {ia.r.passos.map((p, k) => <Text key={k} style={st.subT}>{k + 1}. {p}</Text>)}
                  {ia.r.minutos ? <T muted small>Uns {ia.r.minutos} min no total.</T> : null}
                  <Row style={{ gap: 14, marginTop: 4, flexWrap: 'wrap' }}>
                    <Pressable onPress={() => usarQuebra(ia.r!)} style={st.action} accessibilityRole="button"><Ionicons name="checkmark-circle-outline" size={16} color={strong} /><Text style={[st.actionT, { color: strong }]}>Usar esses passos</Text></Pressable>
                    <Pressable onPress={pedirQuebra} style={st.action} accessibilityRole="button"><Ionicons name="refresh" size={16} color={C.accent} /><Text style={[st.actionT, { color: C.accent }]}>Outra ideia</Text></Pressable>
                    <Pressable onPress={() => setIa(null)} style={st.action} accessibilityRole="button"><Text style={[st.actionT, { color: C.muted }]}>Descartar</Text></Pressable>
                  </Row>
                </>
              ) : null}
            </View>
          ) : null}
=======
          <Text style={st.label}>Subtarefas</Text>
>>>>>>> 10c96717434241d43cfc92e2980b204ec3cd9a66
          {(Array.isArray(t.sub) ? t.sub : []).map((x, j) => (
            <Row key={j}>
              <Check on={!!x?.ok} onPress={() => toggleSub(id, i, j)} color={strong} label="Subtarefa feita" />
              <Field doc={id} path={`tl.${i}.sub.${j}.t`} style={[{ fontSize: 14, minHeight: 36 }, x?.ok && st.done]} />
              <IconBtn icon="close" label="Apagar subtarefa" onPress={() => remove(id, `tl.${i}.sub`, j)} size={16} />
            </Row>
          ))}
          <Row>
            <Ionicons name="add" size={18} color={strong} />
            <TextInput value={novo} onChangeText={setNovo} onSubmitEditing={addSub} blurOnSubmit={false} returnKeyType="done"
              placeholder="Quebrar em um passo pequeno" placeholderTextColor={C.placeholder} style={[st.newSub]} accessibilityLabel="Nova subtarefa" />
            {novo.trim() ? <IconBtn icon="checkmark" label="Adicionar subtarefa" onPress={addSub} color={strong} /> : null}
          </Row>

          <Row style={{ justifyContent: 'space-between', marginTop: 6, flexWrap: 'wrap' }}>
            <Pressable onPress={() => moveTask(day, i, tomorrowOf(day))} style={st.action} accessibilityRole="button"><Ionicons name="arrow-forward-circle-outline" size={16} color={C.accent} /><Text style={[st.actionT, { color: C.accent }]}>Amanhã</Text></Pressable>
            <Pressable onPress={onRepeat} style={st.action} accessibilityRole="button"><Ionicons name="repeat" size={16} color={C.accent} /><Text style={[st.actionT, { color: C.accent }]}>Repetir todo dia</Text></Pressable>
            {t.t ? (
              <Pressable onPress={() => openGcal({ title: String(t.t), day, start: t.time, end: t.end, details: [t.first ? `Primeiro passo: ${t.first}` : '', t.desc || ''].filter(Boolean).join('\n') })}
                style={st.action} accessibilityRole="link" accessibilityLabel="Adicionar ao Google Agenda">
                <Ionicons name="calendar-outline" size={16} color={C.accent} /><Text style={[st.actionT, { color: C.accent }]}>Google Agenda</Text>
              </Pressable>
            ) : null}
            <Pressable onPress={() => remove(id, 'tl', i)} style={st.action} accessibilityRole="button"><Ionicons name="trash-outline" size={16} color={C.muted} /><Text style={[st.actionT, { color: C.muted }]}>Apagar</Text></Pressable>
          </Row>
        </View>
      )}
    </View>
  );
}

<<<<<<< HEAD
const DIAS_CURTOS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

/** Marca uma parte de uma tarefa fixa só neste dia. Quando todas ficam feitas, a tarefa fixa do dia também fica. */
export function toggleRuleSub(id: string, r: Rule, j: number) {
  const { get, set } = useStore.getState();
  const on = !get(id, `rsub.${r.id}.${j}`);
  set(id, `rsub.${r.id}.${j}`, on);
  const n = (r.sub || []).filter((x) => String(x?.t || '').trim()).length;
  const feitas = (r.sub || []).filter((x, k) => String(x?.t || '').trim() && (k === j ? on : !!get(id, `rsub.${r.id}.${k}`))).length;
  const all = n > 0 && feitas === n;
  if (on) (all ? success : tap)();
  if (all !== !!get(id, `rd.${r.id}`)) set(id, `rd.${r.id}`, all);
}

/** Tarefa fixa no Dia: marca, mostra as partes e abre para editar (vale para todos os dias em que ela repete). */
export function RuleItem({ id, r, ok, strong }: { id: string; r: Rule; ok: boolean; strong: string }) {
  const [open, setOpen] = useState(false);
  const [novo, setNovo] = useState('');
  const { set, push, remove } = useStore.getState();
  const docs = useStore((s) => s.docs);
  const ri = (Array.isArray(docs['t-rot']?.r) ? docs['t-rot'].r : []).findIndex((x: Rule) => x?.id === r.id);
  const base = `r.${ri}`;
  const cat = r.cat || 0;
  const feitasDia = docs[id]?.rsub?.[r.id] || {};
  const subs = (Array.isArray(r.sub) ? r.sub : []).map((x, j) => ({ t: String(x?.t || ''), j, ok: !!feitasDia[j] })).filter((x) => x.t.trim());
  const done = subs.filter((x) => x.ok).length;
  const time = r.time ? `${r.time}${r.end ? '–' + r.end : ''}` : '';
  const days = (r.days || []).map(Number);

  function addSub() {
    const v = novo.trim();
    if (!v || ri < 0) return;
    push('t-rot', `${base}.sub`, { t: v });
    if (ok) set(id, `rd.${r.id}`, false);
    setNovo('');
  }
  function toggleDay(k: number) {
    const nd = days.includes(k) ? days.filter((x) => x !== k) : [...days, k].sort();
    if (nd.length) set('t-rot', `${base}.days`, nd);
  }
  function deixarDeRepetir() {
    // vira tarefa só de hoje, com as partes, e sai das fixas
    push(id, 'tl', { t: r.t, time: r.time || '', end: r.end || '', desc: r.desc || '', cat, ok, first: r.first || '', est: r.est, sub: subs.map((x) => ({ t: x.t, ok: x.ok })) });
    if (ri >= 0) remove('t-rot', 'r', ri);
  }

  return (
    <View style={[st.wrap, { borderLeftColor: CATSTRONG[cat] }, ok && { opacity: 0.75 }]}>
      <Row style={{ alignItems: 'flex-start' }}>
        <View style={{ paddingTop: 9 }}><DocCheck doc={id} path={`rd.${r.id}`} color={strong} label="Tarefa fixa feita" /></View>
        <View style={{ flex: 1 }}>
          {ri >= 0 ? <Field doc="t-rot" path={`${base}.t`} placeholder="Tarefa fixa" style={[st.title, ok && st.done]} /> : <Text style={[st.title, { paddingVertical: 10 }, ok && st.done]}>{r.t}</Text>}
          <Row style={{ gap: 6, flexWrap: 'wrap', marginTop: -2, marginBottom: 4 }}>
            {time ? <View style={[st.chip, { backgroundColor: CATS[cat] }]}><Ionicons name="time-outline" size={12} color={C.ink} /><Text style={st.chipT}>{time}</Text></View> : null}
            {subs.length ? <View style={[st.chip, { backgroundColor: C.sand }]}><Ionicons name="list-outline" size={12} color={C.ink} /><Text style={st.chipT}>{done}/{subs.length}</Text></View> : null}
            <View style={[st.chip, { backgroundColor: C.sand }]}><Ionicons name="repeat" size={12} color={C.ink} /><Text style={st.chipT}>fixa</Text></View>
            {!open && r.desc ? <Text style={st.desc} numberOfLines={1}>{r.desc}</Text> : null}
          </Row>
          {!open && r.first && !ok ? <Text style={st.first} numberOfLines={1}><Text style={{ fontFamily: F.bodySemi }}>Comece: </Text>{r.first}</Text> : null}
        </View>
        <IconBtn icon={open ? 'chevron-up' : 'chevron-down'} label={open ? 'Fechar detalhes' : 'Abrir detalhes'} onPress={() => setOpen(!open)} size={18} />
      </Row>

      {!open ? (
        subs.length ? (
          <View style={{ paddingLeft: 32, gap: 4, marginTop: 2 }}>
            {subs.map((x) => (
              <Pressable key={x.j} onPress={() => toggleRuleSub(id, r, x.j)} accessibilityRole="checkbox" accessibilityState={{ checked: x.ok }} style={st.sub}>
                <Ionicons name={x.ok ? 'checkbox' : 'square-outline'} size={18} color={x.ok ? strong : C.muted} />
                <Text style={[st.subT, x.ok && st.done]}>{x.t}</Text>
              </Pressable>
            ))}
          </View>
        ) : null
      ) : ri < 0 ? null : (
        <View style={st.edit}>
          <T muted small>O que você mudar aqui vale para todos os dias em que ela repete.</T>
          <Row>
            <Ionicons name="time-outline" size={16} color={C.muted} />
            <Field doc="t-rot" path={`${base}.time`} time placeholder="Início" style={st.tm} />
            <T muted small>até</T>
            <Field doc="t-rot" path={`${base}.end`} time placeholder="Fim" style={st.tm} />
          </Row>
          <Row>
            <Ionicons name="color-palette-outline" size={16} color={C.muted} />
            {CATS.map((c, j) => (
              <Pressable key={c} onPress={() => set('t-rot', `${base}.cat`, j)} accessibilityLabel={`Cor ${CATN[j]}`} accessibilityState={{ selected: cat === j }}
                style={[st.cat, { backgroundColor: c }, cat === j && { borderColor: CATSTRONG[j] }]} />
            ))}
          </Row>
          <Field doc="t-rot" path={`${base}.desc`} placeholder="Detalhes (opcional)" style={{ fontSize: 14 }} />

          <Text style={st.label}>Repete nos dias</Text>
          <Row style={{ gap: 4, flexWrap: 'wrap' }}>
            {DIAS_CURTOS.map((n, k) => {
              const on = days.includes(k);
              return (
                <Pressable key={k} onPress={() => toggleDay(k)} accessibilityRole="checkbox" accessibilityState={{ checked: on }}
                  style={[st.dia, on && { backgroundColor: strong, borderColor: strong }]}>
                  <Text style={[st.optT, on && { color: '#fff' }]}>{n}</Text>
                </Pressable>
              );
            })}
          </Row>

          <Text style={st.label}>Primeiro passo</Text>
          <Field doc="t-rot" path={`${base}.first`} placeholder="O menor passo possível. Ex.: abrir o notebook" style={{ fontSize: 14 }} />

          <Text style={st.label}>Subtarefas (marcadas só hoje)</Text>
          {(Array.isArray(r.sub) ? r.sub : []).map((x, j) => (
            <Row key={j}>
              <Check on={!!feitasDia[j]} onPress={() => toggleRuleSub(id, r, j)} color={strong} label="Subtarefa feita hoje" />
              <Field doc="t-rot" path={`${base}.sub.${j}.t`} style={[{ fontSize: 14, minHeight: 36 }, !!feitasDia[j] && st.done]} />
              <IconBtn icon="close" label="Apagar subtarefa" onPress={() => remove('t-rot', `${base}.sub`, j)} size={16} />
            </Row>
          ))}
          <Row>
            <Ionicons name="add" size={18} color={strong} />
            <TextInput value={novo} onChangeText={setNovo} onSubmitEditing={addSub} blurOnSubmit={false} returnKeyType="done"
              placeholder="Quebrar em um passo pequeno" placeholderTextColor={C.placeholder} style={[st.newSub]} accessibilityLabel="Nova subtarefa" />
            {novo.trim() ? <IconBtn icon="checkmark" label="Adicionar subtarefa" onPress={addSub} color={strong} /> : null}
          </Row>

          <Row style={{ justifyContent: 'space-between', marginTop: 6, flexWrap: 'wrap' }}>
            <Pressable onPress={() => set(id, `rs.${r.id}`, true)} style={st.action} accessibilityRole="button"><Ionicons name="close-circle-outline" size={16} color={C.accent} /><Text style={[st.actionT, { color: C.accent }]}>Não fazer hoje</Text></Pressable>
            <Pressable onPress={deixarDeRepetir} style={st.action} accessibilityRole="button"><Ionicons name="remove-circle-outline" size={16} color={C.muted} /><Text style={[st.actionT, { color: C.muted }]}>Parar de repetir</Text></Pressable>
          </Row>
        </View>
      )}
    </View>
  );
}

const st = StyleSheet.create({
  dia: { width: 32, height: 32, borderRadius: 16, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
=======
const st = StyleSheet.create({
>>>>>>> 10c96717434241d43cfc92e2980b204ec3cd9a66
  wrap: { borderLeftWidth: 3, paddingLeft: 10, paddingBottom: 6, marginBottom: 8, borderBottomWidth: 1, borderBottomColor: C.hair },
  title: { borderBottomWidth: 0, fontFamily: F.bodyMed, fontSize: 15 },
  done: { textDecorationLine: 'line-through', color: C.muted },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
  chipT: { fontFamily: F.bodyMed, fontSize: 12, color: C.ink },
  desc: { fontFamily: F.body, fontSize: 12, color: C.muted, flexShrink: 1 },
  sub: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 3 },
  subBig: { borderWidth: 1, borderColor: C.line, borderRadius: R.md, paddingHorizontal: 12, paddingVertical: 12, backgroundColor: C.bg },
  subT: { fontFamily: F.body, fontSize: 14, color: C.ink, flex: 1 },
  nextTag: { fontFamily: F.bodySemi, fontSize: 11, textTransform: 'uppercase', letterSpacing: 1 },
  edit: { paddingLeft: 32, gap: 6, paddingBottom: 6 },
  tm: { flex: 0, width: 64, textAlign: 'center', minHeight: 34, paddingVertical: 4 },
  cat: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: 'transparent' },
  label: { fontFamily: F.bodySemi, fontSize: 12, color: C.muted, textTransform: 'uppercase', letterSpacing: 1, marginTop: 6 },
  newSub: { flex: 1, fontFamily: F.body, fontSize: 14, color: C.ink, minHeight: 38, borderBottomWidth: 1, borderBottomColor: C.hair, borderStyle: 'dashed' },
  first: { fontFamily: F.body, fontSize: 13, color: C.ink, marginBottom: 4 },
  opt: { borderWidth: 1, borderColor: C.line, borderRadius: 999, paddingHorizontal: 12, minHeight: 34, alignItems: 'center', justifyContent: 'center' },
  optT: { fontFamily: F.bodyMed, fontSize: 13, color: C.ink },
  action: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 36 },
  actionT: { fontFamily: F.bodyMed, fontSize: 13 },
<<<<<<< HEAD
  ia: { borderWidth: 1, borderColor: C.line, borderRadius: R.md, padding: 12, gap: 4, backgroundColor: C.surface },
  iaFrase: { fontFamily: F.body, fontSize: 13, color: C.muted, fontStyle: 'italic', marginBottom: 2 },
=======
>>>>>>> 10c96717434241d43cfc92e2980b204ec3cd9a66
});
