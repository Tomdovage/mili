// Flame, comic bursts, confetti and sounds.
const NS = 'http://www.w3.org/2000/svg';
/** Only for fixed markup from this file, never for words people typed. */
export const art = (html, cls = '') => { const t = document.createElement('template'); t.innerHTML = html.trim(); const e = t.content.firstChild; if (cls) e.setAttribute('class', cls); e.setAttribute('aria-hidden', 'true'); return e; };
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const OUT = 'M56,14C60,28 80,38 80,62C80,80 68,92 54,92C39,92 27,81 27,64C27,52 34,46 37,36C42,40 45,44 46,49C52,40 57,28 56,14z';
const IN = 'M55,50C58,59 67,63 67,73C67,82 61,87 54,87C46,87 40,82 40,74C40,68 44,65 46,60C49,62 50,64 51,66C54,61 56,56 55,50z';
/** mood: calm, joy, streak or oops */
export const flame = (mood, cls = '') => art(`<svg viewBox="8 6 92 94"><g class="sparks">${[0, 1, 2, 3, 4].map(i => `<circle cx="${20 + i * 17}" cy="62" r="4"/>`).join('')}</g>
  <g class="fire"><path d="${OUT}" transform="translate(3.5,4)" class="shade"/><path d="${OUT}" class="outer"/><path d="${IN}" class="inner"/><path d="${OUT}" class="edge"/></g></svg>`, `flame ${mood} ${cls}`);

const ICONS = {
  back: 'M4,11h12.17l-5.59,-5.59L12,4l8,8 -8,8 -1.41,-1.41L16.17,13H4z', close: 'M19,6.41L17.59,5 12,10.59 6.41,5 5,6.41 10.59,12 5,17.59 6.41,19 12,13.41 17.59,19 19,17.59 13.41,12z',
  add: 'M19,13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z', check: 'M9,16.17L4.83,12l-1.42,1.41L9,19 21,7l-1.41,-1.41z', file: 'M19,9h-4V3H9v6H5l7,7 7,-7zM5,18v2h14v-2H5z',
  sound: 'M3,9v6h4l5,5V4L7,9H3zM16.5,12c0,-1.77 -1.02,-3.29 -2.5,-4.03v8.05c1.48,-0.73 2.5,-2.25 2.5,-4.02zM14,3.23v2.06c2.89,0.86 5,3.54 5,6.71s-2.11,5.85 -5,6.71v2.06c4.01,-0.91 7,-4.49 7,-8.77s-2.99,-7.86 -7,-8.77z',
  mute: 'M3,9v6h4l5,5V4L7,9H3zM22,9.4L20.6,8 18,10.6 15.4,8 14,9.4 16.6,12 14,14.6 15.4,16 18,13.4 20.6,16 22,14.6 19.4,12z', play: 'M12,2a10,10 0,1 0,0 20a10,10 0,1 0,0 -20zM10,16.5v-9l6,4.5z',
  trash: 'M6,19c0,1.1 0.9,2 2,2h8c1.1,0 2,-0.9 2,-2V7H6v12zM19,4h-3.5l-1,-1h-5l-1,1H5v2h14V4z', pencil: 'M3,17.25V21h3.75L17.81,9.94l-3.75,-3.75L3,17.25zM20.71,7.04c0.39,-0.39 0.39,-1.02 0,-1.41l-2.34,-2.34c-0.39,-0.39 -1.02,-0.39 -1.41,0l-1.83,1.83 3.75,3.75 1.83,-1.83z',
  erase: 'M22,3H7c-0.69,0 -1.23,0.35 -1.59,0.88L0,12l5.41,8.11c0.36,0.53 0.9,0.89 1.59,0.89h15c1.1,0 2,-0.9 2,-2V5c0,-1.1 -0.9,-2 -2,-2zM19,15.59L17.59,17 14,13.41 10.41,17 9,15.59 12.59,12 9,8.41 10.41,7 14,10.59 17.59,7 19,8.41 15.41,12 19,15.59z',
  share: 'M18,16.08c-0.76,0 -1.44,0.3 -1.96,0.77L8.91,12.7c0.05,-0.23 0.09,-0.46 0.09,-0.7s-0.04,-0.47 -0.09,-0.7l7.05,-4.11c0.54,0.5 1.25,0.81 2.04,0.81 1.66,0 3,-1.34 3,-3s-1.34,-3 -3,-3 -3,1.34 -3,3c0,0.24 0.04,0.47 0.09,0.7L8.04,9.81C7.5,9.31 6.79,9 6,9c-1.66,0 -3,1.34 -3,3s1.34,3 3,3c0.79,0 1.5,-0.31 2.04,-0.81l7.12,4.16c-0.05,0.21 -0.08,0.43 -0.08,0.65 0,1.61 1.31,2.92 2.92,2.92s2.92,-1.31 2.92,-2.92 -1.31,-2.92 -2.92,-2.92z',
};
export const icon = n => art(`<svg viewBox="0 0 24 24"><path d="${ICONS[n]}"/></svg>`, 'icon');
export const star = (on, i) => { const p = []; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 22 : 44; p.push(`${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}`); }
  return art(`<svg viewBox="0 0 100 106"><polygon points="${p.join(' ')}" transform="translate(0,5)" class="shade"/><polygon points="${p.join(' ')}" class="face"/></svg>`, `star s${i} ${on ? 'on' : ''}`); };

