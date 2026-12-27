'use strict';

/* Prototype core: helpers, state, screens, shared exercise blocks.
   No backend, no dependencies. State lives in localStorage. */

const app = document.getElementById('app');
const KEY = 'lab-workbook-proto-v4';
const NAME = 'Опыты';
// Jumping between lessons is for us and the testers. Mom's address does not have it.
const CAN_JUMP = !(location.hostname === 'krnvch.github.io' && !location.pathname.includes('/lab/'));

const DOMAINS = ['Счёт', 'Речь', 'Память', 'Внимание', 'Логика', 'Фигуры', 'Рука', 'Чтение'];
// What each group trains, one line on a phone. Only what the exercises really do: no promises about the brain.
const ABOUT = {
  'Счёт': 'Считать без бумажки',
  'Речь': 'Находить нужное слово',
  'Память': 'Запомнить и вспомнить',
  'Внимание': 'Замечать каждую мелочь',
  'Логика': 'Понимать, что дальше',
  'Фигуры': 'Вертеть фигуры в уме',
  'Рука': 'Вести линию твёрдо',
  'Чтение': 'Читать с выражением',
};
// Three levels to choose from. The app picks one for each section by itself; by hand it is one for everything.
// In the code there are four steps, 1 to 4. Since 2026-12-27 people choose among 2, 3 and 4. Step 1 is the former «лёгкий»:
// a safety net, only the automatic level can go down there, and it is called «Лёгкий» too.
// What each level means: docs/08-levels.md, when it changes: docs/14-difficulty-and-catalog.md.
const LEVELS = [[2, 'Лёгкий'], [3, 'Обычный'], [4, 'Сложный']];
const levelName = (n) => LEVELS[Math.max(0, n - 2)][1];
// byLevel(net, easy, usual, hard) gives the value for the step of the open exercise. The last value holds for all steps above it.
function byLevel(...values) { return values[Math.min(state.level, values.length) - 1]; }
// Something else to think about between the text or the picture and the questions: the hard way to remember.
function sumsFirst(ctx, go) { numeric(Object.assign({}, ctx, { finish: go }), [0, 1, 2].map(makeSum), { instruction: 'Сначала три примера.', word: 'Пример', big: true }); }

const EX = {};
const ORDER = [];
function register(ex) { EX[ex.id] = ex; ORDER.push(ex.id); }

/* ---------- helpers ---------- */

function el(tag, attrs, ...kids) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') node.className = v;
    else if (k === 'onclick') node.addEventListener('click', v);
    else if (k === 'disabled') node.disabled = true;
    else node.setAttribute(k, v);
  }
  for (const kid of kids.flat(Infinity)) {
    if (kid === null || kid === undefined || kid === false) continue;
    node.append(kid.nodeType ? kid : textNode(String(kid)));
  }
  return node;
}

// Math signs are drawn, not typed: in the font they sit 8% of the size below the middle of the digits.
// The box is as tall as a digit (0.71em) and stands on the baseline, the sign is in its center.
// The character itself stays in the markup, hidden, for screen readers and copying.
const SIGNS = {
  '+': 'M28 12V59M4.5 35.5H51.5',
  '−': 'M5 35.5H51',
  '×': 'M10.5 18L45.5 53M45.5 18L10.5 53',
  '÷': 'M5 35.5H51M28 14.5V14.51M28 56.49V56.5',
  '=': 'M5 26H51M5 45H51',
};
function sign(ch) {
  const node = document.createElement('span');
  node.className = 'op' + (ch === '÷' ? ' div' : '');
  node.innerHTML = '<svg viewBox="0 0 56 71" aria-hidden="true"><path d="' + SIGNS[ch] + '"/></svg><i>' + ch + '</i>';
  return node;
}
function textNode(text) {
  if (!/[+−×÷=]/.test(text)) return document.createTextNode(text);
  const span = document.createElement('span');
  span.className = 'math';
  span.append(...text.split(/([+−×÷=])/).filter(Boolean).map((t) => (SIGNS[t] ? sign(t) : t)));
  return span;
}

// An exercise screen has three zones:
// top (where am I), a white card (the exercise itself), a dock (the answer).
// The dock takes everything after the spacer, plus any result banner, and sticks
// to the bottom: the verdict and the main button are always in the same place.
let screenKey = null;
let tabBar = null;   // lives outside of #app, see screens.js
function show(...nodes) {
  closeSheet();
  const was = Motion.look();
  const flat = nodes.flat(Infinity).filter(Boolean);
  const has = (n, c) => n.classList && n.classList.contains(c);
  const cut = flat.findIndex((n) => has(n, 'spacer'));
  if (cut === -1) {
    app.replaceChildren(...flat);
  } else {
    const before = flat.slice(0, cut);
    const body = before.filter((n) => !has(n, 'feedback'));
    const top = body.find((n) => has(n, 'zone-top'));
    const card = top;
    app.replaceChildren(
      ...(card ? [top, el('section', { class: 'task' }, body.filter((n) => n !== top))] : body),
      flat[cut],
      el('div', { class: 'dock' }, before.filter((n) => has(n, 'feedback')), flat.slice(cut + 1)),
    );
  }
  // Keep the scroll position while the same screen redraws.
  if (tabBar) tabBar.hidden = true;
  const key = ['.instruction', '.counter', 'h1'].map((q) => { const n = app.querySelector(q); return n ? n.textContent : ''; }).join('|');
  const same = key === screenKey;
  if (!same) window.scrollTo(0, 0);
  screenKey = key;
  const fb = app.querySelector('.feedback');
  palAtVerdict(fb && (!was || fb.textContent !== was.verdict));
  Motion.play(was, same);
}

// Blinking text cursor: marks the place that waits for input.
function caret() { return el('span', { class: 'caret', 'aria-hidden': 'true' }); }

