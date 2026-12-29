'use strict';

/* Everything around the exercises: four tabs, the end of a lesson, the profile, the first screen.
   The design and the reasons: docs/13-storyboard.md. */

const MONTH_NAMES = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
const MONTHS_IN = ['январе', 'феврале', 'марте', 'апреле', 'мае', 'июне', 'июле', 'августе', 'сентябре', 'октябре', 'ноябре', 'декабре'];
const MONTHS_OF = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const WEEKDAYS = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
const NB = '\u00a0';

const cap = (s) => s[0].toUpperCase() + s.slice(1);
const plural = (n, one, few, many) => n + NB + (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? few : many);
const lessonsWord = (n) => ['', 'один урок', 'два урока', 'три урока', 'четыре урока', 'пять уроков'][n] || plural(n, 'урок', 'урока', 'уроков');
const exWord = (n) => plural(n, 'упражнение', 'упражнения', 'упражнений');
const dayText = (key) => { const [, m, d] = key.split('-').map(Number); return d + ' ' + MONTHS_OF[m - 1]; };

/* ---------- small parts ---------- */

function icon(d, cls) {
  const s = svgEl('svg', { viewBox: '0 0 24 24', class: 'icon' + (cls ? ' ' + cls : ''), 'aria-hidden': 'true' });
  s.append(svgEl('path', { d }));
  return s;
}
const TAB_ICON = {
  today: 'M4 11L12 4L20 11V20H14V14H10V20H4Z',
  catalog: 'M4 4H10V10H4ZM14 4H20V10H14ZM4 14H10V20H4ZM14 14H20V20H14Z',
  history: 'M4 6H20V20H4ZM4 10.5H20M8 3V7M16 3V7',
};
const SET_ICON = {
  look: ['#4b3fc4', 'M19.5 14.5A8 8 0 1 1 9.5 4.5A6.5 6.5 0 0 0 19.5 14.5Z'], topics: ['#e0457b', 'M12 20C5 15 3 11 4 8C5 4.5 9.5 4 12 8C14.5 4 19 4.5 20 8C21 11 19 15 12 20Z'],
  level: ['#0b63ff', 'M6 19V14M12 19V9.5M18 19V5'], bell: ['#e8590c', 'M6 17V11A6 6 0 0 1 18 11V17L19.5 18.5H4.5ZM10.5 21.5H13.5'],
  clock: ['#e8590c', 'M12 4A8 8 0 1 0 12 20A8 8 0 1 0 12 4M12 8V12L15 14'], contrast: ['#0b1a30', 'M12 3.5A8.5 8.5 0 1 0 12 20.5A8.5 8.5 0 1 0 12 3.5V20.5M15 7V17M18 10V14'],
  lang: ['#0b63ff', 'M12 3.5A8.5 8.5 0 1 0 12 20.5A8.5 8.5 0 1 0 12 3.5M3.5 12H20.5M12 3.5C8 8 8 16 12 20.5C16 16 16 8 12 3.5'], text: ['#5a5ff0', 'M3 19L8.5 5L14 19M5 14.5H12M15.5 19L18.5 11.5L21.5 19M16.5 17H20.5'],
  sound: ['#0e9f58', 'M4 10V14H8L13 18V6L8 10ZM16.5 9A4.5 4.5 0 0 1 16.5 15'], music: ['#a04df5', 'M9 17.5V6L19 4V15.5M9 17.5A2.5 2.5 0 1 1 4 17.5A2.5 2.5 0 1 1 9 17.5M19 15.5A2.5 2.5 0 1 1 14 15.5A2.5 2.5 0 1 1 19 15.5'],
  vibro: ['#0891b2', 'M9 4H15V20H9ZM5 9V15M19 9V15'], help: ['#5a667b', 'M8.5 9A3.5 3.5 0 1 1 13.5 12C12.3 12.7 12 13.3 12 14.5M12 18.5V18.6'], info: ['#5a667b', 'M12 11V18M12 6.5V6.6'],
  doc: ['#5a667b', 'M7 4H14L18 8V20H7ZM10 12.5H15M10 16H15'], out: ['#5a667b', 'M10 4H5V20H10M14 8L18 12L14 16M18 12H9.5'], bin: ['#c92a2a', 'M5 7H19M10 7V4H14V7M7 7L8 20H16L17 7'],
  save: ['#0b63ff', 'M12 4V15M7.5 10.5L12 15L16.5 10.5M5 19.5H19'], back: ['#0b63ff', 'M12 15.5V4.5M7.5 9L12 4.5L16.5 9M5 19.5H19'],
  samples: ['#0e9f58', 'M4 5.5H20V18.5H4ZM8 12L11 15L16 9'],
  lab: ['#a04df5', 'M9.5 4H14.5M10.5 4V10L5 19.5H19L13.5 10V4M8 15H16'],
};
const setIcon = (k) => el('span', { class: 'set-ic', style: '--c:' + SET_ICON[k][0] }, icon(SET_ICON[k][1]));
const okMark = () => el('span', { class: 'okmark' }, glyph('check'));
const noMark = () => el('span', { class: 'nomark', 'aria-hidden': 'true' });
const chevron = () => icon('M6 9L12 15L18 9', 'chev');
const bars = (n) => el('i', { class: 'bars', 'aria-hidden': 'true' }, [1, 2, 3].map((k) => el('u', { class: k === 1 || k < n ? 'on' : null })));   // n: a step, 1 to 4
// A lesson that was begun and left: a dashed ring, never a cross.
function dashed(big) {
  const s = svgEl('svg', { viewBox: '0 0 30 30', class: big ? 'ring' : 'ring small', 'aria-hidden': 'true' });
  s.append(svgEl('circle', { cx: 15, cy: 15, r: 12.5, 'stroke-width': big ? 3 : 5, 'stroke-dasharray': big ? '5.2 4.62' : '7.5 5.59' }));
  return s;
}

