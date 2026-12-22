import React, { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Image, Keyboard, Platform, Pressable, ScrollView, StyleProp, StyleSheet, Text, TextInput, TextInputProps, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { C, DARK, F, PASTEL, R, SOMBRA, Tom } from '@/lib/theme';
import { useStore } from '@/lib/store';
import { tap } from '@/lib/actions';
import { router, useGlobalSearchParams, usePathname } from 'expo-router';
import { DICAS } from '@/lib/dicas';
import { Placar, TEM_PLACAR } from './Placar';
import { ICONE_DE, tomDe } from '@/lib/icones';
import { DEF_TABS, listOf, MOBILE_TABS, TAB_VIEWS } from '@/lib/prefs';

import { useWide } from '@/lib/layout';

export { ICONE_DE, tomDe };
const FOLHAS = require('../../assets/ilustracoes/folhas.png');

/** Emojis dos títulos de cartão: deixa cada parte reconhecível de longe. */
const EMOJI: Record<string, string> = {
  'Prioridades': '⭐', 'Tarefas': '✅', 'A fazer': '📝', 'Próximas tarefas': '⏭️', 'Prioridades da semana': '⭐', 'Metas e tarefas por dia': '🗒️',
  '3 metas do mês': '🎯', 'Metas do mês': '🎯', 'Notas do mês': '📝', 'Hábitos do mês': '📅', 'Hábitos de hoje': '✨', 'Novo hábito': '🌱',
  'Humor': '💭', 'Humor do mês': '💭', 'Humor da semana': '💭', 'Calendário das emoções': '🗓️', 'Emoções do mês': '💭', 'Sua flor do sentir': '🌸', 'Uma coisa boa de hoje': '💛',
  'Água': '💧', 'Água por dia': '💧', 'Exercício': '👟', 'Alimentação': '🥗', 'Horários': '⏰', 'Registrar a noite': '🌙', 'Últimas 2 semanas': '📊',
  'Contas a pagar': '🧾', 'Últimos lançamentos': '🧾', 'Entradas': '💵', 'Despesas fixas': '🏠', 'Despesas variáveis': '🛒', 'Parcelas': '💳', 'Outras despesas': '📦',
  'Meta de economia': '🐷', 'Esperar 24h': '⏳', 'Saldo do mês': '💰', 'Saldo mês a mês': '📈', 'Gastos por categoria': '🍩', 'Dinheiro do mês': '💰',
  'Revisar hoje': '🔁', 'Sua evolução': '📈', 'Horas por semana': '⏱️', 'Questões': '✍️', 'Data da prova': '📆', 'Como estudar sem desistir': '💡', 'Nova disciplina': '➕', 'Monte seu edital': '🧩',
  'Lidos': '🏆', 'Suas leituras': '📚', 'Páginas por semana': '📖', 'Páginas acumuladas no ano': '📈', 'Quero ler': '🔖', 'Adicionar livro': '➕',
  'Minha palavra para o ano': '✨', 'Em dezembro, quero estar…': '🎄', 'Áreas da vida': '🧭', 'Quero parar com algo': '🛑',
  'Metas da semana': '🎯', 'Caixinhas': '🐷', 'Orçamento do mês': '🧮', 'Para onde foi o dinheiro': '🍩', 'Assinatura': '💳', 'Google Agenda': '📆', 'Senha': '🔒', 'Você': '🙂', 'Excluir minha conta': '🗑️',
  'Hobbies que quero experimentar': '🎨', 'Meus hobbies': '🧶', 'Nova nota': '📝',
  'Ferramentas': '🧰', 'Cópia de segurança': '💾', 'Aparência': '🎨', 'Cor do planner': '🎨', 'Abas': '📑', 'Tela de Início': '🏠', 'Atalhos do Início': '⚡', 'Abrir o app em': '🚪', 'Avisos': '🔔',
};
/** Emoji do título do cartão ('' quando não tem). */
const emojiDe = (t?: string) => {
  if (!t) return '';
  const base = t.replace(/ \(\d+\)$/, '');
  return EMOJI[t] || EMOJI[base] || (/^Livros terminados/.test(t) ? '🏆' : '');
};
/** Selo discreto do cartão: ícone de linha sobre um tom suave da categoria. */
export function Selo({ emoji, icon, tom, size = 32 }: { emoji?: string; icon?: any; tom?: Tom; size?: number }) {
  const t = tom ?? (emoji ? tomDe(emoji) : 'areia');
  const p = PASTEL[t];
  const nome = icon || (emoji ? ICONE_DE[emoji] : undefined);
  return (
    <View style={[s.selo, { width: size, height: size, borderRadius: size * 0.32, backgroundColor: p.bg }]} accessible={false}>
      {nome ? <Ionicons name={nome as any} size={size * 0.5} color={p.fg} /> : emoji ? <Text style={{ fontSize: size * 0.48, lineHeight: size * 0.6 }}>{emoji}</Text> : null}
    </View>
  );
}

/** Título de cartão: selinho + nome. */
function TituloCartao({ title, icon, iconTom }: { title: string; icon?: any; iconTom?: Tom }) {
  const e = emojiDe(title);
  return (
    <View style={s.tituloRow}>
      {e ? <Selo emoji={e} tom={tomDe(e)} /> : icon ? <Selo icon={icon} tom={iconTom} /> : null}
      <Text style={[s.h2, { flexShrink: 1 }]}>{title}</Text>
    </View>
  );
}

/** Altura do teclado no celular (0 quando fechado ou no navegador). */
function useTeclado(aoAbrir?: (altura: number) => void) {
  const [h, setH] = useState(0);
  const cb = useRef(aoAbrir);
  useEffect(() => { cb.current = aoAbrir; });
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const show = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', (e) => {
      const alt = e.endCoordinates?.height || 0;
      setH(alt);
      cb.current?.(alt);
    });
    const hide = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => setH(0));
    return () => { show.remove(); hide.remove(); };
  }, []);
  return h;
}

