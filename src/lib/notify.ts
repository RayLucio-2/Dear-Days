/**
 * Avisos poucos e gentis, agendados no próprio aparelho (não precisa de servidor).
 * No app: notificações do celular. No navegador: chegam enquanto o Dear Days estiver aberto
 * (mesmo em outra aba ou minimizado). Para chegar com o site fechado, use o push do servidor (lib/push.ts).
 *
 * Ajustes em t-cfg.app.avisos: { tarefas, agua, compras } (desligados até a pessoa ligar).
 */
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
<<<<<<< HEAD
import { Docs, FIXAS, habits, rulesFor, Task } from './planner';
import { marcaEm } from './atomico';
import { estudouEm, materias } from './estudos';
import { leuEm, planoLeitura } from './leitura';
import { addDays, key, minutes, mkey, today } from './dates';
import { num } from './money';
=======
import { Docs, habits, rulesFor, Task } from './planner';
import { marcaEm } from './atomico';
import { estudouEm, materias } from './estudos';
import { leuEm, planoLeitura } from './leitura';
import { addDays, key, minutes, today } from './dates';
>>>>>>> 10c96717434241d43cfc92e2980b204ec3cd9a66

const WEB = Platform.OS === 'web';
const ON = !WEB;
let webTimers: ReturnType<typeof setTimeout>[] = [];
const webPerm = () => WEB && typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted';

function mostrarWeb(title: string, body: string) {
  const opts = { body, icon: '/icon-192.png', badge: '/icon-192.png', tag: title };
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistration().then((reg) => { if (reg) return reg.showNotification(title, opts); new Notification(title, opts); }).catch(() => { try { new Notification(title, opts); } catch {} });
  } else {
    try { new Notification(title, opts); } catch {}
  }
}
const CH = 'lembretes';
const MAX_TAREFAS_DIA = 8; // aviso demais vira ruído
const AGUA = [10, 13, 16, 19];

<<<<<<< HEAD
export type Avisos = { tarefas?: boolean; habitos?: boolean; agua?: boolean; compras?: boolean; contas?: boolean; resumo?: boolean };
=======
export type Avisos = { tarefas?: boolean; habitos?: boolean; agua?: boolean; compras?: boolean; resumo?: boolean };
>>>>>>> 10c96717434241d43cfc92e2980b204ec3cd9a66
export const avisosOf = (docs: Docs): Avisos => docs['t-cfg']?.app?.avisos || {};

let ready = false;
export async function initNotifications() {
  if (!ON || ready) return;
  ready = true;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
  });
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CH, {
      name: 'Lembretes do planner',
      importance: AndroidImportance.DEFAULT,
      vibrationPattern: [0, 120],
    }).catch(() => {});
  }
}

export async function askPermission(): Promise<boolean> {
  if (WEB) {
    if (typeof window === 'undefined' || !('Notification' in window)) return false;
    if (Notification.permission === 'granted') return true;
    return (await Notification.requestPermission()) === 'granted';
  }
  await initNotifications();
  const cur = await Notifications.getPermissionsAsync();
  if (cur.granted) return true;
  const r = await Notifications.requestPermissionsAsync();
  return r.granted;
}

async function at(identifier: string, title: string, body: string, date: Date) {
  const falta = date.getTime() - Date.now();
  if (falta <= 30000) return;
  if (WEB) {
    if (falta < 2 * 864e5) webTimers.push(setTimeout(() => mostrarWeb(title, body), falta));
    return;
  }
  await Notifications.scheduleNotificationAsync({
    identifier,
    content: { title, body },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId: CH },
  }).catch(() => {});
}

const withTime = (d: Date, hhmm: string) => {
  const m = minutes(hhmm);
  return m == null ? null : new Date(d.getFullYear(), d.getMonth(), d.getDate(), Math.floor(m / 60), m % 60);
};

<<<<<<< HEAD
/** Contas fixas e outras despesas que vencem no dia e ainda não foram pagas. */
export function contasDoDia(docs: Docs, d: Date) {
  const f = docs['f-' + mkey(d)] || {};
  const out: { t: string; v: string }[] = [];
  const brl = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  FIXAS.forEach((n, i) => {
    const x = f.fix?.[i];
    if (num(x?.v) && !x?.ok && parseInt(x?.dia, 10) === d.getDate()) out.push({ t: n, v: brl(num(x.v)) });
  });
  (Array.isArray(f.ox) ? f.ox : []).forEach((x: any) => { if (x && num(x.v) && !x.ok && x.d === key(d)) out.push({ t: x.t || 'Despesa', v: brl(num(x.v)) }); });
  return out;
}

