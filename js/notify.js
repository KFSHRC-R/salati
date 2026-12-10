// Adhan and azkar alerts. Phone: scheduled local notifications. Website: only while the page is open.
import { S, t, native, platform, plugin, SOUNDS } from './state.js';
import { prayerTimes, prayerName, hijri } from './prayer.js';

const LN = plugin('LocalNotifications');
const DAYS = 10;   // 10 days x (5 prayers + reminders), capped at 60: iOS keeps at most 64 pending
const MAX = 60;
let webTimers = [];

export async function notifStatus() {
  if (LN) return (await LN.checkPermissions()).display === 'granted' ? 'granted' : (await LN.checkPermissions()).display === 'denied' ? 'denied' : 'prompt';
  if (!('Notification' in window)) return 'denied';
  return Notification.permission === 'default' ? 'prompt' : Notification.permission;
}

export async function askNotif() {
  let ok;
  if (LN) ok = (await LN.requestPermissions()).display === 'granted';
  else ok = 'Notification' in window && (await Notification.requestPermission()) === 'granted';
  if (ok) await reschedule();
  return ok;
}

let channelsMade = false;
async function makeChannels() {
  if (platform !== 'android' || channelsMade) return;
  const mk = (id, name, sound, importance = 5) => LN.createChannel({ id, name, sound, importance, visibility: 1, vibration: true });
  for (const id of SOUNDS) await mk(id, t(id), `${id}.wav`);
  await mk('tone', t('defaultTone'), undefined);
  await mk('reminders', t('reminders'), undefined, 4);
  channelsMade = true;
}

// Every alert for the next DAYS days, soonest first.
export function upcoming(now = new Date()) {
  const list = [];
  for (let d = 0; d < DAYS; d++) {
    const day = new Date(now); day.setDate(day.getDate() + d);
    const tt = prayerTimes(day);
    for (const k of ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha']) {
      if (!S.notify[k]) continue;
      const name = prayerName(k, day);
      list.push({ at: tt[k], kind: k === 'sunrise' ? 'reminder' : 'adhan', title: k === 'sunrise' ? name : `${t('prayerNow')} ${name}`, body: t('appName') });
      if (S.before > 0 && k !== 'sunrise') {
        list.push({ at: new Date(tt[k] - S.before * 60000), kind: 'reminder', title: `${t('remain')} ${S.before} ${t('minutesLeft')} ${name}`.trim(), body: t('appName') });
      }
    }
    if (S.kahfRemind && day.getDay() === 5) list.push({ at: new Date(+tt.sunrise + 60 * 60000), kind: 'reminder', title: t('kahfTitle'), body: t('kahfBody') });   // Friday, an hour after sunrise
    if (S.eidRemind) {   // 1 Shawwal and 10 Dhul-Hijjah by Umm al-Qura, 30 min after Fajr
      const h = hijri(day);
      const eid = h.m === 10 && h.d === 1 ? 'eidFitr' : h.m === 12 && h.d === 10 ? 'eidAdha' : null;
      if (eid) list.push({ at: new Date(+tt.fajr + 30 * 60000), kind: 'reminder', title: t(eid), body: t('eidBody') });
    }
    if (S.azkarRemind) {
      list.push({ at: new Date(+tt.fajr + 20 * 60000), kind: 'reminder', title: t('morningAzkar'), body: t('azkarTime') });
      list.push({ at: new Date(+tt.asr + 20 * 60000), kind: 'reminder', title: t('eveningAzkar'), body: t('azkarTime') });
    }
  }
  return list.filter(n => n.at > now).sort((a, b) => a.at - b.at).slice(0, MAX);
}

function toNative(n, i) {
  const adhan = n.kind === 'adhan';
  const snd = adhan && S.sound !== 'default' ? S.sound : null;
  return {
    id: i + 1,
    title: n.title, body: n.body,
    schedule: { at: n.at, allowWhileIdle: true },
    sound: snd ? (platform === 'ios' ? `${snd}.caf` : `${snd}.wav`) : undefined,
    channelId: adhan ? (snd || 'tone') : 'reminders',
    extra: { kind: n.kind }
  };
}

// iPhone widget and Apple Watch: hand the next 3 days of prayer times to the native side (WidgetBridgePlugin.swift).
// nativePromise: the plugin is registered in MainViewController, after the web view's plugin list is built.
const WB = platform === 'ios' && native ? { setTimes: o => window.Capacitor.nativePromise('WidgetBridge', 'setTimes', o) } : null;
function pushNative() {
  if (!WB) return;
  const list = [];
  for (let d = 0; d < 3; d++) {
    const day = new Date(); day.setDate(day.getDate() + d);
    const tt = prayerTimes(day);
    for (const k of ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha']) list.push({ k, n: prayerName(k, day), t: +tt[k] });
  }
  WB.setTimes({ json: JSON.stringify({ title: t('nextPrayer'), rtl: S.lang === 'ar', list }) }).catch(() => {});
}

export async function reschedule() {
  if (!S.loc) return;
  pushNative();
  if (LN) {
    if ((await notifStatus()) !== 'granted') return;
    await makeChannels();
    const pending = (await LN.getPending()).notifications;
    if (pending.length) await LN.cancel({ notifications: pending.map(n => ({ id: n.id })) });
    const list = upcoming().map(toNative);
    if (list.length) await LN.schedule({ notifications: list });
    return;
  }
  webTimers.forEach(clearTimeout); webTimers = [];
  if ((await notifStatus()) !== 'granted') return;
  const soon = upcoming().filter(n => n.at - Date.now() < 864e5); // setTimeout is only reliable for the next day
  for (const n of soon) webTimers.push(setTimeout(() => fireWeb(n), n.at - Date.now()));
}

let webAudio;
function fireWeb(n) {
  try { new Notification(n.title, { body: n.body, icon: 'img/icon-192.png', lang: S.lang }); } catch { /* some browsers only allow notifications from a service worker */ }
  if (n.kind === 'adhan' && S.sound !== 'default') {
    webAudio?.pause();
    webAudio = new Audio(`audio/${S.sound}.mp3`);
    webAudio.play().catch(() => {}); // browsers may block sound until the user has tapped the page
  }
}

export async function testNotif() {
  if ((await notifStatus()) !== 'granted' && !(await askNotif())) return false;
  const n = { at: new Date(Date.now() + 5000), kind: 'adhan', title: t('testTitle'), body: t('testBody') };
  if (LN) { await makeChannels(); await LN.schedule({ notifications: [{ ...toNative(n, 0), id: 9999 }] }); }
  else setTimeout(() => fireWeb(n), 5000);
  return true;
}

export async function exactAlarmStatus() {
  if (platform !== 'android' || !LN?.checkExactNotificationSetting) return 'granted';
  try { return (await LN.checkExactNotificationSetting()).exact_alarm; } catch { return 'granted'; }
}
export const openExactAlarmSettings = () => LN?.changeExactNotificationSetting?.();