// What Pip says. The bubble is one outline, body and tail together, drawn to the size of its text.
// It hugs the longest line: a wrapped paragraph would otherwise keep the full width and leave a hole on the right.
function hug(p) {
  p.style.width = '';
  const c = getComputedStyle(p), text = Math.max(...[...p.firstChild.getClientRects()].map((r) => r.width));
  p.style.width = Math.ceil(text + parseFloat(c.paddingLeft) + parseFloat(c.paddingRight)) + 1 + 'px';
}
const bubbles = new ResizeObserver((list) => list.forEach(({ target: p }) => {
  if (!p.offsetWidth) return;
  hug(p);
  const w = p.offsetWidth, h = p.offsetHeight;
  const q = Math.min(22, h / 2 - 7), t = h / 2 + 1;
  p.querySelector('svg').setAttribute('viewBox', '0 0 ' + w + ' ' + h);
  p.querySelector('path').setAttribute('d', 'M' + q + ' 0H' + (w - q) + 'Q' + w + ' 0 ' + w + ' ' + q + 'V' + (h - q) + 'Q' + w + ' ' + h + ' ' + (w - q) + ' ' + h + 'H' + q + 'Q0 ' + h + ' 0 ' + (h - q) + 'V' + (t + 7)
    + 'C-1 ' + (t + 4) + ' -4 ' + (t + 3) + ' -8 ' + (t + 2) + 'Q-10 ' + (t + 1) + ' -8 ' + (t - 0.5) + 'C-4 ' + (t - 2) + ' -1 ' + (t - 4) + ' 0 ' + (t - 7) + 'V' + q + 'Q0 0 ' + q + ' 0Z');
}));
document.fonts.ready.then(() => document.querySelectorAll('.pip p').forEach((p) => { if (p.offsetWidth) hug(p); }));
// The card he looks over is the next element on the page. Lines are broken by hand, by sense.
function pip(text, mood, small) {
  const s = svgEl('svg', { 'aria-hidden': 'true' }), p = el('p', {}, el('span', {}, text));
  s.append(svgEl('path', {}));
  p.append(s);
  bubbles.observe(p);
  return el('div', { class: 'pip' + (small ? ' small' : '') }, pal(mood, false, 'tab'), p);
}

function faceOf(name) {
  return state.photo ? el('i', { class: 'photo', style: 'background-image:url(' + state.photo + ')' }) : el('b', {}, (name.trim()[0] || '').toUpperCase() || icon('M12 4.5A3.8 3.8 0 1 0 12 12.1A3.8 3.8 0 1 0 12 4.5M5 20C5 12.5 19 12.5 19 20Z'));
}
const avatar = (name, cls) => el('span', { class: 'avatar' + (cls ? ' ' + cls : '') }, faceOf(name));

/* ---------- tabs ---------- */

const TABS = { today: 'Сегодня', catalog: 'Каталог', history: 'История', me: '' };
let tab = 'today';
const tops = {};   // where each tab was scrolled to

function openTab(name) {
  if (name === 'today') checkPlan();
  tab = name;
  stage(name, { today: todayTab, catalog, history: historyTab, me }[name]());
}

function paintTabs() {
  if (!tabBar) { tabBar = el('nav', { class: 'tabbar', 'aria-label': 'Разделы тетради' }); document.body.append(tabBar); }
  tabBar.hidden = false;
  tabBar.replaceChildren(...Object.keys(TABS).map((k) => el('button', { 'aria-current': k === tab ? 'page' : null, onclick: () => { Sound.page(); tops[k] = 0; openTab(k); } },
    k === 'me' ? avatar(state.name) : icon(TAB_ICON[k]),
    el('span', {}, k === 'me' ? state.name || 'Профиль' : TABS[k]))));
}

