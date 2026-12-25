// Existe na versão React Native do firebase/auth, mas falta nos tipos.
import 'firebase/auth';

declare module 'firebase/auth' {
  export function getReactNativePersistence(storage: unknown): Persistence;
}
