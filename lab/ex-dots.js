'use strict';

/* Рука: join the dots. The line goes only to the next number, so a shaky finger or a wrong dot is not a mistake.
   Dragging and tapping both work. */

const DOTS_REACH = 24;   // how close to the next dot counts, units of the 300-unit field

// Pick n points that keep the outline: always the one that is farthest from the line drawn so far.
function pickDots(key, n) {
  const pts = resample(SHAPES[key].points(), DRAW_STEP);
  pts.pop();                                    // closed outline: the end is the start
  const far = (p, a, b) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l));
    return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
  };
  for (let gap = 34; gap > 20; gap -= 2) {
    const at = [0, Math.floor(pts.length / 2)];
    while (at.length < n) {
      let best = -1, score = -1;
      at.forEach((from, i) => {
        const to = i + 1 < at.length ? at[i + 1] : pts.length;
        for (let k = from + 1; k < to; k++) {
          if (at.some((j) => Math.hypot(pts[j][0] - pts[k][0], pts[j][1] - pts[k][1]) < gap)) continue;
          const s = far(pts[k], pts[from], pts[to % pts.length]) + Math.min(k - from, to - k) * 0.12;   // even spacing on straight parts
          if (s > score) { score = s; best = k; }
        }
      });
      if (best === -1) break;
      at.push(best);
      at.sort((a, b) => a - b);
    }
    if (at.length === n) return at.map((k) => pts[k]);
  }
  return null;
}

// Every number stands where there is most room around it.
function placeLabels(dots, outline, away = 20) {
  const put = [];
  dots.forEach(([x, y], i) => {
    let best = null, score = -1;
    for (let a = 0; a < 16; a++) {
      const p = [x + away * Math.cos(a * Math.PI / 8), y + away * Math.sin(a * Math.PI / 8)];
      if (p[0] < 13 || p[1] < 12 || p[0] > 287 || p[1] > 288) continue;
      const room = Math.min(nearest(p, outline) * 1.3, ...dots.filter((_, j) => j !== i).map((d) => Math.hypot(d[0] - p[0], d[1] - p[1])), ...put.map((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) * 0.8), away * 1.5);
      if (room > score) { score = room; best = p; }
    }
    put.push(best || [x, y - 20]);
  });
  return put;
}

function paintDots(canvas, d, at, tip, big = 1) {
  const c = canvas.getContext('2d'), k = canvas.width / DRAW_U, all = at >= d.dots.length;
  c.setTransform(k, 0, 0, k, 0, 0);
  c.fillStyle = DRAW_COLORS.paper; c.fillRect(0, 0, DRAW_U, DRAW_U);
  c.lineCap = 'round'; c.lineJoin = 'round';
  if (all) {
    // The finished picture: the true outline with a color inside.
    c.beginPath();
    d.outline.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath(); c.fillStyle = '#D6E4FF'; c.fill();
    c.lineWidth = 8; c.strokeStyle = DRAW_COLORS.ink; c.stroke();
    return;
  }
  strokeLine(c, d.dots.slice(0, at), DRAW_COLORS.ink, 7 * big);
  if (at && tip) strokeLine(c, [d.dots[at - 1], tip], '#8FB4FF', 7);
  c.font = '700 ' + 17 * big + 'px "Google Sans", -apple-system, sans-serif';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  d.dots.forEach(([x, y], i) => {
    const now = i === at;
    c.beginPath(); c.arc(x, y, (now ? 9 : 6) * big, 0, 2 * Math.PI);
    c.fillStyle = now ? DRAW_COLORS.accent : DRAW_COLORS.ink; c.fill();
    c.fillStyle = now ? DRAW_COLORS.accent : i < at ? '#5A667B' : DRAW_COLORS.ink;
    c.fillText(String((i + 1) * d.by), d.labels[i][0], d.labels[i][1] + 1);
  });
}

function dotsSample() {
  const outline = SHAPES.drop.points(), dots = pickDots('drop', 6);
  const d = { dots, outline, by: byLevel(1, 1, 2), labels: placeLabels(dots, outline, 38) };
  const canvas = el('canvas', { class: 'drawpad mini', width: 450, height: 450, role: 'img', 'aria-label': 'Образец: точки соединены по порядку' });
  paintDots(canvas, d, 4, null, 2.1);
  return canvas;
}

const DOT_SHAPES = [
  ['leaf', 'house', 'heart', 'moon', 'fir', 'star'],
  ['boat', 'fish', 'mushroom', 'pear', 'bell', 'cup', 'cat', 'tulip', 'umbrella'],
];

