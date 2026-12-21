/** Atalhos de finanças: lançar gasto e entrada com um toque e listar o que falta pagar. */
import { useStore } from './store';
<<<<<<< HEAD
import { addMonths, daysInMonth, key, mkey, today } from './dates';
import { num, toBR } from './money';
import { Docs, finSums, FIXAS, parcOf, parcTotal, oxList, uid, VARIA } from './planner';
=======
import { key, mkey } from './dates';
import { num, toBR } from './money';
import { Docs, FIXAS, parcOf, oxList, VARIA } from './planner';
>>>>>>> 10c96717434241d43cfc92e2980b204ec3cd9a66

/** Soma o gasto na categoria do mês (o resumo continua igual) e guarda no histórico (gl). */
export function addGasto(dia: Date, valor: number, cat: number, desc: string) {
  const { get, set, push } = useStore.getState();
  const id = 'f-' + mkey(dia);
  const atual = num(get(id, `var.${cat}.v`));
  set(id, `var.${cat}.v`, toBR(atual + valor));
  push(id, 'gl', { d: key(dia), t: desc.trim() || VARIA[cat], v: toBR(valor), c: cat, tipo: 'gasto' });
}

/** Coloca a entrada na primeira linha livre de Entradas (ou soma na última). */
export function addEntrada(dia: Date, valor: number, desc: string) {
  const { get, set, push } = useStore.getState();
  const id = 'f-' + mkey(dia);
  const inc = get(id, 'inc') || {};
  let i = [0, 1, 2, 3, 4, 5].find((k) => !num(inc?.[k]?.v) && !String(inc?.[k]?.t ?? '').trim());
  if (i === undefined) {
    i = 5;
    set(id, `inc.5.v`, toBR(num(inc?.[5]?.v) + valor));
    if (!String(inc?.[5]?.t ?? '').includes('outras')) set(id, 'inc.5.t', `${inc?.[5]?.t || 'Entradas'} e outras`);
  } else {
    set(id, `inc.${i}.t`, desc.trim() || 'Entrada');
    set(id, `inc.${i}.v`, toBR(valor));
  }
  push(id, 'gl', { d: key(dia), t: desc.trim() || 'Entrada', v: toBR(valor), tipo: 'entrada' });
}

<<<<<<< HEAD
/** dia = dia do vencimento no mês (só nas contas fixas e outras despesas com data). */
export type Pendente = { k: string; t: string; sub: string; v: number; doc: string; path: string; dia?: number };
=======
export type Pendente = { k: string; t: string; sub: string; v: number; doc: string; path: string };
>>>>>>> 10c96717434241d43cfc92e2980b204ec3cd9a66

/** Contas do mês ainda não marcadas como pagas: fixas, parcelas e outras despesas. */
export function pendentes(docs: Docs, d: Date): Pendente[] {
  const id = 'f-' + mkey(d);
  const f = docs[id] || {};
  const out: Pendente[] = [];
  FIXAS.forEach((n, i) => {
    const v = num(f.fix?.[i]?.v);
<<<<<<< HEAD
    const dia = parseInt(f.fix?.[i]?.dia, 10) || undefined;
    if (v && !f.fix?.[i]?.ok) out.push({ k: 'fix' + i, t: n, sub: dia ? `vence dia ${dia}` : 'conta fixa', v, doc: id, path: `fix.${i}.ok`, dia });
=======
    if (v && !f.fix?.[i]?.ok) out.push({ k: 'fix' + i, t: n, sub: 'conta fixa', v, doc: id, path: `fix.${i}.ok` });
>>>>>>> 10c96717434241d43cfc92e2980b204ec3cd9a66
  });
  parcOf(docs, d).forEach((x) => {
    if (!f.pp?.[x.id]) out.push({ k: 'pc' + x.id, t: x.d || 'Parcela', sub: `parcela ${x.k} de ${x.n}`, v: num(x.v), doc: id, path: `pp.${x.id}` });
  });
  oxList(docs, d).forEach((x, i) => {
<<<<<<< HEAD
    if (x && num(x.v) && !x.ok) out.push({ k: 'ox' + i, t: x.t || 'Despesa', sub: x.d ? `dia ${String(x.d).slice(8, 10)}/${String(x.d).slice(5, 7)}` : 'outra despesa', v: num(x.v), doc: id, path: `ox.${i}.ok`, dia: x.d && String(x.d).slice(0, 7) === mkey(d) ? Number(String(x.d).slice(8, 10)) : undefined });
  });
  // as que vencem primeiro vêm antes; sem data ficam no fim
  return out.sort((a, b) => (a.dia ?? 99) - (b.dia ?? 99));
=======
    if (x && num(x.v) && !x.ok) out.push({ k: 'ox' + i, t: x.t || 'Despesa', sub: x.d ? `dia ${String(x.d).slice(8, 10)}/${String(x.d).slice(5, 7)}` : 'outra despesa', v: num(x.v), doc: id, path: `ox.${i}.ok` });
  });
  return out;
