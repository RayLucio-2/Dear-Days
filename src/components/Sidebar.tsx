/**
 * Menu lateral do computador: logo de lótus, páginas (planejamento em cima, o resto embaixo),
 * convite para o Premium (só quando há assinatura a fazer) e o perfil.
 * Mostra as abas escolhidas em Personalizar.
 */
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { C, DARK, F } from '@/lib/theme';
import { TAB_VIEWS } from '@/lib/prefs';
import { useStore } from '@/lib/store';
import { useAuth } from '@/lib/auth';
import { useAcesso } from '@/lib/assinatura';
import { Lotus } from './Logo';

const PLANEJAR = ['index', 'dia', 'semana', 'mes', 'ano', 'rotina'];
const RESTO = ['estudos', 'habitos', 'leitura', 'financas', 'sono', 'emocoes', 'compras', 'parar', 'graficos'];
const NOME: Record<string, string> = { ...Object.fromEntries(TAB_VIEWS), index: 'Início', dia: 'Meu Dia', mais: 'Mais', timer: 'Timer', personalizar: 'Personalização' };
const ATIVO_BG = DARK ? '#3A2D29' : '#F6E3DA';

type Props = { state: { index: number; routes: { key: string; name: string }[] }; navigateToTab: (key: string) => void; icones: Record<string, [any, any]>; visiveis: string[] };
type ItemP = { name: string; icon?: [any, any]; atual?: string; icones: Record<string, [any, any]>; ir: (n: string) => void };

function Item({ name, icon, atual, icones, ir }: ItemP) {
  const on = atual === name;
  return (
    <Pressable onPress={() => ir(name)} accessibilityRole="link" accessibilityState={{ selected: on }}
      style={({ hovered }: any) => [st.item, on && st.itemOn, hovered && !on && st.itemHover]}>
      {on ? <View style={st.marca} /> : null}
      <Ionicons name={(icon ?? icones[name])?.[on ? 1 : 0] ?? 'ellipse-outline'} size={19} color={on ? C.accent : C.ink} />
      <Text style={[st.itemT, on && st.itemTOn]} numberOfLines={1}>{NOME[name] ?? name}</Text>
    </Pressable>
  );
}

export function Sidebar({ state, navigateToTab, icones, visiveis }: Props) {
  const atual = state.routes[state.index]?.name;
  const nome = useStore((s) => s.docs['t-cfg']?.app?.nome) as string | undefined;
  const email = useAuth((a) => a.email);
  const ac = useAcesso();
  const ir = (name: string) => { const r = state.routes.find((x) => x.name === name); if (r) navigateToTab(r.key); };
  const it = { atual, icones, ir };
  const cima = PLANEJAR.filter((n) => n === 'index' || visiveis.includes(n));
  const baixo = RESTO.filter((n) => visiveis.includes(n));
  const convite = ['teste', 'atrasada', 'expirada', 'cancelada'].includes(ac.fase);
  const quem = String(nome || '').trim() || (email ? email.split('@')[0] : 'Você');
  return (
    <View style={st.wrap}>
      <ScrollView contentContainerStyle={{ paddingBottom: 12 }} showsVerticalScrollIndicator={false}>
        <View style={st.brand}>
          <Lotus size={46} color={DARK ? '#D9B08F' : '#B07A57'} />
          <Text style={st.brandT}>Dear Days</Text>
          <Text style={st.brandS}>Planeje • Conquiste • Equilibre</Text>
        </View>
        {cima.map((n) => <Item key={n} name={n} {...it} />)}
        <View style={st.div} />
        {baixo.map((n) => <Item key={n} name={n} {...it} />)}
        <Item name="timer" icon={['timer-outline', 'timer']} {...it} />
        <Item name="personalizar" icon={['settings-outline', 'settings']} {...it} />
        <Item name="mais" {...it} />

        {convite ? (
          <View style={st.premium}>
            <Ionicons name="ribbon-outline" size={22} color={C.accent} />
            <Text style={st.premT}>Dear Days Premium</Text>
            <Text style={st.premS}>Todos os recursos para uma vida ainda mais organizada.</Text>
            <Pressable onPress={() => router.push('/assinatura')} style={st.premBtn} accessibilityRole="button">
              <Text style={st.premBtnT}>Ver planos</Text>
              <Ionicons name="arrow-forward" size={14} color="#fff" />
            </Pressable>
          </View>
        ) : null}
      </ScrollView>

      <Pressable onPress={() => router.push('/conta')} style={st.perfil} accessibilityRole="button" accessibilityLabel="Minha conta">
        <View style={st.avatar}><Text style={st.avatarT}>{quem.slice(0, 1).toUpperCase()}</Text></View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={st.perfilN} numberOfLines={1}>{quem}</Text>
          <Text style={st.perfilS}>Minha conta</Text>
        </View>
        <Ionicons name="chevron-forward" size={16} color={C.muted} />
      </Pressable>
    </View>
  );
}

const st = StyleSheet.create({
  wrap: {
    width: 250, flexShrink: 0, backgroundColor: DARK ? '#221C1A' : '#FCF5F1', borderRightWidth: 1, borderRightColor: C.line,
    paddingHorizontal: 16, paddingTop: 26,
    ...(Platform.OS === 'web' ? ({ height: '100vh', position: 'sticky', top: 0 } as any) : { flex: 1 }),
  },
  brand: { alignItems: 'center', marginBottom: 26 },
  brandT: { fontFamily: F.title, fontSize: 30, color: C.ink, letterSpacing: -0.3, marginTop: 2 },
  brandS: { fontFamily: F.body, fontSize: 11, color: C.muted },
  item: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 44, paddingHorizontal: 14, borderRadius: 14, marginBottom: 2, overflow: 'hidden' },
  itemOn: { backgroundColor: ATIVO_BG },
  itemHover: { backgroundColor: DARK ? '#2C2421' : '#F8ECE6' },
  marca: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, backgroundColor: C.accent },
  itemT: { fontFamily: F.body, fontSize: 15, color: C.ink, flex: 1 },
  itemTOn: { fontFamily: F.bodyMed },
  div: { height: 1, backgroundColor: C.line, marginVertical: 12, marginHorizontal: 12 },
  premium: { marginTop: 18, backgroundColor: DARK ? '#2E2522' : '#F7E6DC', borderRadius: 18, padding: 16, alignItems: 'center', gap: 4 },
  premT: { fontFamily: F.bodySemi, fontSize: 14, color: C.ink, textAlign: 'center' },
  premS: { fontFamily: F.body, fontSize: 12, color: C.muted, textAlign: 'center', lineHeight: 17 },
  premBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#97603F', borderRadius: 999, paddingHorizontal: 18, minHeight: 34, marginTop: 8 },
  premBtnT: { fontFamily: F.bodyMed, fontSize: 13, color: '#fff' },
  perfil: { flexDirection: 'row', alignItems: 'center', gap: 10, borderTopWidth: 1, borderTopColor: C.line, paddingVertical: 14 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: DARK ? '#3A2D29' : '#F1D9CC', alignItems: 'center', justifyContent: 'center' },
  avatarT: { fontFamily: F.title, fontSize: 19, color: C.accent },
  perfilN: { fontFamily: F.bodySemi, fontSize: 14, color: C.ink },
  perfilS: { fontFamily: F.body, fontSize: 12, color: C.muted },
});
