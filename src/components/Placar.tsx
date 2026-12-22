import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { ICONE_DE, tomDe } from '@/lib/icones';
import { useStore } from '@/lib/store';
import { addDays, mkey, today } from '@/lib/dates';
import { Docs, MOODN, finSums, habOn, habits } from '@/lib/planner';
import { brl } from '@/lib/money';
import { discsDe, materias, MateriaPlus, minutosSemana, revisoesHoje } from '@/lib/estudos';
import { diasSeguidos, livros, paginasPeriodo, statusDe } from '@/lib/leitura';
import { HUMOR_EMOJI, jardim, nivel, resumoDia, sequencia } from '@/lib/jogo';
import { C, F, PASTEL, Tom, SOMBRA } from '@/lib/theme';

const TONS: Tom[] = ['pessego', 'sol', 'menta', 'ceu', 'lilas', 'rosa'];

type Chip = [string, string, string]; // emoji, valor, rótulo
const hm = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, '0') : ''}` : `${m}min`);

function chipsDe(rota: string, docs: Docs): Chip[] | null {
  const t = today();
  switch (rota) {
    case 'dia': {
      const r = resumoDia(docs, t);
      const d = docs['d-' + keyOf(t)] || {};
      const tl = (Array.isArray(d.tl) ? d.tl : []).filter((x: any) => x?.t);
      return [['🔥', String(sequencia(docs).dias), 'dias seguidos'], ['⭐', `+${nivel(docs).xpHoje}`, 'XP hoje'], ['✅', `${tl.filter((x: any) => x.ok).length}/${tl.length}`, 'tarefas'], ['💧', `${r.agua}/8`, 'copos']];
    }
    case 'mes': {
      const j = jardim(docs);
      const metas = [0, 1, 2].map((i) => docs['m-' + mkey(t)]?.metas?.[i]).filter((x: any) => x?.t);
      return [['🌱', String(j.brotos), 'brotos no mês'], ['🌷', String(j.flores), 'flores'], ['🎯', `${metas.filter((x: any) => x.ok).length}/${metas.length || 3}`, 'metas do mês']];
    }
    case 'habitos': {
      const hs = habits(docs);
      if (!hs.length) return [['✨', '0', 'hábitos'], ['🌱', 'comece', 'com 1 só']];
      const hoje = hs.filter((h) => habOn(docs, h.id, t)).length;
      let feitos = 0;
      for (let i = 1; i <= t.getDate(); i++) feitos += hs.filter((h) => habOn(docs, h.id, new Date(t.getFullYear(), t.getMonth(), i))).length;
      let melhor = 0, nome = '';
      hs.forEach((h) => {
        let d = habOn(docs, h.id, t) ? t : addDays(t, -1), n = 0;
        while (n < 400 && habOn(docs, h.id, d)) { n++; d = addDays(d, -1); }
        if (n > melhor) { melhor = n; nome = String(h.n || ''); }
      });
      return [['✨', `${hoje}/${hs.length}`, 'hoje'], ['📅', `${Math.round((feitos / (hs.length * t.getDate())) * 100)}%`, 'do mês'], ['🔥', String(melhor), nome ? `seguidos: ${nome}` : 'dias seguidos']];
    }
    case 'financas': {
      const f = finSums(docs, t);
      const l: Chip[] = [[f.bal >= 0 ? '💰' : '⚠️', brl(f.bal), 'saldo do mês'], ['📉', brl(f.out), 'saídas']];
      if (f.goal) l.push(['🐷', `${Math.max(0, Math.min(100, Math.round((Math.max(0, f.bal) / f.goal) * 100)))}%`, 'da meta']);
      return l;
    }
    case 'estudos':
    case 'estudo': {
      let feitos = 0;
      (materias(docs) as MateriaPlus[]).forEach((m) => discsDe(m).forEach((d) => d.top.forEach((x) => { if (x.ok) feitos++; })));
      let dias = 0, d = resumoDia(docs, t).estMin ? t : addDays(t, -1);
      while (dias < 400 && resumoDia(docs, d).estMin) { dias++; d = addDays(d, -1); }
      return [['⏱️', hm(minutosSemana(docs)), 'nos últimos 7 dias'], ['🔥', String(dias), 'dias estudando'], ['📚', String(feitos), 'assuntos concluídos'], ['🔁', String(revisoesHoje(docs).length), 'revisões hoje']];
    }
    case 'leitura': {
      const ano = String(t.getFullYear());
      const lidos = livros(docs).filter((b) => statusDe(b) === 'lido' && String(b.e || '').startsWith(ano)).length;
      return [['📖', String(paginasPeriodo(docs, 7)), 'páginas na semana'], ['🔥', String(diasSeguidos(docs)), 'dias lendo'], ['🏆', String(lidos), `livros em ${ano}`]];
    }
    case 'emocoes': {
      const c = MOODN.map(() => 0);
      for (let i = 1; i <= t.getDate(); i++) { const m = resumoDia(docs, new Date(t.getFullYear(), t.getMonth(), i)).mood; if (m) c[m - 1]++; }
      const tot = c.reduce((a, b) => a + b, 0);
      const top = c.indexOf(Math.max(...c));
      return tot ? [[HUMOR_EMOJI[top], MOODN[top], 'mais frequente'], ['📝', String(tot), 'dias marcados']] : [['💭', '0', 'dias marcados'], ['👆', 'toque', 'num dia']];
    }
    case 'sono': {
      let n = 0;
      for (let i = 0; i < 7; i++) if (docs['d-' + keyOf(addDays(t, -i))]?.wake) n++;
      return [['🌙', `${n}/7`, 'noites anotadas'], ['😴', String(resumoDia(docs, t).fechado ? '✓' : '·'), 'dia fechado']];
    }
    default:
      return null;
  }
}
const keyOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// Finanças não entra: o saldo já aparece em destaque no cartão grafite
export const TEM_PLACAR = ['dia', 'mes', 'habitos', 'estudos', 'estudo', 'leitura', 'emocoes', 'sono'];

/** Placar da página: os números que fazem querer voltar, com emojis. */
export function Placar({ rota }: { rota: string }) {
  const docs = useStore((s) => s.docs);
  const off = useStore((s) => s.docs['t-cfg']?.app?.jogo === false);
  const chips = useMemo(() => (off ? null : chipsDe(rota, docs)), [rota, docs, off]);
  if (!chips) return null;
  return (
    <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14 }}>
      {chips.map(([e, v, l], i) => (
        <View key={l} style={st.chip} accessibilityLabel={`${v} ${l}`}>
          {ICONE_DE[e] ? <Ionicons name={ICONE_DE[e] as any} size={17} color={PASTEL[tomDe(e) === 'areia' ? TONS[i % TONS.length] : tomDe(e)].fg} /> : <Text style={{ fontSize: 16 }}>{e}</Text>}
          <Text style={st.v} numberOfLines={1} adjustsFontSizeToFit>{v}</Text>
          <Text style={st.l} numberOfLines={2}>{l}</Text>
        </View>
      ))}
    </View>
  );
}

const st = StyleSheet.create({
  // 4 quadradinhos coloridos lado a lado (cabem no celular sem cortar)
  chip: { ...SOMBRA, flex: 1, minWidth: 0, alignItems: 'center', gap: 2, borderRadius: 16, paddingHorizontal: 6, paddingVertical: 12, backgroundColor: C.surface },
  v: { fontFamily: F.bodySemi, fontSize: 17, color: C.ink, marginTop: 4, fontVariant: ['tabular-nums'] },
  l: { fontFamily: F.body, fontSize: 11, color: C.muted, textAlign: 'center', lineHeight: 14 },
});
