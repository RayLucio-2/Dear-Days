/**
 * Inglês (dentro de Estudos): flash cards com revisão espaçada,
 * cartões escritos por você ou criados pelo Gemini, textos no seu nível
 * (criados pelo Gemini ou colados por você), ouvir em voz alta e tocar numa palavra para virar cartão.
 */
import { useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Speech from 'expo-speech';
import { useStore } from '@/lib/store';
import { useWide } from '@/lib/layout';
import { success, tap } from '@/lib/actions';
import {
  addCards, aprendidos, atualizarTexto, Card, cardsDe, fraseCom, jaTem, NIVEIS, NIVEL_NOME, nivelDe, Nota, paraHoje, removerCard, removerTexto, responder, salvarTexto, Texto, textosDe,
} from '@/lib/ingles';
import { CardIA, criarCards, criarTexto, traduzirPalavra, traduzirTexto } from '@/lib/ia';
import { ILUSTRA } from '@/components/Painel';
import { Cabecalho, Screen, Section } from '@/components/ui';
import { C, DARK, F, PASTEL, R, SOMBRA } from '@/lib/theme';

const SALVIA = '#61784F';
const falar = (t: string, rate = 0.9) => { Speech.stop(); Speech.speak(t, { language: 'en-US', rate }); };

function Cab({ icon, t, dir }: { icon: any; t: string; dir?: React.ReactNode }) {
  return (
    <View style={st.cab}>
      <Ionicons name={icon} size={21} color={C.ink} />
      <Text style={st.cabT}>{t}</Text>
      {dir}
    </View>
  );
}
function Botao({ t, icon, onPress, cor = SALVIA, contorno, disabled }: { t: string; icon?: any; onPress: () => void; cor?: string; contorno?: boolean; disabled?: boolean }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button"
      style={[st.btn, contorno ? { borderWidth: 1, borderColor: C.faint } : { backgroundColor: cor }, disabled && { opacity: 0.45 }]}>
      {icon ? <Ionicons name={icon} size={16} color={contorno ? C.ink : '#fff'} /> : null}
      <Text style={[st.btnT, { color: contorno ? C.ink : '#fff' }]}>{t}</Text>
    </Pressable>
  );
}
const Erro = ({ e }: { e: string }) => (e ? <Text style={[st.muted, { color: C.danger, marginTop: 6 }]}>{e}</Text> : null);
const msg = (e: unknown) => (e instanceof Error ? e.message : 'A ajuda não respondeu agora.');

