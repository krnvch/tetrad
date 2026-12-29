'use strict';

/* Ways over a field of cells (hands, numbers), a chain of dominoes, and sums with lost digits.
   All of it is made by code. */

/* ---------- one way over a field ---------- */

const besideCells = (k, n) => [k % n > 0 ? k - 1 : -1, k % n < n - 1 ? k + 1 : -1, k - n, k + n].filter((x) => x >= 0 && x < n * n);

/* From the upper left corner to the lower right one, a tap a step.
   o: { n, way (the only right way), cell(k), label(k), stop(path, k) -> why this step is not allowed,
        lost(path) -> what is wrong at the end or null, above(path), instruction, word, at, total, start, won, cls, next } */
function walk(ctx, o) {
  const goal = o.n * o.n - 1;
  let path = [0], done = false, solved = false, msg = null;
  draw();

  function arrive() { if (path[path.length - 1] === goal) { const bad = o.lost && o.lost(path); if (bad) msg = note(bad); else { done = true; msg = null; } } }
  function tap(k) {
    const at = path.indexOf(k), end = path[path.length - 1];
    msg = null;
    if (at !== -1) path = path.slice(0, at + 1);   // a second tap on the last cell changes nothing
    else {
      const why = besideCells(end, o.n).includes(k) ? o.stop(path, k) : 'Идите на соседнюю клетку.';
      if (why) msg = note(why); else { path = path.concat(k); arrive(); }
    }
    if (msg) msg.classList.add('miss');
    draw();
  }
  function hint() {
    let k = 1;
    while (k < path.length && path[k] === o.way[k]) k++;
    const back = k < path.length;
    path = o.way.slice(0, k + 1);
    msg = clueBox(back ? 'Вернулись. Вот верный шаг.' : 'Вот следующий шаг.');
    if (path[path.length - 1] === goal) { done = true; msg = null; }
    draw();
    Motion.swell(app.querySelectorAll('.walk .cell')[o.way[k]], 60);
  }
  function draw() {
    const turn = { 1: ' toright', '-1': ' toleft', [o.n]: ' todown', [-o.n]: ' toup' };
    show(
      ctx.head(typeof o.instruction === 'function' ? (done ? 'Победили, проиграли, победили…' : o.instruction(path)) : o.instruction, done ? null : { hint, solve: () => { path = o.way.slice(); solved = done = true; msg = null; draw(); } }),
      counter(o.at, o.total, o.word),
      o.above ? o.above(path) : null,
      el('div', { class: 'walk ' + (o.cls || ''), style: '--n: ' + o.n }, Array.from({ length: o.n * o.n }, (_, k) => {
        const at = path.indexOf(k), on = at !== -1, last = on && at === path.length - 1;
        return el('button', {
          class: 'cell' + (on ? ' on' : '') + (last && !done ? ' here' : '') + (k === goal && !on ? ' goal' : '') + (on && !last ? turn[path[at + 1] - k] : ''),
          disabled: done, 'aria-label': o.label(k) + (on ? ', на пути' : ''), onclick: () => tap(k),
        }, o.cell(k));
      })),
      done ? (solved ? solution('Вот этот путь.') : feedback(true, o.won)) : msg || hintLine(o.at === 0 && path.length === 1 && o.start),
      el('div', { class: 'spacer' }),
      done ? el('button', { class: 'btn primary', onclick: o.next }, 'Дальше')
        : el('button', { class: 'btn', disabled: path.length < 2, onclick: () => { path = path.slice(0, -1); msg = null; draw(); } }, 'Шаг назад'),
    );
  }
}

/* ---------- rock, scissors, paper ---------- */

// Every hand beats the next one in this list.
const HANDS = [
  { pic: '✊', name: 'камень', acc: 'камень', dat: 'камню', beats: 'побеждает', loses: 'проигрывает' },
  { pic: '✌️', name: 'ножницы', acc: 'ножницы', dat: 'ножницам', beats: 'побеждают', loses: 'проигрывают' },
  { pic: '✋', name: 'бумага', acc: 'бумагу', dat: 'бумаге', beats: 'побеждает', loses: 'проигрывает' },
];

