import { router } from 'expo-router';
import { ReactNode, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleProp, Switch, Text, TextInput, TextInputProps, TextStyle, View, ViewStyle } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icone, NomeIcone } from './icones';
import { fontes, useCores } from './tema';

export const LARGURA = 560;

export function T({ children, v = 'texto', cor, style, linhas }: { children: ReactNode; v?: 'texto' | 'muted' | 'forte' | 'titulo' | 'sub' | 'pergunta'; cor?: string; style?: StyleProp<TextStyle>; linhas?: number }) {
  const c = useCores();
  const e: Record<string, TextStyle> = {
    texto: { fontFamily: fontes.texto, fontSize: 16, lineHeight: 23, color: c.ink },
    muted: { fontFamily: fontes.texto, fontSize: 14, lineHeight: 20, color: c.muted },
    forte: { fontFamily: fontes.forte, fontSize: 16, lineHeight: 22, color: c.ink },
    titulo: { fontFamily: fontes.titulo, fontSize: 30, lineHeight: 37, color: c.ink },
    sub: { fontFamily: fontes.titulo, fontSize: 20, lineHeight: 26, color: c.ink },
    pergunta: { fontFamily: fontes.pergunta, fontSize: 18, lineHeight: 25, color: c.ink },
  };
  return <Text maxFontSizeMultiplier={1.4} numberOfLines={linhas} accessibilityRole={v === 'titulo' || v === 'sub' ? 'header' : undefined} style={[e[v], cor ? { color: cor } : null, style]}>{children}</Text>;
}

/** tela rolável; com título de volta quando não é aba */
export function Tela({ titulo, voltar, acao, children }: { titulo?: string; voltar?: boolean; acao?: ReactNode; children: ReactNode }) {
  const c = useCores();
  const m = useSafeAreaInsets();
  return (
    <KeyboardAwareScrollView bottomOffset={24} keyboardShouldPersistTaps="handled" style={{ flex: 1, backgroundColor: c.bg }}
      contentContainerStyle={{ paddingTop: m.top + (voltar ? 8 : 24), paddingBottom: m.bottom + 40, paddingHorizontal: 20, gap: 20, width: '100%', maxWidth: LARGURA, alignSelf: 'center' }}>
      {voltar || acao ? (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 48, marginLeft: voltar ? -12 : 0 }}>
          {voltar ? <BotaoIcone n="voltar" rotulo="Voltar" onPress={sairDaTela} /> : <View />}
          {acao}
        </View>
      ) : null}
      {titulo ? <T v="titulo">{titulo}</T> : null}
      {children}
    </KeyboardAwareScrollView>
  );
}

export const sairDaTela = () => (router.canGoBack() ? router.back() : router.replace('/'));

export function BotaoIcone({ n, rotulo, onPress, cor, desativado }: { n: NomeIcone; rotulo: string; onPress: () => void; cor?: string; desativado?: boolean }) {
  const c = useCores();
  return (
    <Pressable onPress={onPress} disabled={desativado} accessibilityRole="button" accessibilityLabel={rotulo}
      style={({ pressed }) => ({ width: 48, height: 48, alignItems: 'center', justifyContent: 'center', opacity: desativado ? 0.3 : pressed ? 0.5 : 1 })}>
      <Icone n={n} cor={cor ?? c.ink} />
    </Pressable>
  );
}

export function Botao({ titulo, onPress, tipo = 'normal', desativado, ocupado, corTexto, style }: { corTexto?: string; titulo: string; onPress: () => void; tipo?: 'primario' | 'normal' | 'texto' | 'claro'; desativado?: boolean; ocupado?: boolean; style?: StyleProp<ViewStyle> }) {
  const c = useCores();
  const e = {
    primario: [c.acao, c.acaoTexto, c.acao], normal: [c.card, c.ink, c.line], texto: ['transparent', c.ink, 'transparent'], claro: ['#FFFFFF', '#2B1D55', '#FFFFFF'],
  }[tipo];
  return (
    <Pressable onPress={onPress} disabled={desativado || ocupado} accessibilityRole="button" accessibilityState={{ disabled: !!desativado, busy: !!ocupado }}
      style={({ pressed }) => [{ minHeight: 52, borderRadius: 16, paddingHorizontal: 20, paddingVertical: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: e[0], borderWidth: 1, borderColor: e[2], opacity: desativado ? 0.45 : pressed ? 0.8 : 1 }, style]}>
      {ocupado ? <ActivityIndicator color={e[1]} /> : <Text maxFontSizeMultiplier={1.3} style={{ fontFamily: fontes.forte, fontSize: 16, color: corTexto ?? e[1], textAlign: 'center' }}>{titulo}</Text>}
    </Pressable>
  );
}

