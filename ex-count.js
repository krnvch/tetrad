'use strict';

/* Счёт */

// Level 1: a number of one digit, over ten. Level 2: two digits. Level 3: parts of a large product, division.
function makeSum(k) {
  let a, b;
  if (k === 0) {
    do { a = rnd(15, 89); b = rnd(3, 9); } while (a % 10 + b < 10 || (a === 47 && b === 8));   // 47 + 8 is the sample
    const to = 10 - (a % 10);
    return {
      prompt: a + ' + ' + b + ' =', answer: a + b,
      tip: 'сначала дополните ' + a + ' до ' + (a + to) + '.',
      show: () => (b === to ? hopLine([a, '?'], ['+' + b]) : hopLine([a, a + to, '?'], ['+' + to, '+' + (b - to)])),
      why: b === to ? a + ' + ' + b + ' = ' + (a + b) + '.' : a + ' + ' + to + ' = ' + (a + to) + ', и ещё ' + (b - to) + ': получается ' + (a + b) + '.',
    };
  }
  if (k === 1) {
    do { a = rnd(21, 95); b = rnd(3, 9); } while (a % 10 >= b);
    const r = a % 10;
    return {
      prompt: a + ' − ' + b + ' =', answer: a - b,
      tip: r ? 'сначала отнимите ' + r + ', потом ещё ' + (b - r) + '.' : 'отнимите 10, потом прибавьте ' + (10 - b) + '.',
      show: () => (r ? hopLine([a, a - r, '?'], ['−' + r, '−' + (b - r)], { left: true }) : hopLine([a, a - 10, '?'], ['−10', '+' + (10 - b)])),
      why: r === 0 ? a + ' − ' + b + ' = ' + (a - b) + '.' : a + ' − ' + r + ' = ' + (a - r) + ', и ещё минус ' + (b - r) + ': получается ' + (a - b) + '.',
    };
  }
  if (k === 2) {
    a = rnd(6, 9); b = rnd(3, 9);
    const big = Math.max(a, b), rest = Math.min(a, b);
    return {
      prompt: a + ' × ' + b + ' =', answer: a * b,
      tip: 'сложите ' + rest + ' × 5 и ' + rest + ' × ' + (big - 5) + '.',
      show: () => dotField(rest, 5, big - 5),
      why: rest + ' × 5 = ' + rest * 5 + ', ' + rest + ' × ' + (big - 5) + ' = ' + rest * (big - 5) + '. Вместе ' + (a * b) + '.',
    };
  }
  if (k === 4) {
    do { a = rnd(16, 68); b = rnd(14, 29); } while (a % 10 + b % 10 < 10 || b % 10 === 0 || a + b > 99);
    const t = b - (b % 10);
    return {
      prompt: a + ' + ' + b + ' =', answer: a + b,
      tip: 'сначала прибавьте ' + t + ', потом ' + (b % 10) + '.',
      show: () => hopLine([a, a + t, '?'], ['+' + t, '+' + (b % 10)]),
      why: a + ' + ' + t + ' = ' + (a + t) + ', и ещё ' + (b % 10) + ': получается ' + (a + b) + '.',
    };
  }
  if (k === 5) {
    do { a = rnd(41, 95); b = rnd(14, 38); } while (a % 10 >= b % 10);
    const t = b - (b % 10);
    return {
      prompt: a + ' − ' + b + ' =', answer: a - b,
      tip: 'сначала отнимите ' + t + ', потом ' + (b % 10) + '.',
      show: () => hopLine([a, a - t, '?'], ['−' + t, '−' + (b % 10)], { left: true }),
      why: a + ' − ' + t + ' = ' + (a - t) + ', и ещё минус ' + (b % 10) + ': получается ' + (a - b) + '.',
    };
  }
  if (k === 6) {
    do { a = rnd(12, 24); b = rnd(3, 9); } while (a % 10 === 0 || a * b > 160);
    const t = a - (a % 10), r = a % 10;
    return {
      prompt: a + ' × ' + b + ' =', answer: a * b,
      tip: 'сложите ' + t + ' × ' + b + ' и ' + r + ' × ' + b + '.',
      why: t + ' × ' + b + ' = ' + (t * b) + ', ' + r + ' × ' + b + ' = ' + (r * b) + '. Вместе ' + (a * b) + '.',
    };
  }
  if (k === 7) {
    const q = rnd(12, 24); b = rnd(3, q > 16 ? 5 : 8);
    if (q % 10 === 0) return makeSum(7);
    const t = q - (q % 10), r = q % 10;
    return {
      prompt: (q * b) + ' ÷ ' + b + ' =', answer: q,
      tip: 'разбейте ' + (q * b) + ' на ' + (t * b) + ' и ' + (r * b) + ', каждое поделите на ' + b + '.',
      why: (t * b) + ' ÷ ' + b + ' = ' + t + ', ' + (r * b) + ' ÷ ' + b + ' = ' + r + '. Вместе ' + q + '.',
    };
  }
  if (k === 9) {   // a product and one more step
    do { a = rnd(23, 48); b = rnd(4, 8); } while (a % 10 < 2 || a % 10 === 5);
    const plus = rnd(0, 1), c = rnd(26, 79), t = a - (a % 10), r = a % 10, all = a * b;
    return {
      prompt: a + ' × ' + b + (plus ? ' + ' : ' − ') + c + ' =', answer: plus ? all + c : all - c,
      tip: 'сначала умножение: ' + t + ' × ' + b + ' и ' + r + ' × ' + b + '.',
      why: t + ' × ' + b + ' = ' + (t * b) + ', ' + r + ' × ' + b + ' = ' + (r * b) + '. Вместе ' + all + '. Потом ' + all + (plus ? ' + ' : ' − ') + c + ' = ' + (plus ? all + c : all - c) + '.',
    };
  }
  if (k === 10) {   // three digits, over ten and over a hundred
    do { a = rnd(412, 934); b = rnd(145, 387); } while (a % 10 >= b % 10 || a % 100 >= b % 100 || b % 100 < 12 || a - b < 100);
    const h = b - (b % 100), r = b % 100;
    return {
      prompt: a + ' − ' + b + ' =', answer: a - b,
      tip: 'сначала отнимите ' + h + ', потом ' + r + '.',
      show: () => hopLine([a, a - h, '?'], ['−' + h, '−' + r], { left: true }),
      why: a + ' − ' + h + ' = ' + (a - h) + ', и ещё минус ' + r + ': получается ' + (a - b) + '.',
    };
  }
  if (k === 11) {   // division and one more step
    const q = rnd(23, 48); b = rnd(4, 8);
    if (q % 10 < 2) return makeSum(11);
    const t = q - (q % 10), r = q % 10, c = rnd(16, 58);
    return {
      prompt: (q * b) + ' ÷ ' + b + ' + ' + c + ' =', answer: q + c,
      tip: 'сначала деление: разбейте ' + (q * b) + ' на ' + (t * b) + ' и ' + (r * b) + '.',
      why: (t * b) + ' ÷ ' + b + ' = ' + t + ', ' + (r * b) + ' ÷ ' + b + ' = ' + r + '. Вместе ' + q + '. Потом ' + q + ' + ' + c + ' = ' + (q + c) + '.',
    };
  }
  a = rnd(20, 60); b = rnd(11, 29);
  const c = k === 8 ? rnd(12, 29) : rnd(4, 9);
  return {
    prompt: a + ' + ' + b + ' − ' + c + ' =', answer: a + b - c,
    tip: 'сначала плюс, потом минус.',
    show: () => hopLine([a, '…', '?'], ['+' + b, '−' + c]),
    why: a + ' + ' + b + ' = ' + (a + b) + ', потом ' + (a + b) + ' − ' + c + ' = ' + (a + b - c) + '.',
  };
}