// step: what the next hand is to this one, 1 is beaten by it, 2 beats it. A function of the place on the way at step 4: win and lose in turn.
function countHandWays(field, n, step, cap) {
  const seen = new Set([0]);
  let ways = 0;
  (function go(k, i) {
    if (k === n * n - 1) { ways++; return; }
    for (const x of besideCells(k, n)) {
      if (ways >= cap) return;
      if (!seen.has(x) && field[x] === (field[k] + step(i)) % 3) { seen.add(x); go(x, i + 1); seen.delete(x); }
    }
  })(0, 0);
  return ways;
}
// A winding way first, then the other hands, until the way is the only one and has false turns.
function makeHands(n, step) {
  const [min, max] = n === 4 ? [9, 11] : [11, 15];
  for (;;) {
    const way = [0];
    while (way[way.length - 1] !== n * n - 1 && way.length <= max) {
      const free = besideCells(way[way.length - 1], n).filter((x) => !way.includes(x));
      if (!free.length) break;
      way.push(pick(free));
    }
    if (way[way.length - 1] !== n * n - 1 || way.length < min) continue;
    const base = Array(n * n).fill(null);
    let hand = rnd(0, 2);
    way.forEach((k, i) => { base[k] = hand; hand = (hand + step(i)) % 3; });
    for (let t = 0; t < 60; t++) {
      const field = base.map((h) => (h === null ? rnd(0, 2) : h));
      const turns = way.filter((k, i) => besideCells(k, n).some((x) => x !== way[i + 1] && !way.slice(0, i).includes(x) && field[x] === (field[k] + step(i)) % 3)).length;
      if (turns > 3 && countHandWays(field, n, step, 2) === 1) return { field, way };
    }
  }
}

function handRules() {
  return el('div', { class: 'handrules', role: 'img', 'aria-label': 'Ножницы побеждают бумагу, бумага побеждает камень, камень побеждает ножницы' },
    [[1, 2], [2, 0], [0, 1]].map(([a, b]) => el('span', {}, el('i', {}, pictureOf(HANDS[a].pic), glyph('arrow'), pictureOf(HANDS[b].pic)), el('b', {}, (a === 1 ? 'бьют ' : 'бьёт ') + HANDS[b].acc))));
}

// The sample: a small field and the way over it, a cell with every line.
function handSample(lose) {
  const field = lose ? [2, 1, 1, 0, 0, 2, 2, 0, 1] : [1, 2, 2, 0, 0, 1, 1, 1, 2], turn = { 0: ' toright', 1: ' todown', 4: ' toright', 5: ' todown' }, way = [0, 1, 4, 5, 8];
  return el('div', { class: 'walk hands mini', style: '--n: 3' }, field.map((h, k) => { const at = way.indexOf(k); return el('div', { class: 'cell' + (at === -1 ? '' : ' on' + (turn[k] || '')), 'data-step': at > 0 ? Math.min(at - 1, 1) : null }, pictureOf(HANDS[h].pic)); }));
}

