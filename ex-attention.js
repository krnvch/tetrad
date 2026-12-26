'use strict';

/* Внимание */

// Number table (Schulte). One entry in the contents, four variants; the level picks one (see pick below).
// Found numbers are not dimmed: otherwise the search gets easier with every tap.

function schulteRun(ctx, opts) {
  // A target is { n, red }; the order of the list is the order of taps.
  const targets = opts.order;
  const deck = shuffle(targets);
  const side = Math.sqrt(deck.length);
  const cells = new Map();
  let at = 0;
  const say = (t) => (opts.two ? (t.red ? 'красное ' : 'белое ') : 'число ') + t.n;
  const status = el('div', { class: 'seek' }, note('Нажмите на ' + say(targets[0])));
  const bottom = el('div', {});
  const grid = el('div', { class: 'grid side' + side }, deck.map((t) => {
    const c = el('button', { class: 'cell' + (t.red ? ' redcell' : ''), 'aria-label': say(t), onclick: () => tap(t) }, t.n);
    cells.set(t, c);
    return c;
  }));
  show(ctx.head(opts.title), status, grid, el('div', { class: 'spacer' }), bottom);

  function flash(c, cls) { c.classList.add(cls); setTimeout(() => c.classList.remove(cls), 600); }

  function tap(t) {
    if (at >= targets.length) return;
    const want = targets[at];
    if (t !== want) {
      const was = targets.indexOf(t) < at;
      Sound.verdict(was ? 'info' : 'bad');
      status.replaceChildren(el('p', { class: 'note miss', role: 'status' }, was ? 'Это число уже найдено. Нужно ' + say(want) + '.' : 'Не это. Нужно ' + say(want) + '.'));
      flash(cells.get(t), 'nope');
      return;
    }
    flash(cells.get(t), 'hit');
    at++;
    if (at < targets.length) return status.replaceChildren(note('Теперь ' + say(targets[at])));
    status.replaceChildren();
    bottom.replaceChildren(
      feedback(true, 'Все числа найдены.'),
      el('button', { class: 'btn primary', onclick: () => ctx.finish() }, 'Дальше'));
    Motion.verdict(bottom.firstChild);
    Motion.appear(bottom.lastChild, 120, 0, 8);
  }
}

const upTo = (n, red) => Array.from({ length: n }, (_, k) => ({ n: k + 1, red: !!red }));

register({
  id: 'schulte', domain: 'Внимание', title: 'Таблица чисел',
  intro: 'Найдите числа по порядку.',
  pick: () => byLevel('schulte-25', fresh('schulte', ['schulte-back', 'schulte-36']), 'schulte-two'),
});
register({
  id: 'schulte-25', domain: 'Внимание', title: 'Таблица: от 1 до 25', hidden: true,
  intro: 'Найдите числа по порядку, от 1 до 25.',
  run(ctx) { schulteRun(ctx, { title: 'Найдите числа по порядку.', order: upTo(25) }); },
});
register({
  id: 'schulte-back', domain: 'Внимание', title: 'Таблица: от 25 до\u00a01', hidden: true,
  intro: 'Найдите числа в обратном порядке, от 25 до 1.',
  run(ctx) { schulteRun(ctx, { title: 'Числа в обратном порядке.', order: upTo(25).reverse() }); },
});
register({
  id: 'schulte-36', domain: 'Внимание', title: 'Таблица: 36 чисел', hidden: true,
  intro: 'Найдите числа по порядку, от 1 до 36.',
  run(ctx) { schulteRun(ctx, { title: 'Найдите числа по порядку.', order: upTo(36) }); },
});
register({
  id: 'schulte-two', domain: 'Внимание', title: 'Таблица: два цвета', hidden: true,
  intro: 'Сначала белые от 1 до 18, потом красные от 18 до 1.',
  run(ctx) { schulteRun(ctx, { two: true, title: 'Белые по порядку, красные обратно.', order: upTo(18).concat(upTo(18, true).reverse()) }); },
});

// Find the one sign that differs.
// Level 1: the difference is easy to see. Level 2: a small one. Level 3: the same, and more signs.
const CLEAR = [['О', 'С'], ['Г', 'Т'], ['Х', 'Ж'], ['Ч', 'У'], ['П', 'Л'], ['6', '9'], ['К', 'Н']];
const LOOKALIKE = [['Ш', 'Щ'], ['И', 'Й'], ['Е', 'Ё'], ['З', 'Э'], ['Ь', 'Ъ'], ['Б', 'В'], ['3', '8'], ['Ц', 'Щ']];

