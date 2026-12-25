import { useState } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import { completa, curta, hoje, iso, ler, nomeMes, porExtenso } from '@/lib/datas';

import { BotaoIcone, T } from './base';
import { fontes, useCores } from './tema';

export type Ponto = { data: string; v: number };

/** linha no tempo; tocar mostra o valor do dia */
export function GraficoLinha({ pontos, max, min = 0, cor, rotulo }: { pontos: Ponto[]; min?: number; max: number; cor: string; rotulo: (v: number) => string }) {
  const c = useCores();
  const [larg, setLarg] = useState(0);
  const [sel, setSel] = useState<number | null>(null);
  const alt = 150;
  const x0 = ler(pontos[0].data).getTime();
  const faixa = Math.max(1, ler(pontos[pontos.length - 1].data).getTime() - x0);
  const x = (p: Ponto) => (pontos.length === 1 ? larg / 2 : 8 + ((ler(p.data).getTime() - x0) / faixa) * (larg - 16));
  const y = (v: number) => 10 + (1 - (v - min) / (max - min)) * (alt - 20);
  const i = sel !== null && pontos[sel] ? sel : pontos.length - 1;
  const atual = pontos[i];
  const tocar = (px: number) => {
    let melhor = 0;
    pontos.forEach((p, k) => { if (Math.abs(x(p) - px) < Math.abs(x(pontos[melhor]) - px)) melhor = k; });
    setSel(melhor);
  };
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
        <T v="sub">{rotulo(atual.v)}</T>
        <T v="muted">{completa(atual.data)}</T>
      </View>
      <View onLayout={(e) => setLarg(e.nativeEvent.layout.width)} style={{ height: alt }}
        accessible accessibilityLabel={`Gráfico com ${pontos.length} respostas. Primeira: ${rotulo(pontos[0].v)}. Última: ${rotulo(pontos[pontos.length - 1].v)}.`}
        onStartShouldSetResponder={() => true} onResponderGrant={(e) => tocar(e.nativeEvent.locationX)} onResponderMove={(e) => tocar(e.nativeEvent.locationX)}>
        {larg > 0 ? (
          <Svg width={larg} height={alt} style={{ pointerEvents: 'none' }}>
            {[min, (min + max) / 2, max].map((v) => <Line key={v} x1={0} x2={larg} y1={y(v)} y2={y(v)} stroke={c.line} strokeWidth={1} />)}
            {pontos.length > 1 ? <Line x1={x(atual)} x2={x(atual)} y1={4} y2={alt - 4} stroke={c.muted} strokeWidth={1} /> : null}
            <Path d={pontos.map((p, k) => `${k ? 'L' : 'M'}${x(p).toFixed(1)} ${y(p.v).toFixed(1)}`).join('')} stroke={cor} strokeWidth={2} fill="none" strokeLinejoin="round" strokeLinecap="round" />
            <Circle cx={x(atual)} cy={y(atual.v)} r={5} fill={cor} stroke={c.card} strokeWidth={2} />
          </Svg>
        ) : null}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <T v="muted">{curta(pontos[0].data)}</T>
        {pontos.length > 1 ? <T v="muted">{curta(pontos[pontos.length - 1].data)}</T> : null}
      </View>
    </View>
  );
}

export function Calendario({ feitos, cor, onDia }: { feitos: Set<string>; cor: string; onDia: (d: string) => void }) {
  const c = useCores();
  const [mes, setMes] = useState(hoje().slice(0, 7));
  const ini = ler(`${mes}-01`);
  const total = new Date(ini.getFullYear(), ini.getMonth() + 1, 0).getDate();
  const celulas: (string | null)[] = [...Array(ini.getDay()).fill(null), ...Array.from({ length: total }, (_, i) => `${mes}-${String(i + 1).padStart(2, '0')}`)];
  while (celulas.length % 7) celulas.push(null);
  const mover = (n: number) => { const d = new Date(ini); d.setMonth(d.getMonth() + n); setMes(iso(d).slice(0, 7)); };
  const h = hoje();
  return (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <BotaoIcone n="voltar" rotulo="Mês anterior" onPress={() => mover(-1)} />
        <T v="forte">{nomeMes(mes)}</T>
        <BotaoIcone n="ir" rotulo="Próximo mês" onPress={() => mover(1)} desativado={mes >= h.slice(0, 7)} />
      </View>
      <View style={{ flexDirection: 'row' }}>
        {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((d, i) => <T key={i} v="muted" style={{ flex: 1, textAlign: 'center' }}>{d}</T>)}
      </View>
      {Array.from({ length: celulas.length / 7 }, (_, l) => (
        <View key={l} style={{ flexDirection: 'row' }}>
          {celulas.slice(l * 7, l * 7 + 7).map((d, i) => {
            if (!d) return <View key={i} style={{ flex: 1 }} />;
            const ok = feitos.has(d);
            const futuro = d > h;
            return (
              <Pressable key={d} disabled={futuro} onPress={() => onDia(d)} accessibilityRole="button" accessibilityLabel={`${porExtenso(d)}, ${ok ? 'respondido' : 'sem resposta'}`}
                style={{ flex: 1, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                <View style={{ width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: ok ? cor : 'transparent', borderWidth: d === h ? 1.5 : 0, borderColor: ok ? c.ink : cor }}>
                  <T style={{ fontSize: 15, fontFamily: ok ? fontes.forte : fontes.texto }} cor={ok ? '#FFFFFF' : futuro ? c.line : c.ink}>{+d.slice(8)}</T>
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}
