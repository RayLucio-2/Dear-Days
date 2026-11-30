/**
 * Princípios de "Hábitos Atômicos" aplicados aos hábitos e aos estudos:
 * identidade (cada vez que faz é um voto), quando e onde, empilhar, versão de 2 minutos,
 * nunca falhar duas vezes seguidas e recompensa imediata.
 */
import { addDays, key, mkey, today } from './dates';
import { Docs, habits } from './planner';

/** Valor marcado no dia: true = completo, 'm' = versão de 2 minutos. */
export type Marca = true | 'm' | undefined;
export const MINIMO = 'm';

export type HabitoPlano = {
  id: string; n: string; cor?: number; cat?: number;
  quem?: string; // "sou uma pessoa que ..."
  quando?: string; // HH:MM
  onde?: string;
  depois?: string; // id de outro hábito (empilhar)
  depoisT?: string; // ou um texto livre ("escovar os dentes")
  min2?: string; // versão de 2 minutos
  premio?: string; // recompensa logo depois
  criado?: string; // AAAA-MM-DD
};

export function marcaEm(docs: Docs, hid: string, d: Date): Marca {
  const v = docs['m-' + mkey(d)]?.hk?.[hid]?.[d.getDate()];
  return v === MINIMO ? 'm' : v ? true : undefined;
}

/** Ontem passou em branco e hoje ainda não: hora de não deixar virar dois dias. */
export function ontemNaoDeu(docs: Docs, h: HabitoPlano) {
  const hoje = today(), ontem = addDays(hoje, -1);
  if (marcaEm(docs, h.id, hoje) || marcaEm(docs, h.id, ontem)) return false;
  if (h.criado && h.criado >= key(ontem)) return false;
  // só faz sentido para quem já fez alguma vez nas últimas 3 semanas
  for (let i = 2; i < 21; i++) if (marcaEm(docs, h.id, addDays(hoje, -i))) return true;
  return false;
}

/** Texto do "depois de ..." */
export function depoisDe(docs: Docs, h: HabitoPlano) {
  if (h.depois) {
    const o = habits(docs).find((x: any) => x.id === h.depois);
    if (o) return o.n as string;
  }
  return h.depoisT || '';
}

/** Hábitos que vêm logo depois deste na pilha. */
export const proximosDaPilha = (docs: Docs, hid: string) => (habits(docs) as HabitoPlano[]).filter((x) => x.depois === hid);

/** Votos do mês: cada hábito feito (inteiro ou em 2 minutos) e cada sessão de estudo. */
export function votosDoMes(docs: Docs, mes = today()) {
  let v = 0;
  const hk = docs['m-' + mkey(mes)]?.hk || {};
  Object.values(hk).forEach((dias: any) => Object.values(dias || {}).forEach((x) => { if (x) v++; }));
  const n = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
  for (let i = 1; i <= n; i++) {
    const l = docs['d-' + key(new Date(mes.getFullYear(), mes.getMonth(), i))]?.est;
    if (Array.isArray(l)) v += l.filter(Boolean).length;
    const lei = docs['d-' + key(new Date(mes.getFullYear(), mes.getMonth(), i))]?.lei;
    if (Array.isArray(lei)) v += lei.filter(Boolean).length;
  }
  return v;
}

export const IDENTIDADES = [
  'se movimenta', 'cuida do próprio corpo', 'lê todos os dias', 'aprende algo novo', 'cuida da mente',
  'termina o que começa', 'cuida da casa', 'cuida do dinheiro',
];
