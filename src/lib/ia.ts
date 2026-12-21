/**
 * Ajuda do Gemini (pela função "ia" do Supabase; a chave nunca fica no app).
 *  quebrarTarefa: passos pequenos para uma tarefa travada
 *  organizarTexto: separa um texto solto em tarefas, gastos, entradas e notas
 * Nada é salvo sozinho: as telas mostram uma prévia e você escolhe o que entra.
 */
import { supabase } from './supabase';

export type Quebra = { primeiro: string; passos: string[]; minutos: number; frase: string };
export type ItemIA = { tipo: 'tarefa' | 'gasto' | 'entrada' | 'nota'; t: string; dia: string; hora: string; valor: number; cat: number };

async function chamar<T>(body: Record<string, unknown>): Promise<T> {
  const { data: s } = await supabase.auth.getSession();
  if (!s.session) throw new Error('Entre na sua conta para usar a ajuda do Gemini.');
  const { data, error } = await supabase.functions.invoke('ia', { body });
  if (error) {
    // a função manda { erro } com o motivo; tenta ler para mostrar
    const ctx = (error as { context?: Response }).context;
    const msg = ctx && typeof ctx.json === 'function' ? await ctx.json().then((j: any) => j?.erro).catch(() => '') : '';
    throw new Error(msg || 'A ajuda não respondeu agora. Confira a internet e tente de novo.');
  }
  if (data?.erro) throw new Error(data.erro);
  return data as T;
}

export const quebrarTarefa = (tarefa: string, detalhes?: string, energia?: number | null) =>
  chamar<Quebra>({ modo: 'quebrar', tarefa, detalhes: detalhes || '', energia: energia ?? undefined });

export const organizarTexto = (texto: string) => chamar<{ itens: ItemIA[] }>({ modo: 'organizar', texto }).then((r) => r.itens || []);