register({
  id: 'sums', domain: 'Счёт', title: 'Счёт в уме',
  intro: 'Решите примеры. Ответ набирайте цифрами.',
  run(ctx) {
    numeric(ctx, byLevel([0, 1, 2, 0, 1, 2], [4, 5, 3, 4, 5, 3], [6, 7, 8, 6, 7, 8], [9, 10, 11, 9, 10, 11]).map(makeSum), { instruction: 'Решите пример.', word: 'Пример', big: true });
  },
});

// Signs: put + − × between three numbers.
const OPS = ['+', '−', '×'];

// Any number of terms: products and quotients first, then left to right.
const strong = (o) => o === '×' || o === '÷';
function termsOf(nums, ops) {
  const sums = [nums[0]], signs = [];
  let whole = true;
  ops.forEach((o, i) => {
    const at = sums.length - 1;
    if (o === '×') sums[at] *= nums[i + 1];
    else if (o === '÷') { sums[at] /= nums[i + 1]; if (Math.abs(sums[at] - Math.round(sums[at])) > 1e-9) whole = false; }
    else { signs.push(o); sums.push(nums[i + 1]); }
  });
  return { sums, signs, whole };
}
function calc(nums, ops) {
  const { sums, signs } = termsOf(nums, ops);
  return signs.reduce((t, o, i) => (o === '+' ? t + sums[i + 1] : t - sums[i + 1]), sums[0]);
}

