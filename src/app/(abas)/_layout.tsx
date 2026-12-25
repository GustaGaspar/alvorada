import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icone, NomeIcone } from '@/ui/icones';
import { fontes, useCores } from '@/ui/tema';

export default function Abas() {
  const c = useCores();
  const m = useSafeAreaInsets();
  const icone = (n: NomeIcone) => function IconeAba({ focused }: { focused: boolean }) { return <Icone n={n} cor={focused ? c.ink : c.muted} tam={24} />; };
  return (
    <Tabs screenOptions={{
      headerShown: false, tabBarActiveTintColor: c.ink, tabBarInactiveTintColor: c.muted,
      tabBarStyle: { backgroundColor: c.card, borderTopColor: c.line, height: 66 + m.bottom, paddingTop: 6, paddingBottom: m.bottom + 6 },
      tabBarLabelStyle: { fontFamily: fontes.medio, fontSize: 13 }, tabBarLabelPosition: 'below-icon', sceneStyle: { backgroundColor: c.bg },
    }}>
      <Tabs.Screen name="index" options={{ title: 'Hoje', tabBarIcon: icone('sol') }} />
      <Tabs.Screen name="evolucao" options={{ title: 'Evolução', tabBarIcon: icone('grafico') }} />
      <Tabs.Screen name="cartas" options={{ title: 'Cartas', tabBarIcon: icone('carta') }} />
      <Tabs.Screen name="ajustes" options={{ title: 'Ajustes', tabBarIcon: icone('ajustes') }} />
    </Tabs>
  );
}
