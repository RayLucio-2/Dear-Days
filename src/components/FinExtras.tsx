/**
 * Partes novas de Finanças: trazer o mês anterior, orçamento por categoria,
 * para onde foi o dinheiro e caixinhas que acumulam mês a mês.
 */
import { useState } from 'react';
import { StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useStore } from '@/lib/store';
import { ABR, addMonths, MESES, mkey, today } from '@/lib/dates';
import { brl, num } from '@/lib/money';
import { HAB_CORES, VARIA } from '@/lib/planner';
import {
  caixinhas, copiarMes, guardadoNoMes, mesBase, mesesParaMeta, mesVazio, moverCx, novaCaixinha, orcamento, paraOndeFoi, partDoMes, saldoCx,
} from '@/lib/fin';
import { success } from '@/lib/actions';
import { Btn, Card, Field, Fold, IconBtn, Row, T, s as ui } from './ui';
import { C, F, R } from '@/lib/theme';

const nomeMes = (d: Date) => MESES[d.getMonth()].toLowerCase();

/** Barrinha de progresso. */
function Barra({ pc, cor, fundo = C.sand }: { pc: number; cor: string; fundo?: string }) {
  return <View style={[st.track, { backgroundColor: fundo }]}><View style={[st.fill, { width: `${Math.max(0, Math.min(1, pc)) * 100}%`, backgroundColor: cor }]} /></View>;
}

/* ---------- Contas que repetem ---------- */
/** Mês vazio: oferece trazer entradas e contas fixas do último mês preenchido. */
export function RepetirMes({ d, strong }: { d: Date; strong: string }) {
  const docs = useStore((s) => s.docs);
  const auto = !!docs['t-fin']?.auto;
  if (!mesVazio(docs, d)) return null;
  const base = mesBase(docs, d);
  if (!base) return null;
  return (
    <Card style={{ gap: 8 }}>
      <Row style={{ gap: 8 }}><Ionicons name="repeat" size={18} color={strong} /><Text style={[ui.t, { fontFamily: F.bodySemi, flex: 1 }]}>Começar {nomeMes(d)} igual a {nomeMes(base)}?</Text></Row>
      <T muted small>Traz as entradas, as contas fixas (com o dia de vencimento) e a meta de economia. Nada vem marcado como pago, e você pode mudar qualquer valor depois.</T>
      <Btn title={`Trazer de ${nomeMes(base)}`} icon="copy-outline" color={strong} onPress={() => { copiarMes(docs, base, d); success(); }} style={{ alignSelf: 'flex-start' }} />
      <Row style={{ gap: 10 }}>
        <Switch value={auto} onValueChange={(v) => useStore.getState().set('t-fin', 'auto', v)} trackColor={{ true: strong }} accessibilityLabel="Fazer isso sozinho todo mês" />
        <T style={{ flex: 1 }}>Fazer isso sozinho quando um mês novo começar</T>
      </Row>
    </Card>
  );
}

