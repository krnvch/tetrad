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
const COUNT_WORDS = ['ноль', 'одно', 'два', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь'];

// One level for all exercises, chosen by hand on the cover. What each level means: docs/08-levels.md.
const LEVELS = [[1, 'Легче'], [2, 'Обычный'], [3, 'Труднее']];
// byLevel('a', 'b', 'c') gives the value for the current level.
function byLevel(...values) { return values[state.level - 1]; }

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
  const key = ['.instruction', '.counter', 'h1'].map((q) => { const n = app.querySelector(q); return n ? n.textContent : ''; }).join('|');
  const same = key === screenKey;
  if (!same) window.scrollTo(0, 0);
  screenKey = key;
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
function fresh(kind, keys) {
  const used = (state.recent[kind] || []).filter((k) => keys.includes(k));
  const free = keys.filter((k) => !used.includes(k));
  const key = pick(free.length ? free : keys.filter((k) => k !== used[used.length - 1]));
  state.recent[kind] = (free.length ? used : []).concat(key);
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

const freshState = () => ({ level: 2, lesson: 0, step: 0, doneOn: null, list: 0, recent: {}, done: {}, seen: {} });
let state = load() || freshState();
delete state.log; delete state.schulte;   // left over from older builds
if (![1, 2, 3].includes(state.level)) state.level = 2;
// Samples were rewritten: show each of them once more.
if (state.samples !== 3) { state.samples = 3; state.seen = {}; }

// lesson: which one is open, counted from zero. doneOn: the day it was finished, or null.
if (!Number.isInteger(state.lesson) || state.lesson < 0) state.lesson = 0;
if (state.doneOn === undefined) state.doneOn = state.step >= lessonSize() ? 'before' : null;   // finished in an older build

function plan() { return lessonPlan(state.lesson); }
function lessonSize() { return plan().length; }
function lessonNo() { return state.lesson + 1; }

// A new day starts at four in the morning, so a late evening still counts as the same day.
function today() {
  const d = new Date(Date.now() - 4 * 3600e3);
  return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
}
// The next lesson opens on another day after the last one was finished. An unfinished lesson waits as long as needed.
function lessonDue() { return state.doneOn !== null && state.doneOn !== today(); }
function openLesson(n) {
  state.lesson = Math.max(0, n);
  state.step = 0;
  state.doneOn = null;
  save();
}
// The phone keeps the page open overnight: look at the calendar when the person comes back to the cover.
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && document.body.className === 'level-cover' && !document.querySelector('.sheet:not(.closing)') && lessonDue()) home();
});

/* ---------- screens ---------- */

// Each level of the workbook has its own look, so it is clear where you are:
// cover (today's lesson), contents (list of exercises), page (one exercise).
function setLevel(name) {
  const was = document.body.className;
  if (was !== 'level-' + name && (was === 'level-cover' || name === 'cover')) Motion.veil(was);
  document.body.className = 'level-' + name;
  // The browser bar takes the color of the page.
  document.querySelector('meta[name="theme-color"]').content = name === 'cover' ? '#57A0E6' : '#F3F5F9';
}

// Section badges of the lesson in one row, with the names under them.
function sections() {
  const names = uniq(plan().map((id) => EX[id].domain));
  const text = names.join(', ').toLowerCase();
  return [
    el('div', { class: 'badges' }, names.map((d) => badge(d))),
    el('p', { class: 'names' }, text[0].toUpperCase() + text.slice(1)),
  ];
}

// Lesson progress: numbered steps, passed ones get a check mark. The current one says what is counted (note 55).
function lessonBar(step) {
  return el('div', { class: 'steps', role: 'img', 'aria-label': 'Упражнение ' + Math.min(step + 1, lessonSize()) + ' из ' + lessonSize() },
    plan().map((_, k) => el('span', { class: k < step ? 'done' : k === step ? 'now' : null }, k < step ? glyph('check') : k === step ? 'Упражнение ' + (k + 1) : k + 1)));
}

// The same on the cover: one segment per exercise of today's lesson.
function coverBar(step) {
  return el('div', { class: 'lbar', role: 'img', 'aria-label': 'Сделано упражнений: ' + step + ' из ' + lessonSize() },
    plan().map((_, k) => el('span', { class: k < step ? 'done' : k === step ? 'now' : null })));
}

