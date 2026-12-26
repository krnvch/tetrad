'use strict';

/* Рука: finger drawing. The only exercise types that use a drag instead of a tap.
   All geometry lives in a 300 × 300 unit square; the canvas is scaled by CSS. */

const DRAW_U = 300;          // logical side of the drawing field
const DRAW_PX = 900;         // bitmap side, enough for a 3x screen
const DRAW_STEP = 3;         // resampling step, units
const DRAW_TOL = 30;         // how far the stroke may be from the guide, units (about 6 mm on the phone)
const DRAW_COVER = 0.8;      // share of the guide that must be passed
const DRAW_STRAY = 0.25;     // share of the stroke that may lie outside the tolerance
const DRAW_COLORS = { guide: '#B9C0D0', ink: '#0B1A30', accent: '#005BFF', paper: '#FFFFFF' };

/* ---------- geometry ---------- */

// Points every `step` units along a polyline.
function resample(pts, step) {
  if (pts.length < 2) return pts.slice();
  const out = [pts[0]];
  let need = step;
  for (let i = 1; i < pts.length; i++) {
    let [ax, ay] = pts[i - 1];
    const [bx, by] = pts[i];
    let seg = Math.hypot(bx - ax, by - ay);
    while (seg >= need) {
      const t = need / seg;
      ax += (bx - ax) * t; ay += (by - ay) * t;
      out.push([ax, ay]);
      seg -= need;
      need = step;
    }
    need -= seg;
  }
  return out;
}

// Path builder. A segment is [x, y] (line), [cx, cy, x, y] (quadratic) or [c1x, c1y, c2x, c2y, x, y] (cubic).
function drawPath(start, ...segs) {
  const pts = [start];
  for (const s of segs) {
    const [x0, y0] = pts[pts.length - 1];
    if (s.length === 2) { pts.push(s); continue; }
    for (let k = 1; k <= 24; k++) {
      const t = k / 24, m = 1 - t;
      if (s.length === 4) {
        pts.push([m * m * x0 + 2 * m * t * s[0] + t * t * s[2], m * m * y0 + 2 * m * t * s[1] + t * t * s[3]]);
      } else {
        pts.push([
          m * m * m * x0 + 3 * m * m * t * s[0] + 3 * m * t * t * s[2] + t * t * t * s[4],
          m * m * m * y0 + 3 * m * m * t * s[1] + 3 * m * t * t * s[3] + t * t * t * s[5],
        ]);
      }
    }
  }
  return pts;
}

function plot(from, to, steps, fn) {
  return Array.from({ length: steps + 1 }, (_, k) => fn(from + (to - from) * k / steps));
}

