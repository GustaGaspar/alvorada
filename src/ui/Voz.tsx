import { ExpoSpeechRecognitionModule as Fala, useSpeechRecognitionEvent } from 'expo-speech-recognition';
import { useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Icone } from './icones';
import { fontes } from './tema';

/** fala vira texto; cada trecho pronto vai para aoFalar */
export function BotaoVoz({ aoFalar, cor }: { aoFalar: (t: string) => void; cor: string }) {
  const [ouvindo, setOuvindo] = useState(false);
  const [parcial, setParcial] = useState('');
  const [aviso, setAviso] = useState('');
  const meu = useRef(false);

  useSpeechRecognitionEvent('result', (e) => {
    if (!meu.current) return;
    const t = e.results[0]?.transcript?.trim() ?? '';
    if (e.isFinal) { if (t) aoFalar(t); setParcial(''); } else setParcial(t);
  });
  useSpeechRecognitionEvent('end', () => { meu.current = false; setOuvindo(false); setParcial(''); });
  useSpeechRecognitionEvent('error', (e) => {
    if (!meu.current) return;
    if (e?.error === 'not-allowed') setAviso('Libere o microfone para falar a resposta.');
    else if (e?.error === 'no-speech') setAviso('Não ouvi nada. Tente de novo.');
    else if (e?.error !== 'aborted') setAviso('A voz não funcionou agora. Você pode digitar.');
  });
  useEffect(() => () => { if (meu.current) Fala.abort(); }, []);

  if (!Fala.isRecognitionAvailable()) return null;

  const tocar = async () => {
    if (ouvindo) return Fala.stop();
    setAviso('');
    const p = await Fala.requestPermissionsAsync();
    if (!p.granted) return setAviso('Libere o microfone para falar a resposta.');
    meu.current = true;
    setOuvindo(true);
    try { Fala.start({ lang: 'pt-BR', interimResults: true, continuous: true }); } catch { meu.current = false; setOuvindo(false); }
  };

  return (
    <View style={{ gap: 6 }}>
      <Pressable onPress={tocar} accessibilityRole="button" accessibilityLabel={ouvindo ? 'Parar de ouvir' : 'Responder por voz'}
        style={{ flexDirection: 'row', alignSelf: 'flex-start', alignItems: 'center', gap: 8, minHeight: 48, paddingRight: 12 }}>
        <Icone n={ouvindo ? 'fechar' : 'mic'} cor={cor} />
        <Text maxFontSizeMultiplier={1.3} style={{ fontFamily: fontes.medio, fontSize: 15, color: cor }}>{ouvindo ? 'Ouvindo. Toque para parar' : 'Falar em vez de digitar'}</Text>
      </Pressable>
      {parcial || aviso ? <Text accessibilityLiveRegion="polite" style={{ fontFamily: fontes.italico, fontSize: 15, color: cor }}>{parcial || aviso}</Text> : null}
    </View>
  );
}
