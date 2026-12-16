// Azkar, duaa for the sick, and ruqya.
import { S, save, t, esc, num, arNum, isAr, h, haptic, todayKey } from './state.js';
import { loadQuran, norm } from './quran.js';
import { RECITERS, BASMALA_IN_V1, SURA_FILE, timing, timingNow, url } from './recite.js';
import { isDown } from './offline.js';
import { IC } from './prayer.js';
const ic = svg => `<span class="tile-ic" aria-hidden="true"><svg viewBox="0 0 24 24">${svg}</svg></span>`;

let Z;
const loadAzkar = async () => (Z ||= await (await fetch('data/azkar.json')).json());
const SICK = [49, 51, 124, 34, 35, 53, 48];   // Hisn chapters on illness, pain, worry and hardship
const FEATURED = [[27, 'morningEvening'], [25, 'afterPrayer'], [28, 'sleep']];
// Order and verses from سعيد بن وهف القحطاني، «العلاج بالرقى من الكتاب والسنة» (Al-Fatiha and the end of Al-Baqarah added from the Sunnah).
const RUQYA = [[1, 1, 7], [2, 255, 255], [2, 285, 286], [7, 117, 122], [10, 79, 82], [20, 65, 70], [109, 1, 6], [112, 1, 4], [113, 1, 5], [114, 1, 6]];
const BUNDLED = new Set(['001001', '001002', '001003', '001004', '001005', '001006', '001007', '002255', '002285', '002286',
  '112001', '112002', '112003', '112004', '113001', '113002', '113003', '113004', '113005', '114001', '114002', '114003', '114004', '114005', '114006']);

export async function renderAzkar(el) {
  await loadAzkar();
  el.replaceChildren(h(`
    <header class="page-head rise"><h1>${esc(t('azkar'))}</h1></header>
    <section class="feature-grid rise">
      ${FEATURED.map(([id, k], i) => `<a class="feature f${i}" href="#/azkar/${id}">${ic([IC.sunMoon, IC.mosque, IC.moon][i])}<b>${esc(t(k))}</b><small>${num(Z.chapters.find(c => c.id === id).items.length)} ${esc(t('dhikr'))}</small></a>`).join('')}
      <a class="feature f3" href="#/sick">${ic(IC.hands)}<b>${esc(t('duas'))}</b><small>${esc(t('duasSub'))}</small></a>
      <a class="feature f4" href="#/ruqya">${ic(IC.book)}<b>${esc(t('ruqya'))}</b><small>${esc(t('quran'))}</small></a>
    </section>
    <h2 class="sec-title rise" style="--d:1">${esc(t('allChapters'))}</h2>
    <label class="search rise" style="--d:1"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M16 16l4.5 4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
      <input type="search" placeholder="${esc(t('searchAzkar'))}" aria-label="${esc(t('searchAzkar'))}"></label>
    <div class="card list rise" style="--d:2" id="list"></div>`));
  const list = el.querySelector('#list');
  const draw = q => {
    const cs = q ? Z.chapters.filter(c => norm(c.title).includes(q) || c.items.some(i => norm(i.text).includes(q))) : Z.chapters;
    list.innerHTML = cs.map(c => `<a class="row" href="#/azkar/${c.id}"><span class="row-main"><b>${esc(c.title)}</b><small>${num(c.items.length)}</small></span><span class="chev" aria-hidden="true">‹</span></a>`).join('') || `<p class="list-note">${esc(t('noResults'))}</p>`;
  };
  draw('');
  el.querySelector('input').oninput = e => draw(norm(e.target.value));
}

let zAudio, zBtn;
const zUrl = id => `https://www.hisnmuslim.com/audio/ar/${id}.mp3`;
const ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';
const ICON_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>';
function setZBtn(b, on) { if (!b) return; b.innerHTML = on ? ICON_PAUSE : ICON_PLAY; b.classList.toggle('on', on); b.setAttribute('aria-label', t(on ? 'stop' : 'listen')); }
export function stopAzkarAudio() { zAudio?.pause(); setZBtn(zBtn, false); zBtn = null; }
function playDhikr(btn, root) {
  if (zBtn === btn) return stopAzkarAudio();
  stopAzkarAudio();
  zAudio ||= new Audio();
  // A whole sura (split out of a Hisn entry) plays from the bundled Alafasy verse files: basmala, then each verse.
  const s = +btn.dataset.sura, n = { 112: 4, 113: 5, 114: 6 }[s];
  const files = s ? ['audio/ruqya/001001.mp3', ...Array.from({ length: n }, (_, i) => `audio/ruqya/${s}${String(i + 1).padStart(3, '0')}.mp3`)] : [zUrl(btn.dataset.audio)];
  let k = 0;
  zAudio.src = files[0]; zBtn = btn; setZBtn(btn, true);
  zAudio.onended = () => { if (++k < files.length && zBtn === btn) { zAudio.src = files[k]; zAudio.play().catch(() => {}); } else stopAzkarAudio(); };
  zAudio.onerror = () => { stopAzkarAudio(); const toast = root.querySelector('#toast'); if (toast) { toast.textContent = t('needInternetAudio'); toast.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => toast.classList.remove('show'), 2400); } };
  zAudio.play().catch(e => { if (e.name !== 'AbortError') zAudio.onerror(); });
}

