import * as Notifications from 'expo-notifications';
import { AndroidImportance, SchedulableTriggerInputTypes as T } from 'expo-notifications';

import { hoje, ler } from './datas';
import type { Carta, Ritual } from './tipos';

const CANAL = 'rituais';
export const temLembrete = true;

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
});

export async function pedirPermissao() {
  await Notifications.setNotificationChannelAsync(CANAL, { name: 'Rituais e cartas', importance: AndroidImportance.HIGH });
  const p = await Notifications.getPermissionsAsync();
  if (p.granted) return true;
  return p.canAskAgain ? (await Notifications.requestPermissionsAsync()).granted : false;
}

// só uma reprogramação por vez, para não duplicar avisos
let fila: Promise<unknown> = Promise.resolve();
export function reprogramar(rituais: Ritual[], cartas: Carta[]) {
  fila = fila.then(() => refazer(rituais, cartas)).catch(() => {});
  return fila;
}

async function refazer(rituais: Ritual[], cartas: Carta[]) {
  if (!(await Notifications.getPermissionsAsync()).granted) return;
  await Notifications.cancelAllScheduledNotificationsAsync();
  for (const r of rituais.filter((x) => x.lembrete)) {
    const content = { title: r.nome, body: 'Suas perguntas de hoje estão esperando.', data: { rota: `/ritual/${r.id}` } };
    const h = { hour: +r.hora.slice(0, 2), minute: +r.hora.slice(3, 5), channelId: CANAL };
    if (r.dias.length === 7) await Notifications.scheduleNotificationAsync({ content, trigger: { type: T.DAILY, ...h } });
    else for (const d of r.dias) await Notifications.scheduleNotificationAsync({ content, trigger: { type: T.WEEKLY, weekday: d + 1, ...h } });
  }
  // o conteúdo da carta nunca aparece na notificação
  for (const c of cartas.filter((x) => !x.aberta && x.entrega > hoje()).sort((a, b) => a.entrega.localeCompare(b.entrega)).slice(0, 30)) {
    const date = ler(c.entrega);
    date.setHours(9, 0, 0, 0);
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Chegou uma carta sua', body: 'Você escreveu para abrir hoje.', data: { rota: `/carta/${c.id}` } },
      trigger: { type: T.DATE, date, channelId: CANAL },
    });
  }
}

export function ouvirToque(ir: (rota: string) => void) {
  const abrir = (r: Notifications.NotificationResponse | null) => {
    const rota = r?.notification.request.content.data?.rota;
    if (typeof rota === 'string') ir(rota);
  };
  abrir(Notifications.getLastNotificationResponse());
  Notifications.clearLastNotificationResponse();
  const s = Notifications.addNotificationResponseReceivedListener((r) => {
    abrir(r);
    Notifications.clearLastNotificationResponse();
  });
  return () => s.remove();
}
