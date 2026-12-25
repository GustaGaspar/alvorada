export type TipoPergunta = 'texto' | 'nota' | 'simnao' | 'humor';

export type Pergunta = {
  id: string;
  texto: string;
  tipo: TipoPergunta;
  /** frase de reflexão */
  apoio?: string;
  /** mostra a frase só depois de responder */
  apoioDepois?: boolean;
};

export type Ritual = {
  id: string;
  nome: string;
  cor: string;
  hora: string;
  lembrete: boolean;
  /** 0 = domingo */
  dias: number[];
  perguntas: Pergunta[];
  criado: string;
  ordem: number;
};

export type Valor = string | number | boolean;
export type Resposta = { v: Valor; tipo: TipoPergunta; p: string };

export type Dia = {
  ritualId: string;
  data: string;
  respostas: Record<string, Resposta>;
  /** hora em que terminou; vazio = ainda no meio */
  fim: number | null;
};

export type Carta = { id: string; titulo: string; texto: string; escrita: string; entrega: string; aberta: boolean };

export type Contador = { id: string; nome: string; inicio: string; antigos: { inicio: string; fim: string }[] };

export type Perfil = { nome: string };

export type Mapa = { ritual: Ritual; dia: Dia; carta: Carta; contador: Contador; perfil: Perfil };
export type Tipo = keyof Mapa;

export type Item<K extends Tipo = Tipo> = { t: K; em: number; apagado: boolean; d: Mapa[K] };
export type Itens = Record<string, Item>;