export default function Linguas() {
  const docs = useStore((s) => s.docs);
  const { set } = useStore.getState();
  const wide = useWide();
  const [tela, setTela] = useState<{ k: 'inicio' } | { k: 'revisar' } | { k: 'texto'; id: string }>({ k: 'inicio' });
  const nivel = nivelDe(docs);
  const hoje = paraHoje(docs), todos = cardsDe(docs), textos = textosDe(docs);
  const linha = (itens: React.ReactNode[], pesos?: number[]) => wide
    ? <View style={st.cols}>{itens.map((x, i) => <View key={i} style={{ flex: pesos?.[i] ?? 1, minWidth: 0 }}>{x}</View>)}</View>
    : <>{itens.map((x, i) => <View key={i}>{x}</View>)}</>;

  const niveis = (
    <View style={st.niveis}>
      {NIVEIS.map((n) => (
        <Pressable key={n} onPress={() => set('t-ing', 'nivel', n)} accessibilityRole="radio" accessibilityState={{ selected: n === nivel }}
          style={[st.nivel, n === nivel && { backgroundColor: SALVIA, borderColor: SALVIA }]}>
          <Text style={[st.nivelT, n === nivel && { color: '#fff' }]}>{n}</Text>
        </Pressable>
      ))}
    </View>
  );

  if (tela.k === 'revisar') return <Screen largo><Revisao onSair={() => setTela({ k: 'inicio' })} /></Screen>;
  if (tela.k === 'texto') {
    const t = textos.find((x) => x.id === tela.id);
    return <Screen largo>{t ? <Leitor t={t} onSair={() => setTela({ k: 'inicio' })} /> : null}</Screen>;
  }

  return (
    <Screen largo>
      <Cabecalho titulo="Inglês" frase="Um pouquinho todo dia, sem pressa." />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: -8, marginBottom: 16, flexWrap: 'wrap' }}>
        <Text style={st.muted}>Seu nível: <Text style={{ fontFamily: F.bodyMed, color: C.ink }}>{NIVEL_NOME[nivel]}</Text></Text>
        {niveis}
      </View>

      {linha([
        <View key="r" style={[st.card, st.revCard]}>
          <Cab icon="albums-outline" t="Revisar hoje" />
          <Text style={st.grande}>{hoje.length}</Text>
          <Text style={st.muted}>{hoje.length ? `${hoje.length === 1 ? 'cartão espera' : 'cartões esperam'} por você` : todos.length ? 'Tudo revisado. Volte amanhã!' : 'Crie seus primeiros cartões abaixo.'}</Text>
          {hoje.length ? <View style={{ marginTop: 14 }}><Botao t="Começar revisão" icon="play" onPress={() => setTela({ k: 'revisar' })} /></View> : null}
        </View>,
        <View key="v" style={st.card}>
          <Cab icon="stats-chart-outline" t="Seu vocabulário" />
          <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginTop: 8 }}>
            <View style={st.num}><Text style={st.numV}>{todos.length}</Text><Text style={st.muted}>cartões</Text></View>
            <View style={st.num}><Text style={st.numV}>{aprendidos(docs)}</Text><Text style={st.muted}>aprendidos</Text></View>
            <View style={st.num}><Text style={st.numV}>{textos.length}</Text><Text style={st.muted}>textos</Text></View>
          </View>
          <View style={[st.trilho, { marginTop: 16 }]}><View style={[st.enche, { width: `${todos.length ? (aprendidos(docs) / todos.length) * 100 : 0}%` }]} /></View>
          <Text style={[st.muted, { marginTop: 6 }]}>Aprendido = acertou várias vezes seguidas (já voltou depois de 14 dias).</Text>
        </View>,
        <View key="f" style={[st.card, st.frase]}>
          <Text style={st.fraseT}>“Little by little, a little becomes a lot.”</Text>
          <Text style={[st.muted, { textAlign: 'center', marginTop: 4 }]}>Pouco a pouco, o pouco vira muito.</Text>
          <Image source={ILUSTRA.folhas} style={st.fraseImg} resizeMode="contain" accessibilityIgnoresInvertColors />
        </View>,
      ], [1, 1.2, 1.2])}

      <Section title="Flash cards" />
      {linha([<NovoCard key="n" nivel={nivel} />, <ListaCards key="l" cards={todos} />], [1.2, 1])}

      <Section title="Textos para treinar" />
      {linha([
        <NovoTexto key="t" nivel={nivel} onAbrir={(id) => setTela({ k: 'texto', id })} />,
        <View key="lt" style={st.card}>
          <Cab icon="document-text-outline" t="Seus textos" />
          {!textos.length ? <Text style={st.muted}>Os textos que você criar ou colar ficam aqui.</Text> : null}
          {[...textos].reverse().slice(0, 12).map((t) => (
            <Pressable key={t.id} onPress={() => setTela({ k: 'texto', id: t.id })} style={st.item} accessibilityRole="button">
              <Ionicons name={t.origem === 'gemini' ? 'sparkles-outline' : 'clipboard-outline'} size={18} color={C.accent} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={st.t} numberOfLines={1}>{t.titulo || 'Sem título'}</Text>
                <Text style={st.muted}>{t.nivel ? `${t.nivel} · ` : ''}{t.criado.slice(8, 10)}/{t.criado.slice(5, 7)}</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={C.muted} />
            </Pressable>
          ))}
        </View>,
      ], [1.2, 1])}
    </Screen>
  );
}

