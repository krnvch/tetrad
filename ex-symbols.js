'use strict';

/* Счёт: sums where drawn symbols stand in for the signs. The key is always above the sum. */

// One family of drawings: a 100-unit box, one line width, the same weight for the eye.
const SYMBOL_ART = {
  up: 'M50 16L88 82H12Z', down: 'M50 84L12 18H88Z', square: 'M18 18H82V82H18Z', rhomb: 'M50 8L92 50L50 92L8 50Z',
  circle: 'M50 12A38 38 0 1 1 49.99 12Z', star: starPath(5, 48, 20, 54), burst: starPath(8, 45, 25, 50),
  hexagon: 'M28 14H72L94 50L72 86H28L6 50Z',   // only for the sample
};
function starPath(n, big, small, cy) {
  return 'M' + Array.from({ length: 2 * n }, (_, i) => { const r = i % 2 ? small : big, a = Math.PI * i / n; return (50 + r * Math.sin(a)).toFixed(1) + ' ' + (cy - r * Math.cos(a)).toFixed(1); }).join('L') + 'Z';
}
const SYMBOL_NAMES = { up: 'треугольник вверх', down: 'треугольник вниз', square: 'квадрат', rhomb: 'ромб', circle: 'круг', star: 'звезда', burst: 'звезда с восемью лучами', hexagon: 'шестиугольник' };
const SYMBOL_LOOKS = { open: '', solid: ', залитый', dot: ', с точкой' };

// s: 'up.open', 'circle.dot'
function symbol(s) {
  const [shape, look] = s.split('.');
  const node = el('span', { class: 'symbol', role: 'img', 'aria-label': SYMBOL_NAMES[shape] + SYMBOL_LOOKS[look] });
  node.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="' + SYMBOL_ART[shape] + '" fill="' + (look === 'solid' ? 'currentColor' : 'none') + '"/>'
    + (look === 'dot' ? '<circle cx="50" cy="' + ({ up: 60, down: 40 }[shape] || 50) + '" r="10"/>' : '') + '</svg>';
  return node;
}

// The symbols of one key look alike on purpose: the eye has to stop on each. Level 1 has one that stands apart.
const ALIKE = [
  ['down.open', 'down.solid', 'up.solid'], ['up.open', 'up.solid', 'down.open'], ['up.open', 'up.dot', 'down.open'],
  ['circle.open', 'circle.solid', 'circle.dot'], ['square.open', 'square.solid', 'square.dot'], ['rhomb.open', 'rhomb.solid', 'rhomb.dot'],
  ['star.open', 'star.solid', 'burst.open'], ['burst.open', 'burst.solid', 'star.solid'],
];
function makeKey(not) {
  let three;
  do {
    three = pick(ALIKE);
    if (state.level === 1) three = sample(three, 2).concat(pick(pick(ALIKE.filter((f) => f.every((s) => !three.some((t) => t.split('.')[0] === s.split('.')[0]))))));
  } while (not && three.some((s) => Object.values(not).includes(s)));
  three = shuffle(three);
  return { '+': three[0], '−': three[1], '×': three[2] };
}
// Level 3: the same drawings change their places, so the old key has to be let go.
function turnKey(key) {
  const [a, b, c] = Object.values(key);
  return pick([{ '+': b, '−': c, '×': a }, { '+': c, '−': a, '×': b }]);
}

function keyTable(key) {
  return el('div', { class: 'keytable', role: 'img', 'aria-label': 'Ключ: ' + Object.entries(key).map(([o, s]) => symbol(s).getAttribute('aria-label') + ' это ' + o).join(', ') },
    Object.entries(key).map(([o, s]) => el('div', { class: 'keycell' }, symbol(s), el('span', { class: 'means' }, o))));
}

// The sum as it was and, right under it, the same sum with signs: each sign stands below its symbol.
function decoded(key, nums, ops, answer) {
  const line = (sign) => nums.flatMap((v, i) => (i ? [sign(ops[i - 1]), el('span', {}, v)] : [el('span', {}, v)]));
  return el('div', { class: 'decoded', style: 'grid-template-columns: repeat(' + (nums.length * 2) + ', auto) 1fr', role: 'img', 'aria-label': spell(nums, ops) + ' = ' + answer },
    line((o) => symbol(key[o])), el('span', {}, '='), el('span'),
    line((o) => el('b', {}, o)), el('span', {}, '='), el('span', { class: 'result' }, answer));
}

// Every sign comes up about equally often.
function symbolSums(key, count) {
  const two = state.level > 1, first = shuffle(Array.from({ length: count }, (_, i) => OPS[i % 3]));
  return first.map((o) => {
    let nums, ops, answer;
    do {
      ops = two ? shuffle([o, pick(OPS.filter((x) => x !== o))]) : [o];
      nums = ops.reduce((a) => a.concat(rnd(2, 9)), [rnd(2, two ? 12 : 19)]);
      answer = calc(nums, ops);
    } while (answer < 1 || answer > 99 || (!two && o === '×' && nums[0] > 9) || (two && ops.indexOf('−') === 0 && nums[0] - nums[1] < 0));
    const row = () => el('div', { class: 'sum symbols' }, nums.flatMap((v, i) => (i ? [symbol(key[ops[i - 1]]), el('span', {}, v)] : [el('span', {}, v)])), el('span', {}, '='));
    return {
      prompt: () => el('div', {}, keyTable(key), row()),
      answer,
      tip: 'значит, ' + spell(nums, ops) + '.',
      why: [decoded(key, nums, ops, answer), ops.length > 1 ? explainSigns(nums, ops).replace(/(\d) ([+−×=]) (?=\d)/g, '$1\u00a0$2\u00a0') : null],
    };
  });
}

register({
  id: 'symbols', domain: 'Счёт', title: 'Счёт со значками', isNew: true,
  intro: 'Вместо знаков стоят значки. Подставьте знаки и посчитайте.',
  run(ctx) {
    const key = makeKey(), say = { instruction: 'Замените значки и посчитайте.', word: 'Пример' };
    if (state.level < 3) return numeric(ctx, symbolSums(key, 8), say);
    // Step 3: one change of the key, after the fourth sum. Step 4: after every second one.
    const part = byLevel(8, 8, 4, 2);
    (function go(now, from) {
      const last = from + part >= 8, next = turnKey(now);
      const change = () => readScreen(ctx, 'Ключ поменялся', keyTable(next), 'Продолжить', 'Значки те же, а знаки у них теперь другие.', () => go(next, from + part));
      numeric(last ? ctx : Object.assign({}, ctx, { finish: change }), symbolSums(now, part), Object.assign({ from, total: 8 }, say));
    })(key, 0);
  },
});
