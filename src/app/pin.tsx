import { useState } from 'react';
import { View } from 'react-native';

import { useConta } from '@/lib/conta';
import { criarPin, tirarPin, useTrava } from '@/lib/trava';
import { BotaoConfirmar, sairDaTela, T, Tela } from '@/ui/base';
import { Teclado } from '@/ui/Teclado';
import { useCores } from '@/ui/tema';

export default function Pin() {
  const c = useCores();
  const temPin = useTrava((s) => s.temPin);
  const modo = useConta((s) => s.modo);
  const [pin, setPin] = useState('');
  const [primeiro, setPrimeiro] = useState('');
  const [erro, setErro] = useState('');

  const mudar = async (p: string) => {
    setErro('');
    setPin(p);
    if (p.length < 4) return;
    setPin('');
    if (!primeiro) return setPrimeiro(p);
    if (primeiro !== p) { setPrimeiro(''); return setErro('Os dois não são iguais. Escolha de novo.'); }
    await criarPin(p);
    sairDaTela();
  };
  return (
    <Tela voltar titulo={temPin ? 'Mudar PIN' : 'Criar PIN'}>
      <T cor={erro ? c.bad : c.ink}>{erro || (primeiro ? 'Digite de novo para confirmar.' : 'Escolha 4 números.')}</T>
      <View style={{ paddingVertical: 12 }}><Teclado valor={pin} onChange={mudar} cor={c.ink} /></View>
      <T v="muted">{modo === 'nuvem' ? 'Se esquecer, dá para sair e entrar de novo com seu e-mail e senha.' : 'Você usa o app sem conta: se esquecer o PIN, só dá para recomeçar do zero.'}</T>
      {temPin ? <BotaoConfirmar titulo="Tirar o PIN" onPress={async () => { await tirarPin(); sairDaTela(); }} /> : null}
    </Tela>
  );
}
