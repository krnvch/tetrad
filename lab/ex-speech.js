'use strict';

/* Речь */

function canForm(word, letters) {
  const pool = letters.split('');
  for (const ch of word) {
    const i = pool.indexOf(ch);
    if (i === -1) return false;
    pool.splice(i, 1);
  }
  return true;
}

// How many words to find and how long they have to be.
const WORDS_TASK = [{ goal: 4, min: 3 }, { goal: 5, min: 3 }, { goal: 5, min: 4 }, { goal: 5, min: 5 }];
const letterCount = (n) => (n === 3 ? 'три буквы' : n === 4 ? 'четыре буквы' : 'пять букв');
// Accepted answers: common nouns, nominative. Hand-made lists, filtered to what the letters allow.
const BASE_WORDS = {
  'САДОВНИК': [
  'сад', 'сода', 'вода', 'сова', 'вид', 'диван', 'кино', 'сок', 'нос', 'сон', 'вина', 'вино',
  'кон', 'док', 'код', 'сани', 'оса', 'ива', 'коса', 'киса', 'диск', 'воин', 'свинка', 'свод',
  'садик', 'дно', 'воск', 'носик', 'сан', 'ода', 'кода', 'квас', 'нива', 'овин', 'диво', 'синод',
  'скан', 'доска', 'сводка', 'диско', 'донка', 'совка', 'косина', 'осина', 'вика', 'ион',
  'сводник', 'нок', 'сивка', 'носка', 'дока', 'садовник',
  'икона', 'садок', 'анис', 'иск', 'инок', 'диакон', 'водник', 'дива', 'анод', 'ковид', 'новик', 'сак', 'внос', 'вис',
  ],
  'КАПИТАН': [
  'пакт', 'танк', 'кит', 'тина', 'нитка', 'паника', 'кант', 'пинта', 'капа', 'пат', 'накат', 'тип',
  'акт', 'кипа', 'пика', 'капитан', 'панк', 'пак', 'тик', 'антик', 'пан', 'канат', 'тапка', 'пик', 'пинка', 'акант', 'тан', 'кап',
  ],
  'КАРТИНА': [
  'карта', 'кит', 'тина', 'нитка', 'карат', 'рана', 'кара', 'икра', 'тиран', 'рак', 'танк', 'тик',
  'рант', 'кран', 'ранка', 'арка', 'тара', 'акт', 'катар', 'накат', 'карт', 'трак', 'картина', 'кант', 'антик', 'нарта', 'ринк',
  'тир', 'канат', 'таран', 'ратник', 'аркан', 'ракита', 'арника', 'тиара', 'акр', 'натирка', 'кантри', 'аир', 'катран', 'натр', 'акант',
  ],
};
for (const [base, list] of Object.entries(BASE_WORDS)) BASE_WORDS[base] = uniq(list).filter((w) => canForm(w, base.toLowerCase()));