/** ação sem volta: pede um segundo toque */
export function BotaoConfirmar({ titulo, confirma = 'Toque de novo para confirmar', onPress }: { titulo: string; confirma?: string; onPress: () => void }) {
  const c = useCores();
  const [armado, setArmado] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (t.current) clearTimeout(t.current); }, []);
  return (
    <Pressable accessibilityRole="button" onPress={() => {
      if (t.current) clearTimeout(t.current);
      if (armado) { setArmado(false); onPress(); return; }
      setArmado(true);
      t.current = setTimeout(() => setArmado(false), 4000);
    }} style={{ minHeight: 52, borderRadius: 16, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: armado ? c.bad : 'transparent' }}>
      <Text maxFontSizeMultiplier={1.3} style={{ fontFamily: fontes.forte, fontSize: 16, color: c.bad, textAlign: 'center' }}>{armado ? confirma : titulo}</Text>
    </Pressable>
  );
}

export function Campo({ rotulo, dica, erro, ...p }: TextInputProps & { rotulo: string; dica?: string; erro?: string }) {
  const c = useCores();
  const [foco, setFoco] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <T style={{ fontFamily: fontes.medio, fontSize: 14 }}>{rotulo}</T>
      <TextInput maxFontSizeMultiplier={1.4} accessibilityLabel={rotulo} placeholderTextColor={c.muted} {...p}
        onFocus={(e) => { setFoco(true); p.onFocus?.(e); }} onBlur={(e) => { setFoco(false); p.onBlur?.(e); }}
        style={[{ minHeight: 52, borderRadius: 14, borderWidth: 1.5, borderColor: erro ? c.bad : foco ? c.acao : c.line, backgroundColor: c.card, color: c.ink, paddingHorizontal: 14, paddingVertical: 12, fontFamily: fontes.texto, fontSize: 16 }, p.multiline ? { textAlignVertical: 'top' } : null, p.style]} />
      {erro ? <T v="muted" cor={c.bad}>{erro}</T> : dica ? <T v="muted">{dica}</T> : null}
    </View>
  );
}

export function Opcoes<K extends string>({ itens, valor, onChange, rotulo }: { itens: [K, string][]; valor: K; onChange: (k: K) => void; rotulo?: string }) {
  const c = useCores();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={rotulo} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {itens.map(([k, n]) => {
        const on = k === valor;
        return (
          <Pressable key={k} onPress={() => onChange(k)} accessibilityRole="radio" accessibilityState={{ checked: on }}
            style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 16, borderRadius: 22, borderWidth: 1, borderColor: on ? c.acao : c.line, backgroundColor: on ? c.acao : c.card }}>
            <Text maxFontSizeMultiplier={1.3} style={{ fontFamily: fontes.medio, fontSize: 15, color: on ? c.acaoTexto : c.ink }}>{n}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Cartao({ children, onPress, rotulo, style }: { children: ReactNode; onPress?: () => void; rotulo?: string; style?: StyleProp<ViewStyle> }) {
  const c = useCores();
  const e: ViewStyle = { backgroundColor: c.card, borderRadius: 20, padding: 18, gap: 8 };
  if (!onPress) return <View style={[e, style]}>{children}</View>;
  return <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={rotulo} style={({ pressed }) => [e, { opacity: pressed ? 0.75 : 1 }, style]}>{children}</Pressable>;
}

export function Linha({ titulo, texto, onPress, direita }: { titulo: string; texto?: string; onPress?: () => void; direita?: ReactNode }) {
  const c = useCores();
  return (
    <Pressable onPress={onPress} disabled={!onPress} accessibilityRole={onPress ? 'button' : undefined}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 8, opacity: pressed ? 0.6 : 1 })}>
      <View style={{ flex: 1 }}>
        <T style={{ fontFamily: fontes.medio }}>{titulo}</T>
        {texto ? <T v="muted">{texto}</T> : null}
      </View>
      {direita ?? (onPress ? <Icone n="ir" cor={c.muted} tam={18} /> : null)}
    </Pressable>
  );
}

export function Chave({ titulo, texto, valor, onChange, desativado }: { titulo: string; texto?: string; valor: boolean; onChange: (v: boolean) => void; desativado?: boolean }) {
  const c = useCores();
  return <Linha titulo={titulo} texto={texto} direita={<Switch accessibilityLabel={titulo} value={valor} onValueChange={onChange} disabled={desativado} trackColor={{ true: c.acao, false: c.line }} thumbColor="#FFFFFF" />} />;
}

export function Vazio({ titulo, texto, children }: { titulo: string; texto: string; children?: ReactNode }) {
  return (
    <View style={{ paddingVertical: 28, gap: 8 }}>
      <T v="sub">{titulo}</T>
      <T v="muted" style={{ fontSize: 15 }}>{texto}</T>
      {children ? <View style={{ marginTop: 12, gap: 10 }}>{children}</View> : null}
    </View>
  );
}