>>>>>>> 10c96717434241d43cfc92e2980b204ec3cd9a66
}

/** Histórico de lançamentos rápidos do mês (mais novo primeiro). */
export function historico(docs: Docs, d: Date) {
  const l = docs['f-' + mkey(d)]?.gl;
  return (Array.isArray(l) ? l : []).filter(Boolean).slice().reverse() as { d: string; t: string; v: string; c?: number; tipo: 'gasto' | 'entrada' }[];
}
<<<<<<< HEAD

/** Apaga um lançamento rápido (índice na lista original gl) e tira o valor do resumo do mês. */
export function removerLancamento(d: Date, i: number) {
  const { get, set, remove } = useStore.getState();
  const id = 'f-' + mkey(d);
  const x = (get(id, 'gl') || [])[i];
  if (!x) return;
  const v = num(x.v);
  if (x.tipo === 'gasto' && typeof x.c === 'number') {
    set(id, `var.${x.c}.v`, toBR(Math.max(0, num(get(id, `var.${x.c}.v`)) - v)));
  } else if (x.tipo === 'entrada') {
    const inc = get(id, 'inc') || {};
    const k = [0, 1, 2, 3, 4, 5].find((j) => String(inc?.[j]?.t ?? '') === String(x.t) && num(inc?.[j]?.v) === v);
    if (k !== undefined) { set(id, `inc.${k}.v`, ''); set(id, `inc.${k}.t`, ''); }
    else set(id, 'inc.5.v', toBR(Math.max(0, num(inc?.[5]?.v) - v)));
  }
  remove(id, 'gl', i);
}

/* ---------------- Orçamento por categoria ---------------- */
/** Limites por categoria de despesa variável (valem para todos os meses). t-fin.orc = { [cat]: "300,00" } */
export const limites = (docs: Docs): Record<number, number> => {
  const o = docs['t-fin']?.orc || {};
  const out: Record<number, number> = {};
  VARIA.forEach((_, i) => { const v = num(o[i]); if (v) out[i] = v; });
  return out;
};
export function orcamento(docs: Docs, d: Date) {
  const f = docs['f-' + mkey(d)] || {};
  const lim = limites(docs);
  return VARIA.map((n, i) => ({ i, n, gasto: num(f.var?.[i]?.v), lim: lim[i] || 0 }))
    .filter((x) => x.lim || x.gasto)
    .map((x) => ({ ...x, pc: x.lim ? x.gasto / x.lim : 0, resta: x.lim - x.gasto }));
}
/** Quanto ainda pode gastar na categoria neste mês (null = sem limite). */
export function restaNaCategoria(docs: Docs, d: Date, cat: number) {
  const lim = limites(docs)[cat];
  if (!lim) return null;
  return lim - num(docs['f-' + mkey(d)]?.var?.[cat]?.v);
}
/** Parte do mês que já passou (para dizer se o ritmo de gasto está bom). */
export function partDoMes(d: Date) {
  const h = today();
  if (mkey(h) !== mkey(d)) return mkey(d) < mkey(h) ? 1 : 0;
  return h.getDate() / daysInMonth(d);
}

/* ---------------- Contas que repetem ---------------- */
/** O mês ainda está vazio (sem entradas e sem contas fixas)? */
export function mesVazio(docs: Docs, d: Date) {
  const f = docs['f-' + mkey(d)] || {};
  const temInc = [0, 1, 2, 3, 4, 5].some((i) => num(f.inc?.[i]?.v) || String(f.inc?.[i]?.t ?? '').trim());
  const temFix = FIXAS.some((_, i) => num(f.fix?.[i]?.v));
  return !temInc && !temFix;
}
/** Mês anterior que tem entradas ou contas fixas (procura até 6 meses para trás). */
export function mesBase(docs: Docs, d: Date) {
  for (let k = 1; k <= 6; k++) {
    const m = addMonths(d, -k);
    if (!mesVazio(docs, m)) return m;
  }
  return null;
}
/** Copia entradas e contas fixas (valor e dia de vencimento) de um mês para outro. Nada vem marcado como pago. */
export function copiarMes(docs: Docs, de: Date, para: Date) {
  const { set } = useStore.getState();
  const a = docs['f-' + mkey(de)] || {};
  const id = 'f-' + mkey(para);
  FIXAS.forEach((_, i) => {
    const v = a.fix?.[i]?.v, dia = a.fix?.[i]?.dia;
    if (num(v)) set(id, `fix.${i}.v`, v);
    if (dia) set(id, `fix.${i}.dia`, dia);
  });
  [0, 1, 2, 3, 4, 5].forEach((i) => {
    const t = a.inc?.[i]?.t, v = a.inc?.[i]?.v;
    if (String(t ?? '').trim() || num(v)) { set(id, `inc.${i}.t`, t || ''); set(id, `inc.${i}.v`, v || ''); }
  });
  if (a.goal?.what) set(id, 'goal.what', a.goal.what);
  if (a.goal?.v) set(id, 'goal.v', a.goal.v);
  if (a.goal?.month) set(id, 'goal.month', a.goal.month);
  set(id, 'copiado', mkey(de));
}

