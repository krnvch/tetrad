'use strict';

/* Фигуры: count the cubes, turn the tiles. */

// A drawing from markup. w and h are the units of the picture.
function picture(cls, w, h, markup, label) {
  const box = el('div', { class: cls });
  box.innerHTML = '<svg viewBox="0 0 ' + w + ' ' + h + '" ' + (label ? 'role="img" aria-label="' + label + '"' : 'aria-hidden="true"') + '>' + markup + '</svg>';
  return box;
}

/* ---------- cubes ---------- */

// The pile stands in a corner: heights never grow toward the viewer. So every column shows its top,
// and the number of cubes can always be worked out, even when some of them are hidden.
const CUBES = [
  { min: 5, max: 8, tall: 2, hidden: false },
  { min: 9, max: 12, tall: 3, hidden: true },
  { min: 13, max: 20, tall: 4, hidden: true },
  { min: 21, max: 28, tall: 4, hidden: true, many: 6 },   // many: at least so many are out of sight
];

function growPile(total, tall) {
  const h = Array.from({ length: 3 }, () => [0, 0, 0]);
  for (let n = 0; n < total;) {
    const spots = [];
    for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) {
      if (h[x][y] < tall && (!x || h[x - 1][y] > h[x][y]) && (!y || h[x][y - 1] > h[x][y])) spots.push([x, y]);
    }
    const [x, y] = pick(spots);
    h[x][y]++; n++;
  }
  return h;
}
// A cube is out of sight when its top, its left and its right side are all covered.
function hiddenCubes(h) {
  const at = (x, y) => (x < 3 && y < 3 ? h[x][y] : 0);
  let n = 0;
  h.forEach((row, x) => row.forEach((top, y) => { for (let z = 0; z < top - 1; z++) if (at(x + 1, y) > z && at(x, y + 1) > z) n++; }));
  return n;
}
function makePile() {
  const t = CUBES[state.level - 1];
  for (;;) {
    const h = growPile(rnd(t.min, t.max), t.tall);
    if ((hiddenCubes(h) > 0) === t.hidden && hiddenCubes(h) >= (t.many || 0)) return h;
  }
}

const CUBE = 30, CX = CUBE * 0.866, CY = CUBE / 2;
// top, left side, right side; one set per layer when the layers are colored apart
const CUBE_TONES = [['#8DB6FF', '#2F72F0', '#0B49C4'], ['#D9C4FF', '#9A63F2', '#6D28D9'], ['#FFDF8A', '#F2AE1B', '#C67F00'], ['#A7E8C6', '#2FB57A', '#0C7A4D']];
function cubeArt(x, y, z, tone) {
  const px = (x - y) * CX, py = (x + y) * CY - z * CUBE;
  const face = (pts, fill) => '<path d="M' + pts.map(([a, b]) => (px + a).toFixed(1) + ' ' + (py + b).toFixed(1)).join('L') + 'Z" fill="' + fill + '"/>';
  return face([[0, -CUBE], [CX, CY - CUBE], [0, CUBE - CUBE], [-CX, CY - CUBE]], tone[0])
    + face([[-CX, CY - CUBE], [0, 0], [0, CUBE], [-CX, CY]], tone[1])
    + face([[CX, CY - CUBE], [0, 0], [0, CUBE], [CX, CY]], tone[2]);
}
function pileArt(h, only, colored) {
  let out = '';
  for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) for (let z = 0; z < h[x][y]; z++) {
    if (only === undefined || z === only) out += cubeArt(x, y, only === undefined ? z : 0, CUBE_TONES[colored ? z : 0]);
  }
  return '<g stroke="#0B1A30" stroke-width="1.8" stroke-linejoin="round">' + out + '</g>';
}
const layersOf = (h) => Array.from({ length: h[0][0] }, (_, z) => h.flat().filter((v) => v > z).length);

