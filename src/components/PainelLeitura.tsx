/**
 * Topo da página Leitura (estilo rosé): livro atual com capa desenhada,
 * biblioteca com abas, meta do ano e suas anotações favoritas.
 * Registrar páginas, sessões e planos continuam logo abaixo, na página.
 */
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useStore } from '@/lib/store';
import { today } from '@/lib/dates';
import { Livro, livros, paginasEm, planoLeitura, statusDe } from '@/lib/leitura';
import { useWide } from '@/lib/layout';
import { success } from '@/lib/actions';
import { C, DARK, F, R, SOMBRA } from '@/lib/theme';

const SALVIA = '#7E9470';
const CAPAS = ['#EBD3C4', '#D9E2D2', '#E5DCEF', '#F3DCDD', '#DCE5ED'];

/** Capa desenhada: cor suave com o título em serifa (o app não guarda foto da capa). */
function Capa({ b, i, w = 110 }: { b: Livro; i: number; w?: number }) {
  return (
    <View style={[st.capa, { width: w, height: w * 1.45, backgroundColor: CAPAS[i % CAPAS.length] }]}>
      <View style={st.lombada} />
      <Text style={[st.capaT, { fontSize: w * 0.15 }]} numberOfLines={4}>{b.t || 'Sem título'}</Text>
      {b.a ? <Text style={st.capaA} numberOfLines={1}>{b.a}</Text> : null}
    </View>
  );
}

function Cab({ icon, t }: { icon: any; t: string }) {
  return (
    <View style={st.cab}>
      <Ionicons name={icon} size={20} color={C.ink} />
      <Text style={st.cabT}>{t}</Text>
    </View>
  );
}

export function PainelLeitura({ forte }: { forte: string }) {
  const docs = useStore((s) => s.docs);
  const { set } = useStore.getState();
  const wide = useWide();
  const [aba, setAba] = useState<'quero' | 'lendo' | 'lido'>('lendo');
  const l = livros(docs);
  const lendo = l.filter((b) => statusDe(b) === 'lendo');
  const atual = lendo[0];
  const iAtual = atual ? l.indexOf(atual) : 0;
  const ano = today().getFullYear();
  const plano = planoLeitura(docs);
  const metaAno = Number(plano.metaAno) || 12;
  const lidosAno = l.filter((b) => statusDe(b) === 'lido' && String(b.e || '').startsWith(String(ano))).length;
  const hojePg = paginasEm(docs, today()), metaDia = Number(plano.meta) || 0;
  const notas = l.filter((b) => String(b.c || '').trim());
  const nota = notas.length ? notas[today().getDate() % notas.length] : null;
  const ativo = !!docs['t-leit']?.ativo;
  const contar = (s: string) => l.filter((b) => statusDe(b) === s).length;
  if (!l.length) return null;

  const pt = Number(atual?.pt) || 0, pa = Number(atual?.pa) || 0;
  const linha = (itens: React.ReactNode[]) => wide
    ? <View style={st.cols}>{itens.map((x, i) => <View key={i} style={{ flex: 1, minWidth: 0 }}>{x}</View>)}</View>
    : <>{itens.map((x, i) => <View key={i}>{x}</View>)}</>;

  return (
    <View>
      {linha([
        <View key="a" style={st.card}>
          <Cab icon="book-outline" t="Meu Livro Atual" />
          {atual ? (
            <View style={{ flexDirection: 'row', gap: 18, alignItems: 'center' }}>
              <Capa b={atual} i={iAtual} />
              <View style={{ flex: 1, minWidth: 0, gap: 6 }}>
                <Text style={st.titulo} numberOfLines={2}>{atual.t}</Text>
                {atual.a ? <Text style={st.muted}>{atual.a}</Text> : null}
                {pt ? (
                  <>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 }}>
                      <View style={[st.trilho, { flex: 1 }]}><View style={[st.enche, { width: `${Math.min(1, pa / pt) * 100}%` }]} /></View>
                      <Text style={st.muted}>{Math.round((pa / pt) * 100)}%</Text>
                    </View>
                    <Text style={st.muted}>{pa} de {pt} páginas</Text>
                  </>
                ) : <Text style={st.muted}>{pa ? `${pa} páginas lidas` : 'Coloque o total de páginas para ver o progresso.'}</Text>}
                {!ativo ? (
                  <Pressable onPress={() => { set('t-leit', 'ativo', { b: atual.id, ini: new Date().toISOString(), alvo: 15, pa0: pa }); success(); }} style={[st.btn, { backgroundColor: forte }]} accessibilityRole="button">
                    <Text style={st.btnT}>Continuar leitura</Text><Ionicons name="arrow-forward" size={15} color="#fff" />
                  </Pressable>
                ) : <Text style={[st.muted, { marginTop: 8 }]}>Leitura em andamento, logo acima.</Text>}
              </View>
            </View>
          ) : <Text style={st.muted}>Nenhum livro em andamento. Escolha um em “Quero ler” ou adicione um abaixo.</Text>}
        </View>,
        <View key="b" style={st.card}>
          <Cab icon="library-outline" t="Minha Biblioteca" />
          <View style={st.abas}>
            {([['quero', 'Quero ler'], ['lendo', 'Lendo'], ['lido', 'Concluídos']] as const).map(([k, n]) => (
              <Pressable key={k} onPress={() => setAba(k)} accessibilityRole="tab" accessibilityState={{ selected: aba === k }} style={[st.aba, aba === k && st.abaOn]}>
                <Text style={[st.abaT, aba === k && { fontFamily: F.bodySemi }]}>{n} ({contar(k)})</Text>
              </Pressable>
            ))}
          </View>
          {l.filter((b) => statusDe(b) === aba).slice(0, 5).map((b, i) => (
            <View key={b.id ?? i} style={st.item}>
              <Ionicons name={aba === 'lido' ? 'checkmark-circle' : aba === 'lendo' ? 'book-outline' : 'ellipse-outline'} size={20} color={aba === 'lido' ? SALVIA : C.faint} />
              <Text style={[st.t, { flex: 1 }]} numberOfLines={1}>{b.t || 'Sem título'}</Text>
              {aba === 'lido' && b.r ? <Text style={st.muted}>{'★'.repeat(b.r)}</Text> : null}
            </View>
          ))}
          {!contar(aba) ? <Text style={st.muted}>Nada aqui ainda.</Text> : null}
        </View>,
      ])}
      {linha([
        <View key="m" style={st.card}>
          <Cab icon="locate-outline" t="Minhas Metas de Leitura" />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={st.t}>Ler {metaAno} livros em {ano}</Text>
            <Text style={st.t}>{lidosAno}/{metaAno}</Text>
          </View>
          <View style={[st.trilho, { marginTop: 8 }]}><View style={[st.enche, { width: `${Math.min(1, lidosAno / metaAno) * 100}%` }]} /></View>
          {metaDia ? (
            <>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 }}>
                <Text style={st.t}>{metaDia} páginas por dia</Text>
                <Text style={st.t}>{hojePg}/{metaDia} hoje</Text>
              </View>
              <View style={[st.trilho, { marginTop: 8 }]}><View style={[st.enche, { width: `${Math.min(1, hojePg / metaDia) * 100}%`, backgroundColor: '#DDB48E' }]} /></View>
            </>
          ) : null}
        </View>,
        <View key="c" style={[st.card, { backgroundColor: DARK ? '#33262A' : '#FBEDE8' }]}>
          <Cab icon="chatbox-ellipses-outline" t="Minhas Anotações" />
          {nota ? (
            <>
              <Text style={st.nota} numberOfLines={4}>{String(nota.c).trim()}</Text>
              <Text style={[st.muted, { textAlign: 'center', marginTop: 6 }]}>— de “{nota.t}”</Text>
            </>
          ) : <Text style={[st.nota, { color: C.muted }]}>Guarde trechos e ideias no ícone de lápis de cada livro. Eles aparecem aqui.</Text>}
          <Ionicons name="heart-outline" size={22} color={C.ink} style={{ alignSelf: 'center', marginTop: 8 }} />
        </View>,
      ])}
    </View>
  );
}

