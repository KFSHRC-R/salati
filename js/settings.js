// Settings and About.
import { S, save, t, esc, num, isAr, h, native, platform, BACKGROUNDS, SOUNDS, CITIES, REMINDERS, placeName } from './state.js';
import { reschedule, notifStatus, askNotif, testNotif, exactAlarmStatus, openExactAlarmSettings } from './notify.js';
import { applyLook, locate, useKfsh, useCity } from './app.js';
import { prayerName } from './prayer.js';
import { RECITERS } from './recite.js';
import { canDownload, anyDown, removeReciter } from './offline.js';

const seg = (name, val, opts) => `<div class="seg small" role="radiogroup">${opts.map(([v, label]) =>
  `<button role="radio" data-set="${name}" data-v="${v}" aria-checked="${val === v}">${esc(label)}</button>`).join('')}</div>`;

let preview;
export async function renderSettings(el) {
  const st = await notifStatus();
  const exact = await exactAlarmStatus();
  const back = `<a class="icon-btn" href="#/more" aria-label="${esc(t('back'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="flip"/></svg></a>`;
  el.replaceChildren(h(`
    <header class="reader-head">${back}<div><h1>${esc(t('settings'))}</h1></div></header>

    <h2 class="sec-title">${esc(t('display'))}</h2>
    <section class="card pad set">
      <div class="set-row"><span>${esc(t('language'))}</span>${seg('lang', S.lang, [['ar', 'العربية'], ['en', 'English']])}</div>
      <div class="set-row"><span>${esc(t('theme'))}</span>${seg('theme', S.theme, [['light', t('light')], ['dark', t('dark')], ['auto', t('auto')]])}</div>
      <div class="set-block"><span>${esc(t('background'))}</span>
        <div class="swatches">${Object.entries(BACKGROUNDS).map(([k, b]) => `<button class="swatch" data-bg="${k}" style="--sw:${b.light};--sw-d:${b.dark}" aria-pressed="${S.bg === k}"><i></i><small>${esc((document.documentElement.dataset.theme === 'dark' && b.darkAr) ? (isAr() ? b.darkAr : b.darkEn) : (isAr() ? b.ar : b.en))}</small></button>`).join('')}</div></div>
      <div class="set-block"><span>${esc(t('textSize'))} · <b id="pct">${num(Math.round(S.scale * 100))}%</b></span>
        <div class="size-row"><button class="icon-btn txt" id="smaller" aria-label="A-">A−</button>
          <input type="range" id="scale" min="0.85" max="1.6" step="0.05" value="${S.scale}" aria-label="${esc(t('textSize'))}">
          <button class="icon-btn txt big" id="bigger" aria-label="A+">A+</button></div>
        <p class="preview">${esc(t('preview'))}</p></div>
    </section>

    <h2 class="sec-title">${esc(t('location'))}</h2>
    <section class="card pad set">
      <p><b>${esc(placeName())}</b> <span class="muted small" dir="ltr">${S.loc.lat.toFixed(4)}, ${S.loc.lng.toFixed(4)}</span></p>
      <button class="btn wide" id="gps">${esc(t('useGps'))}</button>
      ${S.locAuto ? `<p class="muted small">${esc(t('autoLoc'))}</p>` : ''}
      <div class="set-row"><span>${esc(t('orCity'))}</span>
        <select id="city" aria-label="${esc(t('orCity'))}"><option value="" ${S.locAuto ? 'selected' : ''}>—</option><option value="kfsh" ${!S.locAuto && S.loc.mode === 'kfsh' ? 'selected' : ''}>${esc(t('kfshRiyadh'))}</option>${CITIES.map(c => `<option value="${c[0]}" ${!S.locAuto && S.loc.city === c[0] ? 'selected' : ''}>${esc(isAr() ? c[1] : c[2])}</option>`).join('')}</select></div>
      <p class="muted small" id="locMsg" role="status"></p>
    </section>

    <h2 class="sec-title">${esc(t('notifications'))}</h2>
    <section class="card pad set">
      <p class="muted small">${esc(t('manageNote'))}</p>
      ${st === 'granted' ? `<p class="ok">✓ ${esc(t('notifOn'))}</p>` : st === 'denied' ? `<p class="warn">${esc(t('notifBlocked'))}</p>` : `<button class="btn wide" id="ask">${esc(t('enableNotif'))}</button>`}
      ${exact === 'denied' ? `<div class="set-row"><span class="small">${esc(t('exactAlarm'))}</span><button class="btn small" id="exact">${esc(t('allow'))}</button></div>` : ''}
      <h3 class="set-sub">${esc(t('adhanAlerts'))}</h3>
      <div class="toggles">${['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'].map(k => `<label class="toggle"><span>${esc(prayerName(k, new Date(2024, 0, 1)))}</span><input type="checkbox" data-n="${k}" ${S.notify[k] ? 'checked' : ''}><i aria-hidden="true"></i></label>`).join('')}</div>
      <div class="set-block"><span>${esc(t('adhanSound'))}</span>
        <div class="sound-row"><select id="sound" aria-label="${esc(t('adhanSound'))}">${[...SOUNDS, 'default'].map(v => `<option value="${v}" ${S.sound === v ? 'selected' : ''}>${esc(t(v === 'default' ? 'defaultTone' : v))}</option>`).join('')}</select>
        <button class="btn ghost small" id="play" ${S.sound === 'default' ? 'disabled' : ''}>${esc(t('play'))}</button></div></div>
      <div class="set-row"><span>${esc(t('beforeAlert'))}</span>
        <select id="before">${[0, 5, 10, 15, 20, 30].map(m => `<option value="${m}" ${S.before === m ? 'selected' : ''}>${m ? `${num(m)} ${t('min')}` : t('off')}</option>`).join('')}</select></div>
      <h3 class="set-sub">${esc(t('remindersTitle'))}</h3>
      ${REMINDERS.map(k => `<label class="toggle"><span class="small">${esc(t(k))}</span><input type="checkbox" data-r="${k}" ${S[k] ? 'checked' : ''}><i aria-hidden="true"></i></label>`).join('')}
      <button class="btn ghost wide" id="allRem">${esc(t(REMINDERS.some(k => S[k]) ? 'allOff' : 'allOn'))}</button>
      <button class="btn ghost wide" id="test">${esc(t('testNotif'))}</button>
      ${native ? '' : `<p class="muted small">${esc(t('webNotifNote'))}</p>`}
      <div class="toast" id="toast" role="status"></div>
    </section>
    ${canDownload ? `<h2 class="sec-title">${esc(t('downloads'))}</h2><section class="card pad set" id="dls">${
      RECITERS.filter(([id]) => anyDown(id)).map(([id, ar, en]) => `<div class="set-row"><span>${esc(isAr() ? ar : en)} <small class="muted">(${num(S.dl[id].length)} ${esc(t('surasN'))})</small></span>
        <button class="btn ghost small" data-rm="${id}">${esc(t('remove'))}</button></div>`).join('') || `<p class="muted small">${esc(t('noDownloads'))}</p>`}</section>` : ''}
    <a class="btn ghost wide" href="#/about">${esc(t('about'))}</a>`));
  el.querySelectorAll('[data-rm]').forEach(b => b.onclick = async () => { b.disabled = true; await removeReciter(b.dataset.rm); renderSettings(el); });

  el.querySelectorAll('[data-set]').forEach(b => b.onclick = () => {
    S[b.dataset.set] = b.dataset.v; save();
    if (b.dataset.set === 'lang') reschedule();
    applyLook(); renderSettings(el);
  });
  el.querySelectorAll('.swatch').forEach(b => b.onclick = () => { S.bg = b.dataset.bg; save(); applyLook(); el.querySelectorAll('.swatch').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  const range = el.querySelector('#scale');
  const setScale = v => {
    S.scale = Math.round(Math.min(1.6, Math.max(0.85, v)) * 100) / 100; save(); applyLook();
    range.value = S.scale; el.querySelector('#pct').textContent = `${num(Math.round(S.scale * 100))}%`;
  };
  range.oninput = () => setScale(+range.value);
  el.querySelector('#smaller').onclick = () => setScale(S.scale - 0.05);
  el.querySelector('#bigger').onclick = () => setScale(S.scale + 0.05);

  const msg = el.querySelector('#locMsg');
  el.querySelector('#gps').onclick = async () => { msg.textContent = t('locating'); const ok = await locate(true); msg.textContent = ok ? '' : t('gpsFail'); renderSettings(el); };
  el.querySelector('#city').onchange = e => { const v = e.target.value; if (!v) return; v === 'kfsh' ? useKfsh() : useCity(v); renderSettings(el); };

  el.querySelector('#ask')?.addEventListener('click', async () => { await askNotif(); renderSettings(el); });
  el.querySelector('#exact')?.addEventListener('click', openExactAlarmSettings);
  el.querySelectorAll('[data-n]').forEach(c => c.onchange = () => { S.notify[c.dataset.n] = c.checked; save(); reschedule(); });
  el.querySelector('#sound').onchange = e => { S.sound = e.target.value; save(); preview?.pause(); reschedule(); renderSettings(el); };
  el.querySelector('#before').onchange = e => { S.before = +e.target.value; save(); reschedule(); };
  el.querySelectorAll('[data-r]').forEach(c => c.onchange = () => { S[c.dataset.r] = c.checked; save(); reschedule(); el.querySelector('#allRem').textContent = t(REMINDERS.some(k => S[k]) ? 'allOff' : 'allOn'); });
  el.querySelector('#allRem').onclick = () => { const on = !REMINDERS.some(k => S[k]); REMINDERS.forEach(k => S[k] = on); save(); reschedule(); renderSettings(el); };
  el.querySelector('#test').onclick = async () => {
    const toast = el.querySelector('#toast');
    toast.textContent = t((await testNotif()) ? 'testSent' : 'notifBlocked');
    toast.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => toast.classList.remove('show'), 2500);
  };
  const play = el.querySelector('#play');
  play.onclick = () => {
    if (preview && !preview.paused) { preview.pause(); play.textContent = t('play'); return; }
    preview = new Audio(`audio/${S.sound}.mp3`); preview.play().catch(() => {});
    play.textContent = t('stop'); preview.onended = () => (play.textContent = t('play'));
  };
  return () => preview?.pause();
}

export function renderAbout(el) {
  const back = `<a class="icon-btn" href="#/settings" aria-label="${esc(t('back'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="flip"/></svg></a>`;
  const ar = isAr();
  const rows = ar ? [
    ['مواقيت الصلاة', 'تقويم أم القرى: الفجر عند 18.5 درجة، والعشاء بعد المغرب بـ90 دقيقة (120 دقيقة في رمضان). الحساب بمكتبة adhan المفتوحة المصدر.'],
    ['نص القرآن الكريم', 'نص المصحف العثماني من مشروع تنزيل (tanzil.net)، منقول كما هو دون أي تعديل، وخط Amiri Quran.'],
    ['التفسير', 'التفسير الميسر، تأليف نخبة من العلماء، إصدار مجمع الملك فهد لطباعة المصحف الشريف (النص من Quran.com).'],
    ['الأذكار والأدعية', 'كتاب حصن المسلم للشيخ سعيد بن علي بن وهف القحطاني، من الموقع الرسمي hisnmuslim.com. الآيات داخل الأذكار مأخوذة من نص المصحف أعلاه، وعدد التكرار مطابق لما ذكره الكتاب في نص كل ذكر.'],
    ['الأذان', 'من ويكيميديا كومنز: أذان مكة (المسجد الحرام، Seyfula Islam، CC BY 3.0)، أذان المدينة (المسجد النبوي، ejaz215 عبر freesound، CC BY 3.0)، أذان 1 (CC0)، أذان 2 صباح فخري (ملك عام)، أذان 3 (Atcovi، CC0).'],
    ['تلاوة القرآن', 'التلاوات صوتيات آية بآية من موقع everyayah.com، وتلاوة ماهر المعيقلي من mp3quran.net، تُشغَّل عبر الإنترنت عند الضغط على تشغيل، ويمكن حفظ أي سورة على الجهاز للاستماع دون إنترنت.'],
    ['صوت الأذكار', 'التسجيلات الرسمية لكتاب «حصن المسلم» من موقع hisnmuslim.com، تُشغَّل عبر الإنترنت. سور الإخلاص والفلق والناس بصوت مشاري العفاسي، محفوظة في التطبيق.'],
    ['صورة الكعبة', 'تصوير Richard Mortel، ويكيميديا كومنز، برخصة CC BY 2.0.'],
    ['صيام المريض', '«مجالس شهر رمضان» للشيخ محمد بن صالح العثيمين (دار الثريا، الرياض، الطبعة الثانية ١٤٢٤هـ)، عن المكتبة الشاملة، منقول كما هو.'],
    ['قصص الأنبياء', '«قصص الأنبياء» للحافظ ابن كثير (ت ٧٧٤هـ)، تحقيق د. مصطفى عبد الواحد، القاهرة ١٣٨٨هـ، عن المكتبة الشاملة.'],
    ['حديث اليوم', 'من «موسوعة الأحاديث النبوية المترجمة» (hadeethenc.com)، من قسم الفضائل والآداب، ولا يُختار إلا ما حكمت عليه الموسوعة بالصحة ورواه البخاري ومسلم كلاهما (متفق عليه). النص منقول كما هو.'],
    ['الهوية', 'شعار وخط 29LT Bukra حسب الدليل الإرشادي لمستشفى الملك فيصل التخصصي ومركز الأبحاث.'],
    ['الخصوصية', 'كل البيانات (الإعدادات، الموقع، التقدّم) تُحفظ على جهازك فقط ولا تُرسل لأي جهة. عند تشغيل التلاوة يُطلب الملف الصوتي من everyayah.com أو mp3quran.net دون أي بيانات شخصية.']
  ] : [
    ['Prayer times', 'Umm al-Qura: Fajr at 18.5°, Isha 90 minutes after Maghrib (120 in Ramadan). Calculated with the open-source adhan library.'],
    ['Quran text', 'Uthmani Mushaf text from the Tanzil Project (tanzil.net), copied without any change. Amiri Quran font.'],
    ['Tafsir', 'Tafsir al-Muyassar by a group of scholars, published by the King Fahd Glorious Quran Printing Complex (text from Quran.com).'],
    ['Azkar & duaa', 'Hisn al-Muslim by Sheikh Saeed bin Ali bin Wahf Al-Qahtani, from the official site hisnmuslim.com. Quran verses inside the azkar are taken from the Mushaf text above, and each repeat count matches what the book states in that dhikr.'],
    ['Adhan', 'From Wikimedia Commons: Makkah adhan (Masjid al-Haram, Seyfula Islam, CC BY 3.0), Madinah adhan (Prophet\'s Mosque, ejaz215 via freesound, CC BY 3.0), Adhan 1 (CC0), Adhan 2 by Sabah Fakhri (public domain), Adhan 3 (Atcovi, CC0).'],
    ['Quran recitation', 'Verse-by-verse audio from everyayah.com, and Maher Al-Muaiqly from mp3quran.net, streamed when you press play. Any sura can be saved on the phone to listen offline.'],
    ['Azkar audio', 'Official Hisn al-Muslim recordings from hisnmuslim.com, streamed over the internet. Al-Ikhlas, Al-Falaq and An-Nas are recited by Mishary Alafasy and stored in the app.'],
    ['Kaaba photo', 'Photo by Richard Mortel, Wikimedia Commons, CC BY 2.0.'],
    ['Fasting for the sick', 'Majalis Shahr Ramadan by Sheikh Muhammad ibn Salih Al-Uthaymeen (Dar al-Thurayya, Riyadh, 2nd ed. 1424 AH), from al-Maktaba al-Shamela, copied as-is.'],
    ["Prophets' stories", "Qisas al-Anbiya by Ibn Kathir (d. 774 AH), edited by Dr. Mustafa Abdul-Wahid, Cairo 1968, from al-Maktaba al-Shamela."],
    ['Hadith of the day', 'From the Encyclopedia of Translated Prophetic Hadiths (hadeethenc.com), Virtues and Manners section. Only hadiths the encyclopedia grades authentic and that both al-Bukhari and Muslim narrated (agreed upon). Text copied as-is; English is the encyclopedia\'s translation of the meaning.'],
    ['Brand', 'Logo and 29LT Bukra font from the King Faisal Specialist Hospital & Research Centre brand guideline.'],
    ['Privacy', 'Everything (settings, location, progress) stays on your device. Playing a recitation fetches the audio file from everyayah.com or mp3quran.net; no personal data is sent.']
  ];
  el.replaceChildren(h(`<header class="reader-head">${back}<div><h1>${esc(t('about'))}</h1><small>${esc(t('appName'))} · ${platform}</small></div></header>
    <section class="card list">${rows.map(([a, b]) => `<div class="row"><span class="row-main"><b>${esc(a)}</b><small class="wrap">${esc(b)}</small></span></div>`).join('')}</section>`));
}
