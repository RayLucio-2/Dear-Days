import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useStore } from '@/lib/store';
import { key, today } from '@/lib/dates';
import { success, tap } from '@/lib/actions';
import {
  FRASES, HUMOR_EMOJI, HUMOR_MSG, HUMOR_NOME, desafioDe, jardim, nivel, proximoAssunto, resumoDia, selos, sequencia, surpresa,
} from '@/lib/jogo';
import Ionicons from '@expo/vector-icons/Ionicons';
import { C, DARK, F, PASTEL, R, SOMBRA } from '@/lib/theme';
import { ICONE_DE, Selo, tomDe } from './ui';

const FOGO_BG = DARK ? '#3A2A1E' : '#FFF1E3';
const FOGO_TX = DARK ? '#F3C79B' : '#8A4B1F';
const horaAgora = () => new Date().getHours();
const agoraISO = () => new Date().toISOString();

/** 🔥 dias seguidos, ao lado do "Boa tarde". */
export function Fogo() {
  const docs = useStore((s) => s.docs);
  const seq = useMemo(() => sequencia(docs), [docs]);
  return (
    <Pressable onPress={() => router.push('/semana-resumo')} accessibilityRole="button" accessibilityLabel={`${seq.dias} dias seguidos. Ver sua semana`}
      style={[st.fogo, !seq.hojeFeito && seq.dias > 0 && { opacity: 0.75 }]}>
      <Text style={{ fontSize: 18 }}>{seq.dias ? '🔥' : '🌱'}</Text>
      <Text style={st.fogoN}>{seq.dias}</Text>
    </Pressable>
  );
}

/**
 * Cartões do "jogo" no Início, em duas partes:
 *  agora   humor, como o dia começa, próximo passo e desafio (o que fazer hoje)
 *  jornada nível, sequência, fechar o dia, semana, jardim, selos e surpresa (mais discreto, no fim)
 */