register({
  id: 'words', domain: 'Речь', title: 'Слова из слова',
  intro: 'Составьте слова из букв одного слова.',
  run(ctx) {
    const base = fresh('words', Object.keys(BASE_WORDS));
    const { goal, min } = WORDS_TASK[state.level - 1];
    const accepted = BASE_WORDS[base].filter((w) => w.length >= min);
    const letters = base.split('');
    let picked = [];
    const found = [];
    let msg = null, tipWord = null;
    draw();

    function hintWord() {
      const w = accepted.find((x) => !found.includes(x) && x.length <= min + 1) || accepted.find((x) => !found.includes(x));
      if (!tipWord || tipWord.word !== w) {
        tipWord = clueBox('Есть такое слово. Первая буква — ' + w[0].toUpperCase() + '.', wordBoxes(w));
        tipWord.word = w;
      }
      picked = []; msg = null;
      draw();
      tipWord.play();
      Motion.lift([app.querySelectorAll('.tile')[letters.indexOf(w[0].toUpperCase())]]);
    }

    function draw() {
      const word = picked.map((k) => letters[k]).join('');
      const complete = found.length >= goal;
      const tip = picked.length === 0
        ? (found.length ? '' : 'Нажимайте на буквы по очереди.')
        : picked.length < min
          ? 'Нужно ' + letterCount(min) + ' или больше.'
          : 'Получилось слово? Нажмите «Добавить».';
      show(
        ctx.head('Составьте ' + goal + (goal < 5 ? ' слова' : ' слов') + '. В каждом ' + letterCount(min) + ' или больше.', complete ? null : { hint: hintWord }),
        el('div', { class: 'word', 'aria-live': 'polite' }, word || ' '),
        el('div', { class: 'tiles' }, letters.map((ch, k) => el('button', {
          class: 'tile' + (picked.includes(k) ? ' used' : ''),
          disabled: complete || picked.includes(k),
          onclick: () => { picked.push(k); msg = null; draw(); },
        }, ch))),
        complete ? null : el('div', { class: 'row' },
          el('button', { class: 'btn', disabled: picked.length === 0, onclick: () => { picked.pop(); msg = null; draw(); } }, eraseLabel()),
          el('button', { class: 'btn' + (picked.length >= min ? ' primary' : ''), disabled: picked.length === 0, onclick: add }, 'Добавить'),
        ),
        complete ? feedback(true, 'Все ' + (goal < 5 ? 'четыре слова' : 'пять слов') + ' найдены.') : msg || tipWord || el('p', { class: 'hint' }, tip || '\u00a0'),
        el('p', { class: 'note' }, 'Найдено: ' + found.length + ' из ' + goal),
        el('ul', { class: 'found' }, found.map((w) => el('li', {}, w))),
        el('div', { class: 'spacer' }),
        complete ? el('button', {
          class: 'btn primary',
          onclick: () => ctx.finish(),
        }, 'Дальше') : null,
      );
    }

    function add() {
      const w = picked.map((k) => letters[k]).join('').toLowerCase();
      if (w.length < min) msg = note('Нужно ' + letterCount(min) + ' или больше.');
      else if (found.includes(w)) msg = note('Слово «' + w + '» уже есть.');
      else if (accepted.includes(w)) { found.push(w); tipWord = null; msg = feedback(true, 'Слово «' + w + '» принято.'); }
      else msg = note('Не знаю слова «' + w + '». Попробуйте другое.');   // the list is short: it is not her mistake
      picked = [];
      draw();
    }
  },
});

// Anagram: put the mixed letters in order.
// Level 1: five letters. Level 2: six or seven. Level 3: the same words, but the theme is not named.
const ANAGRAMS = {
  short: ['ЛЕЙКА', 'ВИШНЯ', 'БУКЕТ', 'ГРУША', 'СЛИВА', 'АСТРА', 'ЛИЛИЯ', 'УКРОП', 'ШЛАНГ'],
  long: ['ГРЯДКА', 'КЛУМБА', 'ТЕПЛИЦА', 'РОМАШКА', 'ЛАНДЫШ', 'КАЛИТКА', 'СИРЕНЬ', 'УРОЖАЙ', 'РАССАДА', 'ЛОПАТА', 'КАПУСТА', 'ОГУРЕЦ'],
  huge: ['ПОДСОЛНУХ', 'ВИНОГРАД', 'ПЕТРУШКА', 'СМОРОДИНА', 'КРЫЖОВНИК', 'ОДУВАНЧИК', 'ЗЕМЛЯНИКА', 'КАРТОФЕЛЬ', 'КУКУРУЗА', 'САДОВНИК', 'КОРЗИНКА', 'ЛЕСТНИЦА'],   // eight letters or nine
};
// The same letters make another true word.
const ANAGRAM_TWINS = { 'РОМАШКА': ['МОШКАРА'], 'СЛИВА': ['ВИСЛА'] };

