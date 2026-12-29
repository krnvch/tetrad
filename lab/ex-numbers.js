'use strict';

/* Four exercises with numbers: which offer is better, a sum of neighbors, a magic square, a crossword of sums.
   All of it is made by code. No clock and no points in any of them. */

/* ---------- which one is better ---------- */

const money = (v) => (v < 0 ? '−$' : '+$') + Math.abs(v);
// An offer: { notes: numbers with a sign } or { times: 2 } or { half: true }. What is left in the purse after it.
// Step 4: { times, notes } or { half, notes }: first the whole purse, then the notes.
function afterOffer(purse, o) { return (o.notes || []).reduce((s, v) => s + v, o.times ? purse * o.times : o.half ? purse / 2 : purse); }
// Notes for a sum: one, or two parts, or a larger one with something taken away.
function notesFor(sum, kind) {
  if (kind === 'one') return [sum];
  if (kind === 'less') { const m = rnd(2, 9); return [sum + m, -m]; }
  const a = rnd(Math.max(1, Math.ceil(sum / 4)), Math.floor(sum / 2));
  return shuffle([a, sum - a]);
}
function makeOffers(level, i, purse) {
  const gap = () => rnd(1, 4) * pick([1, -1]);
  if (level > 3) {
    // Two steps on both sides. The purse goes up and down in turn and stays even.
    for (;;) {
      const up = purse < 16 || (purse <= 30 && i % 2 === 0), some = (lo, hi) => rnd(lo, hi) * pick([1, -1]);
      const a = up ? { times: 2, notes: [-rnd(6, 19)] } : { half: true, notes: [rnd(6, 19)] }, b = { notes: [some(11, 29), some(4, 19)] };
      const [x, y] = [afterOffer(purse, a), afterOffer(purse, b)], d = Math.abs(x - y);
      if (d && d <= 6 && x % 2 === 0 && y % 2 === 0 && Math.min(x, y) > 11 && Math.max(x, y) < 70 && b.notes[0] !== -b.notes[1]) return shuffle([a, b]);
    }
  }
  let one, two;
  if (level < 3) {
    const [lo, hi] = level === 1 ? [6, 16] : [9, 26];
    let a, b;
    do { a = rnd(lo, hi); b = a + gap(); } while (b < lo || b > hi);
    const kinds = level === 1 ? pick([['two', 'one'], ['two', 'two']]) : pick([['less', 'one'], ['less', 'two'], ['less', 'less']]);
    one = { notes: notesFor(a, kinds[0]) };
    two = { notes: notesFor(b, kinds[1]) };
  } else if (i % 2 === 0) {
    // The whole purse twice, against a sum close to it. The difference is even, so that the half of it is a whole number next time.
    const add = purse + pick([2, 4]) * (purse < 10 ? 1 : pick([1, -1]));
    one = { times: 2 };
    two = { notes: notesFor(add, pick(['one', 'two'])) };
  } else {
    // Something has to go: half of the purse, or a sum.
    const lose = purse / 2 + rnd(1, 3) * (purse < 20 ? -1 : pick([1, -1]));
    one = { half: true };
    two = { notes: rnd(0, 1) ? [-lose] : notesFor(lose, 'two').map((v) => -v) };
  }
  return shuffle([one, two]);
}
const offerText = (o) => [o.times ? '× ' + o.times : o.half ? '÷ 2' : ''].concat((o.notes || []).map(money)).filter(Boolean).join(' ');
function bill(text, cls) { return el('span', { class: 'bill' + (cls || '') }, text); }
function offerArt(o) {
  return [o.times ? bill('× ' + o.times, ' whole') : o.half ? bill('÷ 2', ' whole') : null].concat((o.notes || []).map((v) => bill(money(v), v < 0 ? ' minus' : '')));
}
// How the sum of an offer comes out, in one line.
function offerWhy(purse, o) {
  const end = afterOffer(purse, o);
  if (o.notes && (o.times || o.half)) return purse + (o.times ? ' × ' + o.times : ' ÷ 2') + o.notes.map((v) => (v < 0 ? ' − ' : ' + ') + Math.abs(v)).join('') + ' = ' + end;
  if (o.times) return purse + ' × ' + o.times + ' = ' + end;
  if (o.half) return purse + ' ÷ 2 = ' + end;
  if (state.level > 2) return purse + o.notes.map((v) => (v < 0 ? ' − ' : ' + ') + Math.abs(v)).join('') + ' = ' + end;
  return o.notes.map((v, i) => (i ? (v < 0 ? ' − ' : ' + ') : '') + Math.abs(v)).join('') + (o.notes.length > 1 ? ' = ' + (end - purse) : '');
}

