'use strict';

/* Логика */

function seriesItem(terms, next, rule, spread, times) {
  const cands = [next + 1, next - 1, next + spread, next - spread, next + 2, next + 10].filter((x) => x > 0 && x !== next);
  const step = (a, b) => (times ? '×' + times : b > a ? '+' + (b - a) : '−' + (a - b));
  return { seq: terms, hops: terms.slice(1).map((t, i) => step(terms[i], t)).concat('?'), options: options4(String(next), cands.map(String)), right: String(next), note: rule };
}

function makeSeries(kind) {
  if (kind === 'add') {
    const s = rnd(2, 30), k = rnd(3, 9);
    return seriesItem([s, s + k, s + 2 * k, s + 3 * k], s + 4 * k, 'Каждый раз прибавляется ' + k + '.', k);
  }
  if (kind === 'sub') {
    const k = rnd(3, 9), s = rnd(60, 99);
    return seriesItem([s, s - k, s - 2 * k, s - 3 * k], s - 4 * k, 'Каждый раз отнимается ' + k + '.', k);
  }
  if (kind === 'mul') {
    const k = pick([2, 3]), s = rnd(1, 4);
    return seriesItem([s, s * k, s * k * k, s * k * k * k], s * k * k * k * k, 'Каждое число умножается на ' + k + '.', s * k * k, k);
  }
  if (kind === 'alt') {
    let a, b;
    do { a = rnd(2, 6); b = rnd(1, 5); } while (a === b);
    const s = rnd(1, 9);
    const t = [s, s + a, s + a + b, s + 2 * a + b, s + 2 * a + 2 * b, s + 3 * a + 2 * b];
    return seriesItem(t, t[5] + b, 'Шаги чередуются: плюс ' + a + ', плюс ' + b + '.', a);
  }
  // Forward and back. Six numbers, so that the rule is seen twice (note 65).
  if (kind === 'zigzag') {
    let a, b;
    do { a = rnd(3, 9); b = rnd(2, 7); } while (Math.abs(a - b) < 1);
    const down = Math.max(0, b - a) * 3, s = rnd(4, 20) + down;
    const t = [s, s + a, s + a - b, s + 2 * a - b, s + 2 * a - 2 * b, s + 3 * a - 2 * b];
    return seriesItem(t, t[5] - b, 'Шаги чередуются: плюс ' + a + ', минус ' + b + '.', a + b);
  }
  if (kind === 'double') {
    const s = rnd(3, 7), t = [s, 2 * s, 2 * s - 1, 4 * s - 2, 4 * s - 3, 8 * s - 6];
    return Object.assign(seriesItem(t, 8 * s - 7, 'Шаги чередуются: умножить на 2, отнять 1.', 4), { hops: ['×2', '−1', '×2', '−1', '×2', '?'] });
  }
  if (kind === 'shrink') {
    const s = rnd(40, 80), t = [s, s - 6, s - 11, s - 15, s - 18];
    return seriesItem(t, s - 20, 'Шаг уменьшается: минус 6, минус 5, минус 4, минус 3, минус 2.', 3);
  }
  if (kind === 'fib') {
    const t = [rnd(1, 4), rnd(3, 7)];
    while (t.length < 6) t.push(t[t.length - 1] + t[t.length - 2]);
    const next = t.pop();
    return Object.assign(seriesItem(t, next, 'Каждое число — сумма двух перед ним: ' + t[3] + ' + ' + t[4] + ' = ' + next + '.', 3),
      { hops: null, tip: 'Сложите два соседних числа.' });
  }
  if (kind === 'two') {
    const a = rnd(2, 9), da = rnd(2, 4), b = rnd(30, 60), db = pick([-5, -3, -2, 5, 10]);
    const t = [a, b, a + da, b + db, a + 2 * da, b + 2 * db];
    return Object.assign(seriesItem(t, a + 3 * da, 'Здесь два ряда через один. Первый: ' + [a, a + da, a + 2 * da, a + 3 * da].join(', ') + '.', db > 0 ? db : 4),
      { hops: null, tip: 'Смотрите через одно число: это два разных ряда.' });
  }
  if (kind === 'steps') {   // the step itself doubles
    const s = rnd(2, 20), k = rnd(1, 3), t = [0, 1, 3, 7, 15].map((x) => s + k * x);
    return seriesItem(t, s + 31 * k, 'Шаг каждый раз удваивается: плюс ' + [1, 2, 4, 8, 16].map((x) => x * k).join(', плюс ') + '.', 8 * k);
  }
  if (kind === 'twice') {   // doubled, and one more or one less
    const c = pick([1, -1]), t = [rnd(3, 6)];
    while (t.length < 6) t.push(t[t.length - 1] * 2 + c);
    const next = t.pop();
    return Object.assign(seriesItem(t, next, 'Каждое число: предыдущее умножить на 2 и ' + (c > 0 ? 'прибавить' : 'отнять') + ' 1. ' + t[4] + ' × 2 ' + (c > 0 ? '+' : '−') + ' 1 = ' + next + '.', 4),
      { hops: null, tip: 'Умножьте каждое число на 2 и сравните со следующим.' });
  }
  if (kind === 'three') {
    const t = [rnd(1, 3), rnd(1, 4), rnd(2, 5)];
    while (t.length < 7) t.push(t.slice(-3).reduce((a, b) => a + b));
    const next = t.pop();
    return Object.assign(seriesItem(t, next, 'Каждое число — сумма трёх перед ним: ' + t.slice(-3).join(' + ') + ' = ' + next + '.', 5),
      { hops: null, tip: 'Сложите три соседних числа.' });
  }
  if (kind === 'mixed') {   // two rows, each with a rule of its own
    const a = rnd(2, 4), b = rnd(40, 70), k = rnd(3, 8), t = [a, b, 2 * a, b - k, 4 * a, b - 2 * k];
    return Object.assign(seriesItem(t, 8 * a, 'Здесь два ряда через один. Первый удваивается: ' + [a, 2 * a, 4 * a, 8 * a].join(', ') + '. Второй уменьшается на ' + k + '.', 6),
      { hops: null, tip: 'Смотрите через одно число: это два разных ряда.' });
  }
  const s = rnd(1, 6);
  const t = [s, s + 1, s + 3, s + 6, s + 10];
  return seriesItem(t, s + 15, 'Шаг растёт: плюс 1, плюс 2, плюс 3, плюс 4, плюс 5.', 4);
}

