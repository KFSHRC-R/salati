// Qibla, tasbih, daily worship goals, calendar, nearby mosques, "more" menu.
import { S, save, t, esc, num, isAr, h, haptic, todayKey, platform, here , placeName } from './state.js';
import { KAABA, hijri, prayerName } from './prayer.js';
import { declination } from './wmm.js';

const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
export function qiblaBearing(lat, lng) {
  const p1 = rad(lat), p2 = rad(KAABA.lat), dl = rad(KAABA.lng - lng);
  return (deg(Math.atan2(Math.sin(dl) * Math.cos(p2), Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl))) + 360) % 360;
}
export function kaabaKm(lat, lng) {
  const p1 = rad(lat), p2 = rad(KAABA.lat), dp = p2 - p1, dl = rad(KAABA.lng - lng);
  const a = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const backBtn = (href = '#/more') => `<a class="icon-btn" href="${href}" aria-label="${esc(t('back'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="flip"/></svg></a>`;

// ----- Qibla -----
const qTabs = tab => `<div class="seg rise" role="tablist">${['compass', 'map'].map(k => `<a role="tab" href="#/qibla${k === 'map' ? '/map' : ''}" aria-selected="${tab === k}">${esc(t(k === 'map' ? 'qiblaMap' : 'compass'))}</a>`).join('')}</div>`;

// Qibla always uses the phone's live position; until it arrives (or if it fails) it uses the saved location.
let qpos = null, qtried = false;
const qpoint = () => qpos || S.loc;
const qwhere = () => `<p class="muted small center" id="qwhere">${esc(qpos ? t('qiblaHere') : qtried ? `${t('qiblaSaved')} ${placeName()}` : t('locatingQibla'))}</p>`;
function refreshHere(el) {
  here().then(p => {
    const moved = p && (!qpos || Math.hypot(p.lat - qpos.lat, p.lng - qpos.lng) > 0.002);
    const first = !qtried; qtried = true;
    if (p) qpos = p;
    if (el.isConnected && (moved || first)) window.dispatchEvent(new HashChangeEvent('hashchange')); // re-render with the new position
  });
}

export function renderQibla(el, tab) {
  refreshHere(el);
  if (tab === 'map') return qiblaMap(el);
  const { lat, lng } = qpoint(), b = qiblaBearing(lat, lng), km = kaabaKm(lat, lng);
  const decl = declination(lat, lng);   // compass heading is magnetic; the Qibla angle is from true north
  const cards = isAr() ? ['ش', 'ق', 'ج', 'غ'] : ['N', 'E', 'S', 'W'];
  const ticks = Array.from({ length: 180 }, (_, i) => {
    const d = i * 2, major = d % 30 === 0, mid = d % 10 === 0;
    return `<line x1="150" y1="20" x2="150" y2="${major ? 33 : mid ? 29 : 25}" transform="rotate(${d} 150 150)" class="${major ? 'tk-major' : mid ? 'tk-mid' : 'tk'}"/>`;
  }).join('');
  const labels = Array.from({ length: 12 }, (_, i) => {
    const d = i * 30, c = d % 90 === 0 ? cards[d / 90] : null;
    if (!c) return `<text x="150" y="48" transform="rotate(${d} 150 150)" text-anchor="middle" dominant-baseline="middle" class="deg">${num(d)}</text>`;
    const x = 150 + 97 * Math.sin(rad(d)), y = 150 - 97 * Math.cos(rad(d));   // letters stay upright
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" dominant-baseline="central" class="cardinal${d === 0 ? ' north' : ''}">${c}</text>`;
  }).join('');
  el.replaceChildren(h(`
    <header class="page-head rise"><h1>${esc(t('qibla'))}</h1></header>${qTabs('compass')}
    <section class="qibla rise">
      <div class="q-readout"><span>${esc(t('qiblaAngle'))}</span><b>${num(Math.round(b))}°</b><small>${esc(t('fromNorth'))}</small></div>
      <div class="compass" id="compass">
        <svg viewBox="0 0 300 300" class="bezel" aria-hidden="true">
          <defs>
            <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7e3a1"/><stop offset=".45" stop-color="#c8962b"/><stop offset=".7" stop-color="#8a6116"/><stop offset="1" stop-color="#e9c66a"/></linearGradient>
            <radialGradient id="metal" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#3a3f44"/><stop offset=".6" stop-color="#16191c"/><stop offset="1" stop-color="#050607"/></radialGradient>
          </defs>
          <circle cx="150" cy="150" r="148" fill="url(#metal)"/>
          <circle cx="150" cy="150" r="146" fill="none" stroke="url(#gold)" stroke-width="2.5" class="rim"/>
          <circle cx="150" cy="150" r="133" fill="none" stroke="url(#gold)" stroke-width="1" opacity=".7"/>
        </svg>
        <svg viewBox="0 0 300 300" class="dial" id="dial" aria-hidden="true">
          <defs>
            <radialGradient id="face" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#103d2e"/><stop offset=".75" stop-color="#082419"/><stop offset="1" stop-color="#04130d"/></radialGradient>
            <linearGradient id="needle" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe7a6"/><stop offset="1" stop-color="#b8861f"/></linearGradient>
            <clipPath id="kclip"><circle r="27"/></clipPath>
          </defs>
          <circle cx="150" cy="150" r="131" fill="url(#face)"/>
          ${ticks}${labels}
          <g transform="rotate(${b} 150 150)">
            <path d="M150 103 L156 150 L150 158 L144 150 Z" fill="url(#needle)" stroke="#6e4f12" stroke-width=".6"/>
            <path d="M150 158 L154 150 L150 186 L146 150 Z" fill="#0a1a14" stroke="#c8962b" stroke-width=".6" opacity=".9"/>
            <g transform="translate(150 72)"><g id="kaabaUp" transform="rotate(${-b})">
              <circle r="31" fill="#04130d" stroke="url(#gold)" stroke-width="2.5" class="k-ring"/>
              <image href="img/kaaba.jpg" x="-27" y="-27" width="54" height="54" clip-path="url(#kclip)" preserveAspectRatio="xMidYMid slice"/>
            </g></g>
          </g>
        </svg>
        <svg viewBox="0 0 300 300" class="glass" aria-hidden="true">
          <defs><linearGradient id="shine" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
          <circle cx="150" cy="150" r="131" fill="url(#shine)"/>
          <circle cx="150" cy="150" r="9" fill="url(#gold)" stroke="#5c420f" stroke-width=".8"/><circle cx="147.5" cy="147.5" r="2.6" fill="#fff" opacity=".7"/>
          <path d="M150 3 L158 17 L142 17 Z" fill="url(#gold)" stroke="#5c420f" stroke-width=".6" class="lubber"/>
        </svg>
      </div>
      <p class="q-status" id="qstatus" aria-live="polite">${esc(t('turn'))}</p>
      <button class="btn" id="startC">${esc(t('compassStart'))}</button>
      <p class="muted small">${esc(t('distance'))}: ${num(Math.round(km).toLocaleString('en'))} ${esc(t('km'))} · ${esc(t('calibrate'))}</p>
      ${qwhere()}
    </section>`));
  const kaabaUp = el.querySelector('#kaabaUp');
  const dial = el.querySelector('#dial'), status = el.querySelector('#qstatus'), comp = el.querySelector('#compass');
  let got = false, aligned = false, evName = null, shown = null;
  const onOrient = e => {
    let heading = e.webkitCompassHeading ?? (e.absolute || evName === 'deviceorientationabsolute' ? (360 - e.alpha) % 360 : null);
    if (heading == null || Number.isNaN(heading)) return;
    heading = (heading + decl + (screen.orientation?.angle || 0) + 360) % 360;
    got = true;
    shown = shown == null ? -heading : shown + (((-heading - shown) % 360 + 540) % 360) - 180;   // turn the short way past north
    dial.style.transform = `rotate(${shown}deg)`;
    kaabaUp.setAttribute('transform', `rotate(${heading - b})`); // keep the Kaaba upright on screen
    const diff = Math.abs(((b - heading + 540) % 360) - 180);
    const now = diff < 4;
    if (now !== aligned) { aligned = now; comp.classList.toggle('aligned', now); status.textContent = now ? t('facingQibla') : t('turn'); if (now) haptic(true); }
  };
  const start = async () => {
    try { if (typeof DeviceOrientationEvent?.requestPermission === 'function' && (await DeviceOrientationEvent.requestPermission()) !== 'granted') throw 0; } catch { status.textContent = t('noCompass'); return; }
    evName = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation';
    window.addEventListener(evName, onOrient);
    el.querySelector('#startC').hidden = true;
    setTimeout(() => { if (!got) status.textContent = t('noCompass'); }, 2500);
  };
  el.querySelector('#startC').onclick = start;
  if (typeof DeviceOrientationEvent?.requestPermission !== 'function' && ('ondeviceorientationabsolute' in window || 'ondeviceorientation' in window)) start();
  return () => evName && window.removeEventListener(evName, onOrient);
}

// Map: you, the Kaaba, and the shortest path between them (the great circle the Qibla angle follows).
let leaflet;
const loadLeaflet = () => (leaflet ||= new Promise((ok, fail) => {
  document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'vendor/leaflet/leaflet.css' }));
  document.head.append(Object.assign(document.createElement('script'), { src: 'vendor/leaflet/leaflet.js', onload: () => ok(window.L), onerror: fail }));
}));
export function greatCircle(a, b, n = 64) {
  const [p1, l1, p2, l2] = [a[0], a[1], b[0], b[1]].map(rad);
  const d = 2 * Math.asin(Math.sqrt(Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin((l2 - l1) / 2) ** 2));
  if (d < 1e-9) return [a, b];
  return Array.from({ length: n + 1 }, (_, i) => {
    const f = i / n, A = Math.sin((1 - f) * d) / Math.sin(d), B = Math.sin(f * d) / Math.sin(d);
    const x = A * Math.cos(p1) * Math.cos(l1) + B * Math.cos(p2) * Math.cos(l2), y = A * Math.cos(p1) * Math.sin(l1) + B * Math.cos(p2) * Math.sin(l2), z = A * Math.sin(p1) + B * Math.sin(p2);
    return [deg(Math.atan2(z, Math.hypot(x, y))), deg(Math.atan2(y, x))];
  });
}
async function qiblaMap(el) {
  const me = [qpoint().lat, qpoint().lng], km = kaabaKm(...me), b = qiblaBearing(...me);
  el.replaceChildren(h(`<header class="page-head rise"><h1>${esc(t('qibla'))}</h1></header>${qTabs('map')}
    <div class="qmap rise" id="qmap"></div>
    <p class="muted small center">${esc(t('qiblaAngle'))} ${num(Math.round(b))}° · ${esc(t('distance'))} ${num(Math.round(km).toLocaleString('en'))} ${esc(t('km'))}</p>
    ${qwhere()}
    <p class="muted small center" id="tilenote" hidden>${esc(t('mapNeedsNet'))}</p>`));
  let L;
  try { L = await loadLeaflet(); } catch { el.querySelector('#tilenote').hidden = false; return; }
  const box = el.querySelector('#qmap');
  if (!box.isConnected) return;
  const map = L.map(box, { zoomControl: true, attributionControl: true });
  const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© OpenStreetMap' }).addTo(map);
  tiles.once('tileerror', () => { el.querySelector('#tilenote').hidden = false; });
  const path = greatCircle(me, [KAABA.lat, KAABA.lng]);
  L.polyline(path, { color: '#056948', weight: 4, dashArray: '8 8' }).addTo(map);
  L.marker([KAABA.lat, KAABA.lng], { icon: L.divIcon({ className: 'kaaba-pin', html: `<img src="img/kaaba.jpg" alt="${esc(t('kaaba'))}">`, iconSize: [44, 44] }) }).addTo(map);
  L.marker(me, { icon: L.divIcon({ className: 'me-pin', html: '<span></span>', iconSize: [22, 22] }) }).addTo(map);
  map.fitBounds(L.latLngBounds(path), { padding: [36, 36], maxZoom: 15 });
  return () => map.remove();
}

