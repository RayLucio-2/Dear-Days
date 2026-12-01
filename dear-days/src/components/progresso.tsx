import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Line, Path, Stop, Text as SvgText } from 'react-native-svg';
import Ionicons from '@expo/vector-icons/Ionicons';
import { C, F } from '@/lib/theme';

type Pt = { l: string; v: number | null };

/** Gráfico de linha com área, que "sobe" conforme você avança. */
export function Evolucao({ pts, cor, altura = 150, sufixo = '', max }: { pts: Pt[]; cor: string; altura?: number; sufixo?: string; max?: number }) {
  const [w, setW] = useState(0);
  const vals = pts.map((p) => p.v);
  const mx = max ?? Math.max(1, ...vals.filter((v): v is number => v != null));
  const padL = 4, padR = 8, padT = 22, padB = 22;
  const iw = Math.max(1, w - padL - padR), ih = altura - padT - padB;
  const x = (i: number) => padL + (pts.length > 1 ? (i / (pts.length - 1)) * iw : iw / 2);
  const y = (v: number) => padT + ih - (v / mx) * ih;
  const ok = pts.map((p, i) => ({ ...p, i })).filter((p) => p.v != null) as { l: string; v: number; i: number }[];
  const linha = ok.map((p, k) => `${k ? 'L' : 'M'}${x(p.i).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ');
  const area = ok.length ? `${linha} L${x(ok[ok.length - 1].i).toFixed(1)},${padT + ih} L${x(ok[0].i).toFixed(1)},${padT + ih} Z` : '';
  const ult = ok[ok.length - 1];
  const gid = 'g' + cor.replace('#', '');
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ height: altura }}
      accessibilityLabel={`Gráfico: de ${ok[0]?.v ?? 0}${sufixo} para ${ult?.v ?? 0}${sufixo}`}>
      {w ? (
        <Svg width={w} height={altura}>
          <Defs>
            <LinearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={cor} stopOpacity={0.35} />
              <Stop offset="1" stopColor={cor} stopOpacity={0.02} />
            </LinearGradient>
          </Defs>
          {[0.5, 1].map((f) => <Line key={f} x1={padL} x2={padL + iw} y1={y(mx * f)} y2={y(mx * f)} stroke={C.line} strokeDasharray="3 4" />)}
          <Line x1={padL} x2={padL + iw} y1={padT + ih} y2={padT + ih} stroke={C.line} />
          {area ? <Path d={area} fill={`url(#${gid})`} /> : null}
          {linha ? <Path d={linha} stroke={cor} strokeWidth={3} fill="none" strokeLinejoin="round" strokeLinecap="round" /> : null}
          {ult ? <Circle cx={x(ult.i)} cy={y(ult.v)} r={6} fill={cor} stroke={C.surface} strokeWidth={2} /> : null}
          {ult ? <SvgText x={Math.min(x(ult.i), padL + iw - 2)} y={y(ult.v) - 10} fontSize={13} fontWeight="600" fill={C.ink} textAnchor="end">{`${ult.v}${sufixo}`}</SvgText> : null}
          <SvgText x={padL} y={altura - 4} fontSize={10} fill={C.muted}>{pts[0]?.l}</SvgText>
          <SvgText x={padL + iw} y={altura - 4} fontSize={10} fill={C.muted} textAnchor="end">{pts[pts.length - 1]?.l}</SvgText>
        </Svg>
      ) : null}
    </View>
  );
}

/** Colunas por semana (ou por mês), com destaque na atual. */
export function Colunas({ pts, cor, vazia, altura = 120, fmt = (v: number) => String(v) }: { pts: Pt[]; cor: string; vazia: string; altura?: number; fmt?: (v: number) => string }) {
  const mx = Math.max(1, ...pts.map((p) => p.v || 0));
  return (
    <View>
      <View style={[st.cols, { height: altura }]}>
        {pts.map((p, i) => {
          const v = p.v || 0, ult = i === pts.length - 1;
          return (
            <View key={i} style={st.col}>
              {v ? <Text style={[st.colV, ult && { color: C.ink, fontFamily: F.bodySemi }]}>{fmt(v)}</Text> : null}
              <View style={[st.bar, { height: `${Math.max(v ? 4 : 2, (v / mx) * 78)}%`, backgroundColor: v ? (ult ? cor : cor + 'AA') : vazia }]} />
            </View>
          );
        })}
      </View>
      <View style={st.axis}>{pts.map((p, i) => <Text key={i} style={st.axT}>{pts.length > 8 ? p.l : i === 0 || i === pts.length - 1 || i % 2 === 0 ? p.l : ''}</Text>)}</View>
    </View>
  );
}

