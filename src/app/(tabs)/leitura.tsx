import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useStore } from '@/lib/store';
import { addDays, DIAS, key, today } from '@/lib/dates';
import { HAB_CORES, monthColor, uid } from '@/lib/planner';
import {
<<<<<<< HEAD
  AtivoLeitura, diasSeguidos, garantirIds, hojeISO, Livro, livros, livrosPorMes, melhorSequencia, ontemSemLeitura, paginasAcumuladas, paginasEm, paginasPeriodo, paginasPorSemana, planoLeitura, previsao, paginasDoLivroHoje, registrarPaginas, statusDe,
=======
  AtivoLeitura, diasSeguidos, garantirIds, hojeISO, Livro, livros, livrosPorMes, melhorSequencia, ontemSemLeitura, paginasAcumuladas, paginasEm, paginasPeriodo, paginasPorSemana, planoLeitura, previsao, salvarLeitura, statusDe,
>>>>>>> 10c96717434241d43cfc92e2980b204ec3cd9a66
} from '@/lib/leitura';
import { Anel, Colunas, Evolucao } from '@/components/progresso';
import { success } from '@/lib/actions';
import { Btn, Card, Field, H1, IconBtn, Row, Screen, T } from '@/components/ui';
import { C, F, R } from '@/lib/theme';

const COR = HAB_CORES[2].c; // amarelo de livro
const mmss = (ms: number) => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const agoraISO = () => new Date().toISOString();
const br = (d: Date) => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;

