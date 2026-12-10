// Saves recitation on the phone so it plays without internet (app only, not the website).
// Files go in Library/NoCloud/audio/<reciter>/ so they are not copied to iCloud backups.
import { S, save, plugin } from './state.js';

const FS = plugin('Filesystem'), FT = plugin('FileTransfer');
const DIR = 'LIBRARY_NO_CLOUD';
export const canDownload = !!(FS && FT);
let base = '';
export const ready = canDownload ? FS.getUri({ directory: DIR, path: 'audio' }).then(r => { base = r.uri; }).catch(() => {}) : Promise.resolve();

const done = r => (S.dl ||= {})[r] ||= [];
export const isDown = (r, s) => !!S.dl?.[r]?.includes(s);
export const anyDown = r => !!S.dl?.[r]?.length;
// URL the audio element can play for a saved file.
export const localSrc = (r, file) => window.Capacitor.convertFileSrc(`${base}/${r}/${file}`);

// One download queue for the whole app, so it keeps going when the user leaves the page.
const queue = [];            // [{ r, s, files: [[name, url]] }]
let running = null;          // { r, s, got, total }
const listeners = new Set();
export const onChange = fn => (listeners.add(fn), () => listeners.delete(fn));
const tell = () => listeners.forEach(fn => fn());
export const status = (r, s) => running && running.r === r && running.s === s ? running.got / running.total
  : queue.some(q => q.r === r && q.s === s) ? 0 : null;

export function enqueue(r, s, files) {
  if (isDown(r, s) || status(r, s) !== null) return;
  queue.push({ r, s, files }); tell(); pump();
}

async function pump() {
  if (running || !queue.length) return;
  await ready;
  const job = queue.shift();
  running = { r: job.r, s: job.s, got: 0, total: job.files.length };
  tell();
  try {
    await FS.mkdir({ directory: DIR, path: `audio/${job.r}`, recursive: true }).catch(() => {});
    for (const [name, url] of job.files) {
      const path = (await FS.getUri({ directory: DIR, path: `audio/${job.r}/${name}` })).uri;
      await FT.downloadFile({ url, path });
      running.got++; tell();
    }
    done(job.r).push(job.s); save();
  } catch (e) {
    queue.length = 0;   // keep completed files
    running = null; tell(); listeners.forEach(fn => fn(e)); return;
  }
  running = null; tell(); pump();
}

export async function removeReciter(r) {
  await FS.rmdir({ directory: DIR, path: `audio/${r}`, recursive: true }).catch(() => {});
  delete S.dl?.[r]; save(); tell();
}
