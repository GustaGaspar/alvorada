import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { BackHandler, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import Animated, { FadeIn, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { haQuanto, hoje, porExtenso } from '@/lib/datas';
import { HUMORES, preenchida, respostaTexto } from '@/lib/diario';
import { chaveDia, salvar, useDias, useItem, useLoja } from '@/lib/loja';
import type { Dia, Pergunta, Valor } from '@/lib/tipos';
import { Botao, BotaoIcone, LARGURA, sairDaTela, T } from '@/ui/base';
import { Rosto } from '@/ui/icones';
import { ceu, fontes } from '@/ui/tema';
import { BotaoVoz } from '@/ui/Voz';

const B = '#FFFFFF';
const VEU = 'rgba(12,8,30,0.34)';

export default function ModoRitual() {
  const params = useLocalSearchParams<{ id: string; data?: string; p?: string }>();
  const [data] = useState(() => (params.data && params.data <= hoje() ? params.data : hoje()));
  const r = useItem('ritual', `ritual_${params.id}`);
  const chave = chaveDia(params.id, data);
  const dia = useItem('dia', chave);
  const dias = useDias(params.id);
  const m = useSafeAreaInsets();
  const parado = useReducedMotion();
  const total = r?.perguntas.length ?? 0;

  const [i, setI] = useState(() => {
    if (!r) return 0;
    if (params.p) return Math.max(0, r.perguntas.findIndex((x) => x.id === params.p));
    const k = r.perguntas.findIndex((x) => !preenchida(dia?.respostas[x.id]));
    return k < 0 ? 0 : k;
  });
  const [revelou, setRevelou] = useState(false);
  const [fim, setFim] = useState(false);

  useEffect(() => {
    const s = BackHandler.addEventListener('hardwareBackPress', () => {
      if (i === 0 || fim) return false;
      setRevelou(false);
      setI(i - 1);
      return true;
    });
    return () => s.remove();
  }, [i, fim]);

  const antes = useMemo(() => {
    const p = r?.perguntas[i];
    if (!p) return null;
    const d = [...dias].reverse().find((x) => x.data < data && preenchida(x.respostas[p.id]));
    return d ? { data: d.data, r: d.respostas[p.id] } : null;
  }, [dias, data, i, r]);

  if (!r || !total) {
    return <View style={{ flex: 1, padding: 24, justifyContent: 'center', gap: 16 }}><T v="sub">Este ritual não existe mais.</T><Botao titulo="Voltar" onPress={() => router.replace('/')} /></View>;
  }

  const p = r.perguntas[Math.min(i, total - 1)];
  const resp = dia?.respostas[p.id];

  const gravarDia = (f: (d: Dia) => Dia) => {
    const it = useLoja.getState().itens[chave];
    const base: Dia = it && !it.apagado ? (it.d as Dia) : { ritualId: r.id, data, respostas: {}, fim: null };
    salvar('dia', chave, f(base));
  };
  const responder = (v: Valor) => gravarDia((d) => ({ ...d, respostas: { ...d.respostas, [p.id]: { v, tipo: p.tipo, p: p.texto } } }));
  const falar = (t: string) => {
    const a = useLoja.getState().itens[chave];
    const v = a && !a.apagado ? (a.d as Dia).respostas[p.id]?.v : '';
    responder(typeof v === 'string' && v.trim() ? `${v.trim()} ${t}` : t);
  };

  const avancar = () => {
    if (p.apoio && p.apoioDepois && !revelou && preenchida(resp)) return setRevelou(true);
    setRevelou(false);
    if (params.p) return sairDaTela();
    if (i < total - 1) return setI(i + 1);
    const d = useLoja.getState().itens[chave];
    if (d && !d.apagado && Object.values((d.d as Dia).respostas).some(preenchida)) gravarDia((x) => ({ ...x, fim: Date.now() }));
    setFim(true);
  };

  if (fim) {
    const feito = !!dia?.fim;
    return (
      <LinearGradient colors={ceu(1)} style={{ flex: 1, padding: 24, justifyContent: 'center' }}>
        <Animated.View entering={parado ? undefined : FadeIn.duration(600)} style={{ gap: 16, width: '100%', maxWidth: LARGURA - 40, alignSelf: 'center' }}>
          <T v="titulo" cor={B} style={{ fontSize: 38, lineHeight: 46 }}>{feito ? 'Amanheceu.' : 'Hoje ficou em branco.'}</T>
          <T cor={B} style={{ fontSize: 18, lineHeight: 26 }}>{feito
            ? `Suas respostas de ${porExtenso(data)} estão guardadas. Este ritual já tem ${dias.filter((d) => d.fim).length} ${dias.filter((d) => d.fim).length === 1 ? 'dia respondido' : 'dias respondidos'}.`
            : 'Tudo bem. As perguntas continuam aqui se você quiser voltar.'}</T>
          <View style={{ height: 8 }} />
          <Botao titulo="Concluir" tipo="claro" onPress={sairDaTela} />
          {feito ? <Botao titulo="Ver minha evolução" tipo="texto" corTexto={B} style={{ backgroundColor: VEU }} onPress={() => router.replace({ pathname: '/evolucao', params: { ritual: r.id } })} /> : null}
        </Animated.View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={ceu(total > 1 ? i / (total - 1) * 0.9 : 0.5)} style={{ flex: 1 }}>
      <View style={{ paddingTop: m.top + 8, paddingHorizontal: 12, width: '100%', maxWidth: LARGURA, alignSelf: 'center', gap: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <BotaoIcone n="fechar" rotulo="Fechar e continuar depois" cor={B} onPress={sairDaTela} />
          <T cor={B} style={{ fontSize: 15 }}>{r.nome}</T>
          <T cor={B} style={{ width: 48, textAlign: 'center', fontSize: 15 }}>{i + 1}/{total}</T>
        </View>
        <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: total, now: i + 1 }} style={{ height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.25)', marginHorizontal: 12 }}>
          <View style={{ height: 3, borderRadius: 2, backgroundColor: B, width: `${((i + 1) / total) * 100}%` }} />
        </View>
      </View>
      <KeyboardAwareScrollView bottomOffset={24} keyboardShouldPersistTaps="handled" style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24, width: '100%', maxWidth: LARGURA, alignSelf: 'center' }}>
        <Animated.View key={p.id} entering={parado ? undefined : FadeIn.duration(450)} style={{ gap: 22 }}>
          <T v="titulo" cor={B} style={{ fontFamily: fontes.pergunta, fontSize: 32, lineHeight: 41 }}>{p.texto}</T>
          {p.apoio && !p.apoioDepois ? <T cor={B} style={{ fontFamily: fontes.italico, fontSize: 18, lineHeight: 26 }}>{p.apoio}</T> : null}
          <Resposta p={p} v={resp?.tipo === p.tipo ? resp.v : undefined} onChange={responder} />
          {p.tipo === 'texto' ? <BotaoVoz key={`voz-${p.id}`} cor={B} aoFalar={falar} /> : null}
          {revelou ? (
            <Animated.View entering={parado ? undefined : FadeIn.duration(700)} accessibilityLiveRegion="polite" style={{ backgroundColor: VEU, borderRadius: 18, padding: 18 }}>
              <T cor={B} style={{ fontFamily: fontes.italico, fontSize: 20, lineHeight: 29 }}>{p.apoio}</T>
            </Animated.View>
          ) : null}
          {antes ? <Anterior key={`antes-${p.id}`} quando={haQuanto(antes.data)} texto={respostaTexto(antes.r)} /> : null}
        </Animated.View>
      </KeyboardAwareScrollView>
      <View style={{ flexDirection: 'row', gap: 12, paddingHorizontal: 24, paddingTop: 8, paddingBottom: m.bottom + 20, width: '100%', maxWidth: LARGURA, alignSelf: 'center' }}>
        {i > 0 && !params.p ? <View style={{ backgroundColor: VEU, borderRadius: 16, justifyContent: 'center' }}><BotaoIcone n="voltar" rotulo="Pergunta anterior" cor={B} onPress={() => { setRevelou(false); setI(i - 1); }} /></View> : null}
        <Botao titulo={params.p ? 'Salvar' : !preenchida(resp) ? 'Pular' : i === total - 1 && (revelou || !p.apoioDepois || !p.apoio) ? 'Concluir' : 'Continuar'} tipo="claro" style={{ flex: 1 }} onPress={avancar} />
      </View>
    </LinearGradient>
  );
}

function Anterior({ quando, texto }: { quando: string; texto: string }) {
  const [ver, setVer] = useState(false);
  return (
    <Pressable onPress={() => setVer(!ver)} accessibilityRole="button" accessibilityState={{ expanded: ver }} style={{ minHeight: 44, justifyContent: 'center', gap: 6 }}>
      <T cor={B} style={{ fontSize: 15, textDecorationLine: 'underline' }}>{ver ? `Sua resposta de ${quando}` : `Ver o que respondi ${quando}`}</T>
      {ver ? <T cor={B} style={{ fontFamily: fontes.italico }}>{texto}</T> : null}
    </Pressable>
  );
}

function Resposta({ p, v, onChange }: { p: Pergunta; v?: Valor; onChange: (v: Valor) => void }) {
  if (p.tipo === 'texto') {
    return (
      <TextInput multiline value={typeof v === 'string' ? v : ''} onChangeText={onChange} accessibilityLabel="Sua resposta" placeholder="Escreva o que vier" placeholderTextColor="rgba(255,255,255,0.75)" maxLength={10000}
        selectionColor={B} maxFontSizeMultiplier={1.4} scrollEnabled={Platform.OS === 'web' ? undefined : false}
        style={{ minHeight: 130, borderRadius: 18, padding: 18, backgroundColor: VEU, color: B, fontFamily: fontes.texto, fontSize: 18, lineHeight: 26, textAlignVertical: 'top' }} />
    );
  }
  const opcao = (chave: string, on: boolean, valor: Valor, rotulo: string, filho: (cor: string) => React.ReactNode, largura: `${number}%`, alt: number) => (
    <View key={chave} style={{ width: largura, padding: 4 }}>
      <Pressable onPress={() => onChange(valor)} accessibilityRole="radio" accessibilityLabel={rotulo} accessibilityState={{ checked: on }}
        style={{ height: alt, borderRadius: 16, alignItems: 'center', justifyContent: 'center', gap: 4, backgroundColor: on ? B : VEU }}>
        {filho(on ? '#2B1D55' : B)}
      </Pressable>
    </View>
  );
  const txt = (s: string, tam: number) => function Txt(cor: string) { return <Text maxFontSizeMultiplier={1.2} style={{ fontFamily: fontes.medio, fontSize: tam, color: cor }}>{s}</Text>; };
  return (
    <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', margin: -4 }}>
      {p.tipo === 'nota' ? Array.from({ length: 11 }, (_, n) => opcao(String(n), v === n, n, `${n} de 10`, txt(String(n), 20), n === 10 ? '100%' : '20%', 56)) : null}
      {p.tipo === 'simnao' ? [true, false].map((x) => opcao(String(x), v === x, x, x ? 'Sim' : 'Não', txt(x ? 'Sim' : 'Não', 19), '50%', 72)) : null}
      {p.tipo === 'humor' ? HUMORES.map((h, k) => opcao(h, v === k + 1, k + 1, h, (cor) => <Rosto v={k + 1} cor={cor} />, '20%', 72)) : null}
      {p.tipo === 'humor' ? <T cor={B} style={{ width: '100%', padding: 4 }}>{typeof v === 'number' ? HUMORES[v - 1] : 'Escolha como está'}</T> : null}
    </View>
  );
}