const signed = (n) => (n < 0 ? '−' + (-n) : String(n));
const spell = (nums, ops) => nums.map((v, i) => (i ? ' ' + ops[i - 1] + ' ' : '') + v).join('');

// Spell out the order of operations for a solved example.
function explainSigns(nums, ops) {
  const out = [];
  let left = nums.slice(), rest = ops.slice();
  if (rest.some(strong) && !rest.every(strong)) {
    const did = [];
    for (let i = rest.findIndex(strong); i !== -1; i = rest.findIndex(strong)) {
      const v = rest[i] === '×' ? left[i] * left[i + 1] : left[i] / left[i + 1];
      did.push(left[i] + ' ' + rest[i] + ' ' + left[i + 1] + ' = ' + v);
      left.splice(i, 2, v);
      rest.splice(i, 1);
    }
    out.push('Сначала умножение' + (ops.includes('÷') ? ' и деление' : '') + ': ' + did.join(', ') + '.');
  } else out.push('По порядку, слева направо.');
  while (rest.length) {
    const o = rest.shift(), a = left.shift(), b = left.shift();
    const t = o === '+' ? a + b : o === '−' ? a - b : o === '÷' ? a / b : a * b;
    out.push(signed(a) + ' ' + o + ' ' + b + ' = ' + signed(t) + '.');
    left.unshift(t);
  }
  return out.join(' ');
}

// No step below zero: minus numbers are not for this exercise.
function staysAbove(nums, ops) {
  const { sums: left, signs } = termsOf(nums, ops);
  let t = left[0];
  return signs.every((o, i) => (t += o === '+' ? left[i + 1] : -left[i + 1]) >= 0);
}
// Every way to put the signs, to be sure there is only one answer.
const signWays = (n, ops) => (n ? signWays(n - 1, ops).flatMap((w) => ops.map((o) => w.concat(o))) : [[]]);

// Step 2 ends with an example of three signs (note 66). Step 4 has the fourth sign.
function makeSigns(_, i) {
  const count = byLevel(3, i === 3 ? 4 : 3, 4), ops = byLevel(['+', '−'], OPS, OPS, OPS.concat('÷')), ways = signWays(count - 1, ops);
  for (;;) {
    const nums = [byLevel(rnd(20, 60), rnd(6, 30), rnd(6, 30))].concat(Array.from({ length: count - 1 }, () => byLevel(rnd(6, 19), rnd(2, 9), rnd(2, 9))));
    const right = pick(ways), target = calc(nums, right);
    if (nums.join() === '12,4,3' || target < 1 || target > 99 || !staysAbove(nums, right) || !termsOf(nums, right).whole) continue;   // 12, 4, 3 is the sample
    if (state.level > 3 && !right.includes('÷') && i % 2 === 0) continue;   // every other example needs a division
    if (ways.filter((w) => Math.abs(calc(nums, w) - target) < 1e-9).length !== 1) continue;
    return {
      parts: nums.flatMap((v, i) => (i ? [null, v] : [v])).concat('=', target),
      options: ops,
      check: (f) => calc(nums, f) === target,
      solution: spell(nums, right) + ' = ' + target,
      why: explainSigns(nums, right),
      fills: right,
    };
  }
}

register({
  id: 'signs', domain: 'Счёт', title: 'Расставьте знаки',
  intro: 'Расставьте знаки, чтобы получилось верно.',
  run(ctx) {
    slotFill(ctx, Array.from({ length: 4 }, makeSigns), { instruction: 'Расставьте знаки, чтобы равенство было верным.', word: 'Пример', kind: 'math', what: 'знак' });
  },
});

