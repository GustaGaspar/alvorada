import { useColorScheme } from 'react-native';

import { useAparencia } from '@/lib/aparencia';

export const fontes = {
  titulo: 'Fraunces_600SemiBold',
  pergunta: 'Fraunces_400Regular',
  italico: 'Fraunces_400Regular_Italic',
  texto: 'DMSans_400Regular',
  medio: 'DMSans_500Medium',
  forte: 'DMSans_700Bold',
};

const claro = {
  bg: '#F3F1F8', card: '#FFFFFF', ink: '#231C3D', muted: '#645D7E', line: '#DDD8E8', chip: '#E8E4F1',
  acao: '#2B1D55', acaoTexto: '#FFFFFF', bad: '#B3261E',
};
const escuro: typeof claro = {
  bg: '#15112A', card: '#211B3D', ink: '#F1EEF9', muted: '#ABA3C6', line: '#372F59', chip: '#2C2550',
  acao: '#F2A07B', acaoTexto: '#231C3D', bad: '#FF8A80',
};

export type Cores = typeof claro;
export function useEscuro() {
  const sistema = useColorScheme();
  const tema = useAparencia((s) => s.tema);
  return tema === 'auto' ? sistema === 'dark' : tema === 'escuro';
}
export const useCores = () => (useEscuro() ? escuro : claro);

export const CORES: Record<string, { nome: string; claro: string; escuro: string }> = {
  coral: { nome: 'Coral', claro: '#CF5440', escuro: '#E8745F' },
  violeta: { nome: 'Violeta', claro: '#7A55C7', escuro: '#9C7BE3' },
  ambar: { nome: 'Âmbar', claro: '#A86E0C', escuro: '#D3962F' },
  verde: { nome: 'Verde', claro: '#27805C', escuro: '#3FA37A' },
  azul: { nome: 'Azul', claro: '#2F72B8', escuro: '#5394DB' },
  rosa: { nome: 'Rosa', claro: '#BC4680', escuro: '#DD6BA2' },
};
export function useCorRitual() {
  const e = useEscuro();
  return (k?: string) => (CORES[k ?? ''] ?? CORES.coral)[e ? 'escuro' : 'claro'];
}

// o céu do ritual: da noite até o sol nascer, conforme a pessoa responde
const CEU: [number[], number[], number[]][] = [
  [[14, 10, 34], [26, 19, 62], [43, 29, 85]],
  [[26, 19, 62], [62, 35, 100], [128, 54, 98]],
  [[43, 29, 85], [122, 48, 98], [188, 78, 62]],
];
export function ceu(p: number): [string, string, string] {
  const x = Math.min(0.9999, Math.max(0, p)) * (CEU.length - 1);
  const i = Math.floor(x);
  const f = x - i;
  return CEU[i].map((c, k) => `rgb(${c.map((v, j) => Math.round(v + (CEU[i + 1][k][j] - v) * f)).join(',')})`) as [string, string, string];
}
