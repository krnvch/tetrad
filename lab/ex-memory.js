'use strict';

/* Память */

// Words with pictures. Any theme works as long as every word has a picture;
// decoys are shown only in the recall part, where there are no pictures.
const LISTS = [
  {
    name: 'продукты',
    groups: [
      { name: 'Молочное', items: [{ t: 'молоко', pic: '🥛' }, { t: 'сыр', pic: '🧀' }, { t: 'масло', pic: '🧈' }] },
      { name: 'Фрукты', items: [{ t: 'яблоко', pic: '🍎' }, { t: 'лимон', pic: '🍋' }, { t: 'виноград', pic: '🍇' }] },
      { name: 'К чаю', items: [{ t: 'мёд', pic: '🍯' }, { t: 'торт', pic: '🎂' }, { t: 'конфета', pic: '🍬' }] },
    ],
    decoys: ['сливки', 'груша', 'апельсин', 'печенье', 'кефир', 'слива', 'вафли', 'персик', 'творог', 'пряник'],
  },
  {
    name: 'вещи в дорогу',
    groups: [
      { name: 'Надеть', items: [{ t: 'пальто', pic: '🧥' }, { t: 'шарф', pic: '🧣' }, { t: 'носки', pic: '🧦' }] },
      { name: 'В сумку', items: [{ t: 'ключи', pic: '🔑' }, { t: 'телефон', pic: '📱' }, { t: 'книга', pic: '📖' }] },
      { name: 'От дождя и солнца', items: [{ t: 'зонт', pic: '☂️' }, { t: 'шляпа', pic: '👒' }, { t: 'очки', pic: '🕶️' }] },
    ],
    decoys: ['перчатки', 'кошелёк', 'часы', 'сапоги', 'билет', 'расчёска', 'свитер', 'паспорт', 'полотенце', 'платок'],
  },
  {
    name: 'животные',
    groups: [
      { name: 'В деревне', items: [{ t: 'корова', pic: '🐄' }, { t: 'коза', pic: '🐐' }, { t: 'петух', pic: '🐓' }] },
      { name: 'В лесу', items: [{ t: 'лиса', pic: '🦊' }, { t: 'ёжик', pic: '🦔' }, { t: 'медведь', pic: '🐻' }] },
      { name: 'В воде', items: [{ t: 'рыба', pic: '🐟' }, { t: 'краб', pic: '🦀' }, { t: 'дельфин', pic: '🐬' }] },
    ],
    decoys: ['овца', 'заяц', 'волк', 'утка', 'лошадь', 'белка', 'кит', 'гусь', 'лось', 'индюк'],
  },
  {
    name: 'сад и огород',
    groups: [
      { name: 'Цветы', items: [{ t: 'тюльпан', pic: '🌷' }, { t: 'роза', pic: '🌹' }, { t: 'подсолнух', pic: '🌻' }] },
      { name: 'Овощи', items: [{ t: 'морковь', pic: '🥕' }, { t: 'огурец', pic: '🥒' }, { t: 'помидор', pic: '🍅' }] },
      { name: 'Ягоды', items: [{ t: 'клубника', pic: '🍓' }, { t: 'вишня', pic: '🍒' }, { t: 'виноград', pic: '🍇' }] },
    ],
    decoys: ['пион', 'свёкла', 'перец', 'малина', 'ромашка', 'капуста', 'смородина', 'лук', 'ирис', 'тыква'],
  },
  {
    name: 'транспорт',
    groups: [
      { name: 'По дороге', items: [{ t: 'автобус', pic: '🚌' }, { t: 'такси', pic: '🚕' }, { t: 'велосипед', pic: '🚲' }] },
      { name: 'По рельсам', items: [{ t: 'поезд', pic: '🚆' }, { t: 'трамвай', pic: '🚋' }, { t: 'паровоз', pic: '🚂' }] },
      { name: 'По небу и воде', items: [{ t: 'самолёт', pic: '✈️' }, { t: 'корабль', pic: '🚢' }, { t: 'парусник', pic: '⛵' }] },
    ],
    decoys: ['грузовик', 'вертолёт', 'мотоцикл', 'катер', 'самокат', 'фургон', 'ракета', 'троллейбус', 'трактор', 'дирижабль'],
  },
  {
    name: 'на даче',
    groups: [
      { name: 'Инструмент', items: [{ t: 'лейка', pic: 'лейка' }, { t: 'грабли', pic: 'грабли' }, { t: 'тачка', pic: 'тачка' }] },
      { name: 'Ягоды', items: [{ t: 'малина', pic: 'малина' }, { t: 'смородина', pic: 'смородина' }, { t: 'крыжовник', pic: 'крыжовник' }] },
      { name: 'Овощи', items: [{ t: 'свёкла', pic: 'свёкла' }, { t: 'капуста', pic: 'капуста' }, { t: 'тыква', pic: 'тыква' }] },
    ],
    decoys: ['лопата', 'ведро', 'шланг', 'редис', 'кабачок', 'слива', 'картофель', 'клубника', 'секатор', 'теплица'],
  },
  {
    name: 'прогулка в лесу',
    groups: [
      { name: 'Птицы', items: [{ t: 'дятел', pic: 'дятел' }, { t: 'снегирь', pic: 'снегирь' }, { t: 'синица', pic: 'синица' }] },
      { name: 'Под деревьями', items: [{ t: 'шишка', pic: 'шишка' }, { t: 'жёлудь', pic: 'жёлудь' }, { t: 'гриб', pic: '🍄' }] },
      { name: 'На поляне', items: [{ t: 'ландыш', pic: 'ландыш' }, { t: 'василёк', pic: 'василёк' }, { t: 'стрекоза', pic: 'стрекоза' }] },
    ],
    decoys: ['сова', 'пень', 'мох', 'бабочка', 'муравей', 'папоротник', 'кукушка', 'орех', 'колокольчик', 'ручей'],
  },
  {
    name: 'дом',
    groups: [
      { name: 'На кухне', items: [{ t: 'чайник', pic: 'чайник' }, { t: 'кастрюля', pic: 'кастрюля' }, { t: 'скалка', pic: 'скалка' }] },
      { name: 'В комнате', items: [{ t: 'кресло', pic: 'кресло' }, { t: 'лампа', pic: 'лампа' }, { t: 'тапочки', pic: 'тапочки' }] },
      { name: 'Шить и гладить', items: [{ t: 'нитки', pic: '🧵' }, { t: 'пуговица', pic: 'пуговица' }, { t: 'утюг', pic: 'утюг' }] },
    ],
    decoys: ['сковорода', 'диван', 'иголка', 'подушка', 'ковёр', 'тарелка', 'зеркало', 'напёрсток', 'халат', 'полка'],
  },
];