export function Jogo({ strong, soft, parte = 'agora' }: { strong: string; soft: string; parte?: 'agora' | 'jornada' }) {
  const docs = useStore((s) => s.docs);
  const set = useStore((s) => s.set);
  const t = today();
  const tk = key(t);
  const d = docs['d-' + tk] || {};
  const hoje = resumoDia(docs, t);
  const seq = useMemo(() => sequencia(docs), [docs]);
  const nv = useMemo(() => nivel(docs), [docs]);
  const jd = useMemo(() => jardim(docs), [docs]);
  const sl = useMemo(() => selos(docs), [docs]);
  const sp = useMemo(() => surpresa(docs), [docs]);
  const px = useMemo(() => proximoAssunto(docs), [docs]);
  const ativo = docs['t-est']?.ativo;
  const [, dTxt] = desafioDe(t);
  const h = horaAgora();
  const noite = h >= 18;
  const domingo = t.getDay() === 0;

  // semana (domingo a sábado) para a fileira de 🔥
  const semana = Array.from({ length: 7 }, (_, i) => new Date(t.getFullYear(), t.getMonth(), t.getDate() - t.getDay() + i));
  const mood = Number(d.mood) || 0;
  const pcNivel = nv.prox ? (nv.xp - nv.base) / (nv.prox - nv.base) : 1;

  const comecar = () => {
    if (!px) { router.navigate('/estudos'); return; }
    if (!ativo) { set('t-est', 'ativo', { m: px.mat.id, ini: agoraISO(), alvo: 25 }); success(); }
    router.navigate('/estudos');
  };

  return (
    <View>
      {parte === 'jornada' ? (<>
      {/* Nível e XP */}
      <Pressable onPress={() => router.push('/semana-resumo')} style={st.card} accessibilityRole="button" accessibilityLabel={`Nível ${nv.n}, ${nv.nome}`}>
        <View style={st.row}>
          <View style={[st.nivelIc, { backgroundColor: soft }]}><Text style={{ fontSize: 26 }}>{nv.emoji}</Text></View>
          <View style={{ flex: 1 }}>
            <Text style={st.muted}>Nível {nv.n}</Text>
            <Text style={st.h2}>{nv.nome}</Text>
          </View>
          <Text style={[st.xp, { color: strong }]}>{nv.prox ? `${nv.xp} / ${nv.prox} XP` : `${nv.xp} XP`}</Text>
        </View>
        <View style={st.track}><View style={[st.fill, { width: `${Math.min(100, pcNivel * 100)}%`, backgroundColor: strong }]} /></View>
        <Text style={st.muted}>
          {nv.prox ? <>Faltam {nv.prox - nv.xp} XP para {nv.proxEmoji} <Text style={{ fontFamily: F.bodySemi, color: C.ink }}>{nv.proxNome}</Text></> : 'Você chegou ao topo! 👑'}
          {nv.xpHoje ? `  ·  +${nv.xpHoje} hoje` : ''}
        </Text>
      </Pressable>

      {/* Sequência da semana */}
      <View style={st.card}>
        <View style={[st.row, { justifyContent: 'space-between' }]}>
          <Text style={st.t}>{seq.dias ? `🔥 ${seq.dias} dia${seq.dias > 1 ? 's' : ''} seguido${seq.dias > 1 ? 's' : ''}` : '🌱 Comece sua sequência hoje'}</Text>
          <Text style={st.muted}>🏆 recorde: {seq.recorde}</Text>
        </View>
        <View style={st.semana}>
          {semana.map((x, i) => {
            const at = resumoDia(docs, x).ativo;
            const eHoje = key(x) === tk;
            return (
              <View key={i} style={{ alignItems: 'center', gap: 6, flex: 1 }}>
                <Text style={st.mini}>{'DSTQQSS'[i]}</Text>
                <View style={[st.bola, at ? { backgroundColor: FOGO_BG } : eHoje ? { borderWidth: 2, borderStyle: 'dashed', borderColor: strong, backgroundColor: C.surface } : { backgroundColor: C.hair }]}>
                  <Text style={{ fontSize: 16 }}>{at ? '🔥' : eHoje ? '⭐' : ''}</Text>
                </View>
              </View>
            );
          })}
        </View>
        {!seq.hojeFeito && seq.dias ? <Text style={[st.muted, { marginTop: 10 }]}>Marque qualquer coisa hoje para manter o 🔥 aceso.</Text> : null}
      </View>
      </>) : null}

      {parte === 'agora' ? (<>
      {/* Humor */}
      <View style={st.card}>
        <View style={[st.row, { gap: 10, marginBottom: 12 }]}><Selo emoji="💭" tom="rosa" /><Text style={st.h2}>Como você chega hoje?</Text></View>
        <View style={[st.row, { justifyContent: 'space-between', gap: 2 }]}>
          {HUMOR_EMOJI.map((e, i) => {
            const on = mood === i + 1;
            return (
              <Pressable key={i} onPress={() => { set('d-' + tk, 'mood', on ? 0 : i + 1); tap(); }} accessibilityRole="radio" accessibilityState={{ selected: on }} accessibilityLabel={HUMOR_NOME[i]}
                style={[{ alignItems: 'center', gap: 4, flex: 1, minWidth: 0, minHeight: 44 }, mood && !on ? { opacity: 0.35 } : null]}>
                <View style={[st.humor, on && { borderColor: strong, transform: [{ scale: 1.08 }] }]}><Text style={{ fontSize: 23 }}>{e}</Text></View>
                <Text style={st.mini} numberOfLines={1}>{HUMOR_NOME[i]}</Text>
              </Pressable>
            );
          })}
        </View>
        {mood ? <View style={st.balao}><Text style={st.balaoT}>{HUMOR_MSG[mood - 1]}</Text></View> : null}
      </View>

      {/* Hoje começa com (escolhido ao fechar o dia anterior) */}
      {d.comeca ? (
        <View style={[st.card, { flexDirection: 'row', alignItems: 'center', gap: 12 }]}>
          <Selo icon="sunny-outline" tom="sol" size={40} />
          <View style={{ flex: 1 }}>
            <Text style={st.muted}>Ontem você escolheu começar hoje com</Text>
            <Text style={st.t}>{String(d.comeca)}</Text>
          </View>
        </View>
      ) : null}

      {/* Próximo passo */}
      <View style={[st.card, { backgroundColor: soft }]}>
        <View style={[st.row, { justifyContent: 'space-between' }]}>
          <Text style={st.eyebrow}>Seu próximo passo</Text>
          <Text style={st.pill}>+15 XP</Text>
        </View>
        {px ? (
          <>
            <Text style={st.grande}>{px.assunto || px.mat.n}</Text>
            <Text style={st.t2}>{px.disc ? `${px.disc} · ` : ''}25 minutos</Text>
            {px.total ? (
              <View style={{ marginTop: 12, gap: 6 }}>
                <View style={[st.track, { backgroundColor: 'rgba(255,255,255,0.7)', marginVertical: 0 }]}><View style={[st.fill, { width: `${(px.feitos / px.total) * 100}%`, backgroundColor: strong }]} /></View>
                <Text style={st.t2small}>{px.feitos} de {px.total} assuntos concluídos{px.feitos / px.total >= 0.5 ? '. Já passou da metade.' : '. Um de cada vez.'}</Text>
              </View>
            ) : null}
            <View style={[st.row, { marginTop: 14 }]}>
              <Pressable onPress={comecar} style={[st.btn, { backgroundColor: strong, flex: 1 }]} accessibilityRole="button">
                <Text style={st.btnT}>{ativo ? 'Ver o estudo em andamento' : 'Começar agora'}</Text>
              </Pressable>
              <Pressable onPress={() => router.navigate('/dia')} style={[st.btn, { backgroundColor: 'rgba(255,255,255,0.7)', paddingHorizontal: 16 }]} accessibilityRole="button">
                <Text style={[st.btnT, { color: C.ink, fontFamily: F.body }]}>Outra</Text>
              </Pressable>
            </View>
          </>
        ) : (
          <>
            <Text style={st.grande}>Monte seus estudos</Text>
            <Text style={st.t2}>Crie um estudo e cole os assuntos. Aqui vai aparecer sempre o próximo.</Text>
            <Pressable onPress={() => router.navigate('/estudos')} style={[st.btn, { backgroundColor: strong, marginTop: 14 }]} accessibilityRole="button"><Text style={st.btnT}>Começar</Text></Pressable>
          </>
        )}
      </View>

      {/* Desafio do dia */}
      <View style={[st.card, { borderLeftWidth: 3, borderLeftColor: PASTEL.lilas.fg }]}>
        <View style={[st.row, { justifyContent: 'space-between' }]}>
          <Text style={[st.eyebrow, { color: PASTEL.lilas.fg }]}>Desafio do dia</Text>
          <Text style={{ fontFamily: F.body, fontSize: 12, color: C.muted }}>{hoje.desafio ? 'feito!' : `acaba em ${24 - h}h`}</Text>
        </View>
        <Text style={[st.grande, { marginTop: 6 }]}>{dTxt}</Text>
        {hoje.desafio ? (
          <Text style={{ fontFamily: F.bodyMed, fontSize: 14, color: PASTEL.lilas.fg, marginTop: 10 }}>Desafio cumprido · +50 XP</Text>
        ) : (
          <Pressable onPress={() => { set('d-' + tk, 'desafio', true); success(); }} style={[st.btn, { backgroundColor: PASTEL.lilas.fg, marginTop: 12, alignSelf: 'flex-start', paddingHorizontal: 18 }]} accessibilityRole="button">
            <Text style={[st.btnT, { color: '#fff' }]}>Consegui</Text>
          </Pressable>
        )}
        <Text style={{ fontFamily: F.body, fontSize: 12, color: C.muted, marginTop: 10 }}>5 desafios = selo Mente afiada</Text>
      </View>
      </>) : null}

      {parte === 'jornada' ? (<>
      {/* Fechar o dia */}
      {!hoje.fechado ? (
        <Pressable onPress={() => router.push('/noite')} style={[st.card, st.row, { backgroundColor: noite ? '#2E3445' : C.surface }]} accessibilityRole="button">
          <Selo icon="moon-outline" tom="ceu" size={40} />
          <View style={{ flex: 1 }}>
            <Text style={[st.h2, noite && { color: '#fff' }]}>Fechar o dia</Text>
            <Text style={[st.muted, noite && { color: '#E3E8F2' }]}>1 minuto · +20 XP e você já escolhe como amanhã começa</Text>
          </View>
          <Text style={{ fontSize: 18, color: noite ? '#fff' : C.faint }}>›</Text>
        </Pressable>
      ) : (
        <View style={[st.card, st.row]}>
          <Selo icon="checkmark-done-outline" tom="menta" size={40} />
          <Text style={[st.t, { flex: 1 }]}>Dia fechado. Bom descanso.</Text>
        </View>
      )}

      {/* Resumo da semana (em destaque no domingo) */}
      <Pressable onPress={() => router.push('/semana-resumo')} style={[st.card, st.row, domingo && { borderWidth: 2, borderColor: strong }]} accessibilityRole="button">
        <Selo icon="calendar-clear-outline" tom="rosa" size={40} />
        <View style={{ flex: 1 }}>
          <Text style={st.h2}>Sua semana em um olhar</Text>
          <Text style={st.muted}>{domingo ? 'Chegou o domingo! Veja como foi 👀' : 'Estudo, leitura, humor e selos dos últimos 7 dias'}</Text>
        </View>
        <Text style={{ fontSize: 18, color: C.faint }}>›</Text>
      </Pressable>

      {/* Jardim */}
      <View style={st.card}>
        <View style={st.cab}>
          <Ionicons name="leaf-outline" size={22} color={C.ink} />
          <Text style={st.cabT}>Seu jardim do mês</Text>
          <Text style={st.cabN}>{jd.brotos} {jd.brotos === 1 ? 'dia' : 'dias'}</Text>
        </View>
        <View style={st.semanaL}>{['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((x, i) => <Text key={i} style={st.semanaT}>{x}</Text>)}</View>
        <View style={st.jardim}>
          {Array.from({ length: jd.offset }, (_, i) => <View key={'v' + i} style={st.canteiroW} />)}
          {jd.dias.map((x) => {
            const flor = x.e === '🌷';
            return (
              <View key={x.d} style={st.canteiroW}>
                <View style={[st.canteiro, x.e ? { backgroundColor: flor ? PASTEL.rosa.bg : PASTEL.menta.bg } : !x.futuro ? { backgroundColor: DARK ? '#2C2421' : '#F8EEE9' } : null, x.hoje && { borderColor: C.accent }]}
                  accessibilityLabel={`Dia ${x.d}${x.e ? (flor ? ', flor' : ', broto') : ''}`}>
                  {x.e ? <Ionicons name={flor ? 'flower' : 'leaf'} size={18} color={flor ? '#C9707A' : '#7E9470'} /> : <Text style={st.diaN}>{x.d}</Text>}
                </View>
              </View>
            );
          })}
        </View>
        <Text style={st.muted}>
          {jd.brotos} {jd.brotos === 1 ? 'broto' : 'brotos'}{jd.flores ? ` e ${jd.flores} ${jd.flores === 1 ? 'flor' : 'flores'}` : ''} este mês. {jd.faltamFlor === 1 ? 'Falta 1 dia seguido' : `Faltam ${jd.faltamFlor} dias seguidos`} para a próxima flor. Esqueceu um dia? Nada morre, só fica um espacinho.
        </Text>
      </View>

      {/* Selos */}
      <View style={st.card}>
        <View style={st.cab}>
          <Ionicons name="ribbon-outline" size={22} color={C.ink} />
          <Text style={st.cabT}>Seus selos</Text>
          <Text style={st.cabN}>{sl.filter((x) => x.ok).length} de {sl.length}</Text>
        </View>
        <View style={st.selos}>
          {sl.map((x) => {
            const p = PASTEL[tomDe(x.e) === 'areia' ? 'sol' : tomDe(x.e)];
            return (
              <View key={x.n} style={st.seloW} accessibilityLabel={`${x.n}${x.ok ? ', conquistado' : ', ainda não'}`}>
                <View style={[st.selo, { backgroundColor: x.ok ? p.bg : DARK ? '#2C2421' : '#F6EFEA', borderColor: x.ok ? p.fg : C.line }]}>
                  <Ionicons name={(x.ok ? ICONE_DE[x.e] || 'ribbon-outline' : 'lock-closed-outline') as any} size={24} color={x.ok ? p.fg : C.faint} />
                </View>
                <Text style={[st.seloN, !x.ok && { color: C.muted }]} numberOfLines={2}>{x.n}</Text>
                {!x.ok && x.info ? <Text style={st.seloI} numberOfLines={1}>{x.info}</Text> : null}
              </View>
            );
          })}
        </View>
      </View>

      {/* Surpresa */}
      {!d.surpresa ? (
        <Pressable onPress={() => { set('d-' + tk, 'surpresa', true); success(); }} style={[st.card, st.row, { borderWidth: 2, borderStyle: 'dashed', borderColor: strong }]} accessibilityRole="button">
          <Selo icon="gift-outline" tom="rosa" size={44} />
          <View style={{ flex: 1 }}>
            <Text style={st.h2}>Uma surpresa de hoje</Text>
            <Text style={st.muted}>Toque para abrir. Amanhã tem outra.</Text>
          </View>
        </Pressable>
      ) : (
        <View style={[st.card, { backgroundColor: C.sand }]}>
          {sp ? (
            <>
              <Text style={st.eyebrow}>💌 Há {sp.quando} dias você escreveu</Text>
              <Text style={st.citacao}>“{sp.txt}”</Text>
              <Text style={st.t2small}>E olha só: 🔥 {seq.dias} dias seguidos hoje. 🥹</Text>
            </>
          ) : (
            <>
              <Text style={st.eyebrow}>💌 Recado para você</Text>
              <Text style={st.citacao}>{FRASES[t.getDate() % FRASES.length]}</Text>
              <Text style={st.t2small}>Feche o dia escrevendo uma coisa boa: daqui a 30 dias ela volta aqui. 🎁</Text>
            </>
          )}
        </View>
      )}
      </>) : null}
    </View>
  );
}

const st = StyleSheet.create({
  fogo: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: FOGO_BG, borderRadius: 999, paddingHorizontal: 12, minHeight: 40 },
  fogoN: { fontFamily: F.bodySemi, fontSize: 16, color: FOGO_TX },
  card: { ...SOMBRA, backgroundColor: C.surface, borderRadius: R.lg, padding: 20, marginBottom: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  nivelIc: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  h2: { fontFamily: F.title, fontSize: 21, color: C.ink },
  t: { fontFamily: F.bodyMed, fontSize: 14, color: C.ink },
  t2: { fontFamily: F.body, fontSize: 14, color: C.ink, marginTop: 2 },
  t2small: { fontFamily: F.body, fontSize: 12, color: C.ink, marginTop: 4, lineHeight: 17 },
  muted: { fontFamily: F.body, fontSize: 12, color: C.muted, lineHeight: 17 },
  mini: { fontFamily: F.body, fontSize: 11, color: C.muted, textAlign: 'center' },
  xp: { fontFamily: F.bodySemi, fontSize: 13 },
  track: { height: 10, borderRadius: 99, backgroundColor: C.hair, overflow: 'hidden', marginVertical: 10 },
  fill: { height: '100%', borderRadius: 99 },
  semana: { flexDirection: 'row', marginTop: 12 },
  bola: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  humor: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: C.sand, borderWidth: 3, borderColor: 'transparent' },
  balao: { backgroundColor: C.bg, borderRadius: 14, padding: 12, marginTop: 12 },
  balaoT: { fontFamily: F.body, fontSize: 13, color: C.ink, lineHeight: 19 },
  eyebrow: { fontFamily: F.bodyMed, fontSize: 11, letterSpacing: 1.8, textTransform: 'uppercase', color: C.muted },
  pill: { fontFamily: F.bodySemi, fontSize: 12, backgroundColor: C.surface, color: C.ink, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 3, overflow: 'hidden' },
  grande: { fontFamily: F.title, fontSize: 26, color: C.ink, marginTop: 8, lineHeight: 31 },
  btn: { minHeight: 48, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  btnT: { fontFamily: F.bodySemi, fontSize: 15, color: '#fff' },
  cab: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  cabT: { fontFamily: F.title, fontSize: 21, color: C.ink, flex: 1 },
  cabN: { fontFamily: F.body, fontSize: 13, color: C.muted },
  semanaL: { flexDirection: 'row' },
  semanaT: { width: '14.28%', textAlign: 'center', fontFamily: F.bodyMed, fontSize: 11, color: C.muted, marginBottom: 4 },
  jardim: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 },
  canteiroW: { width: '14.28%', padding: 3 },
  canteiro: { aspectRatio: 1, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: 'transparent', maxHeight: 52 },
  diaN: { fontFamily: F.body, fontSize: 12, color: C.muted },
  selos: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 14 },
  seloW: { width: '25%', alignItems: 'center', gap: 6 },
  selo: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
  seloN: { fontFamily: F.bodyMed, fontSize: 12, color: C.ink, textAlign: 'center' },
  seloI: { fontFamily: F.body, fontSize: 10, color: C.muted, textAlign: 'center' },
  citacao: { fontFamily: F.titleItalic, fontSize: 21, color: C.ink, lineHeight: 27, marginVertical: 8 },
});
