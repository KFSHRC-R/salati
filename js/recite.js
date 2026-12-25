// Quran recitation from everyayah.com, or Maher's whole-sura files with timings.
import { S, save, t, esc, h, haptic } from './state.js';
import { isDown, localSrc, canDownload, enqueue, status, onChange } from './offline.js';

export const RECITERS = [
  ['maher', 'ماهر المعيقلي', 'Maher Al-Muaiqly'],   // mp3quran.net read 133; 48 verses checked by speech recognition
  ['Alafasy_128kbps', 'مشاري العفاسي', 'Mishary Alafasy'],
  ['Abdurrahmaan_As-Sudais_192kbps', 'عبدالرحمن السديس', 'Abdurrahman Al-Sudais'],
  ['Saood_ash-Shuraym_128kbps', 'سعود الشريم', 'Saud Al-Shuraim'],
  ['Yasser_Ad-Dussary_128kbps', 'ياسر الدوسري', 'Yasser Al-Dosari'],
  ['Ghamadi_40kbps', 'سعد الغامدي', 'Saad Al-Ghamdi'],
  ['Hudhaify_128kbps', 'علي الحذيفي', 'Ali Al-Hudhaify'],
  ['Muhammad_Ayyoub_128kbps', 'محمد أيوب', 'Muhammad Ayyub'],
  ['Abdullah_Basfar_192kbps', 'عبدالله بصفر', 'Abdullah Basfar'],
  ['Husary_128kbps', 'محمود خليل الحصري', 'Mahmoud Khalil Al-Husary'],
  ['Minshawy_Murattal_128kbps', 'محمد صديق المنشاوي', 'Muhammad Siddiq Al-Minshawi'],
  ['Abdul_Basit_Murattal_192kbps', 'عبدالباسط عبدالصمد', 'Abdul Basit Abdul Samad'],
  ['Ahmed_ibn_Ali_al-Ajamy_128kbps_ketaballah.net', 'أحمد بن علي العجمي', 'Ahmed Al-Ajamy'],
  ['Nasser_Alqatami_128kbps', 'ناصر القطامي', 'Nasser Al-Qatami'],
  ['Salah_Al_Budair_128kbps', 'صلاح البدير', 'Salah Al-Budair'],
  ['Fares_Abbad_64kbps', 'فارس عباد', 'Fares Abbad'],
  ['Ali_Jaber_64kbps', 'علي جابر', 'Ali Jaber'],
  ['Ibrahim_Akhdar_32kbps', 'إبراهيم الأخضر', 'Ibrahim Al-Akhdar'],
  ['Muhsin_Al_Qasim_192kbps', 'محسن القاسم', 'Muhsin Al-Qasim'],
  ['Akram_AlAlaqimy_128kbps', 'أكرم العلاقمي', 'Akram Al-Alaqimy'],
  ['Salaah_AbdulRahman_Bukhatir_128kbps', 'صلاح بو خاطر', 'Salah Bukhatir'],
  ['Muhammad_Jibreel_128kbps', 'محمد جبريل', 'Muhammad Jibreel'],
  ['Ahmed_Neana_128kbps', 'أحمد نعينع', 'Ahmed Neana'],
  ['aziz_alili_128kbps', 'عزيز عليلي', 'Aziz Alili'],
  ['Abdul_Basit_Mujawwad_128kbps', 'عبدالباسط عبدالصمد (مجوّد)', 'Abdul Basit (Mujawwad)']
];
// These verse-1 files already include the basmala.
export const BASMALA_IN_V1 = new Set(['Ahmed_ibn_Ali_al-Ajamy_128kbps_ketaballah.net']);