register({
  id: 'series', domain: 'Логика', title: 'Числовой ряд',
  intro: 'Числа идут по правилу. Найдите следующее число.',
  run(ctx) {
    quiz(ctx, byLevel(['add', 'sub', 'mul', 'add'], ['zigzag', 'alt', 'zigzag', pick(['grow', 'shrink'])], ['fib', 'two', 'double', 'two'], shuffle(['steps', 'twice', 'three', 'mixed'])).map(makeSeries),
      { instruction: 'Какое число должно стоять в пустой клетке?', word: 'Ряд', hint: 'Числа идут по правилу. Нажмите на число для синей клетки.', grid: true, help: true, tip: 'Посмотрите на шаги над числами. Какой будет следующий?' });
  },
});

// Letter series with the alphabet in view.
const ABC = 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ'.split('');

// steps repeat one after another: [2] is every other letter, [2, 1] takes turns.
// { way, rule }: places counted from the first letter, the last one is asked about.
function twoRows(a, b) { const d = rnd(9, 13); return { way: [0, d, a, d - b, 2 * a, d - 2 * b, 3 * a], two: true, rule: 'Здесь два ряда через один. Первый идёт вперёд' + (a > 1 ? ' через одну' : ' подряд') + ', второй — назад' + (b > 1 ? ' через одну.' : ' подряд.') }; }
function growing(first) { const way = [0]; for (let k = 0; k < 5; k++) way.push(way[k] + first + k); return { way, rule: 'Шаг растёт: каждый раз на одну букву дальше.' }; }
function makeLetters(steps) {
  const own = !Array.isArray(steps), len = own ? steps.way.length - 1 : steps.length > 1 ? 5 : 4, way = own ? steps.way : [0];
  if (own) steps = [];
  const say = own ? arguments[0].rule : null;
  if (!own) for (let i = 0; i < len; i++) way.push(way[i] + steps[i % steps.length]);
  const lo = Math.max(0, -Math.min(...way));
  let s;
  do { s = rnd(lo, ABC.length - 1 - Math.max(...way)); } while (steps.length === 1 && steps[0] === 2 && s === 7);   // Ж, И, К, М is the sample
  const shown = way.slice(0, len).map((d) => ABC[s + d]);
  const at = s + way[len];
  const right = ABC[at];
  const cands = [at - 2, at - 1, at + 1, at + 2, at - 3, at + 3].filter((i) => i >= 0 && i < ABC.length).map((i) => ABC[i]);
  const said = { 1: 'следующая буква', 2: 'через одну букву', 3: 'через две буквы', '-1': 'одна буква назад' };
  const rule = say || (steps.length > 1 ? 'Шаги чередуются: ' + said[steps[0]] + ', ' + said[steps[1]] + '.'
    : { 2: 'Через одну букву вперёд.', 3: 'Через две буквы вперёд.', '-1': 'Буквы идут подряд в обратную сторону.', '-2': 'Через одну букву назад.' }[steps[0]]);
  return {
    seq: shown, below: () => el('p', { class: 'abc' }, ABC.map((ch) => el('span', {}, ch))),
    // The letters of the series light up in the alphabet, one after another.
    demo: (root) => root.querySelectorAll('.abc span').forEach((n) => {
      const i = shown.indexOf(n.textContent);
      if (i === -1) return;
      n.classList.add('on');
      Motion.pop(n, 250 + i * 520, 0.6);
    }),
    options: options4(right, cands), right, note: rule, more: rule,
  };
}