function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function pick(arr) { return arr[rnd(0, arr.length - 1)]; }
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = rnd(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function sample(arr, n) { return shuffle(arr).slice(0, n); }
// Pick something that was not used lately, so that content does not repeat day after day.
// Several different ones; what was shown the last time waits.
function freshSome(kind, keys, n) {
  const out = [];
  while (out.length < n) { const k = fresh(kind, keys); if (!out.includes(k)) out.push(k); }
  return out;
}
// Topics the person chose come first; every fifth set is from outside them. Nothing suits: anything goes.
function byTopic(kind, keys) {
  const map = TOPIC_OF[kind], n = state.turns[kind] = (state.turns[kind] || 0) + 1;
  if (!map || !state.topics.length || n % 5 === 0) return keys;
  const mine = keys.filter((k) => !map[k] || state.topics.includes(map[k]));
  return mine.length > 1 ? mine : keys;
}
// Sets people remember: the catalog has a shelf of its own and does not touch what waits for the lessons.
// It works once a kind has enough sets; with a handful everything is shared, the oldest first.
const SHELF = 10, SHELF_FROM = 20;
const REMEMBERED = /^(list|story|painting|words|odd\d|cloze|wheel\d)$/;
function fresh(kind, all) {
  let keys = byTopic(kind, all);
  if (REMEMBERED.test(kind) && all.length >= SHELF_FROM) {
    const part = keys.filter((k) => (all.indexOf(k) >= all.length - SHELF) === !cur.inLesson);
    if (part.length > 1) keys = part;
  }
  const seen = (state.recent[kind] || []).filter((k) => all.includes(k)), used = seen.filter((k) => keys.includes(k));   // the oldest first
  const free = keys.filter((k) => !used.includes(k));
  const key = pick(free.length ? free : used.slice(0, Math.max(1, Math.min(3, used.length - 1))));
  state.recent[kind] = seen.filter((k) => k !== key).concat(key);
  save();
  return key;
}
function uniq(arr) { return [...new Set(arr)]; }

// Build 4 answer options: the right one plus distinct candidates.
function options4(right, candidates) {
  const out = [right];
  for (const c of shuffle(candidates)) {
    if (out.length >= 4) break;
    if (!out.includes(c)) out.push(c);
  }
  return shuffle(out);
}

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch (e) { return null; }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* private mode */ }
}

/* ---------- what is remembered ----------
   Everything stays in this browser. g: the picker; plan: the lesson being done or the next one;
   past: finished lessons; recent: sets already shown, by kind. */

const freshState = () => ({
  v: 5, scale: 2, level: 3, auto: true, manual: 3, g: Picker.create(), plan: null, step: 0, res: [], began: null, past: [], shift: 0,
  list: null, listLevel: 3, meet: [], recent: {}, turns: {}, seen: {},
  name: '', photo: '', topics: [], samples: true, sound: true, melody: false, vibro: true, look: 0, big: false, contrast: false, bell: true, lang: 0,
});

