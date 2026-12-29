'use strict';

/* Two exercises where the habit gives a wrong answer: what is drawn big is small in life,
   and the one who always chases is chased this time. */

/* ---------- as in life ---------- */

// Five things from the smallest to the largest. The sizes must be beyond any doubt.
const LIFE_SETS = [
  [
    { name: 'звери', items: [['🐜', 'муравей'], ['🐁', 'мышь'], ['🐈', 'кошка'], ['🐄', 'корова'], ['🐘', 'слон']] },
    { name: 'двор', items: [['🐝', 'пчела'], ['🐓', 'петух'], ['🐑', 'овца'], ['🐎', 'лошадь'], ['🐋', 'кит']] },
    { name: 'лес', items: [['🐞', 'жучок'], ['🦔', 'ёжик'], ['🐕', 'собака'], ['🐪', 'верблюд'], ['🐋', 'кит']] },
    { name: 'дом', items: [['🔑', 'ключ'], ['👞', 'ботинок'], ['🚲', 'велосипед'], ['🚗', 'машина'], ['🏠', 'дом']] },
    { name: 'дорога', items: [['💍', 'кольцо'], ['📖', 'книга'], ['🚲', 'велосипед'], ['🚌', 'автобус'], ['🚢', 'корабль']] },
    { name: 'дача', items: [['малина', 'малина'], ['свёкла', 'свёкла'], ['лейка', 'лейка'], ['тачка', 'тачка'], ['🏠', 'дом']] },
  ],
  [
    { name: 'плоды', items: [['🫐', 'черника'], ['🍒', 'вишня'], ['🍋', 'лимон'], ['🍍', 'ананас'], ['🌳', 'дерево']] },
    { name: 'живое', items: [['🐞', 'жучок'], ['🐁', 'мышь'], ['🐇', 'кролик'], ['🐕', 'собака'], ['🐎', 'лошадь']] },
    { name: 'вещи', items: [['🔑', 'ключ'], ['🥄', 'ложка'], ['🎻', 'скрипка'], ['🚲', 'велосипед'], ['🚗', 'машина']] },
    { name: 'дорога', items: [['⌚', 'часы'], ['☂️', 'зонт'], ['🚲', 'велосипед'], ['🚗', 'машина'], ['🚌', 'автобус']] },
    { name: 'уют', items: [['пуговица', 'пуговица'], ['варежка', 'варежка'], ['лампа', 'лампа'], ['кресло', 'кресло'], ['🚪', 'дверь']] },
  ],
  [
    { name: 'лес', items: [['🐁', 'мышь'], ['🐿️', 'белка'], ['🐇', 'заяц'], ['🦊', 'лиса'], ['🐺', 'волк']] },
    { name: 'звери', items: [['🦔', 'ёжик'], ['🐈', 'кошка'], ['🦊', 'лиса'], ['🐑', 'овца'], ['🐄', 'корова']] },
    { name: 'дом', items: [['📎', 'скрепка'], ['✏️', 'карандаш'], ['🎻', 'скрипка'], ['🪑', 'стул'], ['🚪', 'дверь']] },
    { name: 'птицы', items: [['🐝', 'пчела'], ['🐦', 'воробей'], ['🐓', 'петух'], ['🦢', 'лебедь'], ['🐎', 'лошадь']] },
    { name: 'прогулка', items: [['🐝', 'пчела'], ['стрекоза', 'стрекоза'], ['дятел', 'дятел'], ['такса', 'такса'], ['далматин', 'далматин']] },
  ],
  // Step 4: seven things.
  [
    { name: 'звери', items: [['🐞', 'жучок'], ['🐁', 'мышь'], ['🐈', 'кошка'], ['🦊', 'лиса'], ['🐺', 'волк'], ['🐎', 'лошадь'], ['🐘', 'слон']] },
    { name: 'дорога', items: [['💍', 'кольцо'], ['📖', 'книга'], ['🧳', 'чемодан'], ['🚲', 'велосипед'], ['🚗', 'машина'], ['🚌', 'автобус'], ['🚢', 'корабль']] },
    { name: 'дом', items: [['📎', 'скрепка'], ['✏️', 'карандаш'], ['🎻', 'скрипка'], ['🪑', 'стул'], ['🚪', 'дверь'], ['🚗', 'машина'], ['🏠', 'дом']] },
    { name: 'сад', items: [['🫐', 'черника'], ['🍒', 'вишня'], ['🍋', 'лимон'], ['🍍', 'ананас'], ['🪑', 'стул'], ['🚪', 'дверь'], ['🌳', 'дерево']] },
    { name: 'дача', items: [['малина', 'малина'], ['слива', 'слива'], ['свёкла', 'свёкла'], ['тыква', 'тыква'], ['тачка', 'тачка'], ['🚗', 'машина'], ['🏠', 'дом']] },
  ],
];
const DRAWN = [1.35, 1.95, 2.65, 3.4, 4.3], DRAWN_SEVEN = [1.2, 1.5, 1.9, 2.3, 2.75, 3.2, 3.7];   // rem

