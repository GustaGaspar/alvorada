import AsyncStorage from '@react-native-async-storage/async-storage';
import { Appearance, Platform } from 'react-native';
import { create } from 'zustand';

export type Aparencia = 'auto' | 'claro' | 'escuro';

const CHAVE = 'alvorada_tema';
export const useAparencia = create<{ carregou: boolean; tema: Aparencia }>(() => ({ carregou: false, tema: 'auto' }));

// no celular, avisa também o sistema (teclado, janelas nativas)
const aplicar = (t: Aparencia) => {
  if (Platform.OS !== 'web') Appearance.setColorScheme(t === 'auto' ? 'unspecified' : t === 'escuro' ? 'dark' : 'light');
};

export async function carregarAparencia() {
  const t = await AsyncStorage.getItem(CHAVE).catch(() => null);
  const tema: Aparencia = t === 'claro' || t === 'escuro' ? t : 'auto';
  if (tema !== 'auto') aplicar(tema);
  useAparencia.setState({ carregou: true, tema });
}

export function mudarAparencia(tema: Aparencia) {
  aplicar(tema);
  useAparencia.setState({ tema });
  AsyncStorage.setItem(CHAVE, tema).catch(() => {});
}