/* ---------- Orçamento por categoria ---------- */
export function Orcamento({ d, strong }: { d: Date; strong: string }) {
  const docs = useStore((s) => s.docs);
  const [editar, setEditar] = useState(false);
  const l = orcamento(docs, d);
  const comLimite = l.filter((x) => x.lim);
  const parte = partDoMes(d);
  const totLim = comLimite.reduce((t, x) => t + x.lim, 0), totGasto = comLimite.reduce((t, x) => t + x.gasto, 0);
  const cor = (pc: number) => (pc > 1 ? C.danger : pc >= 0.8 ? '#C9973F' : C.ok);

  return (
    <Fold id="fin-orc" title="Orçamento do mês" icon="pie-chart-outline" color={strong}
      summary={comLimite.length ? `${brl(totGasto)} de ${brl(totLim)}` : 'defina limites por categoria'}>
      {!comLimite.length && !editar ? (
        <T muted style={{ lineHeight: 20, marginBottom: 8 }}>Escolha quanto quer gastar por mês em cada categoria (mercado, lanches, transporte…). A barra mostra quanto já foi e avisa quando estiver perto do limite.</T>
      ) : null}
      {!editar ? (
        <>
          {comLimite.map((x) => {
            const ritmoAlto = x.pc < 1 && parte > 0 && parte < 1 && x.pc > parte + 0.15;
            return (
              <View key={x.i} style={{ marginBottom: 12 }}>
                <Row style={{ justifyContent: 'space-between' }}>
                  <Text style={[ui.t, { fontFamily: F.bodyMed }]}>{x.n}</Text>
                  <Text style={[ui.t, ui.num, { fontSize: 14 }]}>{brl(x.gasto)} <Text style={{ color: C.muted }}>de {brl(x.lim)}</Text></Text>
                </Row>
                <Barra pc={x.pc} cor={cor(x.pc)} />
                <T muted small style={{ marginTop: 3 }}>
                  {x.resta < 0 ? `Passou ${brl(-x.resta)} do limite.` : x.pc >= 0.8 ? `Atenção: restam ${brl(x.resta)}.` : `Restam ${brl(x.resta)}.`}
                  {ritmoAlto ? ' No ritmo de agora, passa do limite antes do fim do mês.' : ''}
                </T>
              </View>
            );
          })}
          {l.filter((x) => !x.lim).length ? (
            <T muted small style={{ marginBottom: 8 }}>Sem limite: {l.filter((x) => !x.lim).map((x) => `${x.n} ${brl(x.gasto)}`).join(' · ')}</T>
          ) : null}
          <Btn kind="soft" title={comLimite.length ? 'Mudar limites' : 'Definir limites'} icon="create-outline" color={strong} onPress={() => setEditar(true)} style={{ alignSelf: 'flex-start' }} />
        </>
      ) : (
        <>
          <T muted small style={{ marginBottom: 6 }}>Os limites valem para todos os meses. Deixe em branco a categoria sem limite.</T>
          {VARIA.map((n, i) => (
            <Row key={n}>
              <Text style={st.lbl}>{n}</Text>
              <Field doc="t-fin" path={`orc.${i}`} placeholder="R$" keyboardType="decimal-pad" style={st.money} />
            </Row>
          ))}
          <Btn kind="soft" title="Pronto" icon="checkmark" color={strong} onPress={() => setEditar(false)} style={{ alignSelf: 'flex-start', marginTop: 10 }} />
        </>
      )}
    </Fold>
  );
}

/* ---------- Para onde foi o dinheiro ---------- */
export function ParaOnde({ d, strong }: { d: Date; strong: string }) {
  const docs = useStore((s) => s.docs);
  const [todas, setTodas] = useState(false);
  const { fatias, total, totalAntes } = paraOndeFoi(docs, d);
  if (!fatias.length) return null;
  const max = fatias[0].v;
  const ant = addMonths(d, -1);
  const dif = total - totalAntes;
  const mostra = todas ? fatias : fatias.slice(0, 6);
  return (
    <Card title="Para onde foi o dinheiro">
      {totalAntes ? (
        <T style={{ marginBottom: 10, lineHeight: 20 }}>
          {Math.abs(dif) < 1 ? `Igual a ${nomeMes(ant)}.` : dif > 0
            ? `${brl(dif)} a mais que em ${nomeMes(ant)} (${Math.round((dif / totalAntes) * 100)}%).`
            : `${brl(-dif)} a menos que em ${nomeMes(ant)}. Boa!`}
        </T>
      ) : null}
      {mostra.map((x) => {
        const delta = x.antes ? (x.v - x.antes) / x.antes : null;
        return (
          <View key={x.k} style={{ marginBottom: 10 }}>
            <Row style={{ justifyContent: 'space-between' }}>
              <Text style={[ui.t, { flex: 1 }]} numberOfLines={1}>{x.n}</Text>
              <Text style={[ui.t, ui.num, { fontSize: 14 }]}>{brl(x.v)}</Text>
            </Row>
            <Barra pc={x.v / max} cor={strong} />
            <T muted small style={{ marginTop: 2 }}>
              {total ? `${Math.round((x.v / total) * 100)}% do que saiu` : ''}
              {delta == null ? (x.antes === 0 && totalAntes ? ` · não teve em ${ABR[ant.getMonth()]}` : '') : Math.abs(delta) < 0.05 ? ` · parecido com ${ABR[ant.getMonth()]}` : ` · ${delta > 0 ? '↑' : '↓'} ${Math.round(Math.abs(delta) * 100)}% vs ${ABR[ant.getMonth()]}`}
            </T>
          </View>
        );
      })}
      {fatias.length > 6 ? <Btn kind="link" title={todas ? 'ver menos' : `ver todas (${fatias.length})`} color={C.accent} onPress={() => setTodas(!todas)} style={{ alignSelf: 'flex-start' }} /> : null}
    </Card>
  );
}

