import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { completa, deBR, entre, hoje, mascaraData, porExtenso, somaDias, somaMeses } from '@/lib/datas';
import { pedirPermissao } from '@/lib/lembretes';
import { apagar, novoId, salvar, useItem } from '@/lib/loja';
import { Botao, BotaoConfirmar, Campo, Cartao, Opcoes, sairDaTela, T, Tela } from '@/ui/base';
import { Icone } from '@/ui/icones';
import { fontes, useCores } from '@/ui/tema';

export default function TelaCarta() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return id === 'nova' ? <Nova /> : <Ver id={id} />;
}

type Prazo = '1' | '3' | '6' | '12' | 'data';

function Nova() {
  const c = useCores();
  const [titulo, setTitulo] = useState('');
  const [texto, setTexto] = useState('');
  const [prazo, setPrazo] = useState<Prazo>('3');
  const [data, setData] = useState('');
  const [erro, setErro] = useState('');
  const entrega = prazo === 'data' ? deBR(data) : somaMeses(hoje(), Number(prazo));

  const guardar = async () => {
    if (!texto.trim()) return setErro('Escreva a carta antes de enviar.');
    if (!entrega) return setErro('Essa data não existe. Use dia/mês/ano, como 25/12/2027.');
    if (entrega < somaDias(hoje(), 1)) return setErro('Escolha uma data a partir de amanhã.');
    const id = novoId();
    salvar('carta', `carta_${id}`, { id, titulo: titulo.trim() || `Carta de ${completa(hoje())}`, texto: texto.trim(), escrita: hoje(), entrega, aberta: false });
    await pedirPermissao().catch(() => false);
    sairDaTela();
  };
  return (
    <Tela voltar titulo="Carta pro futuro">
      <Campo rotulo="Título" value={titulo} onChangeText={setTitulo} placeholder="Opcional" maxLength={60} dica="O título fica visível enquanto a carta não chega." />
      <Campo rotulo="Sua carta" value={texto} onChangeText={setTexto} multiline maxLength={20000} placeholder="Oi, eu do futuro." style={{ minHeight: 240, fontFamily: fontes.pergunta, fontSize: 18, lineHeight: 27 }} />
      <T v="forte">Quando ela chega</T>
      <Opcoes rotulo="Quando ela chega" itens={[['1', '1 mês'], ['3', '3 meses'], ['6', '6 meses'], ['12', '1 ano'], ['data', 'Outra data']]} valor={prazo} onChange={setPrazo} />
      {prazo === 'data' ? <Campo rotulo="Data" value={data} onChangeText={(t) => setData(mascaraData(t))} keyboardType="number-pad" placeholder="dd/mm/aaaa" /> : null}
      {entrega ? <T v="muted">Você vai poder abrir em {porExtenso(entrega)}. Depois de enviar, não dá para reler antes disso.</T> : null}
      {erro ? <T cor={c.bad}>{erro}</T> : null}
      <Botao titulo="Enviar para o futuro" tipo="primario" onPress={guardar} />
    </Tela>
  );
}

function Ver({ id }: { id: string }) {
  const c = useCores();
  const x = useItem('carta', `carta_${id}`);
  if (!x) return <Tela voltar><T v="sub">Esta carta não existe mais.</T></Tela>;
  const n = entre(hoje(), x.entrega);
  const remover = <BotaoConfirmar titulo="Apagar carta" onPress={() => { apagar(`carta_${id}`); sairDaTela(); }} />;
  if (n > 0 || !x.aberta) {
    return (
      <Tela voltar titulo={x.titulo}>
        <View style={{ alignItems: 'center', paddingVertical: 40, gap: 16 }}>
          <Icone n="carta" cor={c.ink} tam={88} />
          <T v="sub">{n > 0 ? (n === 1 ? 'Falta 1 dia' : `Faltam ${n} dias`) : 'Ela chegou'}</T>
          <T v="muted" style={{ textAlign: 'center' }}>Escrita em {porExtenso(x.escrita)}{n > 0 ? `. Abre em ${porExtenso(x.entrega)}.` : '.'}</T>
        </View>
        {n <= 0 ? <Botao titulo="Abrir carta" tipo="primario" onPress={() => salvar('carta', `carta_${id}`, { ...x, aberta: true })} /> : null}
        {remover}
      </Tela>
    );
  }
  return (
    <Tela voltar titulo={x.titulo}>
      <T v="muted">Você escreveu em {porExtenso(x.escrita)}</T>
      <Cartao style={{ padding: 24 }}><T style={{ fontFamily: fontes.pergunta, fontSize: 19, lineHeight: 30 }}>{x.texto}</T></Cartao>
      {remover}
    </Tela>
  );
}
