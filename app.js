import * as L from './logic.js';
import { LEXICON } from './lexicon.js';
import { icon, flame, star, dots, cheer, party, sounds, calm } from './fun.js';

// ---- storage: everything stays in this browser
const KEY = 'mili.v1';
const db = Object.assign({ words: [], xp: 0, sound: true, next: 1, lex: 0 }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) } catch { return null } })());
let unsaved = false;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); unsaved = false; } catch { unsaved = true; } };
// Another tab changed the list: take its version instead of overwriting it later.
addEventListener('storage', e => { if (e.key === KEY && e.newValue) { Object.assign(db, JSON.parse(e.newValue)); if (top().name !== 'practice' && top().name !== 'edit') render(); } });
function add(pairs) {
  const have = new Set(db.words.map(w => w.t)); let n = 0;
  for (const [t, m] of pairs) if (!have.has(t)) { have.add(t); db.words.unshift({ i: db.next++, t, m, b: 0, d: 0 }); n++; }
  save(); if (n) navigator.storage?.persist?.().catch(() => { }); return n;
}

if (db.lex < LEXICON.length) { const groups = LEXICON.slice(db.lex); db.lex = LEXICON.length; for (const g of groups) add([...g].reverse()); }

// ---- small DOM helper. Text always goes in as text, never as HTML.
function h(tag, props, ...kids) {
  const [name, ...cls] = tag.split('.'), e = document.createElement(name || 'div');
  if (cls.length) e.className = cls.join(' ');
  if (name === 'button') e.type = 'button';
  for (const [k, v] of Object.entries(props ?? {})) if (v === undefined || v === false || v === null) continue; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'style') for (const s in v) e.style.setProperty(s, v[s]); else e.setAttribute(k, v === true ? '' : v);
  e.append(...kids.flat().filter(x => x !== null && x !== undefined && x !== false)); return e;
}
const btn = (text, color, click, o = {}) => h(`button.btn.${color}${o.cls ?? ''}`, { onclick: click, disabled: o.off }, o.icon && icon(o.icon), h('span', null, text));
const iconBtn = (name, label, click, cls = '') => h(`button.round${cls}`, { onclick: click, 'aria-label': label, title: label }, icon(name));
const shout = (t, cls = '', tag = 'b') => h(`${tag}.shout${cls}`, { 'data-t': t }, t);
const count = n => n === 1 ? 'מילה אחת' : `${n} מילים`;
const bars = {};
function bar(f, color, id) {
  const from = bars[id] ?? 0, fill = h('i', { style: { width: from * 100 + '%', background: `var(--${color})` } });
  bars[id] = f; requestAnimationFrame(() => requestAnimationFrame(() => fill.style.width = f * 100 + '%'));
  return h('.bar', { role: 'progressbar', 'aria-valuenow': Math.round(f * 100), 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': id === 'xp' ? 'התקדמות ברמה' : 'התקדמות' }, fill);
}
const topBar = (title, ...more) => h('header.top', null, iconBtn('back', 'חזרה', back), h('h1', null, title), ...more);
const size = (s, steps) => steps.find(x => s.length <= x[0])[1] + 'px';
const wordSize = s => size(s, [[9, 48], [16, 36], [1e9, 27]]), textSize = s => size(s, [[60, 26], [140, 21], [1e9, 18]]);

// ---- screens and the browser's back button
let stack = [{ name: 'home' }];
const top = () => stack.at(-1);
function go(screen) { stack.push(screen); history.pushState({ d: stack.length - 1 }, ''); render(); }
const back = () => history.back();
const home = () => { if (stack.length > 1) history.go(1 - stack.length); else render(); };
addEventListener('popstate', e => { const d = Math.min(e.state?.d ?? 0, stack.length - 1); stack.length = d + 1; render(); });

const app = document.getElementById('app');
let onKey = null;
function render(keep = false) {
  const y = keep ? app.querySelector('.scroll')?.scrollTop : 0; onKey = null;
  document.querySelectorAll('dialog').forEach(d => d.remove());
  if (!keep) document.querySelectorAll('.cheer,.confetti').forEach(e => e.remove());
  const s = top(), view = screens[s.name](s);
  app.className = s.name === 'practice' ? s.round.mode : s.name === 'home' ? 'home' : 'light';
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(app).getPropertyValue('--page').trim();
  app.replaceChildren(...[view].flat());
  if (keep) { const el = app.querySelector('.scroll'); if (el) el.scrollTop = y; } else app.querySelector('[data-focus]')?.focus();
}
document.addEventListener('keydown', e => onKey?.(e));

const MODES = { cards: ['כרטיסיות', 'הופכים ומגלים את הפירוש'], choice: ['מה הפירוש?', 'בוחרים פירוש למילה'], reverse: ['מה המילה?', 'בוחרים מילה לפירוש'], spell: ['איות', 'כותבים את המילה לבד'] };

function picture(mode) {
  const tile = (t, c, r) => h(`.tile.${c}`, { style: { transform: `rotate(${r}deg)` } }, t);
  const p = h(`.pic.p-${mode}`, { 'aria-hidden': 'true' });
  if (mode === 'cards') p.append(tile('א', 'paper', -8), tile('', 'yellow', 14));
  if (mode === 'choice') p.append(h('.pill.paper', null, h('i')), h('.pill.green', null, h('i'), icon('check')), h('.pill.paper', null, h('i')));
  if (mode === 'reverse') p.append(h('.tile.paper.wide', { style: { transform: 'rotate(-3deg)' } }, '? ? ?'));
  if (mode === 'spell') p.append(tile('ב', 'paper', 7), tile('ו', 'yellow', -5), tile('ל', 'paper', 6));
  return p;
}
function levelPanel() {
  const l = L.level(db.xp);
  return h('.panel.level', null, h('.badge', { 'aria-hidden': 'true' }, String(l.n)), h('.grow', null, h('b', null, `רמה ${l.n}: ${l.title}`), bar(l.into / l.need, 'green', 'xp'), h('small', null, `עוד ${l.need - l.into} נקודות לרמה הבאה`)));
}
function begin(mode, replace = false) {
  const round = L.Round.start(mode, db.words, Date.now()); if (!round) return;
  delete bars.round;
  const s = { name: 'practice', round, gained: 0, from: L.level(db.xp).n };
  if (replace) { stack[stack.length - 1] = s; render(); } else go(s);
}

const screens = {
  home() {
    const all = db.words, on = L.active(all), now = Date.now(), due = on.filter(w => w.d <= now).length;
    const head = h('header.logo', null, shout('מילי!', '.yellow.title', 'h1'), iconBtn(db.sound ? 'sound' : 'mute', db.sound ? 'השתקת הצלילים' : 'הפעלת הצלילים', () => { db.sound = !db.sound; save(); if (db.sound) sounds.right(1); render(true); }, '.solid'));
    const say = !all.length ? 'מוסיפים מילים ופירושים, ומתחילים לשחק.' : !on.length ? 'כל המילים כבויות. מפעילים כמה ב„המילים שלי” ומתחילים.' : due === 0 ? 'סיימתם הכול להיום! בא לכם עוד סיבוב?' : due === 1 ? 'מילה אחת מחכה לכם. קטן עליכם!' : `${due} מילים מחכות לכם. מי מנצח היום?`;
    const hero = h('.hero', null, flame(on.length && !due ? 'streak' : 'calm'), h('p.panel', null, say));
    const warn = unsaved && h('p.panel.warn', null, 'הדפדפן לא מאפשר לשמור, אז המילים ייעלמו כשסוגרים. כדאי לפתוח בחלון רגיל ולא בגלישה פרטית.');
    const foot = h('p.foot', null, 'המילים והנקודות נשמרות רק במכשיר הזה.');
    if (!all.length) return h('.scroll', null, head, hero, warn, btn('הוספת מילה', 'yellow', () => go({ name: 'edit' }), { icon: 'add' }), btn('הוספת קובץ או רשימה', 'cyan', () => go({ name: 'import', text: '' }), { icon: 'file' }), foot);
    const known = all.filter(w => w.b >= L.KNOWN).length;
    return h('.scroll', null, head, hero, warn,
      btn('יאללה, משחקים!', 'yellow', () => { const m = Object.keys(MODES).filter(x => L.canStart(x, all)); begin(m[Math.floor(Math.random() * m.length)]); }, { icon: 'play', cls: '.big', off: !on.length }), levelPanel(),
      h('.grid', null, Object.entries(MODES).map(([m, [t, sub]]) => { const ok = L.canStart(m, all); return h(`button.mode.m-${m}`, { onclick: () => begin(m), disabled: !ok }, picture(m), h('b', null, t), h('span', null, ok ? sub : !on.length ? 'אין מילים פעילות' : m === 'spell' ? 'צריך מילה באותיות עבריות' : 'צריך לפחות 2 מילים')); })),
      h('button.btn.paper.mine', { onclick: () => go({ name: 'words', find: '' }) }, h('span.grow', null, h('b', null, 'המילים שלי'), h('small', null, `${known} מתוך ${count(all.length)} כבר ידועות היטב`), on.length < all.length && h('small', null, `${on.length === 1 ? 'מילה אחת פעילה' : `${on.length} פעילות`} לתרגול`)), icon('pencil')), foot);
  },

  words(s) {
    const list = h('.list'), sum = h('b', { role: 'status' });
    const total = () => { const n = L.active(db.words).length; sum.textContent = `פעילות: ${n} מתוך ${db.words.length}`; };
    const all = on => { for (const w of db.words) if (on) delete w.x; else w.x = true; save(); total(); fill(); };
    const onOff = w => {
      const b = h('button.switch', { role: 'switch', 'aria-checked': String(!w.x), 'aria-label': `תרגול המילה ${w.t}`, onclick: () => {
        // Looked up again: another tab may have replaced the list.
        const x = db.words.find(z => z.i === w.i); if (!x) return;
        if (x.x) delete x.x; else x.x = true;
        save(); total(); b.setAttribute('aria-checked', String(!x.x)); b.parentElement.classList.toggle('off', !!x.x);
      } }, h('i')); return b;
    };
    const fill = () => {
      const q = L.plain(s.find), shown = q ? db.words.filter(w => L.plain(w.t).includes(q) || L.plain(w.m).includes(q)) : db.words;
      list.replaceChildren(...(shown.length ? shown.map(w => h(`.panel.word${w.x ? '.off' : ''}`, null, h('button.main', { onclick: () => go({ name: 'edit', word: w }) }, h('span.line', null, h('b', null, w.t),
        h('span.strength', { role: 'img', 'aria-label': `רמת ידיעה ${w.b} מתוך ${L.TOP}` }, Array.from({ length: L.TOP }, (_, i) => h(i < w.b ? 'i.on' : 'i')))), h('span.mean', null, w.m)), onOff(w))) : [h('p', null, db.words.length ? 'לא נמצאה מילה כזאת.' : 'עוד אין כאן מילים.')]));
    };
    fill(); total();
    const pick = db.words.length > 0 && h('.pick', null, sum, h('p.soft', null, 'מתרגלים רק מילים פעילות. מכבים מילים כדי להתאמן על סט קטן יותר.'), h('.row', null, btn('להפעיל הכול', 'paper', () => all(true)), btn('לכבות הכול', 'paper', () => all(false))));
    const find = db.words.length > 5 && h('input.field', { type: 'search', placeholder: 'חיפוש', 'aria-label': 'חיפוש', oninput: e => { s.find = e.target.value; fill(); } }); if (find) find.value = s.find;
    return [topBar('המילים שלי'), h('.scroll', null, db.words.length > 0 && btn('שליחת הרשימה בקישור', 'green', () => go({ name: 'share' }), { icon: 'share' }), pick, find, list),
      h('footer.row', null, btn('הוספת מילה', 'yellow', () => go({ name: 'edit' }), { icon: 'add' }), btn('קובץ', 'cyan', () => go({ name: 'import', text: '' }), { icon: 'file' }))];
  },

  share() {
    const on = L.active(db.words), part = on.length > 0 && on.length < db.words.length, send1 = part ? on : db.words;
    const note = h('p.note', { role: 'status' }), url = h('textarea.field.url', { readonly: true, rows: 3, dir: 'ltr', 'aria-label': 'הקישור', onfocus: e => e.target.select() });
    const copy = async (text, ok) => { try { await navigator.clipboard.writeText(text); note.textContent = ok; } catch { url.focus(); note.textContent = 'לא הצלחנו להעתיק. אפשר לסמן את הקישור ולהעתיק אותו.'; } };
    const send = btn('שליחה', 'green', () => navigator.share ? navigator.share({ title: 'מילי', text: `${count(send1.length)} לתרגול במילי:`, url: url.value }).catch(e => { if (e.name !== 'AbortError') copy(url.value, 'הקישור הועתק.'); }) : copy(url.value, 'הקישור הועתק. אפשר להדביק אותו בהודעה.'), { icon: 'share', off: true });
    L.pack([...send1].reverse()).then(p => { url.value = location.href.split('#')[0] + '#' + p; send.disabled = false; if (url.value.length > 8000) note.textContent = 'הרשימה ארוכה, ובחלק מהאפליקציות קישור ארוך נחתך. כדאי לבדוק אותו לפני ששולחים לכולם.'; });
    return [topBar('שליחת הרשימה'), h('.scroll', null, h('p', null, `כל מי שיפתח את הקישור יקבל את ${send1.length === 1 ? 'המילה' : `${send1.length} המילים`} ${part ? 'הפעילות' : ''} שלכם ויוכל להתחיל לשחק. הנקודות וההתקדמות שלכם לא נשלחות.`), send,
      btn('העתקת הקישור', 'yellow', () => copy(url.value, 'הקישור הועתק.')), note, url, btn('העתקת כל הרשימה כטקסט', 'paper', () => copy(L.toText([...db.words].reverse()), 'הרשימה הועתקה. אפשר להדביק אותה גם באקסל.')))];
  },

  edit(s) {
    const old = s.word, t = h('input.field', { id: 'w', maxlength: 100, autocomplete: 'off', 'data-focus': !old }), m = h('textarea.field', { id: 'm', rows: 3, maxlength: 600 }), err = h('p.note.bad', { role: 'status' });
    t.value = old?.t ?? ''; m.value = old?.m ?? '';
    const taken = () => db.words.some(w => w.t === t.value.trim() && w.i !== old?.i);
    const store = () => { if (old) { const w = db.words.find(x => x.i === old.i); if (w) { w.t = t.value.trim(); w.m = m.value.trim(); save(); } } else add([[t.value.trim(), m.value.trim()]]); };
    const ok = btn('שמירה', 'green', () => { store(); back(); }, { icon: 'check' }), more = !old && btn('שמירה והוספת עוד מילה', 'paper', () => { const x = t.value.trim(); store(); t.value = m.value = ''; check(); err.className = 'note'; err.textContent = `המילה „${x}” נוספה`; t.focus(); });
    const check = () => { const bad = !t.value.trim() || !m.value.trim() || taken(); ok.disabled = bad; if (more) more.disabled = bad; err.className = 'note bad'; err.textContent = taken() ? 'המילה הזאת כבר ברשימה' : ''; };
    t.addEventListener('input', check); m.addEventListener('input', check); check();
    const ask = () => { const d = h('dialog.panel', { 'aria-labelledby': 'dt' }, h('h2', { id: 'dt' }, `למחוק את „${old.t}”?`), h('p', null, 'גם ההתקדמות של המילה תימחק.'), h('.row', null, btn('ביטול', 'paper', () => d.close()), btn('מחיקה', 'pink', () => { db.words = db.words.filter(w => w.i !== old.i); save(); d.close(); back(); }))); d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal(); };
    return [topBar(old ? 'עריכת מילה' : 'מילה חדשה', old && iconBtn('trash', 'מחיקה', ask)), h('.scroll', null, h('label', { for: 'w' }, 'המילה'), t, err, h('label', { for: 'm' }, 'הפירוש'), m,
      h('p.soft', null, 'כדאי לכתוב את המילה בדיוק כמו שצריך לאיית אותה. אפשר גם עם ניקוד: בתרגיל האיות לא צריך להקליד אותו.'), ok, more)];
  },

  import(s) {
    const text = h('textarea.field', { rows: 7, id: 'list' }), info = h('.info', { role: 'status' }); text.value = s.text; let fresh = [];
    const ok = btn('הוספה', 'green', () => { add(fresh); back(); });
    const check = () => {
      s.text = text.value; const r = L.parse(text.value), have = new Set(db.words.map(w => w.t)); fresh = r.pairs.map(p => [p[0].slice(0, 100), p[1].slice(0, 600)]).filter(p => !have.has(p[0]) && have.add(p[0]));
      ok.disabled = !fresh.length; ok.querySelector('span').textContent = fresh.length ? `הוספת ${count(fresh.length)}` : 'הוספה';
      const same = r.pairs.length - fresh.length; info.replaceChildren(...[same > 0 && h('p.soft', null, same === 1 ? 'מילה אחת כבר מופיעה ברשימה ולא תתווסף שוב.' : `${same} מילים כבר מופיעות ברשימה ולא יתווספו שוב.`),
        r.bad.length > 0 && h('p.bad', null, 'שורות בלי מילה ופירוש, לא יתווספו:'), ...r.bad.slice(0, 5).map(x => h('p.cut', null, x)), r.bad.length > 5 && h('p.soft', null, `ועוד ${r.bad.length - 5}`)].filter(Boolean));
    };
    text.addEventListener('input', check); check();
    const file = h('input', { type: 'file', hidden: true, accept: '.csv,.txt,.tsv,text/*,application/csv,application/vnd.ms-excel', onchange: async e => { const f = e.target.files[0]; if (!f) return; try { text.value = L.fromFile(L.decode(await f.arrayBuffer())); check(); } catch { info.replaceChildren(h('p.bad', null, 'לא הצלחנו לקרוא את הקובץ. קובץ אקסל צריך קודם לשמור בתור CSV. אפשר גם להעתיק את הטבלה ולהדביק אותה כאן.')); } e.target.value = ''; } });
    return [topBar('הוספת רשימה'), h('.scroll', null, btn('קובץ CSV או טקסט', 'cyan', () => file.click(), { icon: 'file' }), file, h('p', null, 'בוחרים קובץ CSV עם עמודה למילים ועמודה לפירושים. אם יש מספור, הוא יימחק לבד.'),
      h('label', { for: 'list' }, 'אפשר גם להקליד או להדביק: כל מילה בשורה משלה, ואחריה מקף והפירוש. למשל:'), h('p', null, h('b', null, 'אומץ - היכולת לעשות משהו גם כשמפחדים')), text, info), h('footer', null, ok)];
  },

  gift(s) {
    const have = new Set(db.words.map(w => w.t)), fresh = s.pairs.filter(p => !have.has(p[0]));
    return [h('.scroll', null, h('header.logo', null, shout('מילי!', '.yellow.title', 'h1')), h('.hero', null, flame('joy'), h('p.panel', null, fresh.length ? `קיבלתם רשימה עם ${count(s.pairs.length)}!` : 'כל המילים מהקישור כבר אצלכם.')),
      h('.panel.gift', null, s.pairs.map(p => h('p', null, h('b', null, p[0]), h('br'), p[1])))),
      h('footer.stack', null, btn(!fresh.length ? 'יאללה, משחקים!' : fresh.length < s.pairs.length ? `הוספת ${count(fresh.length)} חדשות` : 'הוספה, ויאללה למשחק!', 'yellow', () => { add(fresh); back(); }, { icon: 'play' }), fresh.length > 0 && btn('לא עכשיו', 'paper', back))];
  },

  practice(s) {
    const r = s.round, q = r.current;
    if (!q) return done(s);
    const answer = ok => {
      if (r.last !== null) return;
      const worth = r.worth, i = db.words.findIndex(w => w.i === q.word.i);
      if (r.firstTry && i >= 0) db.words[i] = L.grade(db.words[i], ok, Date.now());
      r.answer(ok); if (ok) { db.xp += worth; s.gained += worth; } save();
      navigator.vibrate?.(ok ? 30 : [60, 40, 60]);
      if (db.sound) ok ? sounds.right(r.combo) : sounds.wrong();
      if (ok) cheer(worth, r.combo);
    };
    const next = () => { r.next(); s.typed = ''; s.open = false; s.picked = null; if (r.done) { document.querySelectorAll('.cheer,.confetti').forEach(e => e.remove()); if (db.sound) sounds.win(); if (r.score / r.total >= .6) party(); } render(true); const e = app.querySelector('.scroll'); if (e) e.scrollTop = 0; };
    const head = h('header.top', null, iconBtn('close', 'סיום התרגול', back), bar(r.cleared / r.total, 'yellow', 'round'), r.combo >= 2 ? h('b.combo', null, `${r.combo} ברצף!`) : h('b', null, `${r.cleared}/${r.total}`));
    const go1 = btn('המשך', 'yellow', next);
    const foot = r.last !== null && h('footer.result', null, flame(!r.last ? 'oops' : r.combo >= 3 ? 'streak' : 'joy'), h('.grow', null, h('b', { role: 'status' }, r.last ? (r.combo >= 3 ? `נכון! ${r.combo} ברצף!` : 'נכון!') : r.returns ? 'כמעט! המילה הזאת עוד תחזור.' : 'כמעט! נתרגל אותה בפעם אחרת.'), go1));
    if (r.last !== null) requestAnimationFrame(() => go1.focus({ preventScroll: true }));
    const hear = voice && iconBtn('sound', 'השמעת המילה', e => { e.stopPropagation(); say(q.word.t); }, '.tint');

    if (r.mode === 'cards') {
      const flip = () => { s.open = !s.open; render(true); };
      return [head, h(`.panel.card${s.open ? '.back' : ''}${s.turned ? '.flip' : ''}`, { onclick: () => { s.turned = true; flip(); } }, h('.mid', null, s.open && h('b.over', null, q.word.t),
        h('p', { style: { 'font-size': s.open ? textSize(q.word.m) : wordSize(q.word.t), 'font-weight': s.open ? 500 : 800 } }, s.open ? q.word.m : q.word.t), hear)),
      h('footer.row', null, s.open ? [btn('ידעתי', 'green', () => { s.turned = false; answer(true); next1(); }, { icon: 'check' }), btn('עוד לא', 'pink', () => { s.turned = false; answer(false); next1(); })] : btn('גילוי הפירוש', 'yellow', () => { s.turned = true; flip(); }))];
      function next1() { const c = document.querySelectorAll('.cheer,.confetti'); r.next(); s.open = false; if (r.done) { c.forEach(e => e.remove()); if (db.sound) sounds.win(); if (r.score / r.total >= .6) party(); } render(true); }
    }
    if (r.mode === 'spell') {
      s.typed ??= '';
      const right = L.plain(q.word.t);
      const card = h('.panel.card', null, h('.mid', null, h('b.over.small', null, 'איך כותבים את המילה?'), h('p', { style: { 'font-size': textSize(q.word.m), 'font-weight': 500 } }, q.word.m), hear));
      if (r.last !== null) { const hit = L.matched(L.plain(s.typed), right); return [head, card, h('.panel.verdict', null, !r.last && [h('small', null, 'כתבתם'), h('.wrote', null, s.typed), h('small', null, 'כך כותבים')], h('.right', { style: { 'font-size': right.length <= 14 ? '42px' : '28px' } }, [...right].map((c, i) => h(hit[i] ? 'span' : 'span.miss', null, c)))), foot]; }
      const out = h('.panel.typed', { 'aria-live': 'polite', 'aria-label': 'התשובה' }), ok = btn('בדיקה', 'yellow', () => { answer(L.plain(s.typed) === right); render(true); }, { icon: 'check' });
      const show = () => { out.textContent = s.typed || '…'; out.classList.toggle('none', !s.typed); out.style.fontSize = s.typed.length <= 14 ? '32px' : '23px'; ok.disabled = !s.typed.trim(); };
      const type = c => { if (s.typed.length < 60) s.typed += c; show(); }, erase = () => { s.typed = s.typed.slice(0, -1); show(); }; show();
      onKey = e => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (/^[א-ת'" -]$/.test(e.key)) type(e.key); else if (e.key === 'Backspace') erase(); else if (e.key === 'Enter' && !e.repeat) { if (!ok.disabled) ok.click(); } else return; e.preventDefault(); };
      const key = (t, f, cls = '', label) => h(`button.key${cls}`, { onclick: f, 'aria-label': label }, t);
      // Our own letters: a phone keyboard would suggest the right spelling.
      return [head, card, out, h('.keys', { dir: 'ltr' }, L.ROWS.map((row, i) => h('.krow', null, [...row].map(c => key(c, () => type(c))), i === 0 && key(icon('erase'), erase, '.wide', 'מחיקת אות'))), h('.krow', null, key("'", () => type("'")), key('רווח', () => type(' '), '.space'), key('"', () => type('"')))), h('footer', null, ok)];
    }
    const rev = r.mode === 'reverse';
    if (r.last === false) requestAnimationFrame(() => app.querySelector('.opt.yes')?.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }));
    return [head, h('.scroll', null, h('.panel.ask', null, h('p', { style: { 'font-size': rev ? textSize(q.word.m) : wordSize(q.word.t), 'font-weight': rev ? 500 : 800 } }, rev ? q.word.m : q.word.t), !rev && hear), h('h2', null, MODES[r.mode][0]),
      q.options.map(o => { const yes = o.i === q.word.i, st = r.last === null ? '' : yes ? '.yes' : o.i === s.picked ? '.no' : '.off'; return h(`button.panel.opt${st}${rev ? '.word1' : ''}`, { disabled: r.last !== null, onclick: () => { s.picked = o.i; answer(yes); render(true); } }, h('span.grow', null, rev ? o.t : o.m), st === '.yes' && icon('check'), st === '.no' && icon('close')); })), foot];
  },
};

function done(s) {
  const r = s.round, share = r.score / r.total, n = share >= .9 ? 3 : share >= .6 ? 2 : 1, l = L.level(db.xp);
  const again = [...new Map(r.queue.filter(q => r.missed.has(q.word.i)).map(q => [q.word.i, q.word])).values()], pts = h('b.pts', null, `${s.gained}+ נקודות`);
  if (!s.counted && !calm()) { const t0 = performance.now(); requestAnimationFrame(function f(t) { const k = Math.min(1, Math.max(0, t - t0) / 1100); pts.textContent = `${Math.round(s.gained * k)}+ נקודות`; if (k < 1 && pts.isConnected) requestAnimationFrame(f); }); } s.counted = true;
  return [h('.scroll.done', null, h('.stars', { role: 'img', 'aria-label': `${n} כוכבים מתוך 3` }, [0, 1, 2].map(i => star(i < n, i))), shout(['התחלה טובה!', 'איזה יופי!', 'אלופי העולם!'][n - 1], '.yellow.cry', 'h1'),
    h('.hero', null, flame(n === 3 ? 'streak' : n === 2 ? 'joy' : 'calm'), h('.panel', null, pts, h('p', null, `${r.score} מתוך ${r.total} בפעם הראשונה`), r.best >= 2 && h('p', null, `הרצף הכי ארוך: ${r.best}`))),
    l.n > s.from && h('.panel.up', null, `עליתם לרמה ${l.n}!`), levelPanel(), again.length > 0 && h('.panel.gift', null, h('b', null, 'כדאי לחזור על אלה'), again.map(w => h('p', null, h('b', null, w.t), h('br'), w.m)))),
    h('footer.row', null, btn('עוד סיבוב', 'yellow', () => begin(r.mode, true)), btn('למסך הראשי', 'paper', home))];
}

// ---- reading words aloud, when the device has a Hebrew voice
let voice = null;
const findVoice = () => { voice = window.speechSynthesis?.getVoices().find(v => /^(he|iw)/i.test(v.lang)) ?? null; };
findVoice(); window.speechSynthesis?.addEventListener?.('voiceschanged', findVoice);
function say(t) { const u = new SpeechSynthesisUtterance(t); u.voice = voice; u.lang = voice.lang; u.rate = .85; speechSynthesis.cancel(); speechSynthesis.speak(u); }

async function fromLink() {
  const p = location.hash.slice(1); if (!/^[zj]\./.test(p)) return;
  history.replaceState({ d: stack.length - 1 }, '', location.pathname + location.search);
  const pairs = await L.unpack(p);
  if (pairs) go({ name: 'gift', pairs }); else { const d = h('dialog.panel', null, h('h2', null, 'הקישור לא שלם'), h('p', null, 'כנראה שחלק ממנו נחתך בדרך. כדאי לבקש שישלחו אותו שוב.'), btn('הבנתי', 'yellow', () => d.close())); d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal(); }
}
dots(); let w0 = innerHeight; addEventListener('resize', () => { if (Math.abs(innerHeight - w0) > 150) { w0 = innerHeight; dots(); } });
history.replaceState({ d: 0 }, ''); render(); fromLink(); addEventListener('hashchange', fromLink);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
