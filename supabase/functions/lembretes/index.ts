// Lembretes no navegador (site instalado na tela inicial), por notificação push.
//  GET  -> devolve a chave pública (o site usa para pedir permissão)
//  POST com header x-cron -> chamado a cada 5 minutos pelo pg_cron: envia o que está na hora
// Segredos: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, CRON_SECRET (e opcional VAPID_EMAIL)
import webpush from 'npm:web-push@3.6.7';
import { admin, cors, json } from '../_shared/asaas.ts';
import { agoraBR, addDiasBR, docsDe, doCron, fixasDoDia, kBR, minutos } from '../_shared/br.ts';

const PUB = Deno.env.get('VAPID_PUBLIC_KEY') ?? '';
const PRIV = Deno.env.get('VAPID_PRIVATE_KEY') ?? '';
const JANELA = 5; // minutos entre uma rodada e outra
const MAX_TAREFAS_DIA = 8;
const AGUA = [10, 13, 16, 19];

type Aviso = { id: string; title: string; body: string };

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: { ...cors, 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' } });
  if (req.method === 'GET') return json({ publicKey: PUB });
  if (!doCron(req)) return json({ erro: 'não autorizado' }, 401);
  if (!PUB || !PRIV) return json({ erro: 'faltam as chaves VAPID' }, 500);
  webpush.setVapidDetails('mailto:' + (Deno.env.get('VAPID_EMAIL') ?? 'contato@deardays.app'), PUB, PRIV);

  const db = admin();
  const { data: subs } = await db.from('push_subs').select('endpoint,user_id,sub');
  const porPessoa = new Map<string, any[]>();
  (subs ?? []).forEach((s: any) => porPessoa.set(s.user_id, [...(porPessoa.get(s.user_id) ?? []), s]));

  const agora = agoraBR();
  const hoje = kBR(agora);
  const minAgora = agora.getUTCHours() * 60 + agora.getUTCMinutes();
  const naHora = (m: number | null) => m != null && m <= minAgora && m > minAgora - JANELA;
  let enviados = 0;

  for (const [uid, lista] of porPessoa) {
<<<<<<< HEAD
    const docs = await docsDe(db, uid, ['t-cfg', 'd-' + hoje, 't-rot', 't-wish', 't-habs', 't-est', 't-leit', 'm-' + hoje.slice(0, 7), 'f-' + hoje.slice(0, 7)]);
=======
    const docs = await docsDe(db, uid, ['t-cfg', 'd-' + hoje, 't-rot', 't-wish', 't-habs', 't-est', 't-leit', 'm-' + hoje.slice(0, 7)]);
>>>>>>> 10c96717434241d43cfc92e2980b204ec3cd9a66
    const av = docs['t-cfg']?.app?.avisos ?? {};
    const doc = docs['d-' + hoje] ?? {};
    const avisos: Aviso[] = [];
    if (av.tarefas) {
      const l: { t: string; time: string; first?: string; id: string }[] = [];
      (Array.isArray(doc.tl) ? doc.tl : []).forEach((t: any, i: number) => { if (t?.t && t.time && !t.ok) l.push({ t: t.t, time: t.time, first: t.first, id: 't' + i }); });
      fixasDoDia(docs, agora).forEach((r: any) => { if (r.time && !doc.rd?.[r.id] && !doc.rs?.[r.id]) l.push({ t: r.t, time: r.time, id: 'r' + r.id }); });
      l.sort((a, b) => a.time.localeCompare(b.time)).slice(0, MAX_TAREFAS_DIA).forEach((x) => {
        if (naHora(minutos(x.time))) avisos.push({ id: `${hoje}-${x.id}-${x.time}`, title: x.t, body: x.first ? `Comece por: ${x.first}` : 'Está na hora. Um passo de cada vez.' });
      });
    }
    if (av.habitos) {
      const dia = agora.getUTCDate();
      const hk = docs['m-' + hoje.slice(0, 7)]?.hk || {};
      (Array.isArray(docs['t-habs']?.hl) ? docs['t-habs'].hl : []).forEach((h: any) => {
        if (!h?.id || !h.quando || hk[h.id]?.[dia]) return;
        if (naHora(minutos(h.quando))) avisos.push({ id: `${hoje}-h${h.id}`, title: String(h.n || 'Hábito'), body: h.min2 ? `Nem que seja 2 minutos: ${h.min2}.` : 'Cada vez que você faz é um voto.' });
      });
      const pl = docs['t-leit']?.plano;
      if (pl?.quando && !(Array.isArray(doc.lei) && doc.lei.length) && naHora(minutos(pl.quando)))
        avisos.push({ id: `${hoje}-leitura`, title: 'Hora da leitura', body: pl.min2 ? `Nem que seja 2 minutos: ${pl.min2}.` : 'Nem que seja 1 página. Cada uma conta.' });
      const est = Array.isArray(doc.est) ? doc.est : [];
      (Array.isArray(docs['t-est']?.mat) ? docs['t-est'].mat : []).forEach((m: any) => {
        if (!m?.id || !m.quando || est.some((s: any) => s?.m === m.id)) return;
        if (naHora(minutos(m.quando))) avisos.push({ id: `${hoje}-e${m.id}`, title: `Hora de estudar ${m.n}`, body: m.min2 ? `Comece com 2 minutos: ${m.min2}.` : 'Comece com 2 minutos. Depois você decide.' });
      });
    }
    if (av.agua) {
      const w = Number(doc.water || 0);
      AGUA.forEach((h, j) => {
        if (w < (j + 1) * 2 && naHora(h * 60)) avisos.push({ id: `${hoje}-agua${h}`, title: 'Um copo de água?', body: 'Pausa rápida para se hidratar.' });
      });
    }
<<<<<<< HEAD
    if (av.contas && naHora(9 * 60)) {
      const f = docs['f-' + hoje.slice(0, 7)] ?? {};
      const val = (s: unknown) => { let t = String(s ?? '').replace(/[^\d,.]/g, ''); if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.'); return parseFloat(t) || 0; };
      const reais = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
      const FIXAS = ['Aluguel', 'Condomínio', 'Água', 'Luz', 'Internet', 'Celular', 'Academia', 'Parcelas e financiamentos', 'Assinaturas', 'Outros'];
      FIXAS.forEach((n, i) => {
        const x = f.fix?.[i];
        if (val(x?.v) && !x?.ok && parseInt(x?.dia, 10) === agora.getUTCDate())
          avisos.push({ id: `${hoje}-conta${i}`, title: `${n} vence hoje`, body: `${reais(val(x.v))}. Se já pagou, marque em Finanças.` });
      });
      (Array.isArray(f.ox) ? f.ox : []).forEach((x: any, i: number) => {
        if (x && val(x.v) && !x.ok && x.d === hoje) avisos.push({ id: `${hoje}-ox${i}`, title: `${x.t || 'Despesa'} vence hoje`, body: `${reais(val(x.v))}. Se já pagou, marque em Finanças.` });
      });
    }
=======
>>>>>>> 10c96717434241d43cfc92e2980b204ec3cd9a66
    if (av.compras) {
      const l = docs['t-wish']?.l;
      (Array.isArray(l) ? l : []).forEach((x: any) => {
        if (!x?.id || !x.at) return;
        const em = new Date(new Date(x.at).getTime() + 864e5);
        const emBR = agoraBR(em.getTime());
        if (kBR(emBR) === hoje && naHora(emBR.getUTCHours() * 60 + emBR.getUTCMinutes()))
          avisos.push({ id: `wish-${x.id}`, title: 'Ainda quer comprar?', body: `${x.t}: já passaram 24 horas. Decida com calma.` });
      });
    }
    for (const a of avisos) {
      // não repete o mesmo aviso
      const { error } = await db.from('push_sent').insert({ id: `${uid}-${a.id}` });
      if (error) continue;
      for (const s of lista) {
        try {
          await webpush.sendNotification(s.sub, JSON.stringify({ title: a.title, body: a.body, url: '/dia' }));
          enviados++;
        } catch (e: any) {
          if (e?.statusCode === 404 || e?.statusCode === 410) await db.from('push_subs').delete().eq('endpoint', s.endpoint);
        }
      }
    }
  }
  // limpeza dos registros de envio antigos
  await db.from('push_sent').delete().lt('sent_at', kBR(addDiasBR(agora, -3)));
  return json({ ok: true, enviados });
});