register({
  id: 'rps', domain: 'Логика', title: 'Камень, ножницы, бумага', isNew: true,
  intro: 'Дойдите до выхода по правилу детской игры.',
  run(ctx) {
    const n = byLevel(4, 5, 5), turns = state.level > 3, lose = state.level === 3, step = (i) => (turns ? 1 + i % 2 : lose ? 2 : 1), total = 2;
    let at = 0;
    next();
    function next() {
      if (at >= total) return ctx.finish();
      const { field, way } = makeHands(n, step);
      walk(ctx, {
        n, way, at, total, word: 'Поле', cls: 'hands',
        instruction: turns ? (path) => (path.length % 2 ? 'Сейчас победите.' : 'Сейчас проиграйте.') : lose ? 'Идите туда, где вы проиграете.' : 'Идите туда, где вы победите.',
        above: handRules,
        cell: (k) => pictureOf(HANDS[field[k]].pic), label: (k) => HANDS[field[k]].name,
        stop(path, k) {
          const a = HANDS[field[path[path.length - 1]]], b = HANDS[field[k]];
          if (field[k] === (field[path[path.length - 1]] + step(path.length - 1)) % 3) return null;
          const lose = step(path.length - 1) === 2;
          return a === b ? 'Одинаковые: ничья.' : lose ? capital(a.name) + ' не ' + a.loses + ' ' + b.dat + '.' : capital(a.name) + ' не ' + a.beats + ' ' + b.acc + '.';
        },
        start: 'Вы в синей клетке. Выход внизу справа.', won: 'Верно. Вы дошли до выхода.',
        next: () => { at++; next(); },
      });
    }
  },
});

/* ---------- a way with a sum ---------- */

function sumWays(field, n) {
  const list = [];
  (function go(k, way, sum) {
    const w = way.concat(k), s = sum + field[k];
    if (k === n * n - 1) { list.push({ way: w, sum: s }); return; }
    if (k % n < n - 1) go(k + 1, w, s);
    if (k + n < n * n) go(k + n, w, s);
  })(0, [], 0);
  return list;
}
function makeSumWay(n, minus) {
  for (;;) {
    const field = Array.from({ length: n * n }, () => rnd(1, 9));
    if (minus) sample(Array.from({ length: n * n - 2 }, (_, i) => i + 1), n > 4 ? 5 : 3).forEach((k) => { field[k] = -rnd(1, 6); });
    const ways = sumWays(field, n), only = ways.filter((w) => w.sum > 9 && ways.filter((v) => v.sum === w.sum).length === 1);
    // Not the way along the edge, and with minus the way has to meet at least one of them.
    const good = only.filter(({ way }) => way.filter((k, i) => i > 1 && way[i] - way[i - 1] !== way[i - 1] - way[i - 2]).length > 1 && (!minus || way.some((k) => field[k] < 0)));
    if (good.length) return Object.assign({ field }, pick(good));
  }
}

register({
  id: 'sumway', domain: 'Счёт', title: 'Путь с суммой', isNew: true,
  intro: 'Пройдите по числам так, чтобы вышла нужная сумма.',
  run(ctx) {
    const n = byLevel(3, 4, 4, 5), total = byLevel(3, 2, 2);
    let at = 0;
    next();
    function next() {
      if (at >= total) return ctx.finish();
      const { field, way, sum } = makeSumWay(n, state.level > 2), have = (path) => path.reduce((s, k) => s + field[k], 0);
      const say = (v) => String(v).replace('-', '−');
      walk(ctx, {
        n, way, at, total, word: 'Поле', cls: 'sums',
        instruction: 'Наберите ровно ' + sum + '.',
        above: (path) => el('p', { class: 'sofar', 'aria-live': 'polite' }, 'Сейчас: ', el('b', {}, say(have(path))), ' из ' + sum),
        cell: (k) => say(field[k]), label: (k) => say(field[k]),
        stop: (path, k) => (k > path[path.length - 1] ? null : 'Идти можно только вправо или вниз.'),
        lost: (path) => (have(path) === sum ? null : 'Вышло ' + say(have(path)) + ', а нужно ' + sum + '. Вернитесь и поверните в другом месте.'),
        start: 'Идите вправо или вниз, до нижнего угла.', won: 'Верно. ' + way.map((k, i) => (i ? (field[k] < 0 ? ' − ' : ' + ') : '') + Math.abs(field[k])).join('') + ' = ' + sum + '.',
        next: () => { at++; next(); },
      });
    }
  },
});

/* ---------- dominoes ---------- */