// ----- Daily worship goals -----
const GOALS = [
  ['fajr', 'الفجر', 'Fajr'], ['dhuhr', 'الظهر', 'Dhuhr'], ['asr', 'العصر', 'Asr'], ['maghrib', 'المغرب', 'Maghrib'], ['isha', 'العشاء', 'Isha'],
  ['sunnah', 'السنن الرواتب', 'Sunnah prayers'], ['witr', 'الوتر', 'Witr'], ['azkarAM', 'أذكار الصباح', 'Morning azkar'],
  ['azkarPM', 'أذكار المساء', 'Evening azkar'], ['quran', 'ورد القرآن', 'Quran portion']
];
export function renderGoals(el) {
  const draw = () => {
    const key = todayKey(), g = (S.goals[key] ||= {});
    const all = [...GOALS.map(([k, ar, en]) => [k, isAr() ? ar : en]), ...S.custom.map((c, i) => [`c${i}`, c, true])];
    const done = all.filter(([k]) => g[k]).length;
    const week = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (6 - i));
      const gd = S.goals[todayKey(d)] || {};
      const n = all.filter(([k]) => gd[k]).length;
      return `<li style="--h:${Math.round(n / all.length * 100)}%"><span></span><small>${esc(new Intl.DateTimeFormat(isAr() ? 'ar-SA-u-ca-gregory' : 'en-GB', { weekday: 'narrow' }).format(d))}</small></li>`;
    }).join('');
    el.replaceChildren(h(`
      <header class="reader-head">${backBtn()}<div><h1>${esc(t('goals'))}</h1><small>${num(done)} ${esc(t('of'))} ${num(all.length)}</small></div>
        <div class="ring sm" style="--p:${Math.round(done / all.length * 100)}"><span>${num(Math.round(done / all.length * 100))}%</span></div></header>
      <section class="card list goals">${all.map(([k, label, custom]) => `<label class="row check">
        <input type="checkbox" data-k="${k}" ${g[k] ? 'checked' : ''}><span class="box" aria-hidden="true"></span><span class="row-main"><b>${esc(label)}</b></span>
        ${custom ? `<button class="x" data-del="${k.slice(1)}" aria-label="${esc(t('cancel'))}">×</button>` : ''}</label>`).join('')}</section>
      <form class="add-goal" id="add"><input maxlength="40" placeholder="${esc(t('addGoal'))}" aria-label="${esc(t('addGoal'))}"><button class="btn">${esc(t('add'))}</button></form>
      <h2 class="sec-title">${esc(t('last7'))}</h2><ul class="week card">${week}</ul>`));
    el.querySelectorAll('input[type=checkbox]').forEach(c => c.onchange = () => { g[c.dataset.k] = c.checked; save(); haptic(); draw(); });
    el.querySelectorAll('[data-del]').forEach(b => b.onclick = e => {
      e.preventDefault(); const i = +b.dataset.del; S.custom.splice(i, 1);
      for (const day of Object.values(S.goals)) { // shift saved ticks of later custom goals down by one
        for (let j = i; j < S.custom.length + 1; j++) { day[`c${j}`] = day[`c${j + 1}`]; }
        delete day[`c${S.custom.length}`];
      }
      save(); draw();
    });
    el.querySelector('#add').onsubmit = e => { e.preventDefault(); const v = e.target[0].value.trim(); if (v) { S.custom.push(v); save(); draw(); } };
  };
  draw();
}