register({
  id: 'letters', domain: 'Логика', title: 'Буквенный ряд',
  intro: 'Буквы идут по правилу. Найдите следующую. Алфавит будет перед глазами.',
  run(ctx) {
    quiz(ctx, byLevel([[2], [-1], [2], [-1]], [[3], [-2], [3], [-2]], [[2, 1], [3, -1], [1, 3], [3, -1]], [growing(1), twoRows(2, 1), growing(2), twoRows(1, 2)]).map((x) => makeLetters(x)),
      { instruction: 'Какая буква должна стоять в пустой клетке?', word: 'Ряд', hint: 'Сверьтесь с алфавитом. Нажмите на букву для синей клетки.', grid: true, help: true, tip: 'Посчитайте по алфавиту, сколько букв пропущено между соседними.' });
  },
});

// Two timetables that meet again (level 3: three of them). What grows: the numbers, then how many timetables.
const MEETS_DAYS = [
  { all: 'привезли и то и другое', all3: 'привезли всё сразу', of: [['Молоко привозят', 'Молоко'], ['хлеб', 'Хлеб'], ['овощи', 'Овощи']] },
  { all: 'он был и там и там', all3: 'он был везде', of: [['Марк ходит в бассейн', 'Бассейн'], ['в библиотеку', 'Библиотека'], ['на рынок', 'Рынок']] },
  { all: 'полили и те и другие', all3: 'полили всё', of: [['Розы поливают', 'Розы'], ['помидоры', 'Помидоры'], ['огурцы', 'Огурцы']] },
  { all: 'она сделала и то и другое', all3: 'она сделала всё сразу', of: [['Вера печёт пироги', 'Пироги'], ['моет окна', 'Окна'], ['разбирает шкаф', 'Шкаф']] },
];
const MEETS_MINUTES = [
  { late: 'они придут', all: 'пришли оба', all3: 'пришли все три', of: [['Красный автобус ходит', 'Красный'], ['синий', 'Синий'], ['зелёный', 'Зелёный']] },
  { late: 'они включатся', all: 'включились оба', all3: 'включились все три', of: [['Большой фонтан включается', 'Большой'], ['малый', 'Малый'], ['круглый', 'Круглый']] },
  { late: 'они прозвонят', all: 'прозвонили оба', all3: 'прозвонили все', of: [['Колокол на башне звонит', 'Башня'], ['у моста', 'Мост'], ['в саду', 'Сад']] },
];
// The last number of a row is when all of them meet.
const MEETS_SETS = [
  [[2, 3, 6], [2, 5, 10], [3, 4, 12], [3, 5, 15], [4, 6, 12]],
  [[20, 30, 60], [15, 20, 60], [10, 25, 50], [12, 20, 60], [20, 25, 100]],
  [[10, 15, 20, 60], [15, 20, 30, 60], [12, 15, 20, 60], [10, 20, 25, 100], [15, 25, 30, 150]],
];
// Step 4: the two do not start together. [every, every, minutes the second one starts later]
const LATE_SETS = [[12, 15, 6], [10, 15, 5], [12, 20, 8], [15, 20, 10], [12, 18, 6], [14, 20, 8], [15, 25, 10], [16, 20, 4]];
function makeLate(story, [p, q, off]) {
  const s = rnd(8, 15) * 60;
  let x = p;
  while (x < off || (x - off) % q) x += p;
  const right = hhmm(s + x), meet = (v) => v % p === 0 && v >= off && (v - off) % q === 0;
  const near = [x - p, x + p, x - q, x + q, off + common(p, q), common(p, q)].filter((v) => v > 0 && !meet(v));
  return {
    prompt: story.of[0][0] + ' каждые ' + p + ' минут, первый раз — в ' + hhmm(s) + '. ' + story.of[1][1] + ' — каждые ' + q + ' минут, первый раз — в ' + hhmm(s + off) + '. Когда ' + story.late + ' вместе в первый раз?',
    options: options4(right, near.map((v) => hhmm(s + v))), right,
    note: story.of[0][1] + ': ' + [x - p, x].map((v) => hhmm(s + v)).join(', ') + '. ' + story.of[1][1] + ': ' + [x - q, x].filter((v) => v >= off).map((v) => hhmm(s + v)).join(', ') + '.',
    tip: 'Выпишите по порядку. ' + story.of[0][1] + ': ' + [0, 1, 2].map((k) => hhmm(s + p * k)).join(', ') + '… ' + story.of[1][1] + ': ' + [0, 1, 2].map((k) => hhmm(s + off + q * k)).join(', ') + '…',
  };
}
const common = (a, b) => { let x = a; while (x % b) x += a; return x; };

