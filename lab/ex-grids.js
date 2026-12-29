'use strict';

/* Логика: sun and moon. Numbered places for «Как в жизни» are at the end. */

const SUN = 0, MOON = 1;
// Both signs are yellow, so the moon brings its own night: the difference is seen by the shape and by the background.
const skyMark = (v) => el('span', { class: 'skymark' + (v === MOON ? ' night' : ''), 'aria-hidden': 'true' }, pictureOf(v === MOON ? '🌙' : '☀️'));
const SKY_ONE = ['солнце', 'луна'], SKY_MANY = { 2: ['два солнца', 'две луны'], 3: ['три солнца', 'три луны'] };

// The next cell that follows from the rules alone, with the reason. null when nothing follows.
function skyStep(g, n) {
  const lines = Array.from({ length: n }, (_, k) => [Array.from({ length: n }, (_, i) => k * n + i), Array.from({ length: n }, (_, i) => i * n + k)]).flat();
  for (const l of lines) for (let i = 0; i + 2 < n; i++) {
    const c = [l[i], l[i + 1], l[i + 2]], v = c.map((k) => g[k]), empty = v.indexOf(null);
    if (empty === -1 || v.filter((x) => x === null).length > 1) continue;
    const [a, b] = v.filter((x) => x !== null);
    if (a === b) return { k: c[empty], v: 1 - a, why: (empty === 1 ? 'По бокам ' : 'Рядом ') + SKY_MANY[2][a] + '. Значит, здесь ' + SKY_ONE[1 - a] + '.', from: c.filter((_, j) => j !== empty) };
  }
  for (const [at, l] of lines.entries()) for (const v of [SUN, MOON]) {
    const free = l.filter((k) => g[k] === null);
    if (free.length && l.filter((k) => g[k] === v).length === n / 2) {
      return { k: free[0], v: 1 - v, why: 'В ' + (at % 2 ? 'столбце' : 'строке') + ' уже ' + SKY_MANY[n / 2][v] + '. Остальные — ' + ['солнца', 'луны'][1 - v] + '.', from: l.filter((k) => g[k] === v) };
    }
  }
  return null;
}
function skyFull(n) {
  const all = [];
  for (let x = 0; x < 1 << n; x++) {
    const r = Array.from({ length: n }, (_, i) => (x >> i) & 1);
    if (r.reduce((a, b) => a + b) === n / 2 && !r.some((v, i) => i > 1 && v === r[i - 1] && v === r[i - 2])) all.push(r);
  }
  for (;;) {
    const g = [];
    while (g.length < n) {
      const y = g.length, fit = all.filter((r) => r.every((v, i) => !(y > 1 && g[y - 1][i] === v && g[y - 2][i] === v) && g.filter((q) => q[i] === v).length < n / 2));
      if (!fit.length) break;
      g.push(pick(fit));
    }
    if (g.length === n) return g.flat();
  }
}
// Cells are taken away only while the rest can be worked out step by step: no guessing, one answer.
function makeSky(n, open) {
  for (;;) {
    const full = skyFull(n), g = full.slice();
    let left = n * n;
    for (const k of shuffle([...g.keys()])) {
      if (left <= open) break;
      const t = g.slice();
      t[k] = null;
      const trial = t.slice();
      for (let s = skyStep(trial, n); s; s = skyStep(trial, n)) trial[s.k] = s.v;
      if (trial.includes(null)) continue;
      g[k] = null; left--;
    }
    if (left <= open) return { full, given: g };
  }
}

// The sample solves itself: a row lights up and gives a moon, then a column does the same. The loop is in styles.css.
function skyLoop() {
  const S = SUN, M = MOON;
  const field = [S, M, S, M, S, M, M, S, M, S, S, M, M, S, M, S];   // row 3 gives cell 11, column 1 gives cell 12
  const box = el('div', { class: 'sky n4 loop' }, field.map((v, k) => {
    const row = k > 7 && k < 12, col = k % 4 === 0;
    return el('div', { class: 'cell given' + (row ? ' inrow' : '') + (col ? ' incol' : '') + (k === 11 ? ' first' : k === 12 ? ' second' : '') }, skyMark(v));
  }));
  box.setAttribute('role', 'img');
  box.setAttribute('aria-label', 'Поле четыре на четыре. Сначала помогает строка, потом столбец');
  return box;
}

