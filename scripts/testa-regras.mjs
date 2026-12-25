// Testa as regras do banco no simulador local: npx firebase-tools emulators:start --only auth,firestore
import { initializeApp } from 'firebase/app';
import { connectAuthEmulator, createUserWithEmailAndPassword, getAuth } from 'firebase/auth';
import { collection, connectFirestoreEmulator, deleteDoc, doc, getDoc, getDocs, getFirestore, serverTimestamp, setDoc } from 'firebase/firestore';

const pessoa = async (nome) => {
  const app = initializeApp({ apiKey: 'simulador', projectId: 'alvorada-ritual' }, nome);
  const auth = getAuth(app);
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  const db = getFirestore(app);
  connectFirestoreEmulator(db, '127.0.0.1', 8085);
  const uid = nome === 'visitante' ? null : (await createUserWithEmailAndPassword(auth, `${nome}-${Date.now()}@alvorada.test`, `Teste-${Date.now()}`)).user.uid;
  return { db, uid };
};

let falhas = 0;
const caso = async (nome, deve, f) => {
  let passou = true;
  try { await f(); } catch (e) { passou = false; if (e.code !== 'permission-denied') console.log(e.code, e.message); }
  if (passou !== deve) falhas++;
  console.log(passou === deve ? 'ok   ' : 'FALHA', nome);
};

const a = await pessoa('ana');
const b = await pessoa('beto');
const v = await pessoa('visitante');
const bom = () => ({ t: 'dia', d: '{}', em: Date.now(), apagado: false, srv: serverTimestamp() });
const de = (p) => doc(p.db, 'usuarios', a.uid, 'itens', 'x');

await caso('dona grava', true, () => setDoc(de(a), bom()));
await caso('dona lê', true, () => getDoc(de(a)));
await caso('outra pessoa não lê', false, () => getDoc(de(b)));
await caso('outra pessoa não lista', false, () => getDocs(collection(b.db, 'usuarios', a.uid, 'itens')));
await caso('outra pessoa não grava', false, () => setDoc(de(b), bom()));
await caso('outra pessoa não apaga', false, () => deleteDoc(de(b)));
await caso('sem login não lê', false, () => getDoc(de(v)));
await caso('campo estranho é recusado', false, () => setDoc(de(a), { ...bom(), extra: 1 }));
await caso('tipo estranho é recusado', false, () => setDoc(de(a), { ...bom(), t: 'outro' }));
await caso('texto gigante é recusado', false, () => setDoc(de(a), { ...bom(), d: 'x'.repeat(300001) }));
await caso('fora da pasta é recusado', false, () => setDoc(doc(a.db, 'qualquer', 'x'), { a: 1 }));
await caso('dona apaga', true, () => deleteDoc(de(a)));
console.log(falhas ? `${falhas} falha(s)` : 'Tudo certo');
process.exit(falhas ? 1 : 0);
