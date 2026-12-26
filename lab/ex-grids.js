'use strict';

/* Логика: sun and moon, put the steps in order. */

const SUN = 0, MOON = 1;
const SKY_ART = [
  Array.from({ length: 8 }, (_, i) => '<rect x="46.500" y="8" width="7" height="17" rx="3.500" fill="#E59A00" transform="rotate(' + i * 45 + ' 50 50)"/>').join('') + '<circle cx="50" cy="50" r="20" fill="#FFC828" stroke="#C67F00" stroke-width="4"/>',
  '<path d="M62 16A36 36 0 1 0 84 64A29 29 0 0 1 62 16Z" fill="#2F72F0" stroke="#0B2E73" stroke-width="4" stroke-linejoin="round"/>',
];
const skyMark = (v) => picture('skymark', 100, 100, SKY_ART[v]);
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
      const { full, given } = makeSky(n, byLevel(8, 5, 14));
      // Choose a cell, then a sign. No button to check: a broken rule is seen at once, a right field ends by itself (note 61).
      let g = given.slice(), active = given.indexOf(null), ok = false, solved = false, clue = null, told = '';
      draw();

      function put(v) {
        g[active] = v;
        clue = null;
        ok = g.every((x, k) => x === full[k]);
        if (ok) active = -1;
        draw();
      }
      function hint() {
        const wrong = g.findIndex((v, k) => v !== null && v !== full[k]);
        if (wrong !== -1) {
          active = wrong;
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
        const broken = ok ? null : skyBreak(g, n), text = broken ? broken.text[0].toUpperCase() + broken.text.slice(1) : '';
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
                onclick: () => { active = k; clue = null; draw(); },
              }, v === null ? '' : skyMark(v));
          })),
          ok ? (solved ? solution('Решение показано.') : feedback(true, 'Верно. Все на своих местах.'))
            : clue || (text ? el('p', { class: 'note miss', role: 'status' }, text) : el('p', { class: 'hint' }, 'Нажмите на клетку и выберите, что в ней.')),
          el('div', { class: 'spacer' }),
          // The two signs stay at hand, however long the hint above is.
          ok ? el('button', { class: 'btn primary', onclick: () => { at++; next(); } }, 'Дальше')
            : el('div', { class: 'heavens' },
              [SUN, MOON].map((v) => el('button', { class: 'btn', disabled: active === -1, onclick: () => put(v) }, skyMark(v), el('span', {}, ['Солнце', 'Луна'][v]))),
              el('button', { class: 'btn', disabled: active === -1 || g[active] === null, onclick: () => put(null) }, 'Стереть')),
        );
      }
    }
  },
});

/* ---------- in order ---------- */

// Six steps each, and no two of them can change places. Easier levels leave some steps out: the order stays true.
const ORDERS = [
  { name: 'Чай', steps: ['Налить воду в чайник', 'Включить чайник', 'Дождаться кипения', 'Залить заварку', 'Разлить чай по чашкам', 'Выпить чай'] },
  { name: 'Цветок из семечка', steps: ['Выкопать лунку', 'Положить семечко', 'Засыпать землёй', 'Увидеть росток', 'Дождаться бутона', 'Срезать цветок'] },
  { name: 'Год, начиная с января', steps: ['Новогодний праздник', 'Тает снег', 'Цветут яблони', 'Созревают помидоры', 'Желтеют листья', 'Выпадает первый снег'] },
  { name: 'Письмо', steps: ['Написать письмо', 'Положить в конверт', 'Заклеить конверт', 'Опустить в ящик', 'Почтальон принёс', 'Письмо прочитали'] },
  { name: 'Стирка', steps: ['Загрузить машину', 'Включить стирку', 'Достать мокрое бельё', 'Развесить бельё', 'Снять сухое бельё', 'Убрать в шкаф'] },
  { name: 'Пирог', steps: ['Замесить тесто', 'Раскатать тесто', 'Положить начинку', 'Поставить в духовку', 'Достать пирог', 'Разрезать пирог'] },
  { name: 'Хлеб', steps: ['Посеять пшеницу', 'Собрать урожай', 'Смолоть муку', 'Замесить тесто', 'Испечь хлеб', 'Отрезать ломтик'] },
  { name: 'Поездка', steps: ['Купить билет', 'Выйти на перрон', 'Сесть в поезд', 'Выйти на своей станции', 'Дойти до гостиницы', 'Лечь спать в номере'] },
];

