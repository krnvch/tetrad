'use strict';

/* Two long calm ones, for those who like mahjong and word games on a phone.
   The rules come from popular apps; no coins, ads, lives or scores: hints and steps back are free and never run out. */

/* ---------- mahjong with a tray ---------- */

const TILES = ['🌷', '🌻', '🌹', '🍀', '🍎', '🍓', '🐝', '🦋', '🐞', '🍄', '🍋', '🐟', '🌙', '🍇', '🔔', '🔑', '☂️', '🚗', '🏠', '⭐', 'мак', 'василёк', 'снегирь', 'жёлудь', 'пуговица', 'чайник', 'скворечник', 'швейная машинка'];
// Step 4: only flowers and fruit, so the pictures look alike.
const TWIN_TILES = ['🌷', '🌹', '🌺', '🌸', '🌼', '🌻', '🍎', '🍐', '🍊', '🍋', '🍑', '🍒', '🍓', '🍇', '🍉', '🥝', 'мак', 'василёк', 'ирис', 'ромашка', 'слива', 'малина'];
const TRAY = 4;
// Slots are [column, row, layer]. Halves let a tile show from under the ones above it.
function layerSlots(cols, rows, x, y, z) { return Array.from({ length: cols * rows }, (_, k) => [x + k % cols, y + Math.floor(k / cols), z]); }
const HEAPS = [
  [   // 24 tiles, two layers
    layerSlots(5, 4, 0, 0, 0).concat(layerSlots(2, 2, 1.5, 0.5, 1)),
    layerSlots(5, 4, 0, 0, 0).concat(layerSlots(1, 2, 0.5, 1, 1), layerSlots(1, 2, 3.5, 1, 1)),
  ],
  [   // 36 tiles, three layers
    layerSlots(5, 4, 0, 0, 0).concat(layerSlots(4, 3, 0.5, 0.5, 1), layerSlots(2, 2, 1.5, 1, 2)),
    layerSlots(5, 4, 0, 0, 0).concat(layerSlots(2, 3, 0, 0.5, 1), layerSlots(2, 3, 3, 0.5, 1), layerSlots(1, 2, 0.5, 1, 2), layerSlots(1, 2, 3.5, 1, 2)),
  ],
  [   // 48 tiles, four layers
    layerSlots(5, 5, 0, 0, 0).concat(layerSlots(4, 4, 0.5, 0.5, 1), layerSlots(3, 2, 1, 1.5, 2), layerSlots(1, 1, 2, 2, 3)),
    layerSlots(5, 5, 0, 0, 0).concat(layerSlots(2, 4, 0, 0.5, 1), layerSlots(2, 4, 3, 0.5, 1), layerSlots(1, 2, 0.5, 1, 2), layerSlots(1, 2, 3.5, 1, 2), layerSlots(1, 1, 0.5, 1.5, 3), layerSlots(1, 1, 3.5, 1.5, 3), layerSlots(1, 1, 2, 1.5, 1)),
  ],
];

// For every place: what lies on it.
function heapLids(slots) {
  return slots.map(([x, y, z]) => slots.flatMap(([a, b, c], i) => (c > z && Math.abs(a - x) < 1 && Math.abs(b - y) < 1 ? [i] : [])));
}
const isBare = (board, k, lids) => board[k] !== null && lids[k].every((i) => board[i] === null);

// Deals pairs by taking the heap apart: no more than `wait` pictures wait for their pair at once, so there is always a way.
function dealHeap(places, symbols, lids, wait) {
  const board = lids.map(() => null), result = board.slice(), bag = shuffle(symbols), open = [];
  places.forEach((p) => { board[p] = '?'; });
  for (let left = places.length; left > 0; left--) {
    const p = pick(places.filter((k) => isBare(board, k, lids))), i = bag.findIndex((s) => !open.includes(s));
    if (i !== -1 && open.length < wait && (!open.length || Math.random() < 0.6)) { result[p] = bag.splice(i, 1)[0]; open.push(result[p]); }
    else result[p] = open.splice(rnd(0, open.length - 1), 1)[0];
    board[p] = null;
  }
  return result;
}

