import Svg, { Path } from 'react-native-svg';

const D = {
  sol: 'M3 18h18M6 14a6 6 0 0 1 12 0M12 3v2M4.2 7.2l1.4 1.4M19.8 7.2l-1.4 1.4M8 21h8',
  grafico: 'M4 19h16M5 15l4-5 4 3 6-8',
  carta: 'M3 6h18v12H3zM3 7l9 7 9-7',
  ajustes: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4',
  voltar: 'M15 5l-7 7 7 7',
  ir: 'M9 5l7 7-7 7',
  fechar: 'M6 6l12 12M18 6L6 18',
  mais: 'M12 5v14M5 12h14',
  mic: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3',
  certo: 'M5 12.5l4.5 4.5L19 7.5',
  cima: 'M6 15l6-6 6 6',
  baixo: 'M6 9l6 6 6-6',
  cadeado: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  lapis: 'M4 20l1-4L16 5l3 3L8 19z',
  apagar: 'M9 6h11v12H9l-6-6zM12 10l4 4M16 10l-4 4',
};
export type NomeIcone = keyof typeof D;

export function Icone({ n, cor, tam = 22 }: { n: NomeIcone; cor: string; tam?: number }) {
  return (
    <Svg width={tam} height={tam} viewBox="0 0 24 24" fill="none">
      <Path d={D[n]} stroke={cor} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

const BOCAS = ['M8 16.5c2-3 6-3 8 0', 'M8.5 16c1.8-1.5 5.2-1.5 7 0', 'M8.5 15.5h7', 'M8.5 14.5c1.8 1.7 5.2 1.7 7 0', 'M8 14c1.5 3.6 6.5 3.6 8 0z'];
export function Rosto({ v, cor, tam = 34 }: { v: number; cor: string; tam?: number }) {
  return (
    <Svg width={tam} height={tam} viewBox="0 0 24 24" fill="none">
      <Path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9 9.6v.6M15 9.6v.6" stroke={cor} strokeWidth={1.7} strokeLinecap="round" />
      <Path d={BOCAS[v - 1]} stroke={cor} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
