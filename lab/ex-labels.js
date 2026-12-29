'use strict';

/* Внимание: a word says one thing, the picture shows another. Find the cards where they do not agree.
   No timer: the conflict itself makes one stop and think. */

// The main tone, the letters on it, then the light and the deep tone of the same color for the volume.
const INKS = {
  'красный': ['#D61F3C', '#fff', '#FF7A86', '#A30A2A'], 'синий': ['#0B52DB', '#fff', '#5E9BFF', '#0634A0'],
  'жёлтый': ['#FFC61F', '#0B1A30', '#FFE98A', '#EE9A00'], 'чёрный': ['#22262F', '#fff', '#6A7182', '#07090D'],
};
// Around zero, about 100 high, with round corners. A rhombus and an oval are gone: a square is a rhombus too.
const FORMS = {
  'круг': 'M0 -50A50 50 0 1 1 -0.01 -50Z',
  'квадрат': 'M-28 -47H28Q47 -47 47 -28V28Q47 47 28 47H-28Q-47 47 -47 28V-28Q-47 -47 -28 -47Z',
  'звезда': 'M-7.5 -46.500Q0 -59 7.5 -46.500L17.500 -26Q19.500 -22 24 -21.500L46 -18.500Q60 -16 50 -5.500L34 10.500Q31 13.500 31.500 18L35 40.500Q37 54.500 24.500 48.500L4.500 38Q0 36 -4.500 38L-24.500 48.500Q-37 54.500 -35 40.500L-31.500 18Q-31 13.500 -34 10.500L-50 -5.500Q-60 -16 -46 -18.500L-24 -21.500Q-19.500 -22 -17.500 -26Z',
  'сердце': 'M-6.500 45.500C-34 24 -54 4 -54 -18C-54 -37 -40 -48 -26 -48C-14 -48 -5 -42 0 -33C5 -42 14 -48 26 -48C40 -48 54 -37 54 -18C54 4 34 24 6.500 45.500Q0 50 -6.500 45.500Z',
};
// A toy with volume: the light comes from above on the left, the lower edge is deep, a soft shadow lies under it.
function formArt(form, ink) {
  const [main, , light, deep] = INKS[ink], id = 'f' + Object.keys(INKS).indexOf(ink) + Object.keys(FORMS).indexOf(form), d = FORMS[form];
  return '<defs><radialGradient id="' + id + 'a" gradientUnits="userSpaceOnUse" cx="-16" cy="-24" r="86"><stop offset="0" stop-color="' + light + '"/><stop offset="0.42" stop-color="' + main + '"/><stop offset="1" stop-color="' + deep + '"/></radialGradient>'
    + '<clipPath id="' + id + 'c"><path d="' + d + '"/></clipPath></defs>'
    + '<ellipse cx="0" cy="54" rx="36" ry="6" fill="#0B1A30" opacity="0.16"/>'
    + '<path d="' + d + '" fill="url(#' + id + 'a)"/>'
    + '<g clip-path="url(#' + id + 'c)"><path d="' + d + '" fill="none" stroke="' + deep + '" stroke-width="9" opacity="0.55" transform="translate(0 -4)"/>'
    + '<path d="' + d + '" fill="none" stroke="#fff" stroke-width="7" opacity="0.4" transform="translate(0 4)"/></g>'
    + '<ellipse cx="-19" cy="-26" rx="13" ry="7.500" fill="#fff" opacity="0.62" transform="rotate(-32 -19 -26)"/>';
}
const WAYS = { 'вверх': 0, 'вправо': 90, 'вниз': 180, 'влево': 270 };
// Things everybody names with one word. A wrong word comes from the same row, so one has to read it.
const NAMED = [
  { 'кот': '🐈', 'собака': '🐕', 'корова': '🐄', 'лошадь': '🐎', 'петух': '🐓', 'рыба': '🐟', 'пчела': '🐝' },
  { 'яблоко': '🍎', 'груша': '🍐', 'лимон': '🍋', 'банан': '🍌', 'вишня': '🍒', 'морковь': '🥕', 'гриб': '🍄' },
  { 'дом': '🏠', 'ключ': '🔑', 'зонт': '☂️', 'книга': '📕', 'машина': '🚗', 'поезд': '🚆', 'мяч': '⚽' },
  { 'роза': '🌹', 'тюльпан': '🌷', 'мак': 'мак', 'ландыш': 'ландыш', 'василёк': 'василёк', 'ромашка': 'ромашка', 'ирис': 'ирис' },
  { 'чайник': 'чайник', 'кастрюля': 'кастрюля', 'утюг': 'утюг', 'лампа': 'лампа', 'кресло': 'кресло', 'варежка': 'варежка', 'лейка': 'лейка' },
];
const emojiLabel = (pic, word) => picture('lab', 120, 90, '<svg x="31" y="2" width="58" height="58" viewBox="0 0 200 200">' + objectArt(stickerName(pic)) + '</svg><text x="60" y="82" fill="#0B1A30">' + word + '</text>');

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
// inks: the words may be printed in other colors, only to confuse (step 4).
function labelCard(form, ink, words, inks) {
  return picture('lab two', 120, 90, '<g transform="translate(60 23) scale(0.43)">' + formArt(form, ink) + '</g>' + words.map((w, i) => '<text x="60" y="' + [66, 87][i] + '" fill="' + (inks ? inks[i] : '#0B1A30') + '">' + w + '</text>').join(''));
}
const other = (list, not) => pick(list.filter((x) => x !== not));

