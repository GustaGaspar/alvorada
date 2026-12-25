import { useState } from 'react';

import { salvarPdf } from '@/lib/arquivos';
import { hoje, maiuscula, nomeMes, somaDias, somaMeses } from '@/lib/datas';
import { htmlDiario, preenchida } from '@/lib/diario';
import { useLista, useRituais } from '@/lib/loja';
import { Botao, Opcoes, T, Tela } from '@/ui/base';
import { useCores } from '@/ui/tema';

type Periodo = 'mes' | 'passado' | '90' | 'tudo';

export default function Diario() {
  const c = useCores();
  const rituais = useRituais();
  const dias = useLista('dia');
  const [per, setPer] = useState<Periodo>('mes');
  const [rit, setRit] = useState('todos');
  const [erro, setErro] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const h = hoje();
  const mes = h.slice(0, 7);
  const passado = somaMeses(`${mes}-01`, -1).slice(0, 7);
  const l = dias.filter((d) => (rit === 'todos' || d.ritualId === rit) && Object.values(d.respostas).some(preenchida)
    && (per === 'tudo' || (per === 'mes' ? d.data.startsWith(mes) : per === 'passado' ? d.data.startsWith(passado) : d.data > somaDias(h, -90))));
  const titulo = per === 'mes' ? maiuscula(nomeMes(mes)) : per === 'passado' ? maiuscula(nomeMes(passado)) : per === '90' ? 'Últimos 90 dias' : 'Meu diário';

  const gerar = async () => {
    setErro(''); setOcupado(true);
    try { await salvarPdf(`alvorada-${h}`, htmlDiario(titulo, rituais, l)); } catch { setErro('Não deu para gerar o PDF. Tente de novo.'); }
    setOcupado(false);
  };
  return (
    <Tela voltar titulo="Diário em PDF">
      <T v="forte">Período</T>
      <Opcoes rotulo="Período" itens={[['mes', 'Este mês'], ['passado', 'Mês passado'], ['90', '90 dias'], ['tudo', 'Tudo']]} valor={per} onChange={setPer} />
      {rituais.length > 1 ? <T v="forte">Ritual</T> : null}
      {rituais.length > 1 ? <Opcoes rotulo="Ritual" itens={[['todos', 'Todos'], ...rituais.map((r): [string, string] => [r.id, r.nome])]} valor={rit} onChange={setRit} /> : null}
      <T v="muted">{l.length ? `${l.length} ${l.length === 1 ? 'dia entra' : 'dias entram'} no PDF. Quem abrir o arquivo consegue ler tudo.` : 'Nenhuma resposta neste período.'}</T>
      {erro ? <T cor={c.bad}>{erro}</T> : null}
      <Botao titulo="Gerar PDF" tipo="primario" onPress={gerar} desativado={!l.length} ocupado={ocupado} />
    </Tela>
  );
}
