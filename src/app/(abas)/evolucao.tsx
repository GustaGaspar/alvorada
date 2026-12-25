import { router, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { View } from 'react-native';

import { completa, entre, somaDias } from '@/lib/datas';
import { preenchida, respostaTexto } from '@/lib/diario';
import { useDias, useRituais } from '@/lib/loja';
import type { Ritual } from '@/lib/tipos';
import { Botao, Cartao, Linha, Opcoes, T, Tela, Vazio } from '@/ui/base';
import { Calendario } from '@/ui/Graficos';
import { useCorRitual } from '@/ui/tema';
import { useHoje } from '@/ui/useHoje';

export default function Evolucao() {
  const rituais = useRituais();
  const { ritual } = useLocalSearchParams<{ ritual?: string }>();
  const setId = (id: string) => router.setParams({ ritual: id });
  const r = rituais.find((x) => x.id === ritual) ?? rituais[0];
  return (
    <Tela titulo="Evolução">
      {!r ? (
        <Vazio titulo="Ainda não há o que comparar" texto="Crie um ritual e responda por alguns dias. Aqui você vê como as suas respostas mudam.">
          <Botao titulo="Criar ritual" tipo="primario" onPress={() => router.push('/modelos')} />
        </Vazio>
      ) : (
        <>
          {rituais.length > 1 ? <Opcoes rotulo="Ritual" itens={rituais.map((x) => [x.id, x.nome])} valor={r.id} onChange={setId} /> : <T v="sub">{r.nome}</T>}
          <DoRitual key={r.id} r={r} />
        </>
      )}
    </Tela>
  );
}

function DoRitual({ r }: { r: Ritual }) {
  const h = useHoje();
  const cor = useCorRitual()(r.cor);
  const dias = useDias(r.id);
  const feitos = useMemo(() => new Set(dias.filter((d) => d.fim).map((d) => d.data)), [dias]);
  const primeiro = [...feitos][0];
  const janela = primeiro ? Math.min(30, entre(primeiro, h) + 1) : 0;
  const n = [...feitos].filter((d) => d > somaDias(h, -janela)).length;
  return (
    <>
      <View>
        <T v="titulo">{janela ? `${n} de ${janela}` : 'Nenhum dia ainda'}</T>
        <T v="muted">{!janela ? 'Responda hoje e o seu calendário começa.' : janela === 1 ? 'Primeiro dia respondido.' : janela < 30 ? 'dias respondidos desde que você começou' : 'dias respondidos nos últimos 30'}</T>
      </View>
      <Cartao><Calendario feitos={feitos} cor={cor} onDia={(data) => router.push({ pathname: '/dia', params: { ritual: r.id, data } })} /></Cartao>
      <Cartao>
        <Linha titulo="Resumo do mês" texto="Médias, humor e o que mudou" onPress={() => router.push({ pathname: '/resumo', params: { ritual: r.id } })} />
        <Linha titulo="Diário em PDF" texto="Suas respostas para guardar ou imprimir" onPress={() => router.push('/diario')} />
      </Cartao>
      <T v="sub">Pergunta por pergunta</T>
      {r.perguntas.map((p) => {
        const l = dias.filter((d) => preenchida(d.respostas[p.id]));
        const u = l[l.length - 1];
        return (
          <Cartao key={p.id} onPress={() => router.push({ pathname: '/pergunta', params: { ritual: r.id, p: p.id } })}>
            <T v="pergunta">{p.texto}</T>
            {u ? <T linhas={2}>{respostaTexto(u.respostas[p.id])}</T> : null}
            <T v="muted">{u ? `${l.length} ${l.length === 1 ? 'resposta' : 'respostas'}, última em ${completa(u.data)}` : 'Sem respostas ainda'}</T>
          </Cartao>
        );
      })}
    </>
  );
}
