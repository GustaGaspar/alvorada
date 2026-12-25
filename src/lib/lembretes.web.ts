import type { Carta, Ritual } from './tipos';

// no navegador não há lembrete: só o app instalado avisa
export const temLembrete = false;
export const pedirPermissao = async () => false;
export const reprogramar = async (_r: Ritual[], _c: Carta[]) => {};
export const ouvirToque = (_ir: (rota: string) => void) => () => {};
