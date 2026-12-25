import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import * as Local from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { create } from 'zustand';

type Guardado = { sal: string; hash: string; digital: boolean; erros: number; ate: number };
type Trava = { carregou: boolean; temPin: boolean; digital: boolean; trancado: boolean };

const CHAVE = 'alvorada_pin';
const web = Platform.OS === 'web';
export const useTrava = create<Trava>(() => ({ carregou: false, temPin: false, digital: false, trancado: false }));

const ler = async (): Promise<Guardado | null> => {
  try {
    const t = web ? await AsyncStorage.getItem(CHAVE) : await SecureStore.getItemAsync(CHAVE);
    return t ? JSON.parse(t) : null;
  } catch { return null; }
};
const gravar = (g: Guardado) => (web ? AsyncStorage.setItem(CHAVE, JSON.stringify(g)) : SecureStore.setItemAsync(CHAVE, JSON.stringify(g)));
const hash = (sal: string, pin: string) => Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${sal}:${pin}`);

export async function carregarTrava() {
  const g = await ler();
  useTrava.setState({ carregou: true, temPin: !!g, digital: !!g?.digital, trancado: !!g });
}

export async function criarPin(pin: string) {
  const sal = Crypto.randomUUID();
  await gravar({ sal, hash: await hash(sal, pin), digital: false, erros: 0, ate: 0 });
  useTrava.setState({ temPin: true, digital: false, trancado: false });
}

export async function tirarPin() {
  if (web) await AsyncStorage.removeItem(CHAVE);
  else await SecureStore.deleteItemAsync(CHAVE);
  useTrava.setState({ temPin: false, digital: false, trancado: false });
}

/** devolve null se abriu, ou a mensagem de erro */
export async function tentarPin(pin: string): Promise<string | null> {
  const g = await ler();
  if (!g) { useTrava.setState({ trancado: false, temPin: false }); return null; }
  const falta = Math.ceil((g.ate - Date.now()) / 1000);
  if (falta > 0) return `Muitas tentativas. Espere ${falta} segundos.`;
  if ((await hash(g.sal, pin)) === g.hash) {
    await gravar({ ...g, erros: 0, ate: 0 });
    useTrava.setState({ trancado: false });
    return null;
  }
  const erros = g.erros + 1;
  await gravar({ ...g, erros, ate: erros % 5 === 0 ? Date.now() + 30000 * (erros / 5) : 0 });
  return erros % 5 === 0 ? 'Muitas tentativas. Espere um pouco.' : 'PIN errado.';
}

export async function temDigital() {
  if (web) return false;
  return (await Local.hasHardwareAsync()) && (await Local.isEnrolledAsync());
}

export async function abrirComDigital() {
  const r = await Local.authenticateAsync({ promptMessage: 'Abrir o Alvorada', cancelLabel: 'Usar PIN', disableDeviceFallback: true });
  if (r.success) useTrava.setState({ trancado: false });
  return r.success;
}

export async function ligarDigital(sim: boolean) {
  const g = await ler();
  if (!g) return;
  if (sim && !(await abrirComDigital())) return;
  await gravar({ ...g, digital: sim });
  useTrava.setState({ digital: sim });
}

export const trancar = () => { if (useTrava.getState().temPin) useTrava.setState({ trancado: true }); };
