'use strict';

/* Pip, the plush pillow. Transparent pictures of the approved toy (docs/launch/mascot/pip-v1), shot by
   docs/launch/mascot/shoot.html. Every body is cut the same way, so one set of numbers fits all.
   Where he is (docs/decisions.md, Р-59): large at a stop, behind a card (a rule, the end of an exercise, the end
   of a lesson); small inside the answer banner and the hint. While a person is thinking he is not there. */

const PIP_SHOWS = 0.71;   // the part of the picture above the card, from the top of the sprout
const PIP_HIDES = 0.21;   // the part behind it

const pipSrc = (m) => (window.PIP_DATA || {})[m] || 'pip/' + m + '.webp';
const calmMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// Living Pip (note 117). The repertoire and its timing follow the 3D operators: he breathes, now and then leans, shifts,
// stretches or turns, and seldom yawns. Everything is small and slow. Turns and the yawn are films shot from the real toy, so
// the fur and the leaves move too; the rest is the whole body moving about the point he sits on.
// He is drawn on a canvas. A canvas keeps the last picture until the next one is ready, so he can never vanish for a moment:
// with <img> on top of <img> the browser hid the open eyes before the closed ones were decoded (note 116).
const PIP_SIDE = 720;
const PIP_MOVES = {
  calm: ['turn', 'lean', 'shuffle', 'stretch'], hello: ['turn', 'turn', 'yawn', 'lean', 'shuffle', 'stretch'], count: ['turn', 'lean', 'shuffle'],
  think: ['lean'], sleep: ['sigh'], shine: ['lean', 'shuffle', 'bounce'], happy: ['lean', 'bounce'], wink: ['lean', 'shuffle'], laugh: ['bounce', 'lean'], wow: ['lean'],
};
const PIP_BLINKS = ['calm', 'hello', 'look', 'think'];
// Keys are [seconds, value]: dy in hundredths of his height (up is minus), sy stretch, rot in degrees.
const PIP_ACTS = {
  lean: (s) => ({ len: 3.4, rot: [[0, 0], [0.9, 1.7 * s], [2.2, 1.7 * s], [3.4, 0]] }),
  shuffle: (s) => ({ len: 1.1, dy: [[0, 0], [0.18, -0.9], [0.36, 0], [0.56, -0.9], [0.76, 0], [1.1, 0]], sy: [[0, 1], [0.18, 1.008], [0.36, 0.985], [0.56, 1.008], [0.76, 0.985], [1.1, 1]], rot: [[0, 0], [0.18, -1.3 * s], [0.56, 1.3 * s], [1.1, 0]] }),
  stretch: () => ({ len: 3, sy: [[0, 1], [0.5, 0.972], [1.4, 1.04], [2.2, 0.985], [3, 1]], shut: [0.75, 1.9] }),
  bounce: () => ({ len: 1.2, dy: [[0, 0], [0.2, 0], [0.42, -2.4], [0.64, 0], [1.2, 0]], sy: [[0, 1], [0.2, 0.965], [0.42, 1.02], [0.64, 0.97], [0.86, 1.008], [1.2, 1]] }),
  sigh: () => ({ len: 4.2, sy: [[0, 1], [1.7, 1.03], [2.1, 1.03], [4.2, 1]] }),
  turn: (s) => ({ len: 0.55 * 2 + 1.5, rot: [[0, 0], [0.55, 0.8 * s], [2.05, 0.8 * s], [2.6, 0]], film: 'turn', from: s < 0 ? 0 : 11, n: 11, up: 0.55, hold: 1.5 }),
  yawn: () => ({ len: 0.8 * 2 + 0.75, sy: [[0, 1], [0.35, 0.985], [1.2, 1.035], [1.6, 1.03], [2.35, 1]], film: 'yawn', from: 0, n: 15, up: 0.8, hold: 0.75 }),
};
const keyAt = (pts, t, rest) => {
  if (!pts) return rest;
  for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [a, v] = pts[i - 1], [b, w] = pts[i], u = (t - a) / (b - a); return v + (w - v) * u * u * (3 - 2 * u); }
  return pts[pts.length - 1][1];
};
const later = (mid, spread, lo, hi) => Math.min(hi, Math.max(lo, mid * Math.exp(spread * Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random()))));

