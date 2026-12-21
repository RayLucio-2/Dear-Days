import { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { discsDe, Escolha, MateriaPlus } from '@/lib/estudos';
import { T } from './ui';
import { C, F, R } from '@/lib/theme';

/**
 * Escolhe a disciplina e o assunto que você estudou (do "Ver progresso" da matéria).
 * Os assuntos que faltam aparecem primeiro; os concluídos ficam escondidos até pedir.
 */
export function EscolherAssunto({ m, valor, onChange, forte, comConcluir = true }: {
  m: MateriaPlus; valor: Escolha; onChange: (e: Escolha) => void; forte: string; comConcluir?: boolean;
}) {
  const [verFeitos, setVerFeitos] = useState(false);
  const ds = discsDe(m);
  if (!ds.length) {
    return (
      <Pressable onPress={() => router.push({ pathname: '/estudo', params: { id: m.id } })} accessibilityRole="link" style={st.vazio}>
        <Ionicons name="information-circle-outline" size={16} color={C.muted} />
        <T muted small style={{ flex: 1 }}>Para escolher disciplina e assunto, cadastre-os em “Ver progresso”.</T>
      </Pressable>
    );
  }
  const d = ds.find((x) => x.id === valor.d);
  const falta = d ? d.top.filter((t) => !t.ok) : [];
  const feitos = d ? d.top.filter((t) => t.ok) : [];
  const topSel = d?.top.find((t) => t.id === valor.tp);

  const Chip = ({ on, txt, ok, onPress }: { on: boolean; txt: string; ok?: boolean; onPress: () => void }) => (
    <Pressable onPress={onPress} accessibilityRole="radio" accessibilityState={{ selected: on }} style={[st.chip, on && { backgroundColor: forte, borderColor: forte }]}>
      {ok ? <Ionicons name="checkmark" size={12} color={on ? '#fff' : C.muted} /> : null}
      <Text style={[st.chipT, on && { color: '#fff' }]} numberOfLines={2}>{txt}</Text>
    </Pressable>
  );

  return (
    <View style={{ gap: 6 }}>
      <Text style={st.lab}>Disciplina</Text>
      <View style={st.chips}>
        {ds.map((x) => <Chip key={x.id} on={x.id === valor.d} txt={x.n} onPress={() => onChange(x.id === valor.d ? {} : { d: x.id })} />)}
      </View>
      {d ? (
        <>
          <Text style={st.lab}>Assunto</Text>
          {d.top.length ? (
            <View style={st.chips}>
              {falta.map((t) => <Chip key={t.id} on={t.id === valor.tp} txt={t.t} onPress={() => onChange({ d: d.id, tp: t.id === valor.tp ? undefined : t.id })} />)}
              {verFeitos ? feitos.map((t) => <Chip key={t.id} ok on={t.id === valor.tp} txt={t.t} onPress={() => onChange({ d: d.id, tp: t.id === valor.tp ? undefined : t.id })} />) : null}
              {feitos.length && !verFeitos ? (
                <Pressable onPress={() => setVerFeitos(true)} style={[st.chip, { borderStyle: 'dashed' }]} accessibilityRole="button">
                  <Text style={st.chipT}>revisar um concluído ({feitos.length})</Text>
                </Pressable>
              ) : null}
            </View>
          ) : <T muted small>Essa disciplina ainda não tem assuntos. Dá para colar a lista em “Ver progresso”.</T>}
          {comConcluir && topSel && !topSel.ok ? (
            <View style={st.concluir}>
              <Switch value={!!valor.concluir} onValueChange={(v) => onChange({ ...valor, concluir: v })} trackColor={{ true: forte }} accessibilityLabel="Terminei esse assunto" />
              <T style={{ flex: 1, lineHeight: 19 }}>Terminei esse assunto (marca no progresso)</T>
            </View>
          ) : null}
        </>
      ) : null}
    </View>
  );
}

const st = StyleSheet.create({
  lab: { fontFamily: F.bodySemi, fontSize: 11, color: C.muted, textTransform: 'uppercase', letterSpacing: 1, marginTop: 4 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 4, borderWidth: 1, borderColor: C.line, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6, minHeight: 34, maxWidth: '100%', backgroundColor: C.surface },
  chipT: { fontFamily: F.body, fontSize: 13, color: C.ink, flexShrink: 1 },
  concluir: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 },
  vazio: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.glass, borderRadius: R.sm, padding: 10 },
});
