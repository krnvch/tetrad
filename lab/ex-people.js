'use strict';

/* Память: faces and names. The faces are old paintings from two open museum collections (faces/CREDITS.md);
   names and facts are made up. A name fits the country and the time of its painting, and in one exercise all begin with different letters. A person is always the same: face, name and one fact go together.
   art: the painting itself, not the person; title and date as the museum gives them, no date where it gives none. */

const PEOPLE = [
  { name: 'Жозефина', she: true, fact: 'выращивает розы', face: 'met-435688',
    art: 'Луи-Леопольд Буальи, «Портрет женщины»' },
  { name: 'Лючия', she: true, fact: 'рисует море', face: 'met-436910',
    art: 'Лоренцо ди Креди, «Портрет молодой женщины», около 1490–1500' },
  { name: 'Катарина', she: true, fact: 'играет на скрипке', face: 'met-437205',
    art: 'нидерландский художник, «Портрет молодой женщины»' },
  { name: 'Марта', she: true, fact: 'печёт пироги', face: 'met-437324',
    art: 'Питер Пурбус, «Портрет молодой женщины»' },
  { name: 'Тереза', she: true, fact: 'поёт в хоре', face: 'met-436582',
    art: 'Жан-Батист Грёз, «Голова молодой женщины», предположительно 1780-е' },
  { name: 'Гертруда', she: true, fact: 'вяжет шарфы', face: 'met-435597',
    art: 'Якоб Баккер, «Портрет пожилой женщины»' },
  { name: 'Эльза', she: true, fact: 'варит варенье', face: 'met-435689',
    art: 'Фердинанд Боль, «Портрет женщины», 1642' },
  { name: 'Якоб', fact: 'ловит рыбу', face: 'met-436260',
    art: 'Антонис ван Дейк, «Голова старика с белой бородой», около 1617–1620' },
  { name: 'Бруно', fact: 'режет по дереву', face: 'met-435664',
    art: 'Бьяджо д’Антонио, «Портрет молодого мужчины», около 1470' },
  { name: 'Петер', fact: 'держит пчёл', face: 'met-437055',
    art: 'Ханс Мемлинг, «Портрет старика», около 1475' },
  { name: 'Сандро', fact: 'собирает грибы', face: 'met-435581',
    art: 'Антонелло да Мессина, «Портрет молодого мужчины», около 1470' },
  { name: 'Диего', fact: 'чинит часы', face: 'met-437734',
    art: 'кастильский художник, «Голова мужчины»' },
  { name: 'Анри', fact: 'играет в шахматы', face: 'met-435687',
    art: 'Луи-Леопольд Буальи, «Портрет мужчины»' },
  { name: 'Виллем', fact: 'сажает яблони', face: 'met-437236',
    art: 'Альберт ван Ауватер, «Голова донатора», около 1465–1470' },
  { name: 'Роза', she: true, fact: 'шьёт платья', face: 'cma-150056',
    art: 'Жан-Жак Эннер, «Портрет женщины», около 1875–1880' },
  { name: 'Ханна', she: true, fact: 'пишет письма', face: 'cma-117464',
    art: 'неизвестный художник, женский портрет, около 1815' },
  { name: 'Франческа', she: true, fact: 'танцует вальс', face: 'cma-130162',
    art: 'Джованни Доменико Тьеполо, «Портрет женщины», 1762–1770' },
  { name: 'Урсула', she: true, fact: 'сушит травы', face: 'cma-137335',
    art: 'Мастер Святого Родства, «Портрет женщины», около 1490–1495' },
  { name: 'Изабель', she: true, fact: 'кормит птиц', face: 'cma-122158',
    art: 'Корнель де Лион, «Портрет женщины», около 1540' },
  { name: 'Корнелия', she: true, fact: 'лепит из глины', face: 'cma-95286',
    art: 'Ян Антонис ван Равестейн, «Портрет женщины», 1620-е' },
  { name: 'Оттавия', she: true, fact: 'переводит книги', face: 'cma-146469',
    art: 'Аньоло Бронзино, «Портрет женщины», около 1550' },
  { name: 'Натан', fact: 'плетёт корзины', face: 'cma-97421',
    art: 'Сэмюэл Ловетт Уолдо, мужской портрет, около 1819' },
  { name: 'Чарльз', fact: 'изучает звёзды', face: 'cma-125246',
    art: 'Сэмюэл Ловетт Уолдо, «Портрет мужчины», 1832' },
  { name: 'Юнсу', fact: 'сочиняет стихи', face: 'cma-374816',
    art: 'Чхэ Ёнсин, «Портрет чиновника», 1921' },
  { name: 'Эдвард', fact: 'катается на коньках', face: 'cma-157105',
    art: 'английский художник, «Портрет мужчины», около 1730' },
  { name: 'Раймон', fact: 'делает сыр', face: 'cma-97176',
    art: 'французский художник, «Портрет мужчины», около 1450' },
  { name: 'Лоренцо', fact: 'строит лодки', face: 'cma-119701',
    art: 'Бартоломео Венето, «Портрет мужчины», 1510-е' },
  { name: 'Хендрик', fact: 'гуляет с собакой', face: 'cma-302194',
    art: 'Питер ван Слингеландт, «Портрет мужчины с часами», около 1665–1670' },
  { name: 'Уолтер', fact: 'ездит верхом', face: 'cma-149423',
    art: 'Уильям Бичи, «Портрет мужчины», около 1800' },
];