const SHAPES = {
  // Open lines, from easy to harder.
  straight: { text: 'Проведите прямую линию.', points: () => [[40, 150], [260, 150]] },
  slant: { text: 'Проведите наклонную линию.', points: () => [[50, 230], [250, 70]] },
  wave: { text: 'Проведите волну.', points: () => plot(0, 1, 80, (t) => [35 + 230 * t, 150 - 55 * Math.sin(4 * Math.PI * t)]) },
  zigzag: { text: 'Проведите зигзаг.', points: () => [[35, 205], [81, 95], [127, 205], [173, 95], [219, 205], [265, 95]] },
  spiral: {
    text: 'Проведите спираль от середины наружу.',
    points: () => plot(0, 4 * Math.PI, 120, (a) => { const r = 10 + 108 * a / (4 * Math.PI); return [150 + r * Math.cos(a), 150 + r * Math.sin(a)]; }),
  },
  loops: {
    text: 'Проведите линию с петлями.',
    points: () => plot(Math.PI, 5 * Math.PI, 120, (a) => [55 + 190 * (a - Math.PI) / (4 * Math.PI) - 40 * Math.sin(a), 150 - 55 * Math.cos(a)]),
  },
  steps: { text: 'Проведите лесенку.', points: () => [[40, 250], [40, 200], [95, 200], [95, 150], [150, 150], [150, 100], [205, 100], [205, 50], [260, 50]] },
  castle: { text: 'Проведите зубчатую линию.', points: () => [[35, 195], [35, 105], [81, 105], [81, 195], [127, 195], [127, 105], [173, 105], [173, 195], [219, 195], [219, 105], [265, 105], [265, 195]] },
  arcs: { text: 'Проведите дуги.', points: () => [0, 1, 2].flatMap((k) => plot(Math.PI, 2 * Math.PI, 30, (a) => [73 + 77 * k + 38 * Math.cos(a), 185 + 75 * Math.sin(a)])) },
  swell: { text: 'Проведите растущую волну.', points: () => plot(0, 1, 100, (t) => [30 + 240 * t, 150 - (15 + 85 * t) * Math.sin(6 * Math.PI * t)]) },
  curls: {
    text: 'Проведите линию с тремя петлями.',
    points: () => plot(Math.PI, 7 * Math.PI, 160, (a) => [48 + 204 * (a - Math.PI) / (6 * Math.PI) - 30 * Math.sin(a), 150 - 48 * Math.cos(a)]),
  },
  snail: {
    text: 'Проведите завиток.',
    points: () => plot(0, 1, 60, (t) => [30 + 130 * t, 235 - 25 * Math.sin(Math.PI * t)]).concat(plot(Math.PI / 2, -3 * Math.PI, 120, (a) => { const r = 20 + 68 * (a + 3 * Math.PI) / (3.5 * Math.PI); return [160 + r * Math.cos(a), 147 + r * Math.sin(a)]; })),
  },
  // Shown in the rules only, never in the exercise.
  arc: { text: '', points: () => plot(Math.PI, 2 * Math.PI, 40, (a) => [150 + 105 * Math.cos(a), 200 + 110 * Math.sin(a)]) },
  drop: { closed: true, text: '', points: () => drawPath([150, 35], [170, 95, 235, 140, 235, 190], [235, 290, 65, 290, 65, 190], [65, 140, 130, 95, 150, 35]) },

  // Closed outlines.
  heart: { closed: true, text: 'Обведите сердце.', points: () => drawPath([150, 95], [175, 35, 265, 45, 262, 120], [258, 185, 190, 225, 150, 262], [110, 225, 42, 185, 38, 120], [35, 45, 125, 35, 150, 95]) },
  moon: { closed: true, text: 'Обведите месяц.', points: () => drawPath([190, 40], [20, 30, 20, 270, 190, 260], [100, 215, 100, 85, 190, 40]) },
  fir: { closed: true, text: 'Обведите ёлку.', points: () => [[150, 30], [205, 105], [178, 105], [228, 175], [195, 175], [250, 245], [50, 245], [105, 175], [72, 175], [122, 105], [95, 105], [150, 30]] },
  cloud: {
    closed: true, text: 'Обведите облако.',
    points: () => drawPath([75, 215], [20, 212, 22, 140, 78, 145], [78, 85, 150, 70, 168, 115], [205, 85, 245, 115, 230, 150], [285, 155, 280, 215, 230, 215], [75, 215]),
  },
  boat: {
    closed: true, text: 'Обведите парусник.',
    points: () => [[150, 35], [235, 180], [158, 180], [158, 200], [260, 200], [220, 255], [80, 255], [40, 200], [142, 200], [142, 40], [150, 35]],
  },
  fish: {
    closed: true, text: 'Обведите рыбу.',
    points: () => drawPath([35, 150], [75, 70, 165, 70, 210, 140], [265, 90], [250, 150], [265, 210], [210, 160], [165, 230, 75, 230, 35, 150]),
  },
  mushroom: {
    closed: true, text: 'Обведите гриб.',
    points: () => drawPath([35, 160], [40, 15, 260, 15, 265, 160], [180, 160], [178, 200, 195, 230, 195, 260], [105, 260], [105, 230, 122, 200, 120, 160], [35, 160]),
  },
  pear: {
    closed: true, text: 'Обведите грушу.',
    points: () => drawPath([150, 40], [195, 40, 185, 105, 205, 140], [255, 205, 215, 268, 150, 265], [85, 268, 45, 205, 95, 140], [115, 105, 105, 40, 150, 40]),
  },
  bell: {
    closed: true, text: 'Обведите колокольчик.',
    points: () => drawPath([150, 40], [225, 45, 205, 160, 255, 220], [180, 220], [175, 262, 125, 262, 120, 220], [45, 220], [95, 160, 75, 45, 150, 40]),
  },
  cup: {
    closed: true, text: 'Обведите чашку.',
    points: () => drawPath([50, 85], [205, 85], [205, 110], [275, 95, 275, 200, 196, 190], [185, 225, 170, 245, 150, 245], [105, 245], [65, 245, 50, 170, 50, 85]),
  },
  cat: {
    closed: true, text: 'Обведите кошку.',
    points: () => drawPath([65, 45], [115, 85], [140, 78, 160, 78, 185, 85], [235, 45], [240, 130], [260, 200, 205, 255, 150, 255], [95, 255, 40, 200, 60, 130], [65, 45]),
  },
  car: {
    closed: true, text: 'Обведите машину.',
    points: () => drawPath([30, 205], [30, 155], [80, 145], [110, 95], [195, 95], [230, 145], [270, 155], [270, 205], [240, 205], [238, 165, 187, 165, 185, 205], [115, 205], [113, 165, 62, 165, 60, 205], [30, 205]),
  },
  butterfly: {
    closed: true, text: 'Обведите бабочку.',
    points: () => drawPath([150, 105], [175, 25, 275, 35, 262, 110], [255, 150, 215, 155, 205, 160], [260, 185, 235, 265, 190, 250], [165, 240, 155, 215, 150, 195], [145, 215, 135, 240, 110, 250], [65, 265, 40, 185, 95, 160], [85, 155, 45, 150, 38, 110], [25, 35, 125, 25, 150, 105]),
  },
  umbrella: {
    closed: true, text: 'Обведите зонт.',
    points: () => drawPath([30, 160], [40, 20, 260, 20, 270, 160], [240, 135, 215, 135, 190, 160], [160, 142], [160, 235], [158, 280, 100, 275, 105, 230], [122, 230], [122, 255, 142, 255, 142, 235], [142, 142], [110, 160], [85, 135, 60, 135, 30, 160]),
  },
  leaf: { closed: true, text: 'Обведите лист.', points: () => drawPath([150, 35], [262, 110, 150, 265], [38, 110, 150, 35]) },
  house: { closed: true, text: 'Обведите дом.', points: () => [[150, 45], [255, 135], [255, 255], [45, 255], [45, 135], [150, 45]] },
  apple: {
    closed: true, text: 'Обведите яблоко.',
    points: () => drawPath([150, 100], [175, 68, 260, 72, 262, 150], [264, 215, 205, 270, 150, 250], [95, 270, 36, 215, 38, 150], [40, 72, 125, 68, 150, 100]),
  },
  tulip: {
    closed: true, text: 'Обведите тюльпан.',
    points: () => drawPath([70, 70], [112, 125], [150, 60], [188, 125], [230, 70], [245, 160, 215, 240, 150, 245], [85, 240, 55, 160, 70, 70]),
  },
  star: {
    closed: true, text: 'Обведите звезду.',
    points: () => Array.from({ length: 11 }, (_, k) => {
      const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 50 : 122;
      return [150 + r * Math.cos(a), 160 + r * Math.sin(a)];
    }),
  },
};