// Pyramid: every number is the sum of the two below it.
// Cells are named row.column, the bottom row is 0. steps: the cells to fill, in the order that solves it.
const PYRAMIDS = [
  { size: 3, max: 25, steps: ['1.0', '1.1', '2.0'] },
  { size: 3, max: 25, steps: ['0.1', '1.1', '2.0'] },
  { size: 4, max: 12, steps: ['0.1', '1.1', '1.2', '2.0', '2.1', '3.0'] },
  { size: 4, max: 14, down: 4 },
];
// A cell and its two parts below. One unknown of the three is always found: a sum, or a sum without the other part.
function pyramidStep(size, known) {
  for (let y = 1; y < size; y++) for (let i = 0; i < size - y; i++) {
    const top = y + '.' + i, a = (y - 1) + '.' + i, b = (y - 1) + '.' + (i + 1), free = [top, a, b].filter((k) => !known.has(k));
    if (free.length === 1) return { k: free[0], top, a, b, down: free[0] !== top };
  }
  return null;
}
// Six empty cells, `down` of them are found by going down: from a sum to its part.
function pyramidDown(size, down) {
  const all = Array.from({ length: size }, (_, y) => Array.from({ length: size - y }, (_, i) => y + '.' + i)).flat();
  for (;;) {
    const known = new Set(sample(all, 4)), steps = [], how = {};
    for (let s = pyramidStep(size, known); s; s = pyramidStep(size, known)) { known.add(s.k); steps.push(s.k); how[s.k] = s; }
    if (steps.length === all.length - 4 && steps.filter((k) => how[k].down).length >= down) return { steps, how };
  }
}
register({
  id: 'pyramid', domain: 'Счёт', title: 'Числовая пирамида',
  intro: 'Заполните пирамиду. Каждое число — сумма двух чисел под ним.',
  run(ctx) {
    let n = 0;
    const { size, max, down } = PYRAMIDS[state.level - 1];
    const total = size > 3 ? 1 : 2;
    next();

    function next() {
      if (n >= total) return ctx.finish();
      const rows = [Array.from({ length: size }, () => rnd(size > 3 ? 3 : 6, max))];
      while (rows.length < size) { const low = rows[rows.length - 1]; rows.push(low.slice(1).map((v, i) => low[i] + v)); }
      const truth = {}, typed = {}, laid = down ? pyramidDown(size, down) : null, steps = laid ? laid.steps : PYRAMIDS[state.level - 1].steps;
      rows.forEach((row, y) => row.forEach((v, i) => { truth[y + '.' + i] = v; }));
      steps.forEach((k) => { typed[k] = ''; });
      // Which two cells give the value, and how.
      const from = (k) => {
        if (laid) { const { top, a, b } = laid.how[k]; return k === top ? [a, b, truth[a] + ' + ' + truth[b]] : [top, k === a ? b : a, truth[top] + ' − ' + truth[k === a ? b : a]]; }
        const [y, i] = k.split('.').map(Number);
        if (y) { const a = (y - 1) + '.' + i, b = (y - 1) + '.' + (i + 1); return [a, b, truth[a] + ' + ' + truth[b]]; }
        return ['1.0', '0.0', truth['1.0'] + ' − ' + truth['0.0']];   // only 0.1 is ever hidden in the bottom row
      };
      let active = steps[0], checked = false, ok = false, solved = false, clue = null;
      draw();

      function toFree() { const free = steps.find((k) => !typed[k]); if (free) active = free; }

      function cell(key) {
        if (!(key in typed)) return el('div', { class: 'pcell given', 'data-k': key }, truth[key]);
        const bad = checked && !solved && Number(typed[key]) !== truth[key];
        return el('button', {
          class: 'pcell' + (!checked && active === key ? ' active' : '') + (checked ? (bad ? ' bad' : ' ok') : ''),
          'data-k': key,
          disabled: checked,
          onclick: () => { active = key; typed[key] = ''; clue = null; draw(); },
        }, checked && (ok || solved) ? truth[key] : typed[key] || (active === key ? caret() : ''));
      }

      function draw() {
        const full = steps.every((k) => typed[k]);
        show(
          ctx.head('Каждое число — сумма двух под ним.', checked ? null : {
            hint: full ? null : () => {
              toFree();
              const key = active, at = (k) => app.querySelector('.task [data-k="' + k + '"]');
              const [a, b, text] = from(key);
              typed[key] = String(truth[key]);
              clue = clueBox(text + ' = ' + truth[key] + '.');
              toFree();
              draw();
              // Two neighbors come together in the empty cell.
              const two = [at(a), at(b)].filter((c) => c.textContent);
              two.forEach((c) => Motion.tint(c, 0));
              Motion.fly(two.map((c) => ({ r: c.getBoundingClientRect(), node: c })), at(key), 300);
            },
            solve: () => { solved = true; checked = true; draw(); },
          }),
          counter(n, total, 'Пирамида'),
          el('div', { class: 'pyramid' + (size > 3 ? ' four' : '') },
            rows.map((row, y) => el('div', { class: 'prow' }, row.map((_, i) => cell(y + '.' + i)))).reverse()),
          checked
            ? (ok || solved ? (solved ? solution : (t, w) => feedback(true, t, w))(solved ? 'Решение:' : 'Верно.',
              size > 3 ? (laid ? '' : 'Считайте снизу вверх. ') + 'Начало: ' + from(steps[0])[2] + ' = ' + truth[steps[0]] + '.' : steps.map((k) => from(k)[2] + ' = ' + truth[k] + '.').join(' ')) : feedback(false, MISS))
            : [
              clue,
              numpad(
                (d) => {
                  if (typed[active].length < 3) typed[active] += d;
                  draw();
                },
                () => { typed[active] = typed[active].slice(0, -1); draw(); },
              ),
            ],
          el('div', { class: 'spacer' }),
          checked && !ok && !solved ? fixRow(() => { checked = false; steps.forEach((k) => { if (Number(typed[k]) !== truth[k]) typed[k] = ''; }); toFree(); draw(); }, () => { solved = true; draw(); }) : checked
            ? el('button', { class: 'btn primary', onclick: () => { n++; next(); } }, 'Дальше')
            : !full
              ? el('button', { class: 'btn primary', disabled: !typed[active], onclick: () => { toFree(); draw(); } }, 'Следующая клетка')
              : el('button', {
                class: 'btn primary',
                onclick: () => { ok = steps.every((k) => Number(typed[k]) === truth[k]); checked = true; draw(); },
              }, 'Проверить'),
        );
      }
    }
  },
});

