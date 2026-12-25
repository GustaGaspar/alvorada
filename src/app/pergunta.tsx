import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { completa, entre, haQuanto, maiuscula, somaDias } from '@/lib/datas';
import { HUMORES, preenchida, respostaTexto } from '@/lib/diario';
import { useDias, useItem } from '@/lib/loja';
import { Botao, Cartao, Opcoes, T, Tela } from '@/ui/base';
import { GraficoLinha } from '@/ui/Graficos';
import { useCores, useCorRitual } from '@/ui/tema';

type Volta = '7' | '30' | '90' | 'inicio';

export default function TelaPergunta() {
  const { ritual, p: pid } = useLocalSearchParams<{ ritual: string; p: string }>();
  const c = useCores();
  const r = useItem('ritual', `ritual_${ritual}`);
  const cor = useCorRitual()(r?.cor);
  const p = r?.perguntas.find((x) => x.id === pid);
  const lista = useDias(ritual).filter((d) => preenchida(d.respostas[pid])).map((d) => ({ data: d.data, r: d.respostas[pid] }));
  const [volta, setVolta] = useState<Volta>('30');
  const [mostrar, setMostrar] = useState(30);

  if (!p) return <Tela voltar><T v="sub">Esta pergunta não existe mais.</T></Tela>;
  const ultimo = lista[lista.length - 1];
  const doTipo = lista.filter((x) => x.r.tipo === p.tipo);
  const pontos = doTipo.filter((x) => typeof x.r.v === 'number').map((x) => ({ data: x.data, v: Number(x.r.v) }));

  // a resposta mais perto do dia pedido, sem ser a última
  const anteriores = lista.slice(0, -1);
  const alvo = ultimo && volta !== 'inicio' ? somaDias(ultimo.data, -Number(volta)) : '';
  const antes = !anteriores.length ? null : volta === 'inicio' ? anteriores[0]
    : anteriores.reduce((a, b) => (Math.abs(entre(b.data, alvo)) < Math.abs(entre(a.data, alvo)) ? b : a));
  const sim = doTipo.filter((x) => x.r.v === true).length;

  return (
    <Tela voltar>
      <T v="titulo" style={{ fontSize: 26, lineHeight: 34 }}>{p.texto}</T>
      {!ultimo ? <T v="muted">Quando você responder, a evolução aparece aqui.</T> : null}

      {(p.tipo === 'nota' || p.tipo === 'humor') && pontos.length ? (
        <Cartao><GraficoLinha pontos={pontos} min={p.tipo === 'humor' ? 1 : 0} max={p.tipo === 'humor' ? 5 : 10} cor={cor} rotulo={(v) => (p.tipo === 'humor' ? HUMORES[v - 1] : `${v} de 10`)} /></Cartao>
      ) : null}
      {p.tipo === 'simnao' && doTipo.length ? (
        <Cartao>
          <T v="sub">Sim em {sim} de {doTipo.length}</T>
          <View accessible accessibilityLabel={`Sim em ${Math.round((sim / doTipo.length) * 100)}% dos dias`} style={{ height: 10, borderRadius: 5, backgroundColor: c.chip, overflow: 'hidden' }}>
            <View style={{ height: 10, borderRadius: 5, width: `${(sim / doTipo.length) * 100}%`, backgroundColor: cor }} />
          </View>
        </Cartao>
      ) : null}

      {antes ? (
        <View style={{ gap: 12 }}>
          <T v="sub">Antes e agora</T>
          <Opcoes rotulo="Comparar com" itens={[['7', '7 dias'], ['30', '30 dias'], ['90', '90 dias'], ['inicio', 'O começo']]} valor={volta} onChange={setVolta} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {[antes, ultimo].map((x, i) => (
              <Cartao key={i} style={{ flexGrow: 1, flexBasis: 200, borderWidth: i ? 2 : 0, borderColor: cor }}>
                <T v="muted">{i ? 'Agora' : 'Antes'}, {completa(x.data)}</T>
                <T>{respostaTexto(x.r)}</T>
              </Cartao>
            ))}
          </View>
        </View>
      ) : null}

      {ultimo ? <T v="sub">Todas as respostas</T> : null}
      {[...lista].reverse().slice(0, mostrar).map((x) => (
        <View key={x.data} style={{ borderLeftWidth: 3, borderLeftColor: cor, paddingLeft: 14, gap: 2 }}>
          <T v="muted">{completa(x.data)}, {haQuanto(x.data)}</T>
          <T>{respostaTexto(x.r)}</T>
          {x.r.p !== p.texto ? <T v="muted">A pergunta era: {maiuscula(x.r.p)}</T> : null}
        </View>
      ))}
      {lista.length > mostrar ? <Botao titulo="Mostrar mais" onPress={() => setMostrar(mostrar + 30)} /> : null}
    </Tela>
  );
}