function home() {
  if (lessonDue()) openLesson(state.lesson + 1);
  const total = lessonSize();
  // A repeat that has not gone past its first exercise is still a finished lesson.
  const done = state.step >= total || (state.doneOn !== null && state.step === 0);
  const started = state.step > 0 && !done;
  setLevel('cover');
  Sound.page();
  show(
    el('button', { class: 'gear', 'aria-label': 'Настройки. Уровень ' + state.level, onclick: openSettings }, glyph('gear'), 'Уровень ' + state.level),
    el('div', { class: 'cover' },
      mascot(),
      el('p', { class: 'kicker' }, NAME),
      el('h1', {}, 'Урок ' + lessonNo()),
      coverBar(done ? total : state.step),
      done
        ? el('p', {}, 'Урок на сегодня сделан. Следующий завтра.')
        : el('p', {}, started ? 'Сделано упражнений: ' + state.step + ' из ' + total + '.' : 'В уроке ' + COUNT_WORDS[total] + ' упражнений. Около\u00a015\u00a0минут.'),
      el('div', { class: 'wavy' }),
      sections(),
    ),
    el('div', { class: 'spacer' }),
    done
      ? el('button', { class: 'btn primary', onclick: () => { state.step = 0; save(); lessonIntro(); } }, 'Пройти урок ещё раз')
      : el('button', { class: 'btn primary', onclick: lessonIntro }, started ? 'Продолжить урок' : 'Начать урок'),
    el('button', { class: 'btn', onclick: catalog }, 'Все упражнения'),
  );
}

function catalog() {
  const blocks = [];
  for (const d of DOMAINS) {
    const ids = ORDER.filter((id) => EX[id].domain === d && !EX[id].hidden);
    if (!ids.length) continue;
    blocks.push(el('div', { class: 'group' }, badge(d), el('div', {}, el('h2', {}, d), el('p', {}, ABOUT[d]))));
    for (const id of ids) {
      blocks.push(el('button', { class: 'btn item', onclick: () => intro(id, null) },
        el('span', { class: 'name' }, EX[id].title, EX[id].isNew ? el('span', { class: 'new' }, 'Новое') : null),
        state.done[id] ? el('span', { class: 'mark' }, 'сделано') : null,
      ));
    }
  }
  setLevel('contents');
  Sound.page();
  show(
    el('div', { class: 'topbar' }, backLink('Назад', home)),
    el('h1', {}, 'Все упражнения'),
    el('p', { class: 'hint' }, 'Выбирайте любое, в любом порядке.'),
    blocks,
  );
}

// The way back: an arrow and a word. The screen returns from the side it left to.
function backLink(text, go) {
  return el('button', { class: 'link back', onclick: () => { Motion.back(); go(); } }, glyph('back'), el('span', {}, text));
}

// Where am I: lesson bar and a caption, or a note that this is free practice.
function whereLine(ex, step) {
  return step === null
    ? el('p', { class: 'domain' }, ex.domain + ' · уровень ' + state.level)
    : lessonBar(step);
}

function lessonIntro() { intro(plan()[state.step], state.step); }

// step === null means the exercise was opened from the catalog.
// The exercise opens at once. The first time a type comes up, the rule and a sample lie on top of it in a dialog.
// pick: the entry stands for several variants, the level decides which one opens.
function intro(id, step) {
  Sound.page();
  const real = EX[id].pick ? EX[id].pick() : id;
  run(real, step, !state.seen[seenKey(real)], id);
}
// A rule that changes with the level is explained once per level.
function seenKey(id) { return typeof EX[id].rule === 'function' ? id + '@' + state.level : id; }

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
  return el('div', { class: 'sample' + ' stamped' + (ex.tip === 'Совет' ? ' tip' : '') + (ex.side ? ' side' : ''), 'data-fills': ex.fills ? ex.fills.join() : null },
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
  if (s) Motion.sheetOut(s);
}

// One main button. Ways out are quiet links under it: { label, fn }, empty ones are skipped.
// Closing it in any way (button, cross, tap outside, Escape) does the same as the main button.
// ex gives the badge, the rule and the sample; body replaces them.
function openSheet({ title, ex, body, main, links, done, delay }) {
  closeSheet();
  // The second tap of a double tap must not close a rule nobody has read yet. A key press has no detail.
  const born = performance.now(), early = (e) => e && e.detail && performance.now() - born < 450 + (delay || 0);
  const close = (e) => { if (early(e)) return; closeSheet(); if (done) done(); };
  const more = (links || []).filter((l) => l.fn);
  const card = el('div', { class: 'sheet-in', role: 'dialog', 'aria-modal': 'true', 'aria-label': title, tabindex: '-1' },
    el('header', { class: 'sheet-top' },
      ex ? badge(ex.domain) : null,
      el('h1', {}, title),
      el('button', { class: 'close', 'aria-label': 'Закрыть', onclick: close }, glyph('cross'))),
    el('div', { class: 'sheet-body' }, body || [ruleBox(ex), sampleBox(ex)]),
    el('div', { class: 'sheet-foot' },
      el('button', { class: 'btn primary', onclick: close }, main),
      more.length ? el('div', { class: 'ways' }, more.map((l) => el('button', { class: 'link', onclick: () => { closeSheet(); l.fn(); } }, l.label))) : null));
  const sheet = el('div', { class: 'sheet', onclick: (e) => { if (e.target === sheet) close(e); } }, card);
  sheet.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  document.body.append(sheet);
  app.inert = true;
  card.focus({ preventScroll: true });
  Motion.sheetIn(sheet, delay);
}