register({
  id: 'anagram', domain: 'Речь', title: 'Анаграмма',
  intro: 'Буквы перемешаны. Соберите из них слово.',
  run(ctx) {
    const items = freshSome('anagram' + (state.level > 3 ? 4 : state.level > 1 ? 2 : 1), byLevel(ANAGRAMS.short, ANAGRAMS.long, ANAGRAMS.long, ANAGRAMS.huge), 3);
    let n = 0;
    next();

    function next() {
      if (n >= items.length) return ctx.finish();
      const target = items[n];
      let letters;
      do { letters = shuffle(target.split('')); } while (letters.join('') === target);
      let picked = [], checked = false, ok = false, clue = null, solved = false;
      draw();

      function draw() {
        const word = picked.map((k) => letters[k]).join('');
        const full = picked.length === letters.length;
        show(
          ctx.head('Соберите одно слово. Нужны все буквы.', checked ? null : {
            // Every press puts the next right letter; letters that stand right stay.
            hint: full && word === target ? null : () => {
              let k = 0;
              while (k < picked.length && letters[picked[k]] === target[k]) k++;
              const cut = k < picked.length;
              picked = picked.slice(0, k);
              picked.push(letters.findIndex((ch, i) => ch === target[k] && !picked.includes(i)));
              clue = (cut ? 'Лишнее убрали. ' : '') + (k ? 'Дальше' : 'Первая буква') + ' — ' + target[k] + '.';
              draw();
            },
            solve: () => { solved = true; checked = true; draw(); },
          }),
          counter(n, items.length, 'Слово'),
          state.level < 3 ? el('p', { class: 'hint' }, 'Тема: сад и огород.') : null,
          clue && !checked ? clueBox(clue) : null,
          el('div', { class: 'word' + (checked && !solved ? (ok ? ' ok' : ' bad') : '') }, solved ? target : word || ' '),
          el('div', { class: 'tiles' }, letters.map((ch, k) => el('button', {
            class: 'tile' + (picked.includes(k) ? ' used' : ''),
            disabled: checked || picked.includes(k),
            onclick: () => { picked.push(k); clue = null; draw(); },
          }, ch))),
          checked
            ? (solved ? solution('Это слово: ' + target + '.') : feedback(ok, ok ? (word === target ? 'Верно.' : 'Верно. Есть и другое слово: ' + target + '.') : AGAIN))
            : [
              el('button', { class: 'btn', disabled: picked.length === 0, onclick: () => { picked.pop(); draw(); } }, eraseLabel()),
              hintLine(n === 0 && !full && 'Нажимайте на буквы по порядку.'),
            ],
          el('div', { class: 'spacer' }),
          checked && !ok && !solved ? fixRow(() => {
            // The right beginning stays.
            let k = 0;
            while (word[k] === target[k]) k++;
            picked = picked.slice(0, k);
            clue = k ? 'Начало верное: ' + target.slice(0, k) + '.' : null;
            checked = false;
            draw();
          }, () => { solved = true; draw(); }) : checked
            ? el('button', { class: 'btn primary', onclick: () => { n++; next(); } }, 'Дальше')
            : el('button', {
              class: 'btn primary', disabled: !full,
              onclick: () => { ok = word === target || (ANAGRAM_TWINS[target] || []).includes(word); checked = true; draw(); },
            }, 'Проверить'),
        );
      }
    }
  },
});