// A screen that is not an exercise. The same screen redraws in place and keeps its scroll.
function stage(key, nodes, sub) {
  const same = key === screenKey;
  if (!same) closeSheet();
  if (TABS[screenKey] !== undefined) tops[screenKey] = window.scrollY;
  document.querySelectorAll('.ghost, .fly').forEach((n) => n.remove());
  app.classList.remove('covered');
  setLevel({ today: 'today', me: 'me' }[key] || 'list');
  const at = window.scrollY;
  app.replaceChildren(...[nodes].flat(Infinity).filter(Boolean));
  screenKey = key;
  if (sub) tabBar.hidden = true; else paintTabs();
  document.body.classList.toggle('tabbed', !sub);
  window.scrollTo(0, same ? at : sub ? 0 : tops[key] || 0);
  if (!same) Motion.anim(app, [{ opacity: 0 }, { opacity: 1 }], 220, { ease: 'ease' });
}

/* ---------- Сегодня ---------- */

function greeting() {
  if (state.step) return state.step > 3 ? ['Больше половины\nпозади. Вперёд!', 'wink'] : ['Отличное начало!\nПродолжим?', 'calm'];
  const last = state.past[state.past.length - 1];
  if (!last) return ['Здравствуйте!\nУроки будут\nподстраиваться\nпод' + NB + 'вас. Начнём?', 'hello'];
  if (daysBetween(last.day, today()) >= 7) return ['Рад вас видеть!\nНу' + NB + 'что, за' + NB + 'дело?', 'happy'];
  const h = new Date().getHours();
  return [(h >= 4 && h < 12 ? 'Доброе утро' : h >= 12 && h < 18 ? 'Добрый день' : 'Добрый вечер') + '!\nНу' + NB + 'что, поехали?', 'hello'];
}

function segments() {
  return el('div', { class: 'segs', role: 'img', 'aria-label': 'Сделано упражнений: ' + state.step + ' из ' + LESSON_SIZE }, plan().map((_, k) => el('i', { class: k < state.step ? 'on' : null })));
}

function doneCount(l) { return l.ex.filter((e) => e && !e.skip).length; }
function lessonSub(l) {
  const n = doneCount(l);
  return l.open ? 'Не закончен, сделано ' + n + ' из ' + LESSON_SIZE : n === LESSON_SIZE ? 'Все семь упражнений' : n ? exWord(n) : 'Всё пропущено';
}
const strike = (t) => el('b', {}, el('s', {}, t));
const lessonRow = (l) => el('button', { class: 'line', onclick: () => openDay('', [l]) }, el('span', {}, strike('Урок ' + l.no), el('small', {}, lessonSub(l))), okMark());
// The lesson that is not finished yet, in the shape of a past one.
function openLessonNow() { return { no: lessonNo(), open: true, ex: plan().map((e, i) => (i < state.step ? Object.assign({ id: e.id }, state.res[i]) : { id: e.id, ahead: true })) }; }

function todayTab() {
  const d = now(), done = doneToday().slice().reverse();
  const out = [el('div', { class: 'date' }, el('b', {}, d.getDate() + ' ' + MONTHS_OF[d.getMonth()]), el('span', {}, WEEKDAYS[d.getDay()]))];
  if (!done.length || state.step) {
    const names = uniq(plan().map((e) => known(e.id).domain)), left = LESSON_SIZE - state.step;
    out.push(pip(...greeting()),
      el('section', { class: 'today-card' },
        el('h1', {}, 'Урок ' + lessonNo(), state.step ? el('small', {}, 'не закончен') : null),
        el('button', { class: 'diff', 'aria-label': 'Уровень: ' + levelName(commonLevel()), onclick: openLevel }, bars(commonLevel()), levelName(commonLevel())),
        segments(),
        el('p', {}, state.step ? 'Осталось ' + exWord(left) : 'Семь упражнений, около 15' + NB + 'минут'),
        el('div', { class: 'wavy' }),
        el('div', { class: 'emblems' }, names.map((s) => badge(s))),
        el('p', { class: 'kinds' }, cap(names.join(', ').toLowerCase()))),
      el('div', { class: 'grow' }),
      el('button', { class: 'btn primary', onclick: lessonIntro }, state.step ? 'Продолжить урок' : 'Начать урок'));
    if (done.length) out.push(el('h2', { class: 'when' }, 'Уже сделано сегодня'), done.map(lessonRow));
    return out;
  }
  const n = done.length;
  const none = !done.some(doneCount);   // everything skipped: no praise for that
  out.push(pip(none ? 'Урок позади.\nДо' + NB + 'завтра!' : n === 1 ? 'Отличная работа!\nДо' + NB + 'завтра!' : n < 4 ? cap(lessonsWord(n)) + ' за' + NB + 'день.\nВот' + NB + 'это да!' : cap(lessonsWord(n)) + '!\nВы' + NB + 'сегодня в' + NB + 'ударе!', none ? 'calm' : n === 1 ? 'happy' : n < 4 ? 'shine' : 'laugh'),
    done.map(lessonRow),
    el('button', { class: 'btn', onclick: openMore }, 'Хочу ещё урок'));
  const before = byDay().filter((x) => x.day !== today()).slice(0, 14);
  if (before.length) {
    out.push(el('h2', { class: 'when far' }, 'Раньше'), before.map(({ day, ls }) => {
      const a = ls[0].no, z = ls[ls.length - 1].no;
      return el('button', { class: 'line', onclick: () => openDay(dayText(day), ls) },
        el('span', {}, strike(a === z ? 'Урок ' + a : 'Уроки ' + a + (z - a > 1 ? '–' : ' и ') + z), el('small', {}, dayText(day))), okMark());
    }));
  }
  return out;
}
// One more lesson the same day: the morning card again, so it is clear that a new lesson starts (note 81).
// Not a question «are you sure»: closed in any other way, nothing has begun.
function openMore() {
  checkPlan();
  const names = uniq(plan().map((e) => EX[e.id].domain));
  openSheet({
    title: 'Урок ' + lessonNo(), cls: 'mid', mood: 'hello', cross: true,
    body: (close) => [
      el('h1', {}, 'Урок ' + lessonNo()), el('p', { class: 'total' }, 'Семь упражнений, около 15' + NB + 'минут'),
      el('div', { class: 'fins' }, names.map((s) => el('span', {}, badge(s)))),
      el('button', { class: 'btn primary', onclick: () => { close(); lessonIntro(); } }, 'Начать урок')],
  });
}
// Finished lessons by day, the latest day first.
function byDay() {
  const days = {};
  state.past.forEach((l) => (days[l.day] = days[l.day] || []).push(l));
  return Object.keys(days).sort().reverse().map((day) => ({ day, ls: days[day] }));
}

