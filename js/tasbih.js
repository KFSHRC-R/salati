// Tasbih: guided dhikr (text, virtue, source, count out of its number) or a free counter.
// Counts by tap (with vibration) or by voice (speech recognition counts each time the dhikr is said).
import { S, save, t, esc, num, h, todayKey, plugin } from './state.js';
import { norm } from './quran.js';

// [text, times, virtue, source, word the voice counter listens for (unvoweled)]
// Muslim 597 (sunnah.com 597a), checked word for word on 2026-12-22, as are the others below.
const SUBHA = 'مَنْ سَبَّحَ اللَّهَ فِي دُبُرِ كُلِّ صَلَاةٍ ثَلَاثًا وَثَلَاثِينَ، وَحَمِدَ اللَّهَ ثَلَاثًا وَثَلَاثِينَ، وَكَبَّرَ اللَّهَ ثَلَاثًا وَثَلَاثِينَ، فَتِلْكَ تِسْعَةٌ وَتِسْعُونَ، وَقَالَ تَمَامَ الْمِائَةِ: لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، غُفِرَتْ خَطَايَاهُ وَإِنْ كَانَتْ مِثْلَ زَبَدِ الْبَحْرِ';
const DHIKR = [
  ['سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', 100, 'مَنْ قَالَ: سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، فِي يَوْمٍ مِائَةَ مَرَّةٍ، حُطَّتْ خَطَايَاهُ، وَإِنْ كَانَتْ مِثْلَ زَبَدِ الْبَحْرِ', 'متفق عليه: البخاري (6405)، مسلم (2691)', 'سبحان'],
  ['سُبْحَانَ اللَّهِ', 33, SUBHA, 'رواه مسلم (597)', 'سبحان'],
  ['الْحَمْدُ لِلَّهِ', 33, SUBHA, 'رواه مسلم (597)', 'الحمد'],
  ['اللَّهُ أَكْبَرُ', 33, SUBHA, 'رواه مسلم (597)', 'اكبر'],
  ['لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ', 100, 'مَنْ قَالَ: لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ، وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، فِي يَوْمٍ مِائَةَ مَرَّةٍ، كَانَتْ لَهُ عَدْلَ عَشْرِ رِقَابٍ، وَكُتِبَتْ لَهُ مِائَةُ حَسَنَةٍ، وَمُحِيَتْ عَنْهُ مِائَةُ سَيِّئَةٍ، وَكَانَتْ لَهُ حِرْزًا مِنَ الشَّيْطَانِ يَوْمَهُ ذَلِكَ حَتَّى يُمْسِيَ، وَلَمْ يَأْتِ أَحَدٌ بِأَفْضَلَ مِمَّا جَاءَ بِهِ، إِلَّا أَحَدٌ عَمِلَ أَكْثَرَ مِنْ ذَلِكَ', 'متفق عليه: البخاري (3293)، مسلم (2691)', 'قدير'],
  ['أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ', 100, 'إِنَّهُ لَيُغَانُ عَلَى قَلْبِي، وَإِنِّي لَأَسْتَغْفِرُ اللَّهَ فِي الْيَوْمِ مِائَةَ مَرَّةٍ', 'رواه مسلم (2702)، وصيغة «أستغفر الله وأتوب إليه» في البخاري (6307)', 'استغفر'],
  ['سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ', 100, 'كَلِمَتَانِ خَفِيفَتَانِ عَلَى اللِّسَانِ، ثَقِيلَتَانِ فِي الْمِيزَانِ، حَبِيبَتَانِ إِلَى الرَّحْمَنِ: سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ', 'متفق عليه: البخاري (6682)، مسلم (2694)، والعدد ١٠٠ هدف للعدّاد وليس في الحديث', 'العظيم'],
  ['سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَلَا إِلَهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ', 100, 'أَحَبُّ الْكَلَامِ إِلَى اللَّهِ أَرْبَعٌ: سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَلَا إِلَهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ، لَا يَضُرُّكَ بِأَيِّهِنَّ بَدَأْتَ', 'رواه مسلم (2137)، والعدد ١٠٠ هدف للعدّاد وليس في الحديث', 'اكبر'],
  ['لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', 100, 'يَا عَبْدَ اللَّهِ بْنَ قَيْسٍ، أَلَا أَدُلُّكَ عَلَى كَنْزٍ مِنْ كُنُوزِ الْجَنَّةِ؟» فَقُلْتُ: بَلَى يَا رَسُولَ اللَّهِ، قَالَ: «قُلْ: لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', 'متفق عليه: البخاري (4205)، مسلم (2704)، واللفظ لمسلم، والعدد ١٠٠ هدف للعدّاد وليس في الحديث', 'حول'],
  ['اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ', 100, 'مَنْ صَلَّى عَلَيَّ صَلَاةً صَلَّى اللَّهُ عَلَيْهِ بِهَا عَشْرًا', 'رواه مسلم (384)، والعدد ١٠٠ هدف للعدّاد وليس في الحديث', 'محمد'],
  ['لَا إِلَهَ إِلَّا اللَّهُ', 100, 'أَفْضَلُ الذِّكْرِ: لَا إِلَهَ إِلَّا اللَّهُ، وَأَفْضَلُ الدُّعَاءِ: الْحَمْدُ لِلَّهِ', 'رواه الترمذي (3383) وقال: حسن غريب، والعدد ١٠٠ هدف للعدّاد وليس في الحديث', 'الا الله']
];
const FREE_KEY = 'سبحان|الحمد|اكبر|استغفر|الا الله|محمد|حول|قدير';
const countIn = (text, key) => (norm(text).match(new RegExp(key, 'g')) || []).length;