/* ---------- Revisão (cartão que vira) ---------- */
function Revisao({ onSair }: { onSair: () => void }) {
  const docs = useStore((s) => s.docs);
  const [fila] = useState<string[]>(() => paraHoje(docs).map((c) => c.id).sort(() => Math.random() - 0.5));
  const [pos, setPos] = useState(0);
  const [virado, setVirado] = useState(false);
  const [placar, setPlacar] = useState({ certo: 0, errado: 0 });
  const [extra, setExtra] = useState<string[]>([]); // os que errou voltam no fim
  const lista = [...fila, ...extra];
  const c = cardsDe(docs).find((x) => x.id === lista[pos]);
  const fim = pos >= lista.length;

  function nota(n: Nota) {
    if (!c) return;
    responder(c.id, n);
    if (n === 'errei') setExtra((e) => [...e, c.id]);
    setPlacar((p) => ({ certo: p.certo + (n === 'errei' ? 0 : 1), errado: p.errado + (n === 'errei' ? 1 : 0) }));
    if (n !== 'errei') tap();
    setVirado(false);
    setPos((p) => p + 1);
  }

  return (
    <View>
      <Cabecalho titulo="Revisão" frase={fim ? 'Prontinho por hoje.' : `Cartão ${pos + 1} de ${lista.length}`}
        direita={<Botao t="Sair" contorno onPress={onSair} />} />
      {fim ? (
        <View style={[st.card, { alignItems: 'center', paddingVertical: 40 }]}>
          <Ionicons name="checkmark-circle" size={56} color={SALVIA} />
          <Text style={[st.cabT, { textAlign: 'center', marginTop: 10, flex: 0 }]}>Revisão feita!</Text>
          <Text style={[st.muted, { marginTop: 6 }]}>{placar.certo} acertos · {placar.errado} para treinar de novo</Text>
          <View style={{ marginTop: 18 }}><Botao t="Voltar" onPress={() => { success(); onSair(); }} /></View>
        </View>
      ) : c ? (
        <View style={{ maxWidth: 560, width: '100%', alignSelf: 'center' }}>
          <View style={st.trilho}><View style={[st.enche, { width: `${(pos / lista.length) * 100}%` }]} /></View>
          <Pressable onPress={() => setVirado(!virado)} style={[st.card, st.flash, virado && { backgroundColor: DARK ? '#2C2421' : '#FDF5F1' }]} accessibilityRole="button" accessibilityLabel={virado ? c.v : `${c.f}. Toque para ver a resposta`}>
            <Pressable onPress={() => falar(c.f, 0.8)} hitSlop={10} style={st.som} accessibilityLabel="Ouvir">
              <Ionicons name="volume-high-outline" size={22} color={C.accent} />
            </Pressable>
            <Text style={st.flashF}>{c.f}</Text>
            {virado ? (
              <>
                <View style={st.div} />
                <Text style={st.flashV}>{c.v}</Text>
                {c.ex ? <Text style={st.flashEx}>{c.ex}</Text> : null}
              </>
            ) : <Text style={[st.muted, { marginTop: 18 }]}>Pense na tradução e toque para ver</Text>}
          </Pressable>
          {virado ? (
            <View style={st.notas}>
              <Pressable onPress={() => nota('errei')} style={[st.nota, { backgroundColor: PASTEL.rosa.bg }]} accessibilityRole="button"><Text style={[st.notaT, { color: PASTEL.rosa.fg }]}>Errei</Text><Text style={st.notaS}>hoje de novo</Text></Pressable>
              <Pressable onPress={() => nota('dificil')} style={[st.nota, { backgroundColor: PASTEL.sol.bg }]} accessibilityRole="button"><Text style={[st.notaT, { color: PASTEL.sol.fg }]}>Difícil</Text><Text style={st.notaS}>amanhã</Text></Pressable>
              <Pressable onPress={() => nota('acertei')} style={[st.nota, { backgroundColor: PASTEL.menta.bg }]} accessibilityRole="button"><Text style={[st.notaT, { color: PASTEL.menta.fg }]}>Acertei</Text><Text style={st.notaS}>mais tarde</Text></Pressable>
            </View>
          ) : <View style={{ alignItems: 'center' }}><Botao t="Mostrar resposta" onPress={() => setVirado(true)} /></View>}
        </View>
      ) : null}
    </View>
  );
}

