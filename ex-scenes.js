'use strict';

/* What changed (Память) and find the differences (Внимание). */

/* ---------- what changed ---------- */

const THINGS = LISTS.flatMap((l) => l.groups.flatMap((g) => g.items)).filter((w, i, all) => all.findIndex((x) => x.t === w.t) === i);
const thing = (w) => objectSticker(w.t) || el('span', { class: 'pic', 'aria-hidden': 'true' }, w.pic);

register({
  id: 'changed', domain: 'Память', title: 'Что изменилось', isNew: true,
  intro: 'Запомните предметы. Потом один заменят: найдите новый.',
  run(ctx) {
    const count = byLevel(5, 8, 8), move = state.level > 2, total = 3;
    // Level 3: sometimes nothing is new, only the places are (note 60). Never in all rounds, or it could be guessed.
    const calm = Array.from({ length: total }, () => move && rnd(1, 3) === 1);
    if (calm.every(Boolean)) calm[rnd(0, total - 1)] = false;
    const themes = sample(LISTS.map((l) => l.name), total);
    let n = 0;
    next();
    function next() {
      if (n >= total) return ctx.finish();
      // Step 4: all things from one list, so the new one is a stranger among its own kind.
      const from = state.level > 3 ? LISTS.find((l) => l.name === themes[n]).groups.flatMap((g) => g.items) : THINGS;
      const items = sample(from, count + 1), spare = items.pop(), was = pick(items), fresh = calm[n] ? null : spare;
      const swapped = items.map((w) => (fresh && w === was ? fresh : w));
      let after = swapped;
      while (move && after.every((w, i) => w === swapped[i])) after = shuffle(swapped);
      let phase = 'look', chosen = null, tried = [];
      draw();
      function choose(w) { chosen = w; if (w === (fresh || 'none')) phase = 'done'; else { tried.push(w); phase = 'miss'; } draw(); }
      function draw() {
        const done = phase === 'done', miss = phase === 'miss', ok = chosen === (fresh || 'none');
        const list = phase === 'look' ? items : after;
        show(
          ctx.head(phase === 'look' ? 'Запомните предметы.' : 'Что здесь новое?'),
          counter(n, total, 'Полка'),
          el('div', { class: 'shelf' + (phase === 'look' ? ' look' : '') }, list.map((w) => (phase === 'look'
            ? el('div', { class: 'thing' }, thing(w), el('span', {}, w.t))
            : el('button', {
              class: 'cell thing' + (done && w === fresh ? ' hit' : '') + (tried.includes(w) ? ' nope' : ''), disabled: done || tried.includes(w),
              onclick: () => choose(w),
            }, thing(w), el('span', {}, w.t))))),
          phase === 'look' ? hintLine(n === 0 && 'Не спешите. Потом один предмет заменят другим.')
            : miss ? feedback(false, chosen === 'none' ? 'Не совсем. Новое есть.' : 'Не совсем. Это уже было.')
            : done && !fresh ? (ok ? feedback : (_, ...t) => solution(...t))(true, ok ? 'Верно.' : 'Ничего нового нет.', 'Предметы те же, поменялись только места.')
              : done ? (ok ? feedback : (_, ...t) => solution(...t))(true, ok ? 'Верно.' : 'Новое — ' + fresh.t + '.', 'Раньше вместо этого было: ' + was.t + '.')
              : hintLine('Нажмите на новый предмет.' + (move ? ' Места тоже поменялись.' : '')),
          el('div', { class: 'spacer' }),
          phase === 'look' ? el('button', { class: 'btn primary', onclick: () => { phase = 'find'; draw(); } }, 'Искать новое')
            : done ? el('button', { class: 'btn primary', onclick: () => { n++; next(); } }, 'Дальше')
              : [
                miss ? el('button', { class: 'btn low', onclick: () => { chosen = null; phase = 'done'; draw(); } }, 'Показать ответ') : null,
                move && !tried.includes('none') ? el('button', { class: 'btn', onclick: () => choose('none') }, 'Ничего нового нет') : null,
              ],
        );
      }
    }
  },
});

