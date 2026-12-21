import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { restante, useTimer } from '@/lib/timer';
import { Mostrador } from './Mostrador';
import { success } from '@/lib/actions';
import { Btn, Row } from './ui';
import { C, F } from '@/lib/theme';


const fmt = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export function TimerDisc({ color, size = 230, hint }: { color: string; size?: number; hint?: string }) {
  const run = useTimer((t) => t.run);
  const { more, stop, pause, resume } = useTimer.getState();
  const [now, setNow] = useState(() => Date.now());
  const warned = useRef(false);

  useEffect(() => {
    if (!run || run.pausedAt) return;
    warned.current = false;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [run]);

  const left = run ? restante(run, now) : 0;
  const over = !!run && left <= 0;
  useEffect(() => {
    if (over && !warned.current) { warned.current = true; success(); }
  }, [over]);

  if (!run) return null;

  return (
    <View style={st.wrap} accessibilityLabel={over ? 'Tempo acabou' : `Faltam ${fmt(left)}`} accessibilityLiveRegion="polite">
      <Mostrador size={size} cor={color} minutos={left / 60000} />
      <Text style={st.time}>{over ? 'pronto' : fmt(left)}</Text>
      <Text style={st.msg}>{over ? 'Você começou, isso é o mais difícil. Quer continuar?' : hint || run.label}</Text>
      <Row style={{ gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
        {over ? <Btn title="Mais 5 min" icon="add" onPress={() => more(5)} color={color} /> : (
          <>
            <Btn kind="soft" title={run.pausedAt ? 'Continuar' : 'Pausar'} icon={run.pausedAt ? 'play' : 'pause'} onPress={() => (run.pausedAt ? resume() : pause())} color={color} />
            <Btn kind="soft" title="+5 min" onPress={() => more(5)} color={C.ink} />
          </>
        )}
        <Btn kind="soft" title={over ? 'Parar por aqui' : 'Parar'} icon="stop-outline" onPress={stop} color={C.ink} />
      </Row>
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 10, paddingVertical: 8 },
  time: { fontFamily: F.bodySemi, fontSize: 22, color: C.ink, fontVariant: ['tabular-nums'] },
  msg: { fontFamily: F.body, fontSize: 14, color: C.muted, textAlign: 'center' },
});
