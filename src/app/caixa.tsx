import { useState } from 'react';
<<<<<<< HEAD
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useStore } from '@/lib/store';
import { capture, inboxTo, InboxItem, success, tomorrowOf } from '@/lib/actions';
import { fromKey, key, today } from '@/lib/dates';
import { monthColor, VARIA } from '@/lib/planner';
import { addEntrada, addGasto } from '@/lib/fin';
import { brl } from '@/lib/money';
import { ItemIA, organizarTexto } from '@/lib/ia';
import { Btn, Card, IconBtn, Row, Screen, T, s as ui } from '@/components/ui';
import { C, F } from '@/lib/theme';

type Previa = { itens: (ItemIA & { on: boolean })[]; daCaixa: string[] };

/** Organizar com o Gemini: um texto solto (ou a caixa inteira) vira tarefas, gastos, entradas e notas. Nada salva sem você confirmar. */
function OrganizarIA({ l, strong }: { l: InboxItem[]; strong: string }) {
  const [texto, setTexto] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');
  const [msg, setMsg] = useState('');
  const [p, setP] = useState<Previa | null>(null);
  const hoje = key(today()), amanha = tomorrowOf(hoje);

  async function pedir(src: string, daCaixa: string[]) {
    if (!src.trim()) return;
    setCarregando(true); setErro(''); setMsg(''); setP(null);
    try {
      const itens = await organizarTexto(src);
      if (!itens.length) setErro('Não encontrei nada para organizar nesse texto.');
      else setP({ itens: itens.map((x) => ({ ...x, on: true })), daCaixa });
    } catch (e) { setErro(e instanceof Error ? e.message : 'A ajuda não respondeu agora.'); }
    setCarregando(false);
  }
  const muda = (k: number, ch: Partial<ItemIA & { on: boolean }>) => p && setP({ ...p, itens: p.itens.map((x, j) => (j === k ? { ...x, ...ch } : x)) });
  /** Tarefa sem dia fica na caixa; toque para mandar para hoje ou amanhã. */
  const proxDia = (d: string) => (d === hoje ? amanha : d === amanha ? '' : hoje);
  const nomeDia = (d: string) => (!d ? 'sem dia (fica na caixa)' : d === hoje ? 'hoje' : d === amanha ? 'amanhã' : `${fromKey(d).getDate()}/${fromKey(d).getMonth() + 1}`);

  function salvar() {
    if (!p) return;
    const st = useStore.getState();
    // tira da caixa o que foi organizado (de trás para frente, para os índices não mudarem)
    const atual: InboxItem[] = st.get('t-inbox', 'l') || [];
    atual.map((x, i) => (p.daCaixa.includes(x.id) ? i : -1)).filter((i) => i >= 0).sort((a, b) => b - a).forEach((i) => st.remove('t-inbox', 'l', i));
    let n = 0;
    p.itens.forEach((x) => {
      if (!x.on) { if (p.daCaixa.length) capture(x.t); return; } // da caixa, desmarcado continua na caixa
      n++;
      if (x.tipo === 'gasto') addGasto(x.dia ? fromKey(x.dia) : today(), x.valor, x.cat, x.t);
      else if (x.tipo === 'entrada') addEntrada(x.dia ? fromKey(x.dia) : today(), x.valor, x.t);
      else if (x.tipo === 'tarefa' && x.dia) st.push('d-' + x.dia, 'tl', { time: x.hora, end: '', t: x.t, desc: '', cat: 0, ok: false, sub: [] });
      else capture(x.t);
    });
    success();
    setP(null); setTexto('');
    setMsg(`${n} ${n === 1 ? 'item organizado' : 'itens organizados'}.`);
  }

  const icone = { tarefa: 'calendar-outline', gasto: 'arrow-up-circle-outline', entrada: 'arrow-down-circle-outline', nota: 'document-text-outline' } as const;

  return (
    <Card style={{ marginBottom: 14, gap: 8 }}>
      <Row style={{ gap: 6 }}><Ionicons name="sparkles-outline" size={18} color={strong} /><Text style={[ui.t, { fontFamily: F.bodySemi }]}>Organizar com IA</Text></Row>
      <T muted small>Despeje tudo do seu jeito: “pagar a luz, ligar pra minha mãe amanhã, gastei 50 no uber”. O Gemini separa e você confere antes de salvar.</T>
      <TextInput value={texto} onChangeText={setTexto} multiline placeholder="O que está na sua cabeça?" placeholderTextColor={C.placeholder}
        style={[ui.input, { backgroundColor: C.bg, borderBottomWidth: 0, borderRadius: 14, paddingHorizontal: 14, paddingTop: 10, minHeight: 80, textAlignVertical: 'top' }]} accessibilityLabel="Texto para organizar" />
      <Row style={{ gap: 8, flexWrap: 'wrap' }}>
        <Btn title="Organizar" icon="sparkles-outline" onPress={() => pedir(texto, [])} color={strong} disabled={!texto.trim() || carregando} />
        {l.length ? <Btn kind="soft" title={`Organizar a caixa (${l.length})`} icon="file-tray-full-outline" onPress={() => pedir(l.map((x) => '- ' + x.t).join('\n'), l.map((x) => x.id))} color={C.ink} disabled={carregando} /> : null}
      </Row>
      {carregando ? <Row><ActivityIndicator color={strong} /><T muted small>Organizando…</T></Row> : null}
      {erro ? <T muted small>{erro}</T> : null}
      {msg ? <T muted small>{msg}</T> : null}

      {p ? (
        <View style={{ gap: 6, marginTop: 4 }}>
          <T muted small>{p.daCaixa.length ? 'Desmarque o que quiser deixar na caixa como está.' : 'Desmarque o que não quiser salvar.'}</T>
          {p.itens.map((x, k) => (
            <Row key={k} style={{ alignItems: 'flex-start', opacity: x.on ? 1 : 0.5 }}>
              <Pressable onPress={() => muda(k, { on: !x.on })} hitSlop={8} accessibilityRole="checkbox" accessibilityState={{ checked: x.on }} accessibilityLabel={x.t} style={{ paddingTop: 2 }}>
                <Ionicons name={x.on ? 'checkbox' : 'square-outline'} size={20} color={x.on ? strong : C.muted} />
              </Pressable>
              <Ionicons name={icone[x.tipo]} size={18} color={C.muted} style={{ paddingTop: 2 }} />
              <View style={{ flex: 1 }}>
                <Text style={[ui.t, { fontFamily: F.bodyMed }]}>{x.t}</Text>
                {x.tipo === 'tarefa' ? (
                  <Pressable onPress={() => muda(k, { dia: proxDia(x.dia) })} accessibilityRole="button" accessibilityLabel="Trocar o dia">
                    <T muted small>Tarefa · <Text style={{ color: C.accent }}>{nomeDia(x.dia)}{x.hora ? ` às ${x.hora}` : ''}</Text></T>
                  </Pressable>
                ) : x.tipo === 'gasto' ? <T muted small>Gasto de {brl(x.valor)} · {VARIA[x.cat]}</T>
                  : x.tipo === 'entrada' ? <T muted small>Entrada de {brl(x.valor)}</T>
                    : <T muted small>Nota · fica na caixa</T>}
              </View>
            </Row>
          ))}
          <Row style={{ gap: 8, marginTop: 4, flexWrap: 'wrap' }}>
            <Btn title="Salvar" icon="checkmark" onPress={salvar} color={strong} />
            <Btn kind="link" title="Descartar" onPress={() => setP(null)} color={C.muted} />
          </Row>
        </View>
      ) : null}
    </Card>
  );
}

