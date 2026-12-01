/**
 * O "jogo" do Dear Days: sequência de dias, XP, nível, jardim do mês, selos, desafio e surpresa do dia.
 * Tudo é calculado a partir do que você já registra (nada novo para preencher), menos:
 * d-*.desafio (desafio do dia feito), d-*.fechado / nota / bom / comeca (Fechar o dia), d-*.surpresa (surpresa aberta).
 */
import { addDays, key, mkey, today } from './dates';
import { Docs, habits, getPath } from './planner';
import { materias, discsDe, MateriaPlus } from './estudos';
import { livros, statusDe } from './leitura';

const arr = (x: any) => (Array.isArray(x) ? x : []);
const dd = (docs: Docs, d: Date) => docs['d-' + key(d)] || {};

/** Minutos de estudo, páginas lidas, tarefas feitas e hábitos marcados num dia. */
export function resumoDia(docs: Docs, d: Date) {
  const x = dd(docs, d);
  const estMin = arr(x.est).reduce((a: number, s: any) => a + (Number(s?.min) || 0), 0);
  const pags = arr(x.lei).reduce((a: number, s: any) => a + (Number(s?.pg) || 0), 0);
  const tarefas = arr(x.tl).filter((t: any) => t?.t && t.ok).length + arr(x.metas).filter((t: any) => t?.t && t.ok).length;
  const m = docs['m-' + mkey(d)];
  const habs = habits(docs).filter((h) => !!getPath(m, `hk.${h.id}.${d.getDate()}`)).length;
  const agua = Number(x.water) || 0;
  const ativo = !!(x.mood || x.fechado || x.desafio || estMin || pags || tarefas || habs || agua);
  return { estMin, pags, tarefas, habs, agua, ativo, mood: Number(x.mood) || 0, fechado: !!x.fechado, desafio: !!x.desafio, bom: String(x.bom || '') };
}

/** Dias seguidos aparecendo. Se hoje ainda não teve nada, conta até ontem (a sequência não quebra antes do dia acabar). */
export function sequencia(docs: Docs) {
  const t = today();
  let d = resumoDia(docs, t).ativo ? t : addDays(t, -1);
  let n = 0;
  while (n < 1000 && resumoDia(docs, d).ativo) { n++; d = addDays(d, -1); }
  let rec = 0, cur = 0;
  for (let i = 365; i >= 0; i--) {
    if (resumoDia(docs, addDays(t, -i)).ativo) { cur++; rec = Math.max(rec, cur); } else cur = 0;
  }
  return { dias: n, recorde: Math.max(rec, n), hojeFeito: resumoDia(docs, t).ativo };
}

/** XP: aparecer 10, cada 10 min de estudo 5, cada 5 páginas 5, tarefa 5, hábito 5, fechar o dia 20, desafio 50. */
export function xpDia(r: ReturnType<typeof resumoDia>) {
  if (!r.ativo) return 0;
  return 10 + Math.floor(r.estMin / 10) * 5 + Math.floor(r.pags / 5) * 5 + r.tarefas * 5 + r.habs * 5 + (r.fechado ? 20 : 0) + (r.desafio ? 50 : 0);
}

export const NIVEIS: [number, string, string][] = [
  [0, 'Semente', '🌰'], [100, 'Broto', '🌱'], [300, 'Folhinha', '🍃'], [600, 'Constante', '🌿'], [1000, 'Raiz forte', '🌳'],
  [1600, 'Florescendo', '🌷'], [2400, 'Jardineira', '🌻'], [3500, 'Floresta', '🌲'], [5000, 'Lenda do Dear Days', '🏆'],
];

