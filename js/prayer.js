// Prayer times (Umm al-Qura) and the home screen.
import { S, save, t, esc, num, arNum, isAr, h, todayKey, haptic , placeName } from './state.js';
import { reschedule, notifStatus, askNotif } from './notify.js';
import { ummAlQura } from './times-core.js';
import { startWhole } from './recite.js';

export const PRAYERS = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
export const KAABA = { lat: 21.422487, lng: 39.826206 };

export function hijri(d) {
  const p = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric' }).formatToParts(d);
  const g = k => parseInt(p.find(x => x.type === k).value, 10);
  return { d: g('day'), m: g('month'), y: g('year') };
}

// Times for the calendar day of `date`, in the device's time zone.
export function prayerTimes(date, loc = S.loc) {
  return ummAlQura(window.adhan, loc.lat, loc.lng, date, hijri(date).m === 9);
}

const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export const prayerName = (key, date) => t(key === 'dhuhr' && date.getDay() === 5 ? 'jumuah' : key);

export function fmtTime(d) {
  return new Intl.DateTimeFormat(isAr() ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-US', { hour: 'numeric', minute: '2-digit', hour12: true }).format(d);
}
export function fmtDate(d) {
  const greg = new Intl.DateTimeFormat(isAr() ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d);
  const hij = new Intl.DateTimeFormat(isAr() ? 'ar-SA-u-ca-islamic-umalqura-nu-latn' : 'en-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
  return { greg, hij };
}

// The prayer that comes next (skips sunrise) and the one we are in now.
export function nextPrayer(now = new Date()) {
  const today = prayerTimes(now);
  const order = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  for (const k of order) if (today[k] > now) return { key: k, at: today[k], day: now };
  const tm = addDays(now, 1);
  return { key: 'fajr', at: prayerTimes(tm).fajr, day: tm };
}
function currentKey(now, tt) {
  let cur = null;
  for (const k of PRAYERS) if (tt[k] <= now) cur = k;
  return cur === 'sunrise' ? null : cur; // between sunrise and Dhuhr no prayer is "current"
}

export function countdown(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const p = [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(v => String(v).padStart(2, '0'));
  return p.join(':');
}

// ----- Sun arc -----
function arcSVG(now, nextKey) {
  const rtl = isAr();
  const tt = prayerTimes(now);
  const W = 340, H = 196, cx = 170, base = 112, rx = 128, ry = 80, ry2 = 50;
  const day = (f) => [rtl ? cx + rx * Math.cos(Math.PI * f) : cx - rx * Math.cos(Math.PI * f), base - ry * Math.sin(Math.PI * f)];
  const night = (f) => [rtl ? cx - rx * Math.cos(Math.PI * f) : cx + rx * Math.cos(Math.PI * f), base + ry2 * Math.sin(Math.PI * f)];
  const frac = (t0, t1, x) => Math.min(1, Math.max(0, (x - t0) / (t1 - t0)));

  // Night runs from Maghrib to the next sunrise.
  let nStart = tt.maghrib, nEnd = prayerTimes(addDays(now, 1)).sunrise;
  if (now < tt.sunrise) { nStart = prayerTimes(addDays(now, -1)).maghrib; nEnd = tt.sunrise; }
  const isDay = now >= tt.sunrise && now < tt.maghrib;
  const ishaRef = now < tt.sunrise ? prayerTimes(addDays(now, -1)).isha : tt.isha;
  const fajrRef = now < tt.sunrise ? tt.fajr : prayerTimes(addDays(now, 1)).fajr;
  // Isha sits close to Maghrib in real time, so the night is drawn in three even parts
  // (Maghrib→Isha, Isha→Fajr, Fajr→sunrise) to keep the marks and the moon apart and in order.
  const nightF = x => x < ishaRef ? .3 * frac(nStart, ishaRef, x) : x < fajrRef ? .3 + .4 * frac(ishaRef, fajrRef, x) : .7 + .3 * frac(fajrRef, nEnd, x);

  const marks = [
    ['sunrise', day(0), 'up', tt.sunrise], ['dhuhr', day(frac(tt.sunrise, tt.maghrib, tt.dhuhr)), 'up', tt.dhuhr],
    ['asr', day(frac(tt.sunrise, tt.maghrib, tt.asr)), 'up', tt.asr], ['maghrib', day(1), 'up', tt.maghrib],
    ['isha', night(.3), 'down', ishaRef], ['fajr', night(.7), 'down', fajrRef]
  ];
  const [bx, by] = isDay ? day(frac(tt.sunrise, tt.maghrib, now)) : night(nightF(now));
  const sweep = rtl ? 0 : 1;
  const dayPath = `M ${cx + (rtl ? rx : -rx)} ${base} A ${rx} ${ry} 0 0 ${sweep} ${cx + (rtl ? -rx : rx)} ${base}`;
  const nightPath = `M ${cx + (rtl ? -rx : rx)} ${base} A ${rx} ${ry2} 0 0 ${sweep} ${cx + (rtl ? rx : -rx)} ${base}`;
  const label = ([k, [x, y], side, at]) => {
    const nx = k === nextKey;
    const edge = k === 'sunrise' || k === 'maghrib';
    const lx = edge ? x + (x < cx ? -20 : 20) : x; // sunrise and Maghrib labels sit just outside the arc
    const anchor = 'middle';
    const ty = side === 'up' ? y - (edge ? 30 : 22) : y + 18;
    return `<g class="${nx ? 'arc-next' : ''}">${nx ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8" class="arc-ring"/>` : ''}
      <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${nx ? 4.5 : 3.2}" class="arc-dot"/>
      <text x="${lx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="${anchor}" class="arc-label">${esc(prayerName(k, now))}</text>
      <text x="${lx.toFixed(1)}" y="${(ty + 12).toFixed(1)}" text-anchor="${anchor}" class="arc-time">${esc(fmtTime(at))}</text></g>`;
  };
  const body = isDay
    ? `<circle cx="${bx}" cy="${by}" r="15" class="sun-glow"/><circle cx="${bx}" cy="${by}" r="8" class="sun"/>`
    : `<mask id="moonCut"><rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/><circle cx="${bx + 4}" cy="${by - 3}" r="7" fill="#000"/></mask>
       <circle cx="${bx}" cy="${by}" r="13" class="moon-glow"/><circle cx="${bx}" cy="${by}" r="8" class="moon" mask="url(#moonCut)"/>`;
  return `<svg class="arc" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(t('nextPrayer'))}">
    <line x1="8" x2="${W - 8}" y1="${base}" y2="${base}" class="horizon"/>
    <path d="${dayPath}" class="day-path"/><path d="${nightPath}" class="night-path"/>
    ${marks.map(label).join('')}${body}</svg>`;
}

// Home box icons: gold line drawings on a dark medallion, matching the compass.
export const IC = {
  sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>',
  moon: '<path d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1z"/><path d="M16.5 4.5l.5 1.3 1.3.5-1.3.5-.5 1.3-.5-1.3-1.3-.5 1.3-.5z" class="fill"/>',
  hands: '<path d="M5.4 21.3V17.8C4 16.8 2.4 14.6 1.9 12.6C1.6 11.3 2.9 10.8 3.6 11.8L4.4 13.3V5.6A.9.9 0 0 1 6.2 5.6V9.6M6.2 9.6V4.1A.9.9 0 0 1 8 4.1V9.6M8 9.6V4.7A.9.9 0 0 1 9.8 4.7V9.8M9.8 9.8V6.4A.85.85 0 0 1 11.5 6.4V18.2C11.5 19.3 11.2 20.3 11 21.3"/><path d="M5.4 21.3V17.8C4 16.8 2.4 14.6 1.9 12.6C1.6 11.3 2.9 10.8 3.6 11.8L4.4 13.3V5.6A.9.9 0 0 1 6.2 5.6V9.6M6.2 9.6V4.1A.9.9 0 0 1 8 4.1V9.6M8 9.6V4.7A.9.9 0 0 1 9.8 4.7V9.8M9.8 9.8V6.4A.85.85 0 0 1 11.5 6.4V18.2C11.5 19.3 11.2 20.3 11 21.3" transform="matrix(-1 0 0 1 24 0)"/>',   // two raised palms, thumb and four fingers each
  book: '<path d="M12 8.2C10 6.8 6.6 6.4 3.4 7.4V15C6.6 14 10 14.4 12 15.8C14 14.4 17.4 14 20.6 15V7.4C17.4 6.4 14 6.8 12 8.2V15.8"/><path d="M5.6 9.6C7.4 9.2 9 9.4 10.2 10M5.6 11.8C7.4 11.4 9 11.6 10.2 12.2M18.4 9.6C16.6 9.2 15 9.4 13.8 10M18.4 11.8C16.6 11.4 15 11.6 13.8 12.2"/><path d="M5.5 16.3L16.6 21.5M18.5 16.3L7.4 21.5"/><path d="M12.00 1.20 L11.60 2.33 L10.52 1.82 L11.03 2.90 L9.90 3.30 L11.03 3.70 L10.52 4.78 L11.60 4.27 L12.00 5.40 L12.40 4.27 L13.48 4.78 L12.97 3.70 L14.10 3.30 L12.97 2.90 L13.48 1.82 L12.40 2.33Z" class="fill"/>',   // open mushaf on a rehal (Quran stand) with a star
  check: '<rect x="4.5" y="3.5" width="15" height="17" rx="2.5"/><path d="M8 9l1.5 1.5L12.5 7.5M8 15l1.5 1.5 3-3M14.5 9.5h2M14.5 15.5h2"/>',
  beads: '<path d="M8.90 14.17A6.2 6.2 0 1 1 16.75 12.79L12 17.2Z" stroke-width="1.1"/><circle cx="8.90" cy="14.17" r="1.3" class="fill"/><circle cx="6.38" cy="11.42" r="1.3" class="fill"/><circle cx="5.89" cy="7.72" r="1.3" class="fill"/><circle cx="7.62" cy="4.42" r="1.3" class="fill"/><circle cx="10.92" cy="2.69" r="1.3" class="fill"/><circle cx="14.62" cy="3.18" r="1.3" class="fill"/><circle cx="17.37" cy="5.70" r="1.3" class="fill"/><circle cx="18.18" cy="9.34" r="1.3" class="fill"/><circle cx="16.75" cy="12.79" r="1.3" class="fill"/><ellipse cx="12" cy="17.7" rx="1.5" ry="1.9" class="fill"/><path d="M12 19.6v1.5M10.3 23l1.7-1.9 1.7 1.9"/>',
  sunMoon: '<circle cx="9" cy="9" r="3.4"/><path d="M9 2.5v1.5M9 14v1.5M2.5 9H4M14 9h1.5M4.4 4.4l1 1M12.6 12.6l1 1M4.4 13.6l1-1M12.6 5.4l1-1"/><path d="M21 17.2a5 5 0 0 1-6.2-6.2 5 5 0 1 0 6.2 6.2z"/>',
  mosque: '<path d="M4 21V12h16v9M9 21v-3.5a3 3 0 0 1 6 0V21M6.5 12C6.5 8 12 7 12 4c0 3 5.5 4 5.5 8M12 2v2M2.5 21h19"/>',
  compass: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v1.6M12 18.9v1.6M3.5 12h1.6M18.9 12h1.6"/><path d="M14.8 9.2l-1.6 4-4 1.6 1.6-4z" class="fill"/>'
};
const tile = (href, icon, title, sub, id = '') => `<a class="tile"${id ? ` id="${id}"` : ''} href="${href}">
  <span class="tile-ic" aria-hidden="true"><svg viewBox="0 0 24 24">${icon}</svg></span><b>${esc(title)}</b><small>${esc(sub)}</small></a>`;

const BELL = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z" fill="${on ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>${on ? '' : '<path d="M4 4l16 16" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>'}</svg>`;

export function renderHome(el) {
  let timer, lastNextKey;
  const draw = () => {
    const now = new Date();
    const tt = prayerTimes(now);
    const nx = nextPrayer(now);
    lastNextKey = nx.key + nx.at.getTime();
    const cur = currentKey(now, tt);
    const { greg, hij } = fmtDate(now);
    const locLabel = placeName();
    const g = S.goals[todayKey()] || {};
    const goalsDone = Object.values(g).filter(Boolean).length;
    const hour = now.getHours();
    const am = now < tt.dhuhr && hour >= 3;
    const azkarLabel = t(am ? 'morningAzkar' : 'eveningAzkar'), azKey = am ? 'azkarAM' : 'azkarPM';
    const doneBtn = (k, label) => `<button class="done-btn" data-goal="${k}" aria-pressed="${!!g[k]}"><span class="done-box" aria-hidden="true"></span>${esc(label)}</button>`;
    const lr = S.bookmark || S.lastRead;   // a saved place wins over the last page opened

    el.replaceChildren(h(`
      <section class="hero rise">
        <div class="hero-top">
          <a class="chip" href="#/settings" aria-label="${esc(t('location'))}">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="9.5" r="2.4" fill="currentColor"/></svg>
            ${esc(locLabel)}</a>
          <span class="hero-date"><b>${esc(hij)}</b><span>${esc(greg)}</span></span>
        </div>
        <p class="hero-kicker">${esc(t('nextPrayer'))}</p>
        <h1 class="hero-name">${esc(prayerName(nx.key, nx.day))}</h1>
        <p class="hero-time"><span>${esc(fmtTime(nx.at))}</span><span class="cd" aria-live="off">${esc(t('in'))} <b id="cd">${countdown(nx.at - now)}</b></span></p>
        ${arcSVG(now, nx.key)}
      </section>
      <div class="done-row rise" style="--d:1">
        ${cur ? doneBtn(cur, `${t('prayed')} ${prayerName(cur, now)}`) : ''}
        ${doneBtn(azKey, `${t('readDone')} ${azkarLabel}`)}
      </div>
      <div id="notifBanner"></div>
      <section class="card times rise" style="--d:1">
        ${PRAYERS.map(k => {
          const passed = tt[k] <= now && k !== cur;
          return `<div class="time-row${k === cur ? ' current' : ''}${k === nx.key && nx.day.getDate() === now.getDate() ? ' next' : ''}${passed ? ' passed' : ''}">
            <span class="time-name">${esc(prayerName(k, now))}</span>
            <span class="time-val">${esc(fmtTime(tt[k]))}</span>
            <button class="bell" data-k="${k}" aria-pressed="${!!S.notify[k]}" aria-label="${esc(prayerName(k, now))}: ${esc(t('notifications'))}">${BELL(!!S.notify[k])}</button>
          </div>`;
        }).join('')}
      </section>
      ${S.pinnedVerse ? `<a class="card pinv rise" style="--d:2" href="#/read/${S.pinnedVerse.s}/${S.pinnedVerse.a}" lang="ar" dir="rtl">
        <p class="pinv-t">﴿${esc(S.pinnedVerse.text)}﴾</p><small>${esc(S.pinnedVerse.name)}، الآية ${arNum(S.pinnedVerse.a)}</small></a>` : ''}
      <section class="tiles rise" style="--d:2">
        ${tile('#/azkar/27', am ? IC.sun : IC.moon, azkarLabel, t('azkar'))}
        ${tile('#/sick', IC.hands, t('duas'), t('duasSub'))}
        ${tile(lr ? `#/read/${lr.s}/${lr.a}` : '#/read/1/1', IC.book, lr ? t(lr.listen ? 'continueListening' : 'continueReading') : t('startReading'), lr ? `${lr.name} · ${t('ayah')} ${num(lr.a)}` : t('quran'), 'qtile')}
        ${tile('#/goals', IC.check, `${num(goalsDone)} / ${num(10 + S.custom.length)}`, t('todayGoals'), 'gtile')}
        ${tile('#/tasbih', IC.beads, t('sebha'), `${t('todayTotal')}: ${num(S.tasbih.days[todayKey()] || 0)}`)}
        ${tile('#/qibla', IC.compass, t('qibla'), t('qiblaAngle'))}
      </section>
      <a class="btn ghost wide rise" style="--d:3" href="#/bedside" id="bedOn">${esc(t('bedside'))}</a>`));
    el.querySelector('#bedOn').onclick = () => { S.bedside = true; save(); };

    if (lr?.listen) el.querySelector('#qtile').onclick = e => { e.preventDefault(); startWhole(lr); }; // starts from the tap, so iPhone allows the sound
    el.querySelectorAll('.done-btn').forEach(b => b.onclick = () => {
      const day = (S.goals[todayKey()] ||= {}), k = b.dataset.goal;
      day[k] = !day[k]; save(); haptic(day[k]);
      b.setAttribute('aria-pressed', day[k]);
      el.querySelector('#gtile b').textContent = `${num(Object.values(day).filter(Boolean).length)} / ${num(10 + S.custom.length)}`;
    });
    el.querySelectorAll('.bell').forEach(b => b.onclick = () => {
      const k = b.dataset.k; S.notify[k] = !S.notify[k]; save();
      b.setAttribute('aria-pressed', S.notify[k]); b.innerHTML = BELL(S.notify[k]);
      reschedule();
    });
    banner(el.querySelector('#notifBanner'));
  };

  async function banner(slot) {
    const st = await notifStatus();
    if (st === 'granted' || !slot.isConnected) return;
    slot.replaceChildren(h(`<div class="banner rise" style="--d:1">
      <div><b>${esc(t('enableNotif'))}</b><p>${esc(st === 'denied' ? t('notifBlocked') : t('enableNotifWhy'))}</p></div>
      ${st === 'denied' ? '' : `<button class="btn">${esc(t('enable'))}</button>`}</div>`));
    slot.querySelector('button')?.addEventListener('click', async () => { if (await askNotif()) slot.replaceChildren(); });
  }

  draw();
  timer = setInterval(() => {
    const now = new Date(), nx = nextPrayer(now);
    if (nx.key + nx.at.getTime() !== lastNextKey) return draw(); // a prayer time just passed
    const cd = el.querySelector('#cd');
    if (cd) cd.textContent = countdown(nx.at - now);
  }, 1000);
  return () => clearInterval(timer);
}