register({
  id: 'oddsign', domain: 'Внимание', title: 'Найдите другой знак',
  intro: 'Все знаки одинаковые, кроме одного. Найдите его.',
  run(ctx) {
    const rounds = sample(state.level === 1 ? CLEAR : LOOKALIKE, 5);
    const size = byLevel(20, 20, 30);
    let n = 0;
    next();

    function next() {
      if (n >= rounds.length) return ctx.finish();
      const [a, b] = shuffle(rounds[n]);
      const spot = rnd(0, size - 1);
      let found = false, miss = false, where = null;
      draw();

      function draw() {
        show(
          ctx.head('Найдите знак, который отличается.', found ? null : {
            hint: () => {
              where = 'Он ' + ['в первой', 'во второй', 'в третьей', 'в четвёртой', 'в пятой', 'в шестой'][Math.floor(spot / 5)] + ' строке.';
              miss = false;
              draw();
              app.querySelectorAll('.signs .lane').forEach((n, i) => Motion.swell(n, 100 + i * 90));
            },
          }),
          counter(n, rounds.length, 'Поле'),
          el('div', { class: 'signs' + (size > 20 ? ' six' : '') }, Array.from({ length: size }, (_, k) => el('button', {
            class: 'cell' + (found && k === spot ? ' hit' : '') + (where && !found && Math.floor(k / 5) === Math.floor(spot / 5) ? ' lane' : ''),
            disabled: found,
            onclick: () => { if (k === spot) found = true; else miss = true; draw(); },
          }, k === spot ? b : a))),
          found ? feedback(true, 'Верно.') : miss ? feedback(false, 'Это такой же знак, как остальные. Поищите ещё.') : where ? clueBox(where) : el('p', { class: 'hint' }, 'Нажмите на знак, который не такой, как все.'),
          el('div', { class: 'spacer' }),
          found ? el('button', { class: 'btn primary', onclick: () => { n++; next(); } }, 'Дальше') : null,
        );
      }
    }
  },
});

// Mahjong solitaire in layers. A tile can be taken when nothing lies on it and its left or right side is free.
const TILES = ['🌷', '🌻', '🌹', '🍀', '🍎', '🍓', '🐝', '🦋', '🐞', '🍄', '🍋', '🐟', '🌙', '🍇', '🔔', '🔑', '☂️', '🚗', '🏠', '⭐'];
// Slots are [column, row, layer]; halves let a tile lie across its neighbors below.
function layerSlots(cols, rows, x, y, z) { return Array.from({ length: cols * rows }, (_, k) => [x + k % cols, y + Math.floor(k / cols), z]); }
const PILES = [
  layerSlots(5, 4, 0, 0, 0).concat(layerSlots(2, 2, 1.5, 1, 1)),
  layerSlots(5, 5, 0, 0, 0).concat(layerSlots(3, 3, 1, 1, 1), layerSlots(2, 1, 1.5, 2, 2)),
];
// Level 1: two layers, every picture lies four times. Level 2: three layers. Level 3: the pictures look alike.
const MAHJONG = [
  { slots: PILES[0], rows: 4, pics: () => { const p = sample(TILES, 6); return p.concat(p); } },
  { slots: PILES[1], rows: 5, pics: () => sample(TILES, 18) },
  { slots: PILES[1], rows: 5, pics: () => sample(PIC_SETS, 2).flatMap((set) => sample(set, 9)) },
];

function isOpen(board, k, slots) {
  if (board[k] === null) return false;
  const [x, y, z] = slots[k];
  const near = (dx) => slots.some(([a, b, c], i) => board[i] !== null && c === z && a - x === dx && Math.abs(b - y) < 1);
  const under = slots.some(([a, b, c], i) => board[i] !== null && c === z + 1 && Math.abs(a - x) < 1 && Math.abs(b - y) < 1);
  return !under && !(near(-1) && near(1));
}