// A list is written once for all levels: nine words, shown as five, seven or nine.
const LIST_CUT = [[3, 2, 0], [3, 3, 1], [3, 3, 3]];
// Step 4: the same nine words, but mixed and without the names of the groups. To group them is now the person's own work.
function listAt(i, level) {
  const list = LISTS[i] || LISTS[0], step = level || state.level, cut = LIST_CUT[Math.min(step, 3) - 1];
  if (step > 3) return Object.assign({}, list, { groups: [{ name: null, items: shuffle(list.groups.flatMap((g) => g.items)) }] });
  return Object.assign({}, list, { groups: list.groups.map((g, k) => ({ name: g.name, items: g.items.slice(0, cut[k]) })).filter((g) => g.items.length) });
}
function nextList() { return Number(fresh('list', LISTS.map((_, i) => String(i)))); }

function wordTiles(items) {
  return el('div', { class: 'wtiles' }, items.map((w) => el('div', { class: 'wtile' },
    pictureOf(w.pic), el('span', {}, w.t))));
}

// The way to memorize stands above the words: below them nobody noticed it.
function listLearn(ctx, list, done) {
  show(
    ctx.head('Запомните: ' + list.name + '.'),
    el('p', { class: 'method' }, list.groups[0].name ? 'Сложите слова в одну картинку.' : 'Разложите слова на группы сами.'),
    list.groups.map((g) => el('div', { class: 'wgroup' }, g.name ? el('p', { class: 'wname' }, g.name) : null, wordTiles(g.items))),
    el('div', { class: 'spacer' }),
    el('button', { class: 'btn primary', onclick: done }, 'Дальше'),
  );
}