// Missing letters.
// Checked by hand: with the vowels before the ending hidden, only one word fits.
const GAP_WORDS = ['ТЮЛЬПАН', 'ГЕОРГИН', 'ПОДСОЛНУХ', 'СМОРОДИНА', 'КРЫЖОВНИК', 'ПЕТРУШКА', 'ГЛАДИОЛУС', 'НАСТУРЦИЯ', 'СКАМЕЙКА', 'ПАЛИСАДНИК', 'ВИНОГРАД', 'ОРХИДЕЯ', 'ОДУВАНЧИК', 'КОЛОКОЛЬЧИК'];
const GAP_SHORT = ['ЛАНДЫШ', 'КАШТАН', 'ЖАСМИН', 'ОГУРЕЦ', 'СИРЕНЬ', 'ФИАЛКА', 'РЕДИСКА', 'КАПУСТА', 'ТОПОЛЬ', 'ВАСИЛЁК', 'КУВШИН'];
// Long words: with four letters hidden there is still only one that fits.
const GAP_LONG = ['ПОДСОЛНУХ', 'СМОРОДИНА', 'КРЫЖОВНИК', 'ГЛАДИОЛУС', 'НАСТУРЦИЯ', 'ПАЛИСАДНИК', 'ОДУВАНЧИК', 'ВИНОГРАД', 'ЗЕМЛЯНИКА', 'ПЕТРУШКА'];
const VOWELS = 'АЕЁИОУЫЭЮЯ';

// Step 3 hides a consonant too, step 4 hides two.
function makeGaps(word) {
  // The last letter stays: without it ВИШНЯ and ВИШНИ are both right.
  const vowelPos = word.split('').map((ch, i) => (VOWELS.includes(ch) && i < word.length - 1 ? i : -1)).filter((i) => i >= 0);
  const solid = word.split('').map((ch, i) => (i && !VOWELS.includes(ch) && ch !== 'Ь' ? i : -1)).filter((i) => i >= 0);
  const hard = state.level > 2, more = state.level > 3;
  const gaps = sample(vowelPos, 2).concat(hard ? sample(solid, more ? 2 : 1) : []).sort((a, b) => a - b);
  const right = gaps.map((i) => word[i]);
  // Е and Ё never stand together: many people read them as one letter.
  const extra = shuffle((hard ? 'АЕИОУРСТНЛК' : right.includes('Ё') ? VOWELS.replace('Е', '') : VOWELS.replace('Ё', '')).split('').filter((v) => !right.includes(v) && !(v === 'Е' && right.includes('Ё')))).slice(0, (more ? 8 : 6) - uniq(right).length);
  return {
    parts: word.split('').map((ch, i) => (gaps.includes(i) ? null : ch)),
    options: shuffle(uniq(right).concat(extra)),
    check: (f) => f.every((v, k) => v.replace('Ё', 'Е') === right[k].replace('Ё', 'Е')),
    fills: right,
    solution: word,
  };
}

register({
  id: 'gaps', domain: 'Речь', title: 'Пропущенные буквы',
  intro: 'В слове пропущены буквы. Вставьте их.',
  run(ctx) {
    slotFill(ctx, freshSome('gaps' + (state.level > 3 ? 4 : state.level > 1 ? 2 : 1), byLevel(GAP_SHORT, GAP_WORDS, GAP_WORDS, GAP_LONG), 4).map(makeGaps), { instruction: 'Вставьте буквы.', word: 'Слово', kind: 'letters', what: 'букву' });
  },
});