const ICON = {
  gear: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg>',
  mic: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>',
  list: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h9"/></svg>',
  reset: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12a7 7 0 1 0 2-4.9M5 4v3.5h3.5"/></svg>',
  next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" class="flip"/></svg>'
};
const backBtn = `<a class="icon-btn" href="#/more" aria-label="${esc(t('back'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="flip"/></svg></a>`;

// Vibration: a firm tap on every count, a long buzz when the number is reached.
function buzz(done) {
  if (S.tasbih.vibe === false) return;
  const H = plugin('Haptics');
  if (H) (done ? H.vibrate({ duration: 300 }) : H.impact({ style: 'MEDIUM' })).catch(() => {});
  else navigator.vibrate?.(done ? [80, 60, 80] : 18);
}

// ----- Voice: calls onSay(n) with how many new times the key was heard -----
// getKey is read on every result, so changing the dhikr keeps the same listening session.
let stopping = Promise.resolve();
function startVoice(getKey, onSay, onFail) {
  const SR = plugin('SpeechRecognition');
  let on = true, seen = 0, key = getKey(), started = false;
  const heard = text => {
    const k = getKey(), n = countIn(text, k);
    if (k !== key) { key = k; seen = n; return; }   // new dhikr: don't count words said for the old one
    if (n > seen) { onSay(n - seen); seen = n; }
  };
  if (SR) {
    // The plugin restarts are fragile: Android never resolves stop() and ends a session on silence with no
    // 'stopped' event; iOS can reject start() while the old session winds down. So: retry failed starts,
    // and a watchdog restarts listening whenever the plugin says it is no longer listening.
    let fails = 0, pending = null, watch = null, lastGo = 0;
    const go = () => {
      pending = null;
      if (!on) return;
      seen = 0; lastGo = Date.now();
      SR.start({ language: 'ar-SA', partialResults: true, popup: false, maxResults: 1 })
        .then(() => { fails = 0; })
        .catch(() => { if (!on) return; if (++fails >= (started ? 8 : 2)) { stop(); onFail(); } else restart(500); });
    };
    // Wait a little after a session ends: Android sends its final words after 'stopped', and they belong to the old count.
    const restart = (ms = 700) => { if (on && !pending) pending = setTimeout(go, ms); };
    const stop = () => { on = false; clearTimeout(pending); clearInterval(watch); stopping = Promise.race([SR.stop(), new Promise(r => setTimeout(r, 800))]).catch(() => {}).then(() => SR.removeAllListeners()).catch(() => {}); };
    (async () => {
      try {
        await stopping;   // a previous session must finish stopping before a new one starts
        const p = await SR.requestPermissions();
        if (p.speechRecognition !== 'granted' || !(await SR.available()).available) throw 0;
        await SR.removeAllListeners();
        SR.addListener('partialResults', d => { started = true; if (on) heard(d.matches?.[0] || ''); });
        SR.addListener('listeningState', d => { if (d.status === 'started') started = true; if (on && d.status === 'stopped') restart(); }); // keeps listening after a pause
        go();
        watch = setInterval(() => { if (on && !pending && Date.now() - lastGo > 2500) SR.isListening().then(s => { if (!s.listening) restart(); }).catch(() => {}); }, 1500);
      } catch { if (on) { stop(); onFail(); } }
    })();
    return stop;
  }
  const W = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!W) { onFail(); return () => {}; }
  const rec = new W();
  // One utterance per session: Chrome on Android repeats earlier results in continuous mode, which over-counts.
  rec.lang = 'ar-SA'; rec.continuous = false; rec.interimResults = true;
  rec.onresult = e => heard([...e.results].map(r => r[0].transcript).join(' '));
  rec.onerror = e => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { on = false; onFail(); } };
  rec.onend = () => { if (!on) return; seen = 0; try { rec.start(); } catch { setTimeout(() => { if (on) try { rec.start(); } catch { on = false; onFail(); } }, 400); } };
  try { rec.start(); } catch { onFail(); }
  return () => { on = false; rec.abort(); };
}

