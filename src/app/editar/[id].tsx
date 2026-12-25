import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { hoje, horaValida, mascaraHora, SEMANA } from '@/lib/datas';
import { pedirPermissao, temLembrete } from '@/lib/lembretes';
import { apagarRitual, novoId, salvar, useItem, useRituais } from '@/lib/loja';
import { MODELOS } from '@/lib/modelos';
import type { Pergunta, Ritual, TipoPergunta } from '@/lib/tipos';
import { Botao, BotaoConfirmar, BotaoIcone, Campo, Cartao, Chave, Opcoes, sairDaTela, T, Tela } from '@/ui/base';
import { CORES, fontes, useCores, useCorRitual } from '@/ui/tema';

const TIPOS: [TipoPergunta, string][] = [['texto', 'Texto'], ['nota', 'Nota 0 a 10'], ['simnao', 'Sim ou não'], ['humor', 'Humor']];
const vazia = (): Pergunta => ({ id: novoId(), texto: '', tipo: 'texto' });

export default function Editar() {
  const { id, modelo } = useLocalSearchParams<{ id: string; modelo?: string }>();
  const c = useCores();
  const corDe = useCorRitual();
  const rituais = useRituais();
  const atual = useItem('ritual', `ritual_${id}`);
  const [r, setR] = useState<Ritual>(() => {
    if (atual) return atual;
    const m = MODELOS.find((x) => x.id === modelo);
    return {
      id: novoId(), nome: m?.nome ?? '', cor: m?.cor ?? 'coral', hora: m?.hora ?? '07:00', lembrete: true, dias: [0, 1, 2, 3, 4, 5, 6],
      perguntas: m ? m.perguntas.map((p) => ({ ...p, id: novoId() })) : [vazia()], criado: hoje(), ordem: Date.now(),
    };
  });
  const [aberta, setAberta] = useState<string | null>(r.perguntas[0]?.texto ? null : r.perguntas[0]?.id);
  const [erro, setErro] = useState('');

  const mudar = (x: Partial<Ritual>) => setR((v) => ({ ...v, ...x }));
  const mudarP = (pid: string, x: Partial<Pergunta>) => setR((v) => ({ ...v, perguntas: v.perguntas.map((p) => (p.id === pid ? { ...p, ...x } : p)) }));
  const mover = (i: number, n: number) => {
    const l = [...r.perguntas];
    [l[i], l[i + n]] = [l[i + n], l[i]];
    mudar({ perguntas: l });
  };

  const guardar = async () => {
    const perguntas = r.perguntas.map((p) => ({ ...p, texto: p.texto.trim(), apoio: p.apoio?.trim() || '' })).filter((p) => p.texto);
    if (!r.nome.trim()) return setErro('Dê um nome ao ritual.');
    if (!perguntas.length) return setErro('Escreva pelo menos uma pergunta.');
    if (!r.dias.length) return setErro('Escolha pelo menos um dia da semana.');
    if (!horaValida(r.hora)) return setErro('O horário precisa ser como 07:30.');
    if (r.lembrete) await pedirPermissao().catch(() => false);
    salvar('ritual', `ritual_${r.id}`, { ...r, nome: r.nome.trim(), perguntas });
    sairDaTela();
  };

  const existe = rituais.some((x) => x.id === r.id);
  return (
    <Tela voltar titulo={existe ? 'Editar ritual' : 'Novo ritual'}>
      <Campo rotulo="Nome do ritual" value={r.nome} onChangeText={(nome) => mudar({ nome })} placeholder="Ex.: Manhã com calma" maxLength={40} />
      <View style={{ gap: 8 }}>
        <T style={{ fontFamily: fontes.medio, fontSize: 14 }}>Cor</T>
        <View style={{ flexDirection: 'row', gap: 4, marginLeft: -4 }}>
          {Object.entries(CORES).map(([k, v]) => (
            <Pressable key={k} onPress={() => mudar({ cor: k })} accessibilityRole="radio" accessibilityLabel={v.nome} accessibilityState={{ checked: r.cor === k }}
              style={{ width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: r.cor === k ? c.ink : 'transparent' }}>
              <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: corDe(k) }} />
            </Pressable>
          ))}
        </View>
      </View>

      <T v="sub">Perguntas</T>
      {r.perguntas.map((p, i) => aberta === p.id ? (
        <Cartao key={p.id} style={{ gap: 14 }}>
          <Campo rotulo={`Pergunta ${i + 1}`} value={p.texto} onChangeText={(texto) => mudarP(p.id, { texto })} multiline maxLength={300} />
          <View style={{ gap: 8 }}>
            <T style={{ fontFamily: fontes.medio, fontSize: 14 }}>Tipo de resposta</T>
            <Opcoes rotulo="Tipo de resposta" itens={TIPOS} valor={p.tipo} onChange={(tipo) => mudarP(p.id, { tipo })} />
          </View>
          <Campo rotulo="Frase de reflexão (opcional)" value={p.apoio ?? ''} onChangeText={(apoio) => mudarP(p.id, { apoio })} multiline maxLength={400} />
          {p.apoio ? <Chave titulo="Mostrar a frase só depois de responder" valor={!!p.apoioDepois} onChange={(apoioDepois) => mudarP(p.id, { apoioDepois })} /> : null}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flexDirection: 'row' }}>
              <BotaoIcone n="cima" rotulo="Mover para cima" desativado={i === 0} onPress={() => mover(i, -1)} />
              <BotaoIcone n="baixo" rotulo="Mover para baixo" desativado={i === r.perguntas.length - 1} onPress={() => mover(i, 1)} />
            </View>
            <Botao titulo="Pronto" onPress={() => setAberta(null)} />
          </View>
          <BotaoConfirmar titulo="Remover pergunta" onPress={() => mudar({ perguntas: r.perguntas.filter((x) => x.id !== p.id) })} />
        </Cartao>
      ) : (
        <Cartao key={p.id} onPress={() => setAberta(p.id)} rotulo={`Editar pergunta ${i + 1}: ${p.texto}`}>
          <T v="pergunta">{p.texto || 'Pergunta sem texto'}</T>
          <T v="muted">{TIPOS.find((t) => t[0] === p.tipo)![1]}{p.apoio ? ', com frase de reflexão' : ''}</T>
        </Cartao>
      ))}
      <Botao titulo="Adicionar pergunta" onPress={() => { const p = vazia(); mudar({ perguntas: [...r.perguntas, p] }); setAberta(p.id); }} />

      <T v="sub">Quando</T>
      <View style={{ flexDirection: 'row', gap: 4 }}>
        {SEMANA.map((s, d) => {
          const on = r.dias.includes(d);
          return (
            <Pressable key={s} accessibilityRole="checkbox" accessibilityLabel={s} accessibilityState={{ checked: on }}
              onPress={() => mudar({ dias: on ? r.dias.filter((x) => x !== d) : [...r.dias, d].sort() })}
              style={{ flex: 1, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: on ? c.acao : c.line, backgroundColor: on ? c.acao : c.card }}>
              <T cor={on ? c.acaoTexto : c.ink} style={{ fontFamily: fontes.medio }}>{s[0].toUpperCase()}</T>
            </Pressable>
          );
        })}
      </View>
      <Chave titulo="Lembrete" texto={temLembrete ? 'Avisa no horário escolhido.' : 'O aviso chega só no app do celular.'} valor={r.lembrete} onChange={(lembrete) => mudar({ lembrete })} />
      {r.lembrete ? <Campo rotulo="Horário" value={r.hora} onChangeText={(t) => mudar({ hora: mascaraHora(t) })} keyboardType="number-pad" placeholder="07:00" maxLength={5} style={{ width: 120 }} /> : null}

      {erro ? <T cor={c.bad}>{erro}</T> : null}
      <Botao titulo="Salvar ritual" tipo="primario" onPress={guardar} />
      {existe ? <BotaoConfirmar titulo="Apagar ritual" confirma="Apagar o ritual e todas as respostas dele" onPress={() => { apagarRitual(r.id); router.dismissTo('/'); }} /> : null}
    </Tela>
  );
}