/* ---------------- Para onde foi o dinheiro ---------------- */
export type Fatia = { k: string; n: string; v: number; antes: number };
/** Gastos do mês por categoria, comparados com o mês anterior. */
export function paraOndeFoi(docs: Docs, d: Date): { fatias: Fatia[]; total: number; totalAntes: number } {
  const ant = addMonths(d, -1);
  const um = (m: Date) => {
    const f = docs['f-' + mkey(m)] || {};
    const out: Record<string, { n: string; v: number }> = {};
    const add = (k: string, n: string, v: number) => { if (!v) return; out[k] = { n, v: (out[k]?.v || 0) + v }; };
    VARIA.forEach((n, i) => add('v' + i, n, num(f.var?.[i]?.v)));
    add('fix', 'Contas fixas', FIXAS.reduce((t, _, i) => t + num(f.fix?.[i]?.v), 0));
    add('parc', 'Parcelas', parcTotal(docs, m));
    oxList(docs, m).forEach((x) => { const c = String(x?.c || '').trim(); add('ox:' + (c.toLowerCase() || '-'), c || 'Outras despesas', num(x?.v)); });
    return out;
  };
  const agora = um(d), antes = um(ant);
  const ks = new Set([...Object.keys(agora), ...Object.keys(antes)]);
  const fatias = [...ks].map((k) => ({ k, n: agora[k]?.n || antes[k]?.n || '', v: agora[k]?.v || 0, antes: antes[k]?.v || 0 }))
    .filter((x) => x.v).sort((a, b) => b.v - a.v);
  return { fatias, total: finSums(docs, d).out, totalAntes: finSums(docs, ant).out };
}

/* ---------------- Caixinhas ---------------- */
/** Dinheiro guardado que vai somando mês a mês. t-cx.l = [{ id, n, meta, mov: [{ d, v }] }] (v negativo = retirada). */
export type Mov = { d: string; v: number };
export type Caixinha = { id: string; n: string; meta?: string; mov?: Mov[]; cor?: number };
export const caixinhas = (docs: Docs): Caixinha[] => (Array.isArray(docs['t-cx']?.l) ? docs['t-cx'].l.filter((x: Caixinha) => x && x.id) : []);
export const saldoCx = (c: Caixinha) => (Array.isArray(c.mov) ? c.mov : []).reduce((t, m) => t + (Number(m?.v) || 0), 0);
/** Quanto entrou (menos o que saiu) nas caixinhas em um mês. */
export const guardadoNoMes = (docs: Docs, d: Date) =>
  caixinhas(docs).reduce((t, c) => t + (Array.isArray(c.mov) ? c.mov : []).filter((m) => String(m?.d || '').startsWith(mkey(d))).reduce((s, m) => s + (Number(m.v) || 0), 0), 0);
export function novaCaixinha(n: string, meta: string) {
  useStore.getState().push('t-cx', 'l', { id: uid('cx'), n: n.trim(), meta: meta.trim(), mov: [] });
}
export function moverCx(id: string, v: number, dia = today()) {
  const { get, push } = useStore.getState();
  const l: Caixinha[] = get('t-cx', 'l') || [];
  const i = l.findIndex((x) => x && x.id === id);
  if (i < 0 || !v) return;
  push('t-cx', `l.${i}.mov`, { d: key(dia), v: Math.round(v * 100) / 100 });
}
/** Quantos meses faltam para bater a meta no ritmo médio dos últimos 3 meses. */
export function mesesParaMeta(c: Caixinha) {
  const meta = num(c.meta), saldo = saldoCx(c);
  if (!meta || saldo >= meta) return null;
  const desde = mkey(addMonths(today(), -2));
  const ritmo = (Array.isArray(c.mov) ? c.mov : []).filter((m) => String(m?.d || '').slice(0, 7) >= desde).reduce((t, m) => t + (Number(m.v) || 0), 0) / 3;
  if (ritmo <= 0) return null;
  return Math.ceil((meta - saldo) / ritmo);
}
=======
>>>>>>> 10c96717434241d43cfc92e2980b204ec3cd9a66