// Prices and change.
// Every thing has a price of its own: seeds do not cost as much as pruning shears.
const GOODS = [['рассада', 8, 20], ['семена', 3, 7], ['лейка', 11, 24], ['перчатки', 5, 14], ['секатор', 18, 38], ['удобрение', 9, 22], ['грунт', 7, 18], ['горшок', 6, 19]];
const LOTS = [['горшка', 'горшков', [7, 8, 9, 12, 14]], ['саженца', 'саженцев', [12, 14, 15, 18]], ['мешка грунта', 'мешков грунта', [7, 8, 9, 12]]];
const priced = ([name, lo, hi]) => [name, rnd(lo, hi)];

function makeMoney(kind) {
  if (kind === 'back') {   // from the change to the price
    const n = rnd(3, 5), [one, many, prices] = pick(LOTS), p = pick(prices), [g, q] = priced(pick(GOODS.filter(([name]) => name !== 'горшок' && name !== 'грунт' && name !== 'семена'))), all = n * p + q;
    if (all > 94) return makeMoney(kind);
    return {
      prompt: 'Вы купили ' + n + ' ' + (n < 5 ? one : many) + ' по одной цене и ' + g + ' за $' + q + '. Дали $100, получили $' + (100 - all) + ' сдачи. Сколько стоит один ' + { 'горшка': 'горшок', 'саженца': 'саженец', 'мешка грунта': 'мешок' }[one] + '?',
      answer: p, unit: '$', tip: 'сначала найдите, сколько потратили: 100 − ' + (100 - all) + '.',
      show: () => strip('Вы дали $100', [{ text: '? × ' + n, size: n * p, ask: true }, { text: '$' + q, size: q }, { text: '$' + (100 - all), size: 100 - all }]),
      why: 'Потратили 100 − ' + (100 - all) + ' = ' + all + '. Без покупки за $' + q + ': ' + all + ' − ' + q + ' = ' + n * p + '. На одного: ' + n * p + ' ÷ ' + n + ' = ' + p + '.',
    };
  }
  if (kind === 'rate') {   // through the price of one
    const [one, many, prices] = pick(LOTS), p = pick(prices), n = rnd(3, 4), m = rnd(6, 9);
    return {
      prompt: n + ' ' + one + ' стоят $' + n * p + '. Сколько стоят ' + m + ' таких же?',
      answer: m * p, unit: '$', tip: 'сначала найдите цену одного: ' + n * p + ' ÷ ' + n + '.',
      show: () => strip(n + ' ' + one + ': $' + n * p, Array.from({ length: n }, () => ({ text: '?', size: 1, ask: true }))),
      why: 'Один стоит ' + n * p + ' ÷ ' + n + ' = ' + p + '. ' + m + ' ' + many + ': ' + m + ' × ' + p + ' = ' + m * p + '.',
    };
  }
  if (kind === 'times' || kind === 'mix') {
    const mix = kind === 'mix';
    let n, p, one, many, prices, g, q;
    do {
      n = rnd(3, mix ? 5 : 6); [one, many, prices] = pick(LOTS); p = pick(prices);
      [g, q] = priced(pick(GOODS.filter(([name]) => name !== 'горшок' && name !== 'грунт' && name !== 'семена')));
    } while (mix && n * p + q > 94);
    const what = n + ' ' + (n < 5 ? one : many), all = n * p + q;
    if (!mix) {
      return {
        prompt: what + ' по $' + p + '. Сколько они стоят вместе?',
        answer: n * p, unit: '$', tip: 'умножьте ' + p + ' на ' + n + '.', show: () => strip('Всего: ?', Array.from({ length: n }, () => ({ text: '$' + p, size: 1 }))), why: n + ' × ' + p + ' = ' + (n * p) + '.',
      };
    }
    return {
      prompt: what + ' по $' + p + ' и ' + g + ' за $' + q + '. Вы дали $100. Сколько сдачи?',
      answer: 100 - all, unit: '$', tip: 'сначала посчитайте ' + many + ': ' + n + ' × ' + p + '.',
      show: () => strip('Вы дали $100', [{ text: n + ' × ' + p, size: n * p }, { text: '$' + q, size: q }, { text: '?', size: 100 - all, ask: true }]),
      why: n + ' × ' + p + ' = ' + (n * p) + '. Всё вместе: ' + (n * p) + ' + ' + q + ' = ' + all + '. Сдача: 100 − ' + all + ' = ' + (100 - all) + '.',
    };
  }
  if (kind === 'one') {
    let g, p;
    do { [g, p] = priced(pick(GOODS)); } while (p < 11);
    const paid = 50;
    return {
      prompt: 'Покупка: ' + g + ' — $' + p + '. Вы дали $' + paid + '. Сколько сдачи?',
      answer: paid - p, unit: '$', tip: 'отнимите ' + p + ' от ' + paid + '.',
      show: () => strip('Вы дали $' + paid, [{ text: '$' + p, size: p }, { text: '?', size: paid - p, ask: true }]),
      why: paid + ' − ' + p + ' = ' + (paid - p) + '.',
    };
  }
  // Two purchases or three. Never the exact sum: there is always some change.
  const list = sample(GOODS, kind === 'three' ? 3 : 2).map(priced), p = list.map((x) => x[1]), all = p.reduce((a, b) => a + b);
  const paid = kind === 'three' || all >= 50 ? 100 : 50;
  if (all < 20) return makeMoney(kind);
  return {
    prompt: 'Покупки: ' + list.map(([name, v]) => name + ' — $' + v).join(', ') + '. Вы дали $' + paid + '. Сколько сдачи?',
    answer: paid - all, unit: '$', tip: 'сначала сложите ' + (kind === 'three' ? 'все ' : '') + 'покупки.',
    show: () => strip('Вы дали $' + paid, p.map((x) => ({ text: '$' + x, size: x })).concat({ text: '?', size: paid - all, ask: true })),
    why: 'Покупки вместе: ' + p.join(' + ') + ' = ' + all + '. Сдача: ' + paid + ' − ' + all + ' = ' + (paid - all) + '.',
  };
}

