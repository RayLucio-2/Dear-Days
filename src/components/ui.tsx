import React, { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Keyboard, Platform, Pressable, ScrollView, StyleProp, StyleSheet, Text, TextInput, TextInputProps, View, ViewStyle, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { C, F, PASTEL, R, SOMBRA, Tom } from '@/lib/theme';
import { useStore } from '@/lib/store';
import { tap } from '@/lib/actions';
import { router, useGlobalSearchParams, usePathname } from 'expo-router';
import { DICAS } from '@/lib/dicas';
import { Placar, TEM_PLACAR } from './Placar';
import { DEF_TABS, listOf, MOBILE_TABS, TAB_VIEWS } from '@/lib/prefs';
import { useWide } from '@/lib/layout';

/** Selinho redondo e colorido com o emoji (ou ícone) do cartão. */
export function Selo({ emoji, icon, tom = 'areia', size = 34 }: { emoji?: string; icon?: any; tom?: Tom; size?: number }) {
  const p = PASTEL[tom];
  return (
    <View style={[s.selo, { width: size, height: size, borderRadius: size * 0.36, backgroundColor: icon ? C.sand : p.bg }]} accessible={false}>
      {emoji ? <Text style={{ fontSize: size * 0.5, lineHeight: size * 0.62 }}>{emoji}</Text> : icon ? <Ionicons name={icon} size={size * 0.48} color={C.accent} /> : null}
    </View>
  );
}

/** Título de cartão: selinho + nome. */
const ICON_TITULO: Record<string, string> = {
  'Prioridades': 'star-outline', 'Tarefas': 'checkmark-circle-outline', 'A fazer': 'list-outline',
  'Próximas tarefas': 'calendar-clear-outline', 'Metas do mês': 'flag-outline', 'Hábitos de hoje': 'leaf-outline',
  'Novo hábito': 'add-circle-outline', 'Humor': 'heart-outline', 'Humor do mês': 'heart-outline',
  'Água': 'water-outline', 'Exercício': 'walk-outline', 'Alimentação': 'restaurant-outline',
  'Contas a pagar': 'receipt-outline', 'Entradas': 'trending-up-outline', 'Despesas fixas': 'home-outline',
  'Despesas variáveis': 'cart-outline', 'Parcelas': 'card-outline', 'Saldo do mês': 'wallet-outline',
  'Gastos por categoria': 'pie-chart-outline', 'Dinheiro do mês': 'wallet-outline', 'Sua evolução': 'trending-up-outline',
  'Lidos': 'book-outline', 'Suas leituras': 'book-outline', 'Questões': 'pencil-outline',
  'Áreas da vida': 'compass-outline', 'Minha palavra para o ano': 'sparkles-outline',
  'Google Agenda': 'calendar-outline', 'Aparência': 'color-palette-outline', 'Avisos': 'notifications-outline',
};
function TituloCartao({ title, icon }: { title: string; icon?: any; iconTom?: Tom }) {
  const found = icon || ICON_TITULO[title] || 'bookmark-outline';
  return (
    <View style={s.tituloRow}>
      <Selo icon={found} size={32} />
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

export function Screen({ children, scroll = true }: { children: React.ReactNode; scroll?: boolean }) {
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
  const viewport = useWindowDimensions();
  const wide = viewport.width >= 900;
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
    <ScrollView ref={scrollRef} contentContainerStyle={[s.scroll, { paddingHorizontal: wide ? 40 : 18, paddingTop: wide ? 32 : 18 }, kb ? { paddingBottom: kb + 40 } : null]} keyboardShouldPersistTaps="handled"
      onScroll={(e) => { scrollY.current = e.nativeEvent.contentOffset.y; }} scrollEventThrottle={32}>
      <View style={[s.wrap, { maxWidth: wide ? 1180 : 780 }]}>{children}</View>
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

export function H1({ children, sub, color }: { children: React.ReactNode; sub?: string; color?: string }) {
  return (
    <View style={{ marginBottom: 18 }}>
      <VoltarMais />
      {sub ? <Text style={[s.eyebrow, color ? { color } : null]}>{sub}</Text> : null}
      <View style={s.h1Row}>
        <Text style={[s.h1, { flexShrink: 1 }]}>{children}</Text>
      </View>
    </View>
  );
}

export function Card({ title, children, style, right, tint }: { title?: string; children: React.ReactNode; style?: ViewStyle; right?: React.ReactNode; tint?: string }) {
  const compact = useWindowDimensions().width < 600;
  return (
    <View style={[s.card, { padding: compact ? 16 : 22, borderRadius: compact ? 18 : 22 }, tint ? { borderTopColor: tint, borderTopWidth: 3 } : null, style]}>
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
  const compact = useWindowDimensions().width < 600;
  const saved = useStore((st) => st.get('t-cfg', `app.fechados.${id}`));
  const set = useStore((st) => st.set);
  const closed = saved == null ? startClosed : !!saved;
  const hidden = escondido(useStore((st) => st.docs['t-cfg']?.app?.ocultos) || {}, id);
  if (hidden) return null; // a pessoa escolheu esconder este cartão
  return (
    <View style={[s.card, { padding: compact ? 16 : 22, borderRadius: compact ? 18 : 22 }, closed && s.cardClosed]}>
      <Pressable onPress={() => set('t-cfg', `app.fechados.${id}`, !closed)} accessibilityRole="button" accessibilityState={{ expanded: !closed }}
        accessibilityLabel={`${title}${closed ? ', fechado' : ''}`} hitSlop={6} style={[s.foldHead, !closed && { marginBottom: 14 }]}>
        <Selo icon={icon || ICON_TITULO[title] || 'bookmark-outline'} size={32} />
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
        {on ? <Ionicons name="checkmark" size={13} color="#fff" /> : null}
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
      {icon ? <Ionicons name={icon} size={16} color={solid ? '#fff' : color} /> : null}
      <Text style={[s.btnT, { color: solid ? '#fff' : color }]}>{title}</Text>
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
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 120 }, // espaço para o botão +
  wrap: { width: '100%', maxWidth: 1080, alignSelf: 'center' },
  eyebrow: { fontFamily: F.body, fontSize: 12, letterSpacing: 1.6, textTransform: 'uppercase', color: C.muted, marginBottom: 4 },
  h1: { fontFamily: F.title, fontSize: 42, color: C.ink, lineHeight: 48, letterSpacing: -0.7 },
  h2: { fontFamily: F.title, fontSize: 22, color: C.ink, letterSpacing: -0.25 },
  t: { fontFamily: F.body, fontSize: 15, color: C.ink, lineHeight: 21 },
  num: { fontVariant: ['tabular-nums'] },
  // cartões sem borda nem sombra: só o branco sobre o creme
  // cartão branco, bem arredondado, com uma sombra quente quase invisível
  card: { ...SOMBRA, backgroundColor: C.surface, borderWidth: 1, borderColor: C.hair, borderRadius: 22, padding: 22, marginBottom: 18 },
  selo: { alignItems: 'center', justifyContent: 'center' },
  tituloRow: { flexDirection: 'row', alignItems: 'center', gap: 11, flexShrink: 1 },
  h1Row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dica: { backgroundColor: PASTEL.ceu.bg, borderRadius: R.lg, padding: 18, marginBottom: 14 },
  dicaO: { fontFamily: F.bodyMed, fontSize: 14, color: C.ink, lineHeight: 20 },
  dicaEx: { fontFamily: F.body, fontSize: 13, color: C.muted, lineHeight: 19, fontStyle: 'italic' },
  dicaBtn: { alignSelf: 'flex-start', marginTop: 4, backgroundColor: C.accent, borderRadius: 999, paddingHorizontal: 18, paddingVertical: 9 },
  dicaBtnT: { fontFamily: F.bodySemi, fontSize: 14, color: '#fff' },
  cardClosed: { paddingVertical: 14 },
  foldHead: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 30 },
  foldIcon: { width: 30, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  foldSum: { fontFamily: F.body, fontSize: 13, color: C.muted, marginTop: 2 },
  section: { marginTop: 26, marginBottom: 14, paddingHorizontal: 4, flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.accent },
  sectionT: { fontFamily: F.bodySemi, fontSize: 11, letterSpacing: 2, textTransform: 'uppercase', color: C.muted },
  sectionLine: { flex: 1, height: 1, backgroundColor: C.line },
  cardHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  input: { fontFamily: F.body, fontSize: 15, color: C.ink, borderBottomWidth: 1, borderBottomColor: C.line, paddingVertical: 10, minHeight: 44, flex: 1 },
  multi: { minHeight: 84, textAlignVertical: 'top', borderWidth: 0, borderRadius: R.md, padding: 12, backgroundColor: C.field, lineHeight: 22 },
  check: { width: 22, height: 22, borderRadius: 7, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  btn: { flexDirection: 'row', gap: 7, alignItems: 'center', justifyContent: 'center', borderRadius: 14, paddingHorizontal: 18, minHeight: 44 },
  btnT: { fontFamily: F.bodyMed, fontSize: 14 },
  iconBtn: { padding: 6, minWidth: 32, minHeight: 32, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  total: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: C.hair, paddingTop: 12, marginTop: 10 },
});
