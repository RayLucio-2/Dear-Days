import Svg, { Path } from 'react-native-svg';

/** Flor de lótus em linha, a marca do Dear Days. */
export function Lotus({ size = 40, color = '#B07A57' }: { size?: number; color?: string }) {
  const w = 1.6;
  return (
    <Svg width={size} height={size * 0.75} viewBox="0 0 64 48" fill="none">
      {/* pétala do meio */}
      <Path d="M32 6 C24 16 24 30 32 40 C40 30 40 16 32 6 Z" stroke={color} strokeWidth={w} strokeLinejoin="round" />
      {/* pétalas do lado */}
      <Path d="M30 40 C20 36 14 26 15 14 C22 16 28 22 31 30" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M34 40 C44 36 50 26 49 14 C42 16 36 22 33 30" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
      {/* pétalas de fora */}
      <Path d="M28 41 C16 41 7 34 4 24 C11 23 18 26 23 31" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M36 41 C48 41 57 34 60 24 C53 23 46 26 41 31" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
