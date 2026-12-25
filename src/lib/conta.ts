import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createUserWithEmailAndPassword, deleteUser, EmailAuthProvider, onAuthStateChanged, reauthenticateWithCredential,
  sendPasswordResetEmail, signInWithEmailAndPassword, signOut, User,
} from 'firebase/auth';
import { create } from 'zustand';

import { abrir, esquecer } from './loja';
import { auth } from './nuvem';
import { apagarNuvem, iniciarSync } from './sync';
import { tirarPin } from './trava';

const SEM_CONTA = 'alvorada/sem-conta';

type Conta = { modo: 'carregando' | 'escolher' | 'local' | 'nuvem'; usuario: User | null };
export const useConta = create<Conta>(() => ({ modo: 'carregando', usuario: null }));

let parar: (() => void) | null = null;

export function ligarConta() {
  return onAuthStateChanged(auth, async (u) => {
    parar?.();
    parar = null;
    if (u) {
      await AsyncStorage.removeItem(SEM_CONTA);
      await abrir(u.uid);
      if (auth.currentUser?.uid !== u.uid) return;
      parar = iniciarSync(u.uid);
      useConta.setState({ modo: 'nuvem', usuario: u });
    } else if (await AsyncStorage.getItem(SEM_CONTA)) {
      await abrir(null);
      useConta.setState({ modo: 'local', usuario: null });
    } else {
      useConta.setState({ modo: 'escolher', usuario: null });
    }
  });
}

export const entrar = (email: string, senha: string) => signInWithEmailAndPassword(auth, email.trim(), senha);
export const criarConta = (email: string, senha: string) => createUserWithEmailAndPassword(auth, email.trim(), senha);
export const esqueciSenha = (email: string) => sendPasswordResetEmail(auth, email.trim());

export async function usarSemConta() {
  await AsyncStorage.setItem(SEM_CONTA, '1');
  await abrir(null);
  useConta.setState({ modo: 'local', usuario: null });
}

/** sai e apaga a cópia deste aparelho (a da nuvem fica) */
export async function sair() {
  const uid = auth.currentUser?.uid;
  parar?.();
  parar = null;
  useConta.setState({ modo: 'escolher', usuario: null });
  await tirarPin();
  if (uid) await esquecer(uid);
  await signOut(auth);
}

export async function apagarLocal() {
  useConta.setState({ modo: 'escolher', usuario: null });
  await tirarPin();
  await esquecer('local');
  await AsyncStorage.removeItem(SEM_CONTA);
}

export async function apagarConta(senha: string) {
  const u = auth.currentUser;
  if (!u?.email) return;
  await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, senha));
  parar?.();
  parar = null;
  await apagarNuvem(u.uid);
  await tirarPin();
  await esquecer(u.uid);
  await deleteUser(u);
}