register({
  id: 'better', domain: 'Счёт', title: 'Что выгоднее', isNew: true,
  intro: 'Выберите, с чем денег станет больше.',
  run(ctx) {
    const total = 6;
    let n = 0, purse = state.level === 3 ? rnd(12, 18) : state.level > 3 ? 2 * rnd(8, 12) : 0;
    next();
    function next() {
      if (n >= total) return ctx.finish();
      const offers = makeOffers(state.level, n, purse), ends = offers.map((o) => afterOffer(purse, o)), best = ends[0] > ends[1] ? 0 : 1;
      let chosen = -1, solved = false, clue = null;
      draw();
      function choose(i) { chosen = i; draw(); pour(i); }
      // The notes of this side go into the purse, and only then the sum changes: it is seen where the new number comes from.
      function pour(i) {
        const sum = app.querySelector('.purse b'), side = app.querySelectorAll('.offer')[i], to = app.querySelector('.purse i').getBoundingClientRect(), was = purse, now = ends[i];
        if (calmMotion.matches || !side.animate) return;
        sum.textContent = '$' + was;
        const notes = [...side.querySelectorAll('.bill')];
        notes.forEach((b, k) => {
          const r = b.getBoundingClientRect(), copy = b.cloneNode(true), away = b.classList.contains('minus');
          Object.assign(copy.style, { position: 'fixed', zIndex: 70, left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', margin: 0, pointerEvents: 'none' });
          document.body.append(copy);
          const there = 'translate(' + (to.left + to.width / 2 - r.left - r.width / 2) + 'px, ' + (to.top + to.height / 2 - r.top - r.height / 2) + 'px) scale(0.3)';
          const go = [{ transform: 'none', opacity: 1 }, { transform: there, opacity: 1, offset: 0.9 }, { transform: there, opacity: 0 }];
          copy.animate(away ? go.reverse().map(({ transform, opacity }) => ({ transform, opacity })) : go, { duration: 620, delay: 250 + k * 160, easing: 'cubic-bezier(0.5, 0, 0.3, 1)', fill: 'both' });
          setTimeout(() => copy.remove(), 900 + k * 160);
        });
        setTimeout(() => { if (!sum.isConnected) return; sum.textContent = '$' + now; Motion.swell(sum, 0); }, 820 + (notes.length - 1) * 160);
      }
      function hint() {
        // One side is counted, the other one is left to the person.
        const i = offers.findIndex((o) => o.times || o.half || o.notes.length > 1);
        clue = clueBox((i ? 'Справа: ' : 'Слева: ') + offerWhy(purse, offers[i]) + '. Теперь другая сторона.');
        draw();
      }
      function draw() {
        const done = solved || chosen !== -1, ok = chosen === best, now = done ? ends[solved ? best : chosen] : purse, worse = 1 - best;
        const worth = (i) => (state.level > 2 ? 'Станет $' + ends[i] : '= $' + (ends[i] - purse));
        const said = '$' + (state.level > 2 ? ends[best] : ends[best] - purse) + ' больше, чем $' + (state.level > 2 ? ends[worse] : ends[worse] - purse) + '.';
        show(
          ctx.head(state.level === 3 && n % 2 ? 'С чем денег останется больше?' : 'С чем денег станет больше?', done ? null : { hint: clue ? null : hint, solve: () => { solved = true; draw(); pour(best); } }),
          counter(n, total, 'Выбор'),
          el('div', { class: 'purse', 'aria-live': 'polite' }, el('i', { 'aria-hidden': 'true' }, pictureOf('👛')), el('span', {}, 'В кошельке'), el('b', {}, '$' + now)),
          el('div', { class: 'offers' }, offers.map((o, i) => el('button', {
            class: 'btn offer' + (done && i === best ? ' right' : '') + (done && i === chosen && !ok ? ' wrong' : ''),
            disabled: done, 'aria-label': offerText(o) + (done ? '. ' + worth(i) : ''), onclick: () => choose(i),
          }, el('span', { class: 'bills' }, offerArt(o)), done ? el('b', { class: 'worth' }, worth(i)) : null))),
          done ? (solved ? solution('Выгоднее ' + (best ? 'справа.' : 'слева.'), said) : feedback(ok, ok ? 'Верно.' : 'Не совсем. Выгоднее ' + (best ? 'справа.' : 'слева.'), said))
            : clue || hintLine(n === 0 && 'Посчитайте слева и справа, потом нажмите.'),
          el('div', { class: 'spacer' }),
          done ? el('button', { class: 'btn primary', onclick: () => { purse = now; n++; next(); } }, 'Дальше') : null,
        );
      }
    }
  },
});

/* ---------- a sum of neighbors ---------- */

const LINK = 4;   // cells in a row
const TOUCH = Array.from({ length: LINK * LINK }, (_, k) => Array.from({ length: LINK * LINK }, (_, j) => j)
  .filter((j) => j !== k && Math.abs(j % LINK - k % LINK) < 2 && Math.abs(Math.floor(j / LINK) - Math.floor(k / LINK)) < 2));

// A way of exactly len numbers from this path to the sum, or null.
function linkWay(field, target, len, path) {
  return (function go(way, sum) {
    if (way.length === len) return sum === target ? way : null;
    for (const k of way.length ? shuffle(TOUCH[way[way.length - 1]]) : shuffle([...field.keys()])) {
      if (way.includes(k) || sum + field[k] > target - (len - way.length - 1)) continue;
      const r = go(way.concat(k), sum + field[k]);
      if (r) return r;
    }
    return null;
  })(path, path.reduce((s, k) => s + field[k], 0));
}
// Different sets of len cells that give the sum, no more than cap.
function countLinks(field, target, len, cap) {
  const seen = new Set();
  for (const k of field.keys()) {
    (function go(way, sum) {
      if (seen.size >= cap) return;
      if (way.length === len) { if (sum === target) seen.add(way.slice().sort((a, b) => a - b).join()); return; }
      for (const j of TOUCH[way[way.length - 1]]) if (!way.includes(j) && sum + field[j] <= target) go(way.concat(j), sum + field[j]);
    })([k], field[k]);
  }
  return seen.size;
}
// Fills the empty places so that there is always a choice of ways.
function fillLinks(field, target, len) {
  for (;;) {
    const f = field.map((v) => v || rnd(1, 9));
    if (countLinks(f, target, len, 6) >= 6 && uniq(f).length > 5) return f;
  }
}

register({
  id: 'linksum', domain: 'Счёт', title: 'Соедините числа', isNew: true,
  intro: 'Соедините несколько соседних чисел так, чтобы вышла нужная сумма.',
  run(ctx) {
    const len = byLevel(3, 4, 5, 6), target = byLevel(12, 16, 20, 30), total = 5, many = len + (len < 5 ? ' числа' : ' чисел');
    let n = 0, field = fillLinks(Array(LINK * LINK).fill(0), target, len), born = [];
    next();
    function next() {
      if (n >= total) return ctx.finish();
      let path = [], done = false, solved = false, msg = '', clue = null, late = { k: -1, t: 0 };
      let refs = null;
      draw();
      born = [];

      function sum() { return path.reduce((s, k) => s + field[k], 0); }
      // Adds a cell to the path. Says why when it does not fit.
      function add(k) {
        const end = path[path.length - 1], s = sum(), now = s + field[k], left = len - path.length - 1;
        msg = '';
        if (path.length && !TOUCH[end].includes(k)) { msg = 'Нажимайте на соседнее число.'; return; }
        // A number that cannot lead to the sum is not taken, and the screen says why.
        if (now > target) msg = s + ' + ' + field[k] + ' = ' + now + '. Это больше ' + target + '.';
        else if (!left && now < target) msg = s + ' + ' + field[k] + ' = ' + now + '. Это меньше ' + target + '.';
        else if (now > target - left) msg = 'Рано: уже ' + now + ', а чисел нужно ' + len + '.';
        if (msg) return;
        path = path.concat(k);
        done = path.length === len;
      }
      function tap(k) {
        const at = path.indexOf(k), now = performance.now();
        // The second touch of a trembling finger does not take the number away.
        if (late.k === k && now - late.t < 350) return;
        late = { k, t: now };
        clue = null;
        if (at === -1) add(k);
        else { msg = ''; path = path.slice(0, at === path.length - 1 ? at : at + 1); }
        update();
      }
      function update() { if (done) draw(); else paint(); }

      function hint() {
        let kept = path, way = linkWay(field, target, len, kept);
        while (!way) { kept = kept.slice(0, -1); way = linkWay(field, target, len, kept); }
        const back = kept.length < path.length, k = way[kept.length];
        path = way.slice(0, kept.length + 1);
        msg = '';
        done = path.length === len;
        clue = clueBox(back ? 'Так ' + target + ' не выйдет. Вот другой шаг.' : path.length === 1 ? 'Начните отсюда.' : 'Вот следующее число.');
        draw();
        Motion.swell(app.querySelectorAll('.links .cell')[k], 60);
      }

      // Between redraws only classes and texts change: the finger may still be on the field.
      function paint() {
        const { cells, line, text, info, back } = refs;
        cells.forEach((c, k) => {
          const at = path.indexOf(k);
          c.className = 'cell' + (at !== -1 ? ' on' : '') + (at !== -1 && at === path.length - 1 && !done ? ' here' : '') + (done && at !== -1 && !solved ? ' won' : '');
          c.setAttribute('aria-label', field[k] + (at !== -1 ? ', выбрано' : ''));
        });
        line.setAttribute('points', path.map((k) => (k % LINK + 0.5) + ',' + (Math.floor(k / LINK) + 0.5)).join(' '));
        text.replaceChildren(...Array.from({ length: len }, (_, i) => [i ? ' + ' : '', i < path.length ? String(field[path[i]]) : el('span', { class: 'quiet' }, '?')]).flat(), ' = ', el('b', {}, target));
        if (back) back.disabled = !path.length;
        if (!info) return;
        info.className = msg ? 'note miss' : 'hint';
        info.replaceChildren(textNode(msg || (!path.length ? 'Соседнее — рядом или наискосок.' : 'Осталось набрать ' + (target - sum()) + (len - path.length > 1 ? '. Чисел: ' + (len - path.length) + '.' : ' одним числом.'))));
        if (msg && info.dataset.said !== msg) Motion.appear(info, 0, 0, 4);
        info.dataset.said = msg;
      }

      function drag(board) {
        let finger = null, from = -1, moved = false;
        const cellAt = (e) => {
          const r = board.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * LINK, y = (e.clientY - r.top) / r.height * LINK;
          const cx = Math.floor(x), cy = Math.floor(y);
          // Near the center only, so that a slanting move does not catch the cell at its side.
          return cx < 0 || cy < 0 || cx >= LINK || cy >= LINK || Math.hypot(x - cx - 0.5, y - cy - 0.5) > 0.4 ? -1 : cy * LINK + cx;
        };
        board.addEventListener('pointerdown', (e) => {
          if (done || (finger !== null && finger !== e.pointerId) || (e.pointerType === 'mouse' && e.button !== 0)) return;
          finger = e.pointerId; from = cellAt(e); moved = false;
        });
        board.addEventListener('pointermove', (e) => {
          if (done || e.pointerId !== finger) return;
          const k = cellAt(e);
          if (k === -1 || (!moved && k === from)) return;
          if (!moved) {
            if (from === -1) { from = k; return; }
            moved = true;
            clue = null;
            const at = path.indexOf(from);
            path = at === -1 ? [from] : path.slice(0, at + 1);
            try { board.setPointerCapture(finger); } catch (err) { /* synthetic events have no capture */ }
          }
          const at = path.indexOf(k);
          if (at === path.length - 1) return;
          if (at !== -1) { if (at === path.length - 2) { path = path.slice(0, -1); msg = ''; } else return; }
          else if (TOUCH[path[path.length - 1]].includes(k)) add(k);
          else return;
          update();
        });
        const lift = (e) => { if (e.pointerId === finger) finger = null; };
        board.addEventListener('pointerup', lift);
        board.addEventListener('pointercancel', lift);
        // The click that ends a drag is not a tap.
        board.addEventListener('click', (e) => { if (moved) { moved = false; e.stopPropagation(); } }, true);
      }

      function draw() {
        const cells = field.map((v, k) => el('button', { class: 'cell', disabled: done, onclick: () => tap(k) }, v));
        const line = svgEl('polyline', { points: '' });
        const wire = svgEl('svg', { viewBox: '0 0 ' + LINK + ' ' + LINK, class: 'wire' + (done && !solved ? ' ready' : ''), 'aria-hidden': 'true' });
        wire.append(line);
        const board = el('div', { class: 'links' }, wire, cells.map((c) => el('div', { class: 'spot' }, c)));
        const text = el('p', { class: 'sofar linked', 'aria-live': 'polite' }), info = done ? null : el('p', { role: 'status' });
        const back = done ? null : el('button', { class: 'btn', onclick: () => { path = path.slice(0, -1); msg = ''; clue = null; paint(); } }, 'Шаг назад');
        refs = { cells, line, text, info, back };
        paint();
        show(
          ctx.head('Соедините ' + many + ': вместе ' + target + '.', done ? null : { hint, solve: () => { path = linkWay(field, target, len, []); solved = done = true; msg = ''; clue = null; draw(); } }),
          counter(n, total, 'Сумма'),
          text, board,
          done ? (solved ? solution('Вот одна из таких сумм.') : feedback(true, 'Верно. Вышло ровно ' + target + '.')) : clue || info,
          el('div', { class: 'spacer' }),
          done ? el('button', {
            class: 'btn primary',
            onclick: () => { born = path; field = fillLinks(field.map((v, k) => (path.includes(k) ? 0 : v)), target, len); n++; next(); },
          }, 'Дальше') : back,
        );
        if (!done) drag(board);
        born.forEach((k, i) => Motion.swell(cells[k], 200 + i * 80));
      }
    }
  },
});

/* ---------- a magic square ---------- */

// The only square of 1–9 in all its eight turns and reflections.
const LO_SHU = [2, 7, 6, 9, 5, 1, 4, 3, 8];
const MAGIC_LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
// Step 4: four by four. Two well-known squares of 1–16, turned, flipped and with their lines moved in pairs.
const FOURS = [[16, 3, 2, 13, 5, 10, 11, 8, 9, 6, 7, 12, 4, 15, 14, 1], [1, 15, 14, 4, 12, 6, 7, 9, 8, 10, 11, 5, 13, 3, 2, 16]];
const FOUR_LINES = [0, 1, 2, 3].map((y) => [0, 1, 2, 3].map((x) => y * 4 + x)).concat([0, 1, 2, 3].map((x) => [0, 1, 2, 3].map((y) => y * 4 + x)), [[0, 5, 10, 15], [3, 6, 9, 12]]);
const linesOf = (g) => (g.length === 16 ? FOUR_LINES : MAGIC_LINES);
const lineName = (i, n) => (i < n ? 'В этой строке' : i < 2 * n ? 'В этом столбце' : 'По диагонали');
function makeFour(empty) {
  const p = pick([[0, 1, 2, 3], [3, 2, 1, 0], [0, 2, 1, 3], [1, 0, 3, 2], [3, 1, 2, 0]]), base = pick(FOURS), turned = rnd(0, 1), flip = rnd(0, 1);
  const full = Array.from({ length: 16 }, (_, k) => { const y = p[Math.floor(k / 4)], x = p[k % 4], v = base[turned ? x * 4 + y : y * 4 + x]; return flip ? 17 - v : v; });
  for (;;) {
    const gone = sample([...full.keys()], empty), given = full.map((v, k) => (gone.includes(k) ? null : v)), trial = given.slice();
    for (let s = magicStep(trial, 34); s; s = magicStep(trial, 34)) trial[s.k] = s.v;
    // At least two numbers cannot be found at once: they wait for the others.
    if (!trial.includes(null) && gone.filter((k) => !FOUR_LINES.some((l) => l.includes(k) && l.every((j) => j === k || given[j] !== null))).length > 1) return { full, given, need: 34 };
  }
}
function magicTurns() {
  const turn3 = (s) => s.map((_, k) => s[(2 - k % 3) * 3 + Math.floor(k / 3)]), flip3 = (s) => s.map((_, k) => s[Math.floor(k / 3) * 3 + 2 - k % 3]);
  const out = [];
  for (let s = LO_SHU, i = 0; i < 4; i++, s = turn3(s)) out.push(s, flip3(s));
  return out;
}
// A line with one empty cell gives its number. null when there is no such line.
function magicStep(g, need) {
  for (const l of linesOf(g)) {
    const free = l.filter((k) => g[k] === null);
    if (free.length === 1) { const rest = l.filter((k) => g[k] !== null); return { k: free[0], v: need - rest.reduce((s, k) => s + g[k], 0), from: rest }; }
  }
  return null;
}
// Empty cells are worked out one after another: no guessing, one answer. shift: 0 is 1–9, 2 is 3–11 and so on.
function makeMagic(empty, shift) {
  const full = pick(magicTurns()).map((v) => v + shift), need = 15 + 3 * shift;
  for (;;) {
    const gone = sample([...full.keys()], empty), given = full.map((v, k) => (gone.includes(k) ? null : v)), trial = given.slice();
    for (let s = magicStep(trial, need); s; s = magicStep(trial, need)) trial[s.k] = s.v;
    if (!trial.includes(null)) return { full, given, need };
  }
}

register({
  id: 'magic', domain: 'Логика', title: 'Магический квадрат', isNew: true,
  intro: 'Расставьте числа так, чтобы суммы во всех линиях были равны.',
  run(ctx) {
    const four = state.level > 3, total = four ? 1 : 2, empty = byLevel(3, 4, 6, 8);
    let n = 0;
    next();
    function next() {
      if (n >= total) return ctx.finish();
      const { full, given, need } = four ? makeFour(empty) : makeMagic(empty, n ? rnd(1, 5) : 0), tray = full.filter((v, k) => given[k] === null).sort((a, b) => a - b);
      let g = given.slice(), active = given.indexOf(null), ok = false, solved = false, clue = null, told = '';
      draw();

      // Lines that are full and wrong.
      function broken() { return linesOf(g).map((l, i) => [l, i]).filter(([l]) => l.every((k) => g[k] !== null) && l.reduce((s, k) => s + g[k], 0) !== need); }
      function put(v, k) {
        g = g.map((x, i) => (given[i] === null && x === v ? null : x));
        g[k] = v;
        clue = null;
        ok = !g.includes(null) && !broken().length;
        active = ok ? -1 : g.includes(null) ? g.indexOf(null) : k;
        draw();
      }
      function hint() {
        const wrong = g.findIndex((v, k) => v !== null && v !== full[k]);
        if (wrong !== -1) {
          g[wrong] = null;
          active = wrong;
          clue = clueBox('Здесь стояло не то число. Попробуйте другое.');
          draw();
          return Motion.swell(app.querySelectorAll('.magic .cell')[wrong], 200);
        }
        const s = magicStep(g, need);
        if (clue && active === s.k) {   // the second press puts the number itself
          put(s.v, s.k);
          return Motion.swell(app.querySelectorAll('.magic .cell')[s.k], 60);
        }
        active = s.k;
        clue = clueBox('Посчитайте: ' + need + s.from.map((k) => ' − ' + g[k]).join('') + '.');
        draw();
        const all = app.querySelectorAll('.magic .cell');
        s.from.forEach((k) => Motion.tint(all[k], 0));
      }

      // A number can also be carried by the finger.
      function carry(tile, v) {
        let start = null, ghost = null;
        tile.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.button === 0) start = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
        tile.addEventListener('pointermove', (e) => {
          if (!start || e.pointerId !== start.id) return;
          if (!ghost) {
            if (Math.hypot(e.clientX - start.x, e.clientY - start.y) < 10) return;
            try { tile.setPointerCapture(e.pointerId); } catch (err) { /* synthetic events have no capture */ }
            const r = tile.getBoundingClientRect();
            ghost = el('div', { class: 'cell carried', 'aria-hidden': 'true', style: 'width:' + r.width + 'px;height:' + r.height + 'px' }, v);
            document.body.append(ghost);
            tile.classList.add('used');
          }
          ghost.style.transform = 'translate(' + (e.clientX - ghost.offsetWidth / 2) + 'px,' + (e.clientY - ghost.offsetHeight * 0.7) + 'px)';
        });
        const drop = (e) => {
          if (!start || e.pointerId !== start.id) return;
          start = null;
          if (!ghost) return;
          const g0 = ghost.getBoundingClientRect(), x = g0.left + g0.width / 2, y = g0.top + g0.height / 2;
          ghost.remove();
          ghost = null;
          tile.dataset.moved = '1';
          setTimeout(() => { delete tile.dataset.moved; }, 0);
          const k = e.type === 'pointercancel' ? -1 : [...app.querySelectorAll('.magic .cell')].findIndex((c) => { const r = c.getBoundingClientRect(); return x > r.left && x < r.right && y > r.top && y < r.bottom; });
          if (k !== -1 && given[k] === null) put(v, k); else tile.classList.remove('used');
        };
        tile.addEventListener('pointerup', drop);
        tile.addEventListener('pointercancel', drop);
      }

      function draw() {
        const bad = ok ? [] : broken(), first = bad[0], text = first ? lineName(first[1], four ? 4 : 3) + ' вышло ' + first[0].reduce((s, k) => s + g[k], 0) + ', а нужно ' + need + '.' : '';
        if (text && text !== told) Sound.verdict('bad');
        told = text;
        const tiles = tray.map((v) => {
          const used = g.some((x, k) => given[k] === null && x === v);
          const t = el('button', { class: 'cell tray' + (used ? ' used' : ''), disabled: used, onclick: () => { if (!t.dataset.moved && active !== -1) put(v, active); } }, v);
          if (!used) carry(t, v);
          return t;
        });
        show(
          ctx.head('Сумма каждой линии — ' + need + '.', ok ? null : { hint, solve: () => { g = full.slice(); active = -1; clue = null; solved = ok = true; draw(); } }),
          counter(n, total, 'Квадрат'),
          el('div', { class: 'magic' + (four ? ' four' : '') }, g.map((v, k) => {
            const nope = first && first[0].includes(k) ? ' nope' : '';
            return given[k] !== null
              ? el('div', { class: 'cell given' + nope }, v)
              : el('button', {
                class: 'cell' + (ok && !solved ? ' hit' : nope) + (k === active ? ' active' : ''), disabled: ok, 'aria-label': v === null ? 'Пусто' : String(v),
                onclick: () => { if (g[k] !== null) g[k] = null; active = k; clue = null; draw(); },
              }, v === null ? (k === active ? caret() : '') : v);
          })),
          ok ? (solved ? solution('Решение показано.') : feedback(true, 'Верно. Везде ' + need + '.'))
            : clue || (text ? el('p', { class: 'note miss', role: 'status' }, text) : hintLine(g.every((v, k) => v === given[k]) ? 'Линия — это строка, столбец или диагональ.' : 'Чтобы убрать число, нажмите на него.')),
          el('div', { class: 'spacer' }),
          ok ? el('button', { class: 'btn primary', onclick: () => { n++; next(); } }, 'Дальше')
            : el('div', { class: 'trays' + (tray.length > 4 && !four ? ' six' : '') }, tiles),
        );
      }
    }
  },
});

/* ---------- a crossword of sums ---------- */

/* Nine numbers stand in three rows and three columns. A row or a column is one sum: first, sign, second, equals, third.
   lines: { cells: [a, b, c], op, row, at } */
const DO = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b, '÷': (a, b) => (b && a % b === 0 ? a / b : -1) };
const crossFits = (l, v) => DO[l.op](v[l.cells[0]], v[l.cells[1]]) === v[l.cells[2]];
// The sum with one empty place, and how its number is found. null when there is none.
function crossStep(lines, v) {
  for (const l of lines) {
    const free = l.cells.filter((k) => v[k] === null);
    if (free.length !== 1) continue;
    const [a, b, c] = l.cells.map((k) => v[k]), i = l.cells.indexOf(free[0]);
    const text = i === 2 ? a + ' ' + l.op + ' ' + b
      : l.op === '+' ? c + ' − ' + (i ? a : b)
        : l.op === '−' ? (i ? a + ' − ' + c : c + ' + ' + b)
          : l.op === '×' ? c + ' ÷ ' + (i ? a : b)
            : i ? a + ' ÷ ' + c : c + ' × ' + b;
    const [x, op, y] = text.split(' ');
    return { k: free[0], v: DO[op](Number(x), Number(y)), text, line: l };
  }
  return null;
}
// Two rows and two columns, or all six. ops: the signs that may be used.
function makeCross(level) {
  // Step 4: the same grid with numbers up to 300, so every sum has steps of its own.
  const big = level > 3, ops = level > 2 ? ['+', '−', '×', '÷'] : ['+', '−'], most = byLevel(50, 50, 81, 300), empty = byLevel(3, 5, 5);
  const heavy = (op) => op === '×' || op === '÷';
  for (;;) {
    const op = Array.from({ length: 6 }, () => pick(ops));
    if (level > 2 && !(op.includes('×') && op.includes('÷'))) continue;
    const v = Array(9).fill(0), some = () => rnd(2, big ? pick([9, 9, 60]) : level === 3 ? pick([9, 9, 30]) : 25);
    [0, 1, 3, 4].forEach((k) => { v[k] = some(); });
    const count = () => {
      v[2] = DO[op[0]](v[0], v[1]); v[5] = DO[op[1]](v[3], v[4]);
      v[6] = DO[op[3]](v[0], v[3]); v[7] = DO[op[4]](v[1], v[4]);
      v[8] = DO[op[2]](v[6], v[7]);
      return DO[op[5]](v[2], v[5]) === v[8];
    };
    // Large numbers rarely agree by chance: try every fourth number instead of one.
    if (big) { const from = rnd(0, 58); let k = 0; do { v[4] = 2 + (from + k) % 59; } while (!count() && ++k < 59); if (k === 59) continue; }
    else count();
    if (v.some((x) => x < 2 || x > most) || DO[op[5]](v[2], v[5]) !== v[8] || uniq(v).length < 6) continue;
    let lines = [0, 1, 2].map((i) => ({ cells: [i * 3, i * 3 + 1, i * 3 + 2], op: op[i], row: true, at: i })).concat([0, 1, 2].map((i) => ({ cells: [i, i + 3, i + 6], op: op[i + 3], row: false, at: i })));
    if (big && (v.filter((x) => x > 40).length < 4 || lines.some((l) => heavy(l.op) && l.cells.every((k) => v[k] > 9)))) continue;
    // Only the times table up to step 3: a large number by a large one belongs to «Счёт в уме».
    if (!big && lines.some((l) => heavy(l.op) && l.cells.filter((k) => v[k] > 9).length > 1)) continue;
    if (level === 1) { const r = rnd(0, 2), c = rnd(0, 2); lines = lines.filter((l) => l.at !== (l.row ? r : c)); }
    const cells = uniq(lines.flatMap((l) => l.cells));
    for (let t = 0; t < 40; t++) {
      const gone = sample(cells, empty), given = v.map((x, k) => (!cells.includes(k) || gone.includes(k) ? null : x)), trial = given.slice();
      for (let s = crossStep(lines, trial); s; s = crossStep(lines, trial)) trial[s.k] = s.v;
      if (cells.every((k) => trial[k] === v[k])) return { full: v, given, lines, cells, gone: gone.sort((a, b) => a - b) };
    }
  }
}

