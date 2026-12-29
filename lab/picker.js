'use strict';

/* Who comes next: a lesson chosen for this person. The rules and the reasons are in docs/15-lesson-selection.md,
   levels in docs/14-difficulty-and-catalog.md. The same code runs on the page docs/lesson.html: change both.
   Everything is counted in lessons, not in days. */

const Picker = (() => {
/* ---- engine: how a lesson is chosen ---- */
// role: w warm-up, m memory, e ending, c core. f effort 1-3, long: takes a while, free: no mistakes possible
const RAW={
'Счёт':'Счёт в уме w1|Расставьте знаки w1|Числовая пирамида w1|Цены и сдача w1|Часы и календарь w1|Что выгоднее w1|Счёт со значками c2|Путь с суммой c2|Пропавшие цифры c3|Соедините числа c2|Числовой кроссворд c3L',
'Речь':'Закончите пословицу e1F|Слова из слова c2|Анаграмма c2|Пропущенные буквы c1|Лишнее слово c1|Поиск слов c2|Кроссворд из букв c3L',
'Память':'Список слов l2|История и вопросы m2|Запомните клетки m2|Найдите пары m1|Лица и имена m2|Вспомните картину m2|Что изменилось m2',
'Внимание':'Таблица чисел c2|Найдите другой знак c1|Маджонг c2LF|Найдите отличия c1|Откуда этот кусочек c1|Верно ли подписано c2|Как в жизни c1',
'Логика':'Числовой ряд c2|Буквенный ряд c2|Когда совпадут c3|Судоку c3L|Солнце и луна c3L|Камень, ножницы, бумага c1|Домино c2|Магический квадрат c3',
'Фигуры':'Такая же или зеркальная c2|Сосчитайте кубики c2|Поверните плитки c1F',
'Рука':'Обведите c1F|Лабиринт c1F',
'Чтение':'Чтение вслух e1F|Продолжите строчку e1F|Прочитайте и вставьте слова c2|Хитрые фразы c2'};
const M=[];for(const s in RAW)RAW[s].split('|').forEach(t=>{const x=t.match(/^(.*) ([wmelc])(\d)(L?)(F?)$/);M.push({n:x[1],s,role:x[2],f:+x[3],long:!!x[4],free:!!x[5]})});
const by=n=>M.find(m=>m.n===n);
// Week one is written by hand: easy to grasp, all eight sections, the same for everyone.
const WEEK=[
['Счёт в уме','Список слов','Лишнее слово','Таблица чисел','Обведите','*','Закончите пословицу'],
['Цены и сдача','История и вопросы','Поверните плитки','Числовой ряд','Найдите отличия','Анаграмма','Чтение вслух'],
['Расставьте знаки','Список слов','Лабиринт','Поиск слов','Найдите другой знак','*','Продолжите строчку'],
['Часы и календарь','Найдите пары','Пропущенные буквы','Судоку','Обведите','Сосчитайте кубики','Закончите пословицу'],
['Числовая пирамида','Список слов','Домино','Маджонг','Прочитайте и вставьте слова','*','Чтение вслух'],
['Счёт в уме','Запомните клетки','Как в жизни','Слова из слова','Обведите','Такая же или зеркальная','Продолжите строчку'],
['Цены и сдача','Список слов','Поверните плитки','Соедините числа','Лишнее слово','*','Закончите пословицу']];
// How soon an exercise comes back, against the ordinary pace.
const PACE={ok:1,hard:.4,like:.6,easy:1.35,rare:2.2};
const HARD_GAP=4,REST=14;
// Steps of difficulty: 0 is the safety net, 1 easy, 2 usual (everybody starts here), 3 hard.
const TOP=3;
const create=(rnd=Math.random)=>({day:0,rnd,lists:0,bad:0,mix:'smart',wide:true,m:Object.fromEntries(M.map(m=>[m.n,{last:-99,seen:0,res:[],st:'ok',skip:0,rest:0,good:0,like:0}])),lvl:Object.fromEntries(Object.keys(RAW).map(s=>[s,{l:2,win:[],hold:-1,wait:21}])),sec:Object.fromEntries(Object.keys(RAW).map(s=>[s,-1]))});
function plan(g){
  const d=g.day,out=[];
  const put=(m,why)=>{const h=g.m[m.n].st==='hard',base=g.lvl[m.s].l;out.push({m,why,lvl:h&&g.mix==='smart'?Math.max(0,base-1):base,hard:h,fresh:!g.m[m.n].seen})};
  const rested=x=>g.m[x.n].rest<=d;
  if(d<WEEK.length){WEEK[d].forEach((n,i)=>{
      if(n==='*'){out.push({...out[1],recall:true,why:'Вспоминаем список из начала урока'});return}
      let m=by(n),why='Первая неделя у всех одинаковая';
      if(g.m[n].skip>1){const alt=M.filter(x=>x.s===m.s&&x.role===m.role&&g.m[x.n].skip<2&&!WEEK[d].includes(x.n))[0];if(alt){m=alt;why='«'+n+'» два раза пропустили, взяли другое'}}
      put(m,why)});return out}
  const score=x=>{const s=g.m[x.n];return (d-Math.max(s.last,-20))/PACE[s.st]*(.85+g.rnd()*.3)+(d-g.sec[x.s]>5?40:0)};
  // Best first. When nothing suitable is left, take what we would rather not: hard, resting, seen yesterday.
  const tier=x=>{const q=g.m[x.n];return (q.st==='hard'&&x.role!=='m'&&x.role!=='l'?1:0)+(rested(x)?0:2)+(d-q.last>1?0:4)};
  const top=list=>list.map(x=>[tier(x),score(x),x]).sort((a,b)=>a[0]-b[0]||b[1]-a[1]).map(x=>x[2]);
  const why=x=>{const s=g.m[x.n],k=d-s.last;return s.st==='like'?'Открывали сами, поэтому чаще':s.st==='rare'?'Пропускали, поэтому реже. Пробуем снова':s.st==='easy'?'Даётся легко, поэтому реже':'Не было '+k+' '+days(k)};
  const list=(d%2===0)&&rested(by('Список слов'));
  const mem=list?by('Список слов'):top(M.filter(x=>x.role==='m'))[0];
  const memHard=g.m[mem.n].st==='hard';
  const memNew=!g.m[mem.n].seen;
  const warm=top(M.filter(x=>x.role==='w'&&!(memNew&&!g.m[x.n].seen)))[0];
  const end=top(M.filter(x=>x.role==='e'))[0];
  // The middle is the only place for something hard or new.
  const free=list?2:3,core=M.filter(x=>x.role==='c');
  let mid=null,midWhy='';
  const hards=M.filter(x=>'cw'.includes(x.role)&&x.n!==warm.n&&g.m[x.n].st==='hard'&&rested(x)&&d-g.m[x.n].last>=(g.mix==='smart'?HARD_GAP:2)).sort((a,b)=>g.m[a.n].last-g.m[b.n].last);
  const news=core.filter(x=>!g.m[x.n].seen&&rested(x));
  if(hards.length&&!(memHard&&g.mix==='smart')){mid=hards[0];midWhy='Не получалось. Вернулось раньше'+(g.mix==='smart'?' и легче':'')}
  else if(news.length&&!memHard&&!memNew&&g.m[warm.n].seen&&g.bad<2){news.sort((a,b)=>g.sec[a.s]-g.sec[b.s]||a.f-b.f);mid=news[0];midWhy='Новое. Не больше одного за урок'}
  const pool=top(core.filter(x=>g.m[x.n].seen));
  if(!mid){mid=pool.find(x=>x.f>1&&!tier(x))||pool[0];midWhy=why(mid)}
  // Places 3, 5 and 6: neighbors always from other sections, the rest is a wish.
  const pick=[];
  for(let i=0;i<free;i++){
    const used=[warm,mem,mid,...pick],near=[mid.s,i===0?mem.s:i===1&&list?mem.s:'',i===2?end.s:'',i===2?pick[1].s:''];
    if(i===2)near.shift();
    const can=pool.filter(x=>!used.includes(x)&&!near.includes(x.s)&&!(x.long&&used.some(u=>u.long)));
    const nice=x=>x.f<3&&x.s!=='Счёт'&&!used.some(u=>u.s===x.s);
    pick.push(can.find(x=>!tier(x)&&nice(x))||can.find(x=>!tier(x))||can[0])}
  put(warm,'Разминка. '+why(warm));
  put(mem,list?(memHard?'Не получалось: список короче':'Список через день'):memHard?'Не получалось. Вернулось легче':why(mem));
  put(pick[0],why(pick[0]));put(mid,midWhy);put(pick[1],why(pick[1]));
  if(list)out.push({...out[1],recall:true,why:'Вспоминаем список из начала урока'});else put(pick[2],why(pick[2]));
  put(end,'Спокойный конец. '+why(end));return out}
const days=k=>k%10===1&&k%100!==11?'день':[2,3,4].includes(k%10)&&![12,13,14].includes(k%100)?'дня':'дней';
// r: share of right answers 0..1, or 'skip'
// quiet: a calm first lesson after a break, or a level chosen by hand. It does not move the levels.
function finish(g,les,res,quiet){
  let bad=0;const d=g.day;
  les.forEach((e,i)=>{const s=g.m[e.m.n],r=res[i];if(e.recall)return;
    s.last=d;s.seen++;g.sec[e.m.s]=d;if(r===null)return;
    if(r==='skip'){s.skip++;if(s.skip>=2){s.st='rare';if(s.skip>=3)s.rest=d+21}return}
    if(s.st==='rare'){s.st='ok'}s.skip=0;
    if(r<.6)bad++;
    if(e.m.free&&r===1)return;
    s.res.push(r);if(s.res.length>3)s.res.shift();
    const two=s.res.slice(-2);
    if(s.st==='hard'){
      if(r>=.8){if(++s.good>=2){s.st='ok';s.good=0;s.res=[]}}
      else{s.good=0;if(e.lvl===0&&r<.6&&g.mix==='smart'){s.rest=d+REST}}
      if(g.mix==='smart')return} // an easier try says nothing about the section
    else if(two.length===2&&two.every(x=>x<.6)){s.st='hard';s.good=0}
    else if(s.st!=='like'&&s.res.length===3&&s.res.every(x=>x===1))s.st='easy';
    else if(s.st==='easy'&&r<.8)s.st='ok';
    if(!quiet)level(g,e.m.s,r,e.m.n)});
  g.bad=bad;g.day++}
function level(g,s,r,n){const L=g.lvl[s];L.win.push({r,n});if(L.win.length>5)L.win.shift();const a=L.win.reduce((x,y)=>x+y.r,0)/L.win.length;
  // One stubborn exercise does not pull the whole section down.
  const wide=!g.wide||new Set(L.win.filter(x=>x.r<.7).map(x=>x.n)).size>1;
  if(L.win.length>=3&&a<.7&&wide){if(L.l){const top=L.l===TOP;L.l--;L.win=[];L.hold=g.day+(top?L.wait:21);if(top)L.wait=Math.min(84,L.wait*2)}}
  // Three times in a row without a single mistake: no need to wait for five.
  else if((L.win.length===5&&a>=.9||L.win.length>=3&&L.win.slice(-3).every(x=>x.r===1))&&L.l<TOP&&g.day>=L.hold){L.l++;L.win=[]}}
const like=(g,n)=>{const s=g.m[n];if(++s.like>=2&&s.st!=='hard')s.st='like';if(s.st==='rare'){s.st='ok'}s.skip=0;s.rest=0};
return { M, by, create, plan, finish, like };
})();