/* ---------- scoring ---------- */

function nearest(p, set) {
  let best = Infinity;
  for (const q of set) {
    const dx = p[0] - q[0], dy = p[1] - q[1];
    best = Math.min(best, dx * dx + dy * dy);
  }
  return Math.sqrt(best);
}

// Forgiving check: how much of the guide was passed and how much of the stroke went far from it.
function judgeTrace(guide, strokes) {
  const ink = strokes.flatMap((s) => resample(s, DRAW_STEP));
  const covered = guide.map((p) => nearest(p, ink) <= DRAW_TOL);
  const coverage = covered.filter(Boolean).length / guide.length;
  const off = ink.map((p) => nearest(p, guide));
  const stray = off.filter((d) => d > DRAW_TOL).length / (off.length || 1);
  const mean = off.reduce((a, d) => a + d, 0) / (off.length || 1);   // average distance from the guide, units
  return { covered, coverage, stray, mean, ok: coverage >= DRAW_COVER && stray <= DRAW_STRAY };
}

/* ---------- painting ---------- */

function strokeLine(c, pts, color, width) {
  if (!pts.length) return;
  c.strokeStyle = color; c.fillStyle = color; c.lineWidth = width;
  c.beginPath();
  if (pts.length === 1) {
    c.arc(pts[0][0], pts[0][1], width / 2, 0, 2 * Math.PI);
    c.fill();
    return;
  }
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.stroke();
}