// Days. A new one starts at four in the morning, so a late evening still counts as the same day.
// shift: only for the lab, days we jumped ahead.
function now() { return new Date(Date.now() - 4 * 3600e3 + state.shift * 864e5); }
function dayKey(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function today() { return dayKey(now()); }
function daysBetween(a, b) { return Math.round((Date.parse(b) - Date.parse(a)) / 864e5); }
function doneToday() { return state.past.filter((l) => l.day === today()); }

/* ---------- the lesson ---------- */

const LESSON_SIZE = 7;
function lessonNo() { return state.g.day + 1; }
// The plan is stored in a short form: names, not objects.
function layPlan() {
  const last = state.past[state.past.length - 1], away = last ? daysBetween(last.day, today()) : 0;
  const calm = away >= 7;
  if (calm) state.g.bad = 2;   // nothing new in the first lesson after a break
  if (away >= 30 && state.rested !== last.day) {
    state.rested = last.day;
    Object.values(state.g.lvl).forEach((l) => { l.l = Math.max(0, l.l - 1); l.win = []; l.hold = -1; });
  }
  state.plan = { calm, items: Picker.plan(state.g).map((e) => ({ id: pickId(e), n: e.m.n, lvl: calm ? Math.max(0, e.lvl - 1) : e.lvl, why: e.why, hard: e.hard, fresh: e.fresh, recall: !!e.recall })) };
  state.step = 0; state.res = []; state.began = null;
  save();
}
function plan() { return state.plan.items; }
// Before the lesson has begun the plan can still change: the person was away, or the level was switched.
function checkPlan() {
  const last = state.past[state.past.length - 1], calm = !!last && daysBetween(last.day, today()) >= 7;
  if (!state.plan || (state.step === 0 && state.plan.calm !== calm)) layPlan();
}

// The step of an exercise, 1 to 4 (see LEVELS). entry: a place in the lesson, or null when it comes from the catalog.
function levelOf(id, entry) {
  if (!state.auto) return state.manual;
  return (entry ? entry.lvl : state.g.lvl[EX[id].domain].l) + 1;
}
// What most sections are on: the one word people see.
function commonLevel() {
  if (!state.auto) return state.manual;
  const n = [0, 0, 0];
  Object.values(state.g.lvl).forEach((l) => { n[Math.max(0, l.l - 1)]++; });
  return n[1] >= Math.max(n[0], n[2]) ? 3 : n[2] > n[0] ? 4 : 2;
}
// Switched back to automatic: all sections start from the level that was chosen by hand.
function setAuto(on) {
  state.auto = on;
  if (on) {
    Object.values(state.g.lvl).forEach((l) => { l.l = state.manual - 1; l.win = []; });
    if (state.plan) plan().forEach((e) => { e.lvl = Math.max(0, state.manual - 1 - (e.hard ? 1 : 0)); });
  } else state.manual = commonLevel();
  save();
}
function setManual(n) { state.manual = n; save(); }

/* ---------- what came out of an exercise ----------
   The blocks below and the exercises call feedback(), solution() and hints anyway: we listen there.
   One mark per example. Right at once: 1; with a hint or after a mistake: a half; the answer was opened: 0. */

let cur = { marks: {}, n: null, counted: false, inLesson: false, score: null };
const UNCOUNTED = ['trace', 'read', 'list-learn'];
function mark(what) {
  if (cur.n === null && cur.counted) return;   // a summary after all examples
  const m = cur.marks[cur.n || 0] = cur.marks[cur.n || 0] || { slips: 0 };
  if (what === 'slip' && m.ok) return;
  if (what === 'slip') m.slips++; else m[what] = true;
}
// → { r: 0..1 or null, ok, of }: r goes to the picker, «верно 5 из 7» goes to the history.
function outcome(id) {
  if (UNCOUNTED.includes(id)) return { r: null };
  if (cur.score !== null) return { r: cur.score };
  const all = Object.values(cur.marks).filter((m) => m.ok || m.solved || m.slips);
  if (!all.length) return { r: null };
  const one = all.length === 1, plain = one || ['maze', 'tiles'].includes(id);   // a long single puzzle: one hint is not half of the work
  const worth = (m) => (m.solved || !m.ok ? 0 : one ? Math.max(0.5, 1 - m.slips * 0.25) : m.slips ? 0.5 : 1);
  const free = Picker.by(pickName(id)).free;
  const r = free ? all.filter((m) => m.ok && !m.solved).length / all.length : all.reduce((s, m) => s + worth(m), 0) / all.length;
  return { r, ok: plain ? undefined : all.filter((m) => m.ok && !m.solved).length, of: plain ? undefined : all.length };
}

// The end of a lesson: tell the picker, put it into the history, lay out the next one.
function closeLesson() {
  const items = plan(), les = items.map((e) => ({ m: Picker.by(e.n) || Picker.M[0], lvl: e.lvl, hard: e.hard, recall: e.recall || e.gone })), res = state.res;
  const at = items.findIndex((e) => e.recall);
  const forPicker = items.map((e, i) => {
    const x = res[i];
    if (x.skip) return 'skip';
    if (e.id === 'list-learn' && at !== -1) return res[at].skip ? null : res[at].r;   // the list is judged by how it was recalled
    return x.r === undefined ? null : x.r;
  });
  Picker.finish(state.g, les, forPicker, state.plan.calm || !state.auto);
  const lesson = { no: state.g.day, day: today(), ex: items.map((e, i) => ({ id: e.id, ok: res[i].ok, of: res[i].of, skip: res[i].skip || undefined })) };
  state.past.push(lesson);
  layPlan();
  return lesson;
}

/* ---------- a person who has been here for a while ----------
   For the lab and the showings: a month of lessons, so that the history and the catalog are not empty. */

function seeded(a) { return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const DEMO_DAYS = [33, 31, 29, 28, 24, 23, 21, 18, 17, 14, 14, 6, 6, 6, 4, 2, 1];   // days ago
const DEMO_SIZE = { sums: 8, signs: 5, money: 4, clock: 4, better: 4, symbols: 8, digits: 4, pyramid: 3, linksum: 3, sumway: 2, proverb: 3, anagram: 3, gaps: 4, odd: 4, 'list-recall': 11, story: 4, matrix: 3, faces: 5, painting: 4, piece: 4, changed: 3, oddsign: 5, labels: 4, lifesize: 3, series: 4, letters: 4, pattern: 3, rps: 2, domino: 2, magic: 2, mirror: 6, cubes: 4, poem: 3, whom: 3 };
function demoState() {
  const s = Object.assign(freshState(), { name: 'Мария', topics: ['Сад', 'Животные', 'Кухня', 'Погода', 'Музыка'] });
  const keep = state, chance = seeded(3);
  state = s;
  s.g.rnd = chance;
  DEMO_DAYS.forEach((ago, k) => {
    s.plan = { items: Picker.plan(s.g).map((e) => ({ id: pickId(e), n: e.m.n, lvl: e.lvl, hard: e.hard, fresh: e.fresh, recall: !!e.recall })) };
    s.res = s.plan.items.map((e, i) => {
      if (k % 5 === 3 && i === 4) return { skip: true };
      const of = DEMO_SIZE[e.id];
      if (!of) return { r: UNCOUNTED.includes(e.id) ? null : 1 };
      const ok = Math.max(1, of - (chance() < 0.45 || (of < 4 && k % 2) ? 0 : 1));
      return { r: ok / of, ok, of };
    });
    s.shift = -ago;
    closeLesson();
    s.shift = 0;
  });
  s.g.rnd = Math.random;
  s.meet = [{ who: 'Марта', since: dayKey(new Date(now() - 864e5)), due: today(), gap: 1 }];
  layPlan();
  state = keep;
  return s;
}

// An older build kept only the number of the lesson: go through that many lessons with an even result.
function fromOld(old) {
  const s = freshState(), keep = state;
  state = s;
  const n = (old.lesson || 0) + (old.doneOn ? 1 : 0);
  for (let i = 0; i < n; i++) { const L = Picker.plan(s.g); Picker.finish(s.g, L, L.map((e) => (e.recall ? null : 0.8)), true); }
  s.recent = old.recent || {};
  s.seen = old.seen || {};
  // Same content as before, whatever it is called now. The easiest one cannot be chosen by hand any more: the sections start on it instead.
  if (old.level === 3) { s.auto = false; s.manual = 3; }
  else Object.values(s.g.lvl).forEach((x) => { x.l = old.level === 1 ? 0 : 1; });
  state = keep;
  return s;
}

let state = null;
// Runs from boot.js: the exercises have to be registered first.
function wake() {
  const old = load();
  if (old && old.v === 5) state = Object.assign(freshState(), old);
  else state = CAN_JUMP ? demoState() : old ? fromOld(old) : freshState();
  state.g.rnd = Math.random;
  catchUp(state);
  checkPlan();
  save();
}

/* ---------- screens ---------- */

// Each level of the workbook has its own look, so it is clear where you are:
// cover (today's lesson), contents (list of exercises), page (one exercise).
// today: the sky; me: a lighter sky; list: catalog and history; page: one exercise.
function setLevel(name) {
  const was = document.body.className, next = 'level-' + name;
  if (was !== next && (was === 'level-today' || name === 'today')) Motion.veil(was);
  document.body.className = next;
  paintBar();
}
// The browser bar takes the color of the page.
function paintBar() {
  const dark = document.documentElement.classList.contains('dark'), sky = document.body.className;
  document.querySelector('meta[name="theme-color"]').content = sky === 'level-today' ? (dark ? '#12305E' : '#57A0E6') : sky === 'level-me' ? (dark ? '#17386B' : '#9CC6F3') : dark ? '#0E1929' : '#F3F5F9';
}

// The end of an exercise: a stop of its own, so that the next rule does not fall out of nowhere (note 75).
// What was done, not how well. It waits for the button.
function exerciseDone(ex, inLesson, go) {
  setLevel('page');
  const card = el('div', { class: 'stop-card' }, pal(inLesson && state.step % 2 ? 'happy' : 'shine'),
    el('div', { class: 'stop-in' }, el('h1', {}, 'Упражнение сделано'), el('p', {}, el('s', {}, ex.title), okMark())));
  show(
    el('header', { class: 'zone-top' },
      el('div', { class: 'topbar' }, backLink('Выйти', () => openTab(inLesson ? 'today' : 'catalog'))),
      inLesson ? lessonBar(state.step, true) : whereLine(ex, null)),
    card,
    el('div', { class: 'spacer' }),
    el('button', { class: 'btn primary', onclick: go }, inLesson ? 'Следующее упражнение' : 'Вернуться в каталог'),
  );
  app.querySelector('.task').classList.add('stop');
  Motion.rise(card.firstChild, 160);
}

// Whose work it is: one quiet line, after the answer or under the text, never before it (note 80).
function credit(text) { return el('p', { class: 'credit' }, text); }

// Lesson progress: numbered steps, passed ones get a check mark. The current one says what is counted (note 55).
// between: nothing is open now, only the marks.
function lessonBar(step, between) {
  const now = between ? -1 : step;
  return el('div', { class: 'steps', role: 'img', 'aria-label': between ? 'Сделано упражнений: ' + step + ' из ' + LESSON_SIZE : 'Упражнение ' + (step + 1) + ' из ' + LESSON_SIZE },
    plan().map((_, k) => el('span', { class: k < step ? 'done' : k === now ? 'now' : null }, k < step ? glyph('check') : k === now ? 'Упражнение ' + (k + 1) : k + 1)));
}

// The way back: an arrow and a word. The screen returns from the side it left to.
function backLink(text, go) {
  return el('button', { class: 'link back', onclick: () => { Motion.back(); go(); } }, glyph('back'), el('span', {}, text));
}

// Where am I: lesson bar and a caption, or a note that this is free practice.
function whereLine(ex, step) {
  return step === null
    ? el('p', { class: 'domain' }, ex.domain + ' · ' + levelName(state.level).toLowerCase() + ' уровень')
    : lessonBar(step);
}

function lessonIntro() {
  if (state.began === null) { state.began = today(); save(); }
  const go = () => intro(plan()[state.step].id, state.step);
  if (state.step || !meetAgain(go)) go();
}

// step === null means the exercise was opened from the catalog.
// The exercise opens at once. The first time a type comes up, the rule and a sample lie on top of it in a dialog.
// pick: the entry stands for several variants, the level decides which one opens.
function intro(id, step) {
  Sound.page();
  const entry = step === null ? null : plan()[step];
  state.level = levelOf(id, entry);
  cur = { marks: {}, n: null, counted: false, inLesson: step !== null, score: null };
  const real = EX[id].pick ? EX[id].pick() : id;
  run(real, step, state.samples && !wasSeen(real), id);
}
// The rule comes back on another level only where the rule itself is different there (`again` in how.js), not when a number in it grows (note 69).
const ruleGroup = (id, level) => (EX[id].again || []).filter((l) => l <= level).length;
function seenKey(id) { return id + '@' + state.level; }
function wasSeen(id) { return !!state.seen[id] || [1, 2, 3, 4].some((l) => state.seen[id + '@' + l] && ruleGroup(id, l) === ruleGroup(id, state.level)); }

/* ---------- a dialog over the exercise: the rule, a sample, one main button ---------- */

// Short points instead of a block of text: easy to scan.
function points(items, cls) { return el('ul', { class: 'points' + (cls ? ' ' + cls : '') }, items.map((x) => el('li', {}, x))); }

// Lines that go one after another: numbers on a line, top to bottom.
function way(items) {
  return el('ol', { class: 'way' }, items.map((x, i) => el('li', {},
    i < items.length - 1 ? el('span', { class: 'rail', 'aria-hidden': 'true' }) : null,
    el('span', { class: 'num', 'aria-hidden': 'true' }, i + 1),
    el('span', { class: 'say' }, x))));
}

function ruleBox(ex) {
  const rule = [].concat((typeof ex.rule === 'function' ? ex.rule() : ex.rule) || ex.intro);
  return rule.length > 1 ? points(rule, 'rule') : el('p', { class: 'rule' }, rule[0]);
}

// Must never pass for the exercise itself: a flat card with a stamp that says so.
// Every card has a stamp. «Уже решено» only where it is true: tip: 'Совет' is advice without a sample,
// any other tip is the second line of the stamp.
function sampleBox(ex) {
  if (!ex.sample) return null;
  const parts = [].concat(ex.sample());
  const texts = parts.filter((x) => typeof x === 'string');
  return el('div', { class: 'sample' + ' stamped' + (ex.tip === 'Совет' ? ' tip' : '') + (ex.side ? ' side' : ''), 'data-fills': ex.fills ? (typeof ex.fills === 'function' ? ex.fills() : ex.fills).join() : null },
    ex.tip === 'Совет'
      ? el('div', { class: 'stamp' }, el('b', {}, 'Совет'))
      : el('div', { class: 'stamp' }, el('b', {}, 'Образец'), el('span', {}, ex.tip || 'уже решено')),
    el('div', { class: 'sample-body' },
      parts.filter((x) => typeof x !== 'string'),
      // One line is plain text: bullets and numbers are only for several (note 53).
      texts.length > 1 ? (ex.steps ? way(texts) : points(texts)) : texts.length ? el('p', { class: 'single' }, texts[0]) : null));
}

function closeSheet() {
  const s = document.querySelector('.sheet:not(.closing)');
  app.inert = false;
  if (tabBar) tabBar.inert = false;
  if (s) Motion.sheetOut(s);
}

// One main button. Ways out are quiet links under it: { label, fn }, empty ones are skipped.
// Closing it in any way (button, cross, tap outside, Escape) does the same as the main button.
// ex gives the badge, the rule and the sample; body replaces them.
// main may be missing: a list of choices closes by itself. cls: 'mid' puts the card in the middle.
// close is given to body when it is a function. mood: Pip looks out from behind the card. cross: a way out in the corner of a 'mid' card.
function openSheet({ title, ex, isNew, body, main, links, done, delay, cls, mood, cross }) {
  closeSheet();
  // The second tap of a double tap must not close a rule nobody has read yet. A key press has no detail.
  const born = performance.now(), early = (e) => e && e.detail && performance.now() - born < 300 + (delay || 0);
  let over = false;   // a second tap on a window that is sliding away does nothing
  const close = (e) => { if (over || early(e)) return; over = true; closeSheet(); if (done) done(); };
  const more = (links || []).filter((l) => l.fn);
  const card = el('div', { class: 'sheet-in' + (cls ? ' ' + cls : ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': title, tabindex: '-1' },
    cls === 'mid' ? (cross ? el('button', { class: 'close corner', 'aria-label': 'Закрыть', onclick: close }, glyph('cross')) : null) : el('header', { class: 'sheet-top' },
      ex ? badge(ex.domain) : null,
      el('h1', {}, title, isNew ? el('span', { class: 'new' }, 'Новое') : null),
      el('button', { class: 'close', 'aria-label': 'Закрыть', onclick: close }, glyph('cross'))),
    el('div', { class: 'sheet-body' }, typeof body === 'function' ? body(close) : body || [ruleBox(ex), sampleBox(ex)]),
    main ? el('div', { class: 'sheet-foot' },
      el('button', { class: 'btn primary', onclick: close }, main),
      more.length ? el('div', { class: 'ways' }, more.map((l) => el('button', { class: 'link', onclick: () => { if (over) return; over = true; closeSheet(); l.fn(); } }, l.label))) : null) : null);
  const sheet = el('div', { class: 'sheet' + (cls ? ' ' + cls : ''), onclick: (e) => { if (e.target === sheet) close(e); } }, el('div', { class: 'stack' + (cls ? ' ' + cls : '') }, mood ? pal(mood) : null, card));
  sheet.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  document.body.append(sheet);
  app.inert = true;
  if (tabBar) tabBar.inert = true;
  card.focus({ preventScroll: true });
  if (mood) { palOver(sheet); new ResizeObserver(() => palOver(sheet)).observe(card); new ResizeObserver(() => palOver(sheet)).observe(sheet); }
  Motion.sheetIn(sheet, delay);
}

// actions: { solve, skip } — any of them may be missing. The hint has its own button in the top bar.
function openHelp(ex, actions) {
  openSheet({
    title: 'Помощь', ex, mood: 'think', main: 'Вернуться к упражнению',
    links: [{ label: 'Показать решение', fn: actions.solve }, { label: 'Пропустить упражнение', fn: actions.skip }],
  });
}

// ask: show the rule and the sample first. listed: the entry it was opened from.
function run(id, step, ask, listed) {
  const ex = EX[id];
  let waiting = ask ? [] : null;
  const inLesson = step !== null;
  let closed = false;

  const finish = (skipped) => {
    if (closed) return;
    closed = true;
    if (skipped && id === 'list-learn') state.list = null;   // nothing to ask about later
    const got = skipped ? { skip: true } : outcome(listed || id);
    if (inLesson) {
      state.res[step] = got;
      state.step = step + 1;
      if (state.step >= LESSON_SIZE) return lessonDone(closeLesson());
      save();
      if (skipped) lessonIntro(); else exerciseDone(ex, true, lessonIntro);
    } else {
      // Opened by a person's own will: it will come more often. The answers do not count, repeats happen here.
      if (!skipped) Picker.like(state.g, pickName(listed || id));
      save();
      if (skipped) openTab('catalog'); else exerciseDone(ex, false, () => openTab('catalog'));
    }
  };

  const ctx = {
    finish: () => finish(false),
    // For exercises where mistakes are not answers: how well it went, 0 to 1.
    score(r) { cur.score = r; },
    inLesson,
    // Do it now, or when the first dialog is closed.
    ready(fn) { if (waiting) waiting.push(fn); else fn(); },
    // Standard top of an exercise screen.
    // help: { hint, solve } — what the exercise can offer right now.
    head(instruction, help) {
      const { hint, solve } = help || {};
      cur.n = null;
      return [
        el('header', { class: 'zone-top' },
          el('div', { class: 'topbar' },
            backLink('Выйти', () => openTab(inLesson ? 'today' : 'catalog')),
            hint ? el('button', { class: 'link', onclick: () => { mark('slip'); hint(); } }, 'Подсказка') : null,
            el('button', { class: 'link', onclick: () => openHelp(ex, { solve, skip: () => finish(true) }) }, 'Помощь'),
          ),
          whereLine(ex, step)),
        instruction ? el('p', { class: 'instruction' }, instruction) : null,
      ];
    },
  };
  setLevel('page');
  app.classList.remove('covered');
  ex.run(ctx);
  if (!ask) return;
  // What has to be memorized stays hidden until the dialog is closed.
  app.classList.toggle('covered', ex.domain === 'Память');
  openSheet({
    title: ex.title, ex, mood: 'think', isNew: inLesson && lessonNo() > 7 && plan()[step].fresh && !plan()[step].recall, main: 'Начать упражнение', delay: 240,
    done() {
      state.seen[seenKey(id)] = true;
      save();
      app.classList.remove('covered');
      const jobs = waiting;
      waiting = null;
      jobs.forEach((fn) => fn());
    },
  });
}

/* ---------- shared blocks ---------- */

function counter(n, total, word) {
  cur.n = n;
  if (total > 1) cur.counted = true;
  // Steps inside one exercise: full words and dots. Dots alone (note 49) and long bars (note 54) were both a puzzle.
  return total > 1 ? el('p', { class: 'hint counter' },
    el('b', {}, (word || 'Пример') + ' ' + (n + 1) + ' из ' + total),
    el('span', { class: 'pips', 'aria-hidden': 'true' }, Array.from({ length: total }, (_, k) => el('span', { class: k < n ? 'done' : k === n ? 'now' : null })))) : null;
}

// Semantic result banner: green with a check mark, red with a cross.
// Extra arguments are the explanation: strings become short paragraphs inside the banner.
function banner(kind, icon, text, extra) {
  Sound.verdict(kind);
  // Pip is glad aloud once per exercise: with the first right answer. Later it is just «Верно».
  if (kind === 'good' && /^Верно[.]/.test(text)) {
    if (cur.cheer === undefined) cur.cheer = cur.n;
    if (cur.cheer === cur.n) text = 'Ура, верно!' + text.slice(6);
  }
  return el('div', { class: 'feedback ' + kind, role: 'status' },
    el('div', { class: 'fb-head' },
      el('span', { class: 'ico', 'aria-hidden': 'true' }, glyph(icon)),
      el('span', {}, text)),
    extra.flat().filter(Boolean).map((x) => (typeof x === 'string' ? el('p', { class: 'why' }, x) : x)));
}
function feedback(ok, text, ...extra) { mark(ok ? 'ok' : 'slip'); return banner(ok ? 'good' : 'bad', ok ? 'check' : 'cross', text, extra); }
// Neutral banner for a solution that was shown on request.
function solution(text, ...extra) { mark('solved'); return banner('info', 'arrow', text, extra); }

// A wrong answer is not the end: what is right stays, the rest can be done again. The answer is shown only on request.
// Goes to the dock in place of «Дальше».
function fixRow(fix, reveal) {
  // «Исправить» stands where «Проверить» was: the second touch of a trembling finger must not skip the marks.
  const born = performance.now();
  return el('div', { class: 'row fix' },
    el('button', { class: 'btn', onclick: reveal }, 'Показать ответ'),
    el('button', { class: 'btn primary', onclick: () => { if (performance.now() - born > 400) fix(); } }, 'Исправить'));
}
const MISS = 'Не совсем. Есть ошибки.';
// For a search of all that fit: how many are not found yet, how many do not belong.
function missTail(missed, extra) { return [missed ? 'Не найдено: ' + missed + '.' : '', extra ? 'Лишних: ' + extra + '.' : ''].filter(Boolean).join(' '); }
const AGAIN = 'Не совсем. Ещё раз?';

// One quiet line of help; nothing when there is nothing to say.
function hintLine(text) { return text ? el('p', { class: 'hint' }, text) : null; }

// Neutral status line (progress, soft messages).
function note(text) {
  return el('p', { class: 'note', role: 'status' }, text);
}

/* Multiple choice. item: { prompt: string | node | (hinted) => node, options: [], right, note, tip }
   Optional: hops (labels between the numbers of a series), demo(app) — plays the hint on the screen.
   opts: { instruction, hint, word, grid } */
// An item may have its own question (ask), pictures instead of words (look) and its own line for an opened answer (said).
function quiz(ctx, items, opts) {
  let n = 0;
  next();

  function next() {
    if (n >= items.length) return ctx.finish();
    const it = items[n];
    let chosen = null, tried = [], solved = false, just = false;   // tried: wrong answers, the others can still be chosen
    let gone = [];   // options crossed out by a hint
    let hinted = false, hops = null, peek = false, more = false;
    draw();

    function hint() {
      just = false;   // the message about the last try gives way to the hint
      // The second press plays the same hint again.
      if (!hinted) {
        hinted = true;
        gone = sample(it.options.filter((o) => o !== it.right && !tried.includes(o)), it.options.length - 2 - tried.length);
        if (it.hops) hops = hopLine(it.seq.concat('?'), it.hops);
        draw();
      } else if (it.more && !more) { more = true; draw(); }   // the second press says the rule
      if (hops) hops.play();
      if (it.demo) it.demo(app);
    }

    function draw() {
      const left = it.options.filter((o) => !tried.includes(o) && !gone.includes(o));
      // With one answer left there is nothing to choose from: the right one is shown.
      const answered = solved || chosen === it.right || (tried.length > 0 && left.length < 2), miss = !answered && tried.length > 0;
      const canHint = opts.help && !answered && (!hinted || hops || it.demo || (it.more && !more));
      const ok = chosen === it.right;
      let prompt = typeof it.prompt === 'function' ? it.prompt(hinted, answered) : it.prompt;
      if (it.seq) {
        // A series with an empty place at the end, drawn like every other input place.
        prompt = [
          hops && !answered ? hops : el('div', { class: 'expr seq' },
            it.seq.map((t) => el('span', {}, t + ',')),
            el('span', { class: 'slot' + (answered ? ' filled ok' : ' active') }, answered ? it.right : caret())),
          it.below ? it.below() : null,
        ];
      }
      show(
        ctx.head(it.ask || opts.instruction, { hint: canHint ? hint : null }),
        counter(n, items.length, opts.word),
        typeof prompt === 'string' ? el('p', { class: 'quote' }, prompt) : prompt,
        it.clue ? el('p', { class: 'hint' }, it.clue) : null,
        opts.text && peek ? el('p', { class: 'text' }, opts.text) : null,
        opts.text && !answered ? el('button', { class: 'link peek', onclick: () => { peek = !peek; just = false; draw(); } }, peek ? 'Закрыть текст' : 'Открыть текст') : null,
        answered ? null : hinted ? clueBox((more && it.more) || it.tip || opts.tip || 'Два неверных ответа убраны.') : hintLine(n === 0 && !tried.length && opts.hint),
        el('div', { class: 'choices' + (it.row ? ' row' : it.look ? ' faces' + (it.options.length === 3 ? ' three' : '') : opts.grid ? ' two' : '') }, it.options.map((o, k) => el('button', {
          'aria-label': it.look ? (it.lookName || 'Портрет') + ' ' + (k + 1) : null,
          class: 'btn' + (answered && o === it.right ? ' right' : '') + (tried.includes(o) ? ' wrong' : '') + (!answered && gone.includes(o) ? ' gone' : ''),
          disabled: tried.includes(o) || (answered ? o !== it.right : gone.includes(o)),
          onclick: answered ? null : () => { chosen = o; just = o !== it.right; if (just) tried.push(o); draw(); },
        }, it.look ? [it.look(o), answered && o === it.right ? el('span', { class: 'facemark' }, glyph('check')) : tried.includes(o) ? el('span', { class: 'facemark no' }, glyph('cross')) : null] : o))),
        answered ? (solved ? solution : (t, w) => feedback(ok, t, w))(ok ? 'Верно.' : it.said ? (solved ? '' : 'Не совсем. ') + it.said : (solved ? 'Верно: ' : 'Не совсем. Верно: ') + String(it.right).replace(/[.!?…]+$/, '') + '.', it.note)
          : miss && just ? feedback(false, 'Не совсем. Выберите ещё.') : null,
        el('div', { class: 'spacer' }),
        answered ? el('button', { class: 'btn primary', onclick: () => { n++; next(); } }, 'Дальше')
          : miss ? el('button', { class: 'btn low', onclick: () => { solved = true; draw(); } }, 'Показать ответ') : null,
      );
      // Under a tall picture the panel would cover the answers that can still be chosen. After the answer the picture matters again.
      if (it.row && (miss || answered)) {
        const row = app.querySelector('.choices');   // the panel gets its height a moment later
        setTimeout(() => { if (row.isConnected) window.scrollTo({ top: miss ? document.documentElement.scrollHeight : 0, behavior: 'smooth' }); }, 300);
      }
    }
  }
}

// Clears the whole answer at once. A slip of the finger is not a loss: the button turns into «Вернуть» (note 79).
// One per example, it lives through redraws. isEmpty(), keep() → what to put back, clear(), restore(kept).
function wiper({ isEmpty, keep, clear, restore }) {
  let kept = null;
  const node = el('button', { class: 'btn wipe' });
  function sync() {
    if (!isEmpty()) kept = null;
    node.disabled = isEmpty() && !kept;
    node.replaceChildren(kept ? glyph('undo') : el('span', { class: 'sign', 'aria-hidden': 'true' }, glyph('cross')), el('span', {}, kept ? 'Вернуть' : 'Стереть всё'));
    return node;
  }
  node.addEventListener('click', () => {
    if (kept) { const k = kept; kept = null; restore(k); } else { const k = keep(); clear(); kept = k; }
    sync();
  });
  return sync;
}
// «Стереть» takes one sign away: a bare cross, and on the number pad the word alone, the key is too narrow for both (F-16). An arrow looked like the way back (note 110). «Стереть всё» has its cross in a disc.
function eraseLabel() { return el('span', { class: 'withicon' }, glyph('cross'), 'Стереть'); }

function numpad(onDigit, onErase, digits) {
  const ds = digits || [1, 2, 3, 4, 5, 6, 7, 8, 9];
  return el('div', { class: 'numpad' + (digits ? ' short' : '') },
    ds.map((d) => el('button', { class: 'btn', onclick: () => onDigit(String(d)) }, d)),
    onErase ? el('button', { class: 'btn erase', onclick: onErase }, 'Стереть') : null,
    digits ? null : el('button', { class: 'btn', onclick: () => onDigit('0') }, 0),
  );
}

/* Typed number answer. item: { prompt: string | node | ({ hinted, checked }) => node, answer: number, unit, tip,
   show() -> picture for the tip, demo(app) plays the hint, reveal(app) plays the solution on the picture }
   opts.from, opts.total: this is a part of a longer row of examples */
function numeric(ctx, items, opts) {
  let n = 0;
  next();

  function next() {
    if (n >= items.length) return ctx.finish();
    const it = items[n];
    let value = '', checked = false, ok = false, clue = null, solved = false;
    draw();

    function draw() {
      const miss = checked && !ok && !solved;
      const reveal = () => { solved = true; checked = true; value = String(it.answer); draw(); };
      show(
        ctx.head(opts.instruction, checked ? null : {
          hint: it.tip ? () => {
            if (!clue) { clue = clueBox(it.tip, it.show && it.show()); draw(); }
            else if (!clue.more && it.answer > 9) { clue.more = true; clue.append(el('p', {}, 'Ответ начинается с цифры ' + String(it.answer)[0] + '.')); draw(); }
            clue.play();
            if (it.demo) it.demo(app);
          } : null,
          solve: reveal,
        }),
        counter(n + (opts.from || 0), opts.total || items.length, opts.word),
        typeof it.prompt === 'string' ? el('p', { class: opts.big ? 'sum' : 'quote' }, it.prompt)
          : typeof it.prompt === 'function' ? it.prompt({ hinted: !!clue, checked: checked && !miss }) : it.prompt,
        el('div', { class: 'answerbox' + (checked ? (solved ? '' : ok ? ' ok' : ' bad') : ' active'), 'aria-live': 'polite' }, it.unit || '', value, checked ? null : caret()),
        checked
          ? [solved
            ? solution('Решение: ' + (it.unit || '') + it.answer + '.', it.why)
            : ok ? feedback(true, 'Верно.', it.why) : feedback(false, AGAIN)]
          : [
            clue,
            numpad((d) => { if (value.length < 4) value += d; draw(); }, () => { value = value.slice(0, -1); draw(); }),
          ],
        el('div', { class: 'spacer' }),
        miss ? fixRow(() => { checked = false; value = ''; draw(); }, reveal) : checked
          ? el('button', { class: 'btn primary', onclick: () => { n++; next(); } }, 'Дальше')
          : el('button', {
            class: 'btn primary',
            disabled: !value,
            onclick: () => { ok = Number(value) === it.answer; checked = true; draw(); },
          }, 'Проверить'),
      );
      if (checked && !miss && it.reveal) it.reveal(app);
    }
  }
}

/* Fill the gaps by tapping options.
   item: { parts: (string|null)[], options: [], check(fills) -> bool, solution: string }
   opts: { instruction, word, kind: 'expr' | 'letters', what: 'знак' | 'букву' } */
function slotFill(ctx, items, opts) {
  let n = 0;
  next();

  function next() {
    if (n >= items.length) return ctx.finish();
    const it = items[n];
    const gaps = it.parts.filter((p) => p === null).length;
    let fills = new Array(gaps).fill(null);
    let active = 0, checked = false, ok = false, solved = false, fixed = false;
    draw();

    function put(v) {
      fills[active] = v;
      const free = fills.indexOf(null);
      if (free !== -1) active = free;
      draw();
    }

    function draw() {
      let g = -1;
      const full = fills.every(Boolean), miss = checked && !ok && !solved;
      const wrong = (k) => !ok && !(it.fills && fills[k] === it.fills[k]);
      const reveal = () => { fills = it.fills.slice(); solved = true; checked = true; draw(); };
      const row = it.parts.map((p) => {
        if (p !== null) return el('span', {}, p);
        g++;
        const k = g;
        return el('button', {
          class: 'slot' + (fills[k] ? ' filled' : '') + (checked && !solved ? (wrong(k) ? ' bad' : ' ok') : '') + (!checked && !fills[k] && active === k ? ' active' : ''),
          'aria-label': 'Место ' + (k + 1),
          disabled: checked,
          onclick: () => { fills[k] = null; active = k; draw(); },
        }, fills[k] || (!checked && active === k ? caret() : ''));
      });
      const hintText = full
        ? 'Чтобы убрать ' + opts.what + ', нажмите на ' + (opts.kind === 'letters' ? 'неё' : 'него') + '.'
        : 'Выберите ' + opts.what + ' для синей клетки.';
      show(
        ctx.head(opts.instruction, checked || !it.fills ? null : {
          hint: fills.every((v, i) => v === it.fills[i]) ? null : () => {
            // First a wrong one is put right, then an empty place is filled. The answer goes from its button to the cell by itself.
            const wrong = fills.findIndex((v, i) => v !== null && v !== it.fills[i]), k = wrong !== -1 ? wrong : active, from = [...app.querySelectorAll('.pad .btn')].find((b) => b.textContent === it.fills[k]);
            const at = [...app.querySelectorAll('.pad .btn')].indexOf(from);
            active = k;
            fixed = wrong !== -1;
            put(it.fills[k]);
            fixed = false;
            const node = app.querySelectorAll('.pad .btn')[at];
            if (node) { Motion.press(node); Motion.fly({ r: node.getBoundingClientRect() }, app.querySelectorAll('.task .slot')[k], 160); }
          },
          solve: reveal,
        }),
        counter(n, items.length, opts.word),
        it.clue ? el('p', { class: 'hint' }, it.clue) : null,
        el('div', { class: 'expr ' + opts.kind }, row),
        checked
          ? [solved
            ? solution('Решение:', el('p', { class: 'answer' }, it.solution), it.why)
            : ok ? feedback(true, 'Верно.', it.why) : feedback(false, MISS)]
          : [
            fixed ? clueBox('Здесь была ошибка. Теперь верно.') : hintLine((full || n === 0) && hintText),
            el('div', { class: 'pad n' + (it.options.length > 6 ? 8 : it.options.length) }, it.options.map((o) => el('button', { class: 'btn', onclick: () => put(o) }, o))),
          ],
        el('div', { class: 'spacer' }),
        miss ? fixRow(() => { checked = false; fills = fills.map((v, k) => (wrong(k) ? null : v)); active = fills.indexOf(null); draw(); }, reveal) : checked
          ? el('button', { class: 'btn primary', onclick: () => { n++; next(); } }, 'Дальше')
          : el('button', {
            class: 'btn primary',
            disabled: !full,
            onclick: () => { ok = it.check(fills); checked = true; draw(); },
          }, 'Проверить'),
      );
    }
  }
}

/* Put words in order by tapping them.
   item: { prompt, words: [], extra: [] (words that do not belong), full: string, note } */
function assemble(ctx, items, opts) {
  let n = 0;
  next();

  function next() {
    if (n >= items.length) return ctx.finish();
    const it = items[n];
    const bank = shuffle(it.words.concat(it.extra || []));
    let put = new Array(it.words.length).fill(null);   // places hold indexes of the bank
    let checked = false, ok = false, solved = false;
    const wipe = wiper({ isEmpty: () => put.every((b) => b === null), keep: () => put.slice(), clear() { put = put.map(() => null); draw(); }, restore(k) { put = k; draw(); } });
    draw();

    function hint() {
      // The first place that is empty or wrong gets its word.
      const k = put.findIndex((b, i) => b === null || bank[b] !== it.words[i]);
      const keep = put.slice(0, k);
      const b = bank.findIndex((w, i) => w === it.words[k] && !keep.includes(i));
      put = put.map((x, i) => (i === k ? b : x === b ? null : x));
      draw();
      const node = app.querySelectorAll('.bank .btn')[b];
      Motion.press(node);
      Motion.fly({ r: node.getBoundingClientRect() }, app.querySelectorAll('.phrase .wslot')[k], 160);
    }

    function draw() {
      const full = !put.includes(null);
      const at = put.indexOf(null), miss = checked && !ok && !solved;
      const done = checked && solved ? it.words : put.map((b) => (b === null ? '' : bank[b]));
      show(
        ctx.head(opts.instruction, checked ? null : {
          hint: put.every((b, i) => b !== null && bank[b] === it.words[i]) ? null : hint,
          solve: () => { solved = true; checked = true; draw(); },
        }),
        counter(n, items.length, opts.word),
        el('p', { class: 'quote' }, it.prompt),
        el('div', { class: 'phrase' }, done.map((w, k) => el('button', {
          class: 'slot wslot' + (w ? ' filled' : '') + (checked && !solved ? (w === it.words[k] ? ' ok' : ' bad') : '') + (!checked && k === at ? ' active' : ''),
          'aria-label': w || 'Место ' + (k + 1),
          disabled: checked,
          onclick: () => { put[k] = null; draw(); },
        }, w || (!checked && k === at ? caret() : '')))),
        checked
          ? (solved ? solution('Решение показано.', it.note) : ok ? feedback(true, 'Верно.', it.note) : feedback(false, MISS))
          : [
            hintLine(full ? 'Чтобы убрать слово, нажмите на него.' : n === 0 && 'Нажимайте на слова по порядку.'),
            el('div', { class: 'bank' + (bank.length > 4 ? ' tight' : '') }, bank.map((w, b) => el('button', {
              class: 'btn' + (put.includes(b) ? ' used' : ''), disabled: put.includes(b) || full,
              onclick: () => { put[at] = b; draw(); },
            }, w))),
            wipe(),
          ],
        el('div', { class: 'spacer' }),
        miss ? fixRow(() => { checked = false; put = put.map((b, i) => (bank[b] === it.words[i] ? b : null)); draw(); }, () => { solved = true; draw(); }) : checked
          ? el('button', { class: 'btn primary', onclick: () => { n++; next(); } }, 'Дальше')
          : el('button', {
            class: 'btn primary', disabled: !full,
            onclick: () => {
              // Another order that is just as right becomes the right one.
              const said = put.map((b) => bank[b]).join(' '), same = (it.alts || []).find((a) => a === said);
              if (same) it.words = same.split(' ');
              ok = put.every((b, i) => bank[b] === it.words[i]);
              checked = true;
              draw();
            },
          }, 'Проверить'),
      );
    }
  }
}

/* Read or think, then confirm. Nothing is checked. */
function readScreen(ctx, instruction, body, button, tip, next) {
  show(
    ctx.head(instruction),
    body,
    tip ? el('p', { class: 'hint' }, tip) : null,
    el('div', { class: 'spacer' }),
    el('button', { class: 'btn primary', onclick: next || (() => ctx.finish()) }, button),
  );
}

// A second tap right after the first one would take the mark away again: an unsteady finger does that.
let lastTap = { t: 0, k: -1 };
document.addEventListener('click', (e) => {
  const b = e.detail && e.target.closest && e.target.closest('.lifes button, .labels button');
  if (!b) return;
  const k = [...b.parentNode.children].indexOf(b), t = performance.now();
  if (k === lastTap.k && t - lastTap.t < 350) { e.stopPropagation(); e.preventDefault(); }
  lastTap = { t, k };
}, true);
