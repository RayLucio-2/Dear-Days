// Ajuda do Gemini: quebrar uma tarefa em passos pequenos e organizar um texto solto.
// Segredos (Supabase > Edge Functions > Secrets):
//   GEMINI_API_KEY  chave do Google AI Studio (obrigatório)
//   GEMINI_MODEL    opcional. Padrão: gemini-flash-lite-latest (sempre o Flash-Lite mais novo)
// A chave fica só aqui no servidor. O app manda apenas o texto da tarefa ou da anotação.
import { cors, json, userFrom } from '../_shared/asaas.ts';

const MODELO = Deno.env.get('GEMINI_MODEL') || 'gemini-flash-lite-latest';
const CATS = ['Mercado', 'Lanches e cafés', 'Compras', 'Beleza e cuidados', 'Transporte e combustível', 'Lazer e passeios', 'Roupas', 'Farmácia', 'Imprevistos', 'Outros'];
const ENERGIA = ['baixa', 'média', 'alta'];

async function gemini(prompt: string, schema: unknown) {
  const chave = Deno.env.get('GEMINI_API_KEY');
  if (!chave) throw new Error('sem-chave');
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODELO}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': chave },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json', responseSchema: schema, temperature: 0.4 },
    }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error('Gemini', res.status, JSON.stringify(body));
    throw new Error(res.status === 429 ? 'limite' : 'gemini');
  }
  const txt = body?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? '').join('') ?? '';
  return JSON.parse(txt);
}

/** Data de hoje e dia da semana em Brasília, para o Gemini entender "amanhã" e "sexta". */
function hojeBR() {
  const agora = new Date();
  const dia = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(agora);
  const semana = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', weekday: 'long' }).format(agora);
  return { dia, semana };
}

const curto = (s: unknown, n: number) => String(s ?? '').trim().slice(0, n);

async function quebrar(b: Record<string, unknown>) {
  const tarefa = curto(b.tarefa, 300);
  if (!tarefa) return json({ erro: 'Escreva a tarefa primeiro.' }, 400);
  const detalhes = curto(b.detalhes, 600);
  const en = typeof b.energia === 'number' ? ENERGIA[b.energia] : '';
  const prompt = `Você ajuda uma pessoa que travou numa tarefa e precisa de passos bem pequenos para começar.
Tarefa: "${tarefa}"${detalhes ? `\nDetalhes: ${detalhes}` : ''}${en ? `\nEnergia de hoje: ${en}${en === 'baixa' ? ' (passos ainda menores e mais leves)' : ''}` : ''}

Responda em português do Brasil.
- "primeiro": o menor passo possível, que dá para fazer em 2 minutos (ex.: "abrir o notebook", "pegar a conta de luz").
- "passos": de 3 a 6 passos concretos, em ordem, cada um começando com verbo e com no máximo 8 palavras. Não repita o primeiro passo.
- "minutos": estimativa total realista em minutos.
- "frase": uma frase curta e gentil de incentivo, sem exagero e sem emoji.`;
  const r = await gemini(prompt, {
    type: 'OBJECT',
    properties: {
      primeiro: { type: 'STRING' },
      passos: { type: 'ARRAY', items: { type: 'STRING' } },
      minutos: { type: 'INTEGER' },
      frase: { type: 'STRING' },
    },
    required: ['primeiro', 'passos', 'minutos', 'frase'],
  });
  return json({
    primeiro: curto(r.primeiro, 120),
    passos: (Array.isArray(r.passos) ? r.passos : []).map((x: unknown) => curto(x, 120)).filter(Boolean).slice(0, 8),
    minutos: Math.max(0, Math.min(600, Number(r.minutos) || 0)),
    frase: curto(r.frase, 200),
  });
}

async function organizar(b: Record<string, unknown>) {
  const texto = curto(b.texto, 4000);
  if (!texto) return json({ erro: 'Escreva alguma coisa primeiro.' }, 400);
  const { dia, semana } = hojeBR();
  const prompt = `Hoje é ${semana}, ${dia} (fuso de Brasília). A pessoa despejou o que está na cabeça.
Separe em itens. Cada item é de um tipo:
- "tarefa": algo para fazer. "dia" em AAAA-MM-DD só se ela disse quando (hoje, amanhã, sexta, dia 10...), senão "". "hora" em HH:MM só se ela disse, senão "".
- "gasto": dinheiro que ela gastou, com "valor" em reais e "cat" o número da categoria: ${CATS.map((c, i) => `${i}=${c}`).join(', ')}. "dia" é hoje se ela não disse.
- "entrada": dinheiro que ela recebeu, com "valor" em reais. "dia" é hoje se ela não disse.
- "nota": ideia, lembrete solto ou algo que não é tarefa nem dinheiro.
"t" é um título curto, em português, começando com letra maiúscula, sem a data e sem o valor.
Não invente itens nem informações que ela não deu. Responda só com os itens.

Texto:
"""${texto}"""`;
  const r = await gemini(prompt, {
    type: 'OBJECT',
    properties: {
      itens: {
        type: 'ARRAY',
        items: {
          type: 'OBJECT',
          properties: {
            tipo: { type: 'STRING', enum: ['tarefa', 'gasto', 'entrada', 'nota'] },
            t: { type: 'STRING' },
            dia: { type: 'STRING' },
            hora: { type: 'STRING' },
            valor: { type: 'NUMBER' },
            cat: { type: 'INTEGER' },
          },
          required: ['tipo', 't'],
        },
      },
    },
    required: ['itens'],
  });
  const okDia = (s: unknown) => (/^\d{4}-\d{2}-\d{2}$/.test(String(s ?? '')) ? String(s) : '');
  const okHora = (s: unknown) => (/^([01]\d|2[0-3]):[0-5]\d$/.test(String(s ?? '')) ? String(s) : '');
  const itens = (Array.isArray(r.itens) ? r.itens : []).slice(0, 30).map((x: Record<string, unknown>) => {
    const tipo = ['tarefa', 'gasto', 'entrada', 'nota'].includes(String(x.tipo)) ? String(x.tipo) : 'nota';
    const valor = Math.max(0, Number(x.valor) || 0);
    const cat = Number.isInteger(x.cat) && Number(x.cat) >= 0 && Number(x.cat) < CATS.length ? Number(x.cat) : CATS.length - 1;
    // gasto ou entrada sem valor vira nota, para não lançar R$ 0
    const tipoFinal = (tipo === 'gasto' || tipo === 'entrada') && !valor ? 'nota' : tipo;
    return { tipo: tipoFinal, t: curto(x.t, 200), dia: okDia(x.dia) || ((tipoFinal === 'gasto' || tipoFinal === 'entrada') ? dia : ''), hora: okHora(x.hora), valor, cat };
  }).filter((x: { t: string }) => x.t);
  return json({ itens });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const user = await userFrom(req);
    if (!user) return json({ erro: 'Entre na sua conta para usar a ajuda.' }, 401);
    const b = await req.json().catch(() => ({}));
    if (b?.modo === 'quebrar') return await quebrar(b);
    if (b?.modo === 'organizar') return await organizar(b);
    return json({ erro: 'Pedido desconhecido.' }, 400);
  } catch (e) {
    const m = e instanceof Error ? e.message : '';
    console.error(e);
    if (m === 'sem-chave') return json({ erro: 'Falta cadastrar a GEMINI_API_KEY no Supabase.' }, 500);
    if (m === 'limite') return json({ erro: 'O Gemini pediu uma pausa (limite do plano grátis). Tente de novo em um minuto.' }, 429);
    return json({ erro: 'A ajuda não respondeu agora. Tente de novo.' }, 500);
  }
});