register({
  id: 'money', domain: 'Счёт', title: 'Цены и сдача',
  intro: 'Посчитайте покупки и сдачу.',
  run(ctx) {
    numeric(ctx, byLevel(['one', 'times', 'one'], ['change', 'times', 'change'], ['three', 'mix', 'three'], ['back', 'rate', 'back']).map(makeMoney), { instruction: 'Посчитайте.', word: 'Задача' });
  },
});

// Clock and calendar.
const WEEK = ['понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота', 'воскресенье'];
const MONTHS = [['января', 31], ['февраля', 28], ['марта', 31], ['апреля', 30], ['мая', 31], ['июня', 30], ['июля', 31], ['августа', 31], ['сентября', 30], ['октября', 31], ['ноября', 30], ['декабря', 31]];

function hhmm(mins) {
  const m = ((mins % 1440) + 1440) % 1440;
  return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');
}

// Level 3 goes backward: when to start, which day it was.
function makeClockBack() {
  const d = pick([25, 35, 40, 45, 50, 55]), start = rnd(8, 17) * 60 + rnd(1, 11) * 5, end = start + d, right = hhmm(start);
  const [what, ask] = pick([['Пирог печётся ', 'Когда ставить в духовку?'], ['Дорога занимает ', 'Когда выходить?'], ['Суп варится ', 'Когда ставить на плиту?']]);
  return {
    prompt: what + d + ' минут. Надо успеть к ' + hhmm(end) + '. ' + ask,
    options: options4(right, [hhmm(start + 10), hhmm(start - 10), hhmm(start - 60), hhmm(start + 5), hhmm(end + d)]),
    right, note: hhmm(end) + ' минус ' + d + ' минут — это ' + right + '.',
  };
}
function makeWeekdayBack() {
  const to = rnd(0, 6);
  let n;
  do { n = rnd(8, 20); } while (n % 7 === 0);
  const right = WEEK[(to - n + 21) % 7];
  return {
    prompt: 'Сегодня ' + WEEK[to] + '. Какой день недели был ' + n + ' ' + days(n) + ' назад?',
    clue: 'Вчера — это «1 день назад».',
    options: options4(right, WEEK.filter((d) => d !== right)),
    right, note: '7 дней назад день недели тот же. Остаётся отнять ' + (n % 7) + ': ' + right + '.',
  };
}
function makeDateBack() {
  const mi = pick([1, 3, 4, 5, 6, 7, 8, 9, 10, 11]), day = rnd(2, 8),   // never over the end of February: 28 or 29?
    n = rnd(9, 15), [prev, len] = MONTHS[mi - 1];
  const fmt = (x) => (x > len ? (x - len) + ' ' + MONTHS[mi][0] : x + ' ' + prev), at = len + day - n;
  return {
    prompt: 'Сегодня ' + day + ' ' + MONTHS[mi][0] + '. Какое число было ' + n + ' ' + days(n) + ' назад?',
    clue: 'Вчера — это «1 день назад».',
    options: options4(fmt(at), [fmt(at + 1), fmt(at - 1), fmt(at + 2), fmt(at - 2)]),
    right: fmt(at), note: day + ' ' + days(day) + ' назад был последний день прошлого месяца, ' + len + ' ' + prev + '. Отнимаем ещё ' + (n - day) + ': ' + fmt(at) + '.',
  };
}
// Step 4: two steps in every question.
function makeClockChain() {
  const a = pick([35, 45, 50, 55, 65, 75]), b = pick([15, 20, 25, 40]), start = rnd(8, 16) * 60 + rnd(1, 11) * 5, end = start + a + b, right = hhmm(start);
  const [say, ask] = pick([
    ['Пирог печётся ' + a + ' минут, потом остывает ' + b + '. Гости придут в ' + hhmm(end) + '.', 'Когда ставить пирог?'],
    ['До вокзала ехать ' + a + ' минут, потом идти до вагона ' + b + '. Поезд уходит в ' + hhmm(end) + '.', 'Когда выехать самое позднее?'],
    ['Тесто подходит ' + a + ' минут, хлеб печётся ' + b + '. Он нужен к ' + hhmm(end) + '.', 'Когда ставить тесто?']]);
  return {
    prompt: say + ' ' + ask,
    options: options4(right, [hhmm(end - a), hhmm(start + 10), hhmm(start - 10), hhmm(start + 60), hhmm(start - 60)]),
    right, note: 'Вместе ' + a + ' + ' + b + ' = ' + (a + b) + ' минут. ' + hhmm(end) + ' минус ' + (a + b) + ' минут — это ' + right + '.',
  };
}
function makeTrip() {
  const start = rnd(7, 13) * 60 + rnd(7, 11) * 5, d = rnd(2, 5) * 60 + rnd(3, 9) * 5, end = start + d;
  const long = (m) => Math.floor(m / 60) + ' ч ' + (m % 60) + ' мин', right = long(d), full = Math.ceil(start / 60) * 60;
  if (end % 60 >= start % 60 || d % 60 === 0) return makeTrip();   // the minutes have to go over an hour
  return {
    prompt: 'Поезд вышел в ' + hhmm(start) + ' и пришёл в ' + hhmm(end) + '. Сколько он был в пути?',
    options: options4(right, [long(d + 60), long(d - 60), long(d + 10), long(d - 10)].filter((t) => !t.includes(' 0 мин'))),
    right, note: 'До ' + hhmm(full) + ' — ' + (full - start) + ' минут, потом до ' + hhmm(end) + ' ещё ' + long(end - full) + '. Вместе ' + right + '.',
  };
}
function makeWeekdayOf() {   // the date lies in the next month
  const mi = pick([0, 2, 3, 4, 5, 6, 7, 8, 9, 10]), [name, len] = MONTHS[mi], from = rnd(0, 6), day = rnd(len - 12, len - 3), to = rnd(3, 11), n = len - day + to;
  if (n % 7 === 0) return makeWeekdayOf();
  const right = WEEK[(from + n) % 7];
  return {
    prompt: 'Сегодня ' + day + ' ' + name + ', ' + WEEK[from] + '. В ' + name.replace(/я$/, 'е').replace(/а$/, 'е') + ' ' + len + ' ' + days(len) + '. Какой день недели будет ' + to + ' ' + MONTHS[mi + 1][0] + '?',
    options: options4(right, WEEK.filter((d) => d !== right)),
    right, note: 'До конца месяца ' + (len - day) + ', и ещё ' + to + ': всего ' + n + ' ' + days(n) + '. Через 7 дней день недели тот же, остаётся ' + (n % 7) + ': ' + right + '.',
  };
}
const days = (n) => (n % 10 === 1 && n % 100 !== 11 ? 'день' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'дня' : 'дней');

