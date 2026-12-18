// Prophets' stories: the full text of Ibn Kathir's Qisas al-Anbiya (Shamela book 932). Text only, no voice.
import { S, save, t, esc, num, isAr, h } from './state.js';

let IDX;
const loadIndex = async () => (IDX ||= await (await fetch('data/qisas/index.json')).json());
const backBtn = href => `<a class="icon-btn" href="${href}" aria-label="${esc(t('back'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="flip"/></svg></a>`;
const star = n => `<span class="star" aria-hidden="true"><span>${num(n)}</span></span>`;
const minutes = chars => Math.max(1, Math.round(chars / 1200)); // reading Arabic with full vowels: about 1200 letters a minute

export async function renderQisas(el, n) {
  el.replaceChildren(h(`<div class="loading">…</div>`));
  await loadIndex();
  if (n) return reader(el, Math.min(IDX.length, Math.max(1, +n || 1)));
  el.replaceChildren(h(`
    <header class="page-head rise"><h1>${esc(t('qisas'))}</h1></header>
    <p class="list-note rise">${esc(t('qisasNote'))}</p>
    <div class="card list rise" style="--d:1">${IDX.map((c, i) => `<a class="row" href="#/qisas/${i + 1}">${star(i + 1)}
      <span class="row-main"><b>${esc(isAr() ? c.ar : c.en)}</b><small>${esc(t('readMin').replace('%', num(minutes(c.chars))))}${S.qisasPos?.[i + 1] ? ' · ' + esc(t('continueReading')) : ''}</small></span>
      <span class="row-side">${esc(isAr() ? c.en : c.ar)}</span></a>`).join('')}</div>`));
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
`));
  const paras = el.querySelectorAll('.sp');
  const mark = k => { el.querySelector('.sp.playing')?.classList.remove('playing'); paras[k]?.classList.add('playing'); };
  if (i > 0) { mark(i); requestAnimationFrame(() => paras[i]?.scrollIntoView({ block: 'center' })); }
  // Tap a paragraph to keep your place; the list shows "continue reading" and the story opens there next time.
  el.querySelector('.story').addEventListener('click', e => {
    const p = e.target.closest('.sp'); if (!p) return;
    i = +p.dataset.k; S.qisasPos[n] = i; save(); mark(i);
  });
}
