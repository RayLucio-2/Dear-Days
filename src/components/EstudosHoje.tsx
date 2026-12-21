import { Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useStore } from '@/lib/store';
import { today } from '@/lib/dates';
import { materias, minutosSemana, revisoesHoje, sessoesDia } from '@/lib/estudos';
import { C, F, R } from '@/lib/theme';

/** Bloco do Início: quanto estudou e quantas revisões estão esperando. */
export function EstudosHoje({ strong }: { strong: string }) {
  const docs = useStore((s) => s.docs);
  const ativo = useStore((s) => s.docs['t-est']?.ativo);
  if (!materias(docs).length) return null;
  const hoje = sessoesDia(docs, today()).reduce((a, s) => a + (Number(s.min) || 0), 0);
  const sem = minutosSemana(docs);
  const rev = revisoesHoje(docs).length;
  return (
    <Pressable onPress={() => router.navigate('/estudos')} accessibilityRole="button" style={st.card}>
      <View style={[st.ic, { backgroundColor: strong }]}><Ionicons name={ativo ? 'timer-outline' : 'school-outline'} size={20} color="#fff" /></View>
      <View style={{ flex: 1 }}>
        <Text style={st.t}>{ativo ? 'Sessão de estudo em andamento' : hoje ? `${hoje} min de estudo hoje` : 'Ainda não estudou hoje'}</Text>
        <Text style={st.s}>{sem} min nos últimos 7 dias{rev ? ` · ${rev} revis${rev === 1 ? 'ão' : 'ões'} para hoje` : ''}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={C.faint} />
    </Pressable>
  );
}

const st = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.surface, borderRadius: R.lg, padding: 14, marginBottom: 14 },
  ic: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  t: { fontFamily: F.bodyMed, fontSize: 15, color: C.ink },
  s: { fontFamily: F.body, fontSize: 13, color: C.muted, marginTop: 2 },
});