function counterCards(items, onAllDone) {
  return {
    html: items.map((it, i) => `<article class="dhikr" data-i="${i}" data-left="${it.repeat}" tabindex="0" role="button" aria-label="${esc(t('tapToCount'))}">
      <p class="dtext" lang="ar" dir="rtl">${esc(it.text)}</p>
      <footer><span class="count"><b>${num(it.repeat)}</b> ${esc(it.repeat === 1 ? t('once') : t('times'))}</span><span class="tick" aria-hidden="true">✓</span>${it.audio || it.sura ? `<button class="dplay" ${it.sura ? `data-sura="${it.sura}"` : `data-audio="${it.audio}"`} aria-label="${esc(t('listen'))}">${ICON_PLAY}</button>` : ''}</footer>
    </article>`).join(''),
    wire(root) {
      const prog = root.querySelector('#prog');
      const update = () => {
        const done = root.querySelectorAll('.dhikr.done').length;
        if (prog) prog.textContent = `${num(done)} ${t('of')} ${num(items.length)}`;
        if (done === items.length) onAllDone?.();
      };
      const tap = card => {
        let left = +card.dataset.left; if (left <= 0) return;
        left--; card.dataset.left = left;
        card.querySelector('.count b').textContent = num(left);
        haptic(left === 0);
        if (left === 0) { card.classList.add('done'); const next = card.nextElementSibling; setTimeout(() => next?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 250); update(); }
      };
      root.append(h('<div class="toast" id="toast" role="status"></div>'));
      root.querySelectorAll('.dplay').forEach(b => b.onclick = e => { e.stopPropagation(); playDhikr(b, root); });
      root.querySelectorAll('.dplay').forEach(b => b.onkeydown = e => e.stopPropagation());
      root.querySelectorAll('.dhikr').forEach(c => {
        c.onclick = () => tap(c);
        c.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(c); } };
      });
      root.querySelector('#resetZ')?.addEventListener('click', () => {
        root.querySelectorAll('.dhikr').forEach((c, i) => { c.dataset.left = items[i].repeat; c.classList.remove('done'); c.querySelector('.count b').textContent = num(items[i].repeat); });
        update();
      });
      update();
    }
  };
}

const head = (title, sub) => `<header class="reader-head">
  <a class="icon-btn" href="#/azkar" aria-label="${esc(t('back'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="flip"/></svg></a>
  <div><h1>${esc(title)}</h1><small id="prog">${esc(sub || '')}</small></div>
  <button class="btn ghost small" id="resetZ">${esc(t('reset'))}</button></header>`;

export async function renderChapter(el, id) {
  await loadAzkar();
  const c = Z.chapters.find(x => x.id === +id) || Z.chapters[0];
  const cards = counterCards(c.items, c.id === 27 ? () => {
    const g = (S.goals[todayKey()] ||= {}); g[new Date().getHours() < 12 ? 'azkarAM' : 'azkarPM'] = true; save();
  } : null);
  el.replaceChildren(h(`${head(c.title)}<p class="hint">${esc(t('tapToCount'))}</p><div class="dlist">${cards.html}</div><p class="source">${esc(Z.source)}</p>`));
  cards.wire(el);
  return stopAzkarAudio;
}

export async function renderSick(el) {
  await loadAzkar();
  const chs = SICK.map(id => Z.chapters.find(c => c.id === id)).filter(Boolean);
  const items = chs.flatMap(c => c.items.map(i => ({ ...i, ch: c.title })));
  const cards = counterCards(items);
  let html = cards.html;
  html = html.replace(/<article class="dhikr" data-i="(\d+)"/g, (m, i) => {
    const it = items[+i], prev = items[+i - 1];
    return (!prev || prev.ch !== it.ch ? `<h2 class="ch-head">${esc(it.ch)}</h2>` : '') + m;
  });
  el.replaceChildren(h(`${head(t('sickDuaa'))}<a class="btn wide" href="#/sickprayer">${esc(t('sickPrayer'))}</a><div class="dlist">${html}</div><p class="source">${esc(Z.source)}</p>`));
  cards.wire(el);
  return stopAzkarAudio;
}