// A small pile for the sample: it comes apart, every cube gets its number, and it comes together again.
// The loop is in styles.css. Without motion the pile simply stays apart. odd: the cube that was hidden.
function pileLoop(cubes, odd) {
  const far = 0.85, order = cubes.map((_, i) => i).sort((a, b) => cubes[b][2] - cubes[a][2] || a - b);
  const art = cubes.map(([x, y, z], i) => {
    const dx = (x - y) * far * CX, dy = (x + y) * far * CY - z * far * CUBE, px = (x - y) * CX, py = (x + y) * CY - z * CUBE;
    return '<g class="piece" style="--dx: ' + dx.toFixed(1) + 'px; --dy: ' + dy.toFixed(1) + 'px">' + cubeArt(x, y, z, CUBE_TONES[i === odd ? 2 : 0])
      + '<text style="--n: ' + order.indexOf(i) + '" x="' + px.toFixed(1) + '" y="' + (py - 9).toFixed(1) + '">' + (order.indexOf(i) + 1) + '</text></g>';
  }).join('');
  return picture('cubes loop', 170, 186, '<g transform="translate(85 98)" stroke="#0B1A30" stroke-width="1.8" stroke-linejoin="round">' + art + '</g>', 'Горка разбирается на кубики: ' + cubes.length);
}

function pilePicture(h, colored) {
  const top = h[0][0] * CUBE + 6;
  return picture('cubes', 190, top + 98, '<g transform="translate(95 ' + top + ')">' + pileArt(h, undefined, colored) + '</g>', 'Горка из кубиков');
}
// The pile taken apart: every layer on its own, the bottom one first.
function layersPicture(h, quiet) {
  const counts = layersOf(h), w = 150;
  return picture('cubes apart', w * counts.length, quiet ? 130 : 166, counts.map((c, z) =>
    '<g class="layer" transform="translate(' + (w * z + w / 2) + ' 34)"><g transform="scale(0.9)">' + pileArt(h, z, true) + '</g>' + (quiet ? '' : '<text y="112">' + c + '</text>') + '</g>'
    + (z && !quiet ? '<text x="' + w * z + '" y="146">+</text>' : '')).join(''), quiet ? 'Горка разобрана по слоям' : 'Слои снизу вверх: ' + counts.join(', '));
}

register({
  id: 'cubes', domain: 'Фигуры', title: 'Сосчитайте кубики', isNew: true,
  intro: 'Сколько кубиков в горке?',
  run(ctx) {
    numeric(ctx, Array.from({ length: 4 }, () => {
      const layers = (root) => root.querySelectorAll('.apart .layer > g').forEach((n, i) => Motion.appear(n, 200 + i * 420, 0, -14));
      const h = makePile(), counts = layersOf(h), total = counts.reduce((a, b) => a + b);
      return {
        prompt: ({ hinted, checked }) => (checked ? layersPicture(h) : hinted ? layersPicture(h, true) : pilePicture(h)),
        answer: total,
        tip: 'горка разобрана по слоям. Сосчитайте каждый и сложите.',
        why: 'По слоям, снизу вверх: ' + counts.join(' + ') + ' = ' + total + '.',
        demo: layers, reveal: layers,
      };
    }), { instruction: 'Сколько кубиков в горке?', word: 'Горка' });
  },
});

/* ---------- tiles ---------- */

// Pictures are painted on a canvas, 300 units wide: big flat shapes, one over another, in the spirit of the 1920s.
// Shapes run from tile to tile, and a dark frame shows the outer sides: that is how the right turn is found.
const TILE_PX = 600;
const ART = { paper: '#F6EBD6', ink: '#141821', red: '#D7301F', blue: '#1F4FD8', yellow: '#F5B81C', teal: '#1E8C82', pink: '#F0A6A0', gray: '#B9B3A6' };
const poly = (c, pts, color) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = color; c.fill(); };
const disc = (c, x, y, r, color, from, to) => { c.beginPath(); c.arc(x, y, r, from || 0, to === undefined ? 2 * Math.PI : to); c.closePath(); c.fillStyle = color; c.fill(); };
const bar = (c, x, y, w, h, turn, color) => { c.save(); c.translate(x, y); c.rotate(turn * Math.PI / 180); c.fillStyle = color; c.fillRect(-w / 2, -h / 2, w, h); c.restore(); };
const hoop = (c, x, y, r, w, color) => { c.beginPath(); c.arc(x, y, r, 0, 2 * Math.PI); c.lineWidth = w; c.strokeStyle = color; c.stroke(); };
const A = ART;

