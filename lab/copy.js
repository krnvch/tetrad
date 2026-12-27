'use strict';

/* A copy of all records in one file, and the way back from it.
   Records live in one browser only: a lost phone or cleared Safari data takes them away. Nothing is sent anywhere,
   the person decides where the file goes. A text file, because phones agree to share one. */

const COPY_OF = 'tetrad-progress';
const copyFile = () => 'tetrad-' + dayKey(new Date()) + '.txt';
const copyText = (s) => JSON.stringify({ kind: COPY_OF, v: 1, saved: new Date().toISOString(), state: s });
const lessonsIn = (s) => (s.past.length ? lessonsWord(s.past.length) + ', последний ' + dayText(s.past[s.past.length - 1].day) : 'уроков пока нет');

// Inside a Claude artifact a page saves files only through the host. Elsewhere this stays empty.
let hostSave = null;
if (window.claude && window.claude.use) window.claude.use('downloads').then((d) => { hostSave = d; }, () => {});

const copySheet = (title, text, more) => openSheet({ title, cls: 'plain', body: el('p', { class: 'rule' }, text), main: 'Закрыть', ...more });
const copyReady = () => copySheet('Копия готова', 'В файле ' + copyFile() + ' все уроки, имя, фото и настройки. Храните его не только в этом телефоне.');
const copyFailed = () => copySheet('Копия не сохранилась', 'Записи в тетради на месте. Попробуйте ещё раз.', { links: [{ label: 'Сохранить ещё раз', fn: saveCopy }] });

function downloadCopy(text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' })), a = el('a', { href: url, download: copyFile(), hidden: '' });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  copyReady();
}
// A phone shows its own «share» window: to Files, to a chat. It has to open right in the tap, so nothing waits before it.
function saveCopy() {
  const text = copyText(state);
  if (hostSave) { hostSave.save({ filename: copyFile(), data: text }).then(copyReady, copyFailed); return; }
  const file = new File([text], copyFile(), { type: 'text/plain' });
  if (window.matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) {
    navigator.share({ files: [file] }).then(copyReady, (e) => { if (e.name !== 'AbortError') downloadCopy(text); });
  } else downloadCopy(text);
}

// → the records from the file, or null when it is not a copy of the workbook.
function readCopy(text) {
  let c = null;
  try { c = JSON.parse(text); } catch (e) { return null; }
  const s = c && c.kind === COPY_OF && c.v === 1 && c.state;
  if (!s || s.v !== 5) return null;
  const clean = freshState(), list = (x) => Array.isArray(x), box = (x) => !!x && typeof x === 'object' && !list(x);
  const same = Object.keys(clean).every((k) => s[k] === undefined || clean[k] === null || (list(clean[k]) ? list(s[k]) : typeof s[k] === typeof clean[k] && list(s[k]) === false && s[k] !== null));
  const picker = box(s.g) && Number.isInteger(s.g.day) && ['m', 'lvl', 'sec'].every((k) => box(s.g[k])) && Object.keys(clean.g.lvl).every((k) => box(s.g.lvl[k]) && s.g.lvl[k].l >= 0 && s.g.lvl[k].l <= 3 && list(s.g.lvl[k].win));
  if (!same || !picker || !list(s.past) || !s.past.every((l) => box(l) && /^\d{4}-\d\d-\d\d$/.test(l.day) && list(l.ex))) return null;
  if (s.photo && !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s.photo)) s.photo = '';
  if (!CAN_JUMP) s.shift = 0;
  return Object.assign(clean, s);
}

// The tabs are built once with the new records. If anything fails, the old ones stay.
function takeCopy(s) {
  const before = state;
  try {
    state = s;
    state.g.rnd = Math.random;
    catchUp(state);
    checkPlan();
    todayTab(); historyTab(); catalog(); me();
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (e) {
    state = before;
    save();
    copySheet('Копия не подошла', 'Записи в тетради остались прежними.');
    return;
  }
  restart(s);
  copySheet('Записи вернулись', 'В тетради ' + lessonsIn(s) + '.', { links: [{ label: 'Отменить', fn: () => restart(before) }] });
}

function openCopy() {
  const file = el('input', { type: 'file', hidden: '', 'aria-label': 'Файл с копией' });
  openSheet({
    title: 'Вернуть из копии', cls: 'plain', body: (close) => {
      file.addEventListener('change', async () => {
        if (!file.files[0]) return;
        const s = readCopy(await file.files[0].text().catch(() => ''));
        close();
        if (!s) { copySheet('Это не копия тетради', 'Нужен файл, имя которого начинается с tetrad.', { links: [{ label: 'Выбрать другой файл', fn: openCopy }] }); return; }
        if (state.past.length || state.step) askCopy(s); else takeCopy(s);
      });
      return [el('p', { class: 'rule' }, 'Выберите файл, который сохранили раньше.'), file, el('button', { class: 'btn primary', onclick: () => file.click() }, 'Выбрать файл')];
    },
  });
}
function askCopy(s) {
  openSheet({
    title: 'Заменить записи?', cls: 'plain', body: (close) => [
      el('p', { class: 'rule' }, 'В копии: ' + (s.name ? s.name + ', ' : '') + lessonsIn(s) + '.'),
      el('p', { class: 'rule' }, 'Сейчас в тетради: ' + (state.name ? state.name + ', ' : '') + lessonsIn(state) + '. Эти записи исчезнут.'),
      el('button', { class: 'btn', onclick: () => { close(); takeCopy(s); } }, 'Заменить'),
      el('button', { class: 'btn primary', onclick: close }, 'Оставить')],
  });
}