/* ---------- Criar cartões ---------- */
function NovoCard({ nivel }: { nivel: string }) {
  const [modo, setModo] = useState<'eu' | 'ia'>('eu');
  const [f, setF] = useState(''); const [v, setV] = useState(''); const [ex, setEx] = useState('');
  const [tema, setTema] = useState(''); const [qtd, setQtd] = useState(12);
  const [carregando, setCarregando] = useState(false); const [erro, setErro] = useState(''); const [ok, setOk] = useState('');
  const [previa, setPrevia] = useState<(CardIA & { on: boolean })[] | null>(null);

  async function gerar() {
    setCarregando(true); setErro(''); setOk(''); setPrevia(null);
    try { const l = await criarCards(tema, nivel, qtd); setPrevia(l.map((x) => ({ ...x, on: true }))); if (!l.length) setErro('Não veio nenhum cartão. Tente outro tema.'); }
    catch (e) { setErro(msg(e)); }
    setCarregando(false);
  }
  return (
    <View style={st.card}>
      <Cab icon="add-circle-outline" t="Novos cartões" />
      <View style={st.abas}>
        {([['eu', 'Eu escrevo'], ['ia', 'Gemini cria']] as const).map(([k, n]) => (
          <Pressable key={k} onPress={() => setModo(k)} style={[st.aba, modo === k && st.abaOn]} accessibilityRole="tab" accessibilityState={{ selected: modo === k }}>
            {k === 'ia' ? <Ionicons name="sparkles-outline" size={13} color={C.ink} /> : null}
            <Text style={[st.abaT, modo === k && { fontFamily: F.bodySemi }]}>{n}</Text>
          </Pressable>
        ))}
      </View>
      {modo === 'eu' ? (
        <View style={{ gap: 8 }}>
          <TextInput value={f} onChangeText={setF} placeholder="Em inglês (ex.: grateful)" placeholderTextColor={C.placeholder} style={st.inp} autoCapitalize="none" accessibilityLabel="Palavra em inglês" />
          <TextInput value={v} onChangeText={setV} placeholder="Tradução (ex.: grata)" placeholderTextColor={C.placeholder} style={st.inp} accessibilityLabel="Tradução" />
          <TextInput value={ex} onChangeText={setEx} placeholder="Frase de exemplo (opcional)" placeholderTextColor={C.placeholder} style={st.inp} accessibilityLabel="Frase de exemplo" />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Botao t="Adicionar" icon="add" disabled={!f.trim() || !v.trim()} onPress={() => {
              const n = addCards([{ f, v, ex }]);
              setOk(n ? 'Cartão criado. Ele aparece na revisão de hoje.' : 'Essa palavra já está nos seus cartões.');
              if (n) { setF(''); setV(''); setEx(''); success(); }
            }} />
            {f.trim() ? <Pressable onPress={() => falar(f)} hitSlop={8} accessibilityLabel="Ouvir"><Ionicons name="volume-high-outline" size={22} color={C.accent} /></Pressable> : null}
          </View>
        </View>
      ) : (
        <View style={{ gap: 8 }}>
          <TextInput value={tema} onChangeText={setTema} placeholder="Tema (ex.: viagem, trabalho, restaurante)" placeholderTextColor={C.placeholder} style={st.inp} accessibilityLabel="Tema" />
          <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
            <Text style={st.muted}>Quantos:</Text>
            {[6, 12, 20].map((n) => (
              <Pressable key={n} onPress={() => setQtd(n)} style={[st.aba, qtd === n && st.abaOn]}><Text style={st.abaT}>{n}</Text></Pressable>
            ))}
          </View>
          <Botao t={carregando ? 'Criando…' : `Criar no nível ${nivel}`} icon="sparkles-outline" disabled={carregando} onPress={gerar} />
          {carregando ? <ActivityIndicator color={SALVIA} /> : null}
        </View>
      )}
      <Erro e={erro} />
      {ok ? <Text style={[st.muted, { marginTop: 6, color: SALVIA }]}>{ok}</Text> : null}
      {previa?.length ? (
        <View style={{ marginTop: 12, gap: 4 }}>
          <Text style={st.muted}>Desmarque o que não quiser.</Text>
          {previa.map((x, i) => (
            <Pressable key={i} onPress={() => setPrevia(previa.map((y, j) => (j === i ? { ...y, on: !y.on } : y)))} style={[st.item, !x.on && { opacity: 0.45 }]} accessibilityRole="checkbox" accessibilityState={{ checked: x.on }}>
              <Ionicons name={x.on ? 'checkbox' : 'square-outline'} size={20} color={x.on ? SALVIA : C.muted} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={st.t}><Text style={{ fontFamily: F.bodySemi }}>{x.f}</Text> · {x.v}</Text>
                {x.ex ? <Text style={st.muted} numberOfLines={1}>{x.ex}</Text> : null}
              </View>
            </Pressable>
          ))}
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
            <Botao t={`Salvar ${previa.filter((x) => x.on).length}`} icon="checkmark" onPress={() => {
              const n = addCards(previa.filter((x) => x.on)); setPrevia(null); setOk(`${n} ${n === 1 ? 'cartão novo' : 'cartões novos'} para revisar hoje.`); success();
            }} />
            <Botao t="Descartar" contorno onPress={() => setPrevia(null)} />
          </View>
        </View>
      ) : null}
    </View>
  );
}

