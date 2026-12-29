'use strict';

/* Речь: find words in a field of letters. A finger along the word, or two taps: the first and the last letter. */

const SEARCH = [
  { name: 'сад', words: ['РОЗА', 'ПИОН', 'ЛЕЙКА', 'ГРУША', 'ЯБЛОНЯ', 'СЛИВА', 'ТРАВА', 'КУСТ', 'МАК', 'ЗАБОР'] },
  { name: 'кухня', words: ['ЧАШКА', 'ЛОЖКА', 'НОЖ', 'ПЛИТА', 'СОЛЬ', 'МУКА', 'ЧАЙ', 'СТОЛ', 'ВИЛКА', 'МИСКА'] },
  { name: 'животные', words: ['КОТ', 'ЛИСА', 'ВОЛК', 'ЗАЯЦ', 'КОЗА', 'МЫШЬ', 'ОЛЕНЬ', 'БЕЛКА', 'ТИГР', 'СЛОН'] },
  { name: 'погода', words: ['ДОЖДЬ', 'СНЕГ', 'ВЕТЕР', 'ГРОЗА', 'ТУМАН', 'ГРАД', 'ОБЛАКО', 'РОСА', 'ИНЕЙ', 'МОРОЗ'] },
  { name: 'дом', words: ['ОКНО', 'ДВЕРЬ', 'КРЫША', 'ЛАМПА', 'КОВЁР', 'ДИВАН', 'ШКАФ', 'КЛЮЧ', 'СТЕНА', 'ПОЛКА'] },
  { name: 'музыка', words: ['НОТА', 'ПЕСНЯ', 'АРФА', 'ВАЛЬС', 'ХОР', 'СКРИПКА', 'ФЛЕЙТА', 'ГОЛОС', 'РОЯЛЬ', 'ТРУБА'] },
];
const RUDE = ['ХУ', 'БЛЯ', 'ПИЗ', 'ЕБ', 'ЁБ', 'ЖОП', 'СУК', 'ГОВН', 'СРА', 'ССА', 'МУД', 'ПИС', 'ГЕЙ', 'ЧЛЕН', 'СИС', 'ПОП'];

function makeSearch(theme) {
  const t = [{ side: 6, count: 4, down: false }, { side: 6, count: 5, down: true }, { side: 7, count: 6, down: true }, { side: 7, count: 6, down: true, slant: true }][state.level - 1], N = t.side;
  const all = SEARCH.find((s) => s.name === theme).words.filter((w) => w.length <= N);
  const line = (k, down) => Array.from({ length: N }, (_, i) => (down ? i * N + k : k * N + i));
  // Step 4: slanting lines too, always from the left to the right.
  const slants = !t.slant ? [] : [1, -1].flatMap((dy) => Array.from({ length: N * N }, (_, k) => [k % N, Math.floor(k / N)]).filter(([x, y]) => x === 0 || (dy > 0 ? y === 0 : y === N - 1)).map(([x, y]) => {
    const out = [];
    for (; x < N && y >= 0 && y < N; x++, y += dy) out.push(y * N + x);
    return out;
  }));
  for (;;) {
    const grid = new Array(N * N).fill(null), found = [];
    for (const w of sample(all, t.count)) {
      const spots = [];
      for (const down of t.down ? [false, true] : [false]) for (let a = 0; a < N; a++) for (let b = 0; b + w.length <= N; b++) {
        const cells = line(a, down).slice(b, b + w.length);
        if (cells.every((c, i) => grid[c] === null || grid[c] === w[i])) spots.push({ cells, down });
      }
      slants.forEach((l) => { for (let b = 0; b + w.length <= l.length; b++) { const cells = l.slice(b, b + w.length); if (cells.every((c, i) => grid[c] === null || grid[c] === w[i])) spots.push({ cells, slant: true }); } });
      if (!spots.length) break;
      // Down is chosen first when it is allowed, so both directions are used.
      const want = found.length % 2 === 1, pool = spots.filter((s) => (t.slant && found.length % 3 !== 2 ? s.slant : s.down === want)), s = pick(pool.length ? pool : spots);
      s.cells.forEach((c, i) => { grid[c] = w[i]; });
      found.push({ w, cells: s.cells });
    }
    if (found.length < t.count) continue;
    const own = grid.slice();
    for (let i = 0; i < grid.length; i++) if (!grid[i]) grid[i] = pick('АОЕИНТСРВЛКМДПУЯ'.split(''));
    // Each word is there once, and nothing rude came out by chance.
    const lines = Array.from({ length: N }, (_, k) => [line(k, false), line(k, true)]).flat().concat(slants).map((l) => l.map((c) => grid[c]).join(''));
    const twice = found.some(({ w }) => lines.reduce((n, l) => n + l.split(w).length - 1, 0) !== 1);
    const clean = lines.every((l) => RUDE.every((r) => !l.includes(r) || found.some(({ w }) => w.includes(r))));
    if (!twice && clean) return { side: N, grid, found, own, down: t.down, slant: t.slant };
  }
}