function arrowArt(turn) {
  const d = 'M56 5Q60 0.500 64 5L85 27Q90 33 82 34H71V57Q71 62 66 62H54Q49 62 49 57V34H38Q30 33 35 27Z';
  return '<defs><linearGradient id="arr" gradientUnits="userSpaceOnUse" x1="60" y1="2" x2="60" y2="62"' + ' gradientTransform="rotate(' + -turn + ' 60 32)"><stop offset="0" stop-color="#5E9BFF"/><stop offset="0.5" stop-color="#0B52DB"/><stop offset="1" stop-color="#0634A0"/></linearGradient></defs>'
    + '<g transform="rotate(' + turn + ' 60 32)"><path d="' + d + '" fill="url(#arr)"/></g>';
}
// Each kind gives a card: true when the word is right.
const CONFLICTS = {
  color(right) { const ink = pick(Object.keys(INKS)), word = right ? ink : other(Object.keys(INKS), ink); return { art: colorCard(ink, word), say: 'цвет ' + ink + ', написано: ' + word }; },
  emoji(right) { const row = pick(NAMED), what = pick(Object.keys(row)), word = right ? what : other(Object.keys(row), what); return { art: emojiLabel(row[what], word), say: what + ', написано: ' + word }; },
  ink(right) { return CONFLICTS.both(right, true); },
  both(right, mixed) {
    const ink = pick(Object.keys(INKS)), f = pick(Object.keys(FORMS)), bad = right ? 0 : rnd(1, 2);
    const words = [bad === 1 ? other(Object.keys(INKS), ink) : ink, bad === 2 ? other(Object.keys(FORMS), f) : f];
    words[0] = agree(words[0], words[1]);
    const inks = mixed ? sample(Object.entries({ 'красный': '#C2143A', 'синий': '#0B52DB', 'чёрный': '#10131A', 'зелёный': '#0A6E3C' }).filter(([n]) => n !== ink).map((x) => x[1]), 2) : null;
    return { art: labelCard(f, ink, words, inks), say: agree(ink, f) + ' ' + f + ', написано: ' + words.join(' ') };
  },
  way(right) {
    const w = pick(Object.keys(WAYS)), word = right ? w : other(Object.keys(WAYS), w);
    return { art: picture('lab', 120, 90, arrowArt(WAYS[w]) + '<text x="60" y="86" fill="#0B1A30">' + word + '</text>'), say: 'стрелка ' + w + ', написано: ' + word };
  },
};

// Rounds of one exercise. flip: now tap the cards where the word is right.
function labelRounds() {
  const kinds = shuffle(['color', 'emoji', 'way']);
  if (state.level === 1) return kinds.map((kind) => ({ kind, size: 9 }));
  if (state.level === 2) return [{ kind: kinds[0], size: 12 }, { kind: kinds[1], size: 12 }, { kind: kinds[1], size: 12, flip: true }, { kind: kinds[2], size: 12, flip: true }];
  // Step 4: the words are printed in colors of their own, and the rule turns over twice.
  if (state.level > 3) return [{ kind: 'ink', size: 12 }, { kind: 'ink', size: 12, flip: true }, { kind: 'ink', size: 12 }];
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
      if (n && !r.flip !== !rounds[n - 1].flip) return readScreen(ctx, 'Теперь наоборот', el('p', { class: 'rule' }, r.flip ? 'Отметьте все карточки, где подписано верно.' : 'Снова отмечайте карточки, где подписано неверно.'), 'Продолжить', null, play);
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
          ctx.head(r.flip ? 'Отметьте все верные подписи.' : 'Отметьте все неверные подписи.', checked ? null : { hint: ok ? null : hint, solve: () => { solved = checked = true; draw(); } }),
          counter(n, rounds.length, 'Поле'),
          el('div', { class: 'labels' }, cards.map((c, k) => {
            const on = picked.has(k);
            const look = !checked ? (on ? ' picked' : '') : c.target ? (solved || on ? ' hit' : '') : on && !solved ? ' nope' : '';
            // A copy: the same node would leave the old screen before Motion looks at it, and every card would appear anew (note 114).
            return el('button', {
              class: 'cell' + look, disabled: checked, 'aria-label': c.say, 'aria-pressed': String(on),
              onclick: () => { if (on) picked.delete(k); else picked.add(k); clue = null; draw(); },
            }, c.art.cloneNode(true), (checked && !miss ? look.trim() === 'hit' : on) ? el('span', { class: 'tick' }, glyph('check')) : null);
          })),
          checked
            ? (solved ? solution('Отмечены все нужные карточки.') : feedback(ok, ok ? 'Верно. Все найдены.' : 'Не совсем. ' + missTail(missed, extra)))
            : clue || el('p', { class: 'hint' }, 'Таких карточек несколько. Отмечено: ' + picked.size + '.'),
          el('div', { class: 'spacer' }),
          miss ? fixRow(() => { checked = false; clue = null; [...picked].forEach((i) => { if (!cards[i].target) picked.delete(i); }); draw(); }, () => { solved = true; draw(); }) : checked
            ? el('button', { class: 'btn primary', onclick: () => { n++; next(); } }, 'Дальше')
            : el('button', { class: 'btn primary', disabled: !picked.size, onclick: () => { checked = true; draw(); } }, 'Проверить'),
        );
      }
    }
  },
});