// The first broken rule on the field: the cells and the words. null when nothing is broken yet.
function skyBreak(g, n) {
  for (let k = 0; k < n; k++) for (const [name, l] of [['этой строке', Array.from({ length: n }, (_, i) => k * n + i)], ['этом столбце', Array.from({ length: n }, (_, i) => i * n + k)]]) {
    for (let i = 0; i + 2 < n; i++) {
      const c = l.slice(i, i + 3);
      if (g[c[0]] !== null && c.every((x) => g[x] === g[c[0]])) return { cells: c, text: SKY_MANY[3][g[c[0]]] + ' подряд. Так нельзя.' };
    }
    for (const v of [SUN, MOON]) {
      const c = l.filter((x) => g[x] === v);
      if (c.length > n / 2) return { cells: c, text: 'В ' + name + ' лишн' + (v === SUN ? 'ее солнце.' : 'яя луна.') };
    }
  }
  return null;
}

register({
  id: 'sunmoon', domain: 'Логика', title: 'Солнце и луна', isNew: true,
  intro: 'Заполните клетки солнцами и лунами.',
  run(ctx) {
    const n = byLevel(4, 4, 6), total = byLevel(2, 2, 1);
    let at = 0;
    next();

    function next() {
      if (at >= total) return ctx.finish();
      const { full, given } = makeSky(n, byLevel(8, 5, 14, 10));   // step 4: fewer signs are given
      // A tap turns the cell: sun, moon, empty (note 100). No button to check: a right field ends by itself.
      // The way to the moon goes through the sun, so a broken rule is shown only when the finger has rested for a second.
      let g = given.slice(), active = -1, rested = true, timer = 0, ok = false, solved = false, clue = null, told = '';
      draw();

      function turn(k) {
        g[k] = g[k] === null ? SUN : g[k] === SUN ? MOON : null;
        clue = null; active = -1; rested = false;
        ok = g.every((x, i) => x === full[i]);
        clearTimeout(timer);
        draw();
        const field = app.querySelector('.sky');
        if (!ok) timer = setTimeout(() => { if (field.isConnected) { rested = true; draw(); } }, 1000);
      }
      function hint() {
        const wrong = g.findIndex((v, k) => v !== null && v !== full[k]);
        if (wrong !== -1) {
          active = wrong;
          clearTimeout(timer); rested = true;
          clue = clueBox('В синей клетке нужен другой знак.');
          draw();
          return Motion.swell(app.querySelectorAll('.sky .cell')[wrong], 200);
        }
        const s = skyStep(g, n);
        if (!s) return;
        active = s.k;
        clue = clueBox(s.why);
        g[s.k] = s.v;
        ok = g.every((x, k) => x === full[k]);
        draw();
        const all = app.querySelectorAll('.sky .cell');
        Motion.sweep(s.from.map((k) => all[k]), all[s.k]);
      }
      function draw() {
        const broken = ok || !rested ? null : skyBreak(g, n), text = broken ? broken.text[0].toUpperCase() + broken.text.slice(1) : '';
        if (text && text !== told) Sound.verdict('bad');
        told = text;
        show(
          ctx.head('Поровну. Трёх подряд нет.', ok ? null : { hint, solve: () => { g = full.slice(); active = -1; solved = ok = true; draw(); } }),
          counter(at, total, 'Поле'),
          el('div', { class: 'sky n' + n }, g.map((v, k) => {
            const bad = broken && broken.cells.includes(k) ? ' nope' : '';
            return given[k] !== null
              ? el('div', { class: 'cell given' + bad }, skyMark(v))
              : el('button', {
                class: 'cell' + (ok && !solved ? ' hit' : bad) + (k === active ? ' active' : ''), disabled: ok, 'aria-label': v === null ? 'Пусто' : SKY_ONE[v],
                onclick: () => turn(k),
              }, v === null ? '' : skyMark(v));
          })),
          ok ? (solved ? solution('Решение показано.') : feedback(true, 'Верно. Все на своих местах.'))
            : clue || (text ? el('p', { class: 'note miss', role: 'status' }, text) : el('p', { class: 'hint' }, 'Нажмите ещё раз, чтобы сменить.')),
          el('div', { class: 'spacer' }),
          ok ? el('button', { class: 'btn primary', onclick: () => { at++; next(); } }, 'Дальше') : null,
        );
      }
    }
  },
});

// Numbered places: a taken-out thing leaves its number free, the next one gets the first free number.
function trimPlaces(put) { let n = put.length; while (n && put[n - 1] === null) n--; return put.slice(0, n); }
function putNext(put, x) { const k = put.indexOf(null); return k === -1 ? put.concat(x) : put.map((v, i) => (i === k ? x : v)); }
function takeOut(put, x) { return trimPlaces(put.map((v) => (v === x ? null : v))); }
function keepRight(put, right) { return trimPlaces(put.map((v, i) => (v === right[i] ? v : null))); }