/* ---------- differences ---------- */

// Small drawings around the point 0, 0, about 50 units wide. n is a number that can be counted, or a side.
const INK = '#0B1A30';
const ring = (n, r, fn) => Array.from({ length: n }, (_, i) => fn(r * Math.sin(2 * Math.PI * i / n), -r * Math.cos(2 * Math.PI * i / n), 360 * i / n)).join('');
const rows = (n, fn) => Array.from({ length: n }, (_, i) => fn(i, n)).join('');
const D = {
  sun: (n) => ring(n, 21, (x, y, a) => '<rect x="-2.500" y="-6" width="5" height="12" rx="2.500" fill="#F2A900" transform="translate(' + x + ' ' + y + ') rotate(' + a + ')"/>') + '<circle r="12" fill="#FFC828" stroke="' + INK + '" stroke-width="2"/>',
  cloud: () => '<path d="M-26 10C-34 10 -34 -4 -23 -4C-22 -16 -5 -18 0 -9C8 -16 21 -9 19 0C31 0 31 11 21 11Z" fill="#fff" stroke="' + INK + '" stroke-width="2"/>',
  bird: () => '<path d="M-22 -2C-14 -16 6 -14 12 -4L24 -8L18 4C12 14 -12 14 -22 -2Z" fill="#E1503C" stroke="' + INK + '" stroke-width="2"/><path d="M-6 -2C0 -14 10 -14 12 -6C8 2 0 4 -6 -2Z" fill="#8A0F32"/><circle cx="-13" cy="-3" r="2.200" fill="#fff"/>',
  house: (n) => '<path d="M-32 -8L0 -36L32 -8Z" fill="#E1503C" stroke="' + INK + '" stroke-width="2.500" stroke-linejoin="round"/><rect x="-26" y="-8" width="52" height="42" fill="#FFE3A8" stroke="' + INK + '" stroke-width="2.500"/><rect x="4" y="8" width="14" height="26" fill="#7A3F12"/>' + (n === 'round' ? '<circle cx="-11" cy="12" r="9" fill="#7DB8FF" stroke="' + INK + '" stroke-width="2"/>' : '<rect x="-20" y="3" width="18" height="18" fill="#7DB8FF" stroke="' + INK + '" stroke-width="2"/><path d="M-11 3V21M-20 12H-2" stroke="' + INK + '" stroke-width="2"/>'),
  tree: (n) => '<rect x="-5" y="10" width="10" height="28" fill="#8A5A2B" stroke="' + INK + '" stroke-width="2"/><path d="M0 -36C24 -36 34 -14 24 2C18 18 -18 18 -24 2C-34 -14 -24 -36 0 -36Z" fill="#4DB861" stroke="' + INK + '" stroke-width="2.500"/>' + [[-13, -14], [10, -18], [0, 2], [16, -2], [-15, 4], [-2, -26]].slice(0, n).map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="5" fill="#E11D48" stroke="' + INK + '" stroke-width="1.500"/>').join(''),
  flower: (n, color) => '<path d="M0 6V28M0 20C8 20 12 14 12 10C4 10 0 14 0 20" fill="#4DB861" stroke="#1E9A47" stroke-width="3.500"/>' + ring(n, 11, (x, y, a) => '<ellipse rx="' + (n > 6 ? 4.6 : 6) + '" ry="8" fill="' + color + '" stroke="' + INK + '" stroke-width="1.500" transform="translate(' + x + ' ' + (y - 2) + ') rotate(' + a + ')"/>') + '<circle cy="-2" r="6" fill="#FFC828" stroke="' + INK + '" stroke-width="1.500"/>',
  mushroom: (n) => '<path d="M-7 0H7L9 22H-9Z" fill="#F7E7CB" stroke="' + INK + '" stroke-width="2"/><path d="M-24 2C-22 -26 22 -26 24 2Z" fill="#E23B3B" stroke="' + INK + '" stroke-width="2"/>' + [[-11, -6], [1, -13], [12, -6], [1, -3]].slice(0, n).map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="3.600" fill="#fff"/>').join(''),
  can: () => '<path d="M-14 -8H12V20H-14Z" fill="#2F72F0" stroke="' + INK + '" stroke-width="2"/><path d="M12 10L28 -10" stroke="' + INK + '" stroke-width="7"/><path d="M12 10L28 -10" stroke="#2F72F0" stroke-width="3.500"/><path d="M-14 14C-32 12 -28 -10 -12 -6" fill="none" stroke="' + INK + '" stroke-width="3.500"/>',
  butterfly: () => '<path d="M0 -2C-8 -22 -26 -18 -22 -4C-20 4 -8 4 0 2C-10 8 -12 20 -4 18C0 16 0 10 0 2ZM0 -2C8 -22 26 -18 22 -4C20 4 8 4 0 2C10 8 12 20 4 18C0 16 0 10 0 2Z" fill="#9A63F2" stroke="' + INK + '" stroke-width="2"/><path d="M0 -6V14" stroke="' + INK + '" stroke-width="3.500" stroke-linecap="round"/>',
  basket: (n) => '<path d="M-20 -4C-16 -30 16 -30 20 -4" fill="none" stroke="#7A3F12" stroke-width="4"/>' + rows(n, (i) => '<circle cx="' + ((i - (n - 1) / 2) * 11) + '" cy="-6" r="6.500" fill="#E11D48" stroke="' + INK + '" stroke-width="1.500"/>') + '<path d="M-24 -4H24L18 20H-18Z" fill="#D99A4E" stroke="' + INK + '" stroke-width="2"/>',

  clock: (n) => '<circle r="24" fill="#fff" stroke="' + INK + '" stroke-width="3.500"/>' + ring(12, 18, (x, y) => '<circle cx="' + x + '" cy="' + y + '" r="1.500" fill="' + INK + '"/>') + '<path d="M0 0V-15" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/><path d="M0 0V-10" stroke="#E11D48" stroke-width="4" stroke-linecap="round" transform="rotate(' + n * 30 + ')"/>',
  lamp: () => '<path d="M0 -36V-20" stroke="' + INK + '" stroke-width="3"/><path d="M-10 -20H10L22 4H-22Z" fill="#FFC828" stroke="' + INK + '" stroke-width="2.500"/><path d="M-7 4A7 7 0 0 0 7 4Z" fill="#fff" stroke="' + INK + '" stroke-width="2"/>',
  window: (n) => '<rect x="-30" y="-28" width="60" height="56" fill="#BFE0FF" stroke="' + INK + '" stroke-width="3"/>' + (n === 'cross' ? '<path d="M0 -28V28M-30 0H30" stroke="' + INK + '" stroke-width="3"/>' : '<path d="M0 -28V28" stroke="' + INK + '" stroke-width="3"/>'),
  cup: (n) => '<path d="M14 -4C28 -8 28 14 12 10" fill="none" stroke="' + INK + '" stroke-width="3.500"/><path d="M-16 -10H16L12 18H-12Z" fill="#fff" stroke="' + INK + '" stroke-width="2.500"/>' + rows(n, (i) => '<path d="M-13 ' + (-2 + i * 7) + 'H13" stroke="#E11D48" stroke-width="3.500"/>'),
  kettle: () => '<path d="M-18 -6C-22 20 22 20 18 -6C12 -16 -12 -16 -18 -6Z" fill="#35A98B" stroke="' + INK + '" stroke-width="2.500"/><path d="M16 4L30 -8" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/><path d="M-14 -12C-14 -30 14 -30 14 -12" fill="none" stroke="' + INK + '" stroke-width="3.500"/><circle cy="-14" r="3.500" fill="' + INK + '"/>',
  jar: (n) => '<rect x="-15" y="-14" width="30" height="34" rx="6" fill="#E8F5FF" stroke="' + INK + '" stroke-width="2.500"/><rect x="-13" y="-22" width="26" height="9" fill="#7A3F12" stroke="' + INK + '" stroke-width="2"/>' + [[-6, 12], [7, 12], [0, 2], [-8, -4], [8, -4]].slice(0, n).map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="5.200" fill="#D99A4E" stroke="' + INK + '" stroke-width="1.500"/>').join(''),
  cake: (n) => rows(n, (i) => { const x = (i - (n - 1) / 2) * 9; return '<path d="M' + x + ' -4V-15" stroke="#2F72F0" stroke-width="4"/><circle cx="' + x + '" cy="-18" r="3" fill="#F2A900"/>'; }) + '<path d="M-24 -4H24V18H-24Z" fill="#FFD0DC" stroke="' + INK + '" stroke-width="2.500"/><path d="M-24 7H24" stroke="#C22747" stroke-width="4"/>',
  pear: () => '<path d="M0 -16C10 -16 8 -4 12 2C20 14 10 22 0 22S-20 14 -12 2C-8 -4 -10 -16 0 -16Z" fill="#B7D84B" stroke="' + INK + '" stroke-width="2"/><path d="M0 -16C0 -22 4 -26 8 -26" fill="none" stroke="#7A3F12" stroke-width="3.500"/><path d="M2 -20C-6 -28 -14 -22 -14 -18C-8 -14 0 -16 2 -20Z" fill="#4DB861" stroke="' + INK + '" stroke-width="1.500"/>',
  apple: () => '<path d="M0 -10C10 -18 22 -10 20 4C18 18 8 24 0 20C-8 24 -18 18 -20 4C-22 -10 -10 -18 0 -10Z" fill="#E11D48" stroke="' + INK + '" stroke-width="2"/><path d="M0 -10V-20" stroke="#7A3F12" stroke-width="3.500"/><path d="M1 -16C8 -26 18 -22 18 -18C12 -12 4 -12 1 -16Z" fill="#4DB861" stroke="' + INK + '" stroke-width="1.500"/>',
  vase: (n) => '<path d="M0 0V-22M0 -4L-10 -20M0 -4L10 -20" stroke="#1E9A47" stroke-width="3"/>' + [[0, -25], [-12, -21], [12, -21]].slice(0, n).map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="6.500" fill="#9A63F2" stroke="' + INK + '" stroke-width="1.500"/>').join('') + '<path d="M-8 -4H8C6 4 14 8 12 18C10 24 -10 24 -12 18C-14 8 -6 4 -8 -4Z" fill="#7DB8FF" stroke="' + INK + '" stroke-width="2.500"/>',
  plate: (n) => '<ellipse rx="26" ry="20" fill="#fff" stroke="' + INK + '" stroke-width="2.500"/><ellipse rx="16" ry="12" fill="none" stroke="#2F72F0" stroke-width="2.500"/>' + (n === 'dot' ? '<circle r="5" fill="#2F72F0"/>' : ''),

  boat: () => '<path d="M-28 10H28L18 26H-18Z" fill="#E1503C" stroke="' + INK + '" stroke-width="2.500"/><path d="M0 10V-34" stroke="' + INK + '" stroke-width="3"/><path d="M4 -30L26 4H4Z" fill="#fff" stroke="' + INK + '" stroke-width="2"/>',
  tower: (n) => '<path d="M-10 -18H10L16 36H-16Z" fill="#fff" stroke="' + INK + '" stroke-width="2.500"/>' + rows(n, (i) => { const y = -10 + i * 15, w = 11 + (y + 18) / 9; return '<path d="M' + -w + ' ' + y + 'H' + w + 'L' + (w + 0.8) + ' ' + (y + 7) + 'H' + (-w - 0.8) + 'Z" fill="#E11D48"/>'; }) + '<rect x="-9" y="-31" width="18" height="13" fill="#FFC828" stroke="' + INK + '" stroke-width="2.500"/><path d="M-12 -31L0 -41L12 -31Z" fill="#E11D48" stroke="' + INK + '" stroke-width="2"/>',
  fish: () => '<path d="M-22 0C-14 -14 6 -14 14 0L26 -10V10L14 0C6 14 -14 14 -22 0Z" fill="#FF9A2E" stroke="' + INK + '" stroke-width="2"/><circle cx="-12" cy="-2" r="2.400" fill="' + INK + '"/>',
  gull: () => '<path d="M-24 -4C-16 -16 -6 -10 0 0C6 -10 16 -16 24 -4C14 -8 8 -2 2 8H-2C-8 -2 -14 -8 -24 -4Z" fill="#fff" stroke="' + INK + '" stroke-width="2"/>',
  umbrella: (n) => '<path d="M0 -22V30" stroke="#7A3F12" stroke-width="4"/><path d="M-30 0C-28 -34 28 -34 30 0Z" fill="#FFC828" stroke="' + INK + '" stroke-width="2.500"/>' + (n === 3 ? '<path d="M-10 0C-10 -16 -4 -26 0 -26C4 -26 10 -16 10 0Z" fill="#2F72F0" stroke="' + INK + '" stroke-width="2"/>' : ''),
  ball: (n) => '<circle r="17" fill="#fff" stroke="' + INK + '" stroke-width="2.500"/>' + (n === 'cross' ? '<path d="M0 -17V17M-17 0H17" stroke="#E11D48" stroke-width="7"/>' : '<path d="M-17 0H17" stroke="#E11D48" stroke-width="9"/>') + '<circle r="17" fill="none" stroke="' + INK + '" stroke-width="2.500"/>',
  star: (n) => { const p = []; for (let i = 0; i < 2 * n; i++) { const r = i % 2 ? 9 : 22, a = Math.PI * i / n; p.push((r * Math.sin(a)).toFixed(1) + ' ' + (-r * Math.cos(a)).toFixed(1)); } return '<path d="M' + p.join('L') + 'Z" fill="#FF7A4D" stroke="' + INK + '" stroke-width="2.500" stroke-linejoin="round"/>'; },
  bucket: () => '<path d="M-15 -8C-15 -28 15 -28 15 -8" fill="none" stroke="' + INK + '" stroke-width="3"/><path d="M-18 -8H18L13 20H-13Z" fill="#35A98B" stroke="' + INK + '" stroke-width="2.500"/>',
  shell: (n) => '<path d="M0 16L-22 -4C-18 -20 18 -20 22 -4Z" fill="#FFC9D6" stroke="' + INK + '" stroke-width="2.500" stroke-linejoin="round"/>' + rows(n, (i) => '<path d="M0 14L' + ((i - (n - 1) / 2) * 28 / n) + ' -13" stroke="#C22747" stroke-width="2.500"/>'),
};

