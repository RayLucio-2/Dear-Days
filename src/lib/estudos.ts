/**
 * Estudos com os princípios de "Hábitos Atômicos":
 * identidade, quando e onde, empilhar, começar com 2 minutos, nunca falhar duas vezes,
 * recompensa logo depois. E revisão espaçada (amanhã, em 7 e em 30 dias) para fixar o que estudou.
 */
import { addDays, fromKey, key, today } from './dates';
import { Docs, uid } from './planner';
import { useStore } from './store';

export type Materia = {
  id: string; n: string; cor?: number;
  quem?: string; quando?: string; onde?: string; depoisT?: string;
  min2?: string; premio?: string; meta?: number; // minutos por semana
  criado?: string;
};
<<<<<<< HEAD
/** d = disciplina e tp = assunto (ids de dentro da matéria), quando você escolhe. */
export type Sessao = { m: string; min: number; o?: string; d?: string; tp?: string };
export type Revisao = { id: string; m: string; t: string; d: string; n: number; ok?: boolean };
export type Ativo = { m: string; ini: string; alvo: number; d?: string; tp?: string };
/** O que foi estudado dentro da matéria (disciplina e assunto) e se o assunto terminou. */
export type Escolha = { d?: string; tp?: string; concluir?: boolean };
=======
export type Sessao = { m: string; min: number; o?: string };
export type Revisao = { id: string; m: string; t: string; d: string; n: number; ok?: boolean };
export type Ativo = { m: string; ini: string; alvo: number };
>>>>>>> 10c96717434241d43cfc92e2980b204ec3cd9a66

export const INTERVALOS = [1, 7, 30];

export const materias = (docs: Docs): Materia[] => (Array.isArray(docs['t-est']?.mat) ? docs['t-est'].mat.filter((x: Materia) => x && x.id) : []);
export const sessoesDia = (docs: Docs, d: Date): Sessao[] => (Array.isArray(docs['d-' + key(d)]?.est) ? docs['d-' + key(d)].est.filter(Boolean) : []);

/** Minutos de uma matéria (ou de todas) nos 7 dias até hoje. */
export function minutosSemana(docs: Docs, m?: string) {
  let t = 0;
  for (let i = 0; i < 7; i++) sessoesDia(docs, addDays(today(), -i)).forEach((s) => { if (!m || s.m === m) t += Number(s.min) || 0; });
  return t;
}
/** Estudou a matéria (ou qualquer uma) neste dia? */
export const estudouEm = (docs: Docs, d: Date, m?: string) => sessoesDia(docs, d).some((s) => !m || s.m === m);

/** Ontem não estudou e hoje ainda não: lembrar com carinho de não deixar virar dois dias. */
export function ontemSemEstudo(docs: Docs, mat: Materia) {
  const hoje = today(), ontem = addDays(hoje, -1);
  if (estudouEm(docs, hoje, mat.id) || estudouEm(docs, ontem, mat.id)) return false;
  if (mat.criado && mat.criado >= key(ontem)) return false;
  for (let i = 2; i < 21; i++) if (estudouEm(docs, addDays(hoje, -i), mat.id)) return true;
  return false;
}

export const revisoes = (docs: Docs): Revisao[] => (Array.isArray(docs['t-est']?.rev) ? docs['t-est'].rev.filter((x: Revisao) => x && x.id) : []);
export const revisoesHoje = (docs: Docs) => revisoes(docs).filter((r) => !r.ok && r.d <= key(today()));

<<<<<<< HEAD
/** "Disciplina: assunto" (ou só a disciplina) para mostrar e para as revisões. */
export function nomeEscolha(docs: Docs, m: string, e: Escolha) {
  const mat = materias(docs).find((x) => x.id === m) as MateriaPlus | undefined;
  const d = mat ? discsDe(mat).find((x) => x.id === e.d) : undefined;
  const t = d?.top.find((x) => x.id === e.tp);
  return d ? (t ? `${d.n}: ${t.t}` : d.n) : '';
}

/** Marca um assunto como concluído hoje (sem desmarcar se já estava). */
export function concluirAssunto(m: string, d: string, tp: string) {
  const { get, set } = useStore.getState();
  const l: MateriaPlus[] = Array.isArray(get('t-est', 'mat')) ? get('t-est', 'mat') : [];
  const mi = l.findIndex((x) => x && x.id === m);
  if (mi < 0) return;
  const ds = discsDe(l[mi]);
  set('t-est', `mat.${mi}.disc`, ds.map((x) => (x.id === d ? { ...x, top: x.top.map((y) => (y.id === tp && !y.ok ? { ...y, ok: key(today()) } : y)) } : x)));
}

