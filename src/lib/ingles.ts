/**
 * Inglês: flash cards com revisão espaçada e textos para treinar.
 * Tudo fica em t-ing: { nivel, cards: Card[], textos: Texto[] }.
 * Cada cartão tem uma "caixa" (n). Acertou: sobe de caixa e volta mais tarde
 * (1, 3, 7, 14, 30, 60 dias). Difícil: volta amanhã. Errou: volta para a caixa 0 e aparece de novo hoje.
 */
import { addDays, key, today } from './dates';
import { Docs, uid } from './planner';
import { useStore } from './store';

export type Card = { id: string; f: string; v: string; ex?: string; n: number; d: string; criado: string; ok?: number; erros?: number };
export type Texto = { id: string; titulo: string; en: string; pt?: string; perguntas?: { p: string; r: string }[]; palavras?: { f: string; v: string }[]; origem: 'gemini' | 'meu'; criado: string; nivel?: string };
export const NIVEIS = ['A1', 'A2', 'B1', 'B2', 'C1'];
export const NIVEL_NOME: Record<string, string> = { A1: 'Iniciante', A2: 'Básico', B1: 'Intermediário', B2: 'Interm. avançado', C1: 'Avançado' };
const DIAS = [0, 1, 3, 7, 14, 30, 60];
const DOC = 't-ing';

export const nivelDe = (docs: Docs) => (NIVEIS.includes(docs[DOC]?.nivel) ? docs[DOC].nivel : 'A2');
export const cardsDe = (docs: Docs): Card[] => (Array.isArray(docs[DOC]?.cards) ? docs[DOC].cards.filter((x: Card) => x && x.id && x.f) : []);
export const textosDe = (docs: Docs): Texto[] => (Array.isArray(docs[DOC]?.textos) ? docs[DOC].textos.filter((x: Texto) => x && x.id) : []);
/** Cartões para revisar hoje (os atrasados também). */
export const paraHoje = (docs: Docs) => { const h = key(today()); return cardsDe(docs).filter((c) => !c.d || c.d <= h); };
/** "Aprendido" = já passou pela caixa de 14 dias. */
export const aprendidos = (docs: Docs) => cardsDe(docs).filter((c) => c.n >= 4).length;

const norm = (s: string) => s.trim().toLowerCase();

/** Adiciona cartões (ignora os que já existem com a mesma palavra). Devolve quantos entraram. */
export function addCards(l: { f: string; v: string; ex?: string }[]) {
  const { get, set } = useStore.getState();
  const atual: Card[] = Array.isArray(get(DOC, 'cards')) ? get(DOC, 'cards') : [];
  const tem = new Set(atual.map((c) => norm(c.f)));
  const h = key(today());
  const novos: Card[] = [];
  l.forEach((x) => {
    const f = String(x.f || '').trim(), v = String(x.v || '').trim();
    if (!f || !v || tem.has(norm(f))) return;
    tem.add(norm(f));
    novos.push({ id: uid('c'), f, v, ex: String(x.ex || '').trim() || undefined, n: 0, d: h, criado: h });
  });
  if (novos.length) set(DOC, 'cards', [...atual, ...novos]);
  return novos.length;
}
export const jaTem = (docs: Docs, f: string) => cardsDe(docs).some((c) => norm(c.f) === norm(f));

export type Nota = 'errei' | 'dificil' | 'acertei';
export function responder(id: string, nota: Nota) {
  const { get, set } = useStore.getState();
  const l: Card[] = Array.isArray(get(DOC, 'cards')) ? get(DOC, 'cards') : [];
  const i = l.findIndex((c) => c && c.id === id);
  if (i < 0) return;
  const c = l[i];
  const n = nota === 'acertei' ? Math.min(DIAS.length - 1, (c.n || 0) + 1) : nota === 'errei' ? 0 : Math.max(1, c.n || 0);
  const dias = nota === 'acertei' ? DIAS[n] : nota === 'dificil' ? 1 : 0;
  set(DOC, `cards.${i}`, { ...c, n, d: key(addDays(today(), dias)), ok: (c.ok || 0) + (nota === 'errei' ? 0 : 1), erros: (c.erros || 0) + (nota === 'errei' ? 1 : 0) });
}
export function removerCard(id: string) {
  const { get, remove } = useStore.getState();
  const l: Card[] = get(DOC, 'cards') || [];
  const i = l.findIndex((c) => c && c.id === id);
  if (i >= 0) remove(DOC, 'cards', i);
}

export function salvarTexto(t: Omit<Texto, 'id' | 'criado'>) {
  const id = uid('x');
  useStore.getState().push(DOC, 'textos', { ...t, id, criado: key(today()) });
  return id;
}
export function removerTexto(id: string) {
  const { get, remove } = useStore.getState();
  const l: Texto[] = get(DOC, 'textos') || [];
  const i = l.findIndex((x) => x && x.id === id);
  if (i >= 0) remove(DOC, 'textos', i);
}
export function atualizarTexto(id: string, campo: keyof Texto, valor: unknown) {
  const { get, set } = useStore.getState();
  const l: Texto[] = get(DOC, 'textos') || [];
  const i = l.findIndex((x) => x && x.id === id);
  if (i >= 0) set(DOC, `textos.${i}.${campo}`, valor);
}

/** A frase do texto onde a palavra aparece (para traduzir no sentido certo). */
export function fraseCom(texto: string, palavra: string) {
  const frases = texto.split(/(?<=[.!?])\s+/);
  return frases.find((f) => f.toLowerCase().includes(palavra.toLowerCase())) || '';
}