function makePattern(story, set) {
  const steps = set.slice(0, -1), both = set[set.length - 1], inDays = state.level === 1;
  const s = inDays ? rnd(1, 28 - both) : rnd(8, 15) * 60, say = (v) => (inDays ? v + '-го' : hhmm(v)), right = say(s + both);
  const every = (n, i) => (inDays ? 'раз в ' : 'каждые ') + n + (i ? '' : inDays ? ' ' + days(n) : ' минут');
  const line = steps.map((n, i) => story.of[i][0] + (i ? ' — ' : ' ') + every(n, i)).join(', ');
  const near = steps.flatMap((n) => [s + both - n, s + both + n]).concat(steps.length > 2 ? [common(steps[0], steps[1]), common(steps[1], steps[2]), common(steps[0], steps[2])].map((x) => s + x) : [s + steps[0] + steps[1]]);
  return {
    prompt: line + '. ' + (inDays ? s + '-го числа ' : 'В ' + hhmm(s) + ' ') + (steps.length > 2 ? story.all3 : story.all) + '.',
    options: options4(right, near.filter((v) => v > s && v !== s + both && !steps.every((n) => (v - s) % n === 0) && (!inDays || v < 31)).map(say)),
    right, note: 'Через ' + both + ' ' + (inDays ? days(both) : 'минут') + ': ' + both + ' делится и на ' + steps.join(', и на ') + '.',
    tip: 'Выпишите по порядку. ' + steps.map((n, i) => story.of[i][1] + ': ' + [1, 2, 3].map((x) => say(s + n * x).replace('-го', '')).join(', ') + '…').join(' '),
    more: 'Нужно число, которое делится и на ' + steps.join(', и на ') + '.',
  };
}