/* ---------- one day, one lesson ---------- */

function resultLine(e) {
  const no = e.skip || e.ahead;
  return el('div', { class: 'res' + (no ? ' off' : '') }, badge(known(e.id).domain),
    el('span', {}, no ? el('b', {}, known(e.id).title) : strike(known(e.id).title), el('small', {}, e.ahead ? 'впереди' : e.skip ? 'пропущено' : e.of && e.ok ? 'верно ' + e.ok + ' из ' + e.of : 'сделано')),
    e.ahead ? null : no ? noMark() : okMark());
}
// title: a day, its lessons fold; without it, one lesson as it is.
function openDay(title, lessons) {
  const ls = lessons.slice().reverse(), box = el('div', { class: 'day' });
  let open = ls.length === 1 ? 0 : null;
  const paint = (tapped) => { box.replaceChildren(...ls.flatMap((l, k) => [
    title ? el('button', { class: 'line', 'aria-expanded': String(open === k), onclick: () => { open = open === k ? null : k; paint(k); } },
      el('span', {}, l.open ? el('b', {}, 'Урок ' + l.no) : strike('Урок ' + l.no), el('small', {}, lessonSub(l))), chevron(), l.open ? dashed(true) : okMark()) : null,
    open === k || !title ? el('div', { class: title ? 'inside' : null }, l.ex.map(resultLine)) : null,
  ]).filter(Boolean));
    // The opened lesson comes to the top of the list, or its lines would open below the edge.
    const row = open !== null && tapped !== undefined && box.querySelector('[aria-expanded="true"]'), list = row && row.closest('.sheet-body');
    if (list) list.scrollBy({ top: row.getBoundingClientRect().top - list.getBoundingClientRect().top - 4, behavior: calmMotion.matches ? 'auto' : 'smooth' });
  };
  paint();
  openSheet({ title: title || 'Урок ' + ls[0].no, cls: 'plain', body: [box, ls.some((l) => l.open) ? el('button', { class: 'btn primary', onclick: lessonIntro }, 'Продолжить урок') : null] });
}

// The end of a lesson: a window over the first tab. What was done, not how well.
function lessonDone(l) {
  Sound.done();
  openTab('today');
  const n = doneCount(l);
  openSheet({
    title: 'Урок ' + l.no + ' сделан', cls: 'mid', mood: n === LESSON_SIZE ? 'happy' : n ? 'wink' : 'calm', main: 'Закрыть',
    body: [el('h1', {}, 'Урок ' + l.no + (n ? ' сделан' : ' закончен')),
      n ? el('p', { class: 'total' }, el('b', {}, n + ' из ' + LESSON_SIZE), ' упражнений') : null,
      n ? el('div', { class: 'fins' }, l.ex.map((e) => el('span', { class: e.skip ? 'off' : null }, badge(known(e.id).domain), e.skip ? null : okMark()))) : null],
  });
  Motion.lessonDone(document.querySelector('.sheet.mid:not(.closing)'));
}