/** largo: página com mais espaço no computador (Início, Finanças), para duas colunas. */
export function Screen({ children, scroll = true, largo = false }: { children: React.ReactNode; scroll?: boolean; largo?: boolean }) {
  // "Como preencher" entra logo depois do título da página, até a pessoa tocar em "Entendi"
  const path = usePathname();
  const { k: tk } = useGlobalSearchParams<{ k?: string }>();
  const rota = path.replace(/^\//, '').split('/')[0];
  const dk = rota === 'ferramenta' ? String(tk || '') : rota;
  const vista = useStore((st) => !!st.docs['t-cfg']?.app?.dicas?.[dk]);
  const dica = DICAS[dk];
  // Teclado no celular: abre espaço embaixo e rola até o campo em que você está digitando
  const scrollRef = useRef<any>(null);
  const scrollY = useRef(0);
  const kb = useTeclado((altura) => {
    const campo = TextInput.State.currentlyFocusedInput() as any;
    if (!campo?.measureInWindow || !scrollRef.current) return;
    setTimeout(() => {
      campo.measureInWindow((_x: number, y: number, _w: number, h: number) => {
        const limite = Dimensions.get('window').height - altura - 24;
        if (y + h > limite) scrollRef.current?.scrollTo({ y: scrollY.current + (y + h - limite) + 16, animated: true });
      });
    }, 60);
  });
  const comPlacar = TEM_PLACAR.includes(rota);
  if ((dica && !vista) || comPlacar) {
    const arr = React.Children.toArray(children);
    const pos = Math.min(DICAS[rota]?.pos ?? 1, arr.length);
    const extra = [comPlacar ? <Placar key="placar" rota={rota} /> : null, dica && !vista ? <ComoPreencher key="como-preencher" k={dk} /> : null].filter(Boolean);
    arr.splice(pos, 0, ...(extra as React.ReactElement[]));
    children = arr;
  }
  const body = scroll ? (
    <ScrollView ref={scrollRef} contentContainerStyle={[s.scroll, kb ? { paddingBottom: kb + 40 } : null]} keyboardShouldPersistTaps="handled"
      onScroll={(e) => { scrollY.current = e.nativeEvent.contentOffset.y; }} scrollEventThrottle={32}>
      <View style={[s.wrap, largo && { maxWidth: 1120 }]}>{children}</View>
    </ScrollView>
  ) : (
    <View style={[s.wrap, { flex: 1, padding: 16 }]}>{children}</View>
  );
  return <SafeAreaView edges={['top']} style={s.safe}>{body}</SafeAreaView>;
}

/** Cartão de primeira vez com exemplos de como preencher cada campo da página. */
function ComoPreencher({ k }: { k: string }) {
  const set = useStore((st) => st.set);
  const d = DICAS[k];
  return (
    <View style={s.dica} accessibilityRole="summary">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 }}>
        <Ionicons name="bulb-outline" size={18} color={C.accent} />
        <Text style={[s.h2, { flex: 1 }]}>{d.titulo}</Text>
      </View>
      {d.itens.map(([o, ex]) => (
        <View key={o} style={{ marginBottom: 9 }}>
          <Text style={s.dicaO}>{o}</Text>
          {ex ? <Text style={s.dicaEx}>Ex.: {ex}</Text> : null}
        </View>
      ))}
      <Pressable onPress={() => set('t-cfg', `app.dicas.${k}`, true)} accessibilityRole="button" hitSlop={8} style={s.dicaBtn}>
        <Text style={s.dicaBtnT}>Entendi</Text>
      </Pressable>
    </View>
  );
}