// The order in which everything can still be taken, or null. The tray is what is waiting there now.
function heapWay(board, tray, lids) {
  const b = board.slice(), seen = new Set();
  let steps = 0;
  return (function go(wait) {
    const free = b.flatMap((s, k) => (isBare(b, k, lids) ? [k] : []));
    if (!free.length) return wait.length ? null : [];
    const id = b.map((s) => (s === null ? 0 : 1)).join('');
    if (seen.has(id) || ++steps > 6000) return null;
    seen.add(id);
    const weight = (k) => {
      if (wait.includes(b[k])) return -2;
      if (free.some((j) => j !== k && b[j] === b[k])) return -1;
      // How deep the nearest pair lies.
      return Math.min(...b.flatMap((s, j) => (j !== k && s === b[k] ? [lids[j].filter((i) => i !== k && b[i] !== null).length] : [])), 99);
    };
    for (const [k] of free.map((f) => [f, weight(f)]).sort((p, q) => p[1] - q[1])) {
      const s = b[k], match = wait.includes(s);
      if (!match && wait.length >= TRAY) continue;
      b[k] = null;
      const rest = go(match ? wait.filter((x) => x !== s) : wait.concat(s));
      b[k] = s;
      if (rest) return [k, ...rest];
    }
    return null;
  })(tray);
}