const PIPS = { 1: [[25, 25]], 2: [[13, 13], [37, 37]], 3: [[12, 12], [25, 25], [38, 38]], 4: [[13, 13], [37, 13], [13, 37], [37, 37]], 5: [[12, 12], [38, 12], [25, 25], [12, 38], [38, 38]], 6: [[14, 11], [14, 25], [14, 39], [36, 11], [36, 25], [36, 39]] };
const pipsArt = (v, x) => PIPS[v].map(([a, b]) => '<circle cx="' + (a + x) + '" cy="' + b + '" r="4.8" fill="currentColor"/>').join('');
function boneArt(a, b) {
  return b === undefined ? picture('half', 50, 50, pipsArt(a, 0), String(a))
    : picture('whole', 100, 50, pipsArt(a, 0) + pipsArt(b, 50) + '<path d="M50 7V43" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>', a + ' и ' + b);
}
// From this number with these bones: an order that uses all of them, or null.
function boneWay(from, bones) {
  if (!bones.length) return [];
  for (const b of bones) {
    if (!b.includes(from)) continue;
    const rest = boneWay(b[0] === from ? b[1] : b[0], bones.filter((x) => x !== b));
    if (rest) return [b].concat(rest);
  }
  return null;
}
// True when a careless choice can end before the last bone.
function boneTrap(from, bones) {
  const fit = bones.filter((b) => b.includes(from));
  return bones.length > 0 && (!fit.length || fit.some((b) => boneTrap(b[0] === from ? b[1] : b[0], bones.filter((x) => x !== b))));
}
function makeBones(count) {
  for (;;) {
    const start = rnd(1, 6), bones = [];
    let end = start;
    while (bones.length < count) {
      const free = [1, 2, 3, 4, 5, 6].filter((v) => v !== end && !bones.some((b) => b.includes(v) && b.includes(end)));
      if (!free.length) break;
      const v = pick(free);
      bones.push([end, v]);
      end = v;
    }
    if (bones.length === count && boneTrap(start, bones)) return { start, bones: shuffle(bones).map((b) => (rnd(0, 1) ? b : [b[1], b[0]])) };
  }
}

