import AsyncStorage from '@react-native-async-storage/async-storage';
import { FirebaseError, initializeApp } from 'firebase/app';
import { Auth, browserLocalPersistence, connectAuthEmulator, getReactNativePersistence, initializeAuth } from 'firebase/auth';
import { connectFirestoreEmulator, Firestore, initializeFirestore } from 'firebase/firestore';
import { Platform } from 'react-native';

const config = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

const app = initializeApp(config);
export const auth: Auth = initializeAuth(app, {
  persistence: Platform.OS === 'web' ? browserLocalPersistence : getReactNativePersistence(AsyncStorage),
});
// long polling: a conexão padrão do Firestore às vezes trava no React Native
export const db: Firestore = initializeFirestore(app, Platform.OS === 'web' ? {} : { experimentalForceLongPolling: true });

// testes no PC: simulador do Firebase, nunca a nuvem de verdade
const simulador = process.env.EXPO_PUBLIC_FIREBASE_SIMULADOR;
if (__DEV__ && simulador) {
  connectAuthEmulator(auth, `http://${simulador}:9099`, { disableWarnings: true });
  connectFirestoreEmulator(db, simulador, 8085);
}

export function erroLogin(e: unknown) {
  switch (e instanceof FirebaseError ? e.code : '') {
    case 'auth/invalid-email':
    case 'auth/missing-email': return 'Esse e-mail não parece certo.';
    case 'auth/missing-password': return 'Digite a senha.';
    case 'auth/weak-password':
    case 'auth/password-does-not-meet-requirements': return 'A senha precisa ter pelo menos 6 caracteres.';
    case 'auth/email-already-in-use': return 'Já existe uma conta com esse e-mail. Toque em "Já tenho conta".';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found': return 'E-mail ou senha errados.';
    case 'auth/too-many-requests': return 'Muitas tentativas. Espere alguns minutos e tente de novo.';
    case 'auth/network-request-failed': return 'Sem internet. Confira a conexão e tente de novo.';
    default: return 'Não deu certo. Tente de novo.';
  }
}
