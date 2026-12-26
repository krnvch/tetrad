'use strict';

/* Память: faces and names. The faces are old paintings from an open museum collection (faces/CREDITS.md);
   names and facts are made up. A name fits the country and the time of its painting, and all begin with different letters. A person is always the same: face, name and one fact go together. */

const PEOPLE = [
  { name: 'Жозефина', she: true, fact: 'выращивает розы', face: 435688 },
  { name: 'Лючия', she: true, fact: 'рисует море', face: 436910 },
  { name: 'Катарина', she: true, fact: 'играет на скрипке', face: 437205 },
  { name: 'Марта', she: true, fact: 'печёт пироги', face: 437324 },
  { name: 'Тереза', she: true, fact: 'поёт в хоре', face: 436582 },
  { name: 'Гертруда', she: true, fact: 'вяжет шарфы', face: 435597 },
  { name: 'Эльза', she: true, fact: 'варит варенье', face: 435689 },
  { name: 'Якоб', fact: 'ловит рыбу', face: 436260 },
  { name: 'Бруно', fact: 'режет по дереву', face: 435664 },
  { name: 'Петер', fact: 'держит пчёл', face: 437055 },
  { name: 'Сандро', fact: 'собирает грибы', face: 435581 },
  { name: 'Диего', fact: 'чинит часы', face: 437734 },
  { name: 'Анри', fact: 'играет в шахматы', face: 435687 },
  { name: 'Виллем', fact: 'сажает яблони', face: 437236 },
];

// FACE_DATA holds the pictures in the one-file build.
const faceFile = (p) => (window.FACE_DATA && window.FACE_DATA['met-' + p.face]) || 'faces/met-' + p.face + '.jpg';

function portrait(p, cls) {
  return el('div', { class: 'face' + (cls ? ' ' + cls : '') }, el('img', { src: faceFile(p), alt: 'Портрет', width: 560, height: 560, decoding: 'sync', draggable: 'false' }));
}

register({
  id: 'faces', domain: 'Память', title: 'Лица и имена', isNew: true,
  intro: 'Запомните, кого как зовут.',
  run(ctx) {
    const facts = state.level === 3, count = byLevel(3, 4, 4);
    // Women and men together, so that a name is not guessed at once.
    const used = state.recent.faces || [], turn = (list) => shuffle(list.filter((p) => !used.includes(p.name))).concat(shuffle(list.filter((p) => used.includes(p.name))));
    const women = turn(PEOPLE.filter((p) => p.she)), men = turn(PEOPLE.filter((p) => !p.she)), more = rnd(0, 1);
    const met = shuffle(women.slice(0, count === 3 ? 1 + more : 2).concat(men.slice(0, count === 3 ? 2 - more : 2)));
    state.recent.faces = met.map((p) => p.name).concat(used).slice(0, 8);
    save();
    const guest = (more ? men : women)[3].name;   // with three people: a name nobody had, so that the only man (or woman) is not guessed at once
    show(
      ctx.head(facts ? 'Запомните имена и занятия.' : 'Запомните, кого как зовут.'),
      el('div', { class: 'people' }, met.map((p) => el('div', { class: 'person' }, portrait(p), el('div', {}, el('b', {}, p.name), facts ? el('span', {}, p.fact) : null)))),
      el('div', { class: 'spacer' }),
      el('button', { class: 'btn primary', onclick: ask }, 'Готово'),
    );
    function ask() {
      const names = met.map((p) => p.name).concat(count === 3 ? guest : []);
      const items = shuffle(met).map((p) => ({ prompt: portrait(p, 'big'), options: shuffle(names), right: p.name, note: null }));
      if (facts) items.push(...sample(met, 2).map((p) => ({ prompt: el('div', { class: 'who' }, portrait(p), el('b', {}, p.name)), options: shuffle(met.map((x) => x.fact)), right: p.fact })));
      quiz(ctx, items, { instruction: facts ? 'Вспомните этого человека.' : 'Как зовут этого человека?', word: 'Вопрос', grid: true });
    }
  },
});