register({
  id: 'pattern', domain: 'Логика', title: 'Когда совпадут',
  intro: 'Два расписания совпали. Найдите, когда они совпадут снова.',
  run(ctx) {
    if (state.level > 3) {
      const who = shuffle(MEETS_MINUTES);
      return quiz(ctx, freshSome('pattern4', LATE_SETS.map((x) => x.join()), 3).map((x, i) => makeLate(who[i], x.split(',').map(Number))), { instruction: 'Когда совпадёт?', word: 'Задача', grid: true, help: true });
    }
    const stories = state.level === 1 ? MEETS_DAYS : MEETS_MINUTES, sets = freshSome('pattern' + state.level, MEETS_SETS[state.level - 1].map((x) => x.join()), 3);
    const order = shuffle(stories.map((_, i) => i));
    quiz(ctx, sets.map((x, i) => makePattern(stories[order[i]], x.split(',').map(Number))), { instruction: state.level === 1 ? 'Какого числа совпадёт снова?' : 'Когда совпадёт снова?', word: 'Задача', grid: true, help: true });
  },
});

// Sudoku 4×4 and 6×6.
function sudokuSolve(grid, size, bw, bh, limit, randomize) {
  let count = 0;
  let solved = null;
  const digits = Array.from({ length: size }, (_, k) => k + 1);

  function fits(i, v) {
    const r = Math.floor(i / size), c = i % size;
    for (let k = 0; k < size; k++) {
      if (grid[r * size + k] === v || grid[k * size + c] === v) return false;
    }
    const r0 = r - (r % bh), c0 = c - (c % bw);
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) if (grid[(r0 + y) * size + c0 + x] === v) return false;
    return true;
  }

  function step() {
    const i = grid.indexOf(0);
    if (i === -1) { count++; if (!solved) solved = grid.slice(); return; }
    for (const v of randomize ? shuffle(digits) : digits) {
      if (!fits(i, v)) continue;
      grid[i] = v;
      step();
      grid[i] = 0;
      if (count >= limit) return;
    }
  }
  step();
  return { count, solved };
}

function makeSudoku(size) {
  const target = size === 4 ? byLevel(6, 9, 11) : 20;
  for (let n = 0; ; n++) { const s = tryDigging(size, target); if (s.blanks >= target || n > 30) return s; }
}
function tryDigging(size, target) {
  const bw = size === 4 ? 2 : 3, bh = 2;
  const full = sudokuSolve(new Array(size * size).fill(0), size, bw, bh, 1, true).solved;
  const puzzle = full.slice();
  let blanks = 0;
  for (const i of shuffle(puzzle.map((_, k) => k))) {
    if (blanks >= target) break;
    const keep = puzzle[i];
    puzzle[i] = 0;
    if (sudokuSolve(puzzle.slice(), size, bw, bh, 2, false).count === 1) blanks++; else puzzle[i] = keep;
  }
  return { full, puzzle, bw, bh, blanks };
}