// Odd word out.
// By level: groups far apart, groups close to each other, one fine difference.
const ODD = [
  [
    { w: ['январь', 'вторник', 'март', 'август'], r: 'вторник', note: 'Вторник — день недели, остальные — месяцы.' },
    { w: ['Нил', 'Амазонка', 'Дунай', 'Эверест'], r: 'Эверест', note: 'Эверест — гора, остальные — реки.' },
    { w: ['шёлк', 'ситец', 'лён', 'кирпич'], r: 'кирпич', note: 'Кирпич — не ткань.' },
    { w: ['кошка', 'собака', 'лошадь', 'чашка'], r: 'чашка', note: 'Чашка — посуда, остальные — животные.' },
    { w: ['стол', 'стул', 'шкаф', 'облако'], r: 'облако', note: 'Облако — не мебель.' },
    { w: ['хлеб', 'сыр', 'масло', 'молоток'], r: 'молоток', note: 'Молоток — инструмент, остальное — еда.' },
    { w: ['дуб', 'клён', 'липа', 'тарелка'], r: 'тарелка', note: 'Тарелка — посуда, остальные — деревья.' },
    { w: ['утка', 'гусь', 'лебедь', 'трактор'], r: 'трактор', note: 'Трактор — машина, остальные — птицы.' },
    { w: ['ручка', 'карандаш', 'мел', 'подушка'], r: 'подушка', note: 'Подушкой не пишут.' },
    { w: ['красный', 'синий', 'зелёный', 'круглый'], r: 'круглый', note: 'Круглый — это форма, остальные — цвета.' },
    { w: ['апельсин', 'лимон', 'мандарин', 'ложка'], r: 'ложка', note: 'Ложка — не фрукт.' },
  ],
  [
    { w: ['роза', 'тюльпан', 'пион', 'берёза'], r: 'берёза', note: 'Берёза — дерево, остальные — цветы.' },
    { w: ['лейка', 'секатор', 'грабли', 'клумба'], r: 'клумба', note: 'Клумба — место, остальные — инструменты.' },
    { w: ['чайник', 'кастрюля', 'сковорода', 'скатерть'], r: 'скатерть', note: 'Скатерть — не посуда.' },
    { w: ['сорока', 'синица', 'пчела', 'снегирь'], r: 'пчела', note: 'Пчела — насекомое, остальные — птицы.' },
    { w: ['сапоги', 'туфли', 'тапочки', 'варежки'], r: 'варежки', note: 'Варежки надевают на руки, остальное — на ноги.' },
    { w: ['врач', 'учитель', 'повар', 'сосед'], r: 'сосед', note: 'Сосед — не профессия.' },
    { w: ['щука', 'карп', 'окунь', 'дельфин'], r: 'дельфин', note: 'Дельфин — не рыба, он дышит воздухом.' },
    { w: ['метр', 'сантиметр', 'километр', 'литр'], r: 'литр', note: 'Литр — мера объёма, остальные — меры длины.' },
    { w: ['пальто', 'куртка', 'шуба', 'чемодан'], r: 'чемодан', note: 'Чемодан — не одежда.' },
    { w: ['река', 'озеро', 'море', 'мост'], r: 'мост', note: 'Мост строят люди, остальное — водоёмы.' },
    { w: ['автобус', 'трамвай', 'поезд', 'вокзал'], r: 'вокзал', note: 'Вокзал — место, остальное — транспорт.' },
    { w: ['лето', 'зима', 'осень', 'январь'], r: 'январь', note: 'Январь — месяц, остальные — времена года.' },
  ],
  [
    { w: ['скрипка', 'гитара', 'флейта', 'арфа'], r: 'флейта', note: 'Флейта — духовой инструмент, остальные — струнные.' },
    { w: ['малина', 'смородина', 'крыжовник', 'яблоко'], r: 'яблоко', note: 'Яблоко растёт на дереве, остальные — на кустах.' },
    { w: ['морковь', 'свёкла', 'редис', 'огурец'], r: 'огурец', note: 'Огурец растёт над землёй, остальные — корнеплоды.' },
    { w: ['сосна', 'ель', 'кедр', 'дуб'], r: 'дуб', note: 'У дуба листья, у остальных — хвоя.' },
    { w: ['муравей', 'пчела', 'жук', 'паук'], r: 'паук', note: 'У паука восемь ног, он не насекомое. У остальных шесть.' },
    { w: ['минута', 'час', 'сутки', 'часы'], r: 'часы', note: 'Часы — прибор, остальные — меры времени.' },
    { w: ['писатель', 'поэт', 'драматург', 'читатель'], r: 'читатель', note: 'Читатель читает, остальные пишут.' },
    { w: ['золото', 'серебро', 'медь', 'янтарь'], r: 'янтарь', note: 'Янтарь — не металл, а застывшая смола.' },
    { w: ['вальс', 'танго', 'полька', 'ария'], r: 'ария', note: 'Арию поют, остальное танцуют.' },
    { w: ['треугольник', 'квадрат', 'круг', 'куб'], r: 'куб', note: 'Куб объёмный, остальные фигуры плоские.' },
    { w: ['масло', 'сыр', 'творог', 'мёд'], r: 'мёд', note: 'Мёд делают пчёлы, остальное — из молока.' },
    { w: ['ласточка', 'соловей', 'журавль', 'воробей'], r: 'воробей', note: 'Воробей зимует дома, остальные улетают.' },
  ],
  // Step 4: not words but pairs. One has to name what ties the two words together.
  [
    { w: ['букет — цветок', 'стая — птица', 'лес — дерево', 'чашка — ложка'], r: 'чашка — ложка', note: 'В остальных парах целое и то, из чего оно состоит.' },
    { w: ['врач — больница', 'учитель — школа', 'повар — кухня', 'моряк — рыбак'], r: 'моряк — рыбак', note: 'Остальные пары: кто и где работает.' },
    { w: ['зима — лето', 'день — ночь', 'мороз — жара', 'дождь — зонт'], r: 'дождь — зонт', note: 'В остальных парах противоположности.' },
    { w: ['пчела — мёд', 'корова — молоко', 'курица — яйцо', 'лошадь — сено'], r: 'лошадь — сено', note: 'Мёд, молоко и яйца человек получает от них. Сено лошадь ест.' },
    { w: ['молоток — гвоздь', 'ключ — замок', 'отвёртка — шуруп', 'топор — пила'], r: 'топор — пила', note: 'В остальных парах инструмент и то, к чему он подходит.' },
    { w: ['щенок — собака', 'котёнок — кошка', 'телёнок — корова', 'воробей — ворона'], r: 'воробей — ворона', note: 'В остальных парах детёныш и взрослый.' },
    { w: ['хлеб — мука', 'сыр — молоко', 'вино — виноград', 'чай — чашка'], r: 'чай — чашка', note: 'В остальных парах: что и из чего сделано.' },
    { w: ['глаз — видеть', 'ухо — слышать', 'нос — нюхать', 'рука — палец'], r: 'рука — палец', note: 'В остальных парах орган и что он делает.' },
    { w: ['медведь — берлога', 'птица — гнездо', 'лиса — нора', 'заяц — морковь'], r: 'заяц — морковь', note: 'В остальных парах зверь или птица и дом.' },
    { w: ['год — месяц', 'неделя — день', 'час — минута', 'утро — вечер'], r: 'утро — вечер', note: 'В остальных парах целое и его часть.' },
    { w: ['маляр — кисть', 'дворник — метла', 'дровосек — топор', 'портной — костюм'], r: 'портной — костюм', note: 'В остальных парах работник и его инструмент.' },
    { w: ['большой — огромный', 'холодный — ледяной', 'старый — древний', 'смелый — трусливый'], r: 'смелый — трусливый', note: 'В остальных парах второе слово сильнее первого.' },
  ],
];