=======
import { Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { useStore } from '@/lib/store';
import { capture, inboxTo, InboxItem, tomorrowOf } from '@/lib/actions';
import { key, today } from '@/lib/dates';
import { monthColor } from '@/lib/planner';
import { Btn, Card, IconBtn, Row, Screen, T, s as ui } from '@/components/ui';
import { C, F } from '@/lib/theme';

>>>>>>> 10c96717434241d43cfc92e2980b204ec3cd9a66
/** Caixa de entrada: tudo que foi anotado rápido, até você decidir o que fazer. */
export default function Caixa() {
  const raw = useStore((s) => s.docs['t-inbox']?.l);
  const l: InboxItem[] = Array.isArray(raw) ? raw : [];
  const remove = useStore((s) => s.remove);
  const [txt, setTxt] = useState('');
  const strong = monthColor(today())[1];
  // As antigas "Notas rápidas" viraram parte da Caixa: se tiver alguma, mostra o caminho
  const notas = useStore((s) => (Array.isArray(s.docs['t-notas']?.l) ? s.docs['t-notas'].l.filter((n: any) => n?.t).length : 0));
  const hoje = key(today());

  const quando = (iso: string) => {
    const d = new Date(iso);
    const k = key(d);
    const h = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    return k === hoje ? `hoje, ${h}` : `${d.getDate()}/${d.getMonth() + 1}, ${h}`;
  };

  return (
    <Screen>
      <Row style={{ justifyContent: 'space-between', marginBottom: 4 }}>
        <Text style={ui.h1}>Caixa de entrada</Text>
        <IconBtn icon="close" label="Fechar" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} size={26} color={C.ink} />
      </Row>
      <T muted style={{ marginBottom: 14 }}>O que você anotou no botão +. Organize quando der, por exemplo à noite.</T>

      <Row style={{ marginBottom: 14 }}>
        <TextInput value={txt} onChangeText={setTxt} onSubmitEditing={() => { capture(txt); setTxt(''); }} placeholder="Anotar mais uma coisa" placeholderTextColor={C.placeholder}
          style={[ui.input, { backgroundColor: C.surface, borderBottomWidth: 0, borderRadius: 14, paddingHorizontal: 14 }]} returnKeyType="done" blurOnSubmit={false} />
        <Btn title="Guardar" onPress={() => { capture(txt); setTxt(''); }} color={strong} disabled={!txt.trim()} />
      </Row>

<<<<<<< HEAD
      <OrganizarIA l={l} strong={strong} />

=======
>>>>>>> 10c96717434241d43cfc92e2980b204ec3cd9a66
      {!l.length ? (
        <Card style={{ alignItems: 'center', paddingVertical: 28 }}>
          <Text style={{ fontFamily: F.title, fontSize: 24, color: C.ink, marginTop: 8 }}>Caixa vazia</Text>
          <T muted>Sua cabeça agradece.</T>
        </Card>
      ) : (
        l.map((x, i) => (
          <Card key={x.id} style={{ paddingVertical: 12 }}>
            <Row style={{ alignItems: 'flex-start' }}>
              <View style={{ flex: 1 }}>
                <Text style={[ui.t, { fontFamily: F.bodyMed, fontSize: 16 }]}>{x.t}</Text>
                <T muted small>anotado {quando(x.at)}</T>
              </View>
              <IconBtn icon="trash-outline" label="Apagar" onPress={() => remove('t-inbox', 'l', i)} />
            </Row>
            <Row style={{ gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
              <Btn kind="soft" title="Hoje" icon="sunny-outline" onPress={() => inboxTo(i, hoje)} color={strong} style={{ minHeight: 36 }} />
              <Btn kind="soft" title="Amanhã" icon="arrow-forward-outline" onPress={() => inboxTo(i, tomorrowOf(hoje))} color={C.ink} style={{ minHeight: 36 }} />
            </Row>
          </Card>
        ))
      )}
      {notas ? (
        <Btn kind="link" icon="document-text-outline" title={`Ver ${notas} nota${notas > 1 ? 's' : ''} antiga${notas > 1 ? 's' : ''}`} color={C.accent}
          onPress={() => router.push({ pathname: '/ferramenta', params: { k: 'notas' } })} style={{ alignSelf: 'flex-start', marginTop: 12 }} />
      ) : null}
    </Screen>
  );
}
