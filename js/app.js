// App shell: look (theme, background, text size, language), location, routing.
import { S, save, t, esc, KFSH_RIYADH, CITIES, BACKGROUNDS, plugin, native } from './state.js';
import { renderHome } from './prayer.js';
import { renderQuran, renderReader } from './quran.js';
import { renderAzkar, renderChapter, renderSick, renderRuqya } from './azkar.js';
import { renderQibla, renderTasbih, renderGoals, renderCalendar, renderMore, renderQada } from './tools.js';
import { renderSettings, renderAbout } from './settings.js';
import { reschedule } from './notify.js';
import { renderQisas } from './qisas.js';
import { renderSickPrayer } from './sickprayer.js';
import { renderBedside } from './bedside.js';
import { renderSawm } from './sawm.js';
import { renderWaqf } from './waqf.js';
import { renderGuides } from './guides.js';

const darkMQ = matchMedia('(prefers-color-scheme: dark)');

export function applyLook() {
  const root = document.documentElement;
  const dark = S.theme === 'dark' || (S.theme === 'auto' && darkMQ.matches);
  root.dataset.theme = dark ? 'dark' : 'light';
  const bg = (BACKGROUNDS[S.bg] || BACKGROUNDS.paper)[dark ? 'dark' : 'light'];
  root.style.setProperty('--bg', bg);
  root.style.setProperty('--scale', S.scale);
  root.lang = S.lang; root.dir = S.lang === 'en' ? 'ltr' : 'rtl';
  document.querySelector('meta[name=theme-color]').content = bg;
  document.title = t('appName');
  plugin('StatusBar')?.setStyle({ style: dark ? 'DARK' : 'LIGHT' }).catch(() => {});
  drawNav();
}