/** "‹ Mais" no topo das páginas que não estão nas abas, para voltar sem procurar. */
function VoltarMais() {
  const path = usePathname();
  const wide = useWide();
  const cfg = useStore((st) => st.docs['t-cfg']);
  const k = path.replace(/^\//, '').split('/')[0];
  const valid = TAB_VIEWS.map(([v]) => v);
  const chosen = listOf(cfg, 'tabs', DEF_TABS).filter((v) => valid.includes(v));
  const shown = wide ? chosen : chosen.slice(0, MOBILE_TABS);
  const escondida = (valid.includes(k) && !shown.includes(k)) || k === 'ferramenta' || k === 'personalizar';
  if (!escondida) return null;
  return (
    <Pressable onPress={() => router.navigate('/mais')} accessibilityRole="button" accessibilityLabel="Voltar para Mais" hitSlop={10} style={s.voltar}>
      <Ionicons name="chevron-back" size={16} color={C.muted} />
      <Text style={s.voltarT}>Mais</Text>
    </Pressable>
  );
}

/** Frase de cada página, embaixo do título (como nas telas de referência). */
export const FRASE_PAG: Record<string, string> = {
  Estudos: 'Aprender hoje, construir um futuro incrível.', Leitura: 'Leia mais. Sonhe mais.', Semana: 'Organize sua semana e faça acontecer.',
  Finanças: 'Cuide do seu dinheiro com carinho.', Hábitos: 'Pequenos passos, todos os dias.', Mês: 'Um mês de cada vez, com leveza.',
  Sono: 'Descansar também é produtivo.', 'Balanço emocional': 'Acolha o que você sente.', Gráficos: 'Veja o quanto você já caminhou.',
  'Quero parar': 'Um dia de cada vez.', 'Lista de compras': 'Só o que faz sentido para a casa.', 'Tarefas fixas': 'O que se repete, sem precisar lembrar.',
  Timer: 'Ver o tempo passando.', Personalizar: 'Do seu jeito.', Mais: 'Tudo o que o Dear Days tem.', Ano: 'Um ano inteiro em um olhar.',
};

/**
 * Cabeçalho das páginas: título grande, frase, uma linha com data (opcional)
 * e um ramo de folhas no computador. "direita" recebe setas ou botões.
 */
export function Cabecalho({ titulo, frase, linha, direita }: { titulo: string; frase?: string; linha?: string; direita?: React.ReactNode }) {
  const wide = useWide();
  const f = frase ?? FRASE_PAG[titulo];
  return (
    <View style={s.cab}>
      <View style={{ flex: 1, minWidth: 0, zIndex: 1 }}>
        <VoltarMais />
        <Text style={[s.cabT, !wide && { fontSize: 36, lineHeight: 42 }]}>{titulo}</Text>
        {linha ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 }}>
            <Ionicons name="calendar-outline" size={17} color={C.ink} />
            <Text style={s.cabL}>{linha}</Text>
          </View>
        ) : null}
        {f ? <Text style={[s.cabF, linha && { marginTop: 4, color: C.muted, fontSize: 14 }]}>{f}</Text> : null}
      </View>
      {wide ? <Image source={FOLHAS} style={s.cabImg} resizeMode="contain" accessibilityIgnoresInvertColors /> : null}
      {direita}
    </View>
  );
}