/* ---------- Caixinhas ---------- */
export function Caixinhas({ d, strong, metaMes }: { d: Date; strong: string; metaMes: number }) {
  const docs = useStore((s) => s.docs);
  const { remove } = useStore.getState();
  const l = caixinhas(docs);
  const [nova, setNova] = useState({ n: '', meta: '' });
  const [abrir, setAbrir] = useState(false);
  const noMes = guardadoNoMes(docs, d);
  const total = l.reduce((t, c) => t + saldoCx(c), 0);
  const ehMesAtual = mkey(d) === mkey(today());

  return (
    <Fold id="fin-cx" title="Caixinhas" icon="wallet-outline" color={C.ok}
      summary={l.length ? `${brl(total)} guardados` : 'reserva, viagem, sonho'}>
      {!l.length ? <T muted style={{ lineHeight: 20, marginBottom: 8 }}>Separe o dinheiro por objetivo. O que você guarda vai somando de um mês para o outro.</T> : (
        <T style={{ marginBottom: 10 }}>
          Em {nomeMes(d)}: {noMes >= 0 ? `guardou ${brl(noMes)}` : `tirou ${brl(-noMes)}`}{metaMes ? ` de ${brl(metaMes)} que queria guardar` : ''}.
        </T>
      )}
      {metaMes ? <View style={{ marginBottom: 12 }}><Barra pc={noMes / metaMes} cor={C.ok} /></View> : null}
      {l.map((c, i) => <CaixinhaItem key={c.id} c={c} cor={HAB_CORES[(c.cor ?? i) % HAB_CORES.length].c[2]} dia={ehMesAtual ? today() : new Date(d.getFullYear(), d.getMonth(), 15)} onApagar={() => remove('t-cx', 'l', i)} />)}
      {abrir ? (
        <View style={st.form}>
          <TextInput style={st.inp} value={nova.n} onChangeText={(v) => setNova({ ...nova, n: v })} placeholder="Para quê? (ex.: reserva de emergência)" placeholderTextColor={C.placeholder} />
          <TextInput style={st.inp} value={nova.meta} onChangeText={(v) => setNova({ ...nova, meta: v })} placeholder="Meta em R$ (opcional)" keyboardType="decimal-pad" placeholderTextColor={C.placeholder} />
          <Row>
            <Btn title="Criar" color={C.ok} disabled={!nova.n.trim()} onPress={() => { novaCaixinha(nova.n, nova.meta); setNova({ n: '', meta: '' }); setAbrir(false); success(); }} />
            <Btn kind="link" title="Cancelar" color={C.muted} onPress={() => setAbrir(false)} />
          </Row>
        </View>
      ) : <Btn kind="soft" title="+ Nova caixinha" color={C.ok} onPress={() => setAbrir(true)} style={{ alignSelf: 'flex-start', marginTop: 6 }} />}
    </Fold>
  );
}