// x, y, name, count or kind, and the fine change: another count, 'flip' or 'small'. swap: what may stand here instead. k: scale.
const SCENES = [
  {
    name: 'Сад', back: '<rect width="320" height="200" fill="#CBE5FF"/><path d="M0 104C70 88 250 88 320 104V200H0Z" fill="#A6DC8E"/>',
    items: [
      [32, 32, 'sun', 10, 6, 'cloud'], [104, 30, 'cloud', 0, 'small', 'sun'], [180, 34, 'bird', 0, 'flip', 'butterfly'], [286, 40, 'butterfly', 0, 'small', 'bird'],
      [236, 88, 'house', 'square', 'round', null, 1.05], [54, 100, 'tree', 5, 3, null, 1.05], [146, 100, 'basket', 4, 2, 'mushroom'], [28, 164, 'flower', 5, 9, 'mushroom', 1, '#F5487F'],
      [92, 166, 'mushroom', 4, 1, 'flower'], [152, 164, 'can', 0, 'flip', 'basket'], [212, 164, 'flower', 9, 5, 'mushroom', 1, '#9A63F2'], [284, 158, 'flower', 6, 'small', 'can', 1, '#FF8A24'],
    ],
  },
  {
    name: 'Кухня', back: '<rect width="320" height="200" fill="#FFF0D2"/><rect y="150" width="320" height="50" fill="#D9A066"/><rect y="146" width="320" height="6" fill="#8A5A2B"/><rect x="150" y="82" width="162" height="7" fill="#8A5A2B"/>',
    items: [
      [44, 48, 'window', 'cross', 'one', null, 1.1], [118, 38, 'clock', 3, 8, 'plate', 1], [186, 60, 'jar', 5, 2, 'cup', 0.95], [236, 62, 'cup', 2, 1, 'jar', 0.95], [288, 58, 'vase', 3, 1, 'jar', 1],
      [116, 104, 'lamp', 0, 'small', null, 0.95], [32, 132, 'kettle', 0, 'flip', 'cake'], [88, 164, 'plate', 'dot', 'none', 'apple'], [148, 168, 'pear', 0, 'flip', 'apple'], [206, 130, 'cake', 4, 2, 'kettle'], [262, 164, 'apple', 0, 'flip', 'pear'],
    ],
  },
  {
    name: 'Море', back: '<rect width="320" height="200" fill="#D3EBFF"/><rect y="70" width="320" height="66" fill="#5BA8F0"/><path d="M0 132C80 122 240 142 320 130V200H0Z" fill="#F6DFA4"/>',
    items: [
      [34, 32, 'sun', 10, 6, 'cloud'], [102, 30, 'cloud', 0, 'small', 'gull'], [168, 34, 'gull', 0, 'small', 'cloud'], [274, 62, 'tower', 3, 1, null, 1.05], [212, 84, 'boat', 0, 'flip', null, 0.95],
      [46, 100, 'fish', 0, 'flip', 'gull'], [128, 98, 'fish', 0, 'small', 'gull'], [40, 160, 'umbrella', 3, 1, null, 1], [104, 164, 'ball', 'cross', 'line', 'bucket'], [160, 168, 'star', 5, 8, 'shell'], [222, 160, 'bucket', 0, 'small', 'ball'], [284, 162, 'shell', 5, 2, 'star'],
    ],
  },
];