export function H1({ children, sub }: { children: React.ReactNode; sub?: string; color?: string }) {
  const t = String(children);
  return <Cabecalho titulo={t} frase={FRASE_PAG[t] ?? sub} />;
}

/**
 * Cartão com três pesos visuais:
 *  normal   branco com borda fina (o padrão)
 *  destaque grafite, para o que mais importa na tela
 *  discreto sem fundo, para informação complementar
 */
export function Card({ title, children, style, right, tint, nivel = 'normal' }: {
  title?: string; children: React.ReactNode; style?: ViewStyle; right?: React.ReactNode; tint?: string; nivel?: 'normal' | 'destaque' | 'discreto';
}) {
  return (
    <View style={[s.card, nivel === 'destaque' && s.cardDestaque, nivel === 'discreto' && s.cardDiscreto, tint ? { borderTopColor: tint, borderTopWidth: 3 } : null, style]}>
      {title ? (
        <View style={s.cardHead}>
          <TituloCartao title={title} />
          {right}
        </View>
      ) : null}
      {children}
    </View>
  );
}

/** Título de seção entre grupos de cartões. */
export function Section({ title, color }: { title: string; color?: string }) {
  return (
    <View style={s.section}>
      <View style={[s.sectionDot, color ? { backgroundColor: color } : null]} />
      <Text style={[s.sectionT, color ? { color } : null]}>{title}</Text>
      <View style={s.sectionLine} />
    </View>
  );
}

/**
 * Cartão que abre e fecha. Fechado, mostra só o título e um resumo.
 * Fica lembrado em t-cfg (app.fechados), então vale no celular e no site.
 */
/** Cartões que começam escondidos (a pessoa liga em "Escolher o que aparece"). */
const OCULTOS_PADRAO = ['dia-food'];
export const escondido = (oc: Record<string, any>, id: string) => (oc[id] === undefined ? OCULTOS_PADRAO.includes(id) : !!oc[id]);

export function Fold({ id, title, summary, children, right, icon, color = C.muted, startClosed = false }: {
  id: string; title: string; summary?: string; children: React.ReactNode; right?: React.ReactNode; icon?: any; color?: string; startClosed?: boolean;
}) {
  const saved = useStore((st) => st.get('t-cfg', `app.fechados.${id}`));
  const set = useStore((st) => st.set);
  const closed = saved == null ? startClosed : !!saved;
  const hidden = escondido(useStore((st) => st.docs['t-cfg']?.app?.ocultos) || {}, id);
  if (hidden) return null; // a pessoa escolheu esconder este cartão
  return (
    <View style={[s.card, closed && s.cardClosed]}>
      <Pressable onPress={() => set('t-cfg', `app.fechados.${id}`, !closed)} accessibilityRole="button" accessibilityState={{ expanded: !closed }}
        accessibilityLabel={`${title}${closed ? ', fechado' : ''}`} hitSlop={6} style={[s.foldHead, !closed && { marginBottom: 14 }]}>
        {emojiDe(title) ? <Selo emoji={emojiDe(title)} tom={tomDe(emojiDe(title))} /> : icon ? <Selo icon={icon} /> : null}
        <View style={{ flex: 1 }}>
          <Text style={s.h2}>{title}</Text>
          {closed && summary ? <Text style={s.foldSum} numberOfLines={1}>{summary}</Text> : null}
        </View>
        {right}
        <Ionicons name={closed ? 'chevron-down' : 'chevron-up'} size={16} color={C.faint} />
      </Pressable>
      {closed ? null : children}
    </View>
  );
}

export const T = ({ children, style, muted, small }: { children: React.ReactNode; style?: any; muted?: boolean; small?: boolean }) => (
  <Text style={[s.t, muted && { color: C.muted }, small && { fontSize: 12 }, style]}>{children}</Text>
);

/**
 * Campo de texto ligado a um doc. Guarda o texto local enquanto digita
 * e grava no store (o store já espera um pouco antes de enviar).
 */
