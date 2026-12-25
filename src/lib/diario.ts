import { completa, diaSemana, hoje, maiuscula } from './datas';
import { avisarLote, useLoja } from './loja';
import type { Dia, Item, Itens, Resposta, Ritual, Tipo } from './tipos';

export const HUMORES = ['Péssimo', 'Mal', 'Mais ou menos', 'Bem', 'Ótimo'];

export function respostaTexto(r?: Resposta) {
  if (!r) return '';
  if (r.tipo === 'nota') return `${r.v} de 10`;
  if (r.tipo === 'humor') return HUMORES[Number(r.v) - 1] ?? '';
  if (r.tipo === 'simnao') return r.v ? 'Sim' : 'Não';
  return String(r.v);
}

export const preenchida = (r?: Resposta) => !!r && (typeof r.v !== 'string' || r.v.trim() !== '');

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

export function htmlDiario(titulo: string, rituais: Ritual[], dias: Dia[]) {
  const nome = (id: string) => rituais.find((r) => r.id === id)?.nome ?? 'Ritual';
  const ordem = [...dias].sort((a, b) => a.data.localeCompare(b.data));
  const corpo = ordem.map((d) => `<section><h2>${maiuscula(diaSemana(d.data))}, ${completa(d.data)}</h2><h3>${esc(nome(d.ritualId))}</h3>${
    Object.values(d.respostas).filter(preenchida).map((r) => `<p class="q">${esc(r.p)}</p><p class="r">${esc(respostaTexto(r))}</p>`).join('')
  }</section>`).join('');
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><style>
body{font-family:Georgia,serif;color:#231c3d;padding:32px;line-height:1.5}h1{font-size:26px;margin:0 0 24px}
section{margin-bottom:26px;border-top:1px solid #ddd8e6;padding-top:14px}h2{font-size:16px;margin:0}h3{font:12px sans-serif;color:#6b6485;margin:2px 0 12px}
.q{font-weight:bold;margin:12px 0 2px;font-size:13px;break-after:avoid}.r{margin:0;white-space:pre-wrap;font-size:14px}</style></head>
<body><h1>${esc(titulo)}</h1>${corpo || '<p>Nenhuma resposta neste período.</p>'}</body></html>`;
}

export function textoBackup() {
  return JSON.stringify({ app: 'alvorada', versao: 1, feito: hoje(), itens: useLoja.getState().itens });
}

const TIPOS: Tipo[] = ['ritual', 'dia', 'carta', 'contador', 'perfil'];

function valido(k: string, i: unknown): i is Item {
  const x = i as Item | null;
  if (!x || !TIPOS.includes(x.t) || typeof x.em !== 'number' || typeof x.apagado !== 'boolean' || !x.d || k.includes('/')) return false;
  if (x.t === 'ritual') {
    const r = x.d as Ritual;
    return typeof r.id === 'string' && typeof r.nome === 'string' && Array.isArray(r.perguntas) && Array.isArray(r.dias) && typeof r.hora === 'string';
  }
  if (x.t === 'dia') {
    const d = x.d as Dia;
    return typeof d.ritualId === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d.data) && typeof d.respostas === 'object' && !!d.respostas;
  }
  return true;
}

/** junta o backup com o que já existe; devolve quantos itens entraram */
export function lerBackup(texto: string) {
  let b: { app?: string; itens?: Itens };
  try { b = JSON.parse(texto); } catch { throw new Error('Esse arquivo não é um backup do Alvorada.'); }
  if (b?.app !== 'alvorada' || !b.itens || typeof b.itens !== 'object') throw new Error('Esse arquivo não é um backup do Alvorada.');
  const s = useLoja.getState();
  const itens = { ...s.itens };
  const sujos = { ...s.sujos };
  let n = 0;
  Object.entries(b.itens).forEach(([k, i]) => {
    if (!valido(k, i) || i.apagado) return;
    const meu = itens[k];
    if (meu && !meu.apagado && meu.em >= i.em) return;
    const em = Math.max(i.em, (meu?.em ?? 0) + 1);
    itens[k] = { ...i, em };
    sujos[k] = em;
    n++;
  });
  useLoja.setState({ itens, sujos });
  avisarLote();
  return n;
}
