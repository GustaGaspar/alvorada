import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { diaSemana, maiuscula, porExtenso } from '@/lib/datas';
import { preenchida, respostaTexto } from '@/lib/diario';
import { apagar, chaveDia, useItem } from '@/lib/loja';
import { Botao, BotaoConfirmar, BotaoIcone, Cartao, sairDaTela, T, Tela } from '@/ui/base';
import { useCores } from '@/ui/tema';

export default function TelaDia() {
  const { ritual, data } = useLocalSearchParams<{ ritual: string; data: string }>();
  const c = useCores();
  const r = useItem('ritual', `ritual_${ritual}`);
  const chave = chaveDia(ritual, data);
  const d = useItem('dia', chave);
  if (!r) return <Tela voltar><T v="sub">Este ritual não existe mais.</T></Tela>;
  const tem = !!d && Object.values(d.respostas).some(preenchida);
  // perguntas que já saíram do ritual continuam no histórico
  const antigas = d ? Object.entries(d.respostas).filter(([k, x]) => preenchida(x) && !r.perguntas.some((p) => p.id === k)) : [];
  return (
    <Tela voltar>
      <View>
        <T v="muted">{r.nome}</T>
        <T v="titulo">{maiuscula(diaSemana(data))}, {porExtenso(data)}</T>
      </View>
      {!tem ? <T>Nenhuma resposta neste dia.</T> : null}
      {tem ? r.perguntas.map((p) => (
        <Cartao key={p.id}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <T v="pergunta" style={{ flex: 1 }}>{d!.respostas[p.id]?.p ?? p.texto}</T>
            <View style={{ margin: -10 }}><BotaoIcone n="lapis" rotulo={`Mudar resposta: ${p.texto}`} cor={c.muted} onPress={() => router.push({ pathname: '/ritual/[id]', params: { id: r.id, data, p: p.id } })} /></View>
          </View>
          {preenchida(d!.respostas[p.id]) ? <T>{respostaTexto(d!.respostas[p.id])}</T> : <T v="muted">Sem resposta</T>}
        </Cartao>
      )) : null}
      {antigas.map(([k, x]) => <Cartao key={k}><T v="pergunta">{x.p}</T><T>{respostaTexto(x)}</T></Cartao>)}
      {!d?.fim ? <Botao titulo={tem ? 'Continuar respondendo' : 'Responder este dia'} tipo="primario" onPress={() => router.push({ pathname: '/ritual/[id]', params: { id: r.id, data } })} /> : null}
      {tem ? <BotaoConfirmar titulo="Apagar respostas deste dia" onPress={() => { apagar(chave); sairDaTela(); }} /> : null}
    </Tela>
  );
}
