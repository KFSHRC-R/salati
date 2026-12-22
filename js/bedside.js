// Bedside mode: one calm screen for a patient in bed. Big next prayer, six big buttons, dims at night.
// While S.bedside is on, the Home tab opens this page; "exit" goes back to the normal home.
import { S, save, t, esc, h, placeName } from './state.js';
import { prayerTimes, prayerName, nextPrayer, fmtTime, countdown, IC } from './prayer.js';

export function renderBedside(el) {
  S.bedside = true; save();
  const lr = S.bookmark || S.lastRead;
  const btn = (href, icon, label) => `<a class="bed-btn" href="${href}"><svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg><span>${esc(label)}</span></a>`;
  const draw = () => {
    const now = new Date(), tt = prayerTimes(now), nx = nextPrayer(now);
    const am = now < tt.dhuhr && now.getHours() >= 3;
    // Night: from an hour after Isha until Fajr, the screen goes darker so it does not keep the patient awake.
    document.body.classList.toggle('bed-night', now >= new Date(+tt.isha + 3600e3) || now < tt.fajr);
    el.replaceChildren(h(`
      <section class="bed">
        <div class="bed-next">
          <small>${esc(t('nextPrayer'))} · ${esc(placeName())}</small>
          <b>${esc(prayerName(nx.key, nx.at))}</b>
          <span class="bed-time">${esc(fmtTime(nx.at))}</span>
          <span class="bed-cd" id="bcd">${esc(countdown(nx.at - now))}</span>
        </div>
        <div class="bed-grid">
          ${btn(lr ? `#/read/${lr.s}/${lr.a}` : '#/read/1/1', IC.book, t('quran'))}
          ${btn('#/azkar/27', am ? IC.sun : IC.moon, t(am ? 'morningAzkar' : 'eveningAzkar'))}
          ${btn('#/tasbih', IC.beads, t('sebha'))}
          ${btn('#/qibla', IC.compass, t('qibla'))}
          ${btn('#/sick', IC.hands, t('duas'))}
          ${btn('#/sickprayer', IC.mosque, t('sickPrayer'))}
        </div>
        <button class="btn ghost wide" id="bedOff">${esc(t('bedsideExit'))}</button>
      </section>`));
    el.querySelector('#bedOff').onclick = () => { S.bedside = false; save(); document.body.classList.remove('bed-night'); location.hash = '#/home'; if (location.hash === '#/home') dispatchEvent(new HashChangeEvent('hashchange')); };
    return nx.key + nx.at.getTime();
  };
  let last = draw();
  const timer = setInterval(() => {
    const now = new Date(), nx = nextPrayer(now);
    if (nx.key + nx.at.getTime() !== last) { last = draw(); return; }
    const cd = el.querySelector('#bcd'); if (cd) cd.textContent = countdown(nx.at - now);
  }, 1000);
  return () => { clearInterval(timer); document.body.classList.remove('bed-night'); };
}