// Level 1: things that are easy to recognize.
const PICTURES = [
  { key: 'house', draw(c) {
    disc(c, 226, 78, 42, A.yellow); bar(c, 150, 262, 300, 80, 0, A.teal); poly(c, [[62, 138], [200, 138], [200, 238], [62, 238]], A.red); poly(c, [[200, 138], [252, 118], [252, 238], [200, 238]], A.ink);
    poly(c, [[40, 142], [131, 52], [222, 142]], A.blue); bar(c, 131, 188, 40, 40, 0, A.paper); bar(c, 131, 188, 6, 40, 0, A.ink); bar(c, 131, 188, 40, 6, 0, A.ink); bar(c, 84, 74, 20, 56, 0, A.ink);
  } },
  { key: 'boat', draw(c) {
    disc(c, 74, 78, 40, A.red); bar(c, 150, 258, 300, 90, 0, A.blue); bar(c, 150, 236, 300, 10, 0, A.paper); poly(c, [[42, 188], [262, 188], [216, 244], [88, 244]], A.ink);
    bar(c, 150, 114, 10, 156, 0, A.ink); poly(c, [[160, 40], [160, 174], [250, 174]], A.yellow); poly(c, [[140, 68], [140, 174], [68, 174]], A.teal);
  } },
  { key: 'fish', draw(c) {
    bar(c, 150, 60, 330, 46, -12, A.pink); bar(c, 150, 262, 300, 70, 0, A.yellow); poly(c, [[196, 150], [272, 92], [272, 208]], A.red); c.save(); c.beginPath(); c.ellipse(130, 150, 96, 62, 0, 0, 2 * Math.PI); c.clip();
    c.fillStyle = A.blue; c.fillRect(20, 60, 230, 180); bar(c, 150, 150, 26, 190, 0, A.paper); bar(c, 196, 150, 26, 190, 0, A.yellow); c.restore(); disc(c, 82, 136, 15, A.paper); disc(c, 82, 136, 7, A.ink); hoop(c, 40, 78, 13, 6, A.ink); hoop(c, 74, 46, 9, 6, A.ink);
  } },
  { key: 'flower', draw(c) {
    bar(c, 150, 268, 300, 70, 0, A.blue); bar(c, 236, 110, 60, 250, 16, A.pink); bar(c, 150, 196, 14, 120, 0, A.teal); disc(c, 150, 226, 58, A.teal, Math.PI, 1.5 * Math.PI); disc(c, 150, 206, 58, A.teal, 1.5 * Math.PI, 2 * Math.PI);
    [0, 72, 144, 216, 288].forEach((a) => { const t = (a - 90) * Math.PI / 180; disc(c, 150 + 44 * Math.cos(t), 104 + 44 * Math.sin(t), 34, a % 144 ? A.red : A.blue); }); disc(c, 150, 104, 26, A.yellow);
  } },
  { key: 'cup', draw(c) {
    bar(c, 150, 262, 300, 76, 0, A.red); disc(c, 206, 160, 48, A.ink); disc(c, 206, 160, 26, A.paper); poly(c, [[62, 112], [208, 112], [190, 232], [80, 232]], A.blue); poly(c, [[62, 112], [208, 112], [202, 152], [68, 152]], A.yellow);
    bar(c, 106, 62, 12, 60, 18, A.ink); bar(c, 150, 62, 12, 60, 18, A.ink); bar(c, 135, 238, 170, 14, 0, A.ink);
  } },
  { key: 'train', draw(c) {
    disc(c, 218, 62, 30, A.pink); disc(c, 254, 40, 22, A.gray); bar(c, 150, 268, 300, 66, 0, A.yellow); bar(c, 178, 164, 156, 72, 0, A.blue); bar(c, 84, 142, 76, 116, 0, A.red); bar(c, 84, 124, 40, 40, 0, A.paper); bar(c, 84, 80, 96, 14, 0, A.ink);
    bar(c, 214, 106, 26, 48, 0, A.ink); poly(c, [[250, 200], [288, 234], [250, 234]], A.ink); [86, 152, 214].forEach((x) => { disc(c, x, 214, 27, A.ink); disc(c, x, 214, 10, A.yellow); });
  } },
];