function listRecall(ctx, list) {
  const real = list.groups.flatMap((g) => g.items.map((w) => w.t));
  const items = shuffle(real.map((t) => ({ t, was: true })).concat(sample(list.decoys, [4, 5, 6][real.length === 5 ? 0 : real.length === 7 ? 1 : 2]).map((t) => ({ t, was: false }))));
  let n = 0;
  const missed = [], mixed = [];
  ask();

  function ask() {
    if (n >= items.length) return summary();
    const it = items[n];
    let said = null;
    draw();

    function draw() {
      const answered = said !== null;
      const ok = said === it.was;
      show(
        ctx.head('Было в списке «' + list.name + '»?'),
        counter(n, items.length, 'Слово'),
        el('p', { class: 'bigword' }, it.t),
        answered
          ? feedback(ok, ok ? 'Верно.' : it.was ? 'Не совсем. Это было в списке.' : 'Не совсем. Этого в списке не было.')
          : hintLine(n === 0 && 'Если не уверены, отвечайте, как кажется.'),
        el('div', { class: 'spacer' }),
        answered
          ? el('button', { class: 'btn primary', onclick: () => { n++; ask(); } }, 'Дальше')
          : [
            el('button', { class: 'btn yesno', onclick: () => answer(true) }, el('span', { class: 'sign', 'aria-hidden': 'true' }, glyph('check')), 'Да, было'),
            el('button', { class: 'btn yesno', onclick: () => answer(false) }, el('span', { class: 'sign', 'aria-hidden': 'true' }, glyph('cross')), 'Нет, не было'),
          ],
      );
    }

    function answer(v) {
      said = v;
      if (v !== it.was) (it.was ? missed : mixed).push(it.t);
      draw();
    }
  }

  function summary() {
    const errors = missed.length + mixed.length;
    show(
      ctx.head('Вот весь список.'),
      feedback(errors === 0, errors === 0 ? 'Всё верно.' : 'Ошибок: ' + errors + '. ' + (missed.length ? 'Красным — то, что вы не узнали.' : 'Весь список вы узнали.')),
      el('ul', { class: 'list pair' }, real.map((t) => el('li', { class: missed.includes(t) ? 'bad' : null }, missed.includes(t) ? glyph('cross') : null, t))),
      mixed.length ? el('p', { class: 'hint' }, 'Не было в списке: ' + mixed.join(', ') + '.') : null,
      el('div', { class: 'spacer' }),
      el('button', {
        class: 'btn primary',
        onclick: () => ctx.finish(),
      }, 'Дальше'),
    );
  }
}

// Combined version for the catalog.
register({
  id: 'list', domain: 'Память', title: 'Список слов',
  intro: 'Запомните список, потом я спрошу, что в нём было.',
  run(ctx) {
    const list = listAt(nextList());
    listLearn(ctx, list, () => listRecall(ctx, list));
  },
});

// Two halves for the lesson: learn early, recall later.
register({
  id: 'list-learn', domain: 'Память', title: 'Список: запомнить', hidden: true,
  intro: 'Запомните слова. В конце урока я спрошу.',
  run(ctx) {
    state.list = nextList();
    state.listLevel = state.level;   // the end of the lesson asks about the same words
    save();
    listLearn(ctx, listAt(state.list), () => ctx.finish());
  },
});

register({
  id: 'list-recall', domain: 'Память', title: 'Список: вспомнить', hidden: true,
  intro: 'Вспомните список из начала урока.',
  run(ctx) {
    if (state.list !== null && state.list !== undefined) return listRecall(ctx, listAt(state.list, state.listLevel));
    const list = listAt(nextList());   // the first half was skipped: learn the words now
    listLearn(ctx, list, () => listRecall(ctx, list));
  },
});