// opts: { strokes, covered, marks } — covered marks which guide points were passed (verdict view).
function paintTrace(canvas, shape, guide, opts) {
  const c = canvas.getContext('2d');
  const k = canvas.width / DRAW_U;
  c.setTransform(k, 0, 0, k, 0, 0);
  c.fillStyle = DRAW_COLORS.paper;
  c.fillRect(0, 0, DRAW_U, DRAW_U);
  c.lineCap = 'round'; c.lineJoin = 'round';
  strokeLine(c, guide, DRAW_COLORS.guide, 14);
  if (opts.covered) {
    // Parts of the guide that were not passed, in the accent color.
    let run = [];
    opts.covered.concat(true).forEach((hit, i) => {
      if (!hit) { run.push(guide[i]); return; }
      if (run.length) strokeLine(c, run, DRAW_COLORS.accent, 14);
      run = [];
    });
  }
  if (opts.marks !== false) {
    const [sx0, sy0] = guide[0];
    if (!shape.closed) {
      // End mark: a ring.
      const [ex, ey] = guide[guide.length - 1];
      c.beginPath(); c.arc(ex, ey, 12, 0, 2 * Math.PI);
      c.fillStyle = DRAW_COLORS.paper; c.fill();
      c.lineWidth = 4; c.strokeStyle = DRAW_COLORS.accent; c.stroke();
    }
    // Start mark: a solid dot with a white edge.
    c.beginPath(); c.arc(sx0, sy0, 15, 0, 2 * Math.PI);
    c.fillStyle = DRAW_COLORS.paper; c.fill();
    c.beginPath(); c.arc(sx0, sy0, 12, 0, 2 * Math.PI);
    c.fillStyle = DRAW_COLORS.accent; c.fill();
  }
  for (const s of opts.strokes || []) strokeLine(c, s, DRAW_COLORS.ink, 8);
}

// Small static picture for the rule screen: the guide and a slightly unsteady stroke over it.
function traceSample(key) {
  const shape = SHAPES[key];
  const guide = resample(shape.points(), DRAW_STEP);
  const hand = guide.map(([x, y], i) => [x + 5 * Math.sin(i * 0.21), y + 5 * Math.cos(i * 0.17)]);
  const canvas = el('canvas', { class: 'drawpad mini', width: 450, height: 450, role: 'img', 'aria-label': 'Образец: линия проведена поверх бледной' });
  paintTrace(canvas, shape, guide, { strokes: [hand] });
  return canvas;
}

/* ---------- the exercise ---------- */

// One row per level. The tolerance is the same everywhere: an unsteady hand is not a mistake.
const LINE_SETS = [['straight', 'slant', 'steps', 'arcs'], ['wave', 'swell', 'zigzag', 'castle'], ['spiral', 'loops', 'curls', 'snail']];
const SHAPE_SETS = [
  ['leaf', 'house', 'heart', 'moon', 'fir'],
  ['apple', 'pear', 'cloud', 'boat', 'fish', 'mushroom', 'bell'],
  ['tulip', 'star', 'cup', 'cat', 'car', 'butterfly', 'umbrella'],
];
function dealt(name, sets) {
  const out = [];
  while (out.length < 3) { const k = fresh(name + state.level, sets[state.level - 1]); if (!out.includes(k)) out.push(k); }
  return out;
}

