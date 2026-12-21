import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useStore } from '@/lib/store';
import { key, today } from '@/lib/dates';
import { monthColor } from '@/lib/planner';
import { restante, useTimer } from '@/lib/timer';
import { success, tap } from '@/lib/actions';
import { Mostrador } from '@/components/Mostrador';
import { H1, Row, Screen, T } from '@/components/ui';
import { C, F, R } from '@/lib/theme';

const PRESETS = [5, 10, 15, 20, 25, 30, 45, 60, 90];
const VERMELHO = '#D9434B';

/** 37 -> "37:00"; 75 min -> "1:15:00" */
function relogio(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}` : `${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}`;
}

/** Timer visual: o disco mostra quanto falta. Arraste no mostrador ou toque num tempo pronto. */
export default function TimerVisual() {
  const run = useTimer((t) => t.run);
  const { start, pause, resume, stop, more } = useTimer.getState();
  const cfg = useStore((s) => s.docs['t-cfg']?.app) || {};
  const { set } = useStore.getState();
  const [, strong] = monthColor(today());
  const cores = [VERMELHO, strong, C.accent, C.ok];
  const cor = cores[Number(cfg.timerCor ?? 0)] || VERMELHO;
  const [sel, setSel] = useState<number>(Number(cfg.timerMin) || 25);
  const [label, setLabel] = useState('');
  const [agora, setAgora] = useState(() => Date.now());
  const avisou = useRef(false);
  const { width } = useWindowDimensions();
  const tam = Math.min(width - 48, 400);

  useEffect(() => {
    if (!run || run.pausedAt) return;
    const t = setInterval(() => setAgora(Date.now()), 250);
    return () => clearInterval(t);
  }, [run]);

  const falta = run ? restante(run, agora) : sel * 60000;
  const acabou = !!run && falta <= 0;
  useEffect(() => {
    if (acabou && !avisou.current) { avisou.current = true; success(); }
    if (!acabou) avisou.current = false;
  }, [acabou]);

  function comecar(min = sel) {
    if (!min) return;
    set('t-cfg', 'app.timerMin', min);
    start({ label: label.trim() || 'Timer', day: key(today()), i: null, dur: min * 60000, livre: true });
    tap();
  }
  const escolher = (m: number) => { if (!run) setSel(Math.max(1, Math.min(180, m))); };

  return (
    <Screen>
      <H1 sub="Ver o tempo passando" color={strong}>Timer</H1>

      <View style={{ alignItems: 'center', marginTop: 4 }}>
        <Mostrador size={tam} cor={cor} minutos={falta / 60000} onDefinir={run ? undefined : (m) => escolher(m || 1)} />
        <View style={st.visor}>
          <Text style={st.visorT} accessibilityLiveRegion="polite">{acabou ? 'Tempo!' : relogio(falta)}</Text>
        </View>
        {run ? (
          <T muted style={{ marginTop: 6, textAlign: 'center' }}>
            {acabou ? 'Pronto. Quer mais um pouco ou uma pausa?' : run.pausedAt ? `Pausado · ${run.label}` : run.label}
          </T>
        ) : <T muted small style={{ marginTop: 6 }}>Arraste no mostrador ou escolha um tempo</T>}
      </View>

      {!run ? (
        <>
          <Row style={{ justifyContent: 'center', gap: 14, marginTop: 14 }}>
            <Pressable onPress={() => escolher(sel - 1)} style={st.mais} accessibilityLabel="Menos 1 minuto"><Ionicons name="remove" size={22} color={C.ink} /></Pressable>
            <Text style={st.sel}>{sel} min</Text>
            <Pressable onPress={() => escolher(sel + 1)} style={st.mais} accessibilityLabel="Mais 1 minuto"><Ionicons name="add" size={22} color={C.ink} /></Pressable>
          </Row>
          <View style={st.chips}>
            {PRESETS.map((m) => (
              <Pressable key={m} onPress={() => setSel(m)} style={[st.chip, sel === m && { backgroundColor: cor, borderColor: cor }]} accessibilityRole="button">
                <Text style={[st.chipT, sel === m && { color: '#fff' }]}>{m < 60 ? `${m} min` : m === 60 ? '1h' : '1h30'}</Text>
              </Pressable>
            ))}
          </View>
          <TextInput value={label} onChangeText={setLabel} placeholder="Para quê? (opcional, ex.: lavar a louça)" placeholderTextColor={C.placeholder} style={st.inp} accessibilityLabel="Nome do timer" />
          <Pressable onPress={() => comecar()} style={[st.play, { backgroundColor: cor }]} accessibilityRole="button" accessibilityLabel={`Começar ${sel} minutos`}>
            <Ionicons name="play" size={34} color="#fff" style={{ marginLeft: 4 }} />
          </Pressable>
        </>
      ) : (
        <>
          <Row style={{ justifyContent: 'center', gap: 22, marginTop: 18 }}>
            <Pressable onPress={stop} style={st.redondo} accessibilityRole="button" accessibilityLabel="Parar e zerar">
              <Ionicons name="refresh" size={24} color={C.ink} />
            </Pressable>
            {acabou ? (
              <Pressable onPress={() => more(5)} style={[st.play, { backgroundColor: cor, marginTop: 0 }]} accessibilityRole="button" accessibilityLabel="Mais 5 minutos">
                <Text style={st.playT}>+5</Text>
              </Pressable>
            ) : (
              <Pressable onPress={() => (run.pausedAt ? resume() : pause())} style={[st.play, { backgroundColor: cor, marginTop: 0 }]} accessibilityRole="button" accessibilityLabel={run.pausedAt ? 'Continuar' : 'Pausar'}>
                <Ionicons name={run.pausedAt ? 'play' : 'pause'} size={34} color="#fff" style={run.pausedAt ? { marginLeft: 4 } : undefined} />
              </Pressable>
            )}
            <Pressable onPress={() => more(acabou ? 1 : 5)} style={st.redondo} accessibilityRole="button" accessibilityLabel={acabou ? 'Mais 1 minuto' : 'Mais 5 minutos'}>
              <Text style={st.redT}>{acabou ? '+1' : '+5'}</Text>
            </Pressable>
          </Row>
          {acabou ? (
            <Pressable onPress={() => { stop(); setLabel('Pausa'); start({ label: 'Pausa', day: key(today()), i: null, dur: 5 * 60000, livre: true }); }} style={[st.chip, { alignSelf: 'center', marginTop: 16 }]} accessibilityRole="button">
              <Text style={st.chipT}>Fazer uma pausa de 5 min</Text>
            </Pressable>
          ) : null}
        </>
      )}

      <View style={{ marginTop: 26, alignItems: 'center', gap: 8 }}>
        <T muted small>Cor do disco</T>
        <Row style={{ gap: 12 }}>
          {cores.map((c, i) => (
            <Pressable key={i} onPress={() => set('t-cfg', 'app.timerCor', i)} accessibilityLabel={`Cor ${i + 1}`} accessibilityState={{ selected: cor === c }}
              style={[st.cor, { backgroundColor: c }, cor === c && { borderColor: C.ink }]} />
          ))}
        </Row>
        <T muted small style={{ textAlign: 'center', marginTop: 6, lineHeight: 18 }}>O timer continua contando se você trocar de tela. No celular, avisa quando o tempo acabar.</T>
      </View>
    </Screen>
  );
}

const st = StyleSheet.create({
  visor: { marginTop: 14, backgroundColor: C.surface, borderRadius: 999, paddingHorizontal: 34, paddingVertical: 10, minWidth: 180, alignItems: 'center' },
  visorT: { fontFamily: F.bodySemi, fontSize: 30, color: C.ink, fontVariant: ['tabular-nums'], letterSpacing: 1 },
  sel: { fontFamily: F.bodySemi, fontSize: 20, color: C.ink, minWidth: 90, textAlign: 'center', fontVariant: ['tabular-nums'] },
  mais: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center', backgroundColor: C.surface },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center', marginTop: 14 },
  chip: { borderWidth: 1, borderColor: C.line, borderRadius: 999, paddingHorizontal: 14, minHeight: 36, justifyContent: 'center', backgroundColor: C.surface },
  chipT: { fontFamily: F.bodyMed, fontSize: 13, color: C.ink },
  inp: { fontFamily: F.body, fontSize: 15, color: C.ink, borderWidth: 1, borderColor: C.line, borderRadius: R.sm, paddingHorizontal: 12, minHeight: 44, backgroundColor: C.surface, marginTop: 14 },
  play: { width: 76, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginTop: 18 },
  playT: { fontFamily: F.bodySemi, fontSize: 22, color: '#fff' },
  redondo: { width: 56, height: 56, borderRadius: 28, borderWidth: 1.5, borderColor: C.line, alignItems: 'center', justifyContent: 'center', backgroundColor: C.surface },
  redT: { fontFamily: F.bodySemi, fontSize: 16, color: C.ink },
  cor: { width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: 'transparent' },
});