// FACE_DATA holds the pictures in the one-file build.
const faceFile = (p) => (window.FACE_DATA && window.FACE_DATA[p.face]) || 'faces/' + p.face + '.jpg';

function portrait(p, cls) {
  return el('div', { class: 'face' + (cls ? ' ' + cls : '') }, el('img', { src: faceFile(p), alt: 'Портрет', width: 560, height: 560, decoding: 'sync', draggable: 'false' }));
}

const person = (name) => PEOPLE.find((p) => p.name === name);

register({
  id: 'faces', domain: 'Память', title: 'Лица и имена', isNew: true,
  intro: 'Запомните, кого как зовут.',
  run(ctx) {
    const facts = state.level > 2, count = byLevel(3, 4, 5, 6);
    // Women and men together, so that a name is not guessed at once.
    const used = state.recent.faces || [], turn = (list) => shuffle(list.filter((p) => !used.includes(p.name))).concat(shuffle(list.filter((p) => used.includes(p.name))));
    const more = rnd(0, 1), half = count >> 1, she = count % 2 ? half + more : half, letters = new Set();
    const choose = (list, n) => { const out = []; for (const p of turn(list)) if (out.length < n && !letters.has(p.name[0])) { letters.add(p.name[0]); out.push(p); } return out; };
    const women = choose(PEOPLE.filter((p) => p.she), she + 1), men = choose(PEOPLE.filter((p) => !p.she), count - she + 1);
    const met = shuffle(women.slice(0, she).concat(men.slice(0, count - she)));
    // Two people who are not here: one lends a name to the answers, the other is the stranger.
    const rest = shuffle([women[she], men[count - she]]), guest = (more ? men[count - she] : women[she]).name, stranger = rest.find((p) => p.name !== guest);
    state.recent.faces = met.map((p) => p.name).concat(used).slice(0, 18);
    save();
    show(
      ctx.head(facts ? 'Запомните имена и занятия.' : 'Запомните, кого как зовут.'),
      el('div', { class: 'people' + (count > 5 ? ' many crowd' : count > 4 ? ' many' : '') }, met.map((p) => el('div', { class: 'person' }, portrait(p), el('div', {}, el('b', {}, p.name), facts ? el('span', {}, p.fact) : null)))),
      el('div', { class: 'spacer' }),
      el('button', { class: 'btn primary', onclick: ask }, 'К вопросам'),
    );
    function ask() {
      const names = met.map((p) => p.name), art = (p) => 'Картина: ' + p.art, look = (name) => portrait(person(name));
      const four = (p) => shuffle([p.name].concat(sample(names.filter((n) => n !== p.name), Math.min(3, count - 1))));
      const kinds = {
        name: (p) => ({ ask: 'Как зовут этого человека?', prompt: portrait(p, 'big'), options: count === 3 ? shuffle(names.concat(guest)) : four(p), right: p.name, note: art(p) }),
        face: (p) => ({ ask: 'Кто из них ' + p.name + '?', options: four(p), look, right: p.name, said: p.name + ' отмечен' + (p.she ? 'а' : '') + ' галочкой.', note: art(p), tip: 'Лишние портреты убраны.' }),
        who: (p) => ({ ask: 'Кто ' + p.fact + '?', options: four(p), look, right: p.name, said: 'Это ' + p.name + '.', note: p.name + ' ' + p.fact + '.', tip: 'Лишние портреты убраны.' }),
        what: (p) => ({ ask: 'Чем занимается этот человек?', prompt: el('div', { class: 'who' }, portrait(p), el('b', {}, p.name)), options: four(p).map((n) => person(n).fact), right: p.fact }),
      };
      // Everyone is asked about once.
      const order = shuffle(byLevel(['name', 'name', 'face'], ['name', 'name', 'face', 'face'], ['name', 'name', 'face', 'who', 'what'], ['name', 'name', 'face', 'who', 'what', 'what']));
      const items = shuffle(met).map((p, i) => kinds[order[i]](p));
      // The stranger comes last: by now all the others have been seen twice.
      items.push({ ask: 'Кого вы не запоминали?', options: shuffle([stranger.name].concat(sample(names, 3))), look, right: stranger.name, said: 'Этого человека не было.', note: art(stranger), tip: 'Лишние портреты убраны.' });
      quiz({ ...ctx, finish() { remember(pick(met)); ctx.finish(); } }, items, { word: 'Вопрос', grid: true, help: true });
    }
  },
});