/**
 * Guarda a sessão no dia e, se tiver o que revisar, agenda as revisões.
 * Com disciplina e assunto escolhidos, o nome deles vira o "o que estudou" e,
 * se o assunto terminou, ele fica marcado no progresso.
 */
export function salvarSessao(m: string, min: number, o: string, agendar: boolean, quando = today(), e: Escolha = {}) {
  const { push, get, set } = useStore.getState();
  const docs = useStore.getState().docs;
  const nome = nomeEscolha(docs, m, e);
  const obs = o.trim();
  const texto = nome ? (obs ? `${nome} (${obs})` : nome) : obs;
  push('d-' + key(quando), 'est', { m, min: Math.max(1, Math.round(min)), o: texto || undefined, d: e.d || undefined, tp: e.tp || undefined });
  if (e.concluir && e.d && e.tp) concluirAssunto(m, e.d, e.tp);
  if (agendar && texto) {
    const atual: Revisao[] = Array.isArray(get('t-est', 'rev')) ? get('t-est', 'rev') : [];
    const novas = INTERVALOS.map((dias, i) => ({ id: uid('v'), m, t: texto, d: key(addDays(quando, dias)), n: i + 1 }));
=======
/** Guarda a sessão no dia e, se tiver o que revisar, agenda as revisões. */
export function salvarSessao(m: string, min: number, o: string, agendar: boolean, quando = today()) {
  const { push, get, set } = useStore.getState();
  push('d-' + key(quando), 'est', { m, min: Math.max(1, Math.round(min)), o: o.trim() || undefined });
  if (agendar && o.trim()) {
    const atual: Revisao[] = Array.isArray(get('t-est', 'rev')) ? get('t-est', 'rev') : [];
    const novas = INTERVALOS.map((dias, i) => ({ id: uid('v'), m, t: o.trim(), d: key(addDays(quando, dias)), n: i + 1 }));
>>>>>>> 10c96717434241d43cfc92e2980b204ec3cd9a66
    // guarda só as últimas 300 revisões para não crescer para sempre
    set('t-est', 'rev', [...atual.filter((r) => !r.ok || r.d >= key(addDays(today(), -60))), ...novas].slice(-300));
  }
}

<<<<<<< HEAD
/** Minutos estudados de cada disciplina de uma matéria (desde sempre). */
export function minutosPorDisc(docs: Docs, m: string) {
  const out: Record<string, number> = {};
  Object.entries(docs).forEach(([id, doc]) => {
    if (!/^d-\d{4}-\d{2}-\d{2}$/.test(id) || !Array.isArray(doc?.est)) return;
    doc.est.forEach((x: Sessao) => { if (x && x.m === m && x.d) out[x.d] = (out[x.d] || 0) + (Number(x.min) || 0); });
  });
  return out;
}

=======
>>>>>>> 10c96717434241d43cfc92e2980b204ec3cd9a66
export const quandoBR = (iso: string) => {
  const d = fromKey(iso);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
};
export const SUGESTOES_MAT = ['Inglês', 'Faculdade', 'Concurso', 'Leitura', 'Curso online', 'Programação'];

/* ---------------- Progresso do conteúdo (ex.: edital de concurso) ---------------- */
export type Topico = { id: string; t: string; ok?: string }; // ok = dia em que concluiu (AAAA-MM-DD)
export type Disciplina = { id: string; n: string; top: Topico[] };
export type Questoes = { d: string; disc?: string; f: number; a: number };
export type MateriaPlus = Materia & { disc?: Disciplina[]; q?: Questoes[]; prova?: string };

export const discsDe = (m: MateriaPlus): Disciplina[] => (Array.isArray(m.disc) ? m.disc.filter((x) => x && x.id).map((x) => ({ ...x, top: Array.isArray(x.top) ? x.top.filter(Boolean) : [] })) : []);
export const questoesDe = (m: MateriaPlus): Questoes[] => (Array.isArray(m.q) ? m.q.filter(Boolean) : []);

export function progresso(m: MateriaPlus) {
  const ds = discsDe(m);
  const por = ds.map((d) => {
    const total = d.top.length, feitos = d.top.filter((t) => t.ok).length;
    return { id: d.id, n: d.n, total, feitos, pc: total ? feitos / total : 0 };
  });
  const total = por.reduce((a, x) => a + x.total, 0), feitos = por.reduce((a, x) => a + x.feitos, 0);
  return { total, feitos, pc: total ? feitos / total : 0, por };
}

/** Início da semana (segunda) de uma data. */
const segunda = (d: Date) => addDays(d, -((d.getDay() + 6) % 7));

/** Assuntos concluídos acumulados, semana a semana (para o gráfico de evolução). */
export function evolucao(m: MateriaPlus, semanas = 12) {
  const oks = discsDe(m).flatMap((d) => d.top.map((t) => t.ok).filter(Boolean) as string[]).sort();
  const fim = segunda(today());
  return Array.from({ length: semanas }, (_, i) => {
    const ini = addDays(fim, -7 * (semanas - 1 - i));
    const ate = key(addDays(ini, 6));
    return { l: `${String(ini.getDate()).padStart(2, '0')}/${String(ini.getMonth() + 1).padStart(2, '0')}`, v: oks.filter((o) => o <= ate).length };
  });
}

/** Minutos estudados por semana (de uma matéria ou de todas). */
export function minutosPorSemana(docs: Docs, m?: string, semanas = 8) {
  const fim = segunda(today());
  return Array.from({ length: semanas }, (_, i) => {
    const ini = addDays(fim, -7 * (semanas - 1 - i));
    let v = 0;
    for (let j = 0; j < 7; j++) sessoesDia(docs, addDays(ini, j)).forEach((s) => { if (!m || s.m === m) v += Number(s.min) || 0; });
    return { l: `${String(ini.getDate()).padStart(2, '0')}/${String(ini.getMonth() + 1).padStart(2, '0')}`, v };
  });
}

/** Questões: total, acertos e % (geral e por disciplina). */
export function resumoQuestoes(m: MateriaPlus) {
  const q = questoesDe(m);
  const f = q.reduce((a, x) => a + (Number(x.f) || 0), 0), a = q.reduce((s, x) => s + (Number(x.a) || 0), 0);
  const por = discsDe(m).map((d) => {
    const l = q.filter((x) => x.disc === d.id);
    const ff = l.reduce((s, x) => s + (Number(x.f) || 0), 0), aa = l.reduce((s, x) => s + (Number(x.a) || 0), 0);
    return { id: d.id, n: d.n, f: ff, a: aa, pc: ff ? aa / ff : 0 };
  }).filter((x) => x.f);
  return { f, a, pc: f ? a / f : 0, por };
}

/** % de acerto por semana (só semanas com questões). */
export function acertoPorSemana(m: MateriaPlus, semanas = 8) {
  const q = questoesDe(m);
  const fim = segunda(today());
  return Array.from({ length: semanas }, (_, i) => {
    const ini = addDays(fim, -7 * (semanas - 1 - i));
    const a0 = key(ini), a1 = key(addDays(ini, 6));
    const l = q.filter((x) => x.d >= a0 && x.d <= a1);
    const f = l.reduce((s, x) => s + (Number(x.f) || 0), 0), a = l.reduce((s, x) => s + (Number(x.a) || 0), 0);
    return { l: `${String(ini.getDate()).padStart(2, '0')}/${String(ini.getMonth() + 1).padStart(2, '0')}`, v: f ? Math.round((a / f) * 100) : null };
  });
}

/** Agenda revisões de um assunto concluído (amanhã, em 7 e em 30 dias). */
export function agendarRevisoes(m: string, t: string) {
  const { get, set } = useStore.getState();
  const atual: Revisao[] = Array.isArray(get('t-est', 'rev')) ? get('t-est', 'rev') : [];
  const novas = INTERVALOS.map((dias, i) => ({ id: uid('v'), m, t, d: key(addDays(today(), dias)), n: i + 1 }));
  set('t-est', 'rev', [...atual.filter((r) => !r.ok || r.d >= key(addDays(today(), -60))), ...novas].slice(-300));
}

/** Transforma um texto colado (um assunto por linha, ou "1.2 Assunto") em lista de assuntos. */
export function assuntosDoTexto(txt: string) {
  return txt.split(/\r?\n|;/).map((l) => l.replace(/^\s*([-•*]|\d+(\.\d+)*[.)-]?)\s*/, '').trim()).filter((l) => l.length > 1);
}
export const diasAte = (iso?: string) => (iso && /^\d{4}-\d{2}-\d{2}$/.test(iso) ? Math.ceil((fromKey(iso).getTime() - today().getTime()) / 864e5) : null);