register({
  id: 'mahjong', domain: 'Внимание', title: 'Маджонг', isNew: true,
  intro: 'Снимайте плитки в лоток. Две одинаковые исчезают.',
  run(ctx) {
    const slots = pick(HEAPS[Math.min(state.level, 3) - 1]), lids = heapLids(slots), rows = state.level > 2 ? 5 : 4, wait = byLevel(2, 3, 3);
    const deal = (places, symbols) => dealHeap(places, symbols, lids, wait);
    // Some pictures lie four times: with more of the same it is easier to find a pair.
    const pics = sample(state.level > 3 ? TWIN_TILES : TILES, byLevel(8, 12, 16)), half = slots.length / 2;
    let board = deal(slots.map((_, k) => k), pics.concat(pics.slice(0, half - pics.length)));
    let tray = [], msg = null, lit = -1, stuck = false, last = 0, gone = null, timer = 0;

    const face = (s) => el('span', {}, pictureOf(s));
    const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function fly(node, from) {
      if (!node || !from || still()) return;
      const to = node.getBoundingClientRect();
      node.animate([{ transform: 'translate(' + (from.left - to.left) + 'px, ' + (from.top - to.top) + 'px)' }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' });
    }
    const spot = (k) => app.querySelector('.heap [data-k="' + k + '"]');
    draw();

    function take(k) {
      // The second touch of a trembling finger must not take the tile that has just opened.
      const now = performance.now();
      if (now - last < 300) return;
      last = now;
      msg = null; lit = -1; gone = null;
      if (!isBare(board, k, lids)) { msg = 'На этой плитке лежит другая.'; return draw(); }
      const s = board[k], i = tray.findIndex((t) => t.s === s);
      if (i === -1 && tray.length === TRAY) { msg = 'Лоток полон. Верните одну плитку.'; return draw(); }
      const from = spot(k).getBoundingClientRect();
      board[k] = null;
      if (i === -1) tray.push({ k, s });
      else { gone = { s, at: i }; tray.splice(i, 1); }
      if (tray.length === TRAY && !board.some((b, j) => isBare(board, j, lids) && tray.some((t) => t.s === b))) {
        msg = 'Лоток полон. Верните одну плитку.';
        const all = board.slice();
        tray.forEach((t) => { all[t.k] = t.s; });
        stuck = !heapWay(all, [], lids);
      }
      draw();
      fly(app.querySelector(i === -1 ? '.rack .ptile:last-of-type' : '.rack .pair .top'), from);
      if (gone) { clearTimeout(timer); timer = setTimeout(() => { gone = null; const r = app.querySelector('.heaprack'); if (r) r.replaceWith(rack()); }, 520); }
    }
    function giveBack(i) {
      const now = performance.now();
      if (now - last < 300) return;
      last = now;
      const t = tray[i], from = app.querySelectorAll('.rack .ptile')[i].getBoundingClientRect();
      gone = null;
      tray.splice(i, 1);
      board[t.k] = t.s;
      msg = null; lit = -1; stuck = false;
      draw();
      fly(spot(t.k), from);
    }
    function hint() {
      msg = null; gone = null;
      const way = heapWay(board, tray.map((t) => t.s), lids);
      if (way) {
        lit = way[0];
        msg = clueBox(tray.some((t) => t.s === board[lit]) ? 'Такая уже есть в лотке. Возьмите эту.' : 'Возьмите эту плитку.');
      } else if (tray.length) msg = clueBox('Лоток мешает. Верните последнюю плитку.');
      else { stuck = true; msg = 'Так все плитки не убрать. Перемешайте их.'; }
      draw();
      if (lit !== -1) Motion.lift([spot(lit)]);
    }
    function mix() {
      const symbols = [];
      tray.forEach((t) => { board[t.k] = t.s; });
      tray = [];
      board.filter(Boolean).sort().forEach((s, i) => { if (i % 2 === 0) symbols.push(s); });
      board = deal(board.flatMap((s, k) => (s === null ? [] : [k])), symbols);
      stuck = false; msg = null; lit = -1; gone = null;
      draw();
    }

    function rack() {
      const list = tray.map((t, i) => el('button', { class: 'ptile', 'aria-label': 'Вернуть плитку ' + t.s, onclick: () => giveBack(i) }, face(t.s)));
      if (gone) list.splice(gone.at, 0, el('div', { class: 'pair', 'aria-hidden': 'true' }, el('div', { class: 'ptile won' }, face(gone.s)), el('div', { class: 'ptile won top' }, face(gone.s))));
      return el('div', { class: 'rack heaprack' }, list, Array.from({ length: Math.max(0, TRAY - list.length) }, () => el('div', { class: 'hole' })));
    }
    function draw() {
      const left = board.filter(Boolean).length + tray.length, done = left === 0;
      show(
        ctx.head('Уберите все плитки.', done ? null : { hint }),
        rack(),
        el('div', { class: 'heap' + (rows > 4 ? ' five' : '') }, board.map((s, k) => {
          const [x, y, z] = slots[k], place = '--x: ' + x + '; --y: ' + y + '; --z: ' + z;
          if (s === null) return null;
          const free = isBare(board, k, lids);
          return el('button', { class: 'ptile' + (free ? '' : ' under') + (lit === k ? ' lit' : ''), 'data-k': k, style: place, 'aria-label': s + (free ? '' : ', закрыта'), onclick: () => take(k) }, face(s));
        })),
        done ? feedback(true, 'Все плитки убраны.')
          : typeof msg === 'string' ? el('p', { class: 'note miss', role: 'status' }, msg)
            : msg || el('p', { class: 'hint' }, left === slots.length ? 'Берите плитки, на которых ничего нет.' : 'Осталось плиток: ' + left),
        el('div', { class: 'spacer' }),
        done ? el('button', { class: 'btn primary', onclick: () => ctx.finish() }, 'Дальше')
          : stuck ? el('button', { class: 'btn', onclick: mix }, 'Перемешать')
            : el('button', { class: 'btn', disabled: !tray.length, onclick: () => giveBack(tray.length - 1) }, 'Вернуть плитку'),
      );
    }
  },
});

/* ---------- a crossword from a wheel of letters ---------- */

// The first word uses every letter of the wheel. Common nouns, nominative, singular.
const WHEELS = [
  ['ШКОЛА КОЛА ЛАК ШОК КОЛ', 'КАРТА ТАРА АРКА АКТ РАК', 'ТРОПА ПОРТ ПОРА РОТА РОТ ПАР ТОП', 'ВЕСНА НАВЕС ВЕНА ВЕС', 'СТОЛБ СТОЛ БОЛТ ЛОБ БОТ',
    'ЗАМОК КОЗА МАК КОМ', 'СОСНА НАСОС ОСА СОН НОС', 'РОМАН НОРМА НОРА РОМ', 'БАНКА КАБАН БАНК БАК', 'ПОЛКА КЛОП ПОЛ ЛАК КОЛ', 'ГОРКА КОРА РОГ РАК РОК',
    'ПИЛОТ ПЛОТ ПОТ ЛОТ ТОП ПОЛ', 'КАТОК КОТ ТОК АКТ', 'ТКАНЬ ТАНК КАНТ АКТ', 'БАТОН БАНТ НОТА ТОН БОТ', 'НОСОК СОН СОК НОС', 'ПАРТА ТРАП ПАРА ТАРА ПАР', 'КОРМА КОРА МРАК КОРМ МАК РАК', 'НОРКА КРАН КОРА НОРА РАК', 'МАРКА РАМКА АРКА РАМА МАК РАК'],
  ['СТАКАН КАНАТ ТАКСА ТАНК СТАН АКТ', 'КОРОНА КРОНА НОРКА КОРА НОРА РОК', 'КАМЕРА КАРМА РАМКА МАРКА АРКА РАМА МЕРА РЕКА КРЕМ МАК РАК', 'ПЛАТОК ПОЛКА ПЛАТО ТОЛПА ПЛОТ КЛОП КОТ ТОК ЛАК',
    'КАРТОН НОРКА КРОНА КРОТ КОРТ КРАН ТРОН НОТА РОТА ТОК', 'СТРОКА ТОСКА СОРТ РОСТ ТОРС РОСА КОСА КОРА КРОТ СКАТ КОТ', 'ЛОПАТА ТОЛПА ПЛАТО ЛАПА ПЛОТ ПОЛ', 'ДОРОГА ГОРОД ГОРА ДАР ГОД РОГ РОД',
    'КОПЫТО ОПЫТ КОТ ТОК ПОТ ТОП', 'СТАРИК ИКРА РИСК СКАТ КИТ ТИР РИС РАК АКТ', 'МОНЕТА АТОМ ТЕМА НОТА МЕТАН ТОМ ТОН', 'ЛАСТИК ЛИСТ ЛАСТ СКАТ КИТ ЛАК АКТ', 'СВИТОК СТОК ВОСК КОТ КИТ СОК ТОК', 'КРОЛИК РОЛИК КРИК КОЛ РОК ЛИК', 'ОСТРОВ ВОРОТ СОРТ РОСТ ТОРС РОВ РОТ ВОР', 'ГРАНАТ НАГАР ТАРАН РАНА ТАРА РАНГ', 'ТОПОЛЬ ПЛОТ ПОЛ ЛОТ ПОТ ТОП', 'КОМПОТ ПОТ ТОМ КОТ КОМ ТОК ТОП', 'СОЛОМА МАСЛО САЛО ОСА СОМ ЛОМ СОЛО', 'ТРОПКА КРОТ ПОРТ ПАРК КАРП КОРА ПОРА РОТА'],
  ['КАРТИНА НИТКА КАРТА КАНАТ КРАН ТАНК ИКРА ТИНА КИТ РАК', 'КОМНАТА КАНАТ АТОМ НОТА ТАНК ТОМ КОТ МАК', 'ПЛАНЕТА ЛЕНТА ПЛАТА ПЕНАЛ ПЛАН ЛАПА ПЕНА ПЛЕН', 'ПОДАРОК ПАРК КОРА ПОРА РОД КОД ДАР ПАР РАК ОДА',
    'КОРАБЛЬ БОКАЛ КРАБ КОРА РОЛЬ БОК БАК ЛОБ БАР БАЛ', 'СТРЕЛКА СТРЕЛА СЕТКА РЕКА СКАТ ЛАСТ ЛЕС ЛАК РАК АКТ', 'ПАЛИТРА ПЛИТА ПАРТА ПЛАТА ТРАП ПИЛА ЛИРА ЛАПА ТАРА ПИР ТИР', 'ПАРОХОД ПРОХОД ПОХОД ПОРА ХОД ХОР РОД ПАР ОДА ДАР',
    'КАПИТАН КАНАТ НИТКА ТАНК ТИНА КИТ АКТ ПИКА КАНТ', 'КАПУСТА ПАСТА ТАКСА КУСТ ПАУК СКАТ СУП ПУСК АКТ', 'ПАЛАТКА ПАЛАТА ПАЛКА ПЛАТА ЛАПКА ТАПКА ЛАПА ЛАК АКТ', 'ТАРЕЛКА РАКЕТА КАРТА АРКА РЕКА ТАРА ЛАК РАК АКТ', 'КОРЗИНА НОРКА ЗАКОН РОЗА КОЗА КИНО КРАН ИКРА НОРА РАК', 'БОТИНОК КИНО БИНТ КОТ КИТ БОК ТОН ТОК БОТ', 'ПОТОЛОК ПОТОК ЛОТОК ПЛОТ КЛОП КОТ ПОЛ ТОК КОЛ', 'НАПИТОК НИТКА КАПОТ ПИОН КИНО НОТА ТАНК КИТ КОТ ТОК', 'КОРОБКА КОРКА КОРОБ КРАБ КОРА БОК РАК БАК БОР', 'СКРИПКА СКРИП РИСК КРИК ИКРА ПАРК КАРП РИС ПИР ПАР РАК', 'КРОВАТЬ ТОВАР ОТВАР КРОТ КОРА РОТА КОРТ КОТ РОВ РАК', 'КВАРТАЛ ТРАВА КАРТА ЛАВКА ЛАВА АРКА ТАРА ВАЛ ЛАК РАК'],
  // Eight letters.
  ['ТРОПИНКА КАРТОН НИТКА ТРОПА КРОНА НОРКА КАПОТ ПИРАТ ИКРА КРОТ КИНО ПОРТ НОТА ПАРК', 'СТОЛОВКА ЛОТОК СЛОВО КОЛОС ЛОТОС ТОСКА СТОЛ ВОЛК ВОСК СОВА ЛОСК СКАТ ЛАСТ', 'СТОРОНКА КОРОНА КАРТОН СТРОКА СОРОКА НОСОК КРОНА ТОСКА ОКНО РОСА КРОТ ТРОН НОТА',
    'КАРТОШКА КРОШКА КАРТА КАТОК КОРКА АРКА РОТА КАША КРОТ КОРА ШОК ТОК', 'КОРЗИНКА КОРЗИНА ЗАКОН КОРКА КРОНА НОРКА ИКРА КОЗА РОЗА КИНО ЗНАК ЗОНА КРИК', 'КОСТЮМЕР КРЕСТ МОРЕ МОСТ КРЕМ КОРМ РОСТ СОРТ КРОТ МОРС ТОК СОМ', 'ПРОСТОТА ТРОПА СПОРТ ТОПОР ОПОРА СТОПА РОСА ТОРТ ПОСТ ПОРТ РОТА СПОР'],
].map((level) => level.map((line) => line.split(' ')));
// Other plain nouns. A real word outside the crossword is not a mistake, it only has no place here (note 105).
const REAL = new Set(WHEELS.flat(2).concat('АИСТ АЛТАРЬ АНИС АРБА АРФА АСТРА АТЛАС БАЛ БАЛКА БАНЯ БАР БАРС БЕЛКА БИТА БОА БОКС БОЛЬ БОР БОРТ БРАК БРАТ БУК ВАЗА ВАТА ВЕК ВЕНОК ВЕС ВЕТКА ВИНО ВИНТ ВИТОК ВОЛ ВОЛК ГНОМ ГОРН ГОРОХ ГРАН ГРАНТ ГРОМ ГРОТ ДОМ ДРОК ЗАКАТ ЗАР ЗЕРНО ЗНАК ЗОНА ИВА ИГРА ИЛ ИОН ИРИС ИСК ИСТОК КАДР КАЛИНА КАНОН КАРА КАРАТ КАСКА КАССА КАСТА КАТАР КАША КИНЗА КИОТ КЛАД КЛАН КЛОН КЛУБ КОВКА КОКОС КОКС КОЛБА КОЛОС КОМА КОМОК КОН КОНТРА КОНЬ КОПИРКА КОРЬ КОСТЬ КРАСКА КРЕСЛО КРЕСТ КРОВ КРОВЬ КРОШКА КРУГ ЛАД ЛАДАН ЛАСКА ЛЕПТА ЛИПА ЛОБ ЛОСК ЛОСЬ ЛОТОС ЛУК МАРАЛ МАСКА МАТ МЕЛ МЕНА МИКРОН МОР МОРЕ МОРС МОСТ МОТ МОТОК МРАМОР НАКАТ НАРТА НАСТ НИКЕЛЬ НИША НОМЕР НОТКА ОБЛАКО ОБОРКА ОВЁС ОКНО ОКО ОМАР ОПОРА ОРБИТА ОСКАЛ ОСЬ ОТКАТ ОТРОК ПАЛ ПАНТЕРА ПАПКА ПАРКА ПАРОМ ПАРТИЯ ПАСТУХ ПЕНЬ ПЕПЕЛ ПИК ПИКА ПИНТА ПИР ПИРАТ ПЛАТА ПЛЕТЬ ПОВАР ПОКОЙ ПОКРОВ ПОЛЁТ ПОЛКА ПОЛО ПОРОГ ПОРОК ПОРОХ ПОСТ ПРАВО ПРОРАБ ПРУТ РАБ РАНЕТ РАНТ РЕПА РИТМ РОБА РОВ РОД РОЗА РОЛИК РОМАШКА РОСА РОТ РЫСЬ САД САЛАТ САНИ СВАТ СВЕТ СЕРА СЕТЬ СИЛА СКАЛА СКЛАД СКОТ СКУПКА СЛОВО СЛОЙ СЛОН СНЕГ СОВА СОДА СОЛЬ СОНАТА СОР СОРОКА СПОР СПОРТ СТАВКА СТАТЬ СТИЛЬ СТОГ СТОПА СТОПКА СТРАХ СТРОЙ СТУК СТУПА ТАБАК ТАЛАНТ ТАПИР ТАРАКАН ТЕЛО ТЕРКА ТИК ТИП ТИРАН ТИСК ТКАНЬ ТОЛК ТОННА ТОПКА ТОПОР ТОРТ ТОСОЛ ТРАК ТРАЛ ТРОН ТРОПА ТРОПИК ТРОС ТРУБА ТРУС ТУР УКРОП УКСУС УТКА ФЛАГ ХАТА ХВОСТ ХЛОПОК ХРАП ЦЕНА ЧАС ШЁЛК ШАР ШАРФ ШУТКА ЯКОРЬ'.split(' ')));
const WHEEL_PLAN = [{ words: 4, rows: 5 }, { words: 6, rows: 5 }, { words: 8, rows: 6 }, { words: 8, rows: 6 }];
const WHEEL_COLS = 9;

// Lays the words across each other. Returns { cols, rows, words: [{ w, cells }] } or null.
function weave(words, count, maxRows) {
  let best = null;
  for (let t = 0; t < 3000; t++) {
    const at = new Map(), put = [];
    let box = null;
    const key = (r, c) => r * 100 + c;
    const lay = (w, r, c, down) => {
      const cells = [...w].map((ch, i) => (down ? [r + i, c] : [r, c + i]));
      cells.forEach(([a, b], i) => { const o = at.get(key(a, b)); if (o) o.both = true; else at.set(key(a, b), { ch: w[i], down }); });
      put.push({ w, cells });
      box = put.flatMap((p) => p.cells).reduce((m, [a, b]) => [Math.min(m[0], a), Math.min(m[1], b), Math.max(m[2], a), Math.max(m[3], b)], [99, 99, 0, 0]);
    };
    lay(words[0], 30, 30, false);
    const rest = shuffle(words.slice(1));
    for (let again = true; again && put.length < count;) {
      again = false;
      for (const w of rest.slice()) {
        if (put.length >= count) break;
        const fits = [];
        for (const [k, o] of at) {
          if (o.both) continue;
          [...w].forEach((ch, i) => {
            if (ch !== o.ch) return;
            const down = !o.down, r0 = Math.floor(k / 100) - (down ? i : 0), c0 = k % 100 - (down ? 0 : i), end = w.length;
            const cell = (j) => (down ? [r0 + j, c0] : [r0, c0 + j]), [er, ec] = cell(end - 1);
            if (Math.max(box[2], er) - Math.min(box[0], r0) >= maxRows || Math.max(box[3], ec) - Math.min(box[1], c0) >= WHEEL_COLS) return;
            if (at.has(key(...cell(-1))) || at.has(key(...cell(end)))) return;
            for (let j = 0; j < end; j++) {
              const [a, b] = cell(j), old = at.get(key(a, b));
              if (old ? old.ch !== w[j] || old.both || old.down === down : (down ? at.has(key(a, b - 1)) || at.has(key(a, b + 1)) : at.has(key(a - 1, b)) || at.has(key(a + 1, b)))) return;
            }
            fits.push([r0, c0, down]);
          });
        }
        if (fits.length) { lay(w, ...pick(fits)); rest.splice(rest.indexOf(w), 1); again = true; }
      }
    }
    if (!best || put.length > best.words.length) best = { rows: box[2] - box[0] + 1, cols: box[3] - box[1] + 1, words: put.map(({ w, cells }) => ({ w, cells: cells.map(([a, b]) => (a - box[0]) * 100 + b - box[1]) })) };
    if (best.words.length >= count) return best;
  }
  return best;
}

register({
  id: 'wheel', domain: 'Речь', title: 'Кроссворд из букв', isNew: true,
  intro: 'Собирайте слова из букв в круге. Они сами встанут в кроссворд.',
  run(ctx) {
    const sets = WHEELS[state.level - 1], base = fresh('wheel' + state.level, sets.map((s) => s[0])), plan = WHEEL_PLAN[state.level - 1];
    const { words, cols, rows } = weave(sets.find((s) => s[0] === base), plan.words, plan.rows);
    const letter = new Map(words.flatMap(({ w, cells }) => cells.map((c, i) => [c, w[i]])));
    const open = new Set(), got = new Set();
    let ring, path = [], msg = null, solved = false, refs = null, late = { k: -1, t: 0 };
    do { ring = shuffle([...base]); } while (ring.join('') === base);
    const spelled = () => path.map((k) => ring[k]).join('');
    draw();

    function xy(k) { const a = 2 * Math.PI * k / ring.length; return [50 + 36.5 * Math.sin(a), 50 - 36.5 * Math.cos(a)]; }
    // A word whose letters are all open counts as found.
    function settle() { words.forEach((p, i) => { if (p.cells.every((c) => open.has(c))) got.add(i); }); }

    function check() {
      const w = spelled(), i = words.findIndex((p) => p.w === w);
      path = [];
      if (i !== -1 && !got.has(i)) {
        words[i].cells.forEach((c) => open.add(c));
        settle();
        msg = null;
        draw();
        words[i].cells.forEach((c, n) => Motion.swell(app.querySelector('.weave [data-c="' + c + '"]'), n * 60));
        return;
      }
      msg = i !== -1 ? 'Слово «' + w.toLowerCase() + '» уже стоит.' : w.length < 3 ? 'Нужно три буквы или больше.' : REAL.has(w) ? 'Слово «' + w.toLowerCase() + '» есть, но здесь его нет.' : 'Слова «' + w.toLowerCase() + '» в этом кроссворде нет.';
      paint();
    }
    function tap(k) {
      const at = path.indexOf(k), now = performance.now();
      if (late.k === k && now - late.t < 350) return;   // a trembling finger
      late = { k, t: now };
      msg = null;
      path = at === -1 ? path.concat(k) : path.slice(0, at === path.length - 1 ? at : at + 1);
      paint();
    }
    function hint() {
      const next = words.filter((p, i) => !got.has(i)).sort((a, b) => a.w.length - b.w.length)[0];
      const c = next.cells.find((x) => !open.has(x));
      open.add(c);
      settle();
      path = [];
      msg = 'Открыта буква ' + letter.get(c) + '.';
      draw();
      Motion.swell(app.querySelector('.weave [data-c="' + c + '"]'), 60);
    }

    // While the finger is on the wheel only classes, the line and the text change.
    function paint(finger) {
      const { keys, line, text, wipe, add, mix } = refs;
      mix.classList.toggle('away', path.length > 0);
      keys.forEach((n, k) => { n.classList.toggle('on', path.includes(k)); });
      line.setAttribute('points', path.map((k) => xy(k).join(',')).concat(finger ? finger.join(',') : []).join(' '));
      text.className = 'spelled' + (path.length ? ' live' : typeof msg === 'string' && msg ? ' says' : '');
      text.textContent = path.length ? spelled() : msg || (got.size || open.size ? 'Осталось слов: ' + (words.length - got.size) : 'Ведите пальцем от буквы к букве.');
      wipe.disabled = !path.length;
      add.disabled = path.length < 3;
      add.classList.toggle('primary', path.length >= 3);
    }
    function drag(wheel) {
      let finger = null, from = -1, moved = false;
      const where = (e) => { const r = wheel.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100]; };
      const keyAt = ([x, y]) => ring.findIndex((_, k) => { const [a, b] = xy(k); return Math.hypot(a - x, b - y) < 13; });
      wheel.addEventListener('pointerdown', (e) => {
        if (finger !== null || (e.pointerType === 'mouse' && e.button !== 0)) return;
        finger = e.pointerId; from = keyAt(where(e)); moved = false;
      });
      wheel.addEventListener('pointermove', (e) => {
        if (e.pointerId !== finger || from === -1) return;
        const p = where(e), k = keyAt(p);
        if (!moved) {
          if (k === from) return;
          moved = true;
          msg = null;
          path = [from];
          try { wheel.setPointerCapture(finger); } catch (err) { /* synthetic events have no capture */ }
        }
        if (k !== -1) {
          const at = path.indexOf(k);
          if (at === -1) path.push(k);
          else if (at === path.length - 2) path.pop();   // back to the letter before: the last one is taken off
        }
        paint(p);
      });
      const lift = (e, drop) => {
        if (e.pointerId !== finger) return;
        finger = null;
        if (!moved) return;
        if (drop || path.length < 2) { path = []; paint(); } else check();
      };
      wheel.addEventListener('pointerup', (e) => lift(e, false));
      wheel.addEventListener('pointercancel', (e) => lift(e, true));
      // The click that ends a drag is not a tap.
      wheel.addEventListener('click', (e) => { if (moved) { moved = false; e.stopPropagation(); e.preventDefault(); } }, true);
    }

    function draw() {
      const done = got.size === words.length;
      const field = el('div', { class: 'weave', style: '--cols: ' + cols + '; --rows: ' + rows, role: 'img', 'aria-label': 'Кроссворд, слов: ' + words.length + ', найдено: ' + got.size },
        [...letter].map(([c, ch]) => el('div', { class: 'xcell' + (open.has(c) ? ' open' : ''), 'data-c': c, style: 'grid-area: ' + (Math.floor(c / 100) + 1) + ' / ' + (c % 100 + 1) }, open.has(c) ? ch : '')));
      const head = ctx.head('Соберите слова из букв.', done ? null : { hint, solve: () => { letter.forEach((_, c) => open.add(c)); settle(); solved = true; path = []; draw(); } });
      if (done) {
        return show(head, field,
          solved ? solution('Все слова на местах.') : feedback(true, 'Кроссворд собран.'),
          el('div', { class: 'spacer' }), el('button', { class: 'btn primary', onclick: () => ctx.finish() }, 'Дальше'));
      }
      const line = svgEl('polyline', { points: '' }), wire = svgEl('svg', { viewBox: '0 0 100 100', class: 'thread', 'aria-hidden': 'true' });
      wire.append(line);
      const keys = ring.map((ch, k) => { const [x, y] = xy(k); return el('button', { class: 'wkey', style: 'left: ' + x + '%; top: ' + y + '%', onclick: () => tap(k) }, ch); });
      const mix = el('button', { class: 'wmix', onclick: () => { const was = ring.join(''); do { ring = shuffle(ring); } while (ring.join('') === was); path = []; msg = null; draw(); } }, 'Смешать');
      const wheel = el('div', { class: 'wheel' }, wire, mix, keys);
      const text = el('p', { class: 'spelled', role: 'status' });
      const wipe = el('button', { class: 'btn', onclick: () => { path = path.slice(0, -1); msg = null; paint(); } }, eraseLabel());
      const add = el('button', { class: 'btn', onclick: check }, 'Добавить');
      refs = { keys, line, text, wipe, add, mix };
      paint();
      show(head, field, text, wheel, el('div', { class: 'spacer' }), el('div', { class: 'row' }, wipe, add));
      drag(wheel);
    }
  },
});