// Story and questions.
const STORIES = [
  {
    text: 'В субботу Анна поехала в сад на утреннем автобусе. С собой она взяла рассаду помидоров и пакет семян укропа. В саду её ждала подруга Вера с корзиной ранней клубники. Вместе они посадили помидоры в теплице, а укроп посеяли у забора. К вечеру пошёл дождь, и поливать не пришлось. Домой Анна вернулась в воскресенье.',
    q: [
      { prompt: 'В какой день Анна поехала в сад?', right: 'в субботу', wrong: ['в пятницу', 'в воскресенье', 'в среду'] },
      { prompt: 'Что она взяла с собой?', right: 'рассаду помидоров и семена укропа', wrong: ['рассаду огурцов и семена моркови', 'саженец яблони', 'корзину клубники'] },
      { prompt: 'Как звали подругу?', right: 'Вера', wrong: ['Тамара', 'Галина', 'Зоя'] },
      { prompt: 'Где посеяли укроп?', right: 'у забора', wrong: ['в теплице', 'у крыльца', 'на клумбе'] },
    ],
  },
  {
    text: 'Утром Марк пошёл в садовый магазин за саженцами. Он хотел купить две яблони, но яблонь не было. Продавец посоветовал грушу и вишню. Оба саженца вместе стоили шестьдесят долларов. Дома Марк посадил грушу у калитки, а вишню под окном кухни. Жена сказала, что через три года будет варенье.',
    q: [
      { prompt: 'Что Марк хотел купить?', right: 'две яблони', wrong: ['две груши', 'вишню и сливу', 'куст смородины'] },
      { prompt: 'Что он купил?', right: 'грушу и вишню', wrong: ['яблоню и грушу', 'две вишни', 'сливу и вишню'] },
      { prompt: 'Сколько стоили саженцы?', right: '60 долларов', wrong: ['30 долларов', '50 долларов', '80 долларов'] },
      { prompt: 'Где он посадил вишню?', right: 'под окном кухни', wrong: ['у калитки', 'за сараем', 'у забора'] },
    ],
  },
  {
    text: 'Нина решила связать внуку свитер. Синей пряжи в магазине не было, и она взяла зелёную. Вечером пришла соседка Ольга и принесла книгу с узорами. Нина выбрала узор с оленями. Работа заняла три недели. Свитер вышел велик, и внук сказал, что будет носить его и через год.',
    q: [
      { prompt: 'Кому Нина вязала свитер?', right: 'внуку', wrong: ['сыну', 'соседу', 'себе'] },
      { prompt: 'Какую пряжу она купила?', right: 'зелёную', wrong: ['синюю', 'красную', 'серую'] },
      { prompt: 'Что принесла Ольга?', right: 'книгу с узорами', wrong: ['спицы', 'пирог', 'старый свитер'] },
      { prompt: 'Сколько времени заняла работа?', right: 'три недели', wrong: ['одну неделю', 'два месяца', 'пять дней'] },
    ],
  },
  {
    text: 'В воскресенье Павел с дочерью пошли на озеро. Они взяли удочки, термос и бутерброды с сыром. Клёва долго не было. В полдень дочь поймала маленького окуня и отпустила его. Потом начался ветер, и они вернулись раньше, чем хотели. На ужин купили рыбу в магазине у моста.',
    q: [
      { prompt: 'С кем Павел пошёл на озеро?', right: 'с дочерью', wrong: ['с братом', 'с соседом', 'с внуком'] },
      { prompt: 'С чем были бутерброды?', right: 'с сыром', wrong: ['с маслом', 'с огурцом', 'с яйцом'] },
      { prompt: 'Что сделали с окунем?', right: 'отпустили', wrong: ['пожарили', 'отдали коту', 'принесли домой'] },
      { prompt: 'Почему они вернулись раньше?', right: 'начался ветер', wrong: ['пошёл дождь', 'кончилась еда', 'сломалась удочка'] },
    ],
  },
  {
    text: 'Мария нашла на чердаке старый фотоаппарат деда. Она отнесла его мастеру на Садовую улицу. Мастер почистил его и ничего не взял за работу. Первым Мария сняла цветущий каштан. Из двенадцати снимков получились девять. Самый лучший висит теперь в кухне над столом.',
    q: [
      { prompt: 'Где Мария нашла фотоаппарат?', right: 'на чердаке', wrong: ['в шкафу', 'в сарае', 'на рынке'] },
      { prompt: 'Сколько взял мастер?', right: 'ничего', wrong: ['девять долларов', 'двенадцать долларов', 'двадцать долларов'] },
      { prompt: 'Что она сняла первым?', right: 'каштан', wrong: ['дом', 'деда', 'кота'] },
      { prompt: 'Сколько снимков получилось?', right: 'девять', wrong: ['двенадцать', 'семь', 'три'] },
    ],
  },
  {
    text: 'Антон ехал к сестре на день рождения. Он вёз торт и горшок с фиалкой. Поезд опоздал на сорок минут. На вокзале Антона встретил племянник Лев с большим жёлтым зонтом. Торт немного помялся, но съели его весь. Фиалку поставили на окно в спальне.',
    q: [
      { prompt: 'К кому ехал Антон?', right: 'к сестре', wrong: ['к матери', 'к другу', 'к дочери'] },
      { prompt: 'На сколько опоздал поезд?', right: 'на 40 минут', wrong: ['на 10 минут', 'на 20 минут', 'на час'] },
      { prompt: 'Какого цвета был зонт?', right: 'жёлтого', wrong: ['синего', 'чёрного', 'красного'] },
      { prompt: 'Куда поставили фиалку?', right: 'на окно в спальне', wrong: ['на стол в кухне', 'на балкон', 'на полку в прихожей'] },
    ],
  },
];