// Painted scenes: one place three times, whole, without some things (-gone) and with others in their place (-other).
// A difference is a piece of the second or third picture laid over the first, so everything else is the same to the pixel.
// box: where the thing is, before and after; gone, other: the piece to lay over, with its shadow; blur: a softer edge where a glow fades into the sky. Units: 320 × 180.
const PAINTED = [
  {
    name: 'Садовый стол', file: 'garden-table', apart: [['apple', 'gloves']],   // these two lie too close to be told apart
    things: {
      bird: { box: [24, 107, 39, 31], gone: '14,104 68,104 68,134 58,141 14,141', other: '14,104 71,104 71,119 65,121 64,137 14,141' },
      shears: { box: [102, 125, 53, 22], other: '99,132 128,121 159,121 159,131 118,150 99,146', gone: '99,132 128,122 158,122 158,130 118,150 99,146' },
      apple: { box: [202, 100, 24, 26], other: '196,109 204,104 208,97 228,97 228,109 222.500,126.500 218,128 210,127 203,125.500 195.500,123 195.500,115', gone: '196,109 204,105 209,100 227,99 227,109 222.500,126.500 218,128 210,127 203,125.500 195.500,123 195.500,115' },
      gloves: { box: [174, 123, 65, 40], gone: '165,131 184,128 185,123 191,122.500 203,126 210,127.500 215,130.500 240,132.500 240,146 235,153 230,161 222,165 210,163 200,149 172,149 165,142', other: '165,131 184,128 185,123 191,122.500 203,126 210,127.500 215,130.500 240,132.500 240,146 235,153 230,161 222,165 210,163 200,149 172,149 165,142' },
      sun: { box: [230, 1.5, 23, 23], gone: '214,-20 269,-20 269,36 214,36', blur: 5 },
      house: { box: [282, 5, 25, 47], gone: '278,2 311,2 311,24 300,55 288,55 278,24' },
      flowers: { box: [217, 54, 50, 63], other: '214,50 271,50 271,68 262,74 261,84 254,88 250,112 246,117 230,117 229,88 214,84' },
      plant: { box: [265, 70, 47, 32], other: '262,76 268,70 280,67 315,67 315,98 303,102 274,102 262,98' },
      hat: { box: [247, 114, 57, 26], other: '245,112 252,112 270,118 290,113 299,113 308,137 300,142 274,143 268,136 245,128' },
    },
  },
];
// SCENE_DATA holds the pictures in the one-file build.
const sceneFile = (n) => (window.SCENE_DATA && window.SCENE_DATA[n]) || 'scenes/' + n + '.webp';

