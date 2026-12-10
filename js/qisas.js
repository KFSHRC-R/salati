// Prophets' stories (Ibn Kathir, Qisas al-Anbiya), read aloud by the phone's own Arabic voice.
import { S, save, t, esc, num, isAr, h, plugin } from './state.js';

let IDX;
const loadIndex = async () => (IDX ||= await (await fetch('data/qisas/index.json')).json());
const ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';
const ICON_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>';
const backBtn = href => `<a class="icon-btn" href="${href}" aria-label="${esc(t('back'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="flip"/></svg></a>`;
const star = n => `<span class="star" aria-hidden="true"><span>${num(n)}</span></span>`;
const minutes = chars => Math.max(1, Math.round(chars / 900)); // spoken Arabic with full vowels: about 900 letters a minute

export async function renderQisas(el, n) {
  el.replaceChildren(h(`<div class="loading">…</div>`));
  await loadIndex();
  if (n) return reader(el, Math.min(IDX.length, Math.max(1, +n || 1)));
  el.replaceChildren(h(`
    <header class="page-head rise"><h1>${esc(t('qisas'))}</h1></header>
    <p class="list-note rise">${esc(t('qisasNote'))}</p>
    <div class="card list rise" style="--d:1">${IDX.map((c, i) => `<a class="row" href="#/qisas/${i + 1}">${star(i + 1)}
      <span class="row-main"><b>${esc(isAr() ? c.ar : c.en)}</b><small>${esc(t('listenMin').replace('%', num(minutes(c.chars))))}${S.qisasPos?.[i + 1] ? ' · ' + esc(t('continueReading')) : ''}</small></span>
      <span class="row-side">${esc(isAr() ? c.en : c.ar)}</span></a>`).join('')}</div>`));
}

// ----- Speech: the native plugin on the phone, the browser's own voice on the website -----
const TTS = plugin('TextToSpeech');
const web = !TTS && 'speechSynthesis' in window;
function say(text) {
  if (TTS) return TTS.speak({ text, lang: 'ar-SA', rate: 1, category: 'playback' }).catch(() => {});
  if (!web) return Promise.reject(new Error('no-tts'));
  return new Promise(done => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ar-SA';
    u.voice = speechSynthesis.getVoices().find(v => v.lang.replace('_', '-').startsWith('ar')) || null;
    u.onend = u.onerror = done;
    speechSynthesis.speak(u);
  });
}
const hush = () => { if (TTS) TTS.stop().catch(() => {}); else if (web) speechSynthesis.cancel(); };
async function hasArabic() {
  if (TTS) return (await TTS.isLanguageSupported({ lang: 'ar-SA' }).catch(() => ({ supported: true }))).supported;
  if (!web) return false;
  const v = speechSynthesis.getVoices();
  return !v.length || v.some(x => x.lang.replace('_', '-').startsWith('ar')); // no list yet: let the browser try
}
// Short pieces: some voices stop on very long text, and a pause button should answer at once.
function pieces(s) {
  const out = [];
  for (const part of s.match(/[^.!؟?:؛]+[.!؟?:؛]*/g) || [s]) {
    if (out.length && out[out.length - 1].length + part.length < 220) out[out.length - 1] += part; else out.push(part);
  }
  return out.map(x => x.trim()).filter(Boolean);
}

async function reader(el, n) {
  const c = IDX[n - 1];
  const blocks = await (await fetch(`data/qisas/${n}.json`)).json();
  S.qisasPos ||= {};
  let i = Math.min(S.qisasPos[n] || 0, blocks.length - 1);
  el.replaceChildren(h(`
    <header class="reader-head">${backBtn('#/qisas')}
      <div><h1>${esc(isAr() ? `قصة ${c.ar}` : c.en)}</h1><small>${esc(t('qisasBy'))}</small></div>
      <span class="star big" aria-hidden="true"><span>${num(n)}</span></span>
    </header>
    <article class="story" lang="ar" dir="rtl">${blocks.map((b, k) => b.h
      ? `<h2 class="sp sh" data-k="${k}" tabindex="0">${esc(b.h)}</h2>`
      : `<p class="sp" data-k="${k}" tabindex="0">${esc(b.p)}</p>`).join('')}</article>
    ${n < IDX.length ? `<a class="next-story" href="#/qisas/${n + 1}">${esc(t('nextStory'))}: ${esc(isAr() ? IDX[n].ar : IDX[n].en)}</a>` : ''}
    <div class="player" role="region" aria-label="${esc(t('listen'))}">
      <button class="play-btn" id="pp" aria-label="${esc(t('play'))}">${ICON_PLAY}</button>
      <span class="player-note">${esc(t('phoneVoice'))}</span>
    </div>
    <div class="toast" id="toast" role="status"></div>`));
  const pp = el.querySelector('#pp'), bar = el.querySelector('.player'), paras = el.querySelectorAll('.sp');
  const toast = msg => { const x = el.querySelector('#toast'); x.textContent = msg; x.classList.add('show'); clearTimeout(x._t); x._t = setTimeout(() => x.classList.remove('show'), 3000); };
  let playing = false, run = 0;
  const setBtn = () => { pp.innerHTML = playing ? ICON_PAUSE : ICON_PLAY; pp.setAttribute('aria-label', t(playing ? 'stop' : 'play')); bar.classList.toggle('on', playing); };
  const mark = k => {
    el.querySelector('.sp.playing')?.classList.remove('playing');
    paras[k]?.classList.add('playing');
    paras[k]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  if (i > 0) requestAnimationFrame(() => paras[i]?.scrollIntoView({ block: 'center' }));

  async function play() {
    if (!(await hasArabic())) return toast(t('noArabicVoice'));
    const me = ++run;
    playing = true; setBtn();
    while (me === run && i < blocks.length) {
      mark(i);
      for (const piece of pieces(blocks[i].h || blocks[i].p)) {
        try { await say(piece); } catch { toast(t('noArabicVoice')); stop(); return; }
        if (me !== run) return;
      }
      i++; S.qisasPos[n] = i < blocks.length ? i : 0; save();
    }
    if (me === run) { playing = false; i = 0; setBtn(); }
  }
  function stop() { run++; playing = false; hush(); setBtn(); }
  pp.onclick = () => (playing ? stop() : play());
  el.querySelector('.story').addEventListener('click', e => {
    const p = e.target.closest('.sp'); if (!p) return;
    i = +p.dataset.k; S.qisasPos[n] = i; save();
    if (playing) { stop(); play(); } else mark(i);
  });
  return stop;
}