register({
  id: 'crossnum', domain: 'Счёт', title: 'Числовой кроссворд', isNew: true,
  intro: 'Впишите числа так, чтобы все примеры стали верными.',
  run(ctx) {
    const total = 2;
    let n = 0;
    next();
    function next() {
      if (n >= total) return ctx.finish();
      const { full, given, lines, cells, gone } = makeCross(state.level);
      const typed = {};
      gone.forEach((k) => { typed[k] = ''; });
      let active = crossStep(lines, given).k, checked = false, ok = false, solved = false, clue = null;
      draw();

      function values() { return given.map((v, k) => (typed[k] ? Number(typed[k]) : v)); }
      // The next empty cell: first the one that can already be worked out.
      function toFree() {
        const s = crossStep(lines, values());
        if (s) active = s.k; else { const k = gone.find((x) => !typed[x]); if (k !== undefined) active = k; }
      }
      function hint() {
        const wrong = gone.find((k) => typed[k] && Number(typed[k]) !== full[k]), was = active;
        if (wrong !== undefined) {
          active = wrong;
          typed[wrong] = '';
          clue = clueBox('Здесь стояло не то число. Посчитайте ещё раз.');
          draw();
          return Motion.swell(at(wrong), 200);
        }
        const s = crossStep(lines, values());
        if (!s) return;
        active = s.k;
        if (clue && clue.sum === s.text && was === s.k) {   // the second press writes the number itself
          typed[s.k] = String(s.v);
          clue = clueBox(s.text + ' = ' + s.v + '.');
          toFree();
          draw();
          return Motion.swell(at(s.k), 60);
        }
        clue = clueBox('Посчитайте: ' + s.text + '.');
        clue.sum = s.text;
        draw();
        s.line.cells.filter((k) => k !== s.k).forEach((k) => Motion.tint(at(k), 0));
      }
      function at(k) { return app.querySelector('.cross [data-k="' + k + '"]'); }

      function cell(k) {
        const place = 'grid-area: ' + (Math.floor(k / 3) * 2 + 1) + ' / ' + (k % 3 * 2 + 1);
        if (!(k in typed)) return el('div', { class: 'cell given', 'data-k': k, style: place }, given[k]);
        const bad = checked && !solved && Number(typed[k]) !== full[k];
        return el('button', {
          class: 'cell' + (!checked && k === active ? ' active' : '') + (checked && !solved ? (bad ? ' nope' : ' hit') : ''), 'data-k': k, style: place, disabled: checked,
          'aria-label': checked && (ok || solved) ? String(full[k]) : typed[k] || 'Пусто', onclick: () => { active = k; clue = null; draw(); },
        }, checked && (ok || solved) ? full[k] : typed[k] || (k === active ? caret() : ''));
      }
      function marks(l) {
        const line = l.at * 2 + 1;
        return [[l.op, 2], ['=', 4]].map(([t, i]) => el('span', { class: 'mark', style: 'grid-area: ' + (l.row ? line + ' / ' + i : i + ' / ' + line) }, t));
      }
      function draw() {
        const isFull = gone.every((k) => typed[k]);
        show(
          ctx.head('Впишите пропавшие числа.', checked ? null : {
            hint: isFull && gone.every((k) => Number(typed[k]) === full[k]) ? null : hint,
            solve: () => { solved = checked = true; clue = null; draw(); },
          }),
          counter(n, total, 'Кроссворд'),
          el('div', { class: 'cross' }, cells.map(cell), lines.map(marks)),
          checked
            ? (solved ? solution('Решение показано.') : feedback(ok, ok ? 'Верно. Все примеры сошлись.' : MISS))
            : [
              clue || hintLine(n === 0 && !gone.some((k) => typed[k]) && 'Считайте слева направо и сверху вниз.'),
              numpad((d) => { if (typed[active].length < (state.level > 3 ? 3 : 2) && (typed[active] || d !== '0')) typed[active] += d; clue = null; draw(); },
                () => { typed[active] = typed[active].slice(0, -1); draw(); }),
            ],
          el('div', { class: 'spacer' }),
          checked && !ok && !solved ? fixRow(() => { checked = false; gone.forEach((k) => { if (Number(typed[k]) !== full[k]) typed[k] = ''; }); toFree(); draw(); }, () => { solved = true; draw(); })
            : checked ? el('button', { class: 'btn primary', onclick: () => { n++; next(); } }, 'Дальше')
            : isFull ? el('button', { class: 'btn primary', onclick: () => { ok = gone.every((k) => Number(typed[k]) === full[k]); checked = true; clue = null; draw(); } }, 'Проверить')
              : el('button', { class: 'btn primary', disabled: !typed[active], onclick: () => { toFree(); clue = null; draw(); } }, 'Следующая клетка'),
        );
      }
    }
  },
});