// Level 2: a composition nobody has seen. Bands go across the field, shapes sit on the seams between tiles.
function compose(c) {
  const colors = shuffle(['red', 'blue', 'yellow', 'teal']).map((k) => ART[k]), lean = pick([-1, 1]) * rnd(18, 34), seam = () => pick([75, 150, 225]) + rnd(-14, 14);
  bar(c, 150 + rnd(-40, 40), seam(), 460, rnd(46, 66), lean, pick([A.pink, A.gray]));
  disc(c, seam(), seam(), rnd(58, 78), colors[0]);
  bar(c, seam(), seam(), rnd(110, 150), rnd(80, 110), lean, colors[1]);
  bar(c, 150 + rnd(-30, 30), 150 + rnd(-30, 30), 460, rnd(16, 24), lean - 90, A.ink);
  bar(c, seam(), seam(), rnd(130, 190), rnd(26, 38), lean, colors[2]);
  const [x, y, r] = [seam(), seam(), rnd(44, 60)], t = rnd(0, 3) * 90 + lean;
  poly(c, [0, 125, 235].map((a) => [x + r * 1.25 * Math.cos((a + t) * Math.PI / 180), y + r * 1.25 * Math.sin((a + t) * Math.PI / 180)]), colors[3]);
  hoop(c, seam(), seam(), rnd(30, 44), 12, A.ink);
  bar(c, seam(), seam(), 34, 34, lean, A.ink);
  [0, 1, 2].forEach((i) => bar(c, 60 + 20 * i + rnd(0, 6), 236 + 8 * i, 8, 100, lean, A.ink));
}
// frame: only on level 1. It gives away the turn of every tile at the edge (note 95).
function paintArt(draw, frame) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = TILE_PX;
  const c = canvas.getContext('2d');
  c.scale(TILE_PX / 300, TILE_PX / 300);
  c.fillStyle = A.paper; c.fillRect(0, 0, 300, 300);
  draw(c);
  if (frame) { c.lineWidth = 16; c.strokeStyle = A.ink; c.strokeRect(0, 0, 300, 300); }
  return canvas;
}
// Every tile has to have one right turn that can be seen: the tile itself is not the same when turned,
// and in any wrong turn its edge breaks against a neighbor. Otherwise the picture is painted anew.
function composition(n) {
  for (let i = 0; i < 300; i++) {
    const canvas = paintArt(compose);
    if (seamsTell(canvas, n) && makeTiles(canvas, n).every((t) => t.same.filter(Boolean).length === 1)) return canvas;
  }
  return paintArt(compose, true);   // not seen in 816 tries; the frame is the safe way out
}
function seamsTell(canvas, n) {
  const N = 16, small = document.createElement('canvas');
  small.width = small.height = N * n;
  const c = small.getContext('2d', { willReadFrequently: true });
  c.drawImage(canvas, 0, 0, N * n, N * n);
  const d = c.getImageData(0, 0, N * n, N * n).data, at = (x, y) => { const i = (y * N * n + x) * 4; return [d[i], d[i + 1], d[i + 2]]; };
  // An edge of a tile, read clockwise: up, right, down, left.
  const edge = (k, s) => { const x = k % n * N, y = Math.floor(k / n) * N; return Array.from({ length: N }, (_, i) => [at(x + i, y), at(x + N - 1, y + i), at(x + N - 1 - i, y + N - 1), at(x, y + N - 1 - i)][s]); };
  const gap = (a, b) => { let sum = 0; a.forEach((p, i) => p.forEach((v, j) => { sum += Math.abs(v - b[N - 1 - i][j]); })); return sum / N / 3; };
  return Array.from({ length: n * n }, (_, k) => {
    const x = k % n, y = Math.floor(k / n), own = [0, 1, 2, 3].map((s) => edge(k, s));
    const by = [y > 0 && edge(k - n, 2), x < n - 1 && edge(k + 1, 3), y < n - 1 && edge(k + n, 0), x > 0 && edge(k - 1, 1)];
    return [1, 2, 3].every((t) => by.some((e, s) => e && gap(own[(s - t + 4) % 4], e) > 24));
  }).every(Boolean);
}