export default function Leitura() {
  const docs = useStore((s) => s.docs);
  const ativo: AtivoLeitura | null = useStore((s) => s.docs['t-leit']?.ativo) || null;
  const { set, push } = useStore.getState();
  const [, strong] = monthColor(today());
  const [fundo, vazia, forte] = COR;
  const l = livros(docs);
  const plano = planoLeitura(docs);
  const meta = Number(plano.meta) || 10;
  const lendo = l.filter((b) => statusDe(b) === 'lendo');
  const quero = l.filter((b) => statusDe(b) === 'quero');
  const lidosAno = l.filter((b) => statusDe(b) === 'lido' && String(b.e || '').startsWith(String(today().getFullYear())));
  const hoje = paginasEm(docs, today());
  const semana = paginasPeriodo(docs, 7);
  const seguidos = diasSeguidos(docs);
  const falhou = ontemSemLeitura(docs);
  const dias = Array.from({ length: 7 }, (_, i) => addDays(today(), i - 6));
  const [editPlano, setEditPlano] = useState(!plano.criado);
  const [novo, setNovo] = useState({ t: '', a: '', pt: '' });
  const [manual, setManual] = useState(false);
  const [pg, setPg] = useState('');
  const [livroSel, setLivroSel] = useState<string | undefined>(undefined);

  useEffect(() => { garantirIds(docs); }, [docs]);
  const atual = lendo.find((b) => b.id === livroSel) ?? lendo[0];

  const idxDe = (id?: string) => l.findIndex((b) => b.id === id);
  function addLivro(st: 'lendo' | 'quero') {
    if (!novo.t.trim()) return;
    push('t-lei', 'l', { id: uid('b'), t: novo.t.trim(), a: novo.a.trim(), pt: parseInt(novo.pt, 10) || undefined, pa: 0, st, s: st === 'lendo' ? hojeISO() : '' });
    setNovo({ t: '', a: '', pt: '' });
    success();
  }
  const comecar = (alvo: number) => { set('t-leit', 'ativo', { b: atual?.id, ini: agoraISO(), alvo, pa0: Number(atual?.pa) || 0 }); success(); };

  return (
    <Screen>
      <H1 sub="Um capítulo de cada vez" color={strong}>Leitura</H1>

      {ativo ? <SessaoLeitura ativo={ativo} livro={l.find((b) => b.id === ativo.b)} idx={idxDe(ativo.b)} premio={plano.premio} /> : null}

      {/* Hoje e a semana */}
      <View style={[st.card, { backgroundColor: fundo }]}>
        <Row style={{ gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Text style={st.eyebrow}>Hoje</Text>
            <Text style={st.big}>{hoje} <Text style={st.bigL}>de {meta} páginas</Text></Text>
          </View>
          <IconBtn icon={editPlano ? 'chevron-up' : 'options-outline'} label="Plano de leitura" size={20} color={C.muted} onPress={() => setEditPlano(!editPlano)} />
        </Row>
        {plano.quem ? <Text style={st.quem}>Sou uma pessoa que {plano.quem}</Text> : null}
        {[plano.quando, plano.onde ? `em ${plano.onde}` : '', plano.depoisT ? `depois de ${plano.depoisT.toLowerCase()}` : ''].filter(Boolean).length ? (
          <Row style={{ gap: 6, marginTop: 4 }}>
            <Ionicons name="time-outline" size={14} color={C.muted} />
            <Text style={st.plano}>{[plano.quando, plano.onde ? `em ${plano.onde}` : '', plano.depoisT ? `depois de ${plano.depoisT.toLowerCase()}` : ''].filter(Boolean).join(' · ')}</Text>
          </Row>
        ) : null}

        {editPlano ? <PlanoLeitura onFechar={() => setEditPlano(false)} /> : (
          <>
            <View style={[st.barra, { backgroundColor: vazia, marginTop: 12 }]}><View style={[st.barraIn, { width: `${Math.min(1, hoje / meta) * 100}%`, backgroundColor: forte }]} /></View>
            <Row style={{ gap: 6, marginTop: 14 }}>
              {dias.map((d) => {
                const p = paginasEm(docs, d);
                return (
                  <View key={key(d)} style={{ alignItems: 'center', gap: 3, flex: 1 }}>
                    <View style={[st.dia, { backgroundColor: p ? forte : vazia }, key(d) === key(today()) && { borderWidth: 2, borderColor: C.ink }]} />
                    <Text style={st.diaL}>{DIAS[d.getDay()][0].toUpperCase()}</Text>
                  </View>
                );
              })}
            </Row>
            <T muted small style={{ marginTop: 8 }}>
              {semana} páginas nos últimos 7 dias{seguidos ? ` · ${seguidos} dia${seguidos > 1 ? 's' : ''} seguido${seguidos > 1 ? 's' : ''}` : ''}{lidosAno.length ? ` · ${lidosAno.length} livro${lidosAno.length > 1 ? 's' : ''} em ${today().getFullYear()}` : ''}
            </T>
            {!hoje && falhou ? <Text style={st.falhou}>Ontem não deu, e tudo bem. Hoje, nem que seja 1 página, para não virar dois dias.</Text> : null}

            {!ativo ? (
              <>
<<<<<<< HEAD
                {lendo.length ? (
                  <>
                    <Text style={[st.lab, { marginTop: 14 }]}>{lendo.length > 1 ? 'Qual livro?' : 'Livro'}</Text>
                    <EscolherLivro lendo={lendo} sel={atual?.id} onSel={setLivroSel} forte={forte} />
                  </>
=======
                {lendo.length > 1 ? (
                  <View style={st.chips}>
                    {lendo.map((b) => (
                      <Pressable key={b.id} onPress={() => setLivroSel(b.id)} style={[st.chip, atual?.id === b.id && { backgroundColor: forte, borderColor: forte }]}>
                        <Text style={[st.chipT, atual?.id === b.id && { color: '#fff' }]} numberOfLines={1}>{b.t}</Text>
                      </Pressable>
                    ))}
                  </View>
>>>>>>> 10c96717434241d43cfc92e2980b204ec3cd9a66
                ) : null}
                <Row style={{ gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
                  <Pressable onPress={() => comecar(2)} accessibilityRole="button" style={[st.acao, { backgroundColor: forte }]}>
                    <Ionicons name="play" size={14} color="#fff" />
                    <Text style={st.acaoT} numberOfLines={1}>{plano.min2 ? `2 min: ${plano.min2}` : 'Ler 2 minutos'}</Text>
                  </Pressable>
                  <Pressable onPress={() => comecar(20)} accessibilityRole="button" style={[st.acao, st.acao2, { borderColor: forte }]}>
                    <Ionicons name="timer-outline" size={14} color={forte} /><Text style={[st.acaoT, { color: C.ink }]}>20 min</Text>
                  </Pressable>
                  <Pressable onPress={() => setManual(!manual)} accessibilityRole="button" style={[st.acao, st.acao2, { borderColor: forte }]}>
                    <Ionicons name="create-outline" size={14} color={forte} /><Text style={[st.acaoT, { color: C.ink }]}>Já li</Text>
                  </Pressable>
                </Row>
                {manual ? (
                  <View style={{ gap: 8, marginTop: 10 }}>
<<<<<<< HEAD
                    {atual ? <T small>Registrando em <Text style={{ fontFamily: F.bodySemi }}>{atual.t}</Text>{lendo.length > 1 ? '. Toque em outro livro acima para trocar.' : ''}</T> : null}
=======
>>>>>>> 10c96717434241d43cfc92e2980b204ec3cd9a66
                    <Row style={{ gap: 8 }}>
                      <TextInput value={pg} onChangeText={(v) => setPg(v.replace(/\D/g, ''))} keyboardType="number-pad" placeholderTextColor={C.placeholder}
                        placeholder={atual?.pt ? `Parei na página... (estava na ${atual.pa || 0})` : 'Quantas páginas leu?'} style={st.inp} accessibilityLabel="Páginas" />
                      <Btn title="Salvar" color={forte} disabled={!parseInt(pg, 10)} onPress={() => {
<<<<<<< HEAD
                        registrarPaginas(atual, parseInt(pg, 10));
=======
                        const n = parseInt(pg, 10);
                        const i = idxDe(atual?.id);
                        if (atual && atual.pt && i >= 0) {
                          const lidas = Math.max(0, n - (Number(atual.pa) || 0));
                          salvarLeitura(atual.id, lidas);
                          set('t-lei', `l.${i}.pa`, Math.min(n, Number(atual.pt)));
                        } else salvarLeitura(atual?.id, n);
>>>>>>> 10c96717434241d43cfc92e2980b204ec3cd9a66
                        setPg(''); setManual(false); success();
                      }} />
                    </Row>
                    {plano.premio ? <T muted small>Depois de salvar: {plano.premio}.</T> : null}
                  </View>
                ) : null}
              </>
            ) : null}
          </>
        )}
      </View>

      <ProgressoLeitura />

      {/* Lendo agora */}
      {lendo.length ? <Text style={st.sec}>Lendo agora</Text> : null}
      {lendo.map((b) => <LivroCard key={b.id ?? b.t} b={b} idx={idxDe(b.id)} docs={docs} />)}

      {/* Quero ler */}
      <Card title={quero.length ? `Quero ler (${quero.length})` : 'Adicionar livro'}>
        {quero.map((b) => {
          const i = idxDe(b.id);
          return (
            <Row key={b.id ?? b.t} style={st.fila}>
              <Ionicons name="book-outline" size={18} color={C.muted} />
              <View style={{ flex: 1 }}>
                <Text style={st.filaT}>{b.t}</Text>
                {b.a || b.pt ? <T muted small>{[b.a, b.pt ? `${b.pt} páginas` : ''].filter(Boolean).join(' · ')}</T> : null}
              </View>
              <Btn kind="soft" title="Começar" color={forte} style={{ minHeight: 34 }} onPress={() => { set('t-lei', `l.${i}.st`, 'lendo'); set('t-lei', `l.${i}.s`, hojeISO()); success(); }} />
            </Row>
          );
        })}
        <View style={{ gap: 8, marginTop: quero.length ? 12 : 0 }}>
          <TextInput value={novo.t} onChangeText={(v) => setNovo({ ...novo, t: v })} placeholder="Título do livro" placeholderTextColor={C.placeholder} style={st.inp} accessibilityLabel="Título" />
          <Row style={{ gap: 8 }}>
            <TextInput value={novo.a} onChangeText={(v) => setNovo({ ...novo, a: v })} placeholder="Autor(a)" placeholderTextColor={C.placeholder} style={st.inp} accessibilityLabel="Autor" />
            <TextInput value={novo.pt} onChangeText={(v) => setNovo({ ...novo, pt: v.replace(/\D/g, '') })} placeholder="Páginas" keyboardType="number-pad" placeholderTextColor={C.placeholder} style={[st.inp, { flex: 0, width: 96 }]} accessibilityLabel="Total de páginas" />
          </Row>
          <Row style={{ gap: 8 }}>
            <Btn title="Começar a ler" color={forte} disabled={!novo.t.trim()} onPress={() => addLivro('lendo')} />
            <Btn kind="soft" title="Quero ler" color={forte} disabled={!novo.t.trim()} onPress={() => addLivro('quero')} />
          </Row>
        </View>
      </Card>

      {/* Lidos */}
      {l.some((b) => statusDe(b) === 'lido') ? (
        <Card title="Lidos">
          {l.filter((b) => statusDe(b) === 'lido').slice().reverse().slice(0, 8).map((b) => (
            <Row key={b.id ?? b.t} style={st.fila}>
              <Ionicons name="checkmark-circle" size={18} color={forte} />
              <View style={{ flex: 1 }}>
                <Text style={st.filaT}>{b.t}</Text>
                <T muted small>{[b.a, b.e ? `terminado em ${b.e.split('-').reverse().slice(0, 2).join('/')}` : '', b.r ? '★'.repeat(Number(b.r)) : ''].filter(Boolean).join(' · ')}</T>
              </View>
            </Row>
          ))}
        </Card>
      ) : null}
    </Screen>
  );
}

/** Gráficos de leitura: meta de livros do ano, páginas por semana, páginas acumuladas e livros por mês. */
function ProgressoLeitura() {
  const docs = useStore((s) => s.docs);
  const [, vazia, forte] = COR;
  const ano = today().getFullYear();
  const metaAno = Number(planoLeitura(docs).metaAno) || 12;
  const lidos = livros(docs).filter((b) => statusDe(b) === 'lido' && String(b.e || '').startsWith(String(ano))).length;
  const acum = paginasAcumuladas(docs);
  const totalAno = acum.length ? acum[acum.length - 1].v : 0;
  const sem = paginasPorSemana(docs);
  const porMes = livrosPorMes(docs);
  const melhor = melhorSequencia(docs);
  if (!totalAno && !lidos) return null;
  const frase = lidos >= metaAno ? `Meta do ano batida! ${lidos} livros em ${ano}.`
    : lidos ? `Faltam ${metaAno - lidos} livro${metaAno - lidos > 1 ? 's' : ''} para a sua meta de ${ano}. Uma página de cada vez.`
    : 'Seu primeiro livro do ano está a caminho.';
  return (
    <>
      <Text style={st.sec}>Seu progresso</Text>
      <Card>
        <Row style={{ gap: 18 }}>
          <Anel pc={lidos / metaAno} cor={forte} vazia={vazia} tam={116} valor={`${lidos}/${metaAno}`} rotulo={`livros em ${ano}`} />
          <View style={{ flex: 1, gap: 6 }}>
            <Text style={st.big}>{totalAno} <Text style={st.bigL}>páginas em {ano}</Text></Text>
            <T style={{ lineHeight: 20 }}>{frase}</T>
            {melhor > 1 ? <T muted small>Melhor sequência: {melhor} dias seguidos</T> : null}
          </View>
        </Row>
      </Card>
      {acum.length > 1 ? (
        <Card title="Páginas acumuladas no ano">
          <Evolucao pts={acum} cor={forte} />
        </Card>
      ) : null}
      <Card title="Páginas por semana">
        <Colunas pts={sem} cor={forte} vazia={vazia} />
      </Card>
      {lidos ? (
        <Card title={`Livros terminados em ${ano}`}>
          <Colunas pts={porMes} cor={forte} vazia={vazia} altura={90} />
        </Card>
      ) : null}
    </>
  );
}

function LivroCard({ b, idx, docs }: { b: Livro; idx: number; docs: any }) {
  const { set } = useStore.getState();
  const [, vazia, forte] = COR;
  const [fim, setFim] = useState(false);
  const [notas, setNotas] = useState(false);
<<<<<<< HEAD
  const [reg, setReg] = useState(false);
  const [pg, setPg] = useState('');
  const pt = Number(b.pt) || 0, pa = Number(b.pa) || 0;
  const prev = previsao(docs, b);
  const hojeLivro = paginasDoLivroHoje(docs, b.id);
=======
  const pt = Number(b.pt) || 0, pa = Number(b.pa) || 0;
  const prev = previsao(docs, b);
>>>>>>> 10c96717434241d43cfc92e2980b204ec3cd9a66
  return (
    <View style={st.livro}>
      <Row style={{ gap: 10, alignItems: 'flex-start' }}>
        <View style={[st.capa, { backgroundColor: forte }]}><Ionicons name="book" size={20} color="#fff" /></View>
        <View style={{ flex: 1 }}>
          <Text style={st.livroT}>{b.t}</Text>
          {b.a ? <T muted small>{b.a}</T> : null}
        </View>
        <IconBtn icon="create-outline" label="Anotações" size={18} color={C.muted} onPress={() => setNotas(!notas)} />
      </Row>
      {pt ? (
        <>
          <View style={[st.barra, { backgroundColor: vazia, marginTop: 12 }]}><View style={[st.barraIn, { width: `${Math.min(1, pa / pt) * 100}%`, backgroundColor: forte }]} /></View>
<<<<<<< HEAD
          <T muted small style={{ marginTop: 4 }}>Página {pa} de {pt} · {Math.round((pa / pt) * 100)}%{hojeLivro ? ` · ${hojeLivro} hoje` : ''}{prev ? ` · no seu ritmo, termina por volta de ${br(prev)}` : ''}</T>
=======
          <T muted small style={{ marginTop: 4 }}>Página {pa} de {pt} · {Math.round((pa / pt) * 100)}%{prev ? ` · no seu ritmo, termina por volta de ${br(prev)}` : ''}</T>
>>>>>>> 10c96717434241d43cfc92e2980b204ec3cd9a66
        </>
      ) : (
        <Row style={{ gap: 8, marginTop: 10 }}>
          <T muted small>Quantas páginas tem?</T>
          <View style={{ width: 90 }}><Field doc="t-lei" path={`l.${idx}.pt`} placeholder="ex.: 320" /></View>
        </Row>
      )}
<<<<<<< HEAD
      {reg ? (
        <Row style={{ gap: 8, marginTop: 10 }}>
          <TextInput value={pg} onChangeText={(v) => setPg(v.replace(/\D/g, ''))} keyboardType="number-pad" autoFocus placeholderTextColor={C.placeholder}
            placeholder={pt ? `Parei na página... (estava na ${pa})` : 'Quantas páginas leu?'} style={st.inp} accessibilityLabel={`Páginas de ${b.t}`} />
          <Btn title="Salvar" color={forte} disabled={!parseInt(pg, 10)} onPress={() => { registrarPaginas(b, parseInt(pg, 10)); setPg(''); setReg(false); success(); }} />
          <IconBtn icon="close" label="Cancelar" size={18} color={C.muted} onPress={() => { setReg(false); setPg(''); }} />
        </Row>
      ) : (
        <Btn kind="soft" title="Registrar páginas" icon="add" color={forte} onPress={() => setReg(true)} style={{ alignSelf: 'flex-start', marginTop: 10, minHeight: 36 }} />
      )}
=======
>>>>>>> 10c96717434241d43cfc92e2980b204ec3cd9a66
      {notas ? (
        <View style={{ marginTop: 10, gap: 4 }}>
          <T muted small>Trechos e ideias que você quer guardar</T>
          <Field doc="t-lei" path={`l.${idx}.c`} multiline placeholder="O que ficou deste livro?" />
        </View>
      ) : null}
      {fim ? (
        <View style={{ marginTop: 10, gap: 8 }}>
          <T>Que bom! Que nota você dá para ele?</T>
          <Row style={{ gap: 4 }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Pressable key={n} hitSlop={4} accessibilityLabel={`${n} estrelas`} onPress={() => { set('t-lei', `l.${idx}`, { ...b, r: n, st: 'lido', e: hojeISO(), pa: pt || pa }); success(); }}>
                <Ionicons name="star" size={30} color={forte} />
              </Pressable>
            ))}
          </Row>
          <Btn kind="link" title="Voltar" color={C.muted} onPress={() => setFim(false)} style={{ alignSelf: 'flex-start' }} />
        </View>
      ) : (
        <Btn kind="link" title="Terminei este livro" icon="checkmark-done-outline" color={forte} onPress={() => setFim(true)} style={{ alignSelf: 'flex-start', marginTop: 6 }} />
      )}
    </View>
  );
}

function SessaoLeitura({ ativo, livro, idx, premio }: { ativo: AtivoLeitura; livro?: Livro; idx: number; premio?: string }) {
  const { set } = useStore.getState();
  const [agora, setAgora] = useState(() => Date.now());
  const [fim, setFim] = useState(false);
  const [pg, setPg] = useState('');
  useEffect(() => { const t = setInterval(() => setAgora(Date.now()), 1000); return () => clearInterval(t); }, []);
  const [fundo, vazia, forte] = COR;
  const ms = agora - new Date(ativo.ini).getTime();
  const pc = Math.min(1, ms / (ativo.alvo * 60000));
  const temPt = !!livro?.pt;
<<<<<<< HEAD
  const lendo = livros(useStore.getState().docs).filter((b) => statusDe(b) === 'lendo');
  /** Trocar de livro no meio da sessão: a página inicial passa a ser a do novo livro. */
  const trocar = (id?: string) => { const b = lendo.find((x) => x.id === id); if (b) set('t-leit', 'ativo', { ...ativo, b: b.id, pa0: Number(b.pa) || 0 }); };

  function terminar() {
    registrarPaginas(livro, parseInt(pg, 10) || 0, ms / 60000, temPt ? ativo.pa0 || 0 : undefined);
=======

  function terminar() {
    const n = parseInt(pg, 10) || 0;
    if (livro && temPt && idx >= 0) {
      salvarLeitura(livro.id, Math.max(0, n - (ativo.pa0 || 0)), ms / 60000);
      if (n) set('t-lei', `l.${idx}.pa`, Math.min(n, Number(livro.pt)));
    } else salvarLeitura(livro?.id, n, ms / 60000);
>>>>>>> 10c96717434241d43cfc92e2980b204ec3cd9a66
    set('t-leit', 'ativo', null);
    success();
  }
  return (
    <View style={[st.card, { backgroundColor: fundo }]}>
      <Text style={st.eyebrow}>Lendo agora</Text>
      <Text style={st.sessT}>{livro?.t || 'Leitura'}</Text>
      <Text style={st.timer}>{mmss(ms)}</Text>
      <View style={[st.barra, { backgroundColor: vazia }]}><View style={[st.barraIn, { width: `${pc * 100}%`, backgroundColor: forte }]} /></View>
      <T style={{ marginTop: 8 }}>{pc >= 1 ? (ativo.alvo <= 2 ? 'Os 2 minutos já contaram! Quer ler mais um pouco?' : 'Tempo cumprido. Pode parar aqui ou seguir.') : ativo.alvo <= 2 ? 'Só 2 minutos. Depois você decide.' : `Meta: ${ativo.alvo} minutos.`}</T>
<<<<<<< HEAD
      {lendo.length > 1 ? (
        <View style={{ marginTop: 10 }}>
          <Text style={st.lab}>Qual livro?</Text>
          <EscolherLivro lendo={lendo} sel={livro?.id} onSel={trocar} forte={forte} />
        </View>
      ) : null}
=======
>>>>>>> 10c96717434241d43cfc92e2980b204ec3cd9a66
      {fim ? (
        <View style={{ gap: 8, marginTop: 12 }}>
          <TextInput value={pg} onChangeText={(v) => setPg(v.replace(/\D/g, ''))} keyboardType="number-pad" autoFocus placeholderTextColor={C.placeholder}
            placeholder={temPt ? `Em que página parou? (começou na ${ativo.pa0 || 0})` : 'Quantas páginas leu?'} style={st.inp} accessibilityLabel="Páginas" />
          <Row style={{ gap: 12 }}>
            <Btn title="Salvar" icon="checkmark" color={forte} onPress={terminar} />
            <Btn kind="link" title="Voltar" color={C.muted} onPress={() => setFim(false)} />
          </Row>
          {premio ? <T muted small>Depois de salvar: {premio}.</T> : null}
        </View>
      ) : (
        <Row style={{ gap: 12, marginTop: 12 }}>
          <Btn title="Terminei" icon="checkmark" color={forte} onPress={() => setFim(true)} />
          <Btn kind="link" title="Cancelar" color={C.muted} onPress={() => set('t-leit', 'ativo', null)} />
        </Row>
      )}
    </View>
  );
}

<<<<<<< HEAD
/** Livros que você está lendo, para escolher onde entram as páginas. */
function EscolherLivro({ lendo, sel, onSel, forte }: { lendo: Livro[]; sel?: string; onSel: (id?: string) => void; forte: string }) {
  return (
    <View style={[st.chips, { marginTop: 6 }]}>
      {lendo.map((b, k) => {
        const on = b.id === sel;
        return (
          <Pressable key={b.id ?? k} onPress={() => onSel(b.id)} accessibilityRole="radio" accessibilityState={{ selected: on }}
            style={[st.chip, { flexDirection: 'row', alignItems: 'center', gap: 6 }, on && { backgroundColor: forte, borderColor: forte }]}>
            <Ionicons name={on ? 'book' : 'book-outline'} size={14} color={on ? '#fff' : C.muted} />
            <Text style={[st.chipT, on && { color: '#fff' }]} numberOfLines={1}>{b.t}{b.pt ? ` · p. ${b.pa || 0}` : ''}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

=======
>>>>>>> 10c96717434241d43cfc92e2980b204ec3cd9a66
function PlanoLeitura({ onFechar }: { onFechar: () => void }) {
  const { set } = useStore.getState();
  const plano = useStore((s) => s.docs['t-leit']?.plano) || {};
  const [, , forte] = COR;
  return (
    <View style={st.plan}>
      <Text style={st.lab}>Quem você quer ser?</Text>
      <Row style={{ gap: 6 }}><Text style={st.pre}>Sou uma pessoa que</Text><Field doc="t-leit" path="plano.quem" placeholder="lê todos os dias" /></Row>
      <Text style={st.lab}>Torne óbvio: quando, onde e depois de quê?</Text>
      <Row style={{ gap: 8 }}>
        <View style={{ width: 92 }}><Field doc="t-leit" path="plano.quando" time placeholder="21:30" /></View>
        <Field doc="t-leit" path="plano.onde" placeholder="onde? (ex.: na cama)" />
      </Row>
      <Field doc="t-leit" path="plano.depoisT" placeholder="depois de... (ex.: escovar os dentes)" />
      <Text style={st.lab}>Torne fácil: a versão de 2 minutos</Text>
      <Field doc="t-leit" path="plano.min2" placeholder="ex.: ler 1 página" />
      <Text style={st.lab}>Torne satisfatório: a recompensa</Text>
      <Field doc="t-leit" path="plano.premio" placeholder="ex.: um chá quentinho" />
      <Text style={st.lab}>Meta de páginas por dia</Text>
      <Row style={{ gap: 6, flexWrap: 'wrap' }}>
        {[5, 10, 15, 20, 30].map((v) => (
          <Pressable key={v} onPress={() => set('t-leit', 'plano.meta', v)} style={[st.chip, (Number(plano.meta) || 10) === v && { backgroundColor: forte, borderColor: forte }]}>
            <Text style={[st.chipT, (Number(plano.meta) || 10) === v && { color: '#fff' }]}>{v} páginas</Text>
          </Pressable>
        ))}
      </Row>
      <Text style={st.lab}>Meta de livros no ano</Text>
      <Row style={{ gap: 6, flexWrap: 'wrap' }}>
        {[6, 12, 24, 36, 52].map((v) => (
          <Pressable key={v} onPress={() => set('t-leit', 'plano.metaAno', v)} style={[st.chip, (Number(plano.metaAno) || 12) === v && { backgroundColor: forte, borderColor: forte }]}>
            <Text style={[st.chipT, (Number(plano.metaAno) || 12) === v && { color: '#fff' }]}>{v} livros</Text>
          </Pressable>
        ))}
      </Row>
      <Btn kind="soft" title="Pronto" icon="checkmark" color={forte} style={{ alignSelf: 'flex-start', marginTop: 14 }}
        onPress={() => { if (!plano.criado) set('t-leit', 'plano.criado', hojeISO()); onFechar(); }} />
    </View>
  );
}

const st = StyleSheet.create({
  card: { borderRadius: R.lg, padding: 18, marginBottom: 12 },
  eyebrow: { fontFamily: F.bodySemi, fontSize: 11, color: C.muted, textTransform: 'uppercase', letterSpacing: 1.3 },
  big: { fontFamily: F.title, fontSize: 36, color: C.ink },
  bigL: { fontFamily: F.body, fontSize: 15, color: C.muted },
  quem: { fontFamily: F.titleItalic, fontSize: 17, color: C.ink, marginTop: 2 },
  plano: { flex: 1, fontFamily: F.body, fontSize: 13, color: C.muted },
  barra: { height: 8, borderRadius: 4, overflow: 'hidden', marginTop: 8 },
  barraIn: { height: 8, borderRadius: 4 },
  dia: { width: 26, height: 26, borderRadius: 13 },
  diaL: { fontFamily: F.body, fontSize: 10, color: C.muted },
  falhou: { fontFamily: F.body, fontSize: 14, color: C.ink, lineHeight: 20, marginTop: 10 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12 },
  chip: { borderWidth: 1, borderColor: C.line, borderRadius: 999, paddingHorizontal: 12, minHeight: 34, justifyContent: 'center', backgroundColor: C.surface, maxWidth: '100%' },
  chipT: { fontFamily: F.body, fontSize: 13, color: C.ink },
  acao: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, paddingHorizontal: 14, minHeight: 42, maxWidth: '100%' },
  acao2: { borderWidth: 1.5, backgroundColor: 'transparent' },
  acaoT: { fontFamily: F.bodyMed, fontSize: 14, color: '#fff', flexShrink: 1 },
  inp: { flex: 1, fontFamily: F.body, fontSize: 15, color: C.ink, borderWidth: 1, borderColor: C.line, borderRadius: R.sm, paddingHorizontal: 12, minHeight: 44, backgroundColor: C.surface },
  sec: { fontFamily: F.title, fontSize: 22, color: C.ink, marginBottom: 8, marginTop: 4 },
  livro: { backgroundColor: C.surface, borderRadius: R.lg, padding: 16, marginBottom: 10 },
  capa: { width: 40, height: 52, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  livroT: { fontFamily: F.bodySemi, fontSize: 16, color: C.ink },
  fila: { gap: 10, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: C.hair },
  filaT: { fontFamily: F.bodyMed, fontSize: 15, color: C.ink },
  sessT: { fontFamily: F.title, fontSize: 24, color: C.ink },
  timer: { fontFamily: F.bodySemi, fontSize: 48, color: C.ink, fontVariant: ['tabular-nums'], marginTop: 4 },
  plan: { backgroundColor: C.glass, borderRadius: R.md, padding: 14, marginTop: 12, gap: 4 },
  lab: { fontFamily: F.bodySemi, fontSize: 12, color: C.muted, textTransform: 'uppercase', letterSpacing: 1, marginTop: 12 },
  pre: { fontFamily: F.body, fontSize: 15, color: C.ink },
});