function lifeCard([pic, name], size) {
  return [el('span', { class: 'pic', style: 'font-size: ' + size + 'rem' }, pictureOf(pic)), el('span', {}, name)];
}

register({
  id: 'lifesize', domain: 'Внимание', title: 'Как в жизни', isNew: true,
  intro: 'Размеры перепутаны. Нажимайте от маленького к большому, как в жизни.',
  run(ctx) {
    const sets = LIFE_SETS[state.level - 1], total = 3, names = [];
    while (names.length < total) names.push(fresh('lifesize' + state.level, sets.map((s) => s.name)));
    let n = 0;
    next();

    function next() {
      if (n >= total) return ctx.finish();
      const right = sets.find((s) => s.name === names[n]).items, all = right.map((_, i) => i), last = all.length - 1, sizes = last > 4 ? DRAWN_SEVEN : DRAWN;
      // The smallest thing is drawn as one of the two largest, and the other way round.
      let drawn;
      do { drawn = shuffle(all); } while (drawn[0] < last - 1 || drawn[last] > 1);
      let places;
      do { places = shuffle(all); } while (places.every((p, i) => p === i));
      let put = [], checked = false, solved = false;
      draw();

      function hint() {
        let k = 0;
        while (put[k] === k) k++;
        put = putNext(keepRight(put, all), k);
        draw();
        Motion.swell(app.querySelectorAll('.lifes .cell')[places.indexOf(k)], 60);
      }
      function draw() {
        const full = put.length === all.length && !put.includes(null), ok = full && put.every((p, i) => p === i), miss = checked && !ok && !solved, shown = checked && !miss;
        show(
          ctx.head(shown ? 'Вот как в жизни.' : 'От маленького к большому, как в жизни.', checked ? null : { hint: ok ? null : hint, solve: () => { solved = checked = true; draw(); } }),
          counter(n, total, 'Картинки'),
          // The answer is the same five things in their real order.
          el('div', { class: 'lifes' + (last > 4 ? ' seven' : '') + (shown ? ' real' : '') }, (shown ? all : places).map((p) => {
            const at = shown ? p : put.indexOf(p), bad = miss && at !== p;
            return el('button', {
              class: 'cell life' + (at !== -1 ? ' set' : '') + (checked && !solved ? (bad ? ' nope' : ' hit') : ''), disabled: checked,
              onclick: () => { put = put.includes(p) ? takeOut(put, p) : putNext(put, p); draw(); },
            }, lifeCard(right[p], sizes[shown ? p : drawn[p]]), at === -1 ? null : el('span', { class: 'tick' }, at + 1));
          })),
          checked ? (solved ? solution('Показан верный порядок.') : feedback(ok, ok ? 'Верно.' : MISS))
            : hintLine(full ? 'Чтобы убрать номер, нажмите на картинку.' : n === 0 && !put.length && 'Начните с самого маленького в жизни.'),
          el('div', { class: 'spacer' }),
          miss ? fixRow(() => { checked = false; put = keepRight(put, all); draw(); }, () => { solved = true; draw(); }) : checked
            ? el('button', { class: 'btn primary', onclick: () => { n++; next(); } }, 'Дальше')
            : el('button', { class: 'btn primary', disabled: !full, onclick: () => { checked = true; draw(); } }, 'Проверить'),
        );
        if (shown) app.querySelectorAll('.lifes .pic').forEach((p, i) => Motion.appear(p, 80 + i * 110, 0, 0));
      }
    }
  },
});