function ListaCards({ cards }: { cards: Card[] }) {
  const [busca, setBusca] = useState('');
  const [todos, setTodos] = useState(false);
  const l = [...cards].reverse().filter((c) => !busca.trim() || `${c.f} ${c.v}`.toLowerCase().includes(busca.trim().toLowerCase()));
  return (
    <View style={st.card}>
      <Cab icon="albums-outline" t="Seus cartões" dir={<Text style={st.muted}>{cards.length}</Text>} />
      {cards.length > 6 ? <TextInput value={busca} onChangeText={setBusca} placeholder="Buscar" placeholderTextColor={C.placeholder} style={[st.inp, { marginBottom: 8 }]} accessibilityLabel="Buscar cartão" /> : null}
      {!cards.length ? <Text style={st.muted}>Nenhum cartão ainda.</Text> : null}
      {(todos ? l : l.slice(0, 8)).map((c) => (
        <View key={c.id} style={st.item}>
          <Pressable onPress={() => falar(c.f)} hitSlop={8} accessibilityLabel={`Ouvir ${c.f}`}><Ionicons name="volume-medium-outline" size={18} color={C.accent} /></Pressable>
          <Text style={[st.t, { flex: 1 }]} numberOfLines={1}><Text style={{ fontFamily: F.bodySemi }}>{c.f}</Text> · {c.v}</Text>
          <View style={[st.caixa, { backgroundColor: c.n >= 4 ? PASTEL.menta.bg : c.n >= 2 ? PASTEL.sol.bg : PASTEL.rosa.bg }]}><Text style={st.caixaT}>{c.n >= 4 ? 'sabe' : c.n >= 2 ? 'quase' : 'novo'}</Text></View>
          <Pressable onPress={() => removerCard(c.id)} hitSlop={8} accessibilityLabel={`Apagar ${c.f}`}><Ionicons name="close" size={16} color={C.faint} /></Pressable>
        </View>
      ))}
      {l.length > 8 ? <Pressable onPress={() => setTodos(!todos)}><Text style={[st.muted, { marginTop: 8, color: C.accent }]}>{todos ? 'ver menos' : `ver todos (${l.length})`}</Text></Pressable> : null}
    </View>
  );
}

/* ---------- Criar ou colar texto ---------- */
function NovoTexto({ nivel, onAbrir }: { nivel: string; onAbrir: (id: string) => void }) {
  const [modo, setModo] = useState<'ia' | 'meu'>('ia');
  const [tema, setTema] = useState(''); const [titulo, setTitulo] = useState(''); const [txt, setTxt] = useState('');
  const [carregando, setCarregando] = useState(false); const [erro, setErro] = useState('');
  async function gerar() {
    setCarregando(true); setErro('');
    try {
      const r = await criarTexto(tema, nivel);
      if (!r.en) throw new Error('O texto veio vazio. Tente de novo.');
      const id = salvarTexto({ titulo: r.titulo, en: r.en, pt: r.pt, perguntas: r.perguntas, palavras: r.palavras, origem: 'gemini', nivel });
      setTema(''); success(); onAbrir(id);
    } catch (e) { setErro(msg(e)); }
    setCarregando(false);
  }
  return (
    <View style={st.card}>
      <Cab icon="create-outline" t="Novo texto" />
      <View style={st.abas}>
        {([['ia', 'Gemini cria no meu nível'], ['meu', 'Colar meu texto']] as const).map(([k, n]) => (
          <Pressable key={k} onPress={() => setModo(k)} style={[st.aba, modo === k && st.abaOn]} accessibilityRole="tab" accessibilityState={{ selected: modo === k }}>
            <Text style={[st.abaT, modo === k && { fontFamily: F.bodySemi }]}>{n}</Text>
          </Pressable>
        ))}
      </View>
      {modo === 'ia' ? (
        <View style={{ gap: 8 }}>
          <TextInput value={tema} onChangeText={setTema} placeholder="Sobre o quê? (ex.: uma entrevista de emprego)" placeholderTextColor={C.placeholder} style={st.inp} accessibilityLabel="Tema do texto" />
          <Text style={st.muted}>Vem com tradução, 3 perguntas e palavras para virar cartão.</Text>
          <Botao t={carregando ? 'Escrevendo…' : `Criar texto ${nivel}`} icon="sparkles-outline" disabled={carregando} onPress={gerar} />
          {carregando ? <ActivityIndicator color={SALVIA} /> : null}
        </View>
      ) : (
        <View style={{ gap: 8 }}>
          <TextInput value={titulo} onChangeText={setTitulo} placeholder="Título (ex.: Aula 3)" placeholderTextColor={C.placeholder} style={st.inp} accessibilityLabel="Título" />
          <TextInput value={txt} onChangeText={setTxt} placeholder="Cole aqui o texto em inglês" placeholderTextColor={C.placeholder} multiline style={[st.inp, { minHeight: 120, textAlignVertical: 'top', paddingTop: 10 }]} accessibilityLabel="Texto em inglês" />
          <Botao t="Salvar e abrir" icon="checkmark" disabled={!txt.trim()} onPress={() => {
            const id = salvarTexto({ titulo: titulo.trim() || txt.trim().split(/\s+/).slice(0, 5).join(' '), en: txt.trim(), origem: 'meu', nivel });
            setTitulo(''); setTxt(''); success(); onAbrir(id);
          }} />
        </View>
      )}
      <Erro e={erro} />
    </View>
  );
}

