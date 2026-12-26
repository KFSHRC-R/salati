// Quran: surah and juz lists, search, reader, khatma plan.
import { S, save, t, esc, num, arNum, isAr, h, todayKey } from './state.js';
import { attachPlayer, startWhole, RECITERS } from './recite.js';
import { pushNative } from './notify.js';
import { verseWallpaper, saveWallpaper, canSaveWallpaper } from './wallpaper.js';

let Q;
export const loadQuran = async () => (Q ||= await (await fetch('data/quran.json')).json());
// Tafsir al-Muyassar (King Fahd Complex). Loaded only when first opened. An entry that is a number
// means "explained together with that ayah" (the book explains some ayat as one group).
let TF;
const loadTafsir = async () => (TF ||= await fetch('data/tafsir.json').then(r => { if (!r.ok) throw r.status; return r.json(); }));
// {{…}} marks Quran words quoted inside the tafsir.
const tafsirHTML = x => esc(x).replace(/\{\{(.*?)\}\}/g, '<span class="tq">$1</span>');
// Sign-language tafsir by the King Fahd Complex (official YouTube playlist): video id and the second each
// surah starts. Times were read off the surah titles in the videos, 2026-12-22.
const SIGN = {};
[['JCrvpggLT9E', { 1: 570, 114: 1045, 113: 1445, 112: 1710, 111: 1990, 110: 2350, 109: 2600, 108: 2905, 107: 3180, 106: 3605 }],
 ['BPb9xLiCGD0', { 105: 0, 104: 293, 103: 617, 102: 873, 101: 1217, 100: 1581, 99: 2105, 98: 2471, 97: 3059, 96: 3423 }],
 ['hURHVfqPu0Y', { 95: 0, 94: 333, 93: 645, 92: 1101, 91: 1753, 90: 2289 }],
 ['6ElkImGSwjA', { 89: 0, 88: 1269, 87: 2209, 86: 2779 }],
 ['Xj0EY4vN1FE', { 85: 0, 84: 1193, 83: 2485, 82: 4301 }],
 ['Zlq1XjroYOE', { 81: 0, 80: 1240, 79: 3061, 78: 4885 }],
].forEach(([v, m]) => Object.entries(m).forEach(([sn, sec]) => { SIGN[sn] = `https://www.youtube.com/watch?v=${v}&t=${sec}s`; }));

