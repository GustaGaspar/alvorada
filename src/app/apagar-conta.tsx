import { useState } from 'react';

import { apagarConta } from '@/lib/conta';
import { erroLogin } from '@/lib/nuvem';
import { Botao, Campo, T, Tela } from '@/ui/base';
import { useCores } from '@/ui/tema';

export default function ApagarConta() {
  const c = useCores();
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const ir = async () => {
    setErro(''); setOcupado(true);
    try { await apagarConta(senha); } catch (e) { setErro(erroLogin(e)); }
    setOcupado(false);
  };
  return (
    <Tela voltar titulo="Apagar conta">
      <T>Seus rituais, respostas, cartas e contadores serão apagados da nuvem e deste aparelho. Não dá para desfazer. Se quiser guardar algo, salve um backup antes.</T>
      <Campo rotulo="Digite sua senha para confirmar" value={senha} onChangeText={setSenha} secureTextEntry autoCapitalize="none" autoComplete="current-password" erro={erro} />
      <Botao titulo="Apagar conta e dados" onPress={ir} ocupado={ocupado} desativado={!senha} style={{ borderColor: c.bad }} />
    </Tela>
  );
}
