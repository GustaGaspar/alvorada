import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { apagarLocal, sair, useConta } from '@/lib/conta';
import { abrirComDigital, tentarPin, useTrava } from '@/lib/trava';

import { Botao, BotaoConfirmar, T } from './base';
import { Teclado } from './Teclado';
import { ceu } from './tema';

export function TelaPin() {
  const digital = useTrava((s) => s.digital);
  const modo = useConta((s) => s.modo);
  const [pin, setPin] = useState('');
  const [erro, setErro] = useState('');
  const [esqueci, setEsqueci] = useState(false);

  useEffect(() => { if (digital) abrirComDigital(); }, [digital]);

  const mudar = async (p: string) => {
    setErro('');
    setPin(p);
    if (p.length < 4) return;
    const e = await tentarPin(p);
    if (e) { setErro(e); setPin(''); }
  };

  return (
    <LinearGradient colors={ceu(0.25)} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 24 }}>
      <T v="titulo" cor="#FFFFFF">Alvorada</T>
      {esqueci ? (
        <View style={{ gap: 14, maxWidth: 340, width: '100%' }}>
          <T cor="#FFFFFF">{modo === 'nuvem'
            ? 'Saia da conta e entre de novo com seu e-mail e senha. O que já foi salvo na nuvem volta.'
            : 'Você usa o app sem conta, então só dá para recomeçar do zero. Tudo o que está neste aparelho será apagado.'}</T>
          <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16 }}>
            <BotaoConfirmar titulo={modo === 'nuvem' ? 'Sair da conta' : 'Apagar tudo e recomeçar'} onPress={modo === 'nuvem' ? sair : apagarLocal} />
          </View>
          <Botao titulo="Voltar" tipo="claro" onPress={() => setEsqueci(false)} />
        </View>
      ) : (
        <>
          <T cor="#FFFFFF" style={{ minHeight: 24, textAlign: 'center' }}>{erro || 'Digite seu PIN'}</T>
          <Teclado valor={pin} onChange={mudar} cor="#FFFFFF" />
          {digital ? <Botao titulo="Usar digital" tipo="claro" onPress={abrirComDigital} /> : null}
          <Botao titulo="Esqueci o PIN" tipo="texto" style={{ backgroundColor: 'rgba(12,8,30,0.34)' }} corTexto="#FFFFFF" onPress={() => setEsqueci(true)} />
        </>
      )}
    </LinearGradient>
  );
}
