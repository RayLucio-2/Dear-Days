import { useEffect, useRef } from 'react';
import { ActivityIndicator, Platform, View } from 'react-native';
import { Redirect, router, Tabs, usePathname } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSignedIn } from '@/lib/auth';
import { useStore } from '@/lib/store';
import { C, F } from '@/lib/theme';
import { useWide } from '@/lib/layout';
import { DEF_TABS, listOf, MOBILE_TABS, TAB_VIEWS } from '@/lib/prefs';
import { useAcesso, useAssinatura } from '@/lib/assinatura';
import { QuickCapture } from '@/components/QuickCapture';
import { syncNotifications } from '@/lib/notify';

/** Esconde a rota do menu sem tirá-la da navegação (href: null quebra o acesso direto). */
const HIDE = { tabBarButton: () => null, tabBarItemStyle: { display: 'none' as const } };

const ICON: Record<string, [any, any]> = {
  index: ['home-outline', 'home'],
  dia: ['sunny-outline', 'sunny'],
  habitos: ['leaf-outline', 'leaf'],
  mes: ['calendar-outline', 'calendar'],
  financas: ['wallet-outline', 'wallet'],
  semana: ['albums-outline', 'albums'],
  emocoes: ['flower-outline', 'flower'],
  graficos: ['bar-chart-outline', 'bar-chart'],
  mais: ['apps-outline', 'apps'],
  ano: ['calendar-number-outline', 'calendar-number'],
  rotina: ['repeat-outline', 'repeat'],
  sono: ['moon-outline', 'moon'],
  compras: ['cart-outline', 'cart'],
  parar: ['shield-checkmark-outline', 'shield-checkmark'],
  estudos: ['school-outline', 'school'],
  leitura: ['book-outline', 'book'],
};

const LABEL: Record<string, string> = Object.fromEntries(TAB_VIEWS);

export default function TabsLayout() {
  const signed = useSignedIn();
  const ready = useStore((s) => s.ready);
  const docs = useStore((s) => s.docs);
  const wide = useWide();
  const acesso = useAcesso();
  const subOk = useAssinatura((s) => s.carregado);
  const cfg = docs['t-cfg'];
  const path = usePathname();
  // Tela que abre primeiro (Personalizar > Abrir o app em)
  const started = useRef(false);
  useEffect(() => {
    if (!ready || started.current) return;
    started.current = true;
    const st = cfg?.app?.start;
    if (path === '/' && (st === 'dia' || st === 'foco')) {
      if (st === 'foco' && !cfg?.app?.foco) useStore.getState().set('t-cfg', 'app.foco', true);
      setTimeout(() => router.navigate('/dia'), 0);
    }
  }, [ready, cfg, path]);
  // Reagenda os avisos alguns segundos depois de qualquer mudança (tarefas, água, compras).
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => { syncNotifications(docs); }, 2500);
    return () => clearTimeout(t);
  }, [docs, ready]);
  const valid = TAB_VIEWS.map(([v]) => v);
  const chosen = listOf(cfg, 'tabs', DEF_TABS).filter((v) => valid.includes(v));
  const shown = wide ? chosen : chosen.slice(0, MOBILE_TABS);
  if (!signed) return <Redirect href="/login" />;
  // Teste grátis acabou e não há assinatura: vai para a tela de assinar (os dados continuam guardados)
  if (subOk && !acesso.liberado) return <Redirect href="/assinatura" />;
  // Primeiro acesso de uma conta nova (sem nenhum dia ou mês preenchido): passo a passo de boas-vindas
  const nova = ready && !cfg?.app?.boas && !Object.keys(docs).some((k) => /^[dmfwy]-/.test(k));
  if (nova) return <Redirect href="/bemvindo" />;
  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.bg }}>
        <ActivityIndicator color={C.accent} />
      </View>
    );
  }
  return (
    <View style={{ flex: 1 }}>
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: C.ink,
        tabBarInactiveTintColor: C.faint,
        ...(wide
          ? {
              // computador: menu na lateral, com o nome ao lado do ícone
              tabBarPosition: 'left' as const,
              tabBarVariant: 'material' as const,
              tabBarLabelPosition: 'beside-icon' as const,
              tabBarStyle: {
                backgroundColor: C.surface, borderRightColor: C.line, borderRightWidth: 1, width: 248, minWidth: 248, maxWidth: 248, flexGrow: 0, flexShrink: 0, paddingTop: 24, paddingHorizontal: 8,
                // janela baixa (notebook, zoom): o menu rola sozinho em vez de empurrar a página para fora da tela
                ...(Platform.OS === 'web' ? ({ maxHeight: '100vh', overflowY: 'auto', paddingBottom: 20 } as any) : null),
              },
              tabBarItemStyle: { justifyContent: 'flex-start', paddingHorizontal: 14, borderRadius: 13, marginHorizontal: 6, marginVertical: 3, minHeight: 46 },
              tabBarActiveBackgroundColor: C.sand,
              tabBarLabelStyle: { fontFamily: F.bodyMed, fontSize: 13, marginLeft: 10 },
            }
          : {
              tabBarStyle: { backgroundColor: C.surface, borderTopColor: C.line, borderTopWidth: 1, elevation: 0, shadowOpacity: 0, ...(Platform.OS === 'web' ? { height: 72, paddingTop: 7, paddingBottom: 12 } : null) },
              tabBarLabelStyle: { fontFamily: F.bodyMed, fontSize: 10, lineHeight: 15, paddingBottom: 2 },
            }),
        tabBarIcon: ({ focused, color, size }) => <Ionicons name={ICON[route.name]?.[focused ? 1 : 0] ?? 'ellipse'} size={wide ? 20 : size - 2} color={color as string} />,
      })}>
      <Tabs.Screen name="index" options={{ title: 'Início' }} />
      {/* Abas na ordem escolhida em Personalizar; no celular cabem 4 + Mais. As outras ficam escondidas, mas abrem pelo Mais. */}
      {[...shown, ...TAB_VIEWS.map(([v]) => v).filter((v) => !shown.includes(v))].map((v) => (
        <Tabs.Screen key={v} name={v} options={{ title: LABEL[v], ...(shown.includes(v) ? {} : HIDE) }} />
      ))}
      <Tabs.Screen name="mais" options={{ title: 'Mais' }} />
      <Tabs.Screen name="ferramenta" options={{ title: 'Ferramenta', ...HIDE }} />
      <Tabs.Screen name="personalizar" options={{ title: 'Personalizar', ...HIDE }} />
      <Tabs.Screen name="estudo" options={{ title: 'Estudo', ...HIDE }} />
      <Tabs.Screen name="timer" options={{ title: 'Timer', ...HIDE }} />
    </Tabs>
    <QuickCapture />
    </View>
  );
}
