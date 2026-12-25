import type { Pergunta } from './tipos';

export type Modelo = { id: string; nome: string; resumo: string; cor: string; hora: string; perguntas: Omit<Pergunta, 'id'>[] };

export const MODELOS: Modelo[] = [
  {
    id: 'epicteto', nome: 'Manhã com Epicteto', resumo: 'Perguntas estoicas para começar o dia com clareza.', cor: 'coral', hora: '07:00',
    perguntas: [
      { texto: 'O que me falta para estar livre da paixão?', tipo: 'texto' },
      { texto: 'E quanto à tranquilidade?', tipo: 'texto' },
      { texto: 'O que sou? Um mero corpo, um proprietário ou uma reputação?', tipo: 'texto', apoio: 'Nenhuma dessas coisas. O quê, então? Um ser racional.', apoioDepois: true },
      { texto: 'O que é exigido de mim?', tipo: 'texto', apoio: 'Que medites sobre tuas ações.', apoioDepois: true },
      { texto: 'Como me desviei da serenidade?', tipo: 'texto' },
      { texto: 'O que fiz de hostil, antissocial ou desatencioso?', tipo: 'texto' },
      { texto: 'O que deixei de fazer em todos esses casos?', tipo: 'texto' },
    ],
  },
  {
    id: 'superar', nome: 'Superar alguém', resumo: 'Para ver, com o tempo, que está doendo menos.', cor: 'violeta', hora: '08:00',
    perguntas: [
      { texto: 'Como acordei hoje?', tipo: 'humor' },
      { texto: 'Quanto essa pessoa ocupou meus pensamentos ontem?', tipo: 'nota', apoio: '0 é nada, 10 é o dia inteiro.' },
      { texto: 'Procurei saber dela ontem?', tipo: 'simnao', apoio: 'Sem culpa. É só para você acompanhar.' },
      { texto: 'Do que eu sinto falta de verdade: da pessoa ou de como eu me sentia?', tipo: 'texto' },
      { texto: 'O que vou fazer por mim hoje?', tipo: 'texto' },
    ],
  },
  {
    id: 'gratidao', nome: 'Gratidão', resumo: 'Três minutos para notar o que já está bom.', cor: 'ambar', hora: '07:30',
    perguntas: [
      { texto: 'Como estou me sentindo agora?', tipo: 'humor' },
      { texto: 'Pelo que sou grato hoje?', tipo: 'texto' },
      { texto: 'Quem fez diferença no meu dia de ontem?', tipo: 'texto' },
      { texto: 'O que faria o dia de hoje valer a pena?', tipo: 'texto' },
    ],
  },
  {
    id: 'habitos', nome: 'Hábitos', resumo: 'Sono, corpo e energia em poucas respostas.', cor: 'verde', hora: '07:00',
    perguntas: [
      { texto: 'Como foi meu sono?', tipo: 'nota' },
      { texto: 'Com quanta energia acordei?', tipo: 'nota' },
      { texto: 'Mexi o corpo ontem?', tipo: 'simnao' },
      { texto: 'Me alimentei bem ontem?', tipo: 'simnao' },
      { texto: 'Qual hábito quero cuidar hoje?', tipo: 'texto' },
    ],
  },
  {
    id: 'foco', nome: 'Foco', resumo: 'Escolher o que importa antes que o dia escolha.', cor: 'azul', hora: '08:30',
    perguntas: [
      { texto: 'Qual é a única coisa que não pode faltar hoje?', tipo: 'texto' },
      { texto: 'O que pode me distrair, e o que faço se acontecer?', tipo: 'texto' },
      { texto: 'Fiz ontem o que eu disse que faria?', tipo: 'simnao' },
      { texto: 'Quão focado me sinto agora?', tipo: 'nota' },
    ],
  },
];
