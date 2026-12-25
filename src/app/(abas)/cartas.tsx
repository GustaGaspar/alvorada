import { router } from 'expo-router';

import { entre, porExtenso } from '@/lib/datas';
import { useLista } from '@/lib/loja';
import type { Carta } from '@/lib/tipos';
import { Botao, Cartao, T, Tela, Vazio } from '@/ui/base';
import { useHoje } from '@/ui/useHoje';

export default function Cartas() {
  const h = useHoje();
  const l = useLista('carta');
  const abrir = (id: string) => router.push({ pathname: '/carta/[id]', params: { id } });
  const chegou = l.filter((x) => !x.aberta && x.entrega <= h);
  const viagem = l.filter((x) => !x.aberta && x.entrega > h).sort((a, b) => a.entrega.localeCompare(b.entrega));
  const lidas = l.filter((x) => x.aberta).sort((a, b) => b.entrega.localeCompare(a.entrega));
  const espera = (x: Carta) => { const n = entre(h, x.entrega); return n === 1 ? 'Chega amanhã' : `Chega em ${n} dias`; };
  return (
    <Tela titulo="Cartas pro futuro">
      {!l.length ? <Vazio titulo="Escreva para quem você vai ser" texto="Você escreve hoje e escolhe quando ela chega. Até lá, ela fica fechada." /> : null}
      <Botao titulo="Escrever carta" tipo="primario" onPress={() => abrir('nova')} />
      {chegou.length ? <T v="sub">Chegaram</T> : null}
      {chegou.map((x) => <Cartao key={x.id} onPress={() => abrir(x.id)}><T v="forte">{x.titulo}</T><T v="muted">Pronta para abrir. Escrita em {porExtenso(x.escrita)}.</T></Cartao>)}
      {viagem.length ? <T v="sub">A caminho</T> : null}
      {viagem.map((x) => <Cartao key={x.id} onPress={() => abrir(x.id)}><T v="forte">{x.titulo}</T><T v="muted">{espera(x)}, em {porExtenso(x.entrega)}</T></Cartao>)}
      {lidas.length ? <T v="sub">Lidas</T> : null}
      {lidas.map((x) => <Cartao key={x.id} onPress={() => abrir(x.id)}><T v="forte">{x.titulo}</T><T v="muted">Escrita em {porExtenso(x.escrita)}</T></Cartao>)}
    </Tela>
  );
}
