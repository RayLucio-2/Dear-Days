import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Svg, { Circle } from 'react-native-svg';
import { useStore } from '@/lib/store';
import { key, today } from '@/lib/dates';
import { habits } from '@/lib/planner';
import { success, tap } from '@/lib/actions';
import {
  FRASES, HUMOR_EMOJI, HUMOR_MSG, HUMOR_NOME, desafioDe, jardim, nivel, proximoAssunto, resumoDia, selos, sequencia, surpresa,
} from '@/lib/jogo';
import { C, DARK, F, PASTEL, R, SOMBRA } from '@/lib/theme';
import { Selo } from './ui';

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

/** Todos os cartões do "jogo" no Início. */
export function Jogo({ strong, soft }: { strong: string; soft: string }) {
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
  const hs = habits(docs);
  const [dEmoji, dTxt] = desafioDe(t);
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
          <Text style={{ fontSize: 26 }}>🌅</Text>
          <View style={{ flex: 1 }}>
            <Text style={st.muted}>Ontem você escolheu começar hoje com</Text>
            <Text style={st.t}>{String(d.comeca)}</Text>
          </View>
        </View>
      ) : null}

      {/* Próximo passo */}
      <View style={[st.card, { backgroundColor: soft }]}>
        <View style={[st.row, { justifyContent: 'space-between' }]}>
          <Text style={st.eyebrow}>👉 Seu próximo passo</Text>
          <Text style={st.pill}>+15 XP</Text>
        </View>
        {px ? (
          <>
            <Text style={st.grande}>📚 {px.assunto || px.mat.n}</Text>
            <Text style={st.t2}>{px.disc ? `${px.disc} · ` : ''}⏱️ 25 minutos</Text>
            {px.total ? (
              <View style={{ marginTop: 12, gap: 6 }}>
                <View style={[st.track, { backgroundColor: 'rgba(255,255,255,0.7)', marginVertical: 0 }]}><View style={[st.fill, { width: `${(px.feitos / px.total) * 100}%`, backgroundColor: strong }]} /></View>
                <Text style={st.t2small}>{px.feitos} de {px.total} assuntos concluídos{px.feitos / px.total >= 0.5 ? '. Já passou da metade! 💪' : '. Um de cada vez! 💪'}</Text>
              </View>
            ) : null}
            <View style={[st.row, { marginTop: 14 }]}>
              <Pressable onPress={comecar} style={[st.btn, { backgroundColor: strong, flex: 1 }]} accessibilityRole="button">
                <Text style={st.btnT}>{ativo ? '⏳ Ver o estudo em andamento' : '▶️ Começar agora'}</Text>
              </Pressable>
              <Pressable onPress={() => router.navigate('/dia')} style={[st.btn, { backgroundColor: 'rgba(255,255,255,0.7)', paddingHorizontal: 16 }]} accessibilityRole="button">
                <Text style={[st.btnT, { color: C.ink, fontFamily: F.body }]}>🔀 Outra</Text>
              </Pressable>
            </View>
          </>
        ) : (
          <>
            <Text style={st.grande}>📚 Monte seus estudos</Text>
            <Text style={st.t2}>Crie um estudo e cole os assuntos. Aqui vai aparecer sempre o próximo.</Text>
            <Pressable onPress={() => router.navigate('/estudos')} style={[st.btn, { backgroundColor: strong, marginTop: 14 }]} accessibilityRole="button"><Text style={st.btnT}>Começar</Text></Pressable>
          </>
        )}
      </View>

      {/* Desafio do dia */}
      <View style={[st.card, { backgroundColor: PASTEL.lilas.bg }]}>
        <View style={[st.row, { justifyContent: 'space-between' }]}>
          <Text style={[st.eyebrow, { color: PASTEL.lilas.fg }]}>🎯 Desafio do dia</Text>
          <Text style={{ fontFamily: F.body, fontSize: 12, color: C.muted }}>{hoje.desafio ? 'feito!' : `acaba em ${24 - h}h`}</Text>
        </View>
        <Text style={[st.grande, { marginTop: 6 }]}>{dEmoji} {dTxt}</Text>
        {hoje.desafio ? (
          <Text style={{ fontFamily: F.bodyMed, fontSize: 14, color: PASTEL.lilas.fg, marginTop: 10 }}>🏅 Desafio cumprido! +50 XP</Text>
        ) : (
          <Pressable onPress={() => { set('d-' + tk, 'desafio', true); success(); }} style={[st.btn, { backgroundColor: PASTEL.lilas.fg, marginTop: 12, alignSelf: 'flex-start', paddingHorizontal: 18 }]} accessibilityRole="button">
            <Text style={[st.btnT, { color: '#fff' }]}>✅ Consegui!</Text>
          </Pressable>
        )}
        <Text style={{ fontFamily: F.body, fontSize: 12, color: C.muted, marginTop: 10 }}>5 desafios = selo 🧠 Mente afiada</Text>
      </View>

      {/* Anéis de hoje */}
      <View style={st.card}>
        <View style={[st.row, { justifyContent: 'space-between', marginBottom: 12 }]}>
          <View style={[st.row, { gap: 10, flexShrink: 1 }]}><Selo emoji="📊" tom="ceu" /><Text style={st.h2}>Hoje até agora</Text></View>
          <Text style={st.muted}>toque para registrar</Text>
        </View>
        <View style={st.row}>
          <Anel e="📚" v={`${hoje.estMin} min`} n="Estudo · meta 1h" pc={hoje.estMin / 60} cor={strong} onPress={() => router.navigate('/estudos')} />
          <Anel e="📖" v={`${hoje.pags} pág.`} n="Leitura · meta 10" pc={hoje.pags / 10} cor="#A86C4B" onPress={() => router.navigate('/leitura')} />
          <Anel e="✨" v={`${hoje.habs} de ${hs.length}`} n="Hábitos" pc={hs.length ? hoje.habs / hs.length : 0} cor="#66855F" onPress={() => router.navigate('/habitos')} />
        </View>
      </View>

      {/* Fechar o dia */}
      {!hoje.fechado ? (
        <Pressable onPress={() => router.push('/noite')} style={[st.card, st.row, { backgroundColor: noite ? '#2E3445' : C.surface }]} accessibilityRole="button">
          <Text style={{ fontSize: 30 }}>🌙</Text>
          <View style={{ flex: 1 }}>
            <Text style={[st.h2, noite && { color: '#fff' }]}>Fechar o dia</Text>
            <Text style={[st.muted, noite && { color: '#E3E8F2' }]}>1 minuto · +20 XP e você já escolhe como amanhã começa</Text>
          </View>
          <Text style={{ fontSize: 18, color: noite ? '#fff' : C.faint }}>›</Text>
        </Pressable>
      ) : (
        <View style={[st.card, st.row]}>
          <Text style={{ fontSize: 26 }}>✅</Text>
          <Text style={[st.t, { flex: 1 }]}>Dia fechado. Bom descanso! 😴</Text>
        </View>
      )}

      {/* Resumo da semana (em destaque no domingo) */}
      <Pressable onPress={() => router.push('/semana-resumo')} style={[st.card, st.row, domingo && { borderWidth: 2, borderColor: strong }]} accessibilityRole="button">
        <Text style={{ fontSize: 28 }}>🗓️</Text>
        <View style={{ flex: 1 }}>
          <Text style={st.h2}>Sua semana em um olhar</Text>
          <Text style={st.muted}>{domingo ? 'Chegou o domingo! Veja como foi 👀' : 'Estudo, leitura, humor e selos dos últimos 7 dias'}</Text>
        </View>
        <Text style={{ fontSize: 18, color: C.faint }}>›</Text>
      </Pressable>

      {/* Jardim */}
      <View style={st.card}>
        <View style={[st.row, { gap: 10 }]}><Selo emoji="🪴" tom="menta" /><Text style={st.h2}>Seu jardim do mês</Text></View>
        <View style={st.jardim}>
          {Array.from({ length: jd.offset }, (_, i) => <View key={'v' + i} style={st.canteiro} />)}
          {jd.dias.map((x) => (
            <View key={x.d} style={[st.canteiro, { backgroundColor: x.futuro ? 'transparent' : 'rgba(255,255,255,0.6)' }, x.hoje && { borderWidth: 2, borderColor: strong }]}
              accessibilityLabel={`Dia ${x.d}${x.e ? ', apareceu' : ''}`}>
              {x.e ? <Text style={{ fontSize: 18 }}>{x.e}</Text> : <Text style={st.diaN}>{x.d}</Text>}
            </View>
          ))}
        </View>
        <Text style={st.muted}>
          {jd.brotos} {jd.brotos === 1 ? 'broto' : 'brotos'}{jd.flores ? ` e ${jd.flores} ${jd.flores === 1 ? 'flor' : 'flores'}` : ''} este mês. {jd.faltamFlor === 1 ? 'Falta 1 dia seguido' : `Faltam ${jd.faltamFlor} dias seguidos`} para a próxima 🌷. Esqueceu um dia? Nada morre, só fica um espacinho.
        </Text>
      </View>

      {/* Selos */}
      <View style={st.card}>
        <View style={[st.row, { gap: 10, marginBottom: 12 }]}><Selo emoji="🏅" tom="sol" /><Text style={st.h2}>Seus selos <Text style={st.muted}>({sl.filter((x) => x.ok).length} de {sl.length})</Text></Text></View>
        <View style={st.selos}>
          {sl.map((x) => (
            <View key={x.n} style={{ width: '25%', alignItems: 'center', gap: 4, marginBottom: 12 }} accessibilityLabel={`${x.n}${x.ok ? ', conquistado' : ', ainda não'}`}>
              <View style={[st.selo, { backgroundColor: x.ok ? soft : C.hair }, !x.ok && { opacity: 0.4 }]}><Text style={{ fontSize: 28 }}>{x.ok ? x.e : '🔒'}</Text></View>
              <Text style={st.seloN} numberOfLines={2}>{x.n}</Text>
              {!x.ok && x.info ? <Text style={st.seloI} numberOfLines={1}>{x.info}</Text> : null}
            </View>
          ))}
        </View>
      </View>

      {/* Surpresa */}
      {!d.surpresa ? (
        <Pressable onPress={() => { set('d-' + tk, 'surpresa', true); success(); }} style={[st.card, st.row, { borderWidth: 2, borderStyle: 'dashed', borderColor: strong }]} accessibilityRole="button">
          <Text style={{ fontSize: 40 }}>🎁</Text>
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
    </View>
  );
}

