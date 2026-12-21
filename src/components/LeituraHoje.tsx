import { Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useStore } from '@/lib/store';
import { today } from '@/lib/dates';
import { diasSeguidos, livros, paginasEm, planoLeitura, statusDe } from '@/lib/leitura';
import { C, F, R } from '@/lib/theme';

/** Bloco do Início: páginas de hoje e o livro atual. */
export function LeituraHoje({ strong }: { strong: string }) {
  const docs = useStore((s) => s.docs);
  const ativo = useStore((s) => s.docs['t-leit']?.ativo);
  const lendo = livros(docs).filter((b) => statusDe(b) === 'lendo');
  const meta = Number(planoLeitura(docs).meta) || 10;
  const hoje = paginasEm(docs, today());
  const seg = diasSeguidos(docs);
  if (!lendo.length && !hoje) return null;
  const b = lendo[0];
  return (
    <Pressable onPress={() => router.navigate('/leitura')} accessibilityRole="button" style={st.card}>
      <View style={[st.ic, { backgroundColor: strong }]}><Ionicons name={ativo ? 'timer-outline' : 'book-outline'} size={20} color="#fff" /></View>
      <View style={{ flex: 1 }}>
        <Text style={st.t}>{ativo ? 'Lendo agora' : `${hoje} de ${meta} páginas hoje`}</Text>
        <Text style={st.s} numberOfLines={1}>{b ? `${b.t}${b.pt ? `, página ${b.pa || 0} de ${b.pt}` : ''}` : ''}{seg ? ` · ${seg} dia${seg > 1 ? 's' : ''} seguido${seg > 1 ? 's' : ''}` : ''}</Text>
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