// Step 4: two stories one after the other, then questions about both. The names say which story is meant.
const STORY_OF = ['Анну', 'Марка', 'Нину', 'Павла', 'Марию', 'Антона'];
function twoStories(ctx) {
  const two = freshSome('story', STORIES.map((_, i) => String(i)), 2).map(Number);
  const ask = () => quiz(ctx, two.flatMap((i) => sample(STORIES[i].q, 3).map((q) => ({ clue: 'История про ' + STORY_OF[i] + '.', prompt: q.prompt, options: shuffle([q.right].concat(q.wrong)), right: q.right }))),
    { instruction: 'Ответьте по памяти.', word: 'Вопрос' });
  const read = (n) => readScreen(ctx, n ? 'А теперь вторая.' : 'Прочитайте внимательно.', [counter(n, 2, 'История'), el('p', { class: 'text' }, STORIES[two[n]].text)],
    n ? 'К вопросам' : 'Дальше', n ? 'Потом будут вопросы по обеим историям.' : null, n ? ask : () => read(1));
  read(0);
}

register({
  id: 'story', domain: 'Память', title: 'История и вопросы',
  intro: 'Прочитайте короткую историю. Потом будут вопросы по ней.',
  run(ctx) {
    if (state.level > 3) return twoStories(ctx);
    const s = STORIES[Number(fresh('story', STORIES.map((_, i) => String(i))))];
    const items = s.q.map((q) => ({ prompt: q.prompt, options: shuffle([q.right].concat(q.wrong)), right: q.right }));
    // Level 1: the text can be opened again. Level 3: sums stand between the text and the questions.
    const questions = () => quiz(ctx, items, { instruction: state.level === 1 ? 'Ответьте на вопрос.' : 'Ответьте по памяти.', word: 'Вопрос', text: state.level === 1 ? s.text : null });
    const pause = () => sumsFirst(ctx, questions);
    show(
      ctx.head('Прочитайте внимательно.'),
      el('p', { class: 'text' }, s.text),
      el('p', { class: 'hint' }, byLevel('Потом будут вопросы. Текст можно открыть ещё раз.', 'Потом текст закроется, и будут вопросы.', 'Потом будут примеры, за ними вопросы.')),
      el('div', { class: 'spacer' }),
      el('button', { class: 'btn primary', onclick: state.level === 3 ? pause : questions }, state.level === 3 ? 'К примерам' : 'К вопросам'),
    );
  },
});

// Memory matrix: remember which cells were filled. Later fields ask where each symbol was.
const MARKS = ['🌻', '🦋', '🍄'], MARK_NAMES = ['подсолнух', 'бабочка', 'гриб'];
const listed = (parts) => parts.slice(0, -1).join(', ') + ' и ' + parts[parts.length - 1];

