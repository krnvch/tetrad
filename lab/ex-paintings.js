'use strict';

/* Память: look at a painting, then answer without it. Paintings of any time and country; the one strict rule is the right
   to use them (content/README.md, «Картины»). Sources: paintings/CREDITS.md.
   q: [question, right answer, three wrong ones]. Any of the questions may be left out, so each stands on its own;
   the order stays, because a later question may name what an earlier one asks about.
   spots: places for the pieces of «Откуда этот кусочек», the center in percent. Each looks like nothing else in the picture. */

const PAINTINGS = [
  { id: 'fish-plate', w: 622, h: 624, art: 'греческие мастера в Южной Италии, «Тарелка с рыбами», около 340–330 до н. э.',
    spots: [[78, 39], [26, 19], [16, 66], [59, 26], [58, 74], [89, 68], [20, 30], [64, 90]], q: [
    ['Кто нарисован справа?', 'Осьминог', 'Краб', 'Черепаха', 'Дельфин'],
    ['На чём это нарисовано?', 'На тарелке', 'На вазе', 'На стене', 'На ткани'],
    ['Какого цвета фон за рыбами?', 'Чёрный', 'Белый', 'Синий', 'Зелёный'],
    ['Кого на картине не было?', 'Черепахи', 'Рыбы', 'Креветки', 'Осьминога'],
    ['Какого цвета большой осьминог?', 'Коричневый', 'Чёрный', 'Синий', 'Зелёный'],
  ] },
  { id: 'tigress', w: 772, h: 816, art: 'Восточная Римская империя, «Мозаика с тигрицей и тигрятами», 300-е годы',
    spots: [[15, 54], [47, 14], [88, 16], [92, 50], [14, 67], [62, 71], [85, 80], [31, 64]], q: [
    ['Кто здесь мама?', 'Тигрица', 'Медведица', 'Слониха', 'Лошадь'],
    ['Сколько детёнышей на картине?', '3', '2', '4', '5'],
    ['Куда забрался один детёныш?', 'Маме на спину', 'На дерево', 'На камень', 'На крышу'],
    ['Из чего сделана картина?', 'Из камешков', 'Из ниток', 'Из дерева', 'Из бумаги'],
    ['Какой на картине фон?', 'Светлый', 'Чёрный', 'Синий', 'Зелёный'],
  ] },
  { id: 'bridge', w: 539, h: 830, art: 'Утагава Хиросигэ, «Внезапный ливень над мостом Син-Охаси», 1857',
    spots: [[15, 51], [23, 69], [39, 65], [61, 60], [73, 58], [92, 11], [7, 88]], q: [
    ['Какая погода на картине?', 'Дождь', 'Снег', 'Солнце', 'Туман'],
    ['Где идут люди?', 'По мосту', 'По лесу', 'По пляжу', 'По лестнице'],
    ['Что плывёт по реке?', 'Плот', 'Парусник', 'Пароход', 'Лебедь'],
    ['Из чего построен мост?', 'Из дерева', 'Из камня', 'Из железа', 'Из верёвок'],
    ['Что видно на дальнем берегу?', 'Деревья', 'Горы', 'Замок', 'Маяк'],
  ] },
  { id: 'card-players', w: 894, h: 711, art: 'Иоганн Цоффани, «Семья Даттон в гостиной», около 1772',
    spots: [[27, 23], [16, 47], [28, 47], [57, 46], [65, 46], [91, 61], [71, 42], [71, 64]], q: [
    ['Сколько людей в комнате?', '4', '2', '3', '6'],
    ['Чем люди заняты за столом?', 'Играют в карты', 'Обедают', 'Пишут письма', 'Шьют'],
    ['Какого цвета стены?', 'Сине-зелёные', 'Красные', 'Жёлтые', 'Розовые'],
    ['Что находится справа?', 'Камин', 'Пианино', 'Шкаф', 'Окно'],
    ['Что держит дама в чёрном?', 'Книгу', 'Веер', 'Чашку', 'Цветок'],
  ] },
  { id: 'reading', w: 886, h: 562, art: 'Берта Моризо, «Чтение», 1873',
    spots: [[41, 16], [41, 32], [42, 49], [73, 64], [10, 57], [82, 11], [41, 62], [30, 77]], q: [
    ['Что у женщины в руках?', 'Книга', 'Зонт', 'Веер', 'Корзина'],
    ['Какого цвета платье у женщины?', 'Белое', 'Синее', 'Красное', 'Жёлтое'],
    ['Где сидит женщина?', 'На лугу', 'На скамейке', 'У окна', 'В лодке'],
    ['Что лежит на траве справа?', 'Веер', 'Шляпа', 'Корзина', 'Перчатки'],
    ['Что у женщины на голове?', 'Шляпа', 'Платок', 'Венок', 'Ничего'],
  ] },
  { id: 'fruit', w: 1196, h: 884, art: 'Эмилия Прейер, «Натюрморт с фруктами», 1873',
    spots: [[46, 14], [29, 40], [20, 75], [52, 73], [91, 78], [62, 85], [40, 60], [84, 27], [22, 60]], q: [
    ['Что разрезано пополам?', 'Яблоко', 'Персик', 'Слива', 'Груша'],
    ['Чего на столе не было?', 'Арбуза', 'Винограда', 'Персика', 'Слив'],
    ['Сколько слив на столе?', '3', '2', '5', '6'],
    ['Что лежит на подносе рядом с яблоком?', 'Нож', 'Ложка', 'Вилка', 'Ключ'],
    ['Какого цвета скатерть?', 'Белая', 'Красная', 'Синяя', 'Зелёная'],
  ] },
];

