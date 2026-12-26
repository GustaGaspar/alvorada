import { router } from 'expo-router';
import { useEffect, useState } from 'react';

import { Aparencia, mudarAparencia, useAparencia } from '@/lib/aparencia';
import { escolherTexto, salvarTexto } from '@/lib/arquivos';
import { apagarLocal, sair, useConta } from '@/lib/conta';
import { hoje } from '@/lib/datas';
import { lerBackup, textoBackup } from '@/lib/diario';
import { salvar, useItem, useLoja } from '@/lib/loja';
import { ligarDigital, temDigital, useTrava } from '@/lib/trava';
import { Botao, BotaoConfirmar, Campo, Cartao, Chave, Linha, Opcoes, T, Tela } from '@/ui/base';
import { useCores } from '@/ui/tema';

const TEMAS: [Aparencia, string][] = [['auto', 'Automático'], ['claro', 'Claro'], ['escuro', 'Escuro']];
const SYNC = { local: '', conectando: 'Conectando à nuvem', salvo: 'Tudo salvo na nuvem', salvando: 'Salvando na nuvem', offline: 'Sem internet. Salva na nuvem quando voltar', erro: 'A nuvem não respondeu. Seus dados estão neste aparelho' };

export default function Ajustes() {
  const c = useCores();
  const tema = useAparencia((s) => s.tema);
  const { modo, usuario } = useConta();
  const sync = useLoja((s) => s.sync);
  const pendentes = useLoja((s) => Object.keys(s.sujos).length);
  const { temPin, digital } = useTrava();
  const salvo = useItem('perfil', 'perfil')?.nome ?? '';
  const [nomeNovo, setNome] = useState<string | null>(null);
  const nome = nomeNovo ?? salvo;
  const [podeDigital, setPodeDigital] = useState(false);
  const [msg, setMsg] = useState('');
  useEffect(() => { temDigital().then(setPodeDigital).catch(() => {}); }, []);

  const guardarNome = () => { if (nome.trim() !== salvo) salvar('perfil', 'perfil', { nome: nome.trim() }); };
  const exportar = async () => {
    setMsg('');
    try { await salvarTexto(`alvorada-backup-${hoje()}.json`, textoBackup()); } catch { setMsg('Não deu para criar o backup. Tente de novo.'); }
  };
  const importar = async () => {
    setMsg('');
    try {
      const t = await escolherTexto();
      if (t === null) return;
      const n = lerBackup(t);
      setMsg(n ? `Backup carregado: ${n} ${n === 1 ? 'item' : 'itens'}.` : 'Você já tinha tudo o que está nesse backup.');
    } catch (e) { setMsg(e instanceof Error ? e.message : 'Não deu para ler o arquivo.'); }
  };

  return (
    <Tela titulo="Ajustes">
      <Campo rotulo="Como quer ser chamado?" value={nome} onChangeText={setNome} onBlur={guardarNome} onSubmitEditing={guardarNome} maxLength={30} />
      <T v="sub">Conta</T>
      <Cartao>
        {modo === 'nuvem' ? <Linha titulo={usuario?.email ?? ''} texto={SYNC[sync]} /> : (
          <>
            <Linha titulo="Sem conta" texto="Tudo está só neste aparelho. Se ele se perder, as respostas se perdem junto." />
            <Botao titulo="Criar conta ou entrar" tipo="primario" onPress={() => router.push('/entrar')} />
          </>
        )}
      </Cartao>
      <T v="sub">Tema</T>
      <Opcoes rotulo="Tema" itens={TEMAS} valor={tema} onChange={mudarAparencia} />
      <T v="muted">O automático acompanha o tema do aparelho.</T>
      <T v="sub">Privacidade</T>
      <Cartao>
        <Linha titulo={temPin ? 'Mudar ou tirar o PIN' : 'Criar PIN'} texto={temPin ? 'O app pede o PIN ao abrir.' : 'Pede 4 números ao abrir o app.'} onPress={() => router.push('/pin')} />
        {temPin && podeDigital ? <Chave titulo="Abrir com digital" valor={digital} onChange={ligarDigital} /> : null}
      </Cartao>
      <T v="sub">Backup</T>
      <Cartao>
        <Linha titulo="Salvar backup" texto="Um arquivo com tudo. Quem tiver o arquivo consegue ler." onPress={exportar} />
        <Linha titulo="Carregar backup" texto="Junta com o que já está aqui." onPress={importar} />
        <Linha titulo="Diário em PDF" onPress={() => router.push('/diario')} />
        {msg ? <T cor={c.ink}>{msg}</T> : null}
      </Cartao>
      <T v="muted">O Alvorada ajuda a refletir, mas não substitui apoio profissional. Se estiver difícil demais, o CVV atende de graça, 24 horas, no telefone 188.</T>
      {modo === 'nuvem' ? (
        <>
          <BotaoConfirmar titulo="Sair da conta" confirma={pendentes ? `Sair e perder ${pendentes} ${pendentes === 1 ? 'mudança não salva' : 'mudanças não salvas'} na nuvem` : 'Toque de novo para sair'} onPress={sair} />
          <Botao titulo="Apagar minha conta" tipo="texto" onPress={() => router.push('/apagar-conta')} />
        </>
      ) : <BotaoConfirmar titulo="Apagar tudo deste aparelho" confirma="Apagar tudo, sem volta" onPress={apagarLocal} />}
    </Tela>
  );
}
