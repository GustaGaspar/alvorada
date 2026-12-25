import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { completa, deBR, entre, hoje, mascaraData, porExtenso } from '@/lib/datas';
import { apagar, novoId, salvar, useItem } from '@/lib/loja';
import { Botao, BotaoConfirmar, Campo, sairDaTela, T, Tela } from '@/ui/base';
import { useCores } from '@/ui/tema';

export default function TelaContador() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = useCores();
  const x = useItem('contador', `contador_${id}`);
  const [editando, setEditando] = useState(id === 'novo');
  const [nome, setNome] = useState(x?.nome ?? '');
  const [data, setData] = useState(completa(x?.inicio ?? hoje()));
  const [erro, setErro] = useState('');

  const guardar = () => {
    const inicio = deBR(data);
    if (!nome.trim()) return setErro('Escreva o que você está contando.');
    if (!inicio) return setErro('Essa data não existe. Use dia/mês/ano.');
    if (inicio > hoje()) return setErro('A data precisa ser hoje ou antes.');
    const novo = x?.id ?? novoId();
    salvar('contador', `contador_${novo}`, { id: novo, nome: nome.trim(), inicio, antigos: x?.antigos ?? [] });
    if (x) { setErro(''); setEditando(false); } else sairDaTela();
  };

  if (editando) {
    return (
      <Tela voltar titulo={x ? 'Editar contador' : 'Dias desde'}>
        <Campo rotulo="O que você está contando?" value={nome} onChangeText={setNome} placeholder="Ex.: A última mensagem" maxLength={50} />
        <Campo rotulo="Desde quando" value={data} onChangeText={(t) => setData(mascaraData(t))} keyboardType="number-pad" placeholder="dd/mm/aaaa" />
        {erro ? <T cor={c.bad}>{erro}</T> : null}
        <Botao titulo="Salvar" tipo="primario" onPress={guardar} />
      </Tela>
    );
  }
  if (!x) return <Tela voltar><T v="sub">Este contador não existe mais.</T></Tela>;

  const n = Math.max(0, entre(x.inicio, hoje()));
  const maior = Math.max(n, ...x.antigos.map((a) => entre(a.inicio, a.fim)));
  const recomecar = () => {
    salvar('contador', `contador_${x.id}`, { ...x, inicio: hoje(), antigos: [{ inicio: x.inicio, fim: hoje() }, ...x.antigos] });
    setData(completa(hoje()));
  };
  return (
    <Tela voltar titulo={x.nome}>
      <View>
        <T v="titulo" style={{ fontSize: 88, lineHeight: 100 }}>{n}</T>
        <T style={{ fontSize: 18 }}>{n === 1 ? 'dia' : 'dias'} desde {porExtenso(x.inicio)}</T>
      </View>
      {x.antigos.length ? (
        <View style={{ gap: 6 }}>
          <T v="forte">Seu maior tempo: {maior} {maior === 1 ? 'dia' : 'dias'}</T>
          {x.antigos.map((a, i) => <T key={i} v="muted">{completa(a.inicio)} a {completa(a.fim)}: {entre(a.inicio, a.fim)} dias</T>)}
          <T v="muted">Recomeçar não apaga o que você já andou.</T>
        </View>
      ) : null}
      <Botao titulo="Editar" onPress={() => setEditando(true)} />
      {n > 0 ? <BotaoConfirmar titulo="Recomeçar de hoje" confirma="Toque de novo para recomeçar" onPress={recomecar} /> : null}
      <BotaoConfirmar titulo="Apagar contador" onPress={() => { apagar(`contador_${x.id}`); sairDaTela(); }} />
    </Tela>
  );
}