// Numbered places: a taken-out thing leaves its number free, the next one gets the first free number.
function trimPlaces(put) { let n = put.length; while (n && put[n - 1] === null) n--; return put.slice(0, n); }
function putNext(put, x) { const k = put.indexOf(null); return k === -1 ? put.concat(x) : put.map((v, i) => (i === k ? x : v)); }
function takeOut(put, x) { return trimPlaces(put.map((v) => (v === x ? null : v))); }
function keepRight(put, right) { return trimPlaces(put.map((v, i) => (v === right[i] ? v : null))); }

register({
  id: 'order', domain: 'Логика', title: 'Расставьте по порядку', isNew: true,
  intro: 'Нажимайте на строки по порядку: что сначала, что потом.',
  run(ctx) {
    const size = byLevel(4, 5, 6), sets = [0, 1].map(() => fresh('order', ORDERS.map((o) => o.name)));
    let n = 0;
    next();
    function next() {
      if (n >= sets.length) return ctx.finish();
      const set = ORDERS.find((o) => o.name === sets[n]);
      const keep = sample([0, 1, 2, 3, 4, 5], size).sort((a, b) => a - b), right = keep.map((i) => set.steps[i]);
      let rowsNow;
      do { rowsNow = shuffle(right); } while (rowsNow.join() === right.join());
      let put = [], checked = false, ok = false, solved = false;
      draw();
      function hint() {
        const k = right.findIndex((s, i) => put[i] !== s);
        put = putNext(keepRight(put, right), right[k]);
        draw();
        Motion.swell([...app.querySelectorAll('.step')][rowsNow.indexOf(right[k])], 60);
      }
      function draw() {
        const full = put.length === size && !put.includes(null), miss = checked && !ok && !solved, list = checked && !miss ? right : rowsNow;
        show(
          ctx.head('Что сначала, что потом?', checked ? null : {
            hint: put.length === size && put.join() === right.join() ? null : hint,
            solve: () => { solved = checked = true; draw(); },
          }),
          counter(n, sets.length, 'История'),
          el('p', { class: 'topic' }, set.name),
          el('div', { class: 'orders' }, list.map((s, i) => {
            const at = checked && !miss ? i : put.indexOf(s), bad = miss && right[at] !== s;
            return el('button', {
              class: 'btn step' + (at !== -1 ? ' set' : '') + (checked && !solved ? (bad ? ' wrong' : ' right') : ''), disabled: checked,
              onclick: () => { put = at === -1 ? putNext(put, s) : takeOut(put, s); draw(); },
            }, el('span', { class: 'num' }, at === -1 ? '' : at + 1), el('span', {}, s));
          })),
          checked ? (solved ? solution('Вот верный порядок.') : feedback(ok, ok ? 'Верно.' : MISS))
            : hintLine(full ? 'Чтобы убрать номер, нажмите на строку.' : n === 0 && !put.length && 'Нажмите на то, что было сначала.'),
          checked || !put.length || full ? null : wipeButton(() => { put = []; draw(); }),
          el('div', { class: 'spacer' }),
          miss ? fixRow(() => { checked = false; put = keepRight(put, right); draw(); }, () => { solved = true; draw(); }) : checked
            ? el('button', { class: 'btn primary', onclick: () => { n++; next(); } }, 'Дальше')
            : el('button', { class: 'btn primary', disabled: !full, onclick: () => { ok = put.join() === right.join(); checked = true; draw(); } }, 'Проверить'),
        );
      }
    }
  },
});