// Pictures stay in memory once loaded: the next screen draws him at once.
const pipShelf = {};
function pipPic(name) {
  if (!pipShelf[name]) { const i = new Image(); i.src = pipSrc(name); pipShelf[name] = i; i.decode().then(() => { i.ready = true; }).catch(() => {}); }
  return pipShelf[name];
}

const pals = new Set();
let palClock = 0;
// still: no life at all, for the places where a person is working. keep: the same Pip goes on when the screen is drawn again.
function pal(mood, still, keep) {
  if (still) return el('span', { class: 'pal still', 'aria-hidden': 'true' }, el('img', { src: pipSrc(mood), alt: '', draggable: 'false', decoding: 'sync' }));
  if (keep) { const old = [...pals].find((a) => a.keep === keep && a.mood === mood && a.node.isConnected); if (old) return old.node; }
  const canvas = el('canvas', { width: PIP_SIDE, height: PIP_SIDE }), node = el('span', { class: 'pal', 'aria-hidden': 'true' }, canvas), now = performance.now() / 1000;
  const a = { node, canvas, pen: canvas.getContext('2d'), mood, keep: keep || '', shown: '', act: null, last: '', born: now, met: false, blink: now + later(2.2, 0.4, 1, 5), next: now + later(2.6, 0.4, 1.4, 5) };
  node.actor = a;
  pose(a, mood);
  if (PIP_BLINKS.includes(mood)) pipPic(mood + '-blink');
  pals.add(a);
  if (!palClock) palClock = requestAnimationFrame(palTick);
  return node;
}
// Draws a still or one frame of a film. Not loaded yet: the picture before it stays.
function pose(a, name, k, n) {
  const key = name + (n ? k : '');
  if (a.shown === key) return true;
  const i = pipPic(name);
  if (!i.ready && !(i.complete && i.naturalWidth)) return false;
  a.pen.clearRect(0, 0, PIP_SIDE, PIP_SIDE);
  if (n) { const w = i.naturalWidth / n; a.pen.drawImage(i, k * w, 0, w, i.naturalHeight, 0, 0, PIP_SIDE, PIP_SIDE); } else a.pen.drawImage(i, 0, 0, PIP_SIDE, PIP_SIDE);
  a.shown = key;
  return true;
}
function palTick(ms) {
  const now = ms / 1000;
  pals.forEach((a) => {
    if (!a.node.isConnected) { if (a.met || now - a.born > 5) pals.delete(a); return; }
    a.met = true;
    if (a.film) return playPal(a, now);
    if (calmMotion.matches) { if (pose(a, a.mood)) pals.delete(a); return; }
    const moves = a.quiet ? [] : PIP_MOVES[a.mood] || [];
    if (!a.act && now > a.next && moves.length) {
      // Never the same twice in a row; a film that has not arrived yet is skipped.
      const kind = pick(moves.filter((m) => m !== a.last).concat(moves.length === 1 ? moves : [])), act = PIP_ACTS[kind](pick([-1, 1]));
      if (!act.film || pipPic(a.mood + '-' + act.film).ready) { a.act = Object.assign(act, { t: now }); a.last = kind; } else a.next = now + 1;
    }
    const act = a.act, t = act ? now - act.t : 0;
    if (act && t > act.len) { a.act = null; a.next = now + later(4.2, 0.45, 2.2, 9); a.blink = Math.max(a.blink, now + 0.5); }
    // The face: a film, closed eyes, or the still.
    if (act && t <= act.len && act.film) {
      const u = t < act.up ? t / act.up : t < act.up + act.hold ? 1 : Math.max(0, 1 - (t - act.up - act.hold) / act.up), k = Math.round(u * act.n);
      pose(a, a.mood + '-' + act.film, k ? act.from + k : 0, act.film === 'turn' ? 23 : 16);
    } else {
      const shut = act && act.shut && t > act.shut[0] && t < act.shut[1], b = now - a.blink;
      if (b > 0.13) a.blink = now + (Math.random() < 0.12 ? 0.16 : later(3.2, 0.42, 1.2, 7.5));
      if (!((shut || (b > 0 && b < 0.13)) && PIP_BLINKS.includes(a.mood) && pose(a, a.mood + '-blink'))) pose(a, a.mood);
    }
    // The body: breath, a slow sway, and the act on top. The foot stays where it is.
    const deep = a.mood === 'sleep' ? 0.014 : 0.008, rate = a.mood === 'sleep' ? 4.6 : 3.4, c = now - a.born;
    const sy = keyAt(act && act.sy, t, 1) + deep * Math.sin(2 * Math.PI * c / rate), rot = keyAt(act && act.rot, t, 0) + (a.quiet ? 0 : 0.45 * Math.sin(2 * Math.PI * c / 7.3)), dy = keyAt(act && act.dy, t, 0);
    a.canvas.style.transform = 'translateY(' + dy.toFixed(3) + '%) rotate(' + rot.toFixed(3) + 'deg) scale(' + (1 / Math.sqrt(sy)).toFixed(4) + ',' + sy.toFixed(4) + ')';
  });
  palClock = pals.size ? requestAnimationFrame(palTick) : 0;
}

