/**
 * Leitura com os princípios de "Hábitos Atômicos". Usa a mesma lista do Diário de leituras (t-lei.l),
 * com campos novos: id, st (lendo | quero | lido), pt (páginas do livro), pa (página atual).
 * Plano e sessão ficam em t-leit; as sessões do dia ficam no dia (d-AAAA-MM-DD.lei).
 */
import { addDays, key, today } from './dates';
import { Docs, uid } from './planner';
import { useStore } from './store';

export type Livro = { id?: string; t: string; a?: string; i?: string; s?: string; e?: string; c?: string; r?: number; st?: 'lendo' | 'quero' | 'lido'; pt?: number; pa?: number };
export type SessaoLeitura = { b?: string; pg: number; min?: number };
export type PlanoLeitura = { quem?: string; quando?: string; onde?: string; depoisT?: string; min2?: string; premio?: string; meta?: number; metaAno?: number; criado?: string };
export type AtivoLeitura = { b?: string; ini: string; alvo: number; pa0?: number };

export const livros = (docs: Docs): Livro[] => (Array.isArray(docs['t-lei']?.l) ? docs['t-lei'].l.filter((x: Livro) => x && x.t !== undefined) : []);
export const statusDe = (b: Livro): 'lendo' | 'quero' | 'lido' => b.st ?? (b.e ? 'lido' : b.s ? 'lendo' : 'quero');
export const planoLeitura = (docs: Docs): PlanoLeitura => docs['t-leit']?.plano || {};
export const sessoesLeitura = (docs: Docs, d: Date): SessaoLeitura[] => (Array.isArray(docs['d-' + key(d)]?.lei) ? docs['d-' + key(d)].lei.filter(Boolean) : []);
export const leuEm = (docs: Docs, d: Date) => sessoesLeitura(docs, d).length > 0;
export const paginasEm = (docs: Docs, d: Date) => sessoesLeitura(docs, d).reduce((a, s) => a + Math.max(0, Number(s.pg) || 0), 0);

export function paginasPeriodo(docs: Docs, dias: number) {
  let t = 0;
  for (let i = 0; i < dias; i++) t += paginasEm(docs, addDays(today(), -i));
  return t;
}
/** Dias seguidos lendo (hoje ainda em aberto não quebra). */
export function diasSeguidos(docs: Docs) {
  let d = today(), n = 0;
  if (!leuEm(docs, d)) d = addDays(d, -1);
  while (leuEm(docs, d) && n < 3660) { n++; d = addDays(d, -1); }
  return n;
}
export function ontemSemLeitura(docs: Docs) {
  const hoje = today(), ontem = addDays(hoje, -1);
  if (leuEm(docs, hoje) || leuEm(docs, ontem)) return false;
  for (let i = 2; i < 21; i++) if (leuEm(docs, addDays(hoje, -i))) return true;
  return false;
}
/** Quando termina o livro, no ritmo das últimas 2 semanas. */
export function previsao(docs: Docs, b: Livro) {
  const falta = (Number(b.pt) || 0) - (Number(b.pa) || 0);
  if (!b.pt || falta <= 0) return null;
  const ritmo = paginasPeriodo(docs, 14) / 14;
  if (ritmo < 0.5) return null;
  return addDays(today(), Math.ceil(falta / ritmo));
}

/** Dá id aos livros antigos do Diário de leituras (uma vez). */
export function garantirIds(docs: Docs) {
  const l = docs['t-lei']?.l;
  if (!Array.isArray(l) || l.every((b: Livro) => !b || b.id)) return;
  useStore.getState().set('t-lei', 'l', l.map((b: Livro) => (b && !b.id ? { ...b, id: uid('b') } : b)));
}

export function salvarLeitura(b: string | undefined, pg: number, min?: number) {
  const { push } = useStore.getState();
  push('d-' + key(today()), 'lei', { b, pg: Math.max(0, Math.round(pg)), min: min ? Math.max(1, Math.round(min)) : undefined });
}
<<<<<<< HEAD
/**
 * Registra a leitura de um livro. Se o livro tem total de páginas, n é a página em que parou
 * (as páginas lidas são a diferença); se não tem, n é quantas páginas leu.
 */
export function registrarPaginas(b: Livro | undefined, n: number, min?: number, desde?: number) {
  const { get, set } = useStore.getState();
  const l: Livro[] = Array.isArray(get('t-lei', 'l')) ? get('t-lei', 'l') : [];
  const i = b?.id ? l.findIndex((x) => x && x.id === b.id) : -1;
  if (b && b.pt && i >= 0) {
    const ini = desde ?? (Number(b.pa) || 0);
    salvarLeitura(b.id, Math.max(0, n - ini), min);
    if (n) set('t-lei', `l.${i}.pa`, Math.min(n, Number(b.pt)));
  } else {
    salvarLeitura(b?.id, n, min);
    if (i >= 0 && n) set('t-lei', `l.${i}.pa`, (Number(b?.pa) || 0) + n);
  }
}
/** Páginas lidas de um livro hoje. */
export const paginasDoLivroHoje = (docs: Docs, id?: string) => sessoesLeitura(docs, today()).filter((s) => s.b === id).reduce((a, s) => a + (Number(s.pg) || 0), 0);
=======
>>>>>>> 10c96717434241d43cfc92e2980b204ec3cd9a66
export const hojeISO = () => key(today());

/* ---------------- Progresso da leitura ---------------- */
const segunda = (d: Date) => addDays(d, -((d.getDay() + 6) % 7));
const rot = (d: Date) => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;

export function paginasPorSemana(docs: Docs, semanas = 8) {
  const fim = segunda(today());
  return Array.from({ length: semanas }, (_, i) => {
    const ini = addDays(fim, -7 * (semanas - 1 - i));
    let v = 0;
    for (let j = 0; j < 7; j++) v += paginasEm(docs, addDays(ini, j));
    return { l: rot(ini), v };
  });
}
/** Páginas acumuladas no ano, semana a semana (até hoje). */
export function paginasAcumuladas(docs: Docs) {
  const hoje = today();
  const ini = segunda(new Date(hoje.getFullYear(), 0, 1));
  const n = Math.max(1, Math.ceil((hoje.getTime() - ini.getTime()) / (7 * 864e5)));
  let soma = 0;
  const out: { l: string; v: number }[] = [];
  for (let w = 0; w < n; w++) {
    const s = addDays(ini, w * 7);
    for (let j = 0; j < 7; j++) { const d = addDays(s, j); if (d <= hoje && d.getFullYear() === hoje.getFullYear()) soma += paginasEm(docs, d); }
    out.push({ l: rot(s), v: soma });
  }
  return out.slice(-26); // até 6 meses no gráfico
}
/** Livros terminados em cada mês do ano. */
export function livrosPorMes(docs: Docs, ano = today().getFullYear()) {
  const l = livros(docs).filter((b) => statusDe(b) === 'lido' && String(b.e || '').startsWith(String(ano)));
  return Array.from({ length: 12 }, (_, m) => ({ l: 'JFMAMJJASOND'[m], v: l.filter((b) => Number(String(b.e).slice(5, 7)) === m + 1).length }));
}
/** Maior sequência de dias lendo no último ano. */
export function melhorSequencia(docs: Docs) {
  let best = 0, cur = 0;
  for (let i = 365; i >= 0; i--) { if (leuEm(docs, addDays(today(), -i))) { cur++; best = Math.max(best, cur); } else cur = 0; }
  return best;
}
