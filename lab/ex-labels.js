'use strict';

/* Внимание: a word says one thing, the picture shows another. Find the cards where they do not agree.
   No timer: the conflict itself makes one stop and think. */

const INKS = { 'красный': ['#C81E3A', '#fff'], 'синий': ['#0B52DB', '#fff'], 'жёлтый': ['#FFCB2E', '#0B1A30'], 'чёрный': ['#10131A', '#fff'] };
const FORMS = {
  // Around zero, 100 high. A rhombus and an oval are gone: a square is a rhombus too.
  'круг': '<circle r="50"/>', 'квадрат': '<rect x="-47" y="-47" width="94" height="94" rx="5"/>',
  'звезда': '<path d="M0 -52L14.500 -17L52 -14L23.500 10L32.500 47L0 27L-32.500 47L-23.500 10L-52 -14L-14.500 -17Z"/>',
  'сердце': '<path d="M0 48C-34 22 -52 2 -52 -20C-52 -38 -39 -48 -26 -48C-14 -48 -5 -41 0 -30C5 -41 14 -48 26 -48C39 -48 52 -38 52 -20C52 2 34 22 0 48Z"/>',
};
const WAYS = { 'вверх': 0, 'вправо': 90, 'вниз': 180, 'влево': 270 };
const AMOUNTS = { 'два': 2, 'три': 3, 'четыре': 4, 'пять': 5, 'шесть': 6 };

// A word on the color itself, or a figure with its words below.
function colorCard(ink, word) {
  return picture('lab', 120, 90, '<rect x="1" y="2" width="118" height="86" rx="8" fill="' + INKS[ink][0] + '"/><text x="60" y="53" fill="' + INKS[ink][1] + '">' + word + '</text>');
}
// The color agrees with the figure: жёлтый круг, жёлтая звезда, жёлтое сердце.
const ENDS = { 'звезда': ['ая', 'яя'], 'сердце': ['ое', 'ее'] };
function agree(ink, form) {
  const e = ENDS[form];
  return e ? ink.slice(0, -2) + e[ink.endsWith('ий') ? 1 : 0] : ink;
}
function labelCard(form, ink, words) {
  const two = words.length > 1;
  return picture('lab', 120, 90, '<g fill="' + INKS[ink][0] + '" transform="translate(60 ' + (two ? 22 : 31) + ') scale(' + (two ? 0.42 : 0.58) + ')">' + FORMS[form] + '</g>' + words.map((w, i) => '<text x="60" y="' + (two ? [64, 86][i] : 84) + '" fill="#0B1A30">' + w + '</text>').join(''));
}
const other = (list, not) => pick(list.filter((x) => x !== not));

// Each kind gives a card: true when the word is right.
const CONFLICTS = {
  color(right) { const ink = pick(Object.keys(INKS)), word = right ? ink : other(Object.keys(INKS), ink); return { art: colorCard(ink, word), say: 'цвет ' + ink + ', написано: ' + word }; },
  form(right) { const f = pick(Object.keys(FORMS)), word = right ? f : other(Object.keys(FORMS), f); return { art: labelCard(f, 'синий', [word]), say: f + ', написано: ' + word }; },
  both(right) {
    const ink = pick(Object.keys(INKS)), f = pick(Object.keys(FORMS)), bad = right ? 0 : rnd(1, 2);
    const words = [bad === 1 ? other(Object.keys(INKS), ink) : ink, bad === 2 ? other(Object.keys(FORMS), f) : f];
    words[0] = agree(words[0], words[1]);
    return { art: labelCard(f, ink, words), say: agree(ink, f) + ' ' + f + ', написано: ' + words.join(' ') };
  },
  way(right) {
    const w = pick(Object.keys(WAYS)), word = right ? w : other(Object.keys(WAYS), w);
    return { art: picture('lab', 120, 90, '<path d="M60 2L86 32H70V62H50V32H34Z" fill="#0B52DB" transform="rotate(' + WAYS[w] + ' 60 32)"/><text x="60" y="86" fill="#0B1A30">' + word + '</text>'), say: 'стрелка ' + w + ', написано: ' + word };
  },
  amount(right) {
    const w = pick(Object.keys(AMOUNTS)), n = AMOUNTS[w], word = right ? w : pick(Object.keys(AMOUNTS).filter((x) => Math.abs(AMOUNTS[x] - n) > 0 && Math.abs(AMOUNTS[x] - n) < 3));
    const top = Math.ceil(n / 2), at = Array.from({ length: n }, (_, i) => (i < top ? [i - (top - 1) / 2, 14] : [i - top - (n - top - 1) / 2, 46]));
    return { art: picture('lab', 120, 90, '<g fill="#0B52DB">' + at.map(([x, y]) => '<circle cx="' + (60 + x * 32) + '" cy="' + y + '" r="12"/>').join('') + '</g><text x="60" y="86" fill="#0B1A30">' + word + '</text>'), say: n + ', написано: ' + word };
  },
};

