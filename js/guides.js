// Step-by-step guides. Text is the scholars' own words (data/guides.json, built from shamela.ws books 299, 21818, 8958 and 10756 by
// Ibn Uthaymeen, book 293 by Ibn Baz and book 11811 by Al-Fawzan; Istikhara is al-Bukhari 1162 from sunnah.com), Arabic only. The Fatiha in the prayer guide comes from data/quran.json.
import { t, esc, h, isAr, arNum } from './state.js';
import { loadQuran } from './quran.js';

const BOOK = { wudu: 'رسالة في الوضوء والغسل والصلاة', ghusl: 'رسالة في الوضوء والغسل والصلاة', tayammum: 'رسالة في الوضوء والغسل والصلاة',
  salah: 'رسالة في الوضوء والغسل والصلاة', janaza: 'الدروس المهمة لعامة الأمة', sawm: 'فصول في الصيام والتراويح والزكاة', umrah: 'المنهج لمريد العمرة والحج',
  hajj: 'المنهج لمريد العمرة والحج', safar: 'المنهج لمريد العمرة والحج', sahw: 'رسالة في الوضوء والغسل والصلاة', mayyit: 'الدروس المهمة لعامة الأمة',
  zakat: 'مجالس شهر رمضان', witr: 'مجالس شهر رمضان', jumuah: 'الملخص الفقهي', eid: 'الملخص الفقهي', duha: 'الملخص الفقهي', istikhara: 'صحيح البخاري (1162)' };
const EN = { wudu: 'Wudu', ghusl: 'Ghusl', tayammum: 'Tayammum', salah: 'Prayer', janaza: 'Funeral prayer', sawm: 'Fasting', umrah: 'Umrah',
  hajj: 'Hajj', safar: 'Travel prayer', sahw: 'Forgetfulness', mayyit: 'The deceased', zakat: 'Zakat', witr: 'Witr', jumuah: 'Friday', eid: 'Eid', duha: 'Duha', istikhara: 'Istikhara' };
let G;
const back = href => `<a class="icon-btn" href="${href}" aria-label="${esc(t('back'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="flip"/></svg></a>`;

export async function renderGuides(el, id) {
  G ||= await (await fetch('data/guides.json')).json();
  const g = G.find(x => x.id === id);
  if (!g) {
    el.replaceChildren(h(`<header class="page-head rise"><h1>${esc(t('guides'))}</h1></header>
      <p class="list-note rise">${esc(t('guidesNote'))}</p>
      <div class="card list rise">${G.map(x => `<a class="row" href="#/guides/${x.id}"><span class="row-main"><b>${esc(x.t)}</b><small>${esc(x.by.replace(/ (رحمه|حفظه) الله$/, ''))}</small></span>
        <span class="row-side">${esc(EN[x.id])}</span></a>`).join('')}</div>`));
    return;
  }
  const Q = g.id === 'salah' ? await loadQuran() : null;
  const fatiha = () => Q.suras[0].ayas.map((a, i) => `${esc(a)} <span class="ayah-no">&#x6DD;${arNum(i + 1)}</span>`).join(' ');
  const step = s => typeof s === 'string' ? `<li>${esc(s)}</li>`
    : `<li>${esc(s.pre)} <span class="gq">﴿${fatiha()}﴾</span> ${esc(s.post)}</li>`;
  const list = steps => `<ol class="rules">${steps.map(step).join('')}</ol>`;
  el.replaceChildren(h(`<header class="reader-head">${back('#/guides')}
      <div><h1>${esc(g.t)}</h1><small>${esc(g.by)} · «${esc(BOOK[g.id])}»</small></div></header>
    <article class="guide" lang="ar" dir="rtl">
      ${g.intro ? `<p class="lead">${esc(g.intro)}</p>` : ''}
      ${g.steps ? list(g.steps) : ''}
      ${(g.sections || []).map(s => `${s.h ? `<h2 class="ch-head">${esc(s.h)}</h2>` : ''}${s.steps.length > 1 ? list(s.steps) : `<p>${esc(s.steps[0])}</p>`}`).join('')}
    </article>
    <p class="list-note">${esc(t('guidesNote'))}</p>`));
}
