// Adhan and azkar alerts. Phone: scheduled local notifications. Website: only while the page is open.
import { S, t, native, platform, plugin, SOUNDS, isAr, arNum } from './state.js';
import { prayerTimes, prayerName, hijri } from './prayer.js';

const LN = plugin('LocalNotifications');
const DAYS = 10;   // up to 10 days, soonest first, capped at 60 (iOS keeps at most 64 pending). shortcut: with every reminder on this covers ~4 days; opening the app refills it
const MAX = 60;
let webTimers = [];
let HADITH = [];   // data/hadith.json: agreed-upon (Bukhari and Muslim) hadiths from HadeethEnc, one a day
const MIN = 60000;
const dayNo = d => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);   // same hadith on every phone that day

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
// Which sunnah fast falls on this day, if any (most specific first). Never on Ramadan, Eid al-Fitr or 10-13 Dhul-Hijjah.
// Hadith texts checked on sunnah.com: Muslim 1162, 1134, 1164; al-Nasa'i 2424; al-Tirmidhi 747.
export function sunnahFast(d) {
  const h = hijri(d), wd = d.getDay();
  if (h.m === 9 || (h.m === 10 && h.d === 1) || (h.m === 12 && h.d >= 10 && h.d <= 13)) return null;
  if (h.m === 12 && h.d === 9) return { title: 'fastArafah', body: 'fastArafahB' };
  if (h.m === 1 && h.d === 9) return { title: 'fastTasua', body: 'fastTasuaB' };
  if (h.m === 1 && h.d === 10) return { title: 'fastAshura', body: 'fastAshuraB' };
  if (h.m === 10 && h.d === 2) return { title: 'fastShawwal', body: 'fastShawwalB' };
  if (h.d === 13) return { title: 'fastBid', body: 'fastBidB' };
  if (wd === 1 || wd === 4) return { title: wd === 1 ? 'fastMon' : 'fastThu', body: 'fastBody' };
  return null;
}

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
    if (S.kahfRemind && day.getDay() === 5) list.push({ at: new Date(+tt.sunrise + 60 * 60000), kind: 'reminder', w: 1, title: t('kahfTitle'), body: t('kahfBody') });   // Friday, an hour after sunrise
    if (S.eidRemind) {   // 1 Shawwal and 10 Dhul-Hijjah by Umm al-Qura, 30 min after Fajr
      const h = hijri(day);
      const eid = h.m === 10 && h.d === 1 ? 'eidFitr' : h.m === 12 && h.d === 10 ? 'eidAdha' : null;
      if (eid) list.push({ at: new Date(+tt.fajr + 30 * 60000), kind: 'reminder', w: 1, title: t(eid), body: t('eidBody') });
    }
    if (S.azkarRemind) {
      list.push({ at: new Date(+tt.fajr + 20 * MIN), kind: 'reminder', w: 1, title: t('morningAzkar'), body: t('azkarTime'), go: '#/azkar/27' });
      list.push({ at: new Date(+tt.asr + 20 * MIN), kind: 'reminder', w: 1, title: t('eveningAzkar'), body: t('azkarTime'), go: '#/azkar/27' });
    }
    if (S.hadithRemind && HADITH.length) {
      const hd = HADITH[dayNo(day) % HADITH.length];
      list.push({ at: new Date(+tt.sunrise + 180 * MIN), kind: 'reminder', w: 1, title: t('hadithTitle'), body: isAr() ? `${hd.ar}\n(متفق عليه)` : `${hd.en}\n(Agreed upon: al-Bukhari and Muslim)` });
    }
    if (S.tasbihRemind) list.push({ at: new Date(+tt.dhuhr + 40 * MIN), kind: 'reminder', w: 1, title: t('tasbihTitle'), body: t('tasbihBody'), go: '#/tasbih' });
    if (S.duhaRemind) list.push({ at: new Date(+tt.sunrise + 30 * MIN), kind: 'reminder', w: 1, title: t('duhaTitle'), body: t('duhaBody') });
    if (S.wirdRemind) list.push({ at: new Date(+tt.maghrib + 20 * MIN), kind: 'reminder', w: 1, title: t('wirdTitle'), body: t('wirdBody'), go: '#/quran' });
    if (S.fastRemind) {   // sunnah fasts: one reminder the evening before (after Isha); Hijri dates are Umm al-Qura estimates
      const next = new Date(day); next.setDate(next.getDate() + 1);
      const f = sunnahFast(next);
      if (f) list.push({ at: new Date(+tt.isha + 30 * MIN), kind: 'reminder', w: 1, title: t(f.title), body: t(f.body) });
    }
    if (S.mulkRemind) list.push({ at: new Date(+tt.isha + 90 * MIN), kind: 'reminder', w: 1, title: t('mulkTitle'), body: t('mulkBody'), go: '#/read/67/1/play' });
    if (S.witrRemind) list.push({ at: new Date(+tt.isha + 60 * MIN), kind: 'reminder', w: 1, title: t('witrTitle'), body: t('witrBody') });
  }
  return list.filter(n => n.at > now).sort((a, b) => a.at - b.at).slice(0, MAX);
}