/** Halftone dots that grow towards the bottom: one narrow strip, repeated sideways. */
export function dots() {
  const h = Math.max(innerHeight, 600), step = 17, c = [];
  for (let y = 0, r = 0; y < h + step; y += step * .87, r++) { const f = Math.min(1, (y / h - .25) / .75); if (f > 0) for (const x of r % 2 ? [step / 2] : [0, step]) c.push(`<circle cx="${x}" cy="${y.toFixed(1)}" r="${(step * .46 * f).toFixed(2)}"/>`); }
  document.documentElement.style.setProperty('--dots', `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="${NS}" width="${step}" height="${h}">${c.join('')}</svg>`)}")`);
}

function burst(r, seed) {
  const p = []; let s = seed * 9301 + 7; const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let i = 0; i < 28; i++) { const a = Math.PI * i / 14, k = i % 2 ? r * .68 : r * (.88 + rnd() * .2); p.push(`${(50 + k * Math.cos(a)).toFixed(1)},${(38 + k * .8 * Math.sin(a)).toFixed(1)}`); }
  return p.join(' ');
}
const COLORS = ['#FFDD33', '#FF6B9A', '#43CDF7', '#4FDD8E', '#FFA62B', '#FFFFFF'];
function confetti(count, ms, rain) {
  if (calm()) return;
  const c = document.createElement('canvas'), k = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight, g = c.getContext('2d');
  c.className = 'confetti'; c.width = W * k; c.height = H * k; c.setAttribute('aria-hidden', 'true'); document.body.append(c);
  const reach = Math.min(W, 480), bits = Array.from({ length: count }, () => ({ a: -Math.PI / 2 + (Math.random() - .5) * 2.6, v: .5 + Math.random() * .9, c: COLORS[Math.floor(Math.random() * 6)], s: 7 + Math.random() * 8, spin: (Math.random() - .5) * 24, round: Math.random() < .33, x: Math.random(), w: Math.random() }));
  const t0 = performance.now();
  (function frame(now) {
    const t = Math.max(0, (now - t0) / ms);
    if (t >= 1 || !c.isConnected) { c.remove(); return; }
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); g.lineWidth = 1.5; g.strokeStyle = '#15152E'; g.globalAlpha = rain || t < .72 ? 1 : 1 - (t - .72) / .28;
    for (const b of bits) {
      let x, y, s;
      if (rain) { s = t * 1.9 - b.w * .7; if (s < 0) continue; x = W * b.x + Math.sin(s * 5 + b.w * 9) * 18; y = H * 1.1 * s * (.6 + b.v * .5) - 20; }
      else { s = t * ms / 1000; const e = 1 - Math.exp(-2.2 * s); x = W / 2 + Math.cos(b.a) * b.v * reach * e * .75; y = H * .3 + Math.sin(b.a) * b.v * reach * e + reach * .85 * s * s; }
      g.save(); g.translate(x, y); g.rotate(b.spin * s); g.fillStyle = b.c; g.beginPath();
      if (b.round) g.arc(0, 0, b.s / 2, 0, 7); else { const f = b.s * (.35 + .65 * Math.abs(Math.cos(s * 9 + b.w * 6))); g.rect(-b.s / 2, -f / 2, b.s, f); }
      g.fill(); g.stroke(); g.restore();
    }
    requestAnimationFrame(frame);
  })(t0);
}
export const party = () => confetti(90, 4200, true);