function CaixinhaItem({ c, cor, dia, onApagar }: { c: ReturnType<typeof caixinhas>[number]; cor: string; dia: Date; onApagar: () => void }) {
  const [v, setV] = useState('');
  const [apagar, setApagar] = useState(false);
  const saldo = saldoCx(c), meta = num(c.meta);
  const faltam = mesesParaMeta(c);
  const valor = num(v);
  const ultimos = (Array.isArray(c.mov) ? c.mov : []).slice(-3).reverse();
  return (
    <View style={st.cx}>
      <Row style={{ gap: 10 }}>
        <View style={[st.cxIc, { backgroundColor: cor }]}><Ionicons name="wallet" size={16} color="#fff" /></View>
        <View style={{ flex: 1 }}>
          <Text style={[ui.t, { fontFamily: F.bodySemi }]}>{c.n}</Text>
          <T muted small>{meta ? `${brl(saldo)} de ${brl(meta)} · ${Math.round(Math.min(1, saldo / meta) * 100)}%` : brl(saldo)}</T>
        </View>
        {apagar ? (
          <Row style={{ gap: 8 }}>
            <Btn kind="link" title="Apagar" color={C.danger} onPress={onApagar} />
            <Btn kind="link" title="Voltar" color={C.muted} onPress={() => setApagar(false)} />
          </Row>
        ) : <IconBtn icon="trash-outline" label={`Apagar ${c.n}`} size={16} color={C.faint} onPress={() => setApagar(true)} />}
      </Row>
      {meta ? <Barra pc={saldo / meta} cor={cor} /> : null}
      {meta && saldo >= meta ? <T style={{ marginTop: 4, color: C.ok }}>Meta alcançada!</T> : faltam ? <T muted small style={{ marginTop: 4 }}>No seu ritmo, chega lá em uns {faltam} {faltam === 1 ? 'mês' : 'meses'}.</T> : null}
      <Row style={{ gap: 8, marginTop: 8 }}>
        <TextInput style={[st.inp, { flex: 1 }]} value={v} onChangeText={setV} placeholder="R$" keyboardType="decimal-pad" placeholderTextColor={C.placeholder} accessibilityLabel={`Valor para ${c.n}`} />
        <Btn kind="soft" title="Guardar" color={C.ok} disabled={!valor} onPress={() => { moverCx(c.id, valor, dia); setV(''); success(); }} style={{ minHeight: 40 }} />
        <Btn kind="link" title="Tirar" color={C.muted} disabled={!valor || valor > saldo} onPress={() => { moverCx(c.id, -valor, dia); setV(''); }} />
      </Row>
      {ultimos.length ? (
        <T muted small style={{ marginTop: 6 }}>
          {ultimos.map((m) => `${m.v >= 0 ? '+' : '−'}${brl(Math.abs(m.v))} em ${String(m.d).slice(8, 10)}/${String(m.d).slice(5, 7)}`).join(' · ')}
        </T>
      ) : null}
    </View>
  );
}

const st = StyleSheet.create({
  track: { height: 10, borderRadius: 5, marginTop: 6, overflow: 'hidden' },
  fill: { height: 10, borderRadius: 5 },
  lbl: { flex: 1, fontFamily: F.body, fontSize: 14, color: C.ink },
  money: { flex: 0, width: 110, textAlign: 'right' },
  form: { marginTop: 12, gap: 8, backgroundColor: C.bg, borderRadius: R.md, padding: 12 },
  inp: { fontFamily: F.body, fontSize: 15, color: C.ink, borderWidth: 1, borderColor: C.hair, borderRadius: R.sm, paddingHorizontal: 10, minHeight: 42, backgroundColor: C.surface },
  cx: { backgroundColor: C.bg, borderRadius: R.md, padding: 12, marginBottom: 10 },
  cxIc: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
});

