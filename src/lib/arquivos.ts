import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

export async function salvarTexto(nome: string, texto: string) {
  const f = new File(Paths.cache, nome);
  if (f.exists) f.delete();
  f.create();
  f.write(texto);
  await Sharing.shareAsync(f.uri, { mimeType: 'application/json', dialogTitle: 'Guardar backup' });
}

export async function salvarPdf(nome: string, html: string) {
  const { uri } = await Print.printToFileAsync({ html });
  const f = new File(Paths.cache, `${nome}.pdf`);
  if (f.exists) f.delete();
  new File(uri).move(f);
  await Sharing.shareAsync(f.uri, { mimeType: 'application/pdf', dialogTitle: 'Diário em PDF' });
}

export async function escolherTexto() {
  const r = await DocumentPicker.getDocumentAsync({ type: '*/*', copyToCacheDirectory: true });
  return r.canceled ? null : new File(r.assets[0].uri).text();
}
