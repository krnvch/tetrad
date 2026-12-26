'use strict';

/* Речь: find words in a field of letters. Two taps, the first and the last letter, instead of a drag. */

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
  const t = [{ side: 6, count: 4, down: false }, { side: 6, count: 5, down: true }, { side: 7, count: 6, down: true }][state.level - 1], N = t.side;
  const all = SEARCH.find((s) => s.name === theme).words.filter((w) => w.length <= N);
  const line = (k, down) => Array.from({ length: N }, (_, i) => (down ? i * N + k : k * N + i));
  for (;;) {
    const grid = new Array(N * N).fill(null), found = [];
    for (const w of sample(all, t.count)) {
      const spots = [];
      for (const down of t.down ? [false, true] : [false]) for (let a = 0; a < N; a++) for (let b = 0; b + w.length <= N; b++) {
        const cells = line(a, down).slice(b, b + w.length);
        if (cells.every((c, i) => grid[c] === null || grid[c] === w[i])) spots.push({ cells, down });
      }
      if (!spots.length) break;
      // Down is chosen first when it is allowed, so both directions are used.
      const want = found.length % 2 === 1, pool = spots.filter((s) => s.down === want), s = pick(pool.length ? pool : spots);
      s.cells.forEach((c, i) => { grid[c] = w[i]; });
      found.push({ w, cells: s.cells });
    }
    if (found.length < t.count) continue;
    const own = grid.slice();
    for (let i = 0; i < grid.length; i++) if (!grid[i]) grid[i] = pick('АОЕИНТСРВЛКМДПУЯ'.split(''));
    // Each word is there once, and nothing rude came out by chance.
    const lines = Array.from({ length: N }, (_, k) => [line(k, false), line(k, true)]).flat().map((l) => l.map((c) => grid[c]).join(''));
    const twice = found.some(({ w }) => lines.reduce((n, l) => n + l.split(w).length - 1, 0) !== 1);
    const clean = lines.every((l) => RUDE.every((r) => !l.includes(r) || found.some(({ w }) => w.includes(r))));
    if (!twice && clean) return { side: N, grid, found, own };
  }
}

register({
  id: 'search', domain: 'Речь', title: 'Поиск слов', isNew: true,
  intro: 'Найдите в поле все слова из списка.',
  run(ctx) {
    const theme = fresh('search', SEARCH.map((s) => s.name)), { side, grid, found } = makeSearch(theme);
    const got = new Set();
    let first = null, msg = null, lit = null, solved = false;
    draw();

    function hint() {
      const next = found.findIndex((f, i) => !got.has(i));
      first = lit = found[next].cells[0];   // the letter is chosen already, only the last one is left to tap
      msg = clueBox('Слово «' + found[next].w.toLowerCase() + '» начинается здесь. Нажмите на его последнюю букву.');
      draw();
      Motion.lift([app.querySelectorAll('.letters .cell')[lit]]);
    }
    function tap(k) {
      if (lit === k && first === k) return;   // the letter of the hint stays chosen
      lit = null; msg = null;
      if (first === null) { first = k; return draw(); }
      if (first === k) { first = null; return draw(); }
      const i = found.findIndex(({ cells }) => (cells[0] === first && cells[cells.length - 1] === k) || (cells[0] === k && cells[cells.length - 1] === first));
      if (i === -1) msg = note('Такого слова в списке нет.');
      else if (got.has(i)) msg = note('Это слово уже найдено.');
      else got.add(i);
      first = null;
      draw();
    }
    function draw() {
      const done = got.size === found.length;
      const hit = new Set([...got].flatMap((i) => found[i].cells));
      show(
        ctx.head('Найдите слова. Тема: ' + theme + '.', done ? null : { hint, solve: () => { found.forEach((_, i) => got.add(i)); solved = true; msg = null; draw(); } }),
        el('ul', { class: 'wanted' }, found.map(({ w }, i) => el('li', { class: got.has(i) ? 'got' : null }, got.has(i) ? glyph('check') : null, w.toLowerCase()))),
        el('div', { class: 'grid letters side' + side }, grid.map((ch, k) => el('button', {
          class: 'cell' + (hit.has(k) ? ' hit' : '') + (first === k || lit === k ? ' lane' : ''), disabled: done, onclick: () => tap(k),
        }, ch))),
        done ? (solved ? solution('Все слова отмечены.') : feedback(true, 'Все слова найдены.'))
          : msg || el('p', { class: 'hint' }, first === null ? 'Нажмите на первую букву слова.' : 'Теперь на последнюю букву.'),
        el('div', { class: 'spacer' }),
        done ? el('button', { class: 'btn primary', onclick: () => ctx.finish() }, 'Дальше') : null,
      );
    }
  },
});