// Short films for the verdict, 24 frames a second. The last frame is the face he stays with.
const FILM = { happy: ['hop', 26], look: ['glance', 32] };
function playFilm(p, mood, delay) {
  const a = p.actor;
  if (!FILM[mood] || !a || calmMotion.matches) return;
  a.film = { name: FILM[mood][0], n: FILM[mood][1], at: performance.now() / 1000 + delay / 1000 };
  pose(a, a.film.name, 0, a.film.n);
}
function playPal(a, now) {
  const f = a.film, k = Math.max(0, Math.floor((now - f.at) * 24));
  if (k < f.n) return pose(a, f.name, k, f.n) || pose(a, a.mood);
  a.film = null; a.born = now;
  pose(a, a.mood);
}

// So that the first «Верно» does not wait for a picture.
function warmPip() {
  ['happy', 'look', 'hop', 'glance', 'hello', 'calm', 'count', 'look-blink', 'hello-blink', 'calm-blink', 'shine', 'think', 'think-blink', 'sleep', 'wink'].forEach(pipPic);
  setTimeout(() => ['hello-turn', 'hello-yawn', 'count-turn', 'calm-turn'].forEach(pipPic), 1500);   // the heavy ones wait
}

// Over a dialog: as large as the free space above it allows. No space, no Pip: the rule matters more.
function palOver(sheet) {
  const box = sheet.firstChild, card = box.querySelector('.sheet-in'), p = box.querySelector(':scope > .pal'), rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  if (!p) return;
  const c = getComputedStyle(sheet), free = sheet.clientHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom) - card.offsetHeight + 10;
  const w = Math.min(16 * rem, free / PIP_SHOWS);
  p.hidden = w < 6.5 * rem;
  box.style.marginTop = p.hidden ? '' : w * PIP_SHOWS - 10 + 'px';   // on a laptop the two are centered together
  p.style.width = w + 'px';
  p.style.bottom = card.offsetHeight - w * PIP_HIDES + 'px';
}

// With the verdict he is always small and inside the banner: the same place and size in every example.
const VERDICT_MOOD = { good: 'happy', bad: 'look', info: 'calm' };
function palAtVerdict(isNew) {
  const fb = app.querySelector('.feedback');
  if (!fb || fb.querySelector('.pal')) return;
  const mood = VERDICT_MOOD[fb.classList[1]], p = pal(mood, false, isNew ? '' : 'verdict');
  p.actor.keep = 'verdict';
  p.actor.quiet = true;   // a person is reading: only the breath and the eyes
  fb.classList.add('hosts');
  fb.append(p);
  if (isNew) { Motion.rise(p, 60); playFilm(p, mood, 380); }
}