register({
  id: 'odd', domain: 'Речь', title: 'Лишнее слово',
  intro: 'Три слова связаны по смыслу, одно лишнее. Найдите его.',
  run(ctx) {
    quiz(ctx, freshSome('odd' + state.level, ODD[state.level - 1].map((o) => o.r), 4).map((r) => ODD[state.level - 1].find((o) => o.r === r)).map((o) => ({ prompt: state.level > 3 ? 'Какая пара лишняя?' : 'Какое слово лишнее?', options: shuffle(o.w), right: o.r, note: o.note })),
      state.level > 3 ? { instruction: 'Найдите лишнюю пару.', word: 'Вопрос', hint: 'Три пары связаны одинаково, одна по-другому.', help: true, tip: 'Зачёркнутые точно не лишние. Чем связаны слова в них?' }
        : { instruction: 'Найдите лишнее слово.', word: 'Вопрос', hint: 'Нажмите на лишнее слово.', grid: true, help: true, tip: 'Три слова — из одной группы. Зачёркнутые точно не лишние.' });
  },
});

// Proverbs.
const PROVERBS = [
  { s: 'Что посеешь, …', r: 'то и пожнёшь', w: ['то и вырастет', 'тем и богат', 'то и съешь'] },
  { s: 'Готовь сани летом, …', r: 'а телегу зимой', w: ['а дрова осенью', 'а лодку весной', 'пока снег не выпал'] },
  { s: 'Семь раз отмерь, …', r: 'один раз отрежь', w: ['на восьмой отрежь', 'а потом подумай', 'один раз запиши'] },
  { s: 'Тише едешь — …', r: 'дальше будешь', w: ['позже приедешь', 'целее будешь', 'больше увидишь'] },
  { s: 'Цыплят по осени …', r: 'считают', w: ['продают', 'кормят', 'выпускают'] },
  { s: 'Без труда не вытащишь …', r: 'и рыбку из пруда', w: ['и ведро из колодца', 'и репку из земли', 'и ложку из кармана'] },
  { s: 'Старый друг лучше …', r: 'новых двух', w: ['нового дома', 'любого соседа', 'ста монет'] },
  { s: 'Под лежачий камень …', r: 'вода не течёт', w: ['трава не растёт', 'рука не пролезет', 'никто не смотрит'] },
  { s: 'Любишь кататься — …', r: 'люби и саночки возить', w: ['люби и мороз', 'купи лошадь', 'не бойся упасть'] },
  { s: 'Куй железо, …', r: 'пока горячо', w: ['пока светло', 'пока не остыл чай', 'пока есть силы'] },
  { s: 'Как аукнется, …', r: 'так и откликнется', w: ['так и забудется', 'так и останется', 'тем и кончится'] },
  { s: 'В гостях хорошо, …', r: 'а дома лучше', w: ['а в пути веселее', 'а летом теплее', 'а завтра пора'] },
  { s: 'Не красна изба углами, …', r: 'а красна пирогами', w: ['а сильна хозяином', 'а богата гостями', 'а тепла печкой'] },
  { s: 'По одёжке встречают, …', r: 'по уму провожают', w: ['по делам узнают', 'по речам понимают', 'по шапке вспоминают'] },
  { s: 'Лучше синица в руках, …', r: 'чем журавль в небе', w: ['чем ворона на крыше', 'чем гнездо на ветке', 'чем сорока в поле'] },
  { s: 'Слово не воробей: …', r: 'вылетит — не поймаешь', w: ['в клетку не посадишь', 'зёрнышек не просит', 'скажешь — забудешь'] },
  { s: 'Не имей сто рублей, …', r: 'а имей сто друзей', w: ['а имей свой огород', 'а найди один клад', 'а живи без долгов'] },
  { s: 'Аппетит приходит …', r: 'во время еды', w: ['после долгой прогулки', 'вместе с гостями', 'ближе к ужину'] },
  { s: 'Не всё то золото, …', r: 'что блестит', w: ['что дорого', 'что жёлтое', 'что лежит в сундуке'] },
];