// Lines that run from tile to tile. links[i] says on which sides tile i has a line: up, right, down, left.
function makeLinks(n) {
  const links = Array.from({ length: n * n }, () => [0, 0, 0, 0]);
  const join = (a, b, side) => { links[a][side] = 1; links[b][(side + 2) % 4] = 1; };
  const seen = new Set([0]), edges = [];
  const add = (k) => { const x = k % n, y = Math.floor(k / n); if (y) edges.push([k, k - n, 0]); if (x < n - 1) edges.push([k, k + 1, 1]); if (y < n - 1) edges.push([k, k + n, 2]); if (x) edges.push([k, k - 1, 3]); };
  add(0);
  while (seen.size < n * n) {
    const [a, b, side] = edges.splice(rnd(0, edges.length - 1), 1)[0];
    if (seen.has(b)) continue;
    seen.add(b); join(a, b, side); add(b);
  }
  // Close most of the loose ends: the pattern looks whole.
  links.forEach((l, k) => {
    if (l.reduce((a, b) => a + b) > 1 || rnd(0, 3) === 0) return;
    const x = k % n, y = Math.floor(k / n);
    const free = [[y > 0, k - n], [x < n - 1, k + 1], [y < n - 1, k + n], [x > 0, k - 1]].map(([ok, b], s) => [ok && !l[s], b, s]).filter((t) => t[0]);
    if (free.length) { const [, b, s] = pick(free); join(k, b, s); }
  });
  return links;
}
function paintLinks(links, n) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = TILE_PX;
  const c = canvas.getContext('2d'), s = TILE_PX / n;
  c.fillStyle = '#E8F0FF'; c.fillRect(0, 0, TILE_PX, TILE_PX);
  links.forEach((l, k) => {
    const x = (k % n + 0.5) * s, y = (Math.floor(k / n) + 0.5) * s, on = [0, 1, 2, 3].filter((d) => l[d]);
    const end = (d) => [x + [0, 0.5, 0, -0.5][d] * s, y + [-0.5, 0, 0.5, 0][d] * s];
    c.strokeStyle = c.fillStyle = '#005BFF'; c.lineWidth = s * 0.17; c.lineCap = 'butt';
    if (on.length === 2 && (on[1] - on[0]) % 2) {   // a corner is an arc
      const [a, b] = on.map(end);
      c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(x, y, ...b); c.stroke();
    } else {
      on.forEach((d) => { c.beginPath(); c.moveTo(x, y); c.lineTo(...end(d)); c.stroke(); });
      if (on.length !== 2) { c.beginPath(); c.arc(x, y, s * (on.length === 1 ? 0.2 : 0.085), 0, 2 * Math.PI); c.fill(); }
    }
  });
  return canvas;
}

// turns[t] is true when the tile, turned t times, looks the same as unturned: the eye cannot tell, so neither do we.
function sameTurns(canvas) {
  const N = 24, small = document.createElement('canvas');
  small.width = small.height = N;
  const c = small.getContext('2d', { willReadFrequently: true });
  c.drawImage(canvas, 0, 0, N, N);
  const d = c.getImageData(0, 0, N, N).data;
  return [0, 1, 2, 3].map((t) => {
    let sum = 0;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      let [u, v] = [x, y];
      for (let i = 0; i < t; i++) [u, v] = [v, N - 1 - u];
      for (let k = 0; k < 3; k++) sum += Math.abs(d[(y * N + x) * 4 + k] - d[(v * N + u) * 4 + k]);
    }
    return sum / (N * N * 3) < 7;
  });
}