// actions: { solve, skip } — any of them may be missing. The hint has its own button in the top bar.
function openHelp(ex, actions) {
  openSheet({
    title: 'Помощь', ex, main: 'Вернуться к упражнению',
    links: [{ label: 'Показать решение', fn: actions.solve }, { label: 'Пропустить упражнение', fn: actions.skip }],
  });
}

// For the lab only: any lesson at once, without waiting for tomorrow.
function lessonJump(changed) {
  const name = el('p', { class: 'jump-name', role: 'status' });
  const back = el('button', { class: 'btn', onclick: () => go(-1) }, 'Прошлый урок');
  const paint = () => { name.textContent = 'Открыт урок ' + lessonNo(); back.disabled = state.lesson === 0; };
  const go = (d) => { openLesson(state.lesson + d); changed(); paint(); };
  paint();
  return el('div', { class: 'jump' }, name, el('p', { class: 'hint' }, 'Урок — это один день. Только для опытов.'),
    el('div', { class: 'jump-ways' }, back, el('button', { class: 'btn', onclick: () => go(1) }, 'Следующий урок')));
}

// The level is a setting for testing: later the app will choose it by itself (docs/backlog.md).
function openSettings() {
  const box = el('div', { class: 'levels', role: 'radiogroup', 'aria-label': 'Уровень упражнений' });
  const paint = () => box.replaceChildren(...LEVELS.map(([n, name]) => el('button', {
    class: 'btn level', role: 'radio', 'aria-checked': String(state.level === n),
    onclick: () => { state.level = n; save(); paint(); },
  }, el('span', { class: 'num' }, n), el('span', {}, name), state.level === n ? glyph('check') : null)));
  paint();
  let jumped = false;
  openSheet({
    title: 'Уровень',
    body: [el('p', { class: 'rule' }, 'Для всех упражнений, и в уроке тоже.'), box, CAN_JUMP ? lessonJump(() => { jumped = true; }) : null],
    main: 'Готово',
    done() {
      if (jumped) return home();
      const gear = app.querySelector('.gear');
      if (!gear) return;
      gear.lastChild.textContent = 'Уровень ' + state.level;
      gear.setAttribute('aria-label', 'Настройки. Уровень ' + state.level);
    },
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
    if (!skipped) state.done[listed || id] = true;
    else if (id === 'list-learn') state.list = null;   // nothing to ask about later
    if (inLesson) {
      state.step = step + 1;
      save();
      if (state.step >= lessonSize()) { state.doneOn = today(); save(); lessonDone(); } else lessonIntro();
    } else {
      save();
      catalog();
    }
  };

  const ctx = {
    finish: () => finish(false),
    inLesson,
    // Do it now, or when the first dialog is closed.
    ready(fn) { if (waiting) waiting.push(fn); else fn(); },
    // Standard top of an exercise screen.
    // help: { hint, solve } — what the exercise can offer right now.
    head(instruction, help) {
      const { hint, solve } = help || {};
      return [
        el('header', { class: 'zone-top' },
          el('div', { class: 'topbar' },
            backLink('Выйти', inLesson ? home : catalog),
            hint ? el('button', { class: 'link', onclick: hint }, 'Подсказка') : null,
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
    title: ex.title, ex, main: 'Начать упражнение', delay: 240,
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

function lessonDone() {
  setLevel('cover');
  Sound.done();
  show(
    el('div', { class: 'cover' },
      mascot(),
      el('p', { class: 'kicker' }, NAME),
      el('h1', {}, 'Урок ' + lessonNo() + ' сделан'),
      coverBar(lessonSize()),
      el('p', {}, 'Следующий урок завтра.'),
      el('div', { class: 'wavy' }),
      sections(),
    ),
    el('div', { class: 'spacer' }),
    el('button', { class: 'btn primary', onclick: home }, 'На главную'),
  );
  Motion.lessonDone();
}

/* ---------- shared blocks ---------- */

function counter(n, total, word) {
  // Steps inside one exercise: full words and dots. Dots alone (note 49) and long bars (note 54) were both a puzzle.
  return total > 1 ? el('p', { class: 'hint counter' },
    el('b', {}, (word || 'Пример') + ' ' + (n + 1) + ' из ' + total),
    el('span', { class: 'pips', 'aria-hidden': 'true' }, Array.from({ length: total }, (_, k) => el('span', { class: k < n ? 'done' : k === n ? 'now' : null })))) : null;
}

// Semantic result banner: green with a check mark, red with a cross.
// Extra arguments are the explanation: strings become short paragraphs inside the banner.
function banner(kind, icon, text, extra) {
  Sound.verdict(kind);
  return el('div', { class: 'feedback ' + kind, role: 'status' },
    el('div', { class: 'fb-head' },
      el('span', { class: 'ico', 'aria-hidden': 'true' }, glyph(icon)),
      el('span', {}, text)),
    extra.flat().filter(Boolean).map((x) => (typeof x === 'string' ? el('p', { class: 'why' }, x) : x)));
}
function feedback(ok, text, ...extra) { return banner(ok ? 'good' : 'bad', ok ? 'check' : 'cross', text, extra); }
// Neutral banner for a solution that was shown on request.
function solution(text, ...extra) { return banner('info', 'arrow', text, extra); }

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
      let prompt = typeof it.prompt === 'function' ? it.prompt(hinted) : it.prompt;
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
        ctx.head(opts.instruction, { hint: canHint ? hint : null }),
        counter(n, items.length, opts.word),
        typeof prompt === 'string' ? el('p', { class: 'quote' }, prompt) : prompt,
        it.clue ? el('p', { class: 'hint' }, it.clue) : null,
        opts.text && peek ? el('p', { class: 'text' }, opts.text) : null,
        opts.text && !answered ? el('button', { class: 'link peek', onclick: () => { peek = !peek; just = false; draw(); } }, peek ? 'Закрыть текст' : 'Открыть текст') : null,
        answered ? null : hinted ? clueBox((more && it.more) || it.tip || opts.tip || 'Два неверных ответа убраны.') : hintLine(n === 0 && !tried.length && opts.hint),
        el('div', { class: 'choices' + (opts.grid ? ' two' : '') }, it.options.map((o) => el('button', {
          class: 'btn' + (answered && o === it.right ? ' right' : '') + (tried.includes(o) ? ' wrong' : '') + (!answered && gone.includes(o) ? ' gone' : ''),
          disabled: tried.includes(o) || (answered ? o !== it.right : gone.includes(o)),
          onclick: answered ? null : () => { chosen = o; just = o !== it.right; if (just) tried.push(o); draw(); },
        }, o))),
        answered ? (solved ? solution : (t, w) => feedback(ok, t, w))(ok ? 'Верно.' : (solved ? 'Верно: ' : 'Не совсем. Верно: ') + String(it.right).replace(/[.!?…]+$/, '') + '.', it.note)
          : miss && just ? feedback(false, 'Не совсем. Выберите ещё.') : null,
        el('div', { class: 'spacer' }),
        answered ? el('button', { class: 'btn primary', onclick: () => { n++; next(); } }, 'Дальше')
          : miss ? el('button', { class: 'btn low', onclick: () => { solved = true; draw(); } }, 'Показать ответ') : null,
      );
    }
  }
}

// Clears the whole answer at once. «Стереть» alone always means one step back.
function wipeButton(fn, off) { return el('button', { class: 'btn wipe', disabled: off, onclick: fn }, 'Стереть всё'); }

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
            el('div', { class: 'pad n' + Math.min(it.options.length, 6) }, it.options.map((o) => el('button', { class: 'btn', onclick: () => put(o) }, o))),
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
            wipeButton(() => { put = put.map(() => null); draw(); }, put.every((b) => b === null)),
          ],
        el('div', { class: 'spacer' }),
        miss ? fixRow(() => { checked = false; put = put.map((b, i) => (bank[b] === it.words[i] ? b : null)); draw(); }, () => { solved = true; draw(); }) : checked
          ? el('button', { class: 'btn primary', onclick: () => { n++; next(); } }, 'Дальше')
          : el('button', {
            class: 'btn primary', disabled: !full,
            onclick: () => { ok = put.every((b, i) => bank[b] === it.words[i]); checked = true; draw(); },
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
  const b = e.detail && e.target.closest && e.target.closest('.lifes button, .orders button, .labels button');
  if (!b) return;
  const k = [...b.parentNode.children].indexOf(b), t = performance.now();
  if (k === lastTap.k && t - lastTap.t < 350) { e.stopPropagation(); e.preventDefault(); }
  lastTap = { t, k };
}, true);
