import { DMSans_400Regular, DMSans_500Medium, DMSans_700Bold } from '@expo-google-fonts/dm-sans';
import { Fraunces_400Regular, Fraunces_400Regular_Italic, Fraunces_600SemiBold } from '@expo-google-fonts/fraunces';
import { useFonts } from 'expo-font';
import { Href, router, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { AppState, View } from 'react-native';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { carregarAparencia, useAparencia } from '@/lib/aparencia';
import { ligarConta, useConta } from '@/lib/conta';
import { ouvirToque, reprogramar } from '@/lib/lembretes';
import { gravarJa, useLista, useLoja } from '@/lib/loja';
import { carregarTrava, trancar, useTrava } from '@/lib/trava';
import { TelaPin } from '@/ui/TelaPin';
import { useCores, useEscuro } from '@/ui/tema';

export { ErrorBoundary } from 'expo-router';

SplashScreen.preventAutoHideAsync();

export default function Raiz() {
  const [fontesOk] = useFonts({ DMSans_400Regular, DMSans_500Medium, DMSans_700Bold, Fraunces_400Regular, Fraunces_400Regular_Italic, Fraunces_600SemiBold });
  useEffect(() => { carregarAparencia(); carregarTrava(); return ligarConta(); }, []);

  // grava ao sair e tranca depois de 1 minuto fora
  useEffect(() => {
    let saiu = 0;
    const s = AppState.addEventListener('change', (e) => {
      if (e === 'background') { saiu = Date.now(); gravarJa(); }
      if (e === 'active' && saiu && Date.now() - saiu > 60000) trancar();
      if (e === 'active') saiu = 0;
    });
    return () => s.remove();
  }, []);

  return (
    <SafeAreaProvider>
      <KeyboardProvider>{fontesOk ? <Navegacao /> : null}</KeyboardProvider>
    </SafeAreaProvider>
  );
}

function Navegacao() {
  const c = useCores();
  const noite = useEscuro();
  const temaOk = useAparencia((s) => s.carregou);
  const modo = useConta((s) => s.modo);
  const pronto = useLoja((s) => s.pronto);
  const { carregou, trancado } = useTrava();
  const dentro = modo === 'local' || modo === 'nuvem';
  const ok = temaOk && carregou && modo !== 'carregando' && (!dentro || pronto);

  useEffect(() => { if (ok) SplashScreen.hideAsync(); }, [ok]);

  if (!ok) return <View style={{ flex: 1, backgroundColor: c.bg }} />;
  if (dentro && trancado) return <><StatusBar style="light" /><TelaPin /></>;
  return (
    <>
      <StatusBar style={noite ? 'light' : 'dark'} />
      {dentro ? <Avisos /> : null}
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg } }}>
        <Stack.Protected guard={dentro}>
          <Stack.Screen name="(abas)" />
          <Stack.Screen name="ritual/[id]" options={{ animation: 'fade' }} />
          <Stack.Screen name="editar/[id]" />
          <Stack.Screen name="modelos" />
          <Stack.Screen name="pergunta" />
          <Stack.Screen name="dia" />
          <Stack.Screen name="resumo" />
          <Stack.Screen name="diario" />
          <Stack.Screen name="carta/[id]" />
          <Stack.Screen name="contador/[id]" />
          <Stack.Screen name="pin" />
          <Stack.Screen name="apagar-conta" />
        </Stack.Protected>
        <Stack.Protected guard={modo !== 'nuvem'}>
          <Stack.Screen name="entrar" />
        </Stack.Protected>
      </Stack>
    </>
  );
}

function Avisos() {
  const rituais = useLista('ritual');
  const cartas = useLista('carta');
  useEffect(() => {
    const t = setTimeout(() => reprogramar(rituais, cartas), 1500);
    return () => clearTimeout(t);
  }, [rituais, cartas]);
  useEffect(() => ouvirToque((rota) => setTimeout(() => router.push(rota as Href), 0)), []);
  return null;
}
