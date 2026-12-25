import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import { useMemo } from 'react';
import { create } from 'zustand';

import type { Item, Itens, Mapa, Tipo } from './tipos';

export type EstadoSync = 'local' | 'conectando' | 'salvo' | 'salvando' | 'offline' | 'erro';

type Guardado = { itens: Itens; sujos: Record<string, number>; cursor: number };
type Loja = Guardado & { dono: string | null; pronto: boolean; sync: EstadoSync };

const VAZIO: Guardado = { itens: {}, sujos: {}, cursor: 0 };
const chaveDe = (dono: string) => `alvorada/dados/${dono}`;

export const useLoja = create<Loja>(() => ({ ...VAZIO, dono: null, pronto: false, sync: 'local' }));

export const novoId = () => Crypto.randomUUID().slice(0, 13);
export const chaveDia = (ritualId: string, data: string) => `dia_${ritualId}_${data}`;

async function lerGuardado(dono: string): Promise<Guardado> {
  try {
    return { ...VAZIO, ...JSON.parse((await AsyncStorage.getItem(chaveDe(dono))) || '{}') };
  } catch {
    return VAZIO;
  }
}

let timer: ReturnType<typeof setTimeout> | null = null;
let fila: Promise<unknown> = Promise.resolve();

/** grava agora no aparelho */
export function gravarJa() {
  if (timer) clearTimeout(timer);
  timer = null;
  const { dono, pronto, itens, sujos, cursor } = useLoja.getState();
  if (!dono || !pronto) return fila;
  const texto = JSON.stringify({ itens, sujos, cursor });
  fila = fila.then(() => AsyncStorage.setItem(chaveDe(dono), texto)).catch(() => {});
  return fila;
}

export function gravar() {
  if (timer) clearTimeout(timer);
  timer = setTimeout(gravarJa, 250);
}

/** abre os dados de uma conta; o que foi feito sem conta entra nela */
export async function abrir(uid: string | null) {
  const dono = uid ?? 'local';
  await gravarJa();
  useLoja.setState({ pronto: false, dono });
  const g = await lerGuardado(dono);
  if (uid) {
    const solto = await lerGuardado('local');
    if (Object.keys(solto.itens).length) {
      const itens = { ...g.itens };
      const sujos = { ...g.sujos };
      Object.entries(solto.itens).forEach(([k, it]) => {
        if (itens[k] && itens[k].em >= it.em) return;
        itens[k] = it;
        sujos[k] = it.em;
      });
      g.itens = itens;
      g.sujos = sujos;
      await AsyncStorage.setItem(chaveDe(dono), JSON.stringify(g));
      await AsyncStorage.removeItem(chaveDe('local'));
    }
  }
  if (useLoja.getState().dono !== dono) return;
  useLoja.setState({ ...g, dono, pronto: true, sync: uid ? 'conectando' : 'local' });
}

/** apaga do aparelho a cópia de uma conta */
export async function esquecer(dono: string) {
  if (timer) clearTimeout(timer);
  timer = null;
  if (useLoja.getState().dono === dono) useLoja.setState({ ...VAZIO, pronto: false, dono: null });
  await fila;
  await AsyncStorage.removeItem(chaveDe(dono));
}

let aoMudar: () => void = () => {};
export const avisarMudanca = (f: () => void) => { aoMudar = f; };

/** depois de trocar vários itens de uma vez: grava e manda para a nuvem */
export function avisarLote() {
  gravar();
  aoMudar();
}

export function salvar<K extends Tipo>(t: K, chave: string, d: Mapa[K], apagado = false) {
  useLoja.setState((s) => {
    const em = Math.max(Date.now(), (s.itens[chave]?.em ?? 0) + 1);
    return { itens: { ...s.itens, [chave]: { t, em, apagado, d } }, sujos: { ...s.sujos, [chave]: em } };
  });
  gravar();
  aoMudar();
}

export function apagar(chave: string) {
  const it = useLoja.getState().itens[chave];
  if (it) salvar(it.t, chave, it.d, true);
}

export function apagarRitual(id: string) {
  const { itens } = useLoja.getState();
  Object.keys(itens).filter((k) => k.startsWith(`dia_${id}_`) && !itens[k].apagado).forEach(apagar);
  apagar(`ritual_${id}`);
}

export function listar<K extends Tipo>(itens: Itens, t: K): Mapa[K][] {
  return Object.values(itens).filter((i) => i.t === t && !i.apagado).map((i) => (i as Item<K>).d);
}

export function useLista<K extends Tipo>(t: K): Mapa[K][] {
  const itens = useLoja((s) => s.itens);
  return useMemo(() => listar(itens, t), [itens, t]);
}

export function useRituais() {
  const l = useLista('ritual');
  return useMemo(() => [...l].sort((a, b) => a.ordem - b.ordem), [l]);
}

export function useItem<K extends Tipo>(t: K, chave: string): Mapa[K] | undefined {
  return useLoja((s) => {
    const i = s.itens[chave];
    return i && i.t === t && !i.apagado ? (i as Item<K>).d : undefined;
  });
}

/** dias respondidos de um ritual, do mais antigo ao mais novo */
export function useDias(ritualId: string) {
  const l = useLista('dia');
  return useMemo(() => l.filter((d) => d.ritualId === ritualId).sort((a, b) => a.data.localeCompare(b.data)), [l, ritualId]);
}