export function renderTasbih(el) {
  const T = S.tasbih;
  T.mode ||= 'guided'; T.free ||= 0; T.phrase = Math.min(T.phrase || 0, DHIKR.length - 1);
  let stopVoice = null, addNow = () => {};
  const guided = () => T.mode === 'guided';
  const target = () => (guided() ? DHIKR[T.phrase][1] : 0);
  const count = () => (guided() ? T.count : T.free);

  const draw = () => {
    const d = DHIKR[T.phrase], tgt = target();
    el.replaceChildren(h(`
      <header class="reader-head">${backBtn}<div><h1>${esc(t('tasbih'))}</h1><small id="today">${esc(t('todayTotal'))}: ${num(T.days[todayKey()] || 0)}</small></div>
        <button class="icon-btn" id="opts" aria-label="${esc(t('options'))}">${ICON.gear}</button></header>
      <div class="seg" role="tablist">${['guided', 'free'].map(k => `<button role="tab" data-m="${k}" aria-selected="${T.mode === k}">${esc(t(k === 'guided' ? 'tasbihGuided' : 'tasbihFree'))}</button>`).join('')}</div>
      ${guided() ? `<section class="t-dhikr">
        <button class="t-pick" id="pick">${ICON.list}<span>${esc(t('chooseDhikr'))}</span><small>${num(T.phrase + 1)} / ${num(DHIKR.length)}</small></button>
        <p class="t-phrase" lang="ar">${d[0]}</p>
        <details class="t-virtue"><summary>${esc(t('dhikrVirtue'))}</summary><p lang="ar">«${d[2]}»</p><small>${esc(d[3])}</small></details>
      </section>` : `<p class="muted small t-freenote">${esc(t('freeNote'))}</p>`}
      <section class="tasbih">
        <div class="t-actions">
          <button class="t-act" id="reset">${ICON.reset}<span>${esc(t('reset'))}</span></button>
          <button class="t-act" id="mic" aria-pressed="false">${ICON.mic}<span>${esc(t('voiceCount'))}</span></button>
          ${guided() ? `<button class="t-act" id="next">${ICON.next}<span>${esc(t('nextDhikr'))}</span></button>` : ''}
        </div>
        <button class="bead" id="bead" style="--p:${tgt ? count() / tgt * 100 : 0}" aria-label="${esc(guided() ? d[0] : t('tasbihFree'))}">
          <b id="tc">${num(count())}</b><small id="tsub">${tgt ? `${esc(t('of'))} ${num(tgt)}` : ''}${guided() && T.laps ? ` · ${esc(t('lap'))} ${num(T.laps + 1)}` : ''}</small></button>
        <p class="muted small" id="micnote" aria-live="polite"></p>
      </section>
      <dialog class="sheet" id="pickSheet"><h2>${esc(t('chooseDhikr'))}</h2><div class="card list">${DHIKR.map((x, i) => `<button class="row" data-i="${i}" aria-current="${i === T.phrase}"><span class="row-main"><b lang="ar">${x[0]}</b></span><span class="row-side">× ${num(x[1])}</span></button>`).join('')}</div>
        <button class="btn ghost" data-close>${esc(t('close'))}</button></dialog>
      <dialog class="sheet" id="optSheet"><h2>${esc(t('options'))}</h2>
        <label class="toggle"><span>${esc(t('vibrate'))}</span><input type="checkbox" id="vibe" ${T.vibe !== false ? 'checked' : ''}><i aria-hidden="true"></i></label>
        <p class="muted small">${esc(t('voiceHelp'))}</p>
        <button class="btn ghost" data-close>${esc(t('close'))}</button></dialog>`));

    const bead = el.querySelector('#bead'), micBtn = el.querySelector('#mic'), note = el.querySelector('#micnote');
    const add = (n = 1) => {
      for (let k = 0; k < n; k++) {
        T.days[todayKey()] = (T.days[todayKey()] || 0) + 1;
        let done = false;
        if (guided()) { T.count++; if (T.count >= target()) { T.count = 0; T.laps++; done = true; } } else T.free++;
        buzz(done);
      }
      save();
      const tgt = target();
      bead.style.setProperty('--p', tgt ? count() / tgt * 100 : 0);
      el.querySelector('#tc').textContent = num(count());
      el.querySelector('#tsub').textContent = `${tgt ? `${esc(t('of'))} ${num(tgt)}` : ''}${guided() && T.laps ? ` · ${t('lap')} ${num(T.laps + 1)}` : ''}`;
      el.querySelector('#today').textContent = `${t('todayTotal')}: ${num(T.days[todayKey()])}`;
      bead.classList.remove('pulse'); void bead.offsetWidth; bead.classList.add('pulse');
    };
    bead.onclick = () => add();
    addNow = add;
    const voiceOff = () => { stopVoice?.(); stopVoice = null; micBtn.setAttribute('aria-pressed', 'false'); note.textContent = ''; };
    micBtn.onclick = () => {
      if (stopVoice) return voiceOff();
      micBtn.setAttribute('aria-pressed', 'true'); note.textContent = t('voiceListening');
      stopVoice = startVoice(() => (guided() ? DHIKR[T.phrase][4] : FREE_KEY), n => addNow(n), () => { stopVoice = null; el.querySelector('#mic')?.setAttribute('aria-pressed', 'false'); const nt = el.querySelector('#micnote'); if (nt) nt.textContent = t('voiceUnavailable'); });
    };
    if (stopVoice) { micBtn.setAttribute('aria-pressed', 'true'); note.textContent = t('voiceListening'); }   // voice stays on across redraws
    const redraw = draw;
    el.querySelector('#reset').onclick = () => { if (guided()) { T.count = 0; T.laps = 0; } else T.free = 0; save(); redraw(); };
    el.querySelector('#next')?.addEventListener('click', () => { T.phrase = (T.phrase + 1) % DHIKR.length; T.count = 0; T.laps = 0; save(); redraw(); });
    el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { T.mode = b.dataset.m; save(); redraw(); });
    const pick = el.querySelector('#pickSheet'), opt = el.querySelector('#optSheet');
    el.querySelector('#pick')?.addEventListener('click', () => pick.showModal());
    el.querySelector('#opts').onclick = () => opt.showModal();
    el.querySelectorAll('[data-close]').forEach(b => b.onclick = () => b.closest('dialog').close());
    pick.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { T.phrase = +b.dataset.i; T.count = 0; T.laps = 0; save(); pick.close(); redraw(); });
    el.querySelector('#vibe').onchange = e => { T.vibe = e.target.checked; save(); if (T.vibe) buzz(false); };
  };
  draw();
  return () => stopVoice?.();
}
