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
export type PlanoLeitura = { quem?: string; quando?: string; onde?: string; depoisT?: string; min2?: string; premio?: string; meta?: number; criado?: string };
export type AtivoLeitura = { b?: string; ini: string; alvo: number; pa0?: number };

export const livros = (docs: Docs): Livro[] => (Array.isArray(docs['t-lei']?.l) ? docs['t-lei'].l.filter((x: Livro) => x && x.t !== undefined) : []);
export const statusDe = (b: Livro): 'lendo' | 'quero' | 'lido' => b.st ?? (b.e ? 'lido' : b.s ? 'lendo' : 'quero');
export const planoLeitura = (docs: Docs): PlanoLeitura => docs['t-leit']?.plano || {};
export const sessoesLeitura = (docs: Docs, d: Date): SessaoLeitura[] => (Array.isArray(docs['d-' + key(d)]?.lei) ? docs['d-' + key(d)].lei.filter(Boolean) : []);
export const leuEm = (docs: Docs, d: Date) => sessoesLeitura(docs, d).length > 0;
export const paginasEm = (docs: Docs, d: Date) => sessoesLeitura(docs, d).reduce((a, s) => a + (Number(s.pg) || 0), 0);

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
export const hojeISO = () => key(today());
