'use strict';

/* Рука: maze. The line follows the finger from cell to cell and never crosses a wall,
   so an unsteady hand is not a mistake. Moving back along the line erases it. */

const MAZE_U = 300, MAZE_PAD = 10;
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];

// open[i] is a set of neighbour cells reachable from cell i. A spanning tree: one way between any two cells.
function carveMaze(size) {
  const open = Array.from({ length: size * size }, () => new Set());
  const seen = new Set([0]), stack = [0];
  while (stack.length) {
    const c = stack[stack.length - 1], x = c % size, y = Math.floor(c / size);
    const free = DIRS.map(([dx, dy]) => [x + dx, y + dy])
      .filter(([a, b]) => a >= 0 && b >= 0 && a < size && b < size && !seen.has(b * size + a));
    if (!free.length) { stack.pop(); continue; }
    const [a, b] = pick(free), d = b * size + a;
    open[c].add(d); open[d].add(c);
    seen.add(d); stack.push(d);
  }
  return open;
}

function mazeWay(open, from, to) {
  const prev = new Map([[from, null]]), queue = [from];
  while (queue.length) {
    const c = queue.shift();
    if (c === to) break;
    for (const d of open[c]) if (!prev.has(d)) { prev.set(d, c); queue.push(d); }
  }
  const way = [];
  for (let c = to; c !== null; c = prev.get(c)) way.unshift(c);
  return way;
}

// The way must wind enough to be interesting, but not fill the whole field.
function makeMaze(size) {
  let open, way;
  for (let k = 0; k < 200; k++) {
    open = carveMaze(size);
    way = mazeWay(open, 0, size * size - 1);
    if (way.length >= size * 2 + 2 && way.length <= size * size * 0.6) break;
  }
  return { size, open, way };
}

const mazeStep = (m) => (MAZE_U - 2 * MAZE_PAD) / m.size;
function mazePoint(m, c) {
  if (Array.isArray(c)) {   // a point on the way between two cells
    const [x, y] = mazePoint(m, c[0]), [u, v] = mazePoint(m, c[1]);
    return [x + (u - x) * c[2], y + (v - y) * c[2]];
  }
  const s = mazeStep(m);
  return [MAZE_PAD + (c % m.size + 0.5) * s, MAZE_PAD + (Math.floor(c / m.size) + 0.5) * s];
}

function paintMaze(canvas, m, path, tip) {
  const c = canvas.getContext('2d'), k = canvas.width / MAZE_U, s = mazeStep(m), n = m.size;
  c.setTransform(k, 0, 0, k, 0, 0);
  c.fillStyle = DRAW_COLORS.paper;
  c.fillRect(0, 0, MAZE_U, MAZE_U);
  c.lineCap = 'round'; c.lineJoin = 'round';
  if (tip) strokeLine(c, tip.map((i) => mazePoint(m, i)), '#BFD4FF', s * 0.34);
  strokeLine(c, path.map((i) => mazePoint(m, i)), DRAW_COLORS.accent, s * 0.22);
  c.strokeStyle = DRAW_COLORS.ink; c.lineWidth = 3;
  c.beginPath();
  for (let i = 0; i < n * n; i++) {
    const x = MAZE_PAD + (i % n) * s, y = MAZE_PAD + Math.floor(i / n) * s;
    if (i % n < n - 1 && !m.open[i].has(i + 1)) { c.moveTo(x + s, y); c.lineTo(x + s, y + s); }
    if (i < n * (n - 1) && !m.open[i].has(i + n)) { c.moveTo(x, y + s); c.lineTo(x + s, y + s); }
  }
  c.rect(MAZE_PAD, MAZE_PAD, n * s, n * s);
  c.stroke();
  // Finish: a ring. Start: a dot.
  const r = Math.min(12, s * 0.27);
  const [ex, ey] = mazePoint(m, n * n - 1), [sx0, sy0] = mazePoint(m, 0);
  c.beginPath(); c.arc(ex, ey, r, 0, 2 * Math.PI);
  c.lineWidth = 4; c.strokeStyle = DRAW_COLORS.accent;
  c.fillStyle = path[path.length - 1] === n * n - 1 ? DRAW_COLORS.accent : DRAW_COLORS.paper;
  c.fill(); c.stroke();
  c.beginPath(); c.arc(sx0, sy0, r, 0, 2 * Math.PI);
  c.fillStyle = DRAW_COLORS.accent; c.fill();
}

function mazeSample() {
  const m = makeMaze(4);   // smaller than any maze in the exercise
  const canvas = el('canvas', { class: 'drawpad mini maze', width: 450, height: 450, role: 'img', 'aria-label': 'Образец: путь через лабиринт' });
  paintMaze(canvas, m, m.way);
  return canvas;
}