/* ---------- Каталог ---------- */

function catalog() {
  const all = ORDER.filter((id) => !EX[id].hidden);
  return [
    el('h1', { class: 'page-title' }, 'Каталог'),
    el('p', { class: 'lead' }, 'Все ' + exWord(all.length) + ' по разделам. Выберите любое и потренируйтесь отдельно.'),
    DOMAINS.map((d) => [
      el('div', { class: 'section' }, badge(d), el('div', {}, el('h2', {}, d), el('p', {}, ABOUT[d]))),
      el('div', { class: 'rows' }, all.filter((id) => EX[id].domain === d).map((id) => el('button', { onclick: () => { tops.catalog = window.scrollY; intro(id, null); } }, el('span', {}, EX[id].title), icon('M9 5L16 12L9 19', 'go')))),
    ]),
    el('p', { class: 'aside' }, 'Здесь примеры могут повторяться. Новые ждут вас в уроках.'),
  ];
}

/* ---------- История ---------- */

let monthShift = 0;
function historyTab() {
  const t = now(), first = new Date(t.getFullYear(), t.getMonth() + monthShift, 1), y = first.getFullYear(), m = first.getMonth(), cur_ = monthShift === 0;
  const move = (d) => () => { monthShift += d; openTab('history'); };
  const lead = (first.getDay() + 6) % 7, size = new Date(y, m + 1, 0).getDate(), days = Object.fromEntries(byDay().map((x) => [x.day, x.ls]));
  const out = (n) => el('div', { class: 'cday out' }, n, el('span', { class: 'marks' }));
  let active = 0;
  const cells = Array.from({ length: size }, (_, i) => {
    const key = dayKey(new Date(y, m, i + 1)), ls = days[key] || [], half = state.step > 0 && state.began === key, n = ls.length;
    if (n) active++;
    return el('button', {
      class: 'cday' + (key === today() ? ' now' : ''), disabled: !n && !half,
      'aria-label': dayText(key) + ', ' + ([n ? lessonsWord(n) : '', half ? 'один не закончен' : ''].filter(Boolean).join(', ') || 'пусто'),
      onclick: () => openDay(dayText(key), half ? ls.concat(openLessonNow()) : ls),
    }, i + 1, el('span', { class: 'marks' + (n > 3 ? ' pile' : '') }, Array.from({ length: Math.min(n, 5) }, () => el('i')), half ? dashed() : null));
  });
  const text = active ? plural(active, 'день', 'дня', 'дней') + ' в' + NB + MONTHS_IN[m] + '.\nЗдорово!'
    : monthShift > 0 ? cap(MONTH_NAMES[m]) + ' ещё впереди!' : cur_ ? 'Начнём ' + MONTH_NAMES[m] + '\nвместе?' : 'В' + NB + MONTHS_IN[m] + '\nмы' + NB + 'отдыхали.';
  return [
    el('div', { class: 'month' },
      el('button', { 'aria-label': 'Прошлый месяц', onclick: move(-1) }, icon('M15 5L8 12L15 19')),
      el('h1', {}, cap(MONTH_NAMES[m]), el('small', {}, ' ' + y)),
      el('button', { 'aria-label': 'Следующий месяц', onclick: move(1) }, icon('M9 5L16 12L9 19'))),
    pip(text, active ? 'count' : monthShift > 0 ? 'think' : cur_ ? 'hello' : 'sleep', true),
    el('div', { class: 'calendar' }, ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((d) => el('span', {}, d)),
      Array.from({ length: lead }, (_, i) => out(new Date(y, m, i - lead + 1).getDate())), cells,
      Array.from({ length: (7 - ((lead + size) % 7)) % 7 }, (_, i) => out(i + 1))),
    cur_ ? null : el('button', { class: 'btn low', onclick: () => { monthShift = 0; openTab('history'); } }, 'К сегодняшнему дню'),
  ];
}

/* ---------- Профиль ---------- */

// Rows of settings. Change a value, save, draw the tab again.
function put(changes) { Object.assign(state, changes); save(); applyLook(); if (screenKey) redraw(); }
function redraw() { if (TABS[screenKey] !== undefined) stage(screenKey, { today: todayTab, catalog, history: historyTab, me }[screenKey]()); }
function toggle(ic, name, key, more) {
  return el('button', { role: 'switch', 'aria-checked': String(!!state[key]), onclick: () => put({ [key]: !state[key] }) }, setIcon(ic), el('span', {}, name, more ? el('small', {}, more) : null), el('span', { class: 'switch' }));
}
function rowTo(ic, name, value, go) { return el('button', { onclick: go }, setIcon(ic), el('span', {}, name), value ? el('em', {}, value) : null, icon('M9 5L16 12L9 19', 'go')); }
const soon = (title, text) => () => openSheet({ title, mood: 'wink', body: el('p', { class: 'rule' }, text), main: 'Закрыть' });