// Deal the given symbols (each twice) onto the given places so that a solution exists:
// repeatedly take two open places, give them one symbol, and remove them.
function deal(positions, symbols, slots) {
  for (let attempt = 0; attempt < 400; attempt++) {
    const board = slots.map(() => null), result = slots.map(() => null);
    positions.forEach((p) => { board[p] = '?'; });
    let okDeal = true;
    for (const s of shuffle(symbols)) {
      const open = positions.filter((p) => isOpen(board, p, slots));
      if (open.length < 2) { okDeal = false; break; }
      const [p, q] = sample(open, 2);
      result[p] = s; result[q] = s;
      board[p] = null; board[q] = null;
    }
    if (okDeal) return result;
  }
  return null;
}

register({
  id: 'mahjong', domain: 'Внимание', title: 'Маджонг',
  intro: 'Убирайте одинаковые плитки парами. Взять можно плитку, на которой ничего не лежит.',
  run(ctx) {
    const plan = MAHJONG[state.level - 1], slots = plan.slots;
    let board = deal(slots.map((_, k) => k), plan.pics(), slots);
    let sel = null, msg = null, hinted = [];
    draw();

    function hintPair() {
      const open = board.map((s, k) => (isOpen(board, k, slots) ? k : -1)).filter((k) => k >= 0);
      for (const a of open) {
        const b = open.find((k) => k !== a && board[k] === board[a]);
        if (b !== undefined) {
          hinted = [a, b]; sel = null; msg = null;
          draw();
          return Motion.lift([...app.querySelectorAll('.mtile.hinted')]);
        }
      }
    }

    function hasMove() {
      const open = board.map((s, k) => (isOpen(board, k, slots) ? s : null)).filter(Boolean);
      return open.some((s, i) => open.indexOf(s) !== i);
    }

    function draw() {
      const left = board.filter(Boolean).length;
      const complete = left === 0;
      const stuck = !complete && !hasMove();
      show(
        ctx.head('Уберите все плитки парами.', complete || stuck ? null : { hint: hintPair }),
        el('div', { class: 'mahjong' + (plan.rows > 4 ? ' five' : '') }, board.map((s, k) => {
          const [x, y, z] = slots[k], place = '--x: ' + x + '; --y: ' + y + '; --z: ' + z;
          if (s === null) return el('div', { class: 'mtile empty', style: place });
          const open = isOpen(board, k, slots);
          return el('button', {
            class: 'mtile' + (open ? '' : ' blocked') + (sel === k ? ' sel' : '') + (hinted.includes(k) ? ' hinted' : ''),
            'aria-label': open ? 'Открытая плитка' : 'Закрытая плитка', style: place,
            onclick: () => tap(k),
          }, el('span', {}, s));
        })),
        complete ? feedback(true, 'Все плитки убраны.')
          : stuck ? feedback(false, 'Ходов не осталось. Нажмите «Перемешать».')
            : msg || (hinted.length ? clueBox('Вот пара. Нажмите на обе плитки.') : null) || el('p', { class: 'hint' }, sel === null ? 'Нажмите на яркую плитку, потом на такую же. Бледные пока закрыты.' : 'Теперь нажмите на такую же яркую плитку.'),
        complete ? null : note('Осталось плиток: ' + left),
        el('div', { class: 'spacer' }),
        stuck ? el('button', { class: 'btn', onclick: reshuffle }, 'Перемешать') : null,
        complete ? el('button', { class: 'btn primary', onclick: () => ctx.finish() }, 'Дальше') : null,
      );
    }

    function tap(k) {
      msg = null; hinted = [];
      if (!isOpen(board, k, slots)) { msg = feedback(false, 'Эту плитку пока не взять: она закрыта.'); return draw(); }
      if (sel === null) { sel = k; return draw(); }
      if (sel === k) { sel = null; return draw(); }
      if (board[sel] === board[k]) { board[sel] = null; board[k] = null; sel = null; msg = feedback(true, 'Пара убрана.'); return draw(); }
      sel = k; msg = feedback(false, 'Это разные плитки. Выбрана последняя.');
      draw();
    }

    function reshuffle() {
      const positions = board.map((s, k) => (s ? k : -1)).filter((k) => k >= 0);
      const symbols = board.filter(Boolean).sort().filter((_, i) => i % 2 === 0);   // one of each pair
      const next = deal(positions, symbols, slots);
      if (next) board = next;
      sel = null; msg = null;
      draw();
    }
  },
});