register({
  id: 'matrix', domain: 'Память', title: 'Запомните клетки',
  intro: 'Запомните, какие клетки закрашены. Потом отметьте их на пустом поле.',
  run(ctx) {
    const SIDE = 5, CELLS = SIDE * SIDE;
    // Filled cells, then two kinds of symbols, then three.
    const rounds = byLevel(
      [{ plain: 6 }, { plain: 6 }, { plain: 7 }],
      [{ marks: [2, 2] }, { marks: [3, 2] }, { marks: [3, 3] }],
      [{ marks: [2, 1, 1] }, { marks: [2, 2, 1] }, { marks: [2, 2, 2] }],
      [{ marks: [2, 2, 2] }, { marks: [3, 2, 2] }, { marks: [3, 3, 2] }]);
    let n = 0;
    next();

    function next() {
      if (n >= rounds.length) return ctx.finish();
      const r = rounds[n];
      const withMarks = !!r.marks;
      const count = withMarks ? r.marks.reduce((a, b) => a + b) : r.plain;
      const kinds = withMarks ? r.marks.length : 1;
      let brush = 0;   // with three symbols: the one that is being placed
      const spots = sample(Array.from({ length: CELLS }, (_, k) => k), count);
      // truth and marked: cell index -> kind (0 for a plain filled cell, 0 or 1 for symbols).
      const truth = new Map(spots.map((k, j) => [k, withMarks ? r.marks.findIndex((_, m) => j < r.marks.slice(0, m + 1).reduce((a, b) => a + b)) : 0]));
      const marked = new Map();
      let phase = 'look', ok = false;   // look, mark, miss (some marks are wrong), done
      draw();

      function tap(k) {
        if (!withMarks) {
          if (marked.has(k)) marked.delete(k); else if (marked.size < count) marked.set(k, 0);
        } else if (kinds > 2) {
          if (marked.get(k) === brush) marked.delete(k); else if (marked.has(k) || marked.size < count) marked.set(k, brush);
        } else if (!marked.has(k)) {
          if (marked.size < count) marked.set(k, 0);
        } else if (marked.get(k) === 0) marked.set(k, 1);
        else marked.delete(k);
        draw();
      }

      function face(kind) { return withMarks ? pictureOf(MARKS[kind]) : ''; }

      function draw() {
        const cells = Array.from({ length: CELLS }, (_, k) => {
          const t = truth.get(k), m = marked.get(k);
          if (phase === 'look') return el('div', { class: 'mcell' + (t === undefined ? '' : withMarks ? ' sym' : ' on') }, t === undefined ? '' : face(t));
          if (phase === 'mark') {
            return el('button', {
              class: 'mcell' + (m === undefined ? '' : withMarks ? ' sym' : ' on'),
              'aria-label': 'Клетка ' + (k + 1),
              onclick: () => tap(k),
            }, m === undefined ? '' : face(m));
          }
          if (phase === 'miss') return el('div', { class: 'mcell' + (m === undefined ? '' : m === t ? (withMarks ? ' sym okcell' : ' on ok') : ' wrongcell') }, m === undefined ? '' : m === t || withMarks ? face(m) : '✕');
          if (t === undefined) return el('div', { class: 'mcell' + (m === undefined ? '' : ' wrongcell') }, m === undefined ? '' : '✕');
          if (m === t) return el('div', { class: 'mcell ' + (withMarks ? 'sym okcell' : 'on ok') }, face(t));
          return el('div', { class: 'mcell missed' + (withMarks ? ' sym' : '') }, withMarks ? face(t) : '•');
        });
        const lookText = withMarks
          ? 'Запомните, где ' + listed(MARK_NAMES.slice(0, kinds)) + '.'
          : 'Запомните закрашенные клетки.';
        const markText = withMarks ? 'Верните значки на места.' : 'Отметьте клетки, которые были закрашены.';
        const markHint = kinds > 2 ? 'Выберите значок внизу, потом нажмите на клетку. Поставлено: ' + marked.size + ' из ' + count + '.' : withMarks
          ? 'Нажмите на клетку: появится ' + MARK_NAMES[0] + '. Ещё раз: ' + MARK_NAMES[1] + '. Ещё раз: пусто. Поставлено: ' + marked.size + ' из ' + count + '.'
          : 'Нажимайте на клетки. Отмечено: ' + marked.size + ' из ' + count + '. Нажмите ещё раз, чтобы снять отметку.';
        const lookHint = withMarks
          ? capital(r.marks.map((m, i) => MARK_NAMES[i] + ' — ' + m).join(', ')) + '. Не спешите.'
          : 'Закрашено клеток: ' + count + '. Не спешите.';
        const wrong = () => [...marked.keys()].filter((k) => marked.get(k) !== truth.get(k));
        show(
          ctx.head(phase === 'look' ? lookText : markText),
          counter(n, rounds.length, 'Поле'),
          el('div', { class: 'matrix' + (kinds > 2 ? ' small' : '') }, cells),
          phase === 'mark' && kinds > 2 ? el('div', { class: 'brushes' }, r.marks.map((_, i) => el('button', { class: 'btn' + (brush === i ? ' on' : ''), 'aria-label': MARK_NAMES[i], 'aria-pressed': String(brush === i), onclick: () => { brush = i; draw(); } }, pictureOf(MARKS[i])))) : null,
          phase === 'look' ? el('p', { class: 'hint' }, lookHint) : null,
          phase === 'mark' ? el('p', { class: 'hint' }, markHint) : null,
          phase === 'miss' ? feedback(false, MISS) : phase === 'done' ? (ok ? feedback(true, 'Верно.') : solution(withMarks ? 'Красным показано, как было.' : 'Точкой отмечено то, что пропущено.')) : null,
          el('div', { class: 'spacer' }),
          phase === 'look' ? el('button', { class: 'btn primary', onclick: () => { phase = 'mark'; draw(); } }, 'Отметить клетки') : null,
          phase === 'mark' ? el('button', {
            class: 'btn primary', disabled: marked.size !== count,
            onclick: () => { ok = [...truth].every(([k, t]) => marked.get(k) === t); phase = ok ? 'done' : 'miss'; draw(); },
          }, 'Проверить') : null,
          phase === 'miss' ? fixRow(() => { wrong().forEach((k) => marked.delete(k)); phase = 'mark'; draw(); }, () => { wrong().forEach((k) => marked.delete(k)); phase = 'done'; draw(); }) : null,
          phase === 'done' ? el('button', { class: 'btn primary', onclick: () => { n++; next(); } }, 'Дальше') : null,
        );
      }
    }
  },
});

