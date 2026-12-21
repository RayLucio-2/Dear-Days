import { useMemo } from 'react';
import { GestureResponderEvent, Platform, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Text as SvgText } from 'react-native-svg';
import { C, F } from '@/lib/theme';

/** No navegador: arrastar não seleciona os números nem rola a página. */
const SEM_SELECAO: any = Platform.OS === 'web' ? { userSelect: 'none', touchAction: 'none', cursor: 'pointer' } : null;

/**
 * Mostrador de 60 minutos: o disco colorido mostra o tempo que falta e vai encolhendo
 * no sentido anti-horário até sumir no zero. Com onDefinir, dá para arrastar o dedo para escolher o tempo.
 * Mais de 60 minutos: o disco fica cheio até faltar menos de uma hora.
 */
export function Mostrador({ size, cor, minutos, onDefinir, numeros = true }: {
  size: number; cor: string; minutos: number; onDefinir?: (min: number) => void; numeros?: boolean;
}) {
  const c = size / 2;
  const rDisco = c * (numeros ? 0.66 : 0.94);
  const rTick = c * (numeros ? 0.76 : 0.98);
  const rNum = c * 0.9;
  const m = Math.max(0, Math.min(60, minutos));
  const ang = (min: number) => (-min / 60) * 2 * Math.PI; // anti-horário a partir do topo
  const pt = (min: number, r: number) => ({ x: c + r * Math.sin(ang(min)), y: c - r * Math.cos(ang(min)) });

  const setor = useMemo(() => {
    if (m <= 0.001 || m >= 59.999) return null;
    const p = pt(m, rDisco);
    return `M ${c} ${c} L ${c} ${c - rDisco} A ${rDisco} ${rDisco} 0 ${m > 30 ? 1 : 0} 0 ${p.x} ${p.y} Z`;
  }, [m, c, rDisco]); // eslint-disable-line react-hooks/exhaustive-deps

  // arrastar para escolher os minutos (o desenho não recebe toques, então a posição é sempre relativa ao mostrador)
  const minutoEm = (x: number, y: number) => {
    const a = Math.atan2(x - c, -(y - c)); // horário a partir do topo, -π..π
    let v = Math.round((((-a / (2 * Math.PI)) * 60) % 60 + 60) % 60);
    if (v === 0 && minutos > 30) v = 60;
    return v;
  };
  const toque = (e: GestureResponderEvent) => onDefinir?.(minutoEm(e.nativeEvent.locationX, e.nativeEvent.locationY));
  const gestos = onDefinir ? {
    onStartShouldSetResponder: () => true,
    onMoveShouldSetResponder: () => true,
    onResponderTerminationRequest: () => false,
    onResponderGrant: toque,
    onResponderMove: toque,
  } : {};

  const ponta = pt(m, rDisco * 0.98);
  return (
    <View style={[{ width: size, height: size }, SEM_SELECAO]} {...gestos}
      accessibilityRole={onDefinir ? 'adjustable' : 'image'} accessibilityLabel={`${Math.ceil(minutos)} minutos`}
      accessibilityActions={onDefinir ? [{ name: 'increment' }, { name: 'decrement' }] : undefined}
      onAccessibilityAction={(e) => onDefinir?.(Math.max(1, Math.min(60, Math.round(minutos) + (e.nativeEvent.actionName === 'increment' ? 1 : -1))))}>
      <Svg width={size} height={size} pointerEvents="none">
        <Circle cx={c} cy={c} r={rDisco} fill={C.sand} />
        {m >= 59.999 ? <Circle cx={c} cy={c} r={rDisco} fill={cor} /> : setor ? <Path d={setor} fill={cor} /> : null}
        {numeros ? (
          <G>
            {Array.from({ length: 60 }, (_, k) => {
              const longo = k % 5 === 0;
              const a = pt(k, rTick), b = pt(k, rTick - c * (longo ? 0.07 : 0.035));
              return <Line key={k} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={longo ? C.ink : C.faint} strokeWidth={longo ? 2.2 : 1.2} strokeLinecap="round" />;
            })}
            {Array.from({ length: 12 }, (_, k) => {
              const p = pt(k * 5, rNum);
              return (
                <SvgText key={k} x={p.x} y={p.y + c * 0.045} fontSize={c * 0.13} fontFamily={F.bodySemi} fontWeight="600" fill={C.ink} textAnchor="middle">
                  {String(k * 5)}
                </SvgText>
              );
            })}
          </G>
        ) : null}
        {m > 0.001 && m < 59.999 ? <Line x1={c} y1={c} x2={ponta.x} y2={ponta.y} stroke={C.surface} strokeWidth={Math.max(2, c * 0.025)} strokeLinecap="round" /> : null}
        <Circle cx={c} cy={c} r={c * 0.075} fill={C.surface} stroke={C.line} strokeWidth={1} />
      </Svg>
    </View>
  );
}