register({
  id: 'dots', domain: 'Рука', title: 'Соедините точки', isNew: true,
  intro: 'Ведите линию от числа к числу по порядку.',
  run(ctx) {
    const by = byLevel(1, 1, 2), count = byLevel(12, 20, 20), set = DOT_SHAPES[state.level === 1 ? 0 : 1], total = 2;
    let n = 0;
    next();

    function next() {
      if (n >= total) return ctx.finish();
      let dots = null, key;
      while (!dots) { key = fresh('dots' + count, set); dots = pickDots(key, count); }
      const outline = SHAPES[key].points();
      const d = { dots, outline, by, labels: placeLabels(dots, outline) };
      const canvas = el('canvas', { class: 'drawpad dotpad', width: DRAW_PX, height: DRAW_PX, role: 'img', 'aria-label': 'Точки с числами' });
      const status = el('div', { class: 'seek' });
      let at = 0, finger = null, done = false, solved = false, stop = () => {};

      const say = () => status.replaceChildren(note(at ? 'Теперь ' + (at + 1) * by : 'Начните с числа ' + by));
      function point(e) {
        const r = canvas.getBoundingClientRect();
        return [(e.clientX - r.left - canvas.clientLeft) / canvas.clientWidth * DRAW_U, (e.clientY - r.top - canvas.clientTop) / canvas.clientHeight * DRAW_U];
      }
      function reach(p) {
        const [x, y] = dots[at];
        if (Math.hypot(p[0] - x, p[1] - y) > DOTS_REACH) return;
        at++;
        if (at < dots.length) return say();
        done = true; finger = null; Sound.penUp();
        draw();
      }
      canvas.addEventListener('pointerdown', (e) => {
        if (done || finger !== null || (e.pointerType === 'mouse' && e.button !== 0)) return;
        e.preventDefault();
        stop();
        try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* synthetic events have no capture */ }
        finger = e.pointerId;
        Sound.penDown(e.clientX, e.clientY);
        const p = point(e);
        const was = at;
        reach(p);
        if (!done && at === was && dots.some(([x, y], i) => i > at && Math.hypot(p[0] - x, p[1] - y) <= DOTS_REACH)) status.replaceChildren(note('Сейчас нужно ' + (at + 1) * by + ', синяя точка'));
        if (!done) paintDots(canvas, d, at, p);
      });
      canvas.addEventListener('pointermove', (e) => {
        if (done || e.pointerId !== finger) return;
        e.preventDefault();
        const batch = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
        for (const ev of batch.length ? batch : [e]) if (!done) reach(point(ev));
        Sound.penMove(e.clientX, e.clientY);
        if (!done) paintDots(canvas, d, at, point(e));
      });
      const lift = (e) => { if (e.pointerId === finger) { finger = null; Sound.penUp(); paintDots(canvas, d, at); } };
      canvas.addEventListener('pointerup', lift);
      canvas.addEventListener('pointercancel', lift);

      // The next stretch draws itself, the finger does the rest.
      function hint() {
        stop();
        const a = dots[Math.max(0, at - 1)], b = dots[at];
        stop = Motion.run(900, (t) => paintDots(canvas, d, at, t === 1 ? null : [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]));
        status.replaceChildren(clueBox((at + 1) * by + ' — синяя точка.'));
      }

      function draw() {
        paintDots(canvas, d, at);
        canvas.classList.toggle('locked', done);
        if (!done) say();
        const name = SHAPES[key].text.replace(/^Обведите /, '').replace('кошку', 'кошка').replace('рыбу', 'рыба').replace('грушу', 'груша').replace('чашку', 'чашка').replace('ёлку', 'ёлка').replace('звезду', 'звезда');
        show(
          ctx.head(by === 2 ? 'Соедините: 2, 4, 6 и так до 40.' : 'Соедините точки по порядку.', done ? null : { hint, solve: () => { at = dots.length; done = solved = true; draw(); } }),
          counter(n, total, 'Рисунок'),
          done ? null : status,
          canvas,
          done ? (solved ? solution : (t) => feedback(true, t))('Это ' + name) : null,
          el('div', { class: 'spacer' }),
          done ? el('button', { class: 'btn primary', onclick: () => { n++; next(); } }, 'Дальше') : null,
        );
      }

      draw();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!done && !finger) paintDots(canvas, d, at); });
    }
  },
});
