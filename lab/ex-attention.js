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
  let at = 0, wrong = 0;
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
      if (!was) wrong++;
      Sound.verdict(was ? 'info' : 'bad');
      status.replaceChildren(el('p', { class: 'note miss', role: 'status' }, was ? 'Это число уже найдено. Нужно ' + say(want) + '.' : 'Не это. Нужно ' + say(want) + '.'));
      flash(cells.get(t), 'nope');
      return;
    }
    flash(cells.get(t), 'hit');
    at++;
    if (at < targets.length) return status.replaceChildren(note('Теперь ' + say(targets[at])));
    status.replaceChildren();
    ctx.score(wrong < 3 ? 1 : wrong < 6 ? 0.75 : 0.5);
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