export async function renderRuqya(el) {
  const Q = await loadQuran();
  const basmala = Q.suras[0].ayas[0];
  if (!RECITERS.some(r => r[0] === S.reciter)) S.reciter = RECITERS[0][0];
  el.replaceChildren(h(`${head(t('ruqya'), t('ruqyaNote'))}
    <div class="player" role="region" aria-label="${esc(t('recitation'))}">
      <button class="play-btn" id="pp" aria-label="${esc(t('play'))}">${ICON_PLAY}</button>
      <select id="rec" aria-label="${esc(t('reciter'))}">${RECITERS.map(([id, ar, en]) => `<option value="${id}" ${S.reciter === id ? 'selected' : ''}>${esc(isAr() ? ar : en)}</option>`).join('')}</select>
    </div>
    <article class="mushaf ruqya" lang="ar" dir="rtl">
      ${RUQYA.map(([s, a, b]) => {
        const sura = Q.suras[s - 1];
        const whole = a === 1 && b === sura.ayas.length;
        const verses = sura.ayas.slice(a - 1, b).map((v, i) => `<span class="ayah" data-k="${s}:${a + i}">${esc(v)} <span class="ayah-no">${arNum(a + i)}</span></span>`).join(' ');
        return `<section><h2 class="ch-head">${esc(isAr() ? `سورة ${sura.name}` : sura.tname)} <small>${whole ? '' : `${num(a)}${b > a ? `–${num(b)}` : ''}`}</small></h2>
          ${whole && s !== 1 ? `<p class="basmala sm">${esc(basmala)}</p>` : ''}<p class="qflow">${verses}</p></section>`;
      }).join('')}
      <a class="btn ghost wide" href="#/sick">${esc(t('sickDuaa'))}</a>
    </article><p class="source">${esc(Q.source)}</p>`));
  el.querySelector('#resetZ').remove();
  el.append(h('<div class="toast" id="toast" role="status"></div>'));

  const local = f => (S.reciter === 'Alafasy_128kbps' || !navigator.onLine) && BUNDLED.has(f) && !isDown(S.reciter, +f.slice(0, 3));
  const sura = () => !!SURA_FILE[S.reciter];
  const ownBasmala = () => sura() || BASMALA_IN_V1.has(S.reciter);
  const queue = () => RUQYA.flatMap(([s, a, b]) => [...(a === 1 && s !== 1 && b === Q.suras[s - 1].ayas.length && !ownBasmala() ? [[1, 1, null]] : []),
    ...Array.from({ length: b - a + 1 }, (_, i) => [s, a + i, `${s}:${a + i}`])]);
  const pad = n => String(n).padStart(3, '0');
  const audio = new Audio(), pp = el.querySelector('#pp'), bar = el.querySelector('.player');
  let i = 0, on = false, endAt = 0;
  const mark = k => { el.querySelectorAll('.ayah.playing').forEach(x => x.classList.remove('playing')); const v = k && el.querySelector(`[data-k="${k}"]`); if (v) { v.classList.add('playing'); v.scrollIntoView({ block: 'center', behavior: 'smooth' }); } };
  const setBtn = () => { pp.innerHTML = on ? ICON_PAUSE : ICON_PLAY; pp.setAttribute('aria-label', t(on ? 'stop' : 'play')); bar.classList.toggle('on', on); };
  const stop = () => { on = false; audio.pause(); setBtn(); };
  timing().catch(() => {});
  let playToken = 0;
  const play = () => {
    const token = ++playToken;
    const q = queue(); if (i >= q.length) i = 0;
    const [s, a, k] = q[i];
    const f = `${pad(s)}${pad(a)}`;
    mark(k); endAt = 0;
    if (sura() && !local(f)) {
      const u = url(S.reciter, s, a);
      if (audio.src !== u) audio.src = u;
      const setPosition = ms => {
        if (!on || token !== playToken) return;
        const st = ms[s], at = a === 1 ? 0 : st[a - 1] / 1000;
        endAt = st[a] / 1000;
        if (audio.readyState >= 1) audio.currentTime = at;
        else audio.addEventListener('loadedmetadata', () => { if (on && token === playToken) audio.currentTime = at; }, { once: true });
      };
      const loaded = timingNow();
      if (loaded) setPosition(loaded);
      audio.play().catch(e => { if (e.name !== 'AbortError') audio.onerror(); });
      if (!loaded) timing().then(setPosition).catch(() => audio.onerror());
      return;
    } else audio.src = local(f) ? `audio/ruqya/${f}.mp3` : url(S.reciter, s, a);
    audio.play().catch(e => { if (e.name !== 'AbortError') audio.onerror(); });
  };
  audio.ontimeupdate = () => { if (on && endAt && audio.currentTime >= endAt) { endAt = 0; audio.onended(); } };
  audio.onended = () => { if (++i < queue().length) play(); else { i = 0; mark(null); stop(); } };
  audio.onerror = () => { stop(); const toast = el.querySelector('#toast'); toast.textContent = t('needInternetAudio'); toast.classList.add('show'); setTimeout(() => toast.classList.remove('show'), 2400); };
  pp.onclick = () => { if (on) return stop(); on = true; setBtn(); play(); };
  el.querySelector('#rec').onchange = e => { S.reciter = e.target.value; save(); if (on) play(); };
  el.querySelectorAll('.ayah[data-k]').forEach(v => v.onclick = () => { i = queue().findIndex(q => q[2] === v.dataset.k); on = true; setBtn(); play(); });
  return () => { stop(); audio.removeAttribute('src'); };
}