/* ---------- who runs away ---------- */

// Nominative, accusative, genitive, instrumental. Only words whose accusative is seen in the ending.
const CHASERS = [
  { name: 'кошка', who: ['кошка', 'кошку', 'кошки', 'кошкой'], prey: ['мышка', 'мышку', 'мышки', 'мышкой'] },
  { name: 'собака', who: ['собака', 'собаку', 'собаки', 'собакой'], prey: ['белка', 'белку', 'белки', 'белкой'] },
  { name: 'лиса', who: ['лиса', 'лису', 'лисы', 'лисой'], prey: ['утка', 'утку', 'утки', 'уткой'] },
  { name: 'акула', who: ['акула', 'акулу', 'акулы', 'акулой'], prey: ['рыбка', 'рыбку', 'рыбки', 'рыбкой'] },
  { name: 'сова', who: ['сова', 'сову', 'совы', 'совой'], prey: ['мышка', 'мышку', 'мышки', 'мышкой'] },
  { name: 'девочка', who: ['девочка', 'девочку', 'девочки', 'девочкой'], prey: ['бабочка', 'бабочку', 'бабочки', 'бабочкой'] },
  { name: 'бабушка', who: ['бабушка', 'бабушку', 'бабушки', 'бабушкой'], prey: ['курица', 'курицу', 'курицы', 'курицей'] },
];
// Who runs in front and who runs after, as a picture: for the sample and the hint. The animals look to the left, so they run to the left.
const RUNNER = { 'кошка': '🐈', 'собака': '🐕', 'лиса': '🦊', 'акула': '🦈', 'сова': '🦉', 'девочка': '👧', 'бабушка': '👵', 'мышка': '🐁', 'белка': '🐿️', 'утка': '🦆', 'рыбка': '🐟', 'бабочка': '🦋', 'курица': '🐔', 'волк': '🐺', 'зайчик': '🐇' };
function chasePicture(ahead, behind) {
  const s = svgEl('svg', { viewBox: '0 0 44 32', 'aria-hidden': 'true' });
  s.append(svgEl('path', { d: 'M4 8H40M12 16H40M4 24H40', stroke: 'currentColor', 'stroke-width': 3, 'stroke-linecap': 'round', fill: 'none' }));
  return el('div', { class: 'chase', role: 'img', 'aria-label': 'Убегает ' + ahead + ', догоняет ' + behind },
    el('span', {}, el('i', {}, pictureOf(RUNNER[ahead])), 'убегает'), s, el('span', {}, el('i', {}, pictureOf(RUNNER[behind])), 'догоняет'));
}
// a runs after b
const CHASE = [
  [
    (a, b) => a[0] + ' догоняет ' + b[1],
    (a, b) => b[1] + ' догоняет ' + a[0],
    (a, b) => 'за ' + b[3] + ' гонится ' + a[0],
    (a, b) => a[0] + ' гонится за ' + b[3],
  ],
  [
    (a, b) => 'вот ' + b[0] + ', которую догоняет ' + a[0],
    (a, b) => 'вот ' + a[0] + ', которая догоняет ' + b[1],
    (a, b) => 'вот ' + b[0] + ', за которой гонится ' + a[0],
    (a, b) => 'вот ' + a[0] + ', которая гонится за ' + b[3],
    (a, b) => 'вот ' + a[0] + ', от которой убегает ' + b[0],
    (a, b) => 'вот ' + b[0] + ', которая убегает от ' + a[2],
  ],
];
const capital = (s) => s[0].toUpperCase() + s.slice(1);

