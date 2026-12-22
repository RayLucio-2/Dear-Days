import { View } from 'react-native';
import { useStore } from '@/lib/store';
import { addMonths, fromKey, key, MESES, today } from '@/lib/dates';
import { Btn, Cabecalho, FRASE_PAG, IconBtn } from './ui';

/** Título do mês com setas. Mudar o mês leva a data selecionada para o dia 1. */
export function MonthNav({ eyebrow }: { eyebrow: string }) {
  const cur = useStore((s) => s.cur);
  const setCur = useStore((s) => s.setCur);
  const d = fromKey(cur);
  const t = today();
  const same = d.getFullYear() === t.getFullYear() && d.getMonth() === t.getMonth();
  const titulo = eyebrow === 'Mês' ? MESES[d.getMonth()] : eyebrow;
  return (
    <Cabecalho titulo={titulo} frase={eyebrow === 'Mês' ? FRASE_PAG['Mês'] : undefined} linha={`${MESES[d.getMonth()]} de ${d.getFullYear()}`}
      direita={(
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <IconBtn icon="chevron-back" label="Mês anterior" onPress={() => setCur(key(addMonths(d, -1)))} />
          {!same ? <Btn kind="soft" title="Hoje" onPress={() => setCur(key(t))} style={{ minHeight: 34, paddingHorizontal: 12 }} /> : null}
          <IconBtn icon="chevron-forward" label="Próximo mês" onPress={() => setCur(key(addMonths(d, 1)))} />
        </View>
      )} />
  );
}
