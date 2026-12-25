import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { criarConta, entrar, esqueciSenha, usarSemConta, useConta } from '@/lib/conta';
import { erroLogin } from '@/lib/nuvem';
import { Botao, BotaoIcone, Campo, LARGURA, sairDaTela, T, Tela } from '@/ui/base';
import { ceu, useCores } from '@/ui/tema';

export default function Entrar() {
  const c = useCores();
  const modo = useConta((s) => s.modo);
  const [nova, setNova] = useState(true);
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [ver, setVer] = useState(false);
  const [msg, setMsg] = useState('');
  const [bom, setBom] = useState('');
  const [ocupado, setOcupado] = useState(false);

  const fazer = async (f: () => Promise<unknown>, certo = '') => {
    setMsg(''); setBom(''); setOcupado(true);
    try { await f(); setBom(certo); } catch (e) { setMsg(erroLogin(e)); }
    setOcupado(false);
  };
  const enviar = () => fazer(() => (nova ? criarConta(email, senha) : entrar(email, senha)));

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <LinearGradient colors={ceu(1)} style={{ paddingTop: 64, paddingBottom: 32, paddingHorizontal: 20 }}>
        <View style={{ width: '100%', maxWidth: LARGURA - 40, alignSelf: 'center', gap: 8 }}>
          {modo === 'local' ? <View style={{ marginLeft: -12 }}><BotaoIcone n="voltar" rotulo="Voltar" cor="#FFFFFF" onPress={sairDaTela} /></View> : null}
          <T v="titulo" cor="#FFFFFF" style={{ fontSize: 40, lineHeight: 48 }}>Alvorada</T>
          <T cor="#FFFFFF" style={{ fontSize: 17 }}>As mesmas perguntas, todo dia. Você vê o quanto mudou.</T>
        </View>
      </LinearGradient>
      <Tela>
        <T v="sub">{nova ? 'Criar conta' : 'Entrar'}</T>
        <Campo rotulo="E-mail" value={email} onChangeText={setEmail} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" autoComplete="email" textContentType="emailAddress" />
        <View>
          <Campo rotulo="Senha" value={senha} onChangeText={setSenha} secureTextEntry={!ver} autoCapitalize="none" autoComplete={nova ? 'new-password' : 'current-password'} onSubmitEditing={enviar} dica={nova ? 'Pelo menos 6 caracteres.' : undefined} />
          <Botao titulo={ver ? 'Ocultar senha' : 'Mostrar senha'} tipo="texto" onPress={() => setVer(!ver)} style={{ alignSelf: 'flex-end', minHeight: 44, paddingHorizontal: 4 }} />
        </View>
        {msg ? <T cor={c.bad}>{msg}</T> : null}
        {bom ? <T>{bom}</T> : null}
        <Botao titulo={nova ? 'Criar conta' : 'Entrar'} tipo="primario" onPress={enviar} ocupado={ocupado} desativado={!email.trim() || !senha} />
        <Botao titulo={nova ? 'Já tenho conta' : 'Criar uma conta nova'} onPress={() => { setNova(!nova); setMsg(''); setBom(''); }} />
        {!nova ? <Botao titulo="Esqueci a senha" tipo="texto" desativado={!email.trim() || ocupado} onPress={() => fazer(() => esqueciSenha(email), 'Se esse e-mail tiver conta, você vai receber um link para trocar a senha.')} /> : null}
        {modo !== 'local' ? (
          <View style={{ gap: 4 }}>
            <Botao titulo="Usar sem conta por enquanto" tipo="texto" onPress={async () => { await usarSemConta(); setTimeout(() => router.replace('/'), 0); }} />
            <T v="muted" style={{ textAlign: 'center' }}>Sem conta, tudo fica só neste aparelho. Dá para criar depois sem perder nada.</T>
          </View>
        ) : <T v="muted">O que você já escreveu entra na conta automaticamente.</T>}
      </Tela>
    </View>
  );
}