function makeTiles(whole, n) {
  const s = TILE_PX / n;
  return Array.from({ length: n * n }, (_, k) => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = s;
    canvas.getContext('2d').drawImage(whole, (k % n) * s, Math.floor(k / n) * s, s, s, 0, 0, s, s);
    const same = sameTurns(canvas), free = [1, 2, 3].filter((t) => !same[t]);
    return { canvas, same, turn: free.length ? pick(free) : 0 };
  });
}

register({
  id: 'tiles', domain: 'Фигуры', title: 'Поверните плитки', isNew: true,
  intro: 'Нажимайте на плитки, пока не получится целая картинка.',
  run(ctx) {
    const n = byLevel(3, 4, 4, 5), lines = state.level > 2, total = 2, art = state.level === 2;
    const keys = lines || art ? [] : [0, 1].map(() => fresh('tiles', PICTURES.map((p) => p.key)));
    let at = 0;
    next();

    function next() {
      if (at >= total) return ctx.finish();
      const links = lines ? makeLinks(n) : null;
      const tiles = makeTiles(lines ? paintLinks(links, n) : art ? composition(n) : paintArt(PICTURES.find((p) => p.key === keys[at]).draw, true), n);
      let done = false, solved = false, clue = null;
      const nodes = tiles.map((t, k) => el('button', { class: 'turn', 'aria-label': 'Плитка ' + (k + 1), onclick: () => { if (done) return; spin(k, 1); clue = null; settle(); } }, t.canvas));
      const board = el('div', { class: 'puzzle n' + n }, nodes);
      tiles.forEach((_, k) => spin(k, 0));
      draw();

      function spin(k, by) { tiles[k].turn += by; tiles[k].canvas.style.transform = 'rotate(' + tiles[k].turn * 90 + 'deg)'; }
      const fits = (k) => tiles[k].same[((tiles[k].turn % 4) + 4) % 4];

      // Lines may meet in more than one way: any picture without loose ends is right.
      function whole() {
        if (!lines) return tiles.every((_, k) => fits(k));
        const side = (k, d) => links[k][(((d - tiles[k].turn) % 4) + 4) % 4];
        return tiles.every((_, k) => {
          const x = k % n, y = Math.floor(k / n);
          return (x < n - 1 ? side(k, 1) === side(k + 1, 3) : !side(k, 1)) && (y < n - 1 ? side(k, 2) === side(k + n, 0) : !side(k, 2)) && (x || !side(k, 3)) && (y || !side(k, 0));
        });
      }
      function settle() {
        if (whole()) { done = true; draw(); } else if (app.querySelector('.clue')) draw();
      }
      const put = (k) => spin(k, [0, 1, 2, 3].find((d) => tiles[k].same[(((tiles[k].turn + d) % 4) + 4) % 4]));
      function hint() {
        const k = tiles.findIndex((_, i) => !fits(i));
        if (k === -1) return;
        put(k);
        clue = clueBox('Эта плитка теперь стоит верно.');
        settle();
        if (!done) Motion.swell(nodes[k], 200);
      }

      function draw() {
        nodes.forEach((b) => { b.disabled = done; });
        board.classList.toggle('whole', done);
        show(
          ctx.head(lines ? 'Соедините все линии.' : 'Соберите картинку.', done ? null : { hint, solve: () => { tiles.forEach((_, k) => put(k)); solved = true; done = true; draw(); } }),
          counter(at, total, lines ? 'Узор' : 'Картинка'),
          board,
          done ? (solved ? solution('Вот как это выглядит.') : feedback(true, lines ? 'Все линии сошлись.' : 'Картинка собрана.'))
            : clue || hintLine(at === 0 && 'Нажмите на плитку, и она повернётся.'),
          el('div', { class: 'spacer' }),
          done ? el('button', { class: 'btn primary', onclick: () => { at++; next(); } }, 'Дальше') : null,
        );
      }
    }
  },
});
