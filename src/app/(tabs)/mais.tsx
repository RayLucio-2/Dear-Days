import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useStore } from '@/lib/store';
import { today } from '@/lib/dates';
import { monthColor } from '@/lib/planner';
import { TOOLS } from '@/lib/tools';
import { useWide } from '@/lib/layout';
import { DEF_TABS, listOf, MOBILE_TABS, TAB_VIEWS } from '@/lib/prefs';
import { H1, Screen } from '@/components/ui';
import { C, F, R } from '@/lib/theme';

const PAGE_ICON: Record<string, string> = {
  dia: 'sunny-outline', semana: 'albums-outline', mes: 'calendar-outline', habitos: 'leaf-outline', financas: 'wallet-outline',
  emocoes: 'flower-outline', graficos: 'bar-chart-outline', ano: 'calendar-number-outline', rotina: 'repeat-outline', sono: 'moon-outline', compras: 'cart-outline', parar: 'shield-checkmark-outline', estudos: 'school-outline', leitura: 'book-outline',
};

/** Grupos por assunto, para achar as coisas sem ler a lista toda. */
const GRUPOS: { n: string; itens: string[] }[] = [
  { n: 'Organizar o dia a dia', itens: ['dia', 'timer', 'mes', 'rotina', 'caixa', 'revisao', 'compras'] },
  { n: 'Estudos e leitura', itens: ['estudos', 'linguas', 'leitura'] },
  { n: 'Corpo e mente', itens: ['habitos', 'emocoes', 'sono', 'parar'] },
  { n: 'Dinheiro', itens: ['financas'] },
  { n: 'Planejar e refletir', itens: ['ano', 'vida', 'fimdeano'] },
  { n: 'Ajustes', itens: ['personalizar', 'conta'] },
];
/** Fora da lista para simplificar, mas aparecem na busca (e podem voltar às abas em Personalizar). */
const SO_NA_BUSCA = ['semana', 'graficos'];

type Item = { k: string; n: string; icon: string; sub?: string; go: () => void; badge?: number };

/** Tudo o que não está nas abas, separado por assunto e com busca. */
export default function Mais() {
  const wide = useWide();
  const inbox = useStore((s) => (Array.isArray(s.docs['t-inbox']?.l) ? s.docs['t-inbox'].l.length : 0));
  const [soft, strong] = monthColor(today());
  const [busca, setBusca] = useState('');

  const cfg = useStore((s) => s.docs['t-cfg']);
  const valid = TAB_VIEWS.map(([v]) => v);
  const chosen = listOf(cfg, 'tabs', DEF_TABS).filter((v) => valid.includes(v));
  const shown = wide ? chosen : chosen.slice(0, MOBILE_TABS);

  const todos: Item[] = [
    ...TAB_VIEWS.filter(([v]) => !shown.includes(v)).map(([v, n]) => ({ k: v, n, icon: PAGE_ICON[v] || 'document-outline', go: () => router.navigate(('/' + v) as any) })),
    { k: 'linguas', n: 'Inglês', icon: 'language-outline', sub: 'Flash cards e textos para treinar', go: () => router.navigate('/linguas') },
    { k: 'timer', n: 'Timer visual', icon: 'timer-outline', sub: 'Ver o tempo passando no disco', go: () => router.navigate('/timer') },
    { k: 'caixa', n: 'Caixa de entrada', icon: 'file-tray-outline', sub: 'O que você anotou rápido', go: () => router.push('/caixa'), badge: inbox },
    { k: 'revisao', n: 'Revisão da semana', icon: 'refresh-outline', go: () => router.push('/revisao') },
    { k: 'personalizar', n: 'Personalizar', icon: 'color-palette-outline', sub: 'Abas, Início, cores e modo escuro', go: () => router.navigate('/personalizar') },
    { k: 'conta', n: 'Conta, avisos e cópia', icon: 'person-circle-outline', sub: 'Lembretes, senha e backup', go: () => router.push('/conta') },
    ...TOOLS.filter((t) => t.esconder !== 'parte' && t.esconder !== 'repetida').map((t) => ({ k: t.k, n: t.n, icon: t.icon, sub: t.sub, go: () => router.navigate({ pathname: '/ferramenta', params: { k: t.k } }) })),
  ];
  const soBusca = new Set([...SO_NA_BUSCA, ...TOOLS.filter((t) => t.esconder === 'busca').map((t) => t.k)]);
  const porK = new Map(todos.map((x) => [x.k, x]));
  const semAcento = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const q = semAcento(busca.trim());
  const achados = q ? todos.filter((x) => semAcento(`${x.n} ${x.sub ?? ''}`).includes(q)) : [];
  const usados = new Set(GRUPOS.flatMap((g) => g.itens));
  const outros = todos.filter((x) => !usados.has(x.k) && !soBusca.has(x.k));

  return (
    <Screen>
      <H1 sub="Dear Days" color={strong}>Mais</H1>
      <View style={st.busca}>
        <Ionicons name="search" size={18} color={C.muted} />
        <TextInput value={busca} onChangeText={setBusca} placeholder="Procurar (ex.: sono, gráficos, hobbies)" placeholderTextColor={C.placeholder}
          style={st.buscaIn} accessibilityLabel="Procurar páginas e ferramentas" autoCorrect={false} />
        {busca ? <Pressable onPress={() => setBusca('')} hitSlop={8} accessibilityLabel="Limpar busca"><Ionicons name="close-circle" size={18} color={C.faint} /></Pressable> : null}
      </View>

      {q ? (
        achados.length ? <Lista itens={achados} soft={soft} strong={strong} wide={wide} /> : <Text style={st.vazio}>Nada com “{busca}”. Tente outra palavra.</Text>
      ) : (
        <>
          {GRUPOS.map((g) => {
            const itens = g.itens.map((k) => porK.get(k)).filter(Boolean) as Item[];
            if (!itens.length) return null;
            return (
              <View key={g.n} style={{ marginBottom: 18 }}>
                <Text style={[st.grupo, { color: strong }]}>{g.n}</Text>
                <Lista itens={itens} soft={soft} strong={strong} wide={wide} />
              </View>
            );
          })}
          {outros.length ? (
            <View style={{ marginBottom: 18 }}>
              <Text style={[st.grupo, { color: strong }]}>Outros</Text>
              <Lista itens={outros} soft={soft} strong={strong} wide={wide} />
            </View>
          ) : null}
        </>
      )}
    </Screen>
  );
}