function Anel({ e, v, n, pc, cor, onPress }: { e: string; v: string; n: string; pc: number; cor: string; onPress: () => void }) {
  const r = 30, c = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(1, pc));
  return (
    <Pressable onPress={onPress} style={{ flex: 1, alignItems: 'center', gap: 4 }} accessibilityRole="button" accessibilityLabel={`${n}: ${v}`}>
      <View style={{ width: 76, height: 76 }}>
        <Svg width={76} height={76}>
          <Circle cx={38} cy={38} r={r} stroke={C.hair} strokeWidth={7} fill="none" />
          {p > 0 ? <Circle cx={38} cy={38} r={r} stroke={cor} strokeWidth={7} fill="none" strokeLinecap="round" strokeDasharray={`${c * p} ${c}`} transform="rotate(-90 38 38)" /> : null}
        </Svg>
        <View style={StyleSheet.absoluteFill}><View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 24 }}>{p >= 1 ? '🏆' : e}</Text></View></View>
      </View>
      <Text style={[st.t, { fontSize: 13 }]}>{v}</Text>
      <Text style={st.mini}>{n}</Text>
    </Pressable>
  );
}

const st = StyleSheet.create({
  fogo: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: FOGO_BG, borderRadius: 999, paddingHorizontal: 12, minHeight: 40 },
  fogoN: { fontFamily: F.bodySemi, fontSize: 16, color: FOGO_TX },
  card: { ...SOMBRA, backgroundColor: C.surface, borderRadius: R.lg, padding: 18, marginBottom: 14 },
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
  eyebrow: { fontFamily: F.bodySemi, fontSize: 12, letterSpacing: 1.2, textTransform: 'uppercase', color: C.ink },
  pill: { fontFamily: F.bodySemi, fontSize: 12, backgroundColor: '#fff', color: '#2F2B27', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 3, overflow: 'hidden' },
  grande: { fontFamily: F.title, fontSize: 25, color: C.ink, marginTop: 10, lineHeight: 30 },
  btn: { minHeight: 48, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  btnT: { fontFamily: F.bodySemi, fontSize: 15, color: '#fff' },
  jardim: { flexDirection: 'row', flexWrap: 'wrap', backgroundColor: C.sand, borderRadius: R.md, padding: 8, marginVertical: 12 },
  canteiro: { width: '14.28%', aspectRatio: 1, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'transparent' },
  diaN: { fontFamily: F.body, fontSize: 11, color: C.faint },
  selos: { flexDirection: 'row', flexWrap: 'wrap' },
  selo: { width: 58, height: 58, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  seloN: { fontFamily: F.bodyMed, fontSize: 11, color: C.ink, textAlign: 'center' },
  seloI: { fontFamily: F.body, fontSize: 10, color: C.muted, textAlign: 'center' },
  citacao: { fontFamily: F.titleItalic, fontSize: 21, color: C.ink, lineHeight: 27, marginVertical: 8 },
});
