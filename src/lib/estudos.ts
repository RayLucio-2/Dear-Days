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
export type Sessao = { m: string; min: number; o?: string };
export type Revisao = { id: string; m: string; t: string; d: string; n: number; ok?: boolean };
export type Ativo = { m: string; ini: string; alvo: number };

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

/** Guarda a sessão no dia e, se tiver o que revisar, agenda as revisões. */
export function salvarSessao(m: string, min: number, o: string, agendar: boolean, quando = today()) {
  const { push, get, set } = useStore.getState();
  push('d-' + key(quando), 'est', { m, min: Math.max(1, Math.round(min)), o: o.trim() || undefined });
  if (agendar && o.trim()) {
    const atual: Revisao[] = Array.isArray(get('t-est', 'rev')) ? get('t-est', 'rev') : [];
    const novas = INTERVALOS.map((dias, i) => ({ id: uid('v'), m, t: o.trim(), d: key(addDays(quando, dias)), n: i + 1 }));
    // guarda só as últimas 300 revisões para não crescer para sempre
    set('t-est', 'rev', [...atual.filter((r) => !r.ok || r.d >= key(addDays(today(), -60))), ...novas].slice(-300));
  }
}

export const quandoBR = (iso: string) => {
  const d = fromKey(iso);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
};
export const SUGESTOES_MAT = ['Inglês', 'Faculdade', 'Concurso', 'Leitura', 'Curso online', 'Programação'];