export function nivel(docs: Docs) {
  const t = today();
  let xp = 0, xpHoje = 0;
  for (let i = 0; i < 400; i++) {
    const v = xpDia(resumoDia(docs, addDays(t, -i)));
    xp += v;
    if (i === 0) xpHoje = v;
  }
  let n = 0;
  while (n + 1 < NIVEIS.length && xp >= NIVEIS[n + 1][0]) n++;
  const prox = NIVEIS[n + 1];
  return { xp, xpHoje, n: n + 1, nome: NIVEIS[n][1], emoji: NIVEIS[n][2], base: NIVEIS[n][0], prox: prox ? prox[0] : null, proxNome: prox ? prox[1] : '', proxEmoji: prox ? prox[2] : '' };
}

/** Jardim do mês: 🌱 em cada dia que você apareceu, 🌷 a cada 7 dias seguidos. */
export function jardim(docs: Docs) {
  const t = today();
  const ini = new Date(t.getFullYear(), t.getMonth(), 1);
  const fim = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate();
  let seguidos = 0;
  // conta a sequência que já vinha do mês passado
  for (let d = addDays(ini, -1); resumoDia(docs, d).ativo && seguidos < 400; d = addDays(d, -1)) seguidos++;
  const dias: { d: number; e: string; hoje: boolean; futuro: boolean }[] = [];
  let brotos = 0, flores = 0;
  for (let i = 1; i <= fim; i++) {
    const dia = new Date(t.getFullYear(), t.getMonth(), i);
    const futuro = dia > t;
    const at = !futuro && resumoDia(docs, dia).ativo;
    seguidos = at ? seguidos + 1 : 0;
    const flor = at && seguidos % 7 === 0;
    if (at) { brotos++; if (flor) flores++; }
    dias.push({ d: i, e: at ? (flor ? '🌷' : '🌱') : '', hoje: i === t.getDate(), futuro });
  }
  const offset = ini.getDay();
  const faltamFlor = 7 - (sequencia(docs).dias % 7);
  return { dias, offset, brotos, flores, faltamFlor };
}

export const HUMOR_EMOJI = ['🤩', '😊', '😌', '😢', '😰', '😤'];
export const HUMOR_NOME = ['radiante', 'alegria', 'em paz', 'triste', 'ansiosa', 'irritada'];
export const HUMOR_MSG = [
  '🚀 Que energia! Bom dia para encarar o assunto mais difícil.',
  '🌼 Dia leve. Ótimo para avançar um assunto novo.',
  '🍵 Guarde esse momento: anote uma linha quando fechar o dia.',
  '🫂 Tudo bem não render muito hoje. A versão de 2 minutos já mantém o 🔥.',
  '🌬️ Respira. Que tal começar com só 10 minutos e ver como fica?',
  '📝 Escreva o que irritou e deixe ir. Depois, um passo pequeno.',
];

/** Próximo assunto a estudar: o primeiro não concluído da matéria com edital. */
export function proximoAssunto(docs: Docs) {
  for (const m of materias(docs) as MateriaPlus[]) {
    const ds = discsDe(m);
    let feitos = 0, total = 0;
    ds.forEach((d) => d.top.forEach((x) => { total++; if (x.ok) feitos++; }));
    for (const d of ds) {
      const tp = d.top.find((x) => !x.ok);
      if (tp) return { mat: m, disc: d.n, assunto: tp.t, feitos, total };
    }
  }
  const m = materias(docs)[0];
  return m ? { mat: m as MateriaPlus, disc: '', assunto: '', feitos: 0, total: 0 } : null;
}

export const DESAFIOS: [string, string][] = [
  ['🧠', 'Faça 10 questões sem olhar o resumo'],
  ['📖', 'Leia 10 páginas antes de dormir'],
  ['💧', 'Beba 8 copos de água hoje'],
  ['📵', 'Estude 25 minutos com o celular em outro cômodo'],
  ['🔁', 'Revise 3 assuntos que você já estudou'],
  ['👟', 'Caminhe 15 minutos'],
  ['🧹', 'Arrume a mesa antes de estudar'],
  ['✍️', 'Explique um assunto em voz alta, como se fosse aula'],
  ['🌙', 'Feche o dia antes das 22h'],
  ['🗂️', 'Esvazie a caixa de entrada'],
];
export const desafioDe = (d: Date) => DESAFIOS[(Math.floor(d.getTime() / 86400000) + 3) % DESAFIOS.length];