// Search ignores vowel marks and letter forms, so "الرحمن" finds "ٱلرَّحْمَٰنِ".
export const norm = s => s
  .replace(/[ؐ-ًؚ-ٟۖ-ۭـ]/g, '')
  .replace(/ٰ/g, 'ا').replace(/[ٱأإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
  .replace(/\s+/g, ' ').trim();

const suraMeta = s => `${t(s.type === 'Meccan' ? 'meccan' : 'medinan')} · ${num(s.ayas.length)} ${t('ayahs')}`;
const suraTitle = s => (isAr() ? `سورة ${s.name}` : `${s.tname}`);
const star = n => `<span class="star" aria-hidden="true"><span>${num(n)}</span></span>`;

// Page number (1..604) that contains sura s, aya a.
function pageOf(s, a) {
  let lo = 0, hi = Q.page.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1, [ps, pa] = Q.page[mid];
    if (ps < s || (ps === s && pa <= a)) lo = mid; else hi = mid - 1;
  }
  return lo + 1;
}

export async function renderQuran(el, tab = 'suras') {
  el.replaceChildren(h(`<div class="loading">…</div>`));
  await loadQuran();
  el.replaceChildren(h(`
    <header class="page-head rise"><h1>${esc(t('quran'))}</h1></header>
    <div class="seg rise" role="tablist">
      ${['suras', 'juz', 'khatma', 'whole'].map(k => `<a role="tab" href="#/quran/${k}" aria-selected="${tab === k}">${esc(t(k === 'whole' ? 'wholeQuran' : k))}</a>`).join('')}
    </div>
    <div id="qbody" class="rise" style="--d:1"></div>`));
  const body = el.querySelector('#qbody');
  if (tab === 'juz') return juzList(body);
  if (tab === 'khatma') return khatma(body);
  if (tab === 'whole') return wholePane(body);
  suraList(body);
}

// "القرآن كاملًا": listen to the whole Quran from Al-Fatiha to An-Nas, one sura after another.
function wholePane(body) {
  const p = S.wholePos, ps = p && Q.suras[p.s - 1];
  if (!RECITERS.some(r => r[0] === S.reciter)) S.reciter = RECITERS[0][0];
  body.replaceChildren(h(`<section class="card pad whole-pane">
    <h2 class="sec-title">${esc(t('wholeQuran'))}</h2>
    <p class="muted">${esc(t('wholeIntro'))}</p>
    <label class="field"><span>${esc(t('reciter'))}</span><select id="wrec">${RECITERS.map(([id, ar, en]) => `<option value="${id}" ${S.reciter === id ? 'selected' : ''}>${esc(isAr() ? ar : en)}</option>`).join('')}</select></label>
    ${p ? `<button class="btn wide" id="resume">${esc(t('wholeResume'))} ${esc(isAr() ? `سورة ${ps.name}` : ps.tname)} · ${esc(t('ayah'))} ${num(p.a)}</button>` : ''}
    <button class="btn ${p ? 'ghost ' : ''}wide" id="fromStart">${esc(t('wholeStart'))}</button>
  </section>`));
  body.querySelector('#wrec').onchange = e => { S.reciter = e.target.value; save(); };
  body.querySelector('#fromStart').onclick = () => startWhole({ s: 1, a: 1 });
  body.querySelector('#resume')?.addEventListener('click', () => startWhole(p));
}

function suraList(body) {
  body.replaceChildren(h(`
    <label class="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M16 16l4.5 4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
      <input type="search" placeholder="${esc(t('searchQuran'))}" aria-label="${esc(t('searchQuran'))}"></label>
    <div id="list" class="card list"></div>`));
  const list = body.querySelector('#list'), input = body.querySelector('input');
  const rows = arr => arr.map(s => `<a class="row" href="#/read/${s.n}/1">${star(s.n)}<span class="row-main"><b>${esc(isAr() ? s.name : s.tname)}</b><small>${esc(suraMeta(s))}</small></span><span class="row-side">${esc(isAr() ? s.tname : s.name)}</span></a>`).join('');
  list.innerHTML = rows(Q.suras);
  let deb;
  input.oninput = () => {
    clearTimeout(deb);
    deb = setTimeout(() => {
      const q = norm(input.value);
      if (!q) { list.innerHTML = rows(Q.suras); return; }
      const byName = Q.suras.filter(s => norm(s.name).includes(q) || s.tname.toLowerCase().includes(q.toLowerCase()) || String(s.n) === q);
      let html = rows(byName);
      if (q.length >= 3) {
        const hits = [];
        for (const s of Q.suras) {
          s.ayas.forEach((a, i) => { if (hits.length < 60 && norm(a).includes(q)) hits.push([s, i]); });
          if (hits.length >= 60) break;
        }
        html += `<p class="list-note">${num(hits.length)}${hits.length >= 60 ? '+' : ''} ${esc(t('results'))}</p>` +
          hits.map(([s, i]) => `<a class="row hit" href="#/read/${s.n}/${i + 1}"><span class="row-main"><span class="qtext">${esc(s.ayas[i])}</span><small>${esc(isAr() ? s.name : s.tname)} · ${num(i + 1)}</small></span></a>`).join('');
      }
      list.innerHTML = html || `<p class="list-note">${esc(t('noResults'))}</p>`;
    }, 220);
  };
}

function juzList(body) {
  body.replaceChildren(h(`<div class="card list">${Q.juz.map(([s, a], i) =>
    `<a class="row" href="#/read/${s}/${a}">${star(i + 1)}<span class="row-main"><b>${esc(t('juzN'))} ${num(i + 1)}</b><small>${esc(t('startsAt'))} ${esc(isAr() ? Q.suras[s - 1].name : Q.suras[s - 1].tname)} ${num(a)}</small></span><span class="row-side">${esc(t('page'))} ${num(pageOf(s, a))}</span></a>`).join('')}</div>`));
}

// ----- Khatma -----
const dayDiff = (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5);
function portion(k, i) { // pages for portion i (0-based)
  const from = Math.floor(i * 604 / k.days) + 1, to = Math.floor((i + 1) * 604 / k.days);
  return { from, to };
}

function khatma(body) {
  const k = S.khatma;
  if (!k) {
    const opts = [3, 7, 10, 15, 30, 60];
    body.replaceChildren(h(`<section class="card pad">
      <h2 class="sec-title">${esc(t('khatmaPlan'))}</h2><p class="muted">${esc(t('khatmaPick'))}</p>
      <div class="chips">${opts.map(d => `<button class="chip-btn" data-d="${d}" aria-pressed="${d === 30}">${num(d)} ${esc(t('days'))}</button>`).join('')}</div>
      <p class="muted" id="perday"></p>
      <button class="btn wide" id="go">${esc(t('startKhatma'))}</button></section>`));
    let pick = 30;
    const per = () => body.querySelector('#perday').textContent = `≈ ${num(Math.ceil(604 / pick))} ${t('page')} / ${isAr() ? 'يوميًا' : 'day'}`;
    per();
    body.querySelectorAll('.chip-btn').forEach(b => b.onclick = () => {
      pick = +b.dataset.d; body.querySelectorAll('.chip-btn').forEach(x => x.setAttribute('aria-pressed', x === b)); per();
    });
    body.querySelector('#go').onclick = () => { S.khatma = { days: pick, start: todayKey(), done: 0 }; save(); khatma(body); };
    return;
  }
  const finished = k.done >= k.days;
  const expected = Math.min(k.days, dayDiff(k.start, todayKey()) + 1);
  const late = expected - 1 - k.done;
  const p = finished ? null : portion(k, k.done);
  const startRef = p && Q.page[p.from - 1];
  const end = new Date(k.start); end.setDate(end.getDate() + k.days - 1);
  const pct = Math.round(k.done / k.days * 100);
  const endTxt = new Intl.DateTimeFormat(isAr() ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB', { day: 'numeric', month: 'long' }).format(end);
  body.replaceChildren(h(`<section class="card pad khatma">
    <div class="ring" style="--p:${pct}"><span>${num(pct)}%</span></div>
    <div class="khatma-info">
      <h2 class="sec-title">${esc(finished ? t('khatmaDone') : `${t('portion')} ${num(k.done + 1)} ${t('of')} ${num(k.days)}`)}</h2>
      ${finished ? '' : `<p>${esc(t('fromPage'))} <b>${num(p.from)}</b> ${esc(t('toPage'))} <b>${num(p.to)}</b></p>
      <p class="muted">${esc(t('finishBy'))}: ${esc(endTxt)} · ${esc(late > 0 ? `${t('behind')} ${num(late)} ${t('days')}` : t('onTrack'))}</p>`}
    </div>
    <div class="khatma-actions">
      ${finished ? '' : `<a class="btn" href="#/read/${startRef[0]}/${startRef[1]}">${esc(t('readNow'))}</a><button class="btn ghost" id="did">${esc(t('doneWird'))}</button>`}
      <button class="btn ghost" id="reset">${esc(finished ? t('newKhatma') : t('cancel'))}</button>
    </div></section>`));
  body.querySelector('#did')?.addEventListener('click', () => {
    k.done++; save();
    const g = (S.goals[todayKey()] ||= {}); g.quran = true; save();
    khatma(body);
  });
  body.querySelector('#reset').onclick = () => { S.khatma = null; save(); khatma(body); };
}

// ----- Reader -----
export async function renderReader(el, sn = 1, an = 1, play = '') {
  el.replaceChildren(h(`<div class="loading">…</div>`));
  await loadQuran();
  sn = Math.min(114, Math.max(1, +sn || 1));
  const s = Q.suras[sn - 1];
  an = Math.min(s.ayas.length, Math.max(1, +an || 1));
  const juzStarts = new Map(Q.juz.map(([js, ja], i) => [`${js}:${ja}`, i + 1]));
  const pageStarts = new Map(Q.page.map(([ps, pa], i) => [`${ps}:${pa}`, i + 1]));
  const rub = new Set(Q.rub.map(([rs, ra]) => `${rs}:${ra}`));
  const verses = s.ayas.map((txt, i) => {
    const a = i + 1, key = `${sn}:${a}`;
    const marks = (juzStarts.has(key) && a > 1 ? `<span class="pmark juzmark">${esc(t('juzN'))} ${num(juzStarts.get(key))}</span>` : '') +
      (pageStarts.has(key) && a > 1 ? `<span class="pmark">${esc(t('page'))} ${num(pageStarts.get(key))}</span>` : '');
    return `${marks}<span class="ayah${S.bookmark?.s === sn && S.bookmark.a === a ? ' bm' : ''}" id="a${a}" data-a="${a}" tabindex="0" role="button">${rub.has(key) ? '<span class="rub">۞</span> ' : ''}${esc(txt)} <span class="ayah-no">&#x6DD;${arNum(a)}</span></span> `;
  }).join('');
  el.replaceChildren(h(`
    <header class="reader-head">
      <a class="icon-btn" href="#/quran" aria-label="${esc(t('back'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="flip"/></svg></a>
      <div><h1>${esc(suraTitle(s))}</h1><small>${esc(suraMeta(s))} · ${esc(t('page'))} ${num(pageOf(sn, 1))}</small></div>
      <span class="star big" aria-hidden="true"><span>${num(sn)}</span></span>
    </header>
    <article class="mushaf" lang="ar" dir="rtl">
      ${sn !== 1 && sn !== 9 ? `<p class="basmala">${esc(Q.suras[0].ayas[0])}</p>` : ''}
      <p class="qflow">${verses}</p>
    </article>
    <a class="btn ghost wide" href="#/waqf">${esc(t('waqf'))}</a>
    ${SIGN[sn] ? `<a class="btn ghost wide" href="${SIGN[sn]}" target="_blank" rel="noopener">${esc(t('signLang'))}</a>` : ''}
    ${canSaveWallpaper() ? `<button class="btn ghost wide" id="wall">${esc(t('wallpaper'))}</button>` : ''}
    <nav class="reader-nav">
      ${sn > 1 ? `<a class="btn ghost" href="#/read/${sn - 1}/1">${esc(t('prevSura'))}</a>` : '<span></span>'}
      ${sn < 114 ? `<a class="btn" href="#/read/${sn + 1}/1">${esc(t('nextSura'))}</a>` : ''}
    </nav>
    <dialog class="sheet" id="ayahSheet" lang="ar"><div id="sheetBody"></div></dialog>
    <div class="toast" id="toast" role="status"></div>`));

  const mark = a => {
    el.querySelectorAll('.ayah.sel').forEach(x => x.classList.remove('sel'));
    el.querySelector(`#a${a}`)?.classList.add('sel');
  };
  const say = msg => {
    const toast = el.querySelector('#toast');
    toast.textContent = msg;
    toast.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => toast.classList.remove('show'), 2200);
  };
  const player = attachPlayer(el, sn, s.ayas.length,
    () => +(el.querySelector('.ayah.sel')?.dataset.a || 1),
    a => {
      if (a) { S.lastRead = { s: sn, a, name: isAr() ? s.name : s.tname, listen: true }; save(); }
      el.querySelectorAll('.ayah.playing').forEach(x => x.classList.remove('playing'));
      const v = a && el.querySelector(`#a${a}`);
      if (v) { v.classList.add('playing'); v.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    },
    () => say(t('needInternet')), suraTitle(s));
  // Opened from the Al-Mulk reminder: start the recitation at once (if the system blocks sound without a tap, the play button stays ready).
  if (play === 'play') { history.replaceState(null, '', `#/read/${sn}/${an}`); el.querySelector('.player #pp')?.click(); }

  // Tapping an ayah opens the choices: tafsir, put it on the home screen, a wallpaper picture, save my place here.
  const sheet = el.querySelector('#ayahSheet'), sb = el.querySelector('#sheetBody');
  const ref = a => `${suraTitle(s)} · ${t('ayah')} ${num(a)}`;
  let req = 0;   // bumps on every sheet change, so a slow tafsir load can't overwrite a newer view
  const menu = a => {
    req++;
    const p = S.pinnedVerse, b = S.bookmark;
    const pinned = p && p.s === sn && p.a === a, marked = b && b.s === sn && b.a === a;
    sb.innerHTML = `<h2>${esc(ref(a))}</h2>
      <div class="card list">
        <button class="row" data-do="tafsir"><span class="row-main"><b class="ui">${esc(t('tafsir'))}</b></span></button>
        <button class="row" data-do="pin"><span class="row-main"><b class="ui">${esc(t(pinned ? 'unpinShort' : 'pinShort'))}</b></span></button>
        ${canSaveWallpaper() ? `<button class="row" data-do="pic"><span class="row-main"><b class="ui">${esc(t('picShort'))}</b></span></button>` : ''}
        <button class="row" data-do="mark"><span class="row-main"><b class="ui">${esc(t(marked ? 'unbookmark' : 'bookmark'))}</b></span></button>
      </div>
      <button class="btn ghost" data-do="close">${esc(t('close'))}</button>`;
    sb.dataset.a = a;
  };
  const tafsir = async a => {
    const my = ++req;
    sb.innerHTML = `<h2>${esc(ref(a))}</h2><p class="loading">…</p>`;
    let html;
    try {
      const row = (await loadTafsir()).suras[sn - 1];
      const from = typeof row[a - 1] === 'number' ? row[a - 1] : a;
      let to = from; while (typeof row[to] === 'number') to++;      // last ayah of the group
      html = `${to > from ? `<p class="tf-group">${esc(t('tafsirOf'))} ${num(from)}–${num(to)}</p>` : ''}
        <p class="tf-ayah" dir="rtl">${s.ayas.slice(from - 1, to).map((x, i) => `${esc(x)} <span class="ayah-no">&#x6DD;${arNum(from + i)}</span>`).join(' ')}</p>
        <p class="tf-text" dir="rtl">${tafsirHTML(row[from - 1])}</p>`;
    } catch { html = `<p>${esc(t('tafsirFail'))}</p>`; }
    if (sheet.open && my === req)
      sb.innerHTML = `<h2>${esc(t('tafsir'))} · ${esc(ref(a))}</h2><div class="tf">${html}</div>
        <div class="tf-btns"><button class="btn ghost" data-do="menu">${esc(t('back'))}</button><button class="btn ghost" data-do="close">${esc(t('close'))}</button></div>`;
  };
  // Picture of one verse for the phone wallpaper (from the ayah menu or the button under the page).
  const makePic = async (a, b) => {
    b.disabled = true;
    try {
      const blob = await verseWallpaper({ text: s.ayas[a - 1], ref: `سورة ${s.name}، الآية ${arNum(a)}` });
      if (!blob) return say(t('wallTooLong'));
      const r = await saveWallpaper(blob, `salati-${sn}-${a}.png`);
      if (r !== 'cancelled') say(t(r === 'downloaded' ? 'wallSaved' : 'wallShared'));
    } catch { say(t('wallFailed')); } finally { b.disabled = false; }
  };
  sb.addEventListener('click', e => {
    const d = e.target.closest('[data-do]')?.dataset.do, a = +sb.dataset.a; if (!d) return;
    if (d === 'close') return sheet.close();
    if (d === 'menu') return menu(a);
    if (d === 'tafsir') return tafsir(a);
    if (d === 'pic') return makePic(a, e.target.closest('[data-do]')).then(() => sheet.close());
    if (d === 'pin') {
      const p = S.pinnedVerse, on = !(p && p.s === sn && p.a === a);
      S.pinnedVerse = on ? { s: sn, a, text: s.ayas[a - 1], name: s.name } : null;
      save(); pushNative(); sheet.close(); say(t(on ? 'pinnedDone' : 'unpinVerse'));
    }
    if (d === 'mark') {
      const b = S.bookmark, on = !(b && b.s === sn && b.a === a);
      S.bookmark = on ? { s: sn, a, name: isAr() ? s.name : s.tname } : null;
      if (on) S.lastRead = { s: sn, a, name: S.bookmark.name };
      save();
      el.querySelectorAll('.ayah.bm').forEach(x => x.classList.remove('bm'));
      if (on) el.querySelector(`#a${a}`)?.classList.add('bm');
      sheet.close(); say(t(on ? 'bookmarkDone' : 'bookmarkOff'));
    }
  });
  const open = v => { const a = +v.dataset.a; mark(a); player.jump(a); menu(a); sheet.showModal(); };
  el.querySelector('.qflow').addEventListener('click', e => { const v = e.target.closest('.ayah'); if (v) open(v); });
  el.querySelector('.qflow').addEventListener('keydown', e => { const v = e.target.closest('.ayah'); if (v && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(v); } });
  sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });   // tap outside closes
  const selA = () => +(el.querySelector('.ayah.sel')?.dataset.a || an);
  const wall = el.querySelector('#wall');
  if (wall) wall.onclick = e => makePic(selA(), e.currentTarget);
  if (an > 1) requestAnimationFrame(() => { const v = el.querySelector(`#a${an}`); v?.scrollIntoView({ block: 'center' }); v?.classList.add('sel'); });
  if (!S.lastRead || S.lastRead.s !== sn || an > 1) { S.lastRead = { s: sn, a: an, name: isAr() ? s.name : s.tname }; save(); }
  return player.stop;
}