const PRAISE = ['בול!', 'וואו!', 'יש!', 'מושלם!', 'פצצה!', 'מטורף!', 'איזה מוח!', 'בדיוק!', 'אש!', 'גאוני!'];
let seed = 0;
/** The comic explosion after a right answer. Never blocks touches; grows with the streak. */
export function cheer(points, combo) {
  document.querySelectorAll('.cheer,.confetti').forEach(e => e.remove());
  const text = combo === 5 ? 'אי אפשר לעצור!' : combo === 10 ? 'אגדי!' : PRAISE[Math.floor(Math.random() * PRAISE.length)];
  const box = document.createElement('div'), p = burst(44, ++seed), q = burst(37, seed);
  box.className = 'cheer'; box.setAttribute('aria-hidden', 'true');
  box.append(art(`<svg viewBox="0 0 100 78"><polygon points="${p}" transform="translate(1.6,2.2)" fill="#15152E"/><polygon points="${p}" fill="${combo >= 5 ? '#FF6B9A' : combo >= 3 ? '#FFA62B' : '#FFDD33'}" stroke="#15152E" stroke-width="1.1" stroke-linejoin="round"/><polygon points="${q}" fill="#fff"/></svg>`));
  const shout = document.createElement('b'), sub = document.createElement('span'), words = document.createElement('div');
  shout.className = 'shout pink'; shout.textContent = text; shout.dataset.t = text; shout.style.fontSize = text.length <= 6 ? '50px' : text.length <= 9 ? '36px' : '27px';
  sub.textContent = combo >= 2 ? `${combo} ברצף · ${points}+` : `${points}+ נקודות`;
  words.append(shout, sub); box.append(words); document.body.append(box);
  setTimeout(() => box.remove(), 1500);
  confetti(Math.min(34 + combo * 10, 110), 1500, false);
}

let ctx;
function notes(list) {
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state !== 'running') ctx.resume();
    const t0 = ctx.currentTime + .01;
    for (const [at, f, len, vol, to] of list) for (const [mult, part] of [[1, 1], [2, .3], [3, .12]]) {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = t0 + at;
      o.frequency.setValueAtTime(f * mult, t); if (to) o.frequency.exponentialRampToValueAtTime(to * mult, t + len);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * part * .28, t + .006); g.gain.exponentialRampToValueAtTime(.0004, t + len);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len + .02);
    }
  } catch { /* no sound here */ }
}
export const sounds = {
  right: combo => { const k = 2 ** (Math.min(combo - 1, 7) / 12); notes([[0, 784 * k, .3, .7], [.08, 1175 * k, .45, .8], [.14, 1568 * k, .4, .35]]); },
  wrong: () => notes([[0, 260, .3, .7, 165]]),
  win: () => notes([[0, 523, .3, .6], [.11, 659, .3, .6], [.22, 784, .3, .6], [.33, 1047, 1.2, .7], [.33, 659, 1.2, .4], [.55, 1319, .6, .25], [.77, 2093, .8, .2]]),
};
