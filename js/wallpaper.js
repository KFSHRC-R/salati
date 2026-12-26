// Verse wallpaper: draws one verse on a phone-size picture with the KFSH logo and app name at the top, then saves or shares it.
import { plugin, native } from './state.js';

const W = 1290, H = 2796;   // iPhone Pro Max size; Android phones crop the sides a little

const img = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

// Breaks the verse into lines that fit, shrinking the font until the whole verse fits the middle of the screen.
function layout(ctx, text, maxW, maxH) {
  // a stop sign (ۖ ۗ ۚ ۛ …) stays on the same line as the word before it
  const words = text.split(' ').reduce((acc, w) => (acc.length && /^[\u06D6-\u06ED]+$/.test(w) ? (acc[acc.length - 1] += ' ' + w) : acc.push(w), acc), []);
  for (let size = 92; size >= 34; size -= 4) {
    ctx.font = `${size}px "Amiri Quran"`;
    const lines = [];
    let line = '';
    for (const w of words) {
      const next = line ? `${line} ${w}` : w;
      if (line && ctx.measureText(next).width > maxW) { lines.push(line); line = w; } else line = next;
    }
    lines.push(line);
    const lh = size * 2;
    if (lines.length * lh <= maxH) return { size, lh, lines };
  }
  return null;   // too long for one picture (only the longest verses)
}

export async function verseWallpaper({ text, ref }) {
  const body = `﴿${text}﴾`;
  await Promise.all([document.fonts.load('92px "Amiri Quran"', body), document.fonts.load('600 54px Bukra', ref), document.fonts.load('800 120px Bukra', 'صلاتي')]);
  const c = Object.assign(document.createElement('canvas'), { width: W, height: H });
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0a5a40'); g.addColorStop(0.55, '#063d2c'); g.addColorStop(1, '#031f17');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // thin gold frame, like the mushaf page in the app
  ctx.strokeStyle = 'rgba(214,170,74,.55)'; ctx.lineWidth = 3;
  ctx.strokeRect(70, 520, W - 140, H - 1040); ctx.strokeRect(86, 536, W - 172, H - 1072);

  // KFSH logo on a white card, top right (below the status bar)
  const logo = await img('img/kfsh-logo.png');
  const lw = 520, lh = lw * logo.height / logo.width, pad = 26, x = W - 70 - lw - 2 * pad, y = 190;
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(x, y, lw + 2 * pad, lh + 2 * pad, 32); ctx.fill();
  ctx.drawImage(logo, x + pad, y + pad, lw, lh);
  // app name beside the logo, so the home screen shows both
  ctx.direction = 'rtl'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f7f3e8'; ctx.font = '800 120px Bukra';
  ctx.fillText('صلاتي', x - 50, y + pad + lh / 2);

  const fit = layout(ctx, body, W - 300, H - 1400);
  if (!fit) return null;
  if (fit.lines.join(' ') !== body) throw new Error('verse text changed while wrapping');   // never draw an altered verse
  ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f7f3e8'; ctx.font = `${fit.size}px "Amiri Quran"`;
  const top = H / 2 - (fit.lines.length * fit.lh) / 2 - 60;
  fit.lines.forEach((l, i) => ctx.fillText(l, W / 2, top + fit.lh * (i + 0.5)));
  ctx.fillStyle = '#d6aa4a'; ctx.font = '600 54px Bukra';
  ctx.fillText(ref, W / 2, top + fit.lines.length * fit.lh + 90);
  return new Promise(ok => c.toBlob(ok, 'image/png'));
}

// Websites can always download or share; the apps can save only through the Share plugin (hidden until @capacitor/share is installed).
export const canSaveWallpaper = () => !native || !!(plugin('Share') && plugin('Filesystem'));

// Phones: open the share sheet ("Save Image" puts it in Photos). Computers: download the file.
export async function saveWallpaper(blob, name) {
  const file = new File([blob], name, { type: 'image/png' });
  const Share = plugin('Share'), FS = plugin('Filesystem');
  if (Share && FS) {   // native app, once @capacitor/share is installed (see project memory)
    const data = await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.readAsDataURL(blob); });
    const { uri } = await FS.writeFile({ path: name, data, directory: 'CACHE' });
    await Share.share({ files: [uri] });
    return 'shared';
  }
  if (matchMedia('(pointer: coarse)').matches && navigator.share && navigator.canShare?.({ files: [file] })) {   // touch screens only; computers download
    try { await navigator.share({ files: [file] }); return 'shared'; } catch (e) { if (e.name === 'AbortError') return 'cancelled'; }
  }
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return 'downloaded';
}