function autoSwitch(after) {
  return el('button', { class: 'auto', role: 'switch', 'aria-checked': String(state.auto), onclick: () => { setAuto(!state.auto); after(); } }, setIcon('level'),
    el('span', {}, 'Автоматический уровень', el('small', {}, state.auto ? 'Уроки автоматически подстраиваются под вас. Сейчас уровень: ' + levelName(commonLevel()).toLowerCase() : 'Выберите уровень уроков вручную')), el('span', { class: 'switch' }));
}

const LOOKS = [['Как в телефоне', 'Стемнеет в телефоне — стемнеет и тут'], ['Светлое', 'Всегда'], ['Тёмное', 'Мягче для глаз в темноте']];
const LANGS = [['Русский', '', '🇷🇺'], ['English', 'Английский, пока готовится', '🇺🇸']];
const LEVEL_NOTES = ['Задачи короче, меньше шагов', 'С него начинают', 'Больше шагов, опор почти нет'];

const choice = (a, b, on, go, lead) => el('button', { class: 'line pick', 'aria-pressed': String(on), onclick: go }, lead || null, el('span', {}, el('b', {}, a), b ? el('small', {}, b) : null), on ? okMark() : null);
// A sheet with a list: a tap chooses and closes.
function openChoice(title, mood, items, now_, set) {
  openSheet({ title, mood, cls: 'plain', body: (close) => items.map(([a, b], i) => choice(a, b, i === now_, () => { close(); set(i); })) });
}
// The same from the lesson card. The switch stays open, a level by hand closes the sheet.
function openLevel() {
  const box = el('div', { class: 'day' });
  openSheet({
    title: 'Уровень уроков', cls: 'plain', mood: 'count', body: (close) => {
      const paint = () => box.replaceChildren(el('div', { class: 'rows' }, autoSwitch(() => { paint(); redraw(); })),
        ...(state.auto ? [] : LEVELS.map(([n, name]) => choice(name, LEVEL_NOTES[n - 2], state.manual === n, () => { close(); setManual(n); redraw(); }, bars(n)))));
      paint();
      return box;
    },
  });
}

function me() {
  const t = state.topics;
  return [
    el('div', { class: 'owner' },
      el('button', { class: 'avatar', 'aria-label': 'Фото', onclick: openPhoto }, faceOf(state.name)),
      el('h1', {}, state.name || 'Профиль'),
      el('button', { class: 'pen', onclick: nameScreen }, state.name ? 'Изменить' : 'Ваше имя')),
    el('div', { class: 'rows' },
      el('button', { class: 'tall', onclick: topicsScreen }, setIcon('topics'), el('span', {}, 'Темы уроков'), el('em', {}, t.length ? 'Изменить' : 'Выбрать'), icon('M9 5L16 12L9 19', 'go'),
        el('span', { class: 'minis' }, t.length ? t.slice(0, 5).map((x) => el('span', { class: 'topic-tag' }, pictureOf(TOPICS[x]), x)).concat(t.length > 5 ? el('span', { class: 'topic-tag' }, 'ещё ' + (t.length - 5)) : []) : el('span', { class: 'topic-tag' }, 'Всего понемногу'))),
      autoSwitch(redraw),
      state.auto ? null : el('div', { class: 'three' }, LEVELS.map(([n, name]) => el('button', { 'aria-pressed': String(state.manual === n), onclick: () => { setManual(n); redraw(); } }, bars(n), name))),
      toggle('samples', 'Показывать образцы', 'samples', state.samples ? 'Правило и образец перед новым упражнением' : 'Они всегда есть в «Помощи»')),
    el('div', { class: 'rows' }, toggle('sound', 'Звуки', 'sound'), toggle('music', 'Фоновая мелодия', 'melody'), toggle('vibro', 'Вибрация', 'vibro')),
    el('div', { class: 'rows' },
      rowTo('look', 'Оформление', LOOKS[state.look][0], () => openChoice('Оформление', 'sleep', LOOKS, state.look, (look) => put({ look }))),
      rowTo('text', 'Размер текста', state.big ? 'Крупный' : 'Обычный', () => openChoice('Размер текста', 'wow', [['Обычный', 'Как в телефоне'], ['Крупный', 'Ещё крупнее, только в тетради']], state.big ? 1 : 0, (i) => put({ big: i === 1 }))),
      toggle('contrast', 'Высокий контраст', 'contrast'),
      rowTo('lang', 'Язык', LANGS[state.lang][0], langScreen)),
    el('div', { class: 'rows' }, toggle('bell', 'Напоминание', 'bell'),
      state.bell ? rowTo('clock', 'Каждый день', 'в' + NB + '9:00', soon('Напоминание', 'В приложении здесь можно будет выбрать время. Тетрадь в браузере напоминать не умеет.')) : null),
    el('div', { class: 'rows' },
      rowTo('help', 'Помощь', '', soon('Помощь', 'Внутри каждого упражнения сверху есть «Помощь»: там правило, образец и решение.')),
      rowTo('info', 'О приложении', '', soon('О приложении', 'Пробная тетрадь с короткими упражнениями. Без рекламы и очков.')),
      rowTo('doc', 'Условия и данные', '', soon('Условия и данные', 'Все записи лежат только в этом браузере и никуда не отправляются. Копию можно сохранить в профиле.'))),
    el('div', { class: 'rows' },
      rowTo('save', 'Сохранить копию', '', saveCopy),
      rowTo('back', 'Вернуть из копии', '', openCopy)),
    el('div', { class: 'rows' },
      rowTo('out', 'Выйти из аккаунта', '', soon('Выйти из аккаунта', 'Аккаунт появится в приложении. Здесь входить не нужно.')),
      rowTo('bin', 'Удалить мои данные', '', openWipe)),
    CAN_JUMP ? [el('h2', { class: 'when far' }, 'Для опытов'), el('div', { class: 'rows' },
      rowTo('lab', 'Наступит завтра', '', () => jump(1)),
      rowTo('lab', 'Пройдёт неделя', '', () => jump(7)),
      rowTo('lab', 'Почему такой урок', '', openWhy),
      rowTo('lab', 'Вернуть записи для показа', '', () => restart(demoState())))] : null,
  ];
}