// Rounds of one exercise. flip: now tap the cards where the word is right.
function labelRounds() {
  const kinds = [fresh('labels', ['color', 'form', 'way', 'amount'])];
  while (kinds.length < 3) kinds.push(fresh('labels', ['color', 'form', 'way', 'amount']));
  if (state.level === 1) return kinds.map((kind) => ({ kind, size: 9 }));
  if (state.level === 2) return [{ kind: kinds[0], size: 12 }, { kind: kinds[1], size: 12 }, { kind: kinds[1], size: 12, flip: true }, { kind: kinds[2], size: 12, flip: true }];
  return [{ kind: 'both', size: 12 }, { kind: 'both', size: 12 }, { kind: 'both', size: 12, flip: true }];
}

register({
  id: 'labels', domain: 'Внимание', title: 'Верно ли подписано', isNew: true,
  intro: 'Найдите карточки, где слово не подходит к рисунку.',
  run(ctx) {
    const rounds = labelRounds();
    let n = 0;
    next();

    function next() {
      if (n >= rounds.length) return ctx.finish();
      const r = rounds[n];
      if (r.flip && !rounds[n - 1].flip) return readScreen(ctx, 'Теперь наоборот', el('p', { class: 'rule' }, 'Нажимайте на карточки, где всё подписано верно.'), 'Понятно', null, play);
      play();
    }
    function play() {
      const r = rounds[n], wrong = rnd(Math.round(r.size / 3), Math.round(r.size / 2)), seen = [];
      const cards = shuffle(Array.from({ length: r.size }, (_, i) => i >= wrong)).map((right) => {
        let card, tries = 0;
        do { card = CONFLICTS[r.kind](right); } while (seen.filter((s) => s === card.say).length > (tries++ > 30 ? 9 : 0));
        seen.push(card.say);
        return Object.assign(card, { target: right === !!r.flip });
      });
      const picked = new Set();
      let checked = false, solved = false, clue = null;
      draw();

      function hint() {
        const k = cards.findIndex((c, i) => c.target !== picked.has(i));
        if (k === -1) return;
        clue = clueBox(picked.has(k) ? 'С этой карточки отметку надо снять.' : 'Проверьте эту карточку.');
        draw();
        Motion.lift([app.querySelectorAll('.labels .cell')[k]]);
      }
      function draw() {
        const missed = cards.filter((c, i) => c.target && !picked.has(i)).length, extra = [...picked].filter((i) => !cards[i].target).length, ok = !missed && !extra, miss = checked && !ok && !solved;
        show(
          ctx.head(r.flip ? 'Где подписано верно?' : 'Где подписано неверно?', checked ? null : { hint: ok ? null : hint, solve: () => { solved = checked = true; draw(); } }),
          counter(n, rounds.length, 'Поле'),
          el('div', { class: 'labels' }, cards.map((c, k) => {
            const on = picked.has(k);
            const look = !checked ? (on ? ' picked' : '') : c.target ? (solved || on ? ' hit' : '') : on && !solved ? ' nope' : '';
            return el('button', {
              class: 'cell' + look, disabled: checked, 'aria-label': c.say, 'aria-pressed': String(on),
              onclick: () => { if (on) picked.delete(k); else picked.add(k); clue = null; draw(); },
            }, c.art, (checked && !miss ? look.trim() === 'hit' : on) ? el('span', { class: 'tick' }, glyph('check')) : null);
          })),
          checked
            ? (solved ? solution('Отмечены все нужные карточки.') : feedback(ok, ok ? 'Верно. Все найдены.' : 'Не совсем. ' + missTail(missed, extra)))
            : clue || hintLine(n === 0 && !picked.size && 'Нажмите на все такие карточки.'),
          el('div', { class: 'spacer' }),
          miss ? fixRow(() => { checked = false; clue = null; [...picked].forEach((i) => { if (!cards[i].target) picked.delete(i); }); draw(); }, () => { solved = true; draw(); }) : checked
            ? el('button', { class: 'btn primary', onclick: () => { n++; next(); } }, 'Дальше')
            : el('button', { class: 'btn primary', disabled: !picked.size, onclick: () => { checked = true; draw(); } }, 'Проверить'),
        );
      }
    }
  },
});