/** Selos: ganhos a partir do que você já fez. */
export function selos(docs: Docs) {
  const t = today();
  let estTot = 0, fechados = 0, desafios = 0, agua8 = false, pagsTot = 0;
  for (let i = 0; i < 400; i++) {
    const r = resumoDia(docs, addDays(t, -i));
    estTot += r.estMin; pagsTot += r.pags;
    if (r.fechado) fechados++;
    if (r.desafio) desafios++;
    if (r.agua >= 8) agua8 = true;
  }
  const seq = sequencia(docs);
  const livroLido = livros(docs).some((b) => statusDe(b) === 'lido');
  const l: [string, string, boolean, string][] = [
    ['🔥', '7 dias seguidos', seq.recorde >= 7, `recorde: ${seq.recorde}`],
    ['📚', '10h de estudo', estTot >= 600, `${Math.floor(estTot / 60)}h${String(estTot % 60).padStart(2, '0')}`],
    ['📖', 'Primeiro livro', livroLido, ''],
    ['🧠', 'Mente afiada', desafios >= 5, `${desafios} de 5 desafios`],
    ['🌙', 'Noites em paz', fechados >= 7, `${fechados} de 7 dias fechados`],
    ['💧', 'Hidratada', agua8, '8 copos num dia'],
    ['📄', '500 páginas', pagsTot >= 500, `${pagsTot} de 500`],
    ['🏆', '30 dias seguidos', seq.recorde >= 30, `recorde: ${seq.recorde}`],
  ];
  return l.map(([e, n, ok, info]) => ({ e, n, ok, info }));
}

/** Surpresa do dia: algo bom que você escreveu há uns 30 dias (ou outro dia antigo). */
export function surpresa(docs: Docs) {
  const t = today();
  for (const back of [30, 29, 31, 28, 32, 60, 90, 14, 7]) {
    const r = resumoDia(docs, addDays(t, -back));
    if (r.bom.trim()) return { txt: r.bom.trim(), quando: back };
  }
  const todos: { txt: string; quando: number }[] = [];
  for (let i = 3; i < 400; i++) { const r = resumoDia(docs, addDays(t, -i)); if (r.bom.trim()) todos.push({ txt: r.bom.trim(), quando: i }); }
  if (todos.length) return todos[t.getDate() % todos.length];
  return null;
}

export const FRASES = [
  'Constância vence intensidade. Um pouco hoje já conta. 🌱',
  'Você não precisa de motivação para começar, só de 2 minutos. ⏱️',
  'Cada dia que você aparece é um voto na pessoa que quer ser. 🗳️',
  'Feito é melhor que perfeito. ✨',
  'O seu eu do futuro vai agradecer por hoje. 💌',
];

/** Os últimos 7 dias (terminando hoje) e os 7 anteriores, para o resumo da semana. */
export function semana(docs: Docs) {
  const t = today();
  const dias = Array.from({ length: 7 }, (_, i) => addDays(t, i - 6)).map((d) => ({ d, ...resumoDia(docs, d) }));
  const antes = Array.from({ length: 7 }, (_, i) => resumoDia(docs, addDays(t, i - 13)));
  const soma = (l: any[], k: string) => l.reduce((a, x) => a + (x[k] || 0), 0);
  const hs = habits(docs).length;
  return {
    dias,
    ativos: dias.filter((x) => x.ativo).length, ativosAntes: antes.filter((x) => x.ativo).length,
    est: soma(dias, 'estMin'), estAntes: soma(antes, 'estMin'),
    pags: soma(dias, 'pags'),
    habPc: hs ? Math.round((soma(dias, 'habs') / (hs * 7)) * 100) : null,
    melhor: [...dias].reverse().find((x) => x.bom.trim()) || null,
  };
}