// ----- Calendar -----
const EVENTS = { '1-1': ['رأس السنة الهجرية', 'Islamic New Year'], '1-10': ['يوم عاشوراء', 'Day of Ashura'], '9-1': ['بداية شهر رمضان', 'Ramadan begins'],
  '10-1': ['عيد الفطر', 'Eid al-Fitr'], '12-9': ['يوم عرفة', 'Day of Arafah'], '12-10': ['عيد الأضحى', 'Eid al-Adha'] };
export function renderCalendar(el) {
  let view = new Date(); view.setDate(1);
  const draw = () => {
    const y = view.getFullYear(), m = view.getMonth();
    const first = new Date(y, m, 1), daysIn = new Date(y, m + 1, 0).getDate();
    const loc = isAr() ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB';
    const hijLoc = isAr() ? 'ar-SA-u-ca-islamic-umalqura-nu-latn' : 'en-u-ca-islamic-umalqura';
    const hMonth = d => new Intl.DateTimeFormat(hijLoc, { month: 'long', year: 'numeric' }).format(d);
    const h1 = hMonth(first), h2 = hMonth(new Date(y, m, daysIn));
    const today = todayKey();
    const events = [];
    let cells = Array.from({ length: first.getDay() }, () => '<span></span>').join('');
    for (let d = 1; d <= daysIn; d++) {
      const date = new Date(y, m, d), hj = hijri(date), ev = EVENTS[`${hj.m}-${hj.d}`];
      const white = hj.d >= 13 && hj.d <= 15;
      if (ev) events.push([date, ev[isAr() ? 0 : 1]]);
      cells += `<span class="day${todayKey(date) === today ? ' today' : ''}${ev ? ' ev' : ''}${white ? ' white' : ''}"><b>${d}</b><small>${hj.d}</small></span>`;
    }
    const wd = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(loc, { weekday: 'short' }).format(new Date(2024, 0, 7 + i)));
    el.replaceChildren(h(`
      <header class="reader-head">${backBtn()}<div><h1>${esc(new Intl.DateTimeFormat(loc, { month: 'long', year: 'numeric' }).format(first))}</h1><small>${esc(h1 === h2 ? h1 : `${h1} – ${h2}`)}</small></div></header>
      <div class="cal-nav"><button class="icon-btn" id="prev" aria-label="${esc(t('previous'))}"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="flip"/></svg></button>
        <button class="btn ghost small" id="now">${esc(t('today'))}</button>
        <button class="icon-btn" id="next" aria-label="${esc(t('next'))}"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="flip"/></svg></button></div>
      <section class="card cal"><div class="wd">${wd.map(w => `<span>${esc(w)}</span>`).join('')}</div><div class="grid">${cells}</div></section>
      ${events.length ? `<section class="card list">${events.map(([d, n]) => `<div class="row"><span class="row-main"><b>${esc(n)}</b><small>${esc(new Intl.DateTimeFormat(loc, { weekday: 'long', day: 'numeric', month: 'long' }).format(d))} · ${esc(new Intl.DateTimeFormat(hijLoc, { day: 'numeric', month: 'long' }).format(d))}</small></span></div>`).join('')}</section>` : ''}
      <p class="legend"><span class="lg ev"></span>${esc(t('occasion'))} <span class="lg white"></span>${esc(t('whiteDays'))}</p>
      <p class="muted small">${esc(t('calNote'))}</p>`));
    el.querySelector('#prev').onclick = () => { view.setMonth(view.getMonth() - 1); draw(); };
    el.querySelector('#next').onclick = () => { view.setMonth(view.getMonth() + 1); draw(); };
    el.querySelector('#now').onclick = () => { view = new Date(); view.setDate(1); draw(); };
  };
  draw();
}

