import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { hoje, maiuscula, nomeMes, somaMeses } from '@/lib/datas';
import { HUMORES, preenchida } from '@/lib/diario';
import { useDias, useItem } from '@/lib/loja';
import type { Dia } from '@/lib/tipos';
import { BotaoIcone, Cartao, T, Tela } from '@/ui/base';
import { useCores, useCorRitual } from '@/ui/tema';

const num = (n: number) => n.toFixed(1).replace('.', ',').replace(',0', '');

export default function Resumo() {
  const { ritual } = useLocalSearchParams<{ ritual: string }>();
  const c = useCores();
  const r = useItem('ritual', `ritual_${ritual}`);
  const cor = useCorRitual()(r?.cor);
  const dias = useDias(ritual);
  const [mes, setMes] = useState(hoje().slice(0, 7));
  if (!r) return <Tela voltar><T v="sub">Este ritual não existe mais.</T></Tela>;

  const mover = (n: number) => setMes(somaMeses(`${mes}-01`, n).slice(0, 7));
  const do_ = (m: string) => dias.filter((d) => d.data.startsWith(m));
  const agora = do_(mes);
  const passado = do_(somaMeses(`${mes}-01`, -1).slice(0, 7));
  const valores = (l: Dia[], pid: string, tipo: string) => l.map((d) => d.respostas[pid]).filter((x) => preenchida(x) && x.tipo === tipo).map((x) => Number(x.v));
  const media = (l: number[]) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : null);
  const palavras = agora.flatMap((d) => Object.values(d.respostas)).filter((x) => x.tipo === 'texto' && preenchida(x)).reduce((n, x) => n + String(x.v).trim().split(/\s+/).length, 0);

  return (
    <Tela voltar titulo="Resumo do mês">
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <BotaoIcone n="voltar" rotulo="Mês anterior" onPress={() => mover(-1)} />
        <T v="sub">{maiuscula(nomeMes(mes))}</T>
        <BotaoIcone n="ir" rotulo="Próximo mês" onPress={() => mover(1)} desativado={mes >= hoje().slice(0, 7)} />
      </View>
      {!agora.length ? <T v="muted">Nenhuma resposta neste mês.</T> : (
        <>
          <T style={{ fontSize: 18, lineHeight: 27 }}>
            Você respondeu {r.nome} em {agora.filter((d) => d.fim).length} {agora.filter((d) => d.fim).length === 1 ? 'dia' : 'dias'}{palavras ? ` e escreveu ${palavras.toLocaleString('pt-BR')} ${palavras === 1 ? 'palavra' : 'palavras'}` : ''}.
          </T>
          {r.perguntas.filter((p) => p.tipo !== 'texto').map((p) => {
            const v = valores(agora, p.id, p.tipo);
            const m = media(v);
            const a = media(valores(passado, p.id, p.tipo));
            if (m === null) return null;
            const sim = p.tipo === 'simnao';
            const f = (x: number) => (sim ? `${Math.round(x * 100)}% sim` : p.tipo === 'humor' ? HUMORES[Math.round(x) - 1] : `Média ${num(x)}`);
            return (
              <Cartao key={p.id}>
                <T v="pergunta">{p.texto}</T>
                <T v="sub">{f(m)}</T>
                {p.tipo === 'humor' ? HUMORES.map((h, i) => {
                  const n = v.filter((x) => x === i + 1).length;
                  return (
                    <View key={h} accessible accessibilityLabel={`${h}: ${n}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                      <T v="muted" style={{ width: 104 }}>{h}</T>
                      <View style={{ flex: 1 }}><View style={{ height: 10, width: `${(n / v.length) * 100}%`, borderTopRightRadius: 4, borderBottomRightRadius: 4, backgroundColor: cor }} /></View>
                      <T v="muted" style={{ width: 24, textAlign: 'right' }}>{n}</T>
                    </View>
                  );
                }).reverse() : null}
                <T v="muted" cor={c.muted}>{a === null ? 'Sem respostas no mês anterior para comparar.' : `No mês anterior: ${f(a)}`}</T>
              </Cartao>
            );
          })}
          {r.perguntas.every((p) => p.tipo === 'texto') ? <T v="muted">Este ritual só tem perguntas de texto. Adicione uma de nota ou humor para ver médias aqui.</T> : null}
        </>
      )}
    </Tela>
  );
}
