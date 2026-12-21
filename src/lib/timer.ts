/**
 * Cronômetro do "só 5 minutos", da estimativa da tarefa e do Timer visual.
 * Fica fora das telas para continuar contando quando você troca de aba,
 * e guarda no aparelho para não se perder se o app fechar.
 */
import { create } from 'zustand';
import { useStore } from './store';
import { cancelTimerAlert, scheduleTimerAlert } from './notify';

/** i = índice da tarefa no dia. livre = timer da tela Timer (sem tarefa). pausedAt = quando foi pausado. */
export type Running = { label: string; day: string; i: number | null; startAt: number; dur: number; pausedAt?: number; livre?: boolean };

const KEY = 'dd-timer';
const LS: Storage | undefined = (globalThis as any).localStorage;
const ler = (): Running | null => { try { const r = JSON.parse(LS?.getItem(KEY) || 'null'); return r && r.startAt && r.dur ? r : null; } catch { return null; } };
const gravar = (r: Running | null) => { try { if (r) LS?.setItem(KEY, JSON.stringify(r)); else LS?.removeItem(KEY); } catch {} };

/** Quanto já passou (parado no tempo enquanto estiver pausado). */
export const decorrido = (r: Running, agora = Date.now()) => (r.pausedAt ?? agora) - r.startAt;
/** Quanto falta (pode ficar negativo quando o tempo acaba). */
export const restante = (r: Running, agora = Date.now()) => r.dur - decorrido(r, agora);

type TimerState = {
  run: Running | null;
  start: (r: Omit<Running, 'startAt' | 'pausedAt'>) => void;
  more: (min: number) => void;
  pause: () => void;
  resume: () => void;
  /** Para e, se for uma tarefa, soma os minutos em "quanto levou". */
  stop: () => void;
};

export const useTimer = create<TimerState>((set, get) => {
  const salvar = (run: Running | null) => { gravar(run); set({ run }); };
  return {
    run: ler(),
    start(r) {
      const run = { ...r, startAt: Date.now() };
      salvar(run);
      scheduleTimerAlert(run.label, run.dur);
    },
    more(min) {
      const r = get().run;
      if (!r) return;
      // se o tempo já acabou, os minutos contam a partir de agora
      const dur = Math.max(r.dur, decorrido(r)) + min * 60000;
      salvar({ ...r, dur });
      if (!r.pausedAt) scheduleTimerAlert(r.label, dur - decorrido(r));
    },
    pause() {
      const r = get().run;
      if (!r || r.pausedAt) return;
      cancelTimerAlert();
      salvar({ ...r, pausedAt: Date.now() });
    },
    resume() {
      const r = get().run;
      if (!r || !r.pausedAt) return;
      const run = { ...r, startAt: r.startAt + (Date.now() - r.pausedAt), pausedAt: undefined };
      salvar(run);
      const falta = restante(run);
      if (falta > 0) scheduleTimerAlert(run.label, falta);
    },
    stop() {
      const r = get().run;
      if (!r) return;
      cancelTimerAlert();
      if (r.i != null) {
        const mins = Math.max(1, Math.round(decorrido(r) / 60000));
        const { get: g, set: s } = useStore.getState();
        const id = 'd-' + r.day;
        if (g(id, `tl.${r.i}`)) s(id, `tl.${r.i}.real`, Number(g(id, `tl.${r.i}.real`) || 0) + mins);
      }
      salvar(null);
    },
  };
});