/* ---------- names of the picker and entries of the prototype ---------- */

// The picker knows exercises by title. «Список слов» stands for a pair of entries here.
const PICK_ID = { 'Судоку': 'sudoku4', 'Список слов': 'list', 'Обведите': 'trace' };
const PICK_NAME = { 'sudoku4': 'Судоку', 'trace': 'Обведите', 'list-learn': 'Список слов', 'list-recall': 'Список слов' };
function pickName(id) { return PICK_NAME[id] || EX[id].title; }
function pickId(entry) {
  const name = entry.m.n;
  if (name === 'Список слов') return entry.recall ? 'list-recall' : 'list-learn';
  return PICK_ID[name] || ORDER.find((id) => EX[id].title === name);
}

// Exercises that left the workbook. Old lessons in the history still name them.
const GONE = {
  'trace-line': { domain: 'Рука', title: 'Повторите линию' }, 'trace-shape': { domain: 'Рука', title: 'Обведите рисунок' },
  dots: { domain: 'Рука', title: 'Соедините точки' }, order: { domain: 'Логика', title: 'Расставьте по порядку' },
};
const known = (id) => EX[id] || GONE[id];
const RENAMED = { 'Примеры': 'Счёт в уме', 'Кто кого': 'Хитрые фразы' };   // old name in the records → new one
// Records of an older build: renamed exercises keep their past, new ones start clean, a plan with a removed one is laid again.
function catchUp(s) {
  // The scale moved one step up (2026-12-27). The content of a step is the same, so nobody meets a harder task out of nowhere.
  // In the lab everybody goes up with the names: «обычный» there is the new «обычный».
  if (s.scale !== 2) {
    s.scale = 2;
    const up = (l) => (CAN_JUMP ? Math.min(3, l + 1) : l);
    Object.values(s.g.lvl).forEach((x) => { x.l = up(x.l); });
    s.manual = Math.max(2, up(s.manual - 1) + 1);
    if (s.plan) s.plan.items.forEach((e) => { e.lvl = up(e.lvl); });
  }
  for (const [was, name] of Object.entries(RENAMED)) if (s.g.m[was]) { s.g.m[name] = s.g.m[was]; delete s.g.m[was]; }
  const clean = Picker.create().m;
  Picker.M.forEach((m) => { if (!s.g.m[m.n]) s.g.m[m.n] = clean[m.n]; });
  if (!s.plan) return;
  s.plan.items.forEach((e) => { e.n = RENAMED[e.n] || e.n; if (e.n === 'Обведите') e.id = 'trace'; });
  if (s.plan.items.every((e) => EX[e.id])) return;
  if (!s.step) { s.plan = null; return; }
  // In the middle of a lesson only the missing place changes: what is done stays done.
  s.plan.items.forEach((e, i) => {
    if (EX[e.id]) return;
    if (i < s.step) { e.gone = true; return; }
    const name = ['Домино', 'Лабиринт', 'Магический квадрат'].find((n) => !s.plan.items.some((x) => x.n === n));
    Object.assign(e, { n: name, id: pickId({ m: { n: name } }) });
  });
}