const st = StyleSheet.create({
  cols: { flexDirection: 'row', gap: 18, alignItems: 'stretch' },
  card: { ...SOMBRA, backgroundColor: C.surface, borderRadius: R.lg, padding: 20, marginBottom: 16 },
  cab: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  cabT: { fontFamily: F.title, fontSize: 20, color: C.ink, flex: 1 },
  t: { fontFamily: F.body, fontSize: 14, color: C.ink },
  muted: { fontFamily: F.body, fontSize: 12, color: C.muted },
  titulo: { fontFamily: F.bodySemi, fontSize: 17, color: C.ink },
  trilho: { height: 8, borderRadius: 4, backgroundColor: DARK ? '#3A2F2B' : '#F1E5DE', overflow: 'hidden' },
  enche: { height: 8, borderRadius: 4, backgroundColor: SALVIA },
  capa: { borderRadius: 6, padding: 12, paddingLeft: 18, justifyContent: 'center', overflow: 'hidden', ...SOMBRA },
  lombada: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 7, backgroundColor: 'rgba(0,0,0,0.08)' },
  capaT: { fontFamily: F.title, color: '#3A2E2A', textAlign: 'center', lineHeight: 20 },
  capaA: { fontFamily: F.body, fontSize: 9, color: '#6B5A50', textAlign: 'center', marginTop: 8 },
  btn: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 18, minHeight: 40, marginTop: 10 },
  btnT: { fontFamily: F.bodyMed, fontSize: 14, color: '#fff' },
  abas: { flexDirection: 'row', gap: 6, marginBottom: 10, flexWrap: 'wrap' },
  aba: { borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6, backgroundColor: DARK ? '#2C2421' : '#F6EEE9' },
  abaOn: { backgroundColor: DARK ? '#3A2D29' : '#F1DCCF' },
  abaT: { fontFamily: F.body, fontSize: 12, color: C.ink },
  item: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 40, borderBottomWidth: 1, borderBottomColor: C.hair },
  nota: { fontFamily: F.titleItalic, fontSize: 18, color: C.ink, textAlign: 'center', lineHeight: 26 },
});