// ----- Nearby mosques -----
export function mosquesUrl() {
  const { lat, lng } = S.loc;
  return platform === 'ios' || /iPhone|iPad|Macintosh/.test(navigator.userAgent) && platform !== 'android'
    ? `https://maps.apple.com/?q=${encodeURIComponent(isAr() ? 'مسجد' : 'mosque')}&sll=${lat},${lng}&z=15`
    : `https://www.google.com/maps/search/${encodeURIComponent(isAr() ? 'مسجد' : 'mosque')}/@${lat},${lng},15z`;
}

// ----- More -----
const ICON = {
  guides: '<circle cx="5.5" cy="6.5" r="1.2"/><circle cx="5.5" cy="12" r="1.2"/><circle cx="5.5" cy="17.5" r="1.2"/><path d="M10 6.5h9M10 12h9M10 17.5h9"/>',
  tasbih: '<circle cx="12" cy="5" r="2"/><circle cx="17.5" cy="8" r="2"/><circle cx="18" cy="14" r="2"/><circle cx="6.5" cy="8" r="2"/><circle cx="6" cy="14" r="2"/><path d="M12 17v4M10 21h4"/>',
  goals: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>',
  calendar: '<rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M4 10h16M9 3.5v4M15 3.5v4"/><path d="M15.5 15.5a2.5 2.5 0 1 1-1.3-3.3 2 2 0 0 0 1.3 3.3z"/>',
  mosques: '<path d="M5 20v-6.5a7 7 0 0 1 14 0V20zM12 6.5V3.5M3 20h18M10 20v-3a2 2 0 0 1 4 0v3"/>',
  sick: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/><path d="M12 10v5M9.5 12.5h5"/>',
  ruqya: '<path d="M4 6.5c3-1.5 5.5-1.5 8 0v13c-2.5-1.5-5-1.5-8 0zM20 6.5c-3-1.5-5.5-1.5-8 0v13c2.5-1.5 5-1.5 8 0z"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>',
  qisas: '<path d="M6 4.5h10.5a1.5 1.5 0 0 1 1.5 1.5v13.5H7.5A1.5 1.5 0 0 1 6 18zM6 18a1.5 1.5 0 0 1 1.5-1.5H18M10 8.5h4.5"/>',
  about: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>'
};
export { renderTasbih } from './tasbih.js';

