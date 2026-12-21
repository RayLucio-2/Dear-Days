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

const CLARO = {
  bg: '#F7F4EE',
  surface: '#FFFEFB',
  ink: '#2D2A25',
  muted: '#756F65',
  line: '#E8E2D8',
  hair: '#F0ECE5',
  sand: '#EEE8DE',
  faint: '#AAA196',
  accent: '#8A7658',
  danger: '#A96368',
  ok: '#66806A',
  glass: 'rgba(255,254,251,0.82)',
  field: '#F5F1EA',
  placeholder: '#AAA196',
};

const ESCURO: typeof CLARO = {
  bg: '#1D1B18',
  surface: '#292621',
  ink: '#F0EBE2',
  muted: '#B4AA9D',
  line: '#403A32',
  hair: '#342F29',
  sand: '#332E27',
  faint: '#81776B',
  accent: '#C0A77F',
  danger: '#D69A9D',
  ok: '#9BB99A',
  glass: 'rgba(255,255,255,0.06)',
  field: '#302B25',
  placeholder: '#81776B',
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

export const R = { sm: 10, md: 16, lg: 22 };

/**
 * Tons pastel dos selinhos dos cartões (fundo clarinho + cor do emoji/detalhe).
 * Cada assunto tem a sua cor, para reconhecer as partes de longe.
 */
const PASTEL_CLARO = {
  rosa: ['#FBE4E6', '#C2626F'],
  pessego: ['#FDE8DA', '#C27445'],
  sol: ['#FBF0C9', '#A88320'],
  menta: ['#DDF1E4', '#4F8A63'],
  ceu: ['#DDEDF8', '#4C7FA8'],
  lilas: ['#ECE4F7', '#7C62A8'],
  areia: ['#F1EBE2', '#8A7660'],
} as const;
export type Tom = keyof typeof PASTEL_CLARO;
export const PASTEL: Record<Tom, { bg: string; fg: string }> = Object.fromEntries(
  Object.entries(PASTEL_CLARO).map(([k, [bg, fg]]) => [k, DARK ? { bg: mix(fg, '#1B1917', 0.72), fg: mix(fg, '#FFFFFF', 0.35) } : { bg, fg }]),
) as any;
/** Sombra bem suave e quente para os cartões flutuarem um pouquinho sobre o fundo. */
export const SOMBRA = DARK ? {} : { shadowColor: '#66543D', shadowOpacity: 0.055, shadowRadius: 18, shadowOffset: { width: 0, height: 6 }, elevation: 2 };