register({
  id: 'search', domain: 'Речь', title: 'Поиск слов', isNew: true,
  intro: 'Найдите в поле все слова из списка.',
  run(ctx) {
    const theme = fresh('search', SEARCH.map((s) => s.name)), { side, grid, found, down, slant } = makeSearch(theme);
    const got = new Set();
    let first = null, msg = null, lit = null, solved = false, justFound = null;   // justFound: the word found by this very move
    draw();

    function hint() {
      const next = found.findIndex((f, i) => !got.has(i));
      first = lit = found[next].cells[0];   // the letter is chosen already, only the last one is left to tap
      msg = clueBox('Слово «' + found[next].w.toLowerCase() + '» начинается здесь. Нажмите на его последнюю букву.');
      draw();
      Motion.lift([app.querySelectorAll('.letters .cell')[lit]]);
    }
    // May a word start here and end there? Never closer than three letters.
    const gapOf = (a, b) => [Math.abs(a % side - b % side), Math.abs(Math.floor(a / side) - Math.floor(b / side))];
    const inLine = (a, b) => { const [x, y] = gapOf(a, b); return !y || (down && !x) || (slant && x === y); };
    const steps = (a, b) => Math.max(...gapOf(a, b));
    function tap(k) {
      if (lit === k && first === k) return;   // the letter of the hint stays chosen
      lit = null; msg = null;
      if (first === null) { first = k; return draw(); }
      if (first === k) { first = null; return draw(); }
      take(first, k);
    }
    function take(a, b) {
      const i = found.findIndex(({ cells }) => { const z = cells[cells.length - 1]; return (cells[0] === a && z === b) || (cells[0] === b && z === a); });
      lit = null; msg = null;
      if (i === -1) msg = note('Такого слова в списке нет.');
      else if (got.has(i)) msg = note('Это слово уже найдено.');
      else { got.add(i); justFound = i; }
      first = null;
      draw();
      justFound = null;
      if (i !== -1 && got.has(i)) { const o = app.querySelector('.ovals [data-w="' + i + '"]'); if (o) Motion.appear(o, 0, 0, 0); }
    }
    // One line around the whole word, as with a pencil.
    function oval(a, b, cls, w) {
      const [x, y, u, v] = [a % side, Math.floor(a / side), b % side, Math.floor(b / side)], pad = 0.07;
      if (x !== u && y !== v) {
        const long = Math.hypot(x - u, y - v) + 1 - 2 * pad, cx = (x + u + 1) / 2, cy = (y + v + 1) / 2, h = 0.8;
        return svgEl('rect', { x: cx - long / 2, y: cy - h / 2, width: long, height: h, rx: h / 2, transform: 'rotate(' + Math.atan2(v - y, u - x) * 180 / Math.PI + ' ' + cx + ' ' + cy + ')', class: cls, 'data-w': w });
      }
      return svgEl('rect', { x: Math.min(x, u) + pad, y: Math.min(y, v) + pad, width: Math.abs(x - u) + 1 - 2 * pad, height: Math.abs(y - v) + 1 - 2 * pad, rx: 0.43, class: cls, 'data-w': w });
    }
    // A finger along the word: the oval follows it from the first letter.
    function drag(field, ovals) {
      let id = null, from = -1, to = -1, live = null;
      const cellAt = (e) => { const r = field.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * side), y = Math.floor((e.clientY - r.top) / r.height * side); return x < 0 || y < 0 || x >= side || y >= side ? -1 : y * side + x; };
      field.addEventListener('pointerdown', (e) => { if (id === null && (e.pointerType !== 'mouse' || e.button === 0)) { id = e.pointerId; from = to = cellAt(e); } });
      field.addEventListener('pointermove', (e) => {
        if (e.pointerId !== id || from < 0) return;
        const k = cellAt(e);
        if (k < 0 || k === to || !inLine(from, k)) return;
        if (!live) { try { field.setPointerCapture(id); } catch (err) { /* synthetic events have no capture */ } }
        to = k;
        if (live) live.remove();
        ovals.append(live = oval(from, to, 'live'));
      });
      const up = (e, drop) => {
        if (e.pointerId !== id) return;
        const moved = !!live;
        id = null;
        if (live) live.remove();
        live = null;
        if (!moved) return;
        field.dataset.moved = '1';   // the click that ends a drag is not a tap
        setTimeout(() => { delete field.dataset.moved; if (!drop && to !== from) take(from, to); }, 0);
      };
      field.addEventListener('pointerup', (e) => up(e, false));
      field.addEventListener('pointercancel', (e) => up(e, true));
      field.addEventListener('click', (e) => { if (field.dataset.moved) { e.stopPropagation(); e.preventDefault(); } }, true);
    }
    function draw() {
      const done = got.size === found.length;
      const hit = new Set([...got].flatMap((i) => found[i].cells));
      const ovals = svgEl('svg', { viewBox: '0 0 ' + side + ' ' + side, class: 'ovals', 'aria-hidden': 'true' });
      got.forEach((i) => ovals.append(oval(found[i].cells[0], found[i].cells[found[i].cells.length - 1], 'got', i)));
      const field = el('div', { class: 'grid letters side' + side }, grid.map((ch, k) => el('button', {
        class: 'cell' + (hit.has(k) ? ' mine' : '') + (first === k ? ' first' : first !== null && !(inLine(first, k) && steps(first, k) > 1) ? ' far' : ''), disabled: done, onclick: () => tap(k),
      }, ch)), ovals);
      if (!done) drag(field, ovals);
      show(
        ctx.head('Найдите слова. Тема: ' + theme + '.', done ? null : { hint, solve: () => { found.forEach((_, i) => got.add(i)); solved = true; msg = null; draw(); } }),
        el('ul', { class: 'wanted' }, found.map(({ w }, i) => el('li', { class: got.has(i) ? (i === justFound ? 'got fresh' : 'got') : null }, got.has(i) ? [glyph('check'), el('s', {}, w.toLowerCase())] : w.toLowerCase()))),
        field,
        done ? (solved ? solution('Все слова отмечены.') : feedback(true, 'Все слова найдены.'))
          : msg || el('p', { class: 'hint' }, first === null ? 'Проведите по слову или нажмите на первую букву.' : 'Теперь нажмите на последнюю букву.'),
        el('div', { class: 'spacer' }),
        done ? el('button', { class: 'btn primary', onclick: () => ctx.finish() }, 'Дальше') : null,
      );
    }
  },
});
