import { router } from 'expo-router';
import { View } from 'react-native';

import { diaSemana, entre, ler, maiuscula, porExtenso } from '@/lib/datas';
import { preenchida } from '@/lib/diario';
import { chaveDia, useItem, useLista, useRituais } from '@/lib/loja';
import type { Contador, Ritual } from '@/lib/tipos';
import { Botao, BotaoIcone, Cartao, T, Tela, Vazio } from '@/ui/base';
import { Icone } from '@/ui/icones';
import { useCores, useCorRitual } from '@/ui/tema';
import { useHoje } from '@/ui/useHoje';

export default function Hoje() {
  const h = useHoje();
  const rituais = useRituais();
  const contadores = useLista('contador');
  const cartas = useLista('carta').filter((x) => !x.aberta && x.entrega <= h);
  const nome = useItem('perfil', 'perfil')?.nome;
  const hora = new Date().getHours();
  const oi = hora < 5 ? 'Boa noite' : hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite';
  const dia = ler(h).getDay();
  const deHoje = rituais.filter((r) => r.dias.includes(dia));
  const outros = rituais.filter((r) => !r.dias.includes(dia));

  return (
    <Tela>
      <View>
        <T v="muted">{maiuscula(diaSemana(h))}, {porExtenso(h)}</T>
        <T v="titulo">{oi}{nome ? `, ${nome}` : ''}</T>
      </View>
      {cartas.map((x) => (
        <Cartao key={x.id} onPress={() => router.push({ pathname: '/carta/[id]', params: { id: x.id } })}>
          <T v="sub">Chegou uma carta sua</T>
          <T v="muted">Você escreveu em {porExtenso(x.escrita)}.</T>
        </Cartao>
      ))}
      {!rituais.length ? (
        <Vazio titulo="Qual vai ser o seu ritual?" texto="Escolha um modelo pronto ou escreva as suas próprias perguntas. Você responde as mesmas todos os dias.">
          <Botao titulo="Ver modelos prontos" tipo="primario" onPress={() => router.push('/modelos')} />
          <Botao titulo="Criar do zero" onPress={() => router.push({ pathname: '/editar/[id]', params: { id: 'novo' } })} />
        </Vazio>
      ) : null}
      {deHoje.map((r) => <CartaoRitual key={r.id} r={r} data={h} />)}
      {rituais.length && !deHoje.length ? <T v="muted">Nenhum ritual marcado para hoje.</T> : null}
      {outros.length ? <T v="muted">Em outros dias</T> : null}
      {outros.map((r) => <CartaoRitual key={r.id} r={r} data={h} />)}
      {rituais.length ? <Botao titulo="Novo ritual" onPress={() => router.push('/modelos')} /> : null}

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
        <T v="sub">Dias desde</T>
        <BotaoIcone n="mais" rotulo="Novo contador" onPress={() => router.push({ pathname: '/contador/[id]', params: { id: 'novo' } })} />
      </View>
      {contadores.length ? contadores.map((x) => <CartaoContador key={x.id} x={x} data={h} />)
        : <T v="muted">Conte os dias desde algo importante: a última mensagem, o último cigarro, um recomeço.</T>}
    </Tela>
  );
}

function CartaoRitual({ r, data }: { r: Ritual; data: string }) {
  const c = useCores();
  const cor = useCorRitual()(r.cor);
  const d = useItem('dia', chaveDia(r.id, data));
  const n = d ? r.perguntas.filter((p) => preenchida(d.respostas[p.id])).length : 0;
  const feito = !!d?.fim;
  return (
    <Cartao>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: cor, alignItems: 'center', justifyContent: 'center' }}>
          <Icone n={feito ? 'certo' : 'sol'} cor="#FFFFFF" />
        </View>
        <View style={{ flex: 1 }}>
          <T v="sub">{r.nome}</T>
          <T v="muted">{feito ? 'Respondido hoje' : n ? `${n} de ${r.perguntas.length} respondidas` : `${r.perguntas.length} ${r.perguntas.length === 1 ? 'pergunta' : 'perguntas'}${r.lembrete ? `, às ${r.hora}` : ''}`}</T>
        </View>
        <BotaoIcone n="lapis" rotulo={`Editar ${r.nome}`} cor={c.muted} onPress={() => router.push({ pathname: '/editar/[id]', params: { id: r.id } })} />
      </View>
      <Botao titulo={feito ? 'Rever respostas' : n ? 'Continuar' : 'Começar'} tipo={feito ? 'normal' : 'primario'}
        onPress={() => feito ? router.push({ pathname: '/dia', params: { ritual: r.id, data } }) : router.push({ pathname: '/ritual/[id]', params: { id: r.id, data } })} />
    </Cartao>
  );
}

function CartaoContador({ x, data }: { x: Contador; data: string }) {
  const n = Math.max(0, entre(x.inicio, data));
  return (
    <Cartao onPress={() => router.push({ pathname: '/contador/[id]', params: { id: x.id } })} rotulo={`${n} dias desde ${x.nome}`}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <T v="titulo" style={{ fontSize: 40, lineHeight: 48 }}>{n}</T>
        <View style={{ flex: 1 }}>
          <T v="forte">{x.nome}</T>
          <T v="muted">{n === 1 ? 'dia' : 'dias'}, desde {porExtenso(x.inicio)}</T>
        </View>
      </View>
    </Cartao>
  );
}