/* ---------- Ler um texto ---------- */
function Leitor({ t, onSair }: { t: Texto; onSair: () => void }) {
  const docs = useStore((s) => s.docs);
  const wide = useWide();
  const [verPt, setVerPt] = useState(false);
  const [lendo, setLendo] = useState(false);
  const [vel, setVel] = useState(0.9);
  const [sel, setSel] = useState<{ w: string; v: string; ex: string; carregando?: boolean; erro?: string } | null>(null);
  const [respostas, setRespostas] = useState<Record<number, boolean>>({});
  const [trad, setTrad] = useState({ carregando: false, erro: '' });
  const [apagar, setApagar] = useState(false);
  const paras = t.en.split(/\n+/).filter((p) => p.trim());

  function ouvir() {
    if (lendo) { Speech.stop(); setLendo(false); return; }
    setLendo(true);
    Speech.stop();
    Speech.speak(t.en, { language: 'en-US', rate: vel, onDone: () => setLendo(false), onStopped: () => setLendo(false), onError: () => setLendo(false) });
  }
  async function escolher(w: string) {
    const limpa = w.replace(/^[^A-Za-z']+|[^A-Za-z']+$/g, '');
    if (!limpa) return;
    const pronta = t.palavras?.find((x) => x.f.toLowerCase() === limpa.toLowerCase());
    setSel({ w: limpa, v: pronta?.v || '', ex: fraseCom(t.en, limpa) });
    falar(limpa, 0.8);
  }
  async function sugerir() {
    if (!sel) return;
    setSel({ ...sel, carregando: true, erro: '' });
    try { const r = await traduzirPalavra(sel.w, fraseCom(t.en, sel.w)); setSel({ ...sel, v: r.v, carregando: false }); }
    catch (e) { setSel({ ...sel, carregando: false, erro: msg(e) }); }
  }
  async function traduzir() {
    setTrad({ carregando: true, erro: '' });
    try { const pt = await traduzirTexto(t.en); atualizarTexto(t.id, 'pt', pt); setVerPt(true); setTrad({ carregando: false, erro: '' }); }
    catch (e) { setTrad({ carregando: false, erro: msg(e) }); }
  }

  const texto = (
    <View style={st.card}>
      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
        <Botao t={lendo ? 'Parar' : 'Ouvir o texto'} icon={lendo ? 'stop' : 'volume-high-outline'} onPress={ouvir} />
        {[0.7, 0.9, 1.1].map((r) => (
          <Pressable key={r} onPress={() => setVel(r)} style={[st.aba, vel === r && st.abaOn, { alignSelf: 'center' }]}><Text style={st.abaT}>{r === 0.7 ? 'devagar' : r === 0.9 ? 'normal' : 'rápido'}</Text></Pressable>
        ))}
      </View>
      <Text style={[st.muted, { marginBottom: 8 }]}>Toque numa palavra para ver a tradução, ouvir e virar cartão.</Text>
      {paras.map((p, i) => (
        <Text key={i} style={st.paragrafo}>
          {p.split(/(\s+)/).map((w, j) => (/\s+/.test(w) ? w : (
            <Text key={j} onPress={() => escolher(w)} style={[sel && w.toLowerCase().includes(sel.w.toLowerCase()) && sel.w.length > 1 ? st.palSel : null, jaTem(docs, w.replace(/[^A-Za-z']/g, '')) ? st.palTem : null]}>{w}</Text>
          )))}
        </Text>
      ))}
      {sel ? (
        <View style={st.pop}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Text style={[st.flashF, { fontSize: 24, flex: 1, textAlign: 'left' }]}>{sel.w}</Text>
            <Pressable onPress={() => falar(sel.w, 0.8)} hitSlop={8}><Ionicons name="volume-high-outline" size={22} color={C.accent} /></Pressable>
            <Pressable onPress={() => setSel(null)} hitSlop={8}><Ionicons name="close" size={20} color={C.muted} /></Pressable>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginTop: 8 }}>
            <TextInput value={sel.v} onChangeText={(v) => setSel({ ...sel, v })} placeholder="Tradução" placeholderTextColor={C.placeholder} style={[st.inp, { flex: 1, minWidth: 150 }]} accessibilityLabel="Tradução da palavra" />
            {!sel.v ? <Botao t={sel.carregando ? '…' : 'Traduzir'} icon="sparkles-outline" contorno disabled={sel.carregando} onPress={sugerir} /> : null}
          </View>
          <Erro e={sel.erro || ''} />
          {jaTem(docs, sel.w) ? <Text style={[st.muted, { marginTop: 8 }]}>Essa palavra já está nos seus cartões.</Text> : (
            <View style={{ marginTop: 10 }}><Botao t="Virar flash card" icon="add" disabled={!sel.v.trim()} onPress={() => { addCards([{ f: sel.w, v: sel.v, ex: sel.ex }]); success(); setSel(null); }} /></View>
          )}
        </View>
      ) : null}
      <View style={{ marginTop: 16, gap: 8 }}>
        {t.pt ? <Botao t={verPt ? 'Esconder a tradução' : 'Ver a tradução'} icon="language-outline" contorno onPress={() => setVerPt(!verPt)} />
          : <Botao t={trad.carregando ? 'Traduzindo…' : 'Traduzir com o Gemini'} icon="sparkles-outline" contorno disabled={trad.carregando} onPress={traduzir} />}
        <Erro e={trad.erro} />
        {verPt && t.pt ? t.pt.split(/\n+/).filter(Boolean).map((p, i) => <Text key={i} style={[st.paragrafo, { color: C.muted, fontSize: 15 }]}>{p}</Text>) : null}
      </View>
    </View>
  );
  const lado = (
    <>
      {t.perguntas?.length ? (
        <View style={st.card}>
          <Cab icon="help-circle-outline" t="Perguntas" />
          {t.perguntas.map((q, i) => (
            <View key={i} style={{ marginBottom: 12 }}>
              <Text style={st.t}>{i + 1}. {q.p}</Text>
              {respostas[i] ? <Text style={[st.muted, { color: SALVIA, marginTop: 4 }]}>{q.r}</Text>
                : <Pressable onPress={() => setRespostas({ ...respostas, [i]: true })}><Text style={[st.muted, { color: C.accent, marginTop: 4 }]}>ver resposta</Text></Pressable>}
            </View>
          ))}
        </View>
      ) : null}
      {t.palavras?.length ? (
        <View style={st.card}>
          <Cab icon="albums-outline" t="Palavras do texto" />
          {t.palavras.map((p, i) => (
            <View key={i} style={st.item}>
              <Pressable onPress={() => falar(p.f)} hitSlop={8}><Ionicons name="volume-medium-outline" size={18} color={C.accent} /></Pressable>
              <Text style={[st.t, { flex: 1 }]}><Text style={{ fontFamily: F.bodySemi }}>{p.f}</Text> · {p.v}</Text>
              {jaTem(docs, p.f) ? <Ionicons name="checkmark-circle" size={18} color={SALVIA} /> : null}
            </View>
          ))}
          {t.palavras.some((p) => !jaTem(docs, p.f)) ? (
            <View style={{ marginTop: 10 }}><Botao t="Adicionar todas aos cartões" icon="add" onPress={() => { addCards(t.palavras!.map((p) => ({ ...p, ex: fraseCom(t.en, p.f) }))); success(); }} /></View>
          ) : null}
        </View>
      ) : null}
      <View style={st.card}>
        {apagar ? (
          <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
            <Text style={[st.t, { flex: 1 }]}>Apagar este texto?</Text>
            <Botao t="Apagar" cor={C.danger} onPress={() => { removerTexto(t.id); onSair(); }} />
            <Botao t="Voltar" contorno onPress={() => setApagar(false)} />
          </View>
        ) : <Pressable onPress={() => setApagar(true)}><Text style={[st.muted, { color: C.danger }]}>Apagar este texto</Text></Pressable>}
      </View>
    </>
  );
  return (
    <View>
      <Cabecalho titulo={t.titulo || 'Texto'} frase={t.origem === 'gemini' ? `Texto criado pelo Gemini · nível ${t.nivel || ''}` : 'Seu texto'}
        direita={<Botao t="Voltar" icon="arrow-back" contorno onPress={() => { Speech.stop(); onSair(); }} />} />
      {wide ? <View style={st.cols}><View style={{ flex: 1.7, minWidth: 0 }}>{texto}</View><View style={{ flex: 1, minWidth: 0 }}>{lado}</View></View> : <>{texto}{lado}</>}
    </View>
  );
}

const st = StyleSheet.create({
  cols: { flexDirection: 'row', gap: 18, alignItems: 'flex-start' },
  card: { ...SOMBRA, backgroundColor: C.surface, borderRadius: R.lg, padding: 20, marginBottom: 16 },
  cab: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  cabT: { fontFamily: F.title, fontSize: 21, color: C.ink, flex: 1 },
  t: { fontFamily: F.body, fontSize: 14, color: C.ink },
  muted: { fontFamily: F.body, fontSize: 12.5, color: C.muted, lineHeight: 18 },
  grande: { fontFamily: F.title, fontSize: 56, color: C.ink, lineHeight: 62 },
  revCard: { backgroundColor: DARK ? '#2C2421' : '#FDF5F1' },
  num: { alignItems: 'center' },
  numV: { fontFamily: F.bodySemi, fontSize: 26, color: C.ink },
  trilho: { height: 8, borderRadius: 4, backgroundColor: DARK ? '#3A2F2B' : '#F1E5DE', overflow: 'hidden', marginBottom: 14 },
  enche: { height: 8, borderRadius: 4, backgroundColor: '#8FA382' },
  frase: { justifyContent: 'center', backgroundColor: DARK ? '#33262A' : '#F8E1DD', overflow: 'hidden', paddingRight: 90, minHeight: 150 },
  fraseT: { fontFamily: F.titleItalic, fontSize: 21, color: C.ink, textAlign: 'center', lineHeight: 28 },
  fraseImg: { position: 'absolute', right: -16, bottom: -24, width: 110, height: 130, opacity: 0.7 },
  niveis: { flexDirection: 'row', gap: 6 },
  nivel: { borderWidth: 1, borderColor: C.line, borderRadius: 999, paddingHorizontal: 12, minHeight: 32, justifyContent: 'center', backgroundColor: C.surface },
  nivelT: { fontFamily: F.bodyMed, fontSize: 12, color: C.ink },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 999, paddingHorizontal: 18, minHeight: 42, alignSelf: 'flex-start' },
  btnT: { fontFamily: F.bodyMed, fontSize: 14 },
  abas: { flexDirection: 'row', gap: 6, marginBottom: 12, flexWrap: 'wrap' },
  aba: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6, backgroundColor: DARK ? '#2C2421' : '#F6EEE9' },
  abaOn: { backgroundColor: DARK ? '#3A2D29' : '#F1DCCF' },
  abaT: { fontFamily: F.body, fontSize: 12.5, color: C.ink },
  inp: { fontFamily: F.body, fontSize: 15, color: C.ink, borderWidth: 1, borderColor: C.line, borderRadius: R.sm, paddingHorizontal: 12, minHeight: 44, backgroundColor: C.field },
  item: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44, borderBottomWidth: 1, borderBottomColor: C.hair },
  caixa: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
  caixaT: { fontFamily: F.bodyMed, fontSize: 11, color: C.ink },
  flash: { minHeight: 280, alignItems: 'center', justifyContent: 'center', paddingVertical: 36, marginTop: 4 },
  som: { position: 'absolute', top: 16, right: 16 },
  flashF: { fontFamily: F.title, fontSize: 38, color: C.ink, textAlign: 'center' },
  div: { width: 60, height: 1, backgroundColor: C.line, marginVertical: 16 },
  flashV: { fontFamily: F.bodyMed, fontSize: 22, color: C.ink, textAlign: 'center' },
  flashEx: { fontFamily: F.titleItalic, fontSize: 17, color: C.muted, textAlign: 'center', marginTop: 10, paddingHorizontal: 10 },
  notas: { flexDirection: 'row', gap: 10 },
  nota: { flex: 1, alignItems: 'center', borderRadius: 16, paddingVertical: 14 },
  notaT: { fontFamily: F.bodySemi, fontSize: 16 },
  notaS: { fontFamily: F.body, fontSize: 11, color: C.muted, marginTop: 2 },
  paragrafo: { fontFamily: F.body, fontSize: 17, color: C.ink, lineHeight: 29, marginBottom: 14 },
  palSel: { backgroundColor: DARK ? '#3A2D29' : '#F6E3DA', color: C.ink },
  palTem: { textDecorationLine: 'underline', textDecorationColor: '#8FA382' } as any,
  pop: { borderWidth: 1, borderColor: C.line, borderRadius: 16, padding: 14, backgroundColor: DARK ? '#2C2421' : '#FDF7F3', marginTop: 4 },
});