// exact: only when Android already allows exact alarms; otherwise the plugin opens the system alarm page on every schedule().
function toNative(n, i, exact = true) {
  const adhan = n.kind === 'adhan';
  const snd = adhan && S.sound !== 'default' ? S.sound : null;
  return {
    id: i + 1,
    title: n.title, body: n.body,
    schedule: { at: n.at, allowWhileIdle: true },
    isExactNotification: exact,
    sound: snd ? (platform === 'ios' ? `${snd}.caf` : `${snd}.wav`) : undefined,
    channelId: adhan ? (snd || 'tone') : 'reminders',
    extra: { kind: n.kind, go: n.go }
  };
}

// Home-screen widgets (iPhone, Android) and Apple Watch: hand the next 3 days of prayer times to the native side (WidgetBridgePlugin.swift / .java).
// nativePromise: the plugin is registered in MainViewController, after the web view's plugin list is built.
const WB = native ? { setTimes: o => window.Capacitor.nativePromise('WidgetBridge', 'setTimes', o) } : null;
export function pushNative() {
  if (!WB) return;
  const list = [];
  for (let d = 0; d < 3; d++) {
    const day = new Date(); day.setDate(day.getDate() + d);
    const tt = prayerTimes(day);
    for (const k of ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha']) list.push({ k, n: prayerName(k, day), t: +tt[k] });
  }
  const v = S.pinnedVerse, verse = v ? { t: v.text, r: `${v.name}، الآية ${arNum(v.a)}` } : null;
  const rem = upcoming().filter(n => n.w).slice(0, 30).map(n => ({ n: n.title, t: +n.at }));   // next worship reminders the user has switched on
  WB.setTimes({ json: JSON.stringify({ title: t('nextPrayer'), remTitle: t('nextReminder'), rtl: S.lang === 'ar', list, verse, rem }) }).catch(() => {});
}

export async function reschedule() {
  if (!S.loc) return;
  if (S.hadithRemind && !HADITH.length) HADITH = await fetch('data/hadith.json').then(r => r.json()).catch(() => []);
  pushNative();
  if (LN) {
    if ((await notifStatus()) !== 'granted') return;
    await makeChannels();
    const pending = (await LN.getPending()).notifications;
    if (pending.length) await LN.cancel({ notifications: pending.map(n => ({ id: n.id })) });
    const exact = (await exactAlarmStatus()) === 'granted';
    const list = upcoming().map((n, i) => toNative(n, i, exact));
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
  try { const x = new Notification(n.title, { body: n.body, icon: 'img/icon-192.png', lang: S.lang }); if (n.go) x.onclick = () => { focus(); location.hash = n.go; }; } catch { /* some browsers only allow notifications from a service worker */ }
  if (n.kind === 'adhan' && S.sound !== 'default') {
    webAudio?.pause();
    webAudio = new Audio(`audio/${S.sound}.mp3`);
    webAudio.play().catch(() => {}); // browsers may block sound until the user has tapped the page
  }
}

export async function testNotif() {
  if ((await notifStatus()) !== 'granted' && !(await askNotif())) return false;
  const n = { at: new Date(Date.now() + 5000), kind: 'adhan', title: t('testTitle'), body: t('testBody') };
  if (LN) { await makeChannels(); await LN.schedule({ notifications: [{ ...toNative(n, 0, (await exactAlarmStatus()) === 'granted'), id: 9999 }] }); }
  else setTimeout(() => fireWeb(n), 5000);
  return true;
}

export async function exactAlarmStatus() {
  if (platform !== 'android' || !LN?.checkExactNotificationSetting) return 'granted';
  try { return (await LN.checkExactNotificationSetting()).exact_alarm; } catch { return 'granted'; }
}
export const openExactAlarmSettings = () => LN?.changeExactNotificationSetting?.();


// Tapping a reminder opens its page (tasbih, Quran, azkar).
LN?.addListener('localNotificationActionPerformed', a => { const go = a.notification?.extra?.go; if (go) location.hash = go; });