/** Anel de progresso com % no meio. */
export function Anel({ pc, cor, vazia, tam = 120, rotulo, valor }: { pc: number; cor: string; vazia: string; tam?: number; rotulo?: string; valor?: string }) {
  const r = tam / 2 - 9, c = 2 * Math.PI * r;
  return (
    <View style={{ width: tam, height: tam, alignItems: 'center', justifyContent: 'center' }} accessibilityLabel={`${Math.round(pc * 100)}%${rotulo ? ' ' + rotulo : ''}`}>
      <Svg width={tam} height={tam} style={{ position: 'absolute' }}>
        <Circle cx={tam / 2} cy={tam / 2} r={r} stroke={vazia} strokeWidth={12} fill="none" />
        <Circle cx={tam / 2} cy={tam / 2} r={r} stroke={cor} strokeWidth={12} fill="none" strokeLinecap="round"
          strokeDasharray={`${c * Math.min(1, pc)} ${c}`} transform={`rotate(-90 ${tam / 2} ${tam / 2})`} />
      </Svg>
      <Text style={[st.anelV, { fontSize: tam > 100 ? 28 : 20 }]}>{valor ?? `${Math.round(pc * 100)}%`}</Text>
      {rotulo ? <Text style={st.anelL}>{rotulo}</Text> : null}
    </View>
  );
}

/** Marcos de 25%, 50%, 75% e 100%: acendem conforme avança. */
export function Marcos({ pc, cor }: { pc: number; cor: string }) {
  const m = [[0.25, 'Começou bem'], [0.5, 'Metade!'], [0.75, 'Reta final'], [1, 'Concluído']] as const;
  return (
    <View style={st.marcos}>
      {m.map(([v, n]) => {
        const on = pc >= v;
        return (
          <View key={v} style={[st.marco, on && { backgroundColor: cor, borderColor: cor }]}>
            <Ionicons name={on ? (v === 1 ? 'trophy' : 'star') : 'lock-closed-outline'} size={14} color={on ? '#fff' : C.faint} />
            <Text style={[st.marcoT, on && { color: '#fff' }]}>{Math.round(v * 100)}% {n}</Text>
          </View>
        );
      })}
    </View>
  );
}

/** Frase de incentivo conforme o progresso. */
export function frase(pc: number, semana: number) {
  if (pc >= 1) return 'Conteúdo todo concluído! Agora é revisar e fazer questões.';
  if (semana > 0 && pc >= 0.75) return 'Reta final. Você já percorreu quase tudo.';
  if (pc >= 0.5) return 'Passou da metade. Olha o tamanho do caminho que você já fez.';
  if (semana > 0) return `Você concluiu ${semana} assunto${semana > 1 ? 's' : ''} esta semana. Cada um conta.`;
  if (pc > 0) return 'Um assunto por vez. O gráfico sobe com cada um que você marca.';
  return 'Cole os assuntos do edital e marque conforme for estudando. O gráfico sobe junto.';
}

const st = StyleSheet.create({
  cols: { flexDirection: 'row', alignItems: 'flex-end', gap: 6 },
  col: { flex: 1, height: '100%', justifyContent: 'flex-end', alignItems: 'center', gap: 3 },
  colV: { fontFamily: F.body, fontSize: 10, color: C.muted },
  bar: { width: '100%', borderRadius: 6 },
  axis: { flexDirection: 'row', gap: 6, marginTop: 4 },
  axT: { flex: 1, textAlign: 'center', fontFamily: F.body, fontSize: 9, color: C.muted },
  anelV: { fontFamily: F.title, color: C.ink },
  anelL: { fontFamily: F.body, fontSize: 11, color: C.muted, textAlign: 'center' },
  marcos: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  marco: { flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 1, borderColor: C.line, borderRadius: 999, paddingHorizontal: 10, minHeight: 30, backgroundColor: C.surface },
  marcoT: { fontFamily: F.bodyMed, fontSize: 12, color: C.muted },
});