function sudokuRun(ctx, size) {
  const { full, puzzle, bw, bh } = makeSudoku(size);
  const typed = puzzle.slice();
  let active = typed.indexOf(0), checked = false, ok = false, solved = false, clue = null;
  draw();

  function hintCell() {
    let t = active !== -1 && typed[active] !== full[active] ? active : typed.findIndex((v, i) => v !== full[i]);
    if (t === -1) return;
    typed[t] = full[t]; active = t; checked = false;
    const box = (i) => Math.floor(Math.floor(i / size) / bh) * size + Math.floor((i % size) / bw);
    const near = typed.map((_, i) => i).filter((i) => i !== t && (Math.floor(i / size) === Math.floor(t / size) || i % size === t % size || box(i) === box(t)));
    clue = clueBox(near.some((i) => typed[i] === full[t])
      ? 'Здесь ' + full[t] + '. Такая же цифра рядом стоит неверно.'
      : 'Здесь ' + full[t] + ': в строке, столбце и рамке её ещё нет.');
    draw();
    const all = app.querySelectorAll('.sudoku .scell');
    Motion.sweep(near.map((i) => all[i]), all[t]);
  }

  function draw() {
    const filled = !typed.includes(0), miss = checked && !ok;
    const reveal = () => { full.forEach((v, i) => { typed[i] = v; }); solved = true; ok = true; checked = true; active = -1; draw(); };
    const cells = typed.map((v, i) => {
      const r = Math.floor(i / size), c = i % size;
      const edge = (c % bw === bw - 1 && c !== size - 1 ? ' er' : '') + (r % bh === bh - 1 && r !== size - 1 ? ' eb' : '');
      if (puzzle[i]) return el('div', { class: 'scell given' + edge }, v);
      const bad = checked && v !== full[i];
      return el('button', {
        class: 'scell' + edge + (!checked && active === i ? ' active' : '') + (checked && !solved ? (bad ? ' bad' : ' ok') : ''),
        'aria-label': 'Клетка, строка ' + (r + 1) + ', столбец ' + (c + 1),
        disabled: checked,
        onclick: () => { active = i; checked = false; clue = null; draw(); },
      }, v || (!checked && active === i ? caret() : ''));
    });
    show(
      ctx.head('Заполните пустые клетки.', checked ? null : {
        hint: hintCell,
        solve: reveal,
      }),
      el('div', { class: 'sudoku s' + size }, cells),
      ok ? (solved ? solution('Решение показано.') : feedback(true, 'Верно.'))
        : checked ? feedback(false, MISS)
          : clue || el('p', { class: 'hint' }, 'Нажмите на клетку, потом на цифру.'),
      checked ? null : numpad(
        (d) => {
          if (active === -1) return;
          typed[active] = Number(d);
          clue = null;
          checked = false;
          draw();
        },
        null,
        Array.from({ length: size }, (_, k) => k + 1),
      ),
      el('div', { class: 'spacer' }),
      ok
        ? el('button', { class: 'btn primary', onclick: () => ctx.finish() }, 'Дальше')
        : miss ? fixRow(() => { typed.forEach((v, i) => { if (v !== full[i]) typed[i] = 0; }); active = typed.indexOf(0); checked = false; draw(); }, reveal)
        : el('div', { class: 'row' },
          el('button', {
            class: 'btn', disabled: active === -1 || !typed[active],
            onclick: () => { typed[active] = 0; checked = false; draw(); },
          }, eraseLabel()),
          el('button', {
            class: 'btn primary', disabled: !filled,
            onclick: () => { ok = typed.every((v, i) => v === full[i]); checked = true; active = ok ? -1 : active; draw(); },
          }, 'Проверить')),
    );
  }
}

register({
  id: 'sudoku4', domain: 'Логика', title: 'Судоку',
  intro: 'Заполните клетки цифрами. В строке, столбце и рамке цифры не повторяются.',
  run(ctx) { sudokuRun(ctx, state.level > 3 ? 6 : 4); },   // step 4: six rows
});

register({
  id: 'sudoku6', domain: 'Логика', title: 'Судоку 6×6', hidden: true,   // too small on a phone, back on a larger screen
  intro: 'Заполните клетки цифрами от 1 до 6. В строке, столбце и рамке цифры не повторяются.',
  run(ctx) { sudokuRun(ctx, 6); },
});