export function Field({ doc, path, style, time, ...p }: { doc: string; path: string; time?: boolean } & TextInputProps) {
  const val = useStore((st) => st.get(doc, path));
  const set = useStore((st) => st.set);
  const stored = val == null ? '' : String(val);
  // Enquanto digita, mostra o texto local; fora do foco, o valor salvo (que pode vir de outro aparelho).
  const [txt, setTxt] = useState(stored);
  const [focus, setFocus] = useState(false);
  const timeProps: TextInputProps = time ? { keyboardType: 'number-pad', maxLength: 5, placeholder: p.placeholder ?? '--:--' } : {};
  return (
    <TextInput
      {...timeProps}
      value={focus ? txt : stored}
      onChangeText={(t) => { const v = time ? formatTime(t) : t; setTxt(v); set(doc, path, v); }}
      onFocus={() => { setTxt(stored); setFocus(true); }}
      onBlur={() => setFocus(false)}
      placeholderTextColor={C.placeholder}
      style={[s.input, p.multiline && s.multi, style]}
      {...p}
    />
  );
}

/** Caixinha de marcar com vibração leve e um pulinho quando marca. */
export function Check({ on, onPress, color = C.ink, label }: { on: boolean; onPress: () => void; color?: string; label?: string }) {
  const [scale] = useState(() => new Animated.Value(1));
  function press() {
    if (!on) {
      tap();
      scale.setValue(0.6);
      Animated.spring(scale, { toValue: 1, friction: 3, tension: 160, useNativeDriver: Platform.OS !== 'web' }).start();
    }
    onPress();
  }
  return (
    <Pressable onPress={press} hitSlop={8} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={label}>
      <Animated.View style={[s.check, { borderColor: color, transform: [{ scale }] }, on && { backgroundColor: color }]}>
        {on ? <Ionicons name="checkmark" size={16} color="#fff" /> : null}
      </Animated.View>
    </Pressable>
  );
}

/** Caixa de seleção ligada a um doc. */
export function DocCheck({ doc, path, color, label }: { doc: string; path: string; color?: string; label?: string }) {
  const on = !!useStore((st) => st.get(doc, path));
  const set = useStore((st) => st.set);
  return <Check on={on} onPress={() => set(doc, path, !on)} color={color} label={label} />;
}

/** Texto branco em botão escuro e grafite em botão claro (no modo escuro os botões ficam mais claros). */
function textoSobre(cor: string) {
  if (!/^#[0-9a-fA-F]{6}$/.test(cor)) return '#fff';
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(cor.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.18 ? '#1F1E1B' : '#fff'; // 0,18: ponto em que o branco deixa de passar de 4,5:1
}

export function Btn({ title, onPress, kind = 'solid', icon, color = C.ink, disabled, style }: {
  title: string; onPress: () => void; kind?: 'solid' | 'soft' | 'link'; icon?: any; color?: string; disabled?: boolean; style?: ViewStyle;
}) {
  const solid = kind === 'solid';
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button"
      style={({ pressed }) => [
        s.btn,
        solid ? { backgroundColor: color } : kind === 'soft' ? { backgroundColor: C.sand } : { paddingHorizontal: 0, minHeight: 32 },
        (pressed || disabled) && { opacity: 0.6 },
        style,
      ]}>
      {icon ? <Ionicons name={icon} size={16} color={solid ? textoSobre(color) : color} /> : null}
      <Text style={[s.btnT, { color: solid ? textoSobre(color) : color }]}>{title}</Text>
    </Pressable>
  );
}

export function IconBtn({ icon, onPress, label, color = C.muted, size = 20 }: { icon: any; onPress: () => void; label: string; color?: string; size?: number }) {
  return (
    <Pressable onPress={onPress} hitSlop={10} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => [s.iconBtn, pressed && { opacity: 0.5 }]}>
      <Ionicons name={icon} size={size} color={color} />
    </Pressable>
  );
}

export function Row({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[s.row, style]}>{children}</View>;
}

export function Total({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <View style={s.total}>
      <Text style={[s.t, strong && { fontFamily: F.bodySemi }]}>{label}</Text>
      <Text style={[s.t, s.num, strong && { fontFamily: F.bodySemi }]}>{value}</Text>
    </View>
  );
}

/** "0830" -> "08:30" enquanto digita. */
export function formatTime(t: string) {
  const d = t.replace(/\D/g, '').slice(0, 4);
  if (d.length <= 2) return d;
  return d.slice(0, 2) + ':' + d.slice(2);
}

