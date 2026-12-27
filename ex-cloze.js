'use strict';

/* Чтение: read a text, then put the missing words back.
   One set serves all levels. {word|rival}: a gap, and a word of the same form that would fit as well. The rival makes one
   remember the text: with the right words only, the endings gave the answer away. {*...} is a gap on levels 1 and 2 too. */

const CLOZE = [
  'Рано утром над {*озером|лесом} стоял туман. Старый рыбак сел в {лодку|шлюпку} и тихо поплыл к {*острову|берегу}. Там росли высокие {сосны|берёзы}. К обеду туман ушёл, и вода стала {*синей|тёплой}.',
  'Нина нашла на чердаке бабушкин {*сундук|чемодан}. В нём лежали {письма|открытки}, кружева и маленькая {*шкатулка|коробочка}. Ключа не было. Нина обошла весь {дом|сад} и нашла ключ в старой {*вазе|кружке}.',
  'В нашем дворе живёт рыжий {*кот|щенок}. Днём он спит на {крыше|скамейке}, а вечером сидит у {*булочной|аптеки}. Хозяйка выносит ему {молоко|сливки}. Он ест и громко {*мурлычет|чавкает}.',
  'Марк посадил у дома {*каштан|клён}. Первые годы дерево росло {медленно|быстро}, и сосед только {*смеялся|вздыхал}. Прошло десять {лет|недель}. Теперь сосед пьёт чай в его {*тени|листве}.',
  'Поезд остановился на маленькой {*станции|платформе}. На перроне продавали {яблоки|груши} и горячие {*пирожки|булочки}. Анна купила большой {пакет|букет} и угостила весь {*вагон|поезд}.',
  'Зимой Вера повесила за окном {*кормушку|гирлянду}. Первыми прилетели {синицы|воробьи}, за ними два {*снегиря|дятла}. Птицы ели {семечки|крошки} и не боялись. К {*весне|марту} их стало больше двадцати.',
  'Старый {*мастер|столяр} чинил часы у самого {моря|парка}. Однажды ему принесли часы без {*стрелок|цифр}. Он сделал новые из {серебра|золота}, и часы пошли. Их {*бой|звон} слышала вся улица.',
  'На ярмарке дедушка купил {*глиняный|медный} кувшин. По дороге домой пошёл {дождь|снег}, и кувшин наполнился {*доверху|наполовину}. Дедушка поставил в него {ромашки|васильки}. Они простояли целую {*неделю|осень}.',
];

register({
  id: 'cloze', domain: 'Чтение', title: 'Прочитайте и вставьте слова', isNew: true,
  intro: 'Прочитайте текст вслух. Потом вставьте пропавшие слова.',
  run(ctx) {
    const set = CLOZE[Number(fresh('cloze', CLOZE.map((_, i) => String(i))))];
    // Pieces of the text: plain strings and gaps { v }.
    const parts = set.split(/(\{[^}]+\})/).filter(Boolean).map((t) => {
      if (t[0] !== '{') return t;
      const [v, rival] = t.replace(/[{}*]/g, '').split('|');
      return state.level > 2 || t[1] === '*' ? { v, rival } : v;
    });
    const right = parts.filter((p) => p.v).map((p) => p.v);
    const plain = parts.map((p) => p.v || p).join('');
    const bank = shuffle(right.concat(state.level > 1 ? parts.filter((p) => p.v).map((p) => p.rival) : []));
    let put = right.map(() => null), active = 0, checked = false, ok = false, solved = false;

    readScreen(ctx, 'Прочитайте вслух.', el('p', { class: 'text' }, plain), 'Вставить слова', 'Потом несколько слов пропадут.', state.level > 3 ? () => sumsFirst(ctx, draw) : draw);

    function place(b) {
      put[active] = b;
      const free = put.indexOf(null);
      if (free !== -1) active = free;
      draw();
    }
    function hint() {
      const k = right.findIndex((w, i) => put[i] === null || bank[put[i]] !== w), b = bank.indexOf(right[k]);
      put = put.map((x) => (x === b ? null : x));
      active = k;
      place(b);
      const from = app.querySelectorAll('.bank .btn')[b];
      Motion.press(from);
      Motion.fly({ r: from.getBoundingClientRect() }, app.querySelectorAll('.gapped .wslot')[k], 160);
    }
    function draw() {
      let g = -1;
      const full = !put.includes(null), miss = checked && !ok && !solved;
      show(
        ctx.head('Вставьте пропавшие слова.', checked ? null : {
          hint: right.every((w, i) => put[i] !== null && bank[put[i]] === w) ? null : hint,
          solve: () => { solved = checked = true; draw(); },
        }),
        el('p', { class: 'text gapped' }, parts.map((p) => {
          if (!p.v) return p;
          const k = ++g, bad = checked && !solved && bank[put[k]] !== p.v;
          const word = checked && !miss ? p.v : put[k] === null ? '' : bank[put[k]];
          return el('button', {
            class: 'slot wslot' + (word ? ' filled' : '') + (checked && !solved ? (bad ? ' bad' : ' ok') : '') + (!checked && put[k] === null && k === active ? ' active' : ''),
            'aria-label': word || 'Пропуск ' + (k + 1), disabled: checked,
            onclick: () => { put[k] = null; active = k; draw(); },
          }, word || (k === active ? caret() : ''));
        })),
        checked
          ? (solved ? solution('Все слова на местах.') : feedback(ok, ok ? 'Верно.' : MISS))
          : [full ? hintLine('Чтобы убрать слово, нажмите на него.') : null, el('div', { class: 'bank' + (bank.length > 6 ? ' tight' : '') }, bank.map((w, b) => el('button', { class: 'btn' + (put.includes(b) ? ' used' : ''), disabled: put.includes(b) || full, onclick: () => place(b) }, w)))],
        el('div', { class: 'spacer' }),
        miss ? fixRow(() => { checked = false; put = put.map((b, i) => (bank[b] === right[i] ? b : null)); active = put.indexOf(null); draw(); }, () => { solved = true; draw(); }) : checked
          ? el('button', { class: 'btn primary', onclick: () => ctx.finish() }, 'Дальше')
          : el('button', { class: 'btn primary', disabled: !full, onclick: () => { ok = right.every((w, i) => bank[put[i]] === w); checked = true; draw(); } }, 'Проверить'),
      );
    }
  },
});