const pad = n => String(n).padStart(3, '0');
// Reciters with one file per sura.
export const SURA_FILE = { maher: s => `https://cdn.mp3quran.net/audio/maher-muaiqly/r3/${pad(s)}.mp3` };
let tm = null, tmv = null;
export const timing = () => (tm ||= fetch('data/timing-maher.json').then(r => {
  if (!r.ok) throw new Error(`timing ${r.status}`);
  return r.json();
}).then(j => (tmv = j.ms)).catch(e => { tm = null; throw e; }));
export const timingNow = () => tmv;   // iPhone only starts sound straight from a tap, so play() can't wait for timing()
const fname = (r, s, a) => SURA_FILE[r] ? `${pad(s)}.mp3` : `${pad(s)}${pad(a)}.mp3`;
// Verse files on everyayah that are cut short, hold the wrong verse, or repeat a neighbour (found by a whisper audit, Dec 2026).
// Fixed copies come from the same reciter: his other everyayah set, or cut from his mp3quran recording (audio/fix).
const EA = 'https://everyayah.com/data/';
const REPAIR = {
  'Ahmed_ibn_Ali_al-Ajamy_128kbps_ketaballah.net': { '050009': `${EA}Ahmed_ibn_Ali_al-Ajamy_64kbps_QuranExplorer.Com/050009.mp3`, '050010': `${EA}Ahmed_ibn_Ali_al-Ajamy_64kbps_QuranExplorer.Com/050010.mp3` },
  'Ahmed_Neana_128kbps': { '018061': 'audio/fix/neana-018061.mp3', '018062': 'audio/fix/neana-018062.mp3', '018063': 'audio/fix/neana-018063.mp3' },
  'Fares_Abbad_64kbps': { '075040': 'audio/fix/fares-075040.mp3' },
  'Saood_ash-Shuraym_128kbps': { '044050': 'audio/fix/shuraym-044050.mp3', '081017': 'audio/fix/shuraym-081017.mp3' },
};
const remote = (r, s, a) => SURA_FILE[r] ? SURA_FILE[r](s) : REPAIR[r]?.[`${pad(s)}${pad(a)}`] || `${EA}${r}/${pad(s)}${pad(a)}.mp3`;
const bundled = (r, s, a) => { const f = REPAIR[r]?.[`${pad(s)}${pad(a)}`]; return f?.startsWith('audio/') ? f : null; };
export const url = (r, s, a, sn = s) => bundled(r, s, a) || (isDown(r, sn) ? localSrc(r, fname(r, s, a)) : remote(r, s, a));
// Files shipped in the app (audio/fix) are never downloaded: url() plays them from the bundle.
export const suraFiles = (r, s, count) => SURA_FILE[r] ? [[fname(r, s), remote(r, s)]]
  : [...(s !== 1 && s !== 9 && !BASMALA_IN_V1.has(r) ? [['001001.mp3', remote(r, 1, 1)]] : []),
     ...Array.from({ length: count }, (_, i) => [fname(r, s, i + 1), remote(r, s, i + 1)])].filter(([, u]) => !u.startsWith('audio/'));
const ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';
const ICON_DL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m-4.5-4.5L12 15l4.5-4.5M5 19.5h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ICON_SAVED = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ICON_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>';

// One audio pair for the whole app: once tapped, later suras may start on their own (browser autoplay rule).
const audio = new Audio();
// The next verses are downloaded while one plays, so each verse starts at once.
// Without this the sound stops between verses on a slow network or with the screen locked.
const ahead = new Map();   // remote url -> blob url (or a pending promise)
function prefetch(u) {
  if (!/^https?:/.test(u) || ahead.has(u)) return;
  ahead.set(u, fetch(u).then(r => r.ok ? r.blob() : null).then(b => { if (b && ahead.has(u)) ahead.set(u, URL.createObjectURL(b)); else ahead.delete(u); }).catch(() => ahead.delete(u)));
  // Never drop the verse that is playing now: revoking its blob stops the sound mid-verse.
  for (const [k, v] of ahead) if (ahead.size > 4 && k !== u && v !== audio.src) { if (typeof v === 'string') URL.revokeObjectURL(v); ahead.delete(k); }
}
const ready = u => { const v = ahead.get(u); return typeof v === 'string' ? v : u; };
let autoStart = 0;
let wholeRun = false;

export function startWhole(from = { s: 1, a: 1 }) {
  wholeRun = true; autoStart = from.a;
  audio.src = url(S.reciter, from.s, from.a); audio.play().catch(() => {});
  location.hash = `#/read/${from.s}/${from.a}`;
}

// Lock screen / Control Centre: title and play-pause buttons.
const ms = 'mediaSession' in navigator ? navigator.mediaSession : null;
function lockScreen(title, onPlay, onPause) {
  if (!ms) return;
  const r = RECITERS.find(x => x[0] === S.reciter);
  try {   // some Android web views lack parts of this; playback must not depend on it
    ms.metadata = new MediaMetadata({ title, artist: r ? (S.lang === 'ar' ? r[1] : r[2]) : '', album: t('appName'), artwork: [{ src: 'img/icon-512.png', sizes: '512x512', type: 'image/png' }] });
    ms.setActionHandler('play', onPlay); ms.setActionHandler('pause', onPause);
  } catch {}
}
// Every recitation keeps its place, so "continue" resumes even after the app is closed.
const keep = (s, a) => { S.wholePos = s ? { s, a } : null; save(); };