// Missed prayers (qada): a count per prayer, + when one is missed, − when it is made up.
export function renderQada(el) {
  const P = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  const draw = () => {
    const total = P.reduce((n, k) => n + S.qada[k], 0);
    el.replaceChildren(h(`<header class="reader-head">${backBtn()}<div><h1>${esc(t('qada'))}</h1><small>${esc(t('qadaNote'))}</small></div></header>
      <section class="card qada">${P.map(k => `<div class="qrow"><b>${esc(prayerName(k, new Date(2024, 0, 1)))}</b>
        <button class="btn ghost small" data-k="${k}" data-d="-1" aria-label="${esc(t('decrease'))} ${esc(prayerName(k, new Date(2024, 0, 1)))}" ${S.qada[k] ? '' : 'disabled'}>−</button>
        <output>${num(S.qada[k])}</output>
        <button class="btn small" data-k="${k}" data-d="1" aria-label="${esc(t('increase'))} ${esc(prayerName(k, new Date(2024, 0, 1)))}">+</button></div>`).join('')}</section>
      <p class="qtotal">${total ? `${esc(t('qadaLeft'))}: <b>${num(total)}</b>` : esc(t('qadaDone'))}</p>
      <button class="btn ghost wide" id="day">${esc(t('qadaDay'))}</button>`));
    el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { S.qada[b.dataset.k] = Math.max(0, S.qada[b.dataset.k] + +b.dataset.d); save(); haptic(); draw(); });
    el.querySelector('#day').onclick = () => { P.forEach(k => S.qada[k]++); save(); haptic(); draw(); };
  };
  draw();
}
export function renderMore(el) {
  const items = [['guides', '#/guides'], ['qisas', '#/qisas'], ['tasbih', '#/tasbih'], ['goals', '#/goals'], ['calendar', '#/calendar'], ['mosques', mosquesUrl()],
    ['qada', '#/qada', 'goals'], ['sickPrayer', '#/sickprayer', 'sick'], ['sawmGuide', '#/sawm', 'sick'], ['sickDuaa', '#/sick', 'sick'], ['ruqya', '#/ruqya'], ['waqf', '#/waqf', 'ruqya'], ['settings', '#/settings'], ['about', '#/about']];
  el.replaceChildren(h(`<header class="page-head rise"><h1>${esc(t('more'))}</h1></header>
    <section class="more-grid rise">${items.map(([k, href, ic], i) => `<a class="more-item" href="${href}" style="--d:${i * 0.4}" ${href.startsWith('http') ? 'target="_blank" rel="noopener"' : ''}>
      <svg viewBox="0 0 24 24" aria-hidden="true">${ICON[ic || k]}</svg><b>${esc(t(k))}</b>${k === 'mosques' ? `<small>${esc(t('mosquesNote'))}</small>` : ''}</a>`).join('')}</section>`));
}