// how: thing -> 'gone' or 'other'.
function paintedArt(scene, how) {
  const img = (n, more) => '<image href="' + sceneFile(n) + '" width="320" height="180"' + (more || '') + '/>';
  return img(scene.file) + ['gone', 'other'].map((kind) => {
    const ids = Object.keys(how).filter((id) => how[id] === kind);
    if (!ids.length) return '';
    return '<defs><mask id="scene-' + kind + '" maskUnits="userSpaceOnUse" x="0" y="0" width="320" height="180">'
      + ids.map((id) => '<polygon points="' + scene.things[id][kind] + '" fill="#fff" style="filter: blur(' + (scene.things[id].blur || 0.5) + 'px)"/>').join('') + '</mask></defs>'
      + img(scene.file + '-' + kind, ' mask="url(#scene-' + kind + ')"');
  }).join('');
}

function sceneArt(scene, how) {
  return scene.back + scene.items.map(([x, y, name, n, fine, swap, k, color], i) => {
    const change = how[i];
    if (change === 'none') return '';
    let what = name, count = n, move = '';
    if (change === 'swap') { what = swap; count = { flower: 5, mushroom: 3, basket: 4, sun: 10, jar: 4, cup: 2, cake: 3, plate: 'dot', star: 5, shell: 4, ball: 'cross' }[swap] || 0; }
    if (change === 'fine') { if (fine === 'flip') move = ' scale(-1 1)'; else if (fine === 'small') move = ' scale(0.62)'; else count = fine; }
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (k || 1) + ')' + move + '">' + D[what](count, color || '#F5487F') + '</g>';
  }).join('');
}