export function attachPlayer(el, sn, count, startAt, onAyah, onError, title = '') {
  if (!RECITERS.some(r => r[0] === S.reciter)) S.reciter = RECITERS[0][0];
  const bar = h(`<div class="player" role="region" aria-label="${esc(t('recitation'))}">
    <button class="play-btn" id="pp" aria-label="${esc(t('play'))}">${ICON_PLAY}</button>
    ${wholeRun ? `<span class="whole">${esc(t('wholeQuran'))}</span>` : ''}
    <select id="rec" aria-label="${esc(t('reciter'))}">${RECITERS.map(([id, ar, en]) =>
      `<option value="${id}" ${S.reciter === id ? 'selected' : ''}>${esc(S.lang === 'ar' ? ar : en)}</option>`).join('')}</select>
    ${canDownload ? `<button class="icon-btn dl" id="dl"></button>` : ''}
  </div>`).firstElementChild;
  el.append(bar);
  const pp = bar.querySelector('#pp');
  const dl = bar.querySelector('#dl');
  const drawDl = () => {
    if (!dl) return;
    const st = status(S.reciter, sn), have = isDown(S.reciter, sn);
    dl.innerHTML = have ? ICON_SAVED : st !== null ? `<span class="pct">${Math.round(st * 100)}%</span>` : ICON_DL;
    dl.disabled = have || st !== null;
    dl.setAttribute('aria-label', t(have ? 'savedOffline' : 'saveOffline'));
  };
  const offDl = onChange(e => { drawDl(); if (e instanceof Error) onError(); });
  if (dl) dl.onclick = () => { haptic(); enqueue(S.reciter, sn, suraFiles(S.reciter, sn, count)); };
  drawDl();
  let a = 0, basmala = false, playing = false;

  const setBtn = () => {
    pp.innerHTML = playing ? ICON_PAUSE : ICON_PLAY; pp.setAttribute('aria-label', t(playing ? 'stop' : 'play')); bar.classList.toggle('on', playing);
    if (playing) lockScreen(title, () => !playing && pp.click(), () => playing && pp.click());
    if (ms) ms.playbackState = playing ? 'playing' : 'paused';
  };
  const src = () => basmala ? url(S.reciter, 1, 1, sn) : url(S.reciter, sn, a);
  const suraMode = () => !!SURA_FILE[S.reciter];
  timing().catch(() => {});
  let stamps = null;
  let seekToken = 0;
  const preloadNext = () => { if (suraMode()) return; const n = basmala ? 1 : a + 1; for (const v of [n, n + 1]) if (v <= count) prefetch(url(S.reciter, sn, v)); };

  function load() {
    seekToken++;
    audio.src = ready(src());
    onAyah(a);
    if (!basmala) keep(sn, a);
    audio.play().catch(err => { if (err.name === 'NotAllowedError') stop(); else if (err.name !== 'AbortError') fail(); });
    preloadNext();
  }
  function start(from) {
    if (suraMode()) {
      const token = ++seekToken;
      a = from; basmala = false; playing = true; setBtn(); onAyah(a); keep(sn, a);
      const u = url(S.reciter, sn, 0);
      if (audio.src !== u) audio.src = u;
      const setPosition = ms => {
        if (!playing || token !== seekToken || !suraMode()) return;
        stamps = ms[sn];
        const at = from === 1 ? 0 : stamps[from - 1] / 1000;   // verse 1: keep the isti'adha and basmala at the file start
        if (!at) return;   // verse 1 plays from the start; seeking to 0 later would restart it
        if (audio.readyState >= 1) audio.currentTime = at;
        else audio.addEventListener('loadedmetadata', () => { if (playing && token === seekToken) audio.currentTime = at; }, { once: true });
      };
      const loaded = timingNow();
      if (loaded) setPosition(loaded);
      audio.play().catch(err => { if (err.name === 'NotAllowedError') stop(); else if (err.name !== 'AbortError') fail(); });
      if (!loaded) timing().then(setPosition).catch(fail);
      return;
    }
    a = from; basmala = from === 1 && sn !== 1 && sn !== 9 && !BASMALA_IN_V1.has(S.reciter);
    playing = true; setBtn(); load();
  }
  function stop() { seekToken++; playing = false; audio.pause(); setBtn(); }
  function fail() { stop(); onError(); }

  audio.ontimeupdate = () => {
    if (!playing || !suraMode() || !stamps) return;
    const ms = audio.currentTime * 1000;
    let v = 1; while (v < count && stamps[v] <= ms) v++;
    if (v !== a) { a = v; onAyah(a); keep(sn, a); }
  };
  audio.onended = () => {
    if (suraMode()) a = count;
    if (basmala) { basmala = false; return load(); }
    if (a >= count) {
      if (wholeRun && sn < 114) { autoStart = 1; location.hash = `#/read/${sn + 1}/1`; return; }
      wholeRun = false; keep(sn < 114 ? sn + 1 : 0, 1);
      if (sn === 114 && S.lastRead) { S.lastRead.listen = false; save(); }   // whole Quran finished: nothing to resume
      stop(); onAyah(0); return;
    }
    a++; load();
  };
  audio.onerror = () => { if (playing) fail(); };

  pp.onclick = () => {
    haptic();
    if (playing) return stop();
    if (a && audio.src && !audio.ended && audio.currentTime > 0) { playing = true; setBtn(); audio.play().catch(fail); onAyah(a); }
    else start(startAt());
  };
  if (autoStart) { const from = Math.min(autoStart, count); autoStart = 0; start(from); }
  bar.querySelector('#rec').onchange = e => {
    S.reciter = e.target.value; save(); drawDl();
    if (playing) start(a || startAt());
  };

  return {
    jump: n => { if (playing) start(n); else a = 0; },
    stop: () => { offDl(); if (autoStart) return bar.remove(); wholeRun = false; stop(); audio.onended = audio.onerror = audio.ontimeupdate = null; bar.remove(); try { ms?.setActionHandler('play', null); ms?.setActionHandler('pause', null); } catch {} }
  };
}
