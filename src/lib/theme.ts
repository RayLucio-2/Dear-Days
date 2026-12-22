/**
 * Cores do Dear Days. O modo (claro, escuro ou automático) é lido uma vez, quando o app abre:
 * todas as telas montam os estilos com estas cores. Ao trocar o modo, o app recarrega.
 */
import { Appearance, Platform } from 'react-native';

export type Tema = 'auto' | 'claro' | 'escuro';
const KEY = 'dd-tema';

function lerTema(): Tema {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    if (Platform.OS !== 'web') require('expo-sqlite/localStorage/install');
    const v = (globalThis as any).localStorage?.getItem(KEY);
    return v === 'claro' || v === 'escuro' ? v : 'auto';
  } catch {
    return 'auto';
  }
}

export const TEMA: Tema = lerTema();
export const DARK = TEMA === 'escuro' || (TEMA === 'auto' && Appearance.getColorScheme() === 'dark');

// Paleta "Dear Days rosé": fundo blush, cartões quase brancos, marrom quente e caramelo,
// com sálvia, rosa e lavanda nos detalhes (como nas telas de referência).
const CLARO = {
  bg: '#FAF1EC', // blush
  surface: '#FFFDFB',
  ink: '#3A2E2A', // marrom quase preto
  muted: '#75665F',
  line: '#F0E2DA',
  hair: '#F5EAE4',
  sand: '#F3E7E0', // trilhos de barras e fundos neutros
  faint: '#C2B1A8',
  accent: '#97603F', // caramelo (escurecido para leitura)
  danger: '#B4545E',
  ok: '#61784F', // sálvia escura
  glass: 'rgba(255,253,251,0.75)',
  field: '#FCF6F2',
  placeholder: '#BFAEA5',
};

const ESCURO: typeof CLARO = {
  bg: '#1D1817',
  surface: '#28211F',
  ink: '#F1E6E0',
  muted: '#AFA59A',
  line: '#3A3531',
  hair: '#2F2B28',
  sand: '#2C2825',
  faint: '#6F675F',
  accent: '#CDB291',
  danger: '#D29399',
  ok: '#97B98F',
  glass: 'rgba(255,255,255,0.07)',
  field: '#2B2724',
  placeholder: '#7C746B',
};

export const C = DARK ? ESCURO : CLARO;

function mix(a: string, b: string, t: number) {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const x = p(a), y = p(b);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
const hex = (s: string) => /^#[0-9a-fA-F]{6}$/.test(s);

/** Cor clarinha de fundo (mês, categoria). No escuro vira um tom escuro da mesma cor. */
export const soft = (c: string) => (DARK && hex(c) ? mix(c, '#1B1917', 0.8) : c);
/** Cor forte (texto, botões). No escuro clareia um pouco para dar leitura. */
export const strongC = (c: string) => (DARK && hex(c) ? mix(c, '#FFFFFF', 0.22) : c);

/** Troca o modo e recarrega o app para aplicar. */
export function setTema(t: Tema) {
  try { (globalThis as any).localStorage?.setItem(KEY, t); } catch {}
  if (Platform.OS === 'web') setTimeout(() => window.location.reload(), 150);
}

export const F = {
  title: 'EBGaramond_500Medium',
  titleItalic: 'EBGaramond_400Regular_Italic',
  body: 'IBMPlexSans_400Regular',
  bodyMed: 'IBMPlexSans_500Medium',
  bodySemi: 'IBMPlexSans_600SemiBold',
};

export const R = { sm: 10, md: 14, lg: 22 };
/** Espaços padrão (múltiplos de 4) para margens e respiros. */
export const ESP = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };

/**
 * Tons pastel dos selinhos dos cartões (fundo clarinho + cor do emoji/detalhe).
 * Cada assunto tem a sua cor, para reconhecer as partes de longe.
 */
// Rosé (emoções), Pêssego (tarefas), Caramelo (metas), Sálvia (dinheiro e hábitos),
// Azul (corpo, sono, dados), Lavanda (estudo e leitura), Areia (o resto)
const PASTEL_CLARO = {
  rosa: ['#F8E1E1', '#B85F6A'],
  pessego: ['#FBE6D8', '#B06E46'],
  sol: ['#FBEFD9', '#9E7631'],
  menta: ['#E3EDDF', '#61784F'],
  ceu: ['#E1EAF3', '#5C7A9C'],
  lilas: ['#ECE5F5', '#7F68AA'],
  areia: ['#F3E7E0', '#93725F'],
} as const;
/** Cores das barras (hábitos, metas, gráficos), como nas telas de referência. */
export const BARRAS = { salvia: '#8FA382', rosa: '#E89AA2', caramelo: '#DDB48E', lavanda: '#B9A5DA', azul: '#9DB6D3' };
export type Tom = keyof typeof PASTEL_CLARO;
export const PASTEL: Record<Tom, { bg: string; fg: string }> = Object.fromEntries(
  Object.entries(PASTEL_CLARO).map(([k, [bg, fg]]) => [k, DARK ? { bg: mix(fg, '#1B1917', 0.72), fg: mix(fg, '#FFFFFF', 0.35) } : { bg, fg }]),
) as any;
/** Cartões: borda fina + sombra quase invisível (visual editorial, sem "flutuar" demais). */
export const SOMBRA = DARK
  ? { borderWidth: 1, borderColor: '#2E2C29' }
  : { borderWidth: 1, borderColor: '#F2E3DA', shadowColor: '#B9876B', shadowOpacity: 0.08, shadowRadius: 18, shadowOffset: { width: 0, height: 6 }, elevation: 1 };