register({
  id: 'domino', domain: 'Логика', title: 'Домино', isNew: true,
  intro: 'Выложите все кости в одну цепочку.',
  run(ctx) {
    const total = 3, count = byLevel(4, 5, 6, 8);
    let n = 0;
    next();
    function next() {
      if (n >= total) return ctx.finish();
      const { start, bones } = makeBones(count);
      let put = [], msg = null, solved = false;   // put: bones in order
      draw();

      function endOf(list) { return list.reduce((e, b) => (b[0] === e ? b[1] : b[0]), start); }
      function add(b) {
        const end = endOf(put), from = tray(b);
        msg = null;
        if (b.includes(end)) { put = put.concat([b]); draw(); return land(from, b[0] !== end); }
        else { msg = note('Не подходит: здесь нужна половинка ' + end + '.'); msg.classList.add('miss'); }
        draw();
      }
      const tray = (b) => { const n = app.querySelectorAll('.bones .bone')[bones.indexOf(b)]; return n && n.getBoundingClientRect(); };
      // The bone flies from the set to the chain and turns on the way, as a hand would turn it (note 97).
      function land(from, turned) {
        const row = app.querySelectorAll('.chain .bone:not(.gap)'), node = row[row.length - 1];
        if (!from || calmMotion.matches) return;
        const to = node.getBoundingClientRect(), k = from.width / to.width, at = 'translate(' + (from.left + from.width / 2 - to.left - to.width / 2) + 'px, ' + (from.top + from.height / 2 - to.top - to.height / 2) + 'px) scale(' + k + ')';
        node.style.zIndex = 3; node.style.position = 'relative';
        node.animate(turned ? [{ transform: at + ' rotate(180deg)' }, { transform: at + ' translateY(-10px) rotate(180deg)', offset: 0.18 }, { transform: 'none' }] : [{ transform: at }, { transform: 'none' }], { duration: turned ? 760 : 340, easing: 'cubic-bezier(0.45, 0, 0.2, 1)' });
      }
      function hint() {
        let kept = put, way;
        while (!(way = boneWay(endOf(kept), bones.filter((b) => !kept.includes(b))))) kept = kept.slice(0, -1);
        const back = kept.length < put.length;
        put = kept.concat([way[0]]);
        msg = put.length === count ? null : clueBox(back ? 'Там был тупик. Лишнее сняли и поставили верную кость.' : 'Вот подходящая кость.');
        const end = endOf(kept), from = back ? null : tray(way[0]);
        draw();
        const row = app.querySelectorAll('.chain .bone');
        if (from) land(from, way[0][0] !== end); else Motion.swell(row[row.length - 1], 60);
      }
      function draw() {
        const done = put.length === count, end = endOf(put), stuck = !done && !bones.some((b) => !put.includes(b) && b.includes(end));
        let e = start;
        show(
          ctx.head('Сложите все кости в цепочку.', done ? null : { hint, solve: () => { put = put.slice(0, 0).concat(boneWay(start, bones)); solved = true; msg = null; draw(); } }),
          counter(n, total, 'Цепочка'),
          el('div', { class: 'chain' }, el('span', { class: 'bone first' }, boneArt(start)),
            put.map((b, i) => {
              const from = e, to = b[0] === e ? b[1] : b[0], last = i === put.length - 1 && !done;
              e = to;
              return el(last ? 'button' : 'span', { class: 'bone' + (done ? ' good' : last ? ' last' : ''), onclick: last ? () => { put = put.slice(0, -1); msg = null; draw(); } : null }, boneArt(from, to));
            }),
            done ? null : el('span', { class: 'bone gap' })),
          done ? (solved ? solution('Вот одна из цепочек.') : feedback(true, 'Верно. Все кости на месте.'))
            : [
              msg || (stuck ? el('p', { class: 'note miss', role: 'status' }, 'Дальше нечем: нужна половинка ' + end + '. Снимите последнюю кость.')
                : hintLine(put.length ? 'Дальше нужна половинка ' + end + '.' : 'Начните с половинки ' + start + '.')),
              el('div', { class: 'bones' }, bones.map((b) => el('button', { class: 'bone' + (put.includes(b) ? ' used' : ''), disabled: put.includes(b), onclick: () => add(b) }, boneArt(b[0], b[1])))),
            ],
          el('div', { class: 'spacer' }),
          done ? el('button', { class: 'btn primary', onclick: () => { n++; next(); } }, 'Дальше')
            : el('button', { class: 'btn', disabled: !put.length, onclick: () => { put = put.slice(0, -1); msg = null; draw(); } }, 'Снять последнюю'),
        );
      }
    }
  },
});

/* ---------- lost digits ---------- */

// nums: three strings of a sum; holes: [number, digit]. How many ways to fill them give a true sum.
function countFills(nums, op, holes) {
  let ways = 0;
  const now = nums.map((s) => s.split(''));
  (function go(i) {
    if (i === holes.length) {
      const [a, b, c] = now.map((d) => Number(d.join('')));
      if ((op === '+' ? a + b : a - b) === c) ways++;
      return;
    }
    const [k, d] = holes[i];
    for (let v = d === 0 ? 1 : 0; v < 10; v++) { now[k][d] = String(v); go(i + 1); }
  })(0);
  return ways;
}
function makeDigits(i) {
  const [lo, hi] = byLevel([12, 89], [12, 89], [120, 879]), op = i % 2 ? '−' : '+';
  for (;;) {
    let a = rnd(lo, hi), b = rnd(lo, hi);
    if (op === '−' && a < b) [a, b] = [b, a];
    const c = op === '+' ? a + b : a - b;
    if (c < lo || c > (state.level > 2 ? 999 : 99)) continue;
    const nums = [a, b, c].map(String), spots = nums.flatMap((s, k) => s.split('').map((_, d) => [k, d]));
    const holes = state.level === 1 ? [pick(spots)] : sample([0, 1, 2], byLevel(1, 2, 2, 3)).sort().map((k) => pick(spots.filter((s) => s[0] === k)));
    if (countFills(nums, op, holes) === 1) return { nums, op, holes };
  }
}