// ----- Location -----
const setLoc = (loc, auto) => { S.loc = loc; S.locAuto = auto; save(); reschedule(); };
export const useKfsh = () => setLoc({ ...KFSH_RIYADH }, false);
export function useCity(id) { const c = CITIES.find(x => x[0] === id); if (c) setLoc({ lat: c[3], lng: c[4], mode: 'city', city: id }, false); }
// force: the user pressed "use my location". Otherwise a quiet check while locAuto is on (start and each return to the app).
export async function locate(force = false) {
  const opts = { enableHighAccuracy: false, timeout: 12000, maximumAge: 30 * 60000 };
  // On phones use the native plugin: the web view's own geolocation asks a second time and names "localhost".
  const Geo = plugin('Geolocation');
  try {
    const p = Geo ? await Geo.getCurrentPosition(opts)
      : await new Promise((ok, fail) => navigator.geolocation ? navigator.geolocation.getCurrentPosition(ok, fail, opts) : fail());
    const { latitude: lat, longitude: lng } = p.coords;
    const moved = !S.loc || Math.hypot(S.loc.lat - lat, S.loc.lng - lng) > 0.05 || S.loc.mode !== 'gps'; // ~5 km
    if (moved || force) { setLoc({ lat, lng, mode: 'gps' }, true); if (!force && /^#?\/?(home)?$/.test(location.hash)) route(); }   // only home shows times; redrawing the reader would stop the recitation
    return true;
  } catch {
    return false;   // keep the last place: the times stay right if the user has not moved
  }
}

// ----- Navigation -----
const NAV = [
  ['home', '<path d="M4 20V11.5L12 5l8 6.5V20"/><path d="M9.5 20v-4.5a2.5 2.5 0 0 1 5 0V20"/><path d="M15.2 3.6a2.6 2.6 0 1 0 2.4 3.4 2.1 2.1 0 1 1-2.4-3.4z" class="fill"/>'],
  ['quran', '<path d="M4 6.5c3-1.5 5.5-1.5 8 0v13c-2.5-1.5-5-1.5-8 0zM20 6.5c-3-1.5-5.5-1.5-8 0v13c2.5-1.5 5-1.5 8 0z"/>'],
  ['azkar', '<path d="M8.90 14.17A6.2 6.2 0 1 1 16.75 12.79L12 17.2Z" stroke-width="1.1"/><circle cx="8.90" cy="14.17" r="1.3" class="fill"/><circle cx="6.38" cy="11.42" r="1.3" class="fill"/><circle cx="5.89" cy="7.72" r="1.3" class="fill"/><circle cx="7.62" cy="4.42" r="1.3" class="fill"/><circle cx="10.92" cy="2.69" r="1.3" class="fill"/><circle cx="14.62" cy="3.18" r="1.3" class="fill"/><circle cx="17.37" cy="5.70" r="1.3" class="fill"/><circle cx="18.18" cy="9.34" r="1.3" class="fill"/><circle cx="16.75" cy="12.79" r="1.3" class="fill"/><ellipse cx="12" cy="17.7" rx="1.5" ry="1.9" class="fill"/><path d="M12 19.6v1.5M10.3 23l1.7-1.9 1.7 1.9"/>'],
  ['qibla', '<circle cx="12" cy="12" r="8.5"/><path d="M12 6.5l2.2 5.5L12 17.5 9.8 12z" class="fill"/>'],
  ['more', '<rect x="4.5" y="4.5" width="6" height="6" rx="1.8"/><rect x="13.5" y="4.5" width="6" height="6" rx="1.8"/><rect x="4.5" y="13.5" width="6" height="6" rx="1.8"/><rect x="13.5" y="13.5" width="6" height="6" rx="1.8"/>']
];
function drawNav() {
  document.getElementById('nav').innerHTML = NAV.map(([k, ic]) =>
    `<a href="#/${k}" data-k="${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg><span>${esc(t(k))}</span></a>`).join('');
  markNav();
}
const SECTION = { home: 'home', quran: 'quran', read: 'quran', azkar: 'azkar', sick: 'azkar', sickprayer: 'azkar', sawm: 'azkar', ruqya: 'azkar', waqf: 'quran', qibla: 'qibla' };
function markNav() {
  const name = location.hash.replace(/^#\/?/, '').split('/')[0] || 'home';
  const sec = SECTION[name] || 'more';
  document.querySelectorAll('#nav a').forEach(a => a.toggleAttribute('aria-current', a.dataset.k === sec));
}

const ROUTES = {
  home: renderHome, quran: renderQuran, read: renderReader, azkar: (el, id) => (id ? renderChapter(el, id) : renderAzkar(el)),
  sick: renderSick, sickprayer: renderSickPrayer, ruqya: renderRuqya, qibla: renderQibla, more: renderMore, tasbih: renderTasbih, goals: renderGoals, qada: renderQada,
  calendar: renderCalendar, qisas: renderQisas, settings: renderSettings, about: renderAbout, bedside: renderBedside, sawm: renderSawm, waqf: renderWaqf, guides: renderGuides
};
let cleanup;
async function route() {
  const [name, ...args] = location.hash.replace(/^#\/?/, '').split('/');
  const view = document.getElementById('view');
  if (typeof cleanup === 'function') cleanup();
  cleanup = null;
  const fresh = document.createElement('div');
  fresh.className = 'view-inner';
  view.replaceChildren(fresh);
  markNav();
  if (!(name === 'read' && +args[1] > 1)) window.scrollTo(0, 0);
  const page = (!name || name === 'home') && S.bedside ? renderBedside : ROUTES[name] || renderHome;   // bedside mode replaces the home page
  try { cleanup = await page(fresh, ...args.map(decodeURIComponent)); }
  catch (e) { console.error(e); fresh.innerHTML = `<p class="list-note">⚠︎ ${esc(e.message)}</p>`; }
}

// ----- Start -----
applyLook();
darkMQ.addEventListener('change', () => S.theme === 'auto' && applyLook());
window.addEventListener('hashchange', route);
if (!S.loc) { S.loc = { ...KFSH_RIYADH }; save(); }   // until GPS answers
route();
if (S.locAuto) locate();
reschedule();
// Back in front: follow the phone's location again and refill the notification queue.
document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (S.locAuto) locate(); reschedule(); });

// Website only: save the app's files so it opens offline (sw.js).
if (!native && 'serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