register({
  id: 'maze', domain: 'Рука', title: 'Лабиринт',
  intro: 'Проведите пальцем дорогу к выходу.',
  run(ctx) {
    const sizes = byLevel([5, 6, 6], [7, 7], [8, 8]);
    let n = 0;
    next();

    function next() {
      if (n >= sizes.length) return ctx.finish();
      const m = makeMaze(sizes[n]);
      const goal = m.size * m.size - 1;
      const canvas = el('canvas', { class: 'drawpad maze', width: DRAW_PX, height: DRAW_PX, role: 'img', 'aria-label': 'Лабиринт' });
      const eraseBtn = el('button', { class: 'btn', onclick: () => { stop(); path = [0]; tip = null; draw(); } }, 'Стереть всё');
      let path = [0], tip = null, finger = null, last = null, done = false, solved = false, stop = () => {};

      function paint() { paintMaze(canvas, m, path, tip); eraseBtn.disabled = path.length < 2; }

      function point(e) {
        const r = canvas.getBoundingClientRect();
        return [
          (e.clientX - r.left - canvas.clientLeft) / canvas.clientWidth * MAZE_U,
          (e.clientY - r.top - canvas.clientTop) / canvas.clientHeight * MAZE_U,
        ];
      }
      function cellAt([x, y]) {
        const s = mazeStep(m), a = Math.floor((x - MAZE_PAD) / s), b = Math.floor((y - MAZE_PAD) / s);
        return a < 0 || b < 0 || a >= m.size || b >= m.size ? -1 : b * m.size + a;
      }
      function visit(c) {
        if (c < 0) return;
        const at = path.indexOf(c), end = path[path.length - 1];
        if (at !== -1) { path.length = at + 1; return; }
        if (m.open[end].has(c)) { path.push(c); return; }
        // A finger that cuts a corner: go through the cell between, if there is a way.
        const via = [...m.open[end]].find((d) => m.open[d].has(c) && !path.includes(d));
        if (via !== undefined) path.push(via, c);
      }
      // Small steps, so a fast finger does not jump over cells.
      function follow(p) {
        const from = last || p, len = Math.hypot(p[0] - from[0], p[1] - from[1]);
        const steps = Math.max(1, Math.ceil(len / (mazeStep(m) / 6)));
        for (let k = 1; k <= steps && path[path.length - 1] !== goal; k++) {
          visit(cellAt([from[0] + (p[0] - from[0]) * k / steps, from[1] + (p[1] - from[1]) * k / steps]));
        }
        last = p;
      }

      canvas.addEventListener('pointerdown', (e) => {
        if (done || finger !== null || (e.pointerType === 'mouse' && e.button !== 0)) return;
        e.preventDefault();
        stop();
        try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* synthetic events have no capture */ }
        finger = e.pointerId; last = null;
        Sound.penDown(e.clientX, e.clientY);
        follow(point(e)); paint(); check();
      });
      canvas.addEventListener('pointermove', (e) => {
        if (done || e.pointerId !== finger) return;
        e.preventDefault();
        const batch = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
        for (const ev of batch.length ? batch : [e]) follow(point(ev));
        Sound.penMove(e.clientX, e.clientY);
        paint(); check();
      });
      const release = (e) => { if (e.pointerId === finger) { finger = null; last = null; Sound.penUp(); } };
      canvas.addEventListener('pointerup', release);
      canvas.addEventListener('pointercancel', release);

      function check() {
        if (path[path.length - 1] !== goal) return;
        done = true; finger = null; tip = null;
        Sound.penUp();
        draw();
      }

      // Show the next part of the way from where the line left it.
      function hint() {
        let k = 0;
        while (k + 1 < path.length && path[k + 1] === m.way[k + 1]) k++;
        path = path.slice(0, k + 1);
        const part = m.way.slice(k, k + 5);
        tip = part;
        draw();
        trail(part, 1100, (p) => paintMaze(canvas, m, path, p));
      }

      // The way is drawn from cell to cell, the finger can take over at any moment.
      function trail(way, ms, paintPart) {
        stop();
        stop = Motion.run(ms, (t) => {
          const at = t * (way.length - 1), i = Math.floor(at);
          paintPart(way.slice(0, i + 1).concat(i + 1 < way.length ? [[way[i], way[i + 1], at - i]] : []));
        });
      }

      function draw() {
        paint();
        canvas.classList.toggle('locked', done);
        show(
          ctx.head('Найдите дорогу к выходу.', done ? null : { hint, solve: () => { path = m.way.slice(); solved = true; done = true; tip = null; draw(); trail(m.way, 1800, (p) => paintMaze(canvas, m, p, null)); } }),
          counter(n, sizes.length, 'Лабиринт'),
          canvas,
          done ? (solved ? solution('Вот дорога к выходу.') : feedback(true, 'Выход найден.'))
            : tip ? clueBox('Голубым показано, куда идти дальше.') : hintLine(n === 0 && 'Ведите от синей точки до кружка.'),
          el('div', { class: 'spacer' }),
          done ? el('button', { class: 'btn primary', onclick: () => { n++; next(); } }, 'Дальше') : eraseBtn,
        );
      }

      draw();
    }
  },
});