register({
  id: 'differences', domain: 'Внимание', title: 'Найдите отличия', isNew: true,
  intro: 'Две картинки почти одинаковые. Найдите, чем они отличаются.',
  run(ctx) {
    const count = byLevel(3, 5, 5, 7), painted = state.level < 3 ? PAINTED[0] : null, H = painted ? 180 : 200;
    const how = {}, spots = {};   // spots: [x, y, w, h] of everything that can be tapped
    let art;
    if (painted) {
      // Easy: things are gone. Usual: gone or another thing stands there, both kinds every time.
      const all = Object.keys(painted.things), ids = state.level === 1 ? all.filter((id) => painted.things[id].gone) : all;
      let mine;
      do mine = freshSome('scene-' + painted.file, ids, count); while (painted.apart.some((two) => two.every((id) => mine.includes(id))));
      const swaps = state.level === 1 ? [] : mine.filter((id) => painted.things[id].other);
      // About two are gone, the rest are swapped.
      const free = shuffle(swaps.filter((id) => painted.things[id].gone)), lost = free.slice(0, Math.max(0, 2 - (mine.length - swaps.length)));
      mine.forEach((id) => { how[id] = swaps.includes(id) && !lost.includes(id) ? 'other' : 'gone'; });
      all.forEach((id) => { spots[id] = painted.things[id].box; });
      art = (k) => paintedArt(painted, k ? how : {});
    } else {
      const name = fresh('scene', SCENES.map((x) => x.name)), scene = SCENES.find((s) => s.name === name);
      sample(scene.items.map((_, i) => i), count).forEach((i) => {
        how[i] = 'fine';
      });
      scene.items.forEach(([x, y], i) => { spots[i] = [x - 25, y - 25, 50, 50]; });
      art = (k) => sceneArt(scene, k ? how : {});
    }
    const found = new Set();
    let lit = null, msg = null, solved = false;
    // Drawn once: only the rings change, so the pictures never blink.
    const views = ['Первая картинка', 'Вторая картинка'].map((label, k) => {
      const p = picture('scene' + (painted ? ' painted' : ''), 320, H, art(k) + '<g class="rings"></g>', label);
      p.addEventListener('click', tap);
      return p;
    });
    draw();

    function tap(e) {
      if (found.size === count) return;
      const r = e.currentTarget.querySelector('svg').getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width * 320, y = (e.clientY - r.top) / r.height * H;
      const far = ([a, b, w, h]) => Math.hypot(Math.max(a - x, 0, x - a - w), Math.max(b - y, 0, y - b - h));
      // A finger is wide: a difference that is still hidden wins over its neighbors.
      const rank = (id) => far(spots[id]) + (how[id] && !found.has(id) ? 0 : 6);
      const id = Object.keys(spots).filter((k) => far(spots[k]) < 15).sort((p, q) => rank(p) - rank(q))[0];
      if (id && how[id] && !found.has(id)) { found.add(id); msg = null; lit = null; Sound.verdict('good'); }
      else msg = note(id && how[id] ? 'Это отличие уже найдено.' : 'Здесь всё одинаково.');
      draw();
    }
    function hint() {
      lit = Object.keys(how).find((i) => !found.has(i));
      msg = clueBox('Сравните это место на двух картинках.');
      draw();
    }
    function ring(id, look, pad) {
      const [x, y, w, h] = spots[id], top = Math.max(3, y - pad), left = Math.max(3, x - pad), wide = Math.min(317, x + w + pad) - left, high = Math.min(H - 3, y + h + pad) - top;
      return '<rect x="' + left + '" y="' + top + '" width="' + wide + '" height="' + high + '" rx="' + Math.min(wide, high) / 2 + '" fill="none" ' + look + '/>';
    }
    function marks() {
      return [...found].map((id) => ring(id, 'stroke="#fff" stroke-width="8"', 6) + ring(id, 'stroke="#059669" stroke-width="4.500"', 6)).join('')
      + (lit === null ? '' : ring(lit, 'stroke="#fff" stroke-width="8"', 9) + ring(lit, 'stroke="#005BFF" stroke-width="4.500" stroke-dasharray="9 8"', 9));
    }
    function draw() {
      const done = found.size === count;
      views.forEach((p) => { p.querySelector('.rings').innerHTML = marks(); });
      show(
        ctx.head('Найдите отличия: ' + count + '.', done ? null : { hint, solve: () => { Object.keys(how).forEach((i) => found.add(i)); solved = true; msg = lit = null; draw(); } }),
        el('p', { class: 'hint counter' }, el('span', {}, 'Найдено ' + found.size + ' из ' + count),
          el('span', { class: 'pips', 'aria-hidden': 'true' }, Array.from({ length: count }, (_, k) => el('span', { class: k < found.size ? 'done' : null })))),
        el('div', { class: 'scenes' }, views),
        done ? (solved ? solution('Все отличия обведены.') : feedback(true, 'Все отличия найдены.')) : msg || el('p', { class: 'hint' }, 'Нажимайте на любую из двух картинок.'),
        el('div', { class: 'spacer' }),
        done ? el('button', { class: 'btn primary', onclick: () => ctx.finish() }, 'Дальше') : null,
      );
    }
  },
});