// Pairs: classic concentration, no time pressure.
// Harder than the first build: 8 pairs, and all pictures come from one family, so they look alike.
const PIC_MIXED = ['🌷', '🍎', '🐟', '🚗', '🏠', '☂️', '🔑', '🦋'];
const PIC_SETS = [
  ['🌷', '🌻', '🌹', '🌺', '🌸', '🌼', '💐', '🏵️', '🍀', '🌾'],
  ['🍎', '🍐', '🍊', '🍋', '🍑', '🍒', '🍓', '🍇', '🍉', '🥝'],
  ['🌲', '🌳', '🌴', '🌵', '🍀', '🍁', '🍂', '🌿', '🌱', '🍃', 'берёза', 'рябина', 'шишка', 'жёлудь'],
  ['ландыш', 'василёк', 'мак', 'ирис', 'нарцисс', 'одуванчик', 'колокольчик', 'ромашка', 'анютины глазки', 'сирень'],
  ['снегирь', 'синица', 'дятел', 'ласточка', 'аист', '🐦', '🦢', '🦉', '🦆', '🐔'],
  ['лабрадор', 'такса', 'далматин', '🐕', '🦊', '🐺', '🐈', '🐻', '🐑', '🐐'],
];

register({
  id: 'pairs', domain: 'Память', title: 'Найдите пары',
  intro: 'Карточки лежат рубашкой вверх. Открывайте по две и ищите одинаковые.',
  run(ctx) {
    const cards = shuffle(byLevel(PIC_MIXED, sample(pick(PIC_SETS), 8), sample(pick(PIC_SETS), 10), sample(uniq(PIC_SETS[0].concat(PIC_SETS[pick([2, 3])])), 12)).flatMap((p) => [p, p]));
    const open = new Set();   // matched
    let turned = [];          // currently face up, not matched
    let last = null, misses = 0;
    draw();

    function draw() {
      const complete = open.size === cards.length;
      show(
        ctx.head('Найдите одинаковые карточки.'),
        el('div', { class: 'cards' }, cards.map((p, k) => {
          const up = open.has(k) || turned.includes(k);
          return el('button', {
            class: 'card' + (up ? ' up' : '') + (open.has(k) ? ' matched' : ''),
            'aria-label': up ? 'Карточка открыта' : 'Карточка ' + (k + 1),
            disabled: up,
            onclick: () => flip(k),
          }, up ? pictureOf(p) : '');
        })),
        complete
          ? feedback(true, 'Все пары найдены.')
          : last === 'hit' ? feedback(true, 'Пара найдена.')
            : last === 'miss' ? solution('Не пара. Запомните их и откройте другую карточку.')
              : el('p', { class: 'hint' }, turned.length === 1 ? 'Теперь откройте вторую карточку.' : 'Нажмите на любую карточку.'),
        el('div', { class: 'spacer' }),
        complete ? el('button', { class: 'btn primary', onclick: () => ctx.finish() }, 'Дальше') : null,
      );
    }

    function flip(k) {
      if (turned.length === 2) turned = [];   // previous mismatch stays visible until the next tap
      turned.push(k);
      last = null;
      if (turned.length === 2) {
        if (cards[turned[0]] === cards[turned[1]]) { turned.forEach((i) => open.add(i)); turned = []; last = 'hit'; }
        else { last = 'miss'; misses++; }
        // Nobody finds all pairs without a miss: about one miss for a pair is a good game.
        const fair = cards.length / 2 * 1.3;
        ctx.score(misses <= fair ? 1 : fair / misses);
      }
      draw();
    }
  },
});
