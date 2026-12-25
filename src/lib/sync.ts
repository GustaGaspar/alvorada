import { collection, doc, getDocs, onSnapshot, query, serverTimestamp, setDoc, Timestamp, where, writeBatch } from 'firebase/firestore';

import { avisarMudanca, gravar, useLoja } from './loja';
import { db } from './nuvem';
import type { Dia, Item, Itens, Tipo } from './tipos';

// O aparelho é a fonte principal e funciona sem internet. Cada item vai para a nuvem
// com a hora da mudança (em); entre duas versões, vale a mais nova.

const colecao = (uid: string) => collection(db, 'usuarios', uid, 'itens');

export function iniciarSync(uid: string) {
  const enviando: Record<string, number> = {};
  let parado = false;
  let offline = false;
  let falhou = false;
  let timer: ReturnType<typeof setTimeout> | null = null;

  const estado = () => {
    if (parado) return;
    const pend = Object.keys(useLoja.getState().sujos).length > 0;
    useLoja.setState({ sync: offline ? 'offline' : falhou ? 'erro' : pend ? 'salvando' : 'salvo' });
  };

  const enviar = () => {
    if (parado) return;
    const { sujos, itens } = useLoja.getState();
    Object.entries(sujos).forEach(([k, em]) => {
      const it = itens[k];
      if (!it || enviando[k] === em) return;
      enviando[k] = em;
      // a promessa só termina quando a nuvem confirma
      setDoc(doc(colecao(uid), k), { t: it.t, d: JSON.stringify(it.d), em: it.em, apagado: it.apagado, srv: serverTimestamp() })
        .then(() => {
          falhou = false;
          if (parado) return;
          useLoja.setState((s) => {
            if (s.sujos[k] !== em) return s;
            const resto = { ...s.sujos };
            delete resto[k];
            return { sujos: resto };
          });
          gravar();
        })
        .catch(() => { falhou = true; })
        .finally(() => { if (enviando[k] === em) delete enviando[k]; estado(); });
    });
    estado();
  };

  const mudou = () => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(enviar, 700);
  };
  avisarMudanca(mudou);

  // só busca o que mudou desde a última vez (com 2 min de folga)
  const desde = Timestamp.fromMillis(Math.max(0, useLoja.getState().cursor - 120000));
  const cancelar = onSnapshot(query(colecao(uid), where('srv', '>', desde)), { includeMetadataChanges: true }, (snap) => {
    offline = snap.metadata.fromCache;
    const s = useLoja.getState();
    const itens: Itens = { ...s.itens };
    const sujos = { ...s.sujos };
    let cursor = s.cursor;
    let mudancas = 0;
    // a marca só anda com resposta do servidor; as mudanças valem também quando vêm do cache
    if (!offline) snap.docs.forEach((x) => { if (!x.metadata.hasPendingWrites) cursor = Math.max(cursor, (x.data().srv as Timestamp | null)?.toMillis() ?? 0); });
    snap.docChanges().forEach(({ doc: x, type }) => {
      if (type === 'removed' || x.metadata.hasPendingWrites) return;
      const r = x.data();
      const meu = itens[x.id];
      if (meu && meu.em >= r.em) return;
      let d;
      try { d = JSON.parse(r.d); } catch { return; }
      // mesmo dia respondido em dois aparelhos: junta as respostas
      if (sujos[x.id] && meu && r.t === 'dia' && !r.apagado && !meu.apagado) {
        d = { ...d, respostas: { ...(meu.d as Dia).respostas, ...d.respostas } };
        const em = r.em + 1;
        itens[x.id] = { t: 'dia', em, apagado: false, d };
        sujos[x.id] = em;
      } else {
        itens[x.id] = { t: r.t as Tipo, em: r.em, apagado: r.apagado, d } as Item;
        delete sujos[x.id];
      }
      mudancas++;
    });
    if (mudancas || cursor !== s.cursor) {
      useLoja.setState({ itens, sujos, cursor });
      gravar();
    }
    enviar();
  }, () => { falhou = true; estado(); });

  return () => {
    parado = true;
    if (timer) clearTimeout(timer);
    avisarMudanca(() => {});
    cancelar();
  };
}

export async function apagarNuvem(uid: string) {
  const s = await getDocs(colecao(uid));
  for (let i = 0; i < s.docs.length; i += 400) {
    const lote = writeBatch(db);
    s.docs.slice(i, i + 400).forEach((x) => lote.delete(x.ref));
    await lote.commit();
  }
}