function openWipe() {
  openSheet({
    title: 'Удалить данные?', cls: 'plain', body: (close) => [
      el('p', { class: 'rule' }, 'Исчезнут уроки, имя и настройки. Вернуть их нельзя.'),
      el('button', { class: 'btn', onclick: () => { close(); restart(freshState()); } }, 'Удалить всё'),
      el('button', { class: 'btn primary', onclick: close }, 'Оставить')],
  });
}
function restart(s) {
  state = s;
  state.g.rnd = Math.random;
  checkPlan();
  save();
  monthShift = 0;
  applyLook();
  openTab('today');
}

// For the lab: time goes on without waiting, and the picker explains itself.
function jump(days) { state.shift += days; save(); openTab('today'); }
function openWhy() {
  openSheet({
    title: 'Урок ' + lessonNo(), cls: 'plain', body: [
      plan().map((e) => el('div', { class: 'res' }, badge(EX[e.id].domain), el('span', {}, el('b', {}, EX[e.id].title), el('small', {}, e.why)), bars(levelOf(e.id, e)))),
      el('p', { class: 'lead' }, 'Уровни разделов: ' + Object.entries(state.g.lvl).map(([s, l]) => s.toLowerCase() + ' — ' + levelName(l.l + 1).toLowerCase() + (l.l ? '' : ' (страховка)')).join(', ') + '.')],
  });
}

const backRow = () => el('div', { class: 'topbar' }, backLink('Назад', () => openTab('me')));

function openPhoto() {
  const file = el('input', { type: 'file', accept: 'image/*', hidden: '' });
  openSheet({
    title: 'Фото', cls: 'plain', mood: 'wink', body: (close) => {
      file.addEventListener('change', () => { if (file.files[0]) { close(); shrink(file.files[0]); } });
      return [file, choice('Выбрать фото', 'Останется только в этом телефоне', false, () => file.click()), state.photo ? choice('Вернуть букву', '', false, () => { close(); setPhoto(''); }) : null];
    },
  });
}
// A small square is enough, and it fits into the browser storage.
function shrink(file) {
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => {
    const c = el('canvas', { width: 240, height: 240 }), k = Math.min(img.width, img.height);
    c.getContext('2d').drawImage(img, (img.width - k) / 2, (img.height - k) / 2, k, k, 0, 0, 240, 240);
    URL.revokeObjectURL(url);
    setPhoto(c.toDataURL('image/jpeg', 0.85));
  };
  img.onerror = () => URL.revokeObjectURL(url);
  img.src = url;
}
function setPhoto(photo) { state.photo = photo; save(); if (screenKey === 'name') nameScreen(); else redraw(); }

let draft = null;
function nameScreen() {
  if (screenKey !== 'name') draft = state.name;
  const ok = el('button', { class: 'btn primary', disabled: !draft.trim(), onclick: () => { state.name = draft.trim(); save(); openTab('me'); } }, 'Сохранить');
  const big = el('button', { class: 'avatar big', 'aria-label': 'Фото', onclick: openPhoto }, faceOf(draft));
  const field = el('input', { type: 'text', maxlength: 24, autocomplete: 'off', value: draft });
  field.addEventListener('input', () => { draft = field.value; ok.disabled = !draft.trim(); big.replaceChildren(faceOf(draft)); });
  field.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !ok.disabled) ok.click(); });
  stage('name', [backRow(), big, el('label', { class: 'field' }, el('span', {}, 'Как вас зовут?'), field), el('div', { class: 'grow' }), el('div', { class: 'overkeys' }, ok)], true);
  overKeys();
}

