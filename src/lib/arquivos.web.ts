import * as DocumentPicker from 'expo-document-picker';

export async function salvarTexto(nome: string, texto: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([texto], { type: 'application/json' }));
  a.download = nome;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}

/** no navegador abre a janela de impressão, onde dá para salvar em PDF */
export async function salvarPdf(nome: string, html: string) {
  document.getElementById('impressao')?.remove();
  const q = document.createElement('iframe');
  q.id = 'impressao';
  q.style.cssText = 'position:fixed;width:0;height:0;border:0';
  q.srcdoc = html.replace('<head>', `<head><title>${nome}</title>`);
  q.onload = () => q.contentWindow?.print();
  document.body.appendChild(q);
}

export async function escolherTexto() {
  const r = await DocumentPicker.getDocumentAsync({ type: '*/*' });
  return r.canceled ? null : ((await r.assets[0].file?.text()) ?? null);
}