// Word order in Russian is free: these orders are right as well, for a beginning and for an ending.
const SAME_WORDS = {
  'готовь сани летом': ['готовь летом сани', 'летом готовь сани', 'летом сани готовь', 'сани готовь летом', 'сани летом готовь'],
  'семь раз отмерь': ['отмерь семь раз'], 'один раз отрежь': ['отрежь один раз', 'раз отрежь один'], 'а телегу зимой': ['а зимой телегу'],
  'цыплят по осени': ['по осени цыплят'], 'без труда не вытащишь': ['не вытащишь без труда'], 'и рыбку из пруда': ['из пруда и рыбку', 'и из пруда рыбку'],
  'старый друг лучше': ['лучше старый друг', 'друг старый лучше'], 'вода не течёт': ['не течёт вода'],
  'в гостях хорошо': ['хорошо в гостях'], 'а дома лучше': ['а лучше дома'],
  'не красна изба углами': ['изба не красна углами', 'изба красна не углами', 'не углами красна изба', 'не углами изба красна', 'не красна углами изба', 'изба не углами красна', 'красна изба не углами', 'красна не углами изба', 'углами изба не красна', 'углами не красна изба'],
  'а красна пирогами': ['а пирогами красна'], 'по одёжке встречают': ['встречают по одёжке'], 'по уму провожают': ['провожают по уму'],
  'лучше синица в руках': ['синица в руках лучше', 'лучше в руках синица', 'в руках синица лучше', 'в руках лучше синица', 'синица лучше в руках'], 'чем журавль в небе': ['чем в небе журавль'],
  'слово не воробей': ['не воробей слово'], 'не имей сто рублей': ['сто рублей не имей'], 'а имей сто друзей': ['а сто друзей имей'], 'люби и саночки возить': ['люби и возить саночки', 'и саночки возить люби', 'и саночки люби возить', 'саночки и возить люби', 'люби саночки и возить'],
  'не всё то золото': ['то не всё золото', 'то золото не всё', 'не всё золото то'],
};
// Cut an ending into words. Level 3 adds two words from the wrong endings.
const bare = (t) => t.toLowerCase().split(/[^а-яё]+/).filter(Boolean);
// Three words or more: two words are no puzzle.
// Step 4 goes backward: the ending is shown, the beginning has to be put together.
function puzzleLines(kind, list, count) {
  if (state.level > 3) {
    const long = list.filter((p) => bare(p.s).length > 2 && bare(p.s).length < 7);
    return freshSome(kind + '4', long.map((p) => p.s), count).map((s) => long.find((p) => p.s === s)).map((p) => {
      const words = bare(p.s), others = uniq(bare((p.ws || list.filter((x) => x !== p).map((x) => x.s)).join(' '))).filter((w) => w.length > 2 && !words.includes(w));
      return { prompt: '… ' + p.r + (/[?!]$/.test(p.r) ? '' : '.'), words, alts: SAME_WORDS[words.join(' ')], extra: sample(others, 2), full: p.s, note: p.by || p.s.replace(/\s*…$/, '') + ' ' + p.r + '.' };
    });
  }
  const long = list.filter((p) => bare(p.r).length > 2);
  return freshSome(kind, long.map((p) => p.s), count).map((s) => long.find((p) => p.s === s)).map((p) => {
    const words = bare(p.r);
    const others = uniq(bare(p.w.join(' '))).filter((w) => w.length > 2 && !words.includes(w));
    return { prompt: p.s, words, alts: SAME_WORDS[words.join(' ')], extra: state.level === 3 ? sample(others, 2) : [], full: p.r.replace(/[!.,]+$/, ''), note: p.by };
  });
}

register({
  id: 'proverb', domain: 'Речь', title: 'Закончите пословицу',
  intro: 'Закончите пословицу.',
  run(ctx) {
    if (state.level > 1) return assemble(ctx, puzzleLines('proverb', PROVERBS, 3), { instruction: state.level > 3 ? 'Соберите начало пословицы.' : 'Соберите окончание из слов.', word: 'Пословица' });
    quiz(ctx, freshSome('proverb1', PROVERBS.map((p) => p.s), 3).map((s) => PROVERBS.find((p) => p.s === s)).map((p) => ({ prompt: p.s, options: shuffle([p.r].concat(p.w)), right: p.r })),
      { instruction: 'Закончите пословицу.', word: 'Пословица', hint: 'Нажмите на верное окончание.', help: true });
  },
});
