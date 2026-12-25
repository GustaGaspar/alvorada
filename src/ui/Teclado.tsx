import { Pressable, Text, View } from 'react-native';

import { Icone } from './icones';
import { fontes } from './tema';

export function Teclado({ valor, onChange, cor }: { valor: string; onChange: (p: string) => void; cor: string }) {
  const tecla = (n: string) => (
    <Pressable key={n} accessibilityRole="button" accessibilityLabel={n} onPress={() => valor.length < 4 && onChange(valor + n)}
      style={({ pressed }) => ({ width: 72, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.5 : 1 })}>
      <Text allowFontScaling={false} style={{ fontFamily: fontes.pergunta, fontSize: 30, color: cor }}>{n}</Text>
    </Pressable>
  );
  return (
    <View style={{ gap: 24, alignItems: 'center' }}>
      <View accessible accessibilityLabel={`${valor.length} de 4 números digitados`} style={{ flexDirection: 'row', gap: 16 }}>
        {[0, 1, 2, 3].map((i) => <View key={i} style={{ width: 14, height: 14, borderRadius: 7, borderWidth: 1.5, borderColor: cor, backgroundColor: i < valor.length ? cor : 'transparent' }} />)}
      </View>
      <View style={{ gap: 6 }}>
        {['123', '456', '789'].map((l) => <View key={l} style={{ flexDirection: 'row', gap: 16 }}>{l.split('').map(tecla)}</View>)}
        <View style={{ flexDirection: 'row', gap: 16 }}>
          <View style={{ width: 72 }} />
          {tecla('0')}
          <Pressable accessibilityRole="button" accessibilityLabel="Apagar número" onPress={() => onChange(valor.slice(0, -1))} style={{ width: 72, height: 64, alignItems: 'center', justifyContent: 'center' }}>
            <Icone n="apagar" cor={cor} tam={26} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}
