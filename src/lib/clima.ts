/**
 * Clima do dia pela cidade escolhida em Personalização (t-cfg.app.cidade).
 * Usa o Open-Meteo (gratuito, sem chave). Guarda no aparelho por 1 hora para não pedir toda hora.
 * Só o nome da cidade e as coordenadas dela saem do app.
 */
import { useEffect, useState } from 'react';

export type Clima = { cidade: string; temp: number; codigo: number; icone: string };
const KEY = 'dd-clima';
const HORA = 60 * 60 * 1000;
const LS: Storage | undefined = (globalThis as any).localStorage;

/** Ícone de linha para o código do tempo (WMO). */
export function iconeDoTempo(c: number) {
  if (c === 0) return 'sunny-outline';
  if (c <= 2) return 'partly-sunny-outline';
  if (c === 3 || c === 45 || c === 48) return 'cloudy-outline';
  if (c >= 95) return 'thunderstorm-outline';
  if (c >= 71 && c <= 77) return 'snow-outline';
  return 'rainy-outline';
}

const UF: Record<string, string> = {
  Acre: 'AC', Alagoas: 'AL', 'Amapá': 'AP', Amazonas: 'AM', Bahia: 'BA', 'Ceará': 'CE', 'Distrito Federal': 'DF', 'Espírito Santo': 'ES', 'Goiás': 'GO',
  'Maranhão': 'MA', 'Mato Grosso': 'MT', 'Mato Grosso do Sul': 'MS', 'Minas Gerais': 'MG', 'Pará': 'PA', 'Paraíba': 'PB', 'Paraná': 'PR', Pernambuco: 'PE',
  'Piauí': 'PI', 'Rio de Janeiro': 'RJ', 'Rio Grande do Norte': 'RN', 'Rio Grande do Sul': 'RS', 'Rondônia': 'RO', Roraima: 'RR', 'Santa Catarina': 'SC',
  'São Paulo': 'SP', Sergipe: 'SE', Tocantins: 'TO',
};

async function buscar(cidade: string): Promise<Clima | null> {
  const g = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cidade)}&count=1&language=pt&format=json`).then((r) => r.json());
  const p = g?.results?.[0];
  if (!p) return null;
  const f = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${p.latitude}&longitude=${p.longitude}&current=temperature_2m,weather_code&timezone=auto`).then((r) => r.json());
  const temp = Math.round(Number(f?.current?.temperature_2m));
  const codigo = Number(f?.current?.weather_code) || 0;
  if (!Number.isFinite(temp)) return null;
  const uf = p.country_code === 'BR' ? UF[String(p.admin1 || '')] : '';
  const sigla = uf ? `/${uf}` : '';
  return { cidade: `${p.name}${sigla}`, temp, codigo, icone: iconeDoTempo(codigo) };
}

function lerCache(nome: string): Clima | null {
  try { const x = JSON.parse(LS?.getItem(KEY) || 'null'); return x && x.q === nome && Date.now() - x.t < HORA ? x.c : null; } catch { return null; }
}

export function useClima(cidade?: string) {
  const nome = String(cidade || '').trim();
  const [res, setRes] = useState<{ q: string; c: Clima | null }>({ q: '', c: null });
  useEffect(() => {
    if (!nome || lerCache(nome)) return;
    let vivo = true;
    buscar(nome).then((r) => {
      if (!vivo) return;
      setRes({ q: nome, c: r });
      try { if (r) LS?.setItem(KEY, JSON.stringify({ q: nome, t: Date.now(), c: r })); } catch {}
    }).catch(() => {});
    return () => { vivo = false; };
  }, [nome]);
  if (!nome) return null;
  return lerCache(nome) ?? (res.q === nome ? res.c : null);
}