function Lista({ itens, soft, strong, wide }: { itens: Item[]; soft: string; strong: string; wide: boolean }) {
  return (
    <View style={[st.lista, wide && { flexDirection: 'row', flexWrap: 'wrap', gap: 8, backgroundColor: 'transparent' }]}>
      {itens.map((x, i) => (
        <Pressable key={x.k} onPress={x.go} accessibilityRole="button" accessibilityLabel={x.badge ? `${x.n}, ${x.badge} itens` : x.n}
          style={({ pressed }) => [st.item, wide ? st.itemWide : i > 0 && st.sep, pressed && { opacity: 0.6 }]}>
          <View style={[st.ic, { backgroundColor: soft }]}><Ionicons name={x.icon as any} size={18} color={strong} /></View>
          <View style={{ flex: 1 }}>
            <Text style={st.t} numberOfLines={1}>{x.n}</Text>
            {x.sub ? <Text style={st.sub} numberOfLines={1}>{x.sub}</Text> : null}
          </View>
          {x.badge ? <View style={[st.badge, { backgroundColor: strong }]}><Text style={st.badgeT}>{x.badge}</Text></View> : null}
          <Ionicons name="chevron-forward" size={16} color={C.faint} />
        </Pressable>
      ))}
    </View>
  );
}

const st = StyleSheet.create({
  busca: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.surface, borderRadius: 999, paddingHorizontal: 16, minHeight: 48, marginBottom: 20 },
  buscaIn: { flex: 1, fontFamily: F.body, fontSize: 15, color: C.ink, minHeight: 44, outlineStyle: 'none' } as any,
  vazio: { fontFamily: F.body, fontSize: 15, color: C.muted, textAlign: 'center', marginTop: 20 },
  grupo: { fontFamily: F.bodySemi, fontSize: 12, textTransform: 'uppercase', letterSpacing: 1.4, marginBottom: 8, marginLeft: 4 },
  lista: { backgroundColor: C.surface, borderRadius: R.lg, overflow: 'hidden' },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, minHeight: 58, paddingVertical: 8 },
  itemWide: { backgroundColor: C.surface, borderRadius: R.md, flexBasis: '32%', flexGrow: 1, maxWidth: '33%' },
  sep: { borderTopWidth: 1, borderTopColor: C.hair },
  ic: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  t: { fontFamily: F.bodyMed, fontSize: 15, color: C.ink },
  sub: { fontFamily: F.body, fontSize: 12, color: C.muted, marginTop: 1 },
  badge: { minWidth: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  badgeT: { fontFamily: F.bodySemi, fontSize: 12, color: '#fff' },
});
