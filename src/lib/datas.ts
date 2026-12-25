export const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
export const SEMANA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

const dd = (n: number) => String(n).padStart(2, '0');
export const iso = (d: Date) => `${d.getFullYear()}-${dd(d.getMonth() + 1)}-${dd(d.getDate())}`;
export const hoje = () => iso(new Date());
// meio-dia evita erro de um dia no horário de verão
export const ler = (s: string) => new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10), 12);

export function somaDias(s: string, n: number) {
  const d = ler(s);
  d.setDate(d.getDate() + n);
  return iso(d);
}

export function somaMeses(s: string, n: number) {
  const d = ler(s);
  const dia = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + n);
  d.setDate(Math.min(dia, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
  return iso(d);
}

export const entre = (a: string, b: string) => Math.round((ler(b).getTime() - ler(a).getTime()) / 86400000);
export const curta = (s: string) => `${dd(+s.slice(8, 10))}/${s.slice(5, 7)}`;
export const completa = (s: string) => `${dd(+s.slice(8, 10))}/${s.slice(5, 7)}/${s.slice(0, 4)}`;
export const porExtenso = (s: string) => `${+s.slice(8, 10)} de ${MESES[+s.slice(5, 7) - 1]} de ${s.slice(0, 4)}`;
export const diaSemana = (s: string) => SEMANA[ler(s).getDay()];
export const nomeMes = (m: string) => `${MESES[+m.slice(5, 7) - 1]} de ${m.slice(0, 4)}`;
export const maiuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function haQuanto(s: string) {
  const n = entre(s, hoje());
  if (n === 0) return 'hoje';
  if (n === 1) return 'ontem';
  return `há ${n} dias`;
}

/** "25122026" -> "25/12/2026" enquanto digita */
export function mascaraData(t: string) {
  const n = t.replace(/\D/g, '').slice(0, 8);
  return [n.slice(0, 2), n.slice(2, 4), n.slice(4)].filter(Boolean).join('/');
}

/** "25/12/2026" -> "2026-12-25"; null se não existe */
export function deBR(t: string) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(t);
  if (!m) return null;
  const s = `${m[3]}-${m[2]}-${m[1]}`;
  return iso(ler(s)) === s ? s : null;
}

export function mascaraHora(t: string) {
  const n = t.replace(/\D/g, '').slice(0, 4);
  return n.length > 2 ? `${n.slice(0, 2)}:${n.slice(2)}` : n;
}
export const horaValida = (t: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t);