// Level 3: the ending of a long word shows who did it.
const DOERS = [['садовник', 'садовника'], ['повар', 'повара'], ['сосед', 'соседа'], ['врач', 'врача'], ['художник', 'художника'], ['почтальон', 'почтальона'], ['скрипач', 'скрипача'], ['рыбак', 'рыбака']];
const MEETS = ['позвал', 'встретил', 'узнал', 'увидел', 'поблагодарил'];
const DEEDS = [
  ['срезавший', 'срезавшего', 'розы', 'срезал'], ['поймавший', 'поймавшего', 'щуку', 'поймал'], ['испёкший', 'испёкшего', 'пирог', 'испёк'], ['потерявший', 'потерявшего', 'ключи', 'потерял'],
  ['купивший', 'купившего', 'арбуз', 'купил'], ['нашедший', 'нашедшего', 'кошелёк', 'нашёл'], ['починивший', 'починившего', 'забор', 'починил'], ['разбивший', 'разбившего', 'чашку', 'разбил'],
];
function doerItems(count) {
  const deeds = sample(DEEDS, count), forms = shuffle(Array.from({ length: count }, (_, i) => i % 4));
  return deeds.map(([nom, acc, thing, did], i) => {
    const [a, b] = sample(DOERS, 2), verb = pick(MEETS);
    const text = [
      () => a[0] + ' ' + verb + ' ' + b[1] + ', ' + acc + ' ' + thing,
      () => b[1] + ', ' + acc + ' ' + thing + ', ' + verb + ' ' + a[0],
      () => a[0] + ', ' + nom + ' ' + thing + ', ' + verb + ' ' + b[1],
      () => b[1] + ' ' + verb + ' ' + a[0] + ', ' + nom + ' ' + thing,
    ][forms[i]]();
    const doer = forms[i] < 2 ? b : a, long = forms[i] < 2 ? acc : nom;
    return {
      prompt: [el('p', { class: 'quote' }, capital(text) + '.'), el('p', { class: 'ask' }, 'Кто ' + did + ' ' + thing + '?')],
      options: shuffle([capital(a[0]), capital(b[0])]), right: capital(doer[0]),
      tip: verb + ' кого? ' + capital(b[1]) + '. А слово «' + long + '» — про кого из двоих?',
      note: capital(doer[forms[i] < 2 ? 1 : 0]) + ', ' + long + ' ' + thing + '.',
    };
  });
}

// Step 4: three people and two deeds in one sentence.
function threeItems(count) {
  const kinds = shuffle(Array.from({ length: count }, (_, i) => i % 6));
  return kinds.map((kind) => {
    const [a, b, c] = sample(DOERS, 3), [v, w] = sample(MEETS, 2), inside = kind % 2 === 0;
    // inside: b met a, a called c. Else: a met c, b called c. The sentence starts with the one who has the «который» part.
    const text = inside ? a[0] + ', которого ' + v + ' ' + b[0] + ', ' + w + ' ' + c[1] : c[1] + ', которого ' + v + ' ' + a[0] + ', ' + w + ' ' + b[0];
    const facts = inside ? [[b, v, a], [a, w, c]] : [[a, v, c], [b, w, c]];
    const [who, verb, whom] = facts[kind < 4 ? kind >> 1 : 0], back = kind > 3 && inside;   // back: ask about the one it was done to
    const all = shuffle([a, b, c]);
    return {
      prompt: [el('p', { class: 'quote' }, capital(text) + '.'), el('p', { class: 'ask' }, back ? 'Кого ' + verb + ' ' + who[0] + '?' : 'Кто ' + verb + ' ' + whom[1] + '?')],
      options: all.map((p) => capital(p[back ? 1 : 0])), right: capital(back ? whom[1] : who[0]),
      tip: 'Разделите фразу на две: одна внутри запятых, другая снаружи.',
      note: facts.map(([p, x, q]) => capital(p[0]) + ' ' + x + ' ' + q[1] + '.').join(' '),
    };
  });
}