register({
  id: 'digits', domain: 'Счёт', title: 'Пропавшие цифры', isNew: true,
  intro: 'В примере стёрлись цифры. Верните их.',
  run(ctx) {
    const items = Array.from({ length: 6 }, (_, i) => makeDigits(i));
    let n = 0;
    next();
    function next() {
      if (n >= items.length) return ctx.finish();
      const { nums, op, holes } = items[n], right = holes.map(([k, d]) => nums[k][d]);
      let put = holes.map(() => ''), active = 0, checked = false, solved = false, clue = null;
      draw();

      // The number with a hole is found from the two others.
      function countIt(i) {
        const k = holes[i][0], [a, b, c] = nums;
        return op === '+' ? (k === 2 ? a + ' + ' + b : c + ' − ' + (k === 0 ? b : a)) : k === 0 ? c + ' + ' + b : k === 1 ? a + ' − ' + c : a + ' − ' + b;
      }
      function hint() {
        const wrong = holes.map((_, i) => i).filter((i) => put[i] !== right[i]);
        if (!wrong.length) return;
        let said = '';
        if (wrong.length > 1) { const i = wrong.pop(); put[i] = right[i]; said = 'Одна цифра — ' + right[i] + '. '; }
        active = wrong[0];
        put[active] = '';
        clue = clueBox(wrong.length > 1 ? said + 'Посмотрите на столбик с ней.' : said + 'Посчитайте: ' + countIt(active) + '.');
        draw();
        clue.play();
      }
      function draw() {
        const ok = put.every((v, i) => v === right[i]), full = put.every((v) => v !== '');
        const number = (k) => el('span', { class: 'digits' }, nums[k].split('').map((v, d) => {
          const i = holes.findIndex((h) => h[0] === k && h[1] === d);
          if (i === -1) return el('span', {}, v);
          return el('button', {
            class: 'slot' + (checked ? ' filled' + (solved ? '' : put[i] === right[i] ? ' ok' : ' bad') : i === active ? ' active' : put[i] ? ' filled' : ''),
            disabled: checked, 'aria-label': put[i] || 'Пусто', onclick: () => { active = i; draw(); },
          }, put[i] || (i === active && !checked ? caret() : ''));
        }));
        show(
          ctx.head(holes.length > 1 ? 'Какие цифры пропали?' : 'Какая цифра пропала?', checked ? null : { hint: ok ? null : hint, solve: () => { put = right.slice(); solved = checked = true; draw(); } }),
          counter(n, items.length, 'Пример'),
          el('div', { class: 'expr lost' + (state.level > 2 ? ' long' : '') }, number(0), el('span', {}, op), number(1), el('span', {}, '='), number(2)),
          checked
            ? (solved ? solution('Решение: ' + nums[0] + ' ' + op + ' ' + nums[1] + ' = ' + nums[2] + '.')
              : feedback(ok, ok ? 'Верно.' : holes.length > 1 ? MISS : AGAIN))
            : [
              clue || hintLine(n === 0 && holes.length > 1 && 'Нажмите на пустое место, потом на цифру.'),
              numpad((d) => { put[active] = d; const free = put.indexOf(''); if (free !== -1) active = free; draw(); },
                () => { if (!put[active]) active = Math.max(0, put.findIndex((v) => v !== '')); put[active] = ''; draw(); }),
            ],
          el('div', { class: 'spacer' }),
          checked && !ok && !solved ? fixRow(() => { checked = false; clue = null; put = put.map((v, i) => (v === right[i] ? v : '')); active = put.indexOf(''); draw(); }, () => { put = right.slice(); solved = true; draw(); })
            : checked ? el('button', { class: 'btn primary', onclick: () => { n++; next(); } }, 'Дальше')
            : el('button', { class: 'btn primary', disabled: !full, onclick: () => { checked = true; draw(); } }, 'Проверить'),
        );
      }
    }
  },
});