=======
>>>>>>> 10c96717434241d43cfc92e2980b204ec3cd9a66
/** Refaz os avisos de hoje e amanhã a partir dos dados. Os do cronômetro ficam de fora. */
export async function syncNotifications(docs: Docs) {
  const av = avisosOf(docs);
  let granted = false;
  if (WEB) {
    webTimers.forEach(clearTimeout);
    webTimers = [];
    granted = webPerm();
  } else {
    const perm = await Notifications.getPermissionsAsync().catch(() => null);
    const old = await Notifications.getAllScheduledNotificationsAsync().catch(() => []);
    await Promise.all(old.filter((n) => n.identifier.startsWith('plan-')).map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier).catch(() => {})));
    granted = !!perm?.granted;
  }
<<<<<<< HEAD
  if (!granted || (!av.tarefas && !av.habitos && !av.agua && !av.compras && !av.contas)) return;
=======
  if (!granted || (!av.tarefas && !av.habitos && !av.agua && !av.compras)) return;
>>>>>>> 10c96717434241d43cfc92e2980b204ec3cd9a66
  await initNotifications();

  for (const d of [today(), addDays(today(), 1)]) {
    const k = key(d);
    const doc = docs['d-' + k] || {};
    if (av.tarefas) {
      const list: { t: string; time: string; first?: string; id: string }[] = [];
      (Array.isArray(doc.tl) ? doc.tl : []).forEach((t: Task, i: number) => {
        if (t?.t && t.time && !t.ok) list.push({ t: t.t, time: t.time, first: t.first, id: `t${i}` });
      });
      rulesFor(docs, d).forEach((r) => {
        if (r.time && !doc.rd?.[r.id] && !doc.rs?.[r.id]) list.push({ t: r.t, time: r.time, id: 'r' + r.id });
      });
      list.sort((a, b) => a.time.localeCompare(b.time)).slice(0, MAX_TAREFAS_DIA).forEach((x) => {
        const when = withTime(d, x.time);
        if (when) at(`plan-${k}-${x.id}`, x.t, x.first ? `Comece por: ${x.first}` : 'Está na hora. Um passo de cada vez.', when);
      });
    }
    if (av.habitos) {
      habits(docs).forEach((h: any) => {
        if (!h.quando || marcaEm(docs, h.id, d)) return;
        const when = withTime(d, h.quando);
        if (when) at(`plan-${k}-h${h.id}`, h.quem ? `Hora de ${String(h.n).toLowerCase()}` : String(h.n), h.min2 ? `Nem que seja 2 minutos: ${h.min2}.` : 'Cada vez que você faz é um voto.', when);
      });
      const pl = planoLeitura(docs);
      if (pl.quando && !leuEm(docs, d)) {
        const when = withTime(d, pl.quando);
        if (when) at(`plan-${k}-leitura`, 'Hora da leitura', pl.min2 ? `Nem que seja 2 minutos: ${pl.min2}.` : 'Nem que seja 1 página. Cada uma conta.', when);
      }
      materias(docs).forEach((m) => {
        if (!m.quando || estudouEm(docs, d, m.id)) return;
        const when = withTime(d, m.quando);
        if (when) at(`plan-${k}-e${m.id}`, `Hora de estudar ${m.n}`, m.min2 ? `Comece com 2 minutos: ${m.min2}.` : 'Comece com 2 minutos. Depois você decide.', when);
      });
    }
<<<<<<< HEAD
    if (av.contas) {
      contasDoDia(docs, d).forEach((c, j) => at(`plan-${k}-conta${j}`, `${c.t} vence hoje`, `${c.v}. Se já pagou, marque em Finanças.`, new Date(d.getFullYear(), d.getMonth(), d.getDate(), 9, 0)));
    }
=======
>>>>>>> 10c96717434241d43cfc92e2980b204ec3cd9a66
    if (av.agua) {
      const w = Number(doc.water || 0);
      AGUA.forEach((h, j) => {
        if (k === key(today()) && w >= (j + 1) * 2) return; // já bebeu o bastante até aqui
        at(`plan-${k}-agua${h}`, 'Um copo de água?', 'Pausa rápida para se hidratar.', new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, 0));
      });
    }
  }

  if (av.compras) {
    const l = docs['t-wish']?.l;
    (Array.isArray(l) ? l : []).forEach((x: any) => {
      if (!x?.id || !x.at) return;
      at(`plan-wish-${x.id}`, 'Ainda quer comprar?', `${x.t}: já passaram 24 horas. Decida com calma.`, new Date(new Date(x.at).getTime() + 864e5));
    });
  }
}

/* ---------- cronômetro ---------- */
export function scheduleTimerAlert(label: string, ms: number) {
  if (!ON) return;
  Notifications.cancelScheduledNotificationAsync('timer').catch(() => {});
  Notifications.getPermissionsAsync().then((p) => {
    if (!p.granted) return;
    at('timer', 'Tempo! ' + label, 'Quer continuar mais um pouco ou parar aqui?', new Date(Date.now() + ms));
  }).catch(() => {});
}
export function cancelTimerAlert() {
  if (!ON) return;
  Notifications.cancelScheduledNotificationAsync('timer').catch(() => {});
}