/* ---------- topics: a person chooses what the words are about ---------- */

const TOPICS = { 'Сад': '🌷', 'Животные': '🐈', 'Птицы': 'снегирь', 'Лес': '🌲', 'Море': '⛵', 'Погода': '⛅', 'Кухня': '🍲', 'Дом': '🏠', 'Шитьё': '🧵', 'Поездки': '🧭', 'Города': '🏙️', 'Музыка': '🎻', 'Живопись': '🎨', 'Кино': '🎬', 'Спорт': '⚽', 'Наука': '🔬', 'Ремёсла': '🔨', 'Космос': '🔭' };
// What is written so far. The key of a set (see fresh in core.js) → its topic. Sets without a topic are for everyone.
const TOPIC_OF = {
  list: { 0: 'Кухня', 1: 'Поездки', 2: 'Животные', 3: 'Сад', 4: 'Поездки', 5: 'Сад', 6: 'Лес', 7: 'Дом' },
  story: { 0: 'Сад', 1: 'Сад', 2: 'Шитьё', 3: 'Поездки', 5: 'Поездки' },
  search: { 'сад': 'Сад', 'кухня': 'Кухня', 'животные': 'Животные', 'погода': 'Погода', 'дом': 'Дом', 'музыка': 'Музыка' },
  scene: { 'Сад': 'Сад', 'Кухня': 'Кухня', 'Море': 'Море' },
};
const TOPICS_READY = new Set(Object.values(TOPIC_OF).flatMap((o) => Object.values(o)));
