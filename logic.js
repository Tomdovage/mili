// Pure game logic, the same rules as the Android app.
export const DAY = [0, 1, 3, 7, 14, 30], TOP = 5, KNOWN = 3, SIZE = 10, REPEATS = 2;

/** Extra practice before a word is due doesn't count as remembering it over time. */
export function grade(w, ok, now) {
  if (!ok) return { ...w, b: 0, d: now };
  if (w.d > now) return w;
  const b = Math.min(w.b + 1, TOP), t = new Date(now);
  return { ...w, b, d: new Date(t.getFullYear(), t.getMonth(), t.getDate() + DAY[b]).getTime() };
}

export const ROWS = ['קראטוןםפ', 'שדגכעיחלךף', 'זסבהנמצתץ'];
const typeable = new Set(ROWS.join('') + ' \'"');
/** What has to be typed: no vowel marks, one kind of quote, hyphens as spaces. Final letters do matter. */
export const plain = s => s.normalize('NFKD').replace(/[\p{Mn}\p{Cf}]/gu, '').replace(/[׳’‘`´]/g, "'").replace(/[״”“„]/g, '"')
  .replace(/[־–—\s-]+/g, ' ').replace(/[.,!?;:()]/g, '').replace(/ +/g, ' ').trim();
export const canSpell = s => { const p = plain(s); return p !== '' && [...p].every(c => typeable.has(c)); };
/** For each letter of the right word, whether the child wrote it. */
export function matched(typed, right) {
  const n = typed.length, k = right.length, t = Array.from({ length: n + 1 }, () => new Array(k + 1).fill(0)), out = new Array(k).fill(false);
  for (let i = n - 1; i >= 0; i--) for (let j = k - 1; j >= 0; j--) t[i][j] = typed[i] === right[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
  for (let i = 0, j = 0; i < n && j < k;) if (typed[i] === right[j]) { out[j] = true; i++; j++; } else if (t[i + 1][j] >= t[i][j + 1]) i++; else j++;
  return out;
}

// ---- lists: pasted text and CSV files
const lead = /^\s*(?:\(?\d{1,4}\s*[.):–-]+\s*|[•*·▪–-]\s+)/, count = /^\(?\d{1,4}\s*[.)]?$/;
const strong = /\s+[-–—]+\s*|[-–—]+\s+|\s*[:=–—]\s*/, weak = [/\s*[,;]\s*/, /-/];
const titles = new Set(['מילה', 'המילה', 'מילים', 'ערך', 'מושג', 'word', 'words']), counts = new Set(['מספר', "מס'", 'מס׳', 'מס', '#', 'No', 'No.']);
const clean = s => { s = s.trim(); return s.length > 2 && s.startsWith('"') && s.endsWith('"') ? s.slice(1, -1).replaceAll('""', '"').trim() : s; };
const numberless = c => c.length > 2 && (c[0] === '' || count.test(c[0]) || counts.has(c[0])) ? c.slice(1) : c;

export function parse(text) {
  const pairs = [], bad = [];
  for (const raw of text.replace(/^﻿/, '').split(/\r\n|\r|\n/)) {
    const line = raw.replace(/[‎‏‪-‬⁧⁩]/g, '');
    if (!line.trim()) continue;
    let a = '', b = '';
    if (line.trim().includes('\t')) {
      const c = numberless(line.split('\t').map(clean));
      a = (c[0] ?? '').replace(lead, ''); b = c.slice(1).filter(Boolean).join(', ');
    } else {
      const l = line.replace(lead, '').trim(), at = strong.exec(l) ?? weak.map(r => r.exec(l)).find(Boolean);
      if (at) { a = clean(l.slice(0, at.index)); b = clean(l.slice(at.index + at[0].length)); }
    }
    if (titles.has(a.toLowerCase()) && b.split(' ').length <= 2) continue; // heading row
    if (a && b) pairs.push([a, b]); else bad.push(line.replaceAll('\t', ' ').trim());
  }
  return { pairs, bad };
}
function csv(t, sep) {
  const rows = [[]]; let cell = '', q = false;
  const end = () => { rows.at(-1).push(cell); cell = ''; };
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"' && t[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"' && !cell.trim()) { cell = ''; q = true; }
    else if (c === sep) end();
    else if (c === '\n') { end(); rows.push([]); }
    else if (c !== '\r') cell += c;
  }
  end();
  return rows;
}
/** A CSV file becomes one tab-separated line per row, so commas and dashes inside an explanation stay in it. */
export function fromFile(text) {
  const t = text.replace(/^﻿/, '');
  if (t.includes('\t')) return t;
  for (const sep of ',;') {
    const rows = csv(t, sep).filter(r => r.some(c => c.trim()));
    if (!rows.length) return t;
    const fit = rows.filter(r => { const c = numberless(r.map(x => x.trim())); return c.length >= 2 && c[0] && !strong.test(c[0].replace(lead, '')); }).length;
    if (fit * 5 >= rows.length * 4) return rows.map(r => r.map(c => c.trim().replace(/\s+/g, ' ')).join('\t').replace(/\t+$/, '')).join('\n');
  }
  return t;
}
export function decode(buf) {
  const b = new Uint8Array(buf);
  if (b[0] === 0xFF && b[1] === 0xFE) return new TextDecoder('utf-16le').decode(b);
  if (b[0] === 0xFE && b[1] === 0xFF) return new TextDecoder('utf-16be').decode(b);
  if (b.length > 2e6 || b.includes(0)) throw new Error('not text');
  try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch { return new TextDecoder('windows-1255').decode(b); }
}
export const toText = words => words.map(w => `${w.t}\t${w.m.replace(/\s+/g, ' ')}`).join('\n');

// ---- a list inside a link. It lives after the #, which browsers never send to the server.
const b64 = u => btoa(Array.from(u, c => String.fromCharCode(c)).join('')).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
const un64 = s => Uint8Array.from(atob(s.replaceAll('-', '+').replaceAll('_', '/')), c => c.charCodeAt(0));
const pipe = async (u, t) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(t)).arrayBuffer());
export async function pack(words) {
  const u = new TextEncoder().encode(JSON.stringify(words.map(w => [w.t, w.m])));
  return typeof CompressionStream === 'undefined' ? 'j.' + b64(u) : 'z.' + b64(await pipe(u, new CompressionStream('deflate-raw')));
}
/** Null when the link is broken. Anyone can write a link, so only short plain text gets through. */
export async function unpack(s) {
  try {
    let u = un64(s.slice(2));
    if (s.startsWith('z.')) u = await pipe(u, new DecompressionStream('deflate-raw')); else if (!s.startsWith('j.')) return null;
    if (u.length > 1e6) return null;
    const list = JSON.parse(new TextDecoder().decode(u)).slice(0, 1000)
      .filter(p => Array.isArray(p) && typeof p[0] === 'string' && typeof p[1] === 'string').map(p => [p[0].trim().slice(0, 100), p[1].trim().slice(0, 600)]).filter(p => p[0] && p[1]);
    return list.length ? list : null;
  } catch { return null; }
}

// ---- rounds
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** Words the player switched off carry x: true. They are never asked about. */
export const active = all => all.filter(w => !w.x);
export const usable = (mode, all) => active(all).filter(w => mode !== 'spell' || canSpell(w.t));
/** Wrong options never share the word or the explanation with the right one, or with each other.
 *  Switched-off words only fill in when there are too few active ones, so a tiny set still gets four choices. */
export function options(w, all) {
  const out = [w];
  for (const o of [...shuffle(active(all)), ...shuffle(all.filter(w => w.x))]) { if (out.length === 4) break; if (out.every(x => plain(x.t) !== plain(o.t) && x.m.trim() !== o.m.trim())) out.push(o); }
  return shuffle(out);
}
export const canStart = (mode, all) => usable(mode, all).length > 0 && (mode === 'cards' || mode === 'spell' || active(all).some(w => options(w, all).length >= 2));

/** One practice round. A missed word returns at the end of the round, up to REPEATS times. */
export class Round {
  constructor(mode, queue) { Object.assign(this, { mode, queue, pos: 0, missed: new Set(), last: null, combo: 0, best: 0 }); this.total = new Set(queue.map(q => q.word.i)).size; }
  static start(mode, all, now) {
    const picked = shuffle(shuffle(usable(mode, all)).sort((a, b) => (a.d > now) - (b.d > now) || a.b - b.b || a.d - b.d).slice(0, SIZE));
    const quiz = mode === 'choice' || mode === 'reverse';
    const qs = picked.map(word => ({ word, options: quiz ? options(word, all) : [] })).filter(q => !quiz || q.options.length >= 2);
    return qs.length ? new Round(mode, qs) : null;
  }
  get current() { return this.queue[this.pos]; }
  get done() { return this.pos >= this.queue.length; }
  get cleared() { return this.total - new Set(this.queue.slice(this.pos).map(q => q.word.i)).size; }
  get firstTry() { return !!this.current && !this.queue.slice(0, this.pos).some(q => q.word.i === this.current.word.i); }
  get returns() { return this.queue.slice(this.pos + 1).some(q => q.word.i === this.current?.word.i); }
  get worth() { return this.firstTry ? 10 + 2 * Math.min(this.combo, 5) : 5; }
  get score() { return this.total - this.missed.size; }
  answer(ok) {
    const q = this.current;
    if (this.last !== null || !q) return;
    this.last = ok;
    if (ok) { this.combo++; this.best = Math.max(this.best, this.combo); return; }
    this.combo = 0; this.missed.add(q.word.i);
    if (this.queue.filter(x => x.word.i === q.word.i).length <= REPEATS) this.queue.push({ ...q, options: shuffle(q.options) });
  }
  next() { if (this.last !== null) { this.pos++; this.last = null; } }
}

const names = ['חדשים בשכונה', 'אספני מילים', 'ציידי מילים', 'בלשי מילים', "נינג'ות של מילים", 'קוסמי מילים', 'שליטי השפה', 'אגדות'];
export function level(xp) {
  let n = 1, into = xp, need = 100;
  while (into >= need) { into -= need; n++; need += 50; }
  return { n, title: names[Math.min(n, names.length) - 1], into, need };
}