function makeClock() {
  const easy = state.level === 1;   // inside one hour
  const d = pick(easy ? [15, 20, 25, 35] : [25, 35, 40, 45, 50, 55, 75, 90]);
  const start = rnd(7, 18) * 60 + (easy ? rnd(1, (55 - d) / 5) : rnd(1, 11)) * 5;
  const right = hhmm(start + d);
  const who = pick(['Автобус придёт', 'Пирог будет готов', 'Передача начнётся', 'Гости придут']);
  return {
    prompt: 'Сейчас ' + hhmm(start) + '. ' + who + ' через ' + d + ' минут. Во сколько?',
    options: options4(right, [hhmm(start + d + 10), hhmm(start + d - 10), hhmm(start + d + 60), hhmm(start + d - 5), hhmm(start + d + 5)]),
    right,
    note: d >= 60
      ? d + ' минут — это 1 час и ' + (d - 60) + ' минут. Получается ' + right + '.'
      : d > 60 - (start % 60)
        ? 'До ' + hhmm(start + 60 - (start % 60)) + ' остаётся ' + (60 - (start % 60)) + ' минут, и ещё ' + (d - 60 + (start % 60)) + ': получается ' + right + '.'
        : hhmm(start) + ' и ещё ' + d + ' минут — это ' + right + '.',
  };
}