function tracing(ctx, keys, word) {
  let n = 0;
  next();

  function next() {
    if (n >= keys.length) return ctx.finish();
    const shape = SHAPES[keys[n]];
    const guide = resample(shape.points(), DRAW_STEP);
    const canvas = el('canvas', { class: 'drawpad', width: DRAW_PX, height: DRAW_PX, role: 'img', 'aria-label': 'Поле для рисования' });
    let strokes = [], current = null, res = null, stop = () => {};

    const eraseBtn = el('button', { class: 'btn', onclick: erase }, 'Стереть всё');
    const doneBtn = el('button', { class: 'btn primary', onclick: check }, 'Готово');

    function inkLength() {
      return strokes.reduce((sum, s) => sum + s.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - s[i][0], p[1] - s[i][1]), 0), 0);
    }
    function sync() {
      eraseBtn.disabled = !strokes.length;
      doneBtn.disabled = inkLength() < 20;
    }
    function paint() {
      paintTrace(canvas, shape, guide, { strokes, covered: res && !res.ok && res.stray <= DRAW_STRAY ? res.covered : null });
    }
    function point(e) {
      const r = canvas.getBoundingClientRect();
      return [
        (e.clientX - r.left - canvas.clientLeft) / canvas.clientWidth * DRAW_U,
        (e.clientY - r.top - canvas.clientTop) / canvas.clientHeight * DRAW_U,
      ];
    }

    canvas.addEventListener('pointerdown', (e) => {
      if (res || current || (e.pointerType === 'mouse' && e.button !== 0)) return;
      e.preventDefault();
      stop();
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* synthetic events have no capture */ }
      current = { id: e.pointerId, pts: [point(e)] };
      strokes.push(current.pts);
      Sound.penDown(e.clientX, e.clientY);
      paint();
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!current || e.pointerId !== current.id) return;
      e.preventDefault();
      const batch = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
      for (const ev of batch.length ? batch : [e]) current.pts.push(point(ev));
      Sound.penMove(e.clientX, e.clientY);
      paint();
    });
    const lift = (e) => {
      if (!current || e.pointerId !== current.id) return;
      current = null;
      Sound.penUp();
      sync();
    };
    canvas.addEventListener('pointerup', lift);
    canvas.addEventListener('pointercancel', lift);

    // A blue dot goes along the line once: where to start and which way.
    function demo(delay) {
      stop();
      stop = Motion.run(Math.max(1800, guide.length * 14), (t) => {
        paint();
        if (t === 1) return;
        const c = canvas.getContext('2d');
        strokeLine(c, guide.slice(0, 1 + Math.floor(t * (guide.length - 1))), 'rgba(0, 91, 255, 0.35)', 14);
        strokeLine(c, [guide[Math.floor(t * (guide.length - 1))]], DRAW_COLORS.accent, 30);
      }, delay);
    }

    function erase() { stop(); strokes = []; current = null; res = null; draw(); }

    function check() {
      current = null;
      res = judgeTrace(guide, strokes);
      draw();
    }

    function verdict() {
      if (res.ok) return feedback(true, res.coverage >= 0.97 && res.mean <= 5 ? 'Получилось. Очень точно.' : 'Получилось.');
      // Not passed is not an error here: a neutral banner, and she can go on anyway.
      if (res.stray > DRAW_STRAY) return solution('Линия ушла в сторону. Попробуйте ещё раз, не спеша.');
      return solution('Линия пройдена не до конца. Синим показано, что осталось.');
    }

    function draw() {
      paint();
      sync();
      canvas.classList.toggle('locked', !!res);
      const tip = shape.closed
        ? 'Начните от синей точки и вернитесь к ней.'
        : 'Ведите от синей точки до кружка.';
      show(
        ctx.head(shape.text, res ? null : { hint: () => demo(0) }),
        counter(n, keys.length, word),
        canvas,
        !res && n === 0 ? el('p', { class: 'hint drawtip' }, tip) : null,
        res ? verdict() : null,
        el('div', { class: 'spacer' }),
        res
          ? (res.ok
            ? el('button', { class: 'btn primary', onclick: () => { n++; next(); } }, 'Дальше')
            : el('div', { class: 'row' },
              el('button', { class: 'btn', onclick: erase }, 'Ещё раз'),
              el('button', { class: 'btn primary', onclick: () => { n++; next(); } }, 'Дальше')))
          : el('div', { class: 'row' }, eraseBtn, doneBtn),
      );
    }

    draw();
    if (n === 0) ctx.ready(() => demo(500));
  }
}

register({
  id: 'trace-line', domain: 'Рука', title: 'Повторите линию',
  intro: 'Проведите пальцем по бледной линии.',
  run(ctx) {
    tracing(ctx, dealt('line', LINE_SETS), 'Линия');
  },
});

register({
  id: 'trace-shape', domain: 'Рука', title: 'Обведите рисунок',
  intro: 'Обведите рисунок пальцем по бледному контуру.',
  run(ctx) {
    tracing(ctx, dealt('shape', SHAPE_SETS), 'Рисунок');
  },
});