// PAINTING_DATA holds the pictures in the one-file build.
const paintingFile = (p) => (window.PAINTING_DATA && window.PAINTING_DATA[p.id]) || 'paintings/' + p.id + '.webp';

// The place for the picture is kept while it loads. ready: when it can be seen.
function painting(p, ready, cls) {
  const img = el('img', { alt: 'Картина', width: p.w, height: p.h, draggable: 'false' });
  if (ready) img.addEventListener('load', ready);
  img.src = paintingFile(p);
  return el('div', { class: 'painting' + (cls ? ' ' + cls : ''), style: '--w:' + p.w + ';--h:' + p.h }, img);
}

register({
  id: 'painting', domain: 'Память', title: 'Вспомните картину', isNew: true,
  intro: 'Рассмотрите картину. Потом ответьте на вопросы по памяти.',
  run(ctx) {
    const id = fresh('painting', PAINTINGS.map((x) => x.id)), p = PAINTINGS.find((x) => x.id === id);
    const asked = sample(p.q.map((_, i) => i), byLevel(3, 4, 5)).sort((a, b) => a - b).map((i) => p.q[i]);
    const items = asked.map(([ask, right, ...wrong]) => {
      const all = [right, ...wrong];
      return { ask, right, options: /^\d/.test(right) ? all.sort((a, b) => a - b) : shuffle(all) };
    });
    // No questions about a picture that has not been seen yet.
    const go = el('button', { class: 'btn primary', disabled: true, onclick: () => (state.level > 3 ? sumsFirst(ctx, ask) : ask()) }, state.level > 3 ? 'К примерам' : 'К вопросам');
    function ask() { quiz({ ...ctx, finish: again }, items, { word: 'Вопрос', grid: true, help: true }); }
    show(
      ctx.head('Рассмотрите картину.'),
      painting(p, () => { go.disabled = false; }),
      el('div', { class: 'spacer' }),
      go,
    );
    // The painting comes back: check yourself, and learn whose it is.
    function again() {
      show(
        ctx.head('Вот эта картина.'),
        painting(p, null, 'again'),
        el('p', { class: 'hint' }, 'Картина: ' + p.art),
        el('div', { class: 'spacer' }),
        el('button', { class: 'btn primary', onclick: ctx.finish }, 'Дальше'),
      );
    }
  },
});

/* Внимание: a painting and four pieces, three of them are cut from it, one from another painting. The harder, the smaller the pieces. */
// The alien piece comes from a painting with similar colors, or the answer would jump out.
const NEAR = {
  'fish-plate': ['tigress', 'fruit'], tigress: ['fish-plate', 'card-players'], bridge: ['reading', 'card-players'],
  'card-players': ['fruit', 'reading'], reading: ['card-players', 'bridge'], fruit: ['card-players', 'fish-plate'],
};
// Squares in pixels of the picture, around the spots. They stay apart, so no two pieces show the same thing.
function piecesOf(p, count, share) {
  const side = Math.min(p.w, p.h) * share, within = (v, max) => Math.max(0, Math.min(max - side, v)), out = [];
  for (const [x, y] of shuffle(p.spots.slice())) {
    const q = { p, x: within(p.w * x / 100 - side / 2, p.w), y: within(p.h * y / 100 - side / 2, p.h), s: side };
    if (out.length < count && out.every((o) => Math.max(Math.abs(o.x - q.x), Math.abs(o.y - q.y)) > side * 0.6)) out.push(q);
  }
  return out;
}
function pieceView(q) {
  const zoom = 100 / q.s;
  return el('span', { class: 'cut', style: q.turn ? 'transform: rotate(' + q.turn + 'deg)' : null }, el('img', { src: paintingFile(q.p), alt: '', draggable: 'false',
    style: 'width:' + q.p.w * zoom + '%;height:' + q.p.h * zoom + '%;left:' + -q.x * zoom + '%;top:' + -q.y * zoom + '%' }));
}

register({
  id: 'piece', domain: 'Внимание', title: 'Откуда этот кусочек', isNew: true,
  intro: 'Найдите кусочек от другой картины.',
  run(ctx) {
    const share = byLevel(0.34, 0.24, 0.16);
    quiz(ctx, freshSome('piece', PAINTINGS.map((x) => x.id), 4).map((id) => {
      const p = PAINTINGS.find((x) => x.id === id), otherId = pick(NEAR[id]), other = PAINTINGS.find((x) => x.id === otherId);
      const own = piecesOf(p, 3, share), alien = piecesOf(other, 1, share)[0];
      if (state.level > 3) [...own, alien].forEach((q) => { q.turn = pick([90, 180, 270]); });   // step 4: the pieces are turned
      const board = painting(p, null, 'board');   // lives through all the redraws, so the picture never blinks
      return {
        options: shuffle([...own, alien]), right: alien, look: pieceView, row: true, lookName: 'Кусочек',
        said: 'Вот чужой кусочек.', note: 'Он из другой картины: ' + other.art,
        // After the answer the places of the other three are outlined.
        prompt: (hinted, answered) => {
          board.replaceChildren(board.querySelector('img'), ...(answered ? own : []).map((q) => el('span', { class: 'place',
            style: 'left:' + q.x / p.w * 100 + '%;top:' + q.y / p.h * 100 + '%;width:' + q.s / p.w * 100 + '%;height:' + q.s / p.h * 100 + '%' })));
          return board;
        },
      };
    }), { instruction: 'Какой кусочек не отсюда?', help: true, tip: 'Два кусочка от этой картины убраны.' });
  },
});
