// رموز الوقف في مصحف المدينة النبوية. The sign names are word for word from the mushaf's appendix «التعريف بهذا المصحف الشريف»,
// as quoted in «اللآلئ الذهبية في شرح المقدمة الجزرية» (thahabi.org book 27897 p.52) and «فقه قراءة القرآن» (shamela.ws book 38007 p.48).
// Sakt places for Hafs from the same page. Example verses come from data/quran.json (Tanzil Uthmani), so they match the reader.
import { t, esc, h, isAr, arNum } from './state.js';
import { loadQuran } from './quran.js';

const SIGNS = [
  { c: '\u06D8', n: 'مـ', ar: 'علامة الوقف اللازم.', why: 'يلزم الوقف هنا، لأن وصل الكلمة بما بعدها يوهم معنى غير مراد.', en: 'Required stop: joining here would suggest a wrong meaning.', ex: [[10, 65]] },
  { c: '\u06D9', n: 'لا', ar: 'علامة الوقف الممنوع.', why: 'لا يوقف هنا، لأن الكلام متصل بما بعده.', en: 'Do not stop: the words are tied to what follows.', ex: [[16, 32]] },
  { c: '\u06DA', n: 'ج', ar: 'علامة الوقف الجائز جوازًا مستوي الطرفين.', why: 'يجوز الوقف ويجوز الوصل، ولا يفضل أحدهما على الآخر.', en: 'Stopping and joining are equally fine.', ex: [[18, 13]] },
  { c: '\u06D6', n: 'صلى', ar: 'علامة الوقف الجائز مع كون الوصل أولى.', why: 'يجوز الوقف، والوصل أفضل.', en: 'You may stop, but joining is better.', ex: [[20, 46]] },
  { c: '\u06D7', n: 'قلى', ar: 'علامة الوقف الجائز مع كون الوقف أولى.', why: 'يجوز الوصل، والوقف أفضل.', en: 'You may join, but stopping is better.', ex: [[13, 11]] },
  { c: '\u06DB', n: 'ۛ ۛ', ar: 'علامة تعانق الوقف، بحيث إذا وقف على أحد الموضعين لا يصح الوقف على الآخر.', why: 'تأتي النقاط الثلاث مرتين متقاربتين: قف عند إحداهما فقط.', en: 'Paired dots: stop at one of the two places, not both.', ex: [[2, 2]] },
  { c: '\u06DC', n: 'س', ar: 'علامة السكت.', why: 'سكتة يسيرة بلا تنفس مقدارها حركتان، وهي واجبة لحفص في أربعة مواضع:', en: 'A brief pause without taking a breath. Hafs pauses here in four places:', ex: [[18, 1], [36, 52], [75, 27], [83, 14]] },
];

export async function renderWaqf(el) {
  const Q = await loadQuran();
  const verse = (c, [s, a]) => {
    const marked = esc(Q.suras[s - 1].ayas[a - 1]).split(c).join(`<span class="wsig">${c}</span>`);
    return `<p class="wex">﴿${marked}﴾ <small>[${esc(Q.suras[s - 1].name)}: ${arNum(a)}]</small></p>`;
  };
  el.replaceChildren(h(`<header class="reader-head">
      <a class="icon-btn" href="#/more" aria-label="${esc(t('back'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="flip"/></svg></a>
      <div><h1>${esc(t('waqf'))}</h1><small>${esc(isAr() ? 'كما في مصحف المدينة النبوية' : 'As printed in the Madinah mushaf')}</small></div></header>
    ${SIGNS.map(g => `<article class="guide waqf" lang="ar" dir="rtl">
      <h2 class="ch-head"><span class="wbig">${esc(g.n)}</span> ${esc(g.ar)}</h2>
      <p>${esc(g.why)}</p>${isAr() ? '' : `<p class="muted" lang="en" dir="ltr">${esc(g.en)}</p>`}
      ${g.ex.map(x => verse(g.c, x)).join('')}
    </article>`).join('')}`));
}
