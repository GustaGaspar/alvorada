import { router } from 'expo-router';
import { View } from 'react-native';

import { MODELOS } from '@/lib/modelos';
import { Botao, Cartao, T, Tela } from '@/ui/base';
import { useCorRitual } from '@/ui/tema';

export default function Modelos() {
  const cor = useCorRitual();
  return (
    <Tela voltar titulo="Novo ritual">
      <Botao titulo="Criar do zero" tipo="primario" onPress={() => router.replace({ pathname: '/editar/[id]', params: { id: 'novo' } })} />
      <T v="muted">Ou comece por um modelo. Dá para mudar tudo antes de salvar.</T>
      {MODELOS.map((m) => (
        <Cartao key={m.id} onPress={() => router.replace({ pathname: '/editar/[id]', params: { id: 'novo', modelo: m.id } })}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: cor(m.cor) }} />
            <T v="sub">{m.nome}</T>
          </View>
          <T>{m.resumo}</T>
          <T v="muted">{m.perguntas.length} perguntas. A primeira: “{m.perguntas[0].texto}”</T>
        </Cartao>
      ))}
    </Tela>
  );
}