export const s = StyleSheet.create({
  voltar: { flexDirection: 'row', alignItems: 'center', gap: 2, alignSelf: 'flex-start', marginBottom: 8, minHeight: 28 },
  voltarT: { fontFamily: F.bodyMed, fontSize: 14, color: C.muted },
  safe: { flex: 1, backgroundColor: C.bg },
  scroll: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 120 }, // espaço para o botão +
  wrap: { width: '100%', maxWidth: 780, alignSelf: 'center' },
  eyebrow: { fontFamily: F.bodyMed, fontSize: 11, letterSpacing: 2, textTransform: 'uppercase', color: C.muted, marginBottom: 6 },
  h1: { fontFamily: F.title, fontSize: 36, color: C.ink, lineHeight: 42, letterSpacing: -0.4 },
  cab: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 20, minHeight: 80 },
  cabT: { fontFamily: F.title, fontSize: 46, color: C.ink, lineHeight: 52, letterSpacing: -0.5 },
  cabL: { fontFamily: F.body, fontSize: 16, color: C.ink },
  cabF: { fontFamily: F.body, fontSize: 16, color: C.ink, marginTop: 4 },
  cabImg: { width: 120, height: 96, marginRight: 20, opacity: 0.9, transform: [{ rotate: '-18deg' }] },
  h2: { fontFamily: F.title, fontSize: 20, color: C.ink, letterSpacing: -0.1 },
  t: { fontFamily: F.body, fontSize: 15, color: C.ink, lineHeight: 21 },
  num: { fontVariant: ['tabular-nums'] },
  // cartões sem borda nem sombra: só o branco sobre o creme
  // cartão branco, bem arredondado, com uma sombra quente quase invisível
  card: { ...SOMBRA, backgroundColor: C.surface, borderRadius: R.lg, padding: 20, marginBottom: 14 },
  cardDestaque: { backgroundColor: DARK ? '#2D2B28' : C.ink, borderColor: DARK ? '#3A3733' : C.ink },
  cardDiscreto: { backgroundColor: 'transparent', shadowOpacity: 0, borderColor: C.line, borderStyle: 'dashed' },
  selo: { alignItems: 'center', justifyContent: 'center' },
  tituloRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 1 },
  h1Row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dica: { backgroundColor: DARK ? '#24231F' : '#F1EDE6', borderRadius: R.lg, padding: 18, marginBottom: 14, borderLeftWidth: 3, borderLeftColor: C.accent },
  dicaO: { fontFamily: F.bodyMed, fontSize: 14, color: C.ink, lineHeight: 20 },
  dicaEx: { fontFamily: F.body, fontSize: 13, color: C.muted, lineHeight: 19, fontStyle: 'italic' },
  dicaBtn: { alignSelf: 'flex-start', marginTop: 4, backgroundColor: C.accent, borderRadius: 999, paddingHorizontal: 18, paddingVertical: 9 },
  dicaBtnT: { fontFamily: F.bodySemi, fontSize: 14, color: '#fff' },
  cardClosed: { paddingVertical: 14 },
  foldHead: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 30 },
  foldIcon: { width: 30, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  foldSum: { fontFamily: F.body, fontSize: 13, color: C.muted, marginTop: 2 },
  section: { marginTop: 22, marginBottom: 12, paddingHorizontal: 4, flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.accent },
  sectionT: { fontFamily: F.bodySemi, fontSize: 11, letterSpacing: 2, textTransform: 'uppercase', color: C.muted },
  sectionLine: { flex: 1, height: 1, backgroundColor: C.line },
  cardHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  input: { fontFamily: F.body, fontSize: 15, color: C.ink, borderBottomWidth: 1, borderBottomColor: C.hair, paddingVertical: 9, minHeight: 42, flex: 1 },
  multi: { minHeight: 84, textAlignVertical: 'top', borderWidth: 0, borderRadius: R.md, padding: 12, backgroundColor: C.field, lineHeight: 22 },
  // caixa de concluir maior (26 px), mais fácil de acertar com o dedo
  check: { width: 26, height: 26, borderRadius: 8, borderWidth: 1.8, alignItems: 'center', justifyContent: 'center' },
  btn: { flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', borderRadius: 999, paddingHorizontal: 18, minHeight: 42 },
  btnT: { fontFamily: F.bodyMed, fontSize: 14 },
  iconBtn: { padding: 6, minWidth: 32, minHeight: 32, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  total: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: C.hair, paddingTop: 12, marginTop: 10 },
});