/* ---------- an old acquaintance ----------
   One person from the exercise comes back at the start of a lesson: the next day, then in three days, then in a week.
   One question, not a part of the lesson: it changes neither the levels nor the count. After a mistake the person comes the next day again. */

const MEET_MAX = 6;
function daysOn(n) { return dayKey(new Date(now().getTime() + n * 864e5)); }
function remember(p) {
  if (state.meet.length >= MEET_MAX || state.meet.some((m) => m.who === p.name)) return;
  state.meet.push({ who: p.name, since: today(), due: daysOn(1), gap: 1 });
  save();
}
function ago(day) { const n = daysBetween(day, today()); return n === 1 ? 'вчера' : plural(n, 'день', 'дня', 'дней') + ' назад'; }
// Returns false when nobody is due. go: what comes after.
function meetAgain(go) {
  state.meet = state.meet.filter((m) => person(m.who));
  const m = state.meet.filter((x) => x.due <= today()).sort((a, b) => (a.due < b.due ? -1 : 1))[0];
  if (!m) return false;
  const p = person(m.who), others = PEOPLE.filter((x) => x.name[0] !== p.name[0]);
  const like = sample(others.filter((x) => !!x.she === !!p.she), 2), names = [p, ...like, pick(others.filter((x) => !like.includes(x)))].map((x) => x.name);
  Sound.page();
  setLevel('page');
  cur = { marks: {}, n: null, counted: false, inLesson: false, score: null };
  quiz({
    head: (text, { hint }) => {
      cur.n = null;
      return [
        el('header', { class: 'zone-top' },
          el('div', { class: 'topbar' }, backLink('Выйти', () => openTab('today')), hint ? el('button', { class: 'link', onclick: () => { mark('slip'); hint(); } }, 'Подсказка') : null),
          el('p', { class: 'domain' }, 'Перед уроком')),
        el('p', { class: 'instruction' }, text)];
    },
    finish() {
      const clean = Object.values(cur.marks).every((x) => x.ok && !x.slips && !x.solved);
      m.gap = clean ? { 1: 3, 3: 7 }[m.gap] : 1;
      if (m.gap) m.due = daysOn(m.gap); else state.meet = state.meet.filter((x) => x !== m);
      save();
      go();
    },
  }, [{ ask: 'Помните, кто это?', prompt: portrait(p, 'big'), options: shuffle(names), right: p.name, note: 'Вы познакомились ' + ago(m.since) + '.' }], { grid: true, help: true });
  return true;
}