function makeWeekday() {
  const from = rnd(0, 6);
  let n;
  do { n = state.level === 1 ? rnd(4, 6) : rnd(8, 20); } while (n % 7 === 0);
  const right = WEEK[(from + n) % 7];
  return {
    prompt: 'Сегодня ' + WEEK[from] + '. Какой день недели будет через ' + n + ' ' + days(n) + '?',
    clue: 'Счёт идёт с завтра: завтра — это «через 1 день».',
    options: options4(right, WEEK.filter((d) => d !== right)),
    right,
    note: n < 7 ? 'Завтра — ' + WEEK[(from + 1) % 7] + ', и так ' + n + ' ' + days(n) + '. Получается ' + right + '.' : 'Через 7 дней день недели тот же. Остаётся прибавить ' + (n % 7) + ': ' + right + '.',
  };
}

function makeDate() {
  const mi = pick([0, 2, 3, 4, 5, 6, 7, 8, 9, 10]);   // no February
  const [name, len] = MONTHS[mi];
  const n = rnd(9, 15), day = state.level === 1 ? rnd(2, len - 18) : rnd(len - 8, len - 1);
  const fmt = (x) => (x > len ? (x - len) + ' ' + MONTHS[mi + 1][0] : x + ' ' + name);
  const right = fmt(day + n);
  return {
    prompt: 'Сегодня ' + day + ' ' + name + '. Какое число будет через ' + n + ' дней?',
    clue: 'Счёт идёт с завтра: завтра — это «через 1 день».',
    options: options4(right, [fmt(day + n + 1), fmt(day + n - 1), fmt(day + n + 2), fmt(day + n - 2)]),
    right,
    note: state.level === 1 ? day + ' + ' + n + ' = ' + (day + n) + '.' : 'До ' + len + ' ' + name + ' — ' + (len - day) + ' ' + days(len - day) + ', и ещё ' + (day + n - len) + ': ' + right + '.',
  };
}

register({
  id: 'clock', domain: 'Счёт', title: 'Часы и календарь',
  intro: 'Посчитайте время и дни.',
  run(ctx) {
    quiz(ctx, state.level > 3 ? [makeClockChain(), makeWeekdayOf(), makeTrip(), makeClockChain()] : state.level === 3
      ? [makeClockBack(), makeWeekdayBack(), makeClockBack(), makeDateBack()]
      : [makeClock(), makeWeekday(), makeClock(), makeDate()], { instruction: 'Посчитайте.', word: 'Вопрос', grid: true, help: true });
  },
});