register({
  id: 'whom', domain: 'Чтение', title: 'Хитрые фразы', isNew: true,
  intro: 'Прочитайте фразы. Здесь всё может быть наоборот.',
  run(ctx) {
    if (state.level > 3) return quiz(ctx, threeItems(6), { instruction: 'Прочитайте и ответьте.', word: 'Фраза', help: true });
    if (state.level === 3) return quiz(ctx, doerItems(6), { instruction: 'Прочитайте и ответьте.', word: 'Фраза', help: true, grid: true });
    const total = 3, frames = CHASE[state.level - 1], pairs = [];
    while (pairs.length < total) pairs.push(fresh('whom', CHASERS.map((c) => c.name)));
    let n = 0;
    next();

    function next() {
      if (n >= total) return ctx.finish();
      const c = CHASERS.find((x) => x.name === pairs[n]), count = rnd(1, 3);
      // Right phrases: the usual hunter runs away.
      const list = shuffle(sample(frames, count).map((f) => ({ text: f(c.prey, c.who), right: true }))
        .concat(sample(frames, 4 - count).map((f) => ({ text: f(c.who, c.prey), right: false }))));
      const picked = new Set();
      let checked = false, solved = false, clue = null;
      draw();

      function hint() {
        const k = list.findIndex((p, i) => p.right !== picked.has(i));
        clue = clueBox(k !== -1 && picked.has(k) ? 'С этой фразы отметку надо снять. Здесь ' + c.who[0] + ' догоняет.'
          : 'Вот что в этой фразе. Перечитайте её.', k === -1 ? null : list[k].right ? chasePicture(c.who[0], c.prey[0]) : chasePicture(c.prey[0], c.who[0]));
        draw();
        if (k !== -1) Motion.lift([app.querySelectorAll('.orders .btn')[k]]);
      }
      function draw() {
        const ok = list.every((p, i) => p.right === picked.has(i)), miss = checked && !ok && !solved;
        show(
          ctx.head('В каких фразах убегает ' + c.who[0] + '?', checked ? null : { hint: ok ? null : hint, solve: () => { solved = checked = true; draw(); } }),
          counter(n, total, 'Фразы'),
          el('div', { class: 'orders' }, list.map((p, i) => {
            const on = picked.has(i), marked = checked && !miss ? p.right : on;
            const look = !checked ? '' : p.right ? (on || solved ? ' right' : '') : on && !solved ? ' wrong' : '';
            return el('button', {
              class: 'btn step' + (marked ? ' set' : '') + look, disabled: checked, 'aria-pressed': String(on),
              onclick: () => { if (on) picked.delete(i); else picked.add(i); clue = null; draw(); },
            }, el('span', { class: 'num' }, marked ? glyph('check') : ''), el('span', {}, capital(p.text)));
          })),
          checked ? (solved ? solution('Отмечены все нужные фразы.') : feedback(ok, ok ? 'Верно.' : 'Не совсем. ' + missTail(list.filter((p, i) => p.right && !picked.has(i)).length, [...picked].filter((i) => !list[i].right).length)))
            : clue || hintLine(n === 0 && !picked.size && 'Таких фраз может быть одна, две или три.'),
          el('div', { class: 'spacer' }),
          miss ? fixRow(() => { checked = false; [...picked].forEach((i) => { if (!list[i].right) picked.delete(i); }); draw(); }, () => { solved = true; draw(); }) : checked
            ? el('button', { class: 'btn primary', onclick: () => { n++; next(); } }, 'Дальше')
            : el('button', { class: 'btn primary', disabled: !picked.size, onclick: () => { checked = true; clue = null; draw(); } }, 'Проверить'),
        );
      }
    }
  },
});