// The keyboard of a phone covers the bottom of the page and the page does not know it: the button stands right over the keys (note 84).
function overKeys() {
  const bar = document.querySelector('.overkeys'), v = window.visualViewport;
  if (!bar || !v) return;
  const keys = window.innerHeight - v.height;
  const up = keys > 120;
  bar.classList.toggle('up', up);
  bar.style.top = up ? v.offsetTop + v.height - bar.offsetHeight + 'px' : '';
}
if (window.visualViewport) ['resize', 'scroll'].forEach((e) => window.visualViewport.addEventListener(e, overKeys));

function langScreen() {
  stage('lang', [backRow(), el('h1', { class: 'page-title' }, 'Язык'),
    LANGS.map(([a, b, flag], i) => choice(a, b, i === state.lang, () => { state.lang = i; save(); langScreen(); }, el('i', { class: 'flag', 'aria-hidden': 'true' }, flag))),
    el('p', { class: 'lead' }, 'Меняются и слова в упражнениях.')], true);
}

// Nothing is saved until the button: a person who left halfway keeps the old choice.
const TOPICS_MIN = 4;
let picks = null, picked = null;   // picked: the topic just tapped, its check mark bounces once
function topicsScreen() {
  if (screenKey !== 'topics') picks = state.topics.filter((t) => TOPICS_READY.has(t));
  const n = picks.length, list = Object.keys(TOPICS).sort((a, b) => TOPICS_READY.has(b) - TOPICS_READY.has(a));
  stage('topics', [backRow(), el('h1', { class: 'page-title' }, 'Выберите темы для уроков'), el('p', { class: 'lead' }, 'О них будут слова и истории в уроках. Выберите хотя бы четыре темы, можно и все.'),
    el('div', { class: 'topics' }, list.map((t) => el('button', {
      disabled: !TOPICS_READY.has(t), 'aria-pressed': String(picks.includes(t)), class: t === picked ? 'fresh' : null, style: t === picked ? '--at:0s' : null, onclick: () => { picks = picks.includes(t) ? picks.filter((x) => x !== t) : picks.concat(t); picked = t; topicsScreen(); picked = null; },
    }, el('i', { 'aria-hidden': 'true' }, pictureOf(TOPICS[t])), t, TOPICS_READY.has(t) ? null : el('small', {}, 'скоро'), picks.includes(t) ? okMark() : null))),
    el('div', { class: 'grow' }),
    el('div', { class: 'dock' }, el('button', { class: 'btn primary', disabled: n > 0 && n < TOPICS_MIN, onclick: () => { state.topics = picks; save(); openTab('me'); } }, !n ? 'Всё понемногу' : n < TOPICS_MIN ? 'Выберите ещё ' + (TOPICS_MIN - n) : 'Сохранить'))], true);
}

/* ---------- how it looks ---------- */

const night = window.matchMedia('(prefers-color-scheme: dark)');
function applyLook() {
  const root = document.documentElement;
  root.classList.toggle('dark', state.look === 2 || (state.look === 0 && night.matches));
  root.classList.toggle('contrast', state.contrast);
  root.classList.toggle('big', !!state.big);
  root.style.fontSize = '';
  if (state.big) root.style.fontSize = parseFloat(getComputedStyle(root).fontSize) * 1.12 + 'px';
  Sound.off = !state.sound;
  paintBar();
}
night.addEventListener('change', applyLook);

// Not on an iPhone: Safari does not let pages vibrate. The app will.
document.addEventListener('click', (e) => {
  if (state && state.vibro && navigator.vibrate && e.target.closest && e.target.closest('button')) navigator.vibrate(8);
}, true);

// The phone keeps the page open overnight: look at the calendar when the person comes back.
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && screenKey === 'today' && !document.querySelector('.sheet:not(.closing)')) openTab('today');
});

/* ---------- the first screen: Pip, large, turned three quarters. A tap or a second later he blinks and the day opens ---------- */

function splash() {
  const dark = document.documentElement.classList.contains('dark'), p = pal(dark ? 'splash-night' : 'splash', true);
  if (!dark) p.append(el('img', { src: pipSrc('splash-blink'), alt: '' }));
  const node = el('button', { class: 'splash', type: 'button', 'aria-label': 'Открыть' }, p);
  const open = () => { if (node.classList.contains('bye')) return; node.classList.add('bye'); setTimeout(() => node.remove(), 620); warmPip(); };
  node.addEventListener('click', open);
  document.body.append(node);
  // The second is counted from the moment he is seen; a slow network does not hold the door.
  p.firstChild.decode().catch(() => {}).then(() => setTimeout(open, 1100));
  setTimeout(open, 3000);
}
