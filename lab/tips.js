'use strict';

/* Hints that show the way instead of only telling it.
   Every picture is a node with play(): built once, so typing digits does not restart it. */

const svgEl = (tag, attrs, text) => {
  const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs || {})) n.setAttribute(k, v);
  if (text !== undefined) n.textContent = text;
  return n;
};

const GLYPHS = {
  check: 'M5 12.8L10 17.6L19 7.4',
  cross: 'M7 7L17 17M17 7L7 17',
  arrow: 'M5 12H18.5M13 6L19 12L13 18',
  gear: 'M4 7H11M17 7H20M4 17H7M13 17H20M17 7A3 3 0 1 1 11 7A3 3 0 1 1 17 7M13 17A3 3 0 1 1 7 17A3 3 0 1 1 13 17',
  back: 'M19 12H5.5M11.5 5.5L5 12L11.5 18.5',
  bulb: 'M9.2 17.5C9.2 15.4 6.5 14 6.5 10.3A5.5 5.5 0 0 1 17.5 10.3C17.5 14 14.8 15.4 14.8 17.5ZM10 21H14',
};
function glyph(name) {
  const s = svgEl('svg', { viewBox: '0 0 24 24', class: 'glyph', 'aria-hidden': 'true' });
  s.append(svgEl('path', { d: GLYPHS[name], pathLength: 1 }));
  return s;
}

// A lamp that is on. The rays are seen only at the moment it lights up.
function bulb() {
  const s = glyph('bulb');
  s.classList.add('bulb');
  s.append(svgEl('path', { d: 'M12 1.4V-1.2M5.9 3.9L4.1 2.1M18.1 3.9L19.9 2.1M3.3 10H0.8M20.7 10H23.2', class: 'rays', pathLength: 1 }));
  return s;
}

// The hint box: a bulb, one sentence, and a picture if there is one.
function clueBox(text, picture) {
  const box = el('div', { class: 'clue', role: 'status' },
    el('p', {}, bulb(), el('span', {}, text[0].toUpperCase() + text.slice(1))), picture || null);
  box.play = () => { if (picture && picture.play) picture.play(); };
  return box;
}

// Jumps along a line: 47 →(+3)→ 50 →(+5)→ ?
// opts.left: the jumps go to the left, for subtraction.
function hopLine(values, hops, opts) {
  const W = 340, n = values.length, pad = 30, step = (W - 2 * pad) / (n - 1), y = 62;
  const at = (i) => (opts && opts.left ? W - pad - i * step : pad + i * step);
  const s = svgEl('svg', { viewBox: '0 0 ' + W + ' 100', class: 'hops', role: 'img', 'aria-label': values.map((v, i) => (i ? hops[i - 1] + ' → ' : '') + v).join(' ') });
  const base = svgEl('path', { d: 'M' + pad + ' ' + y + 'H' + (W - pad), class: 'base', pathLength: 1 });
  s.append(base);
  const arcs = hops.map((h, i) => {
    const a = at(i), b = at(i + 1), top = Math.min(30, step * 0.42);
    const p = svgEl('path', { d: 'M' + a + ' ' + (y - 8) + 'Q' + (a + b) / 2 + ' ' + (y - 8 - top * 2) + ' ' + b + ' ' + (y - 8), class: 'arc', pathLength: 1 });
    const t = svgEl('text', { x: (a + b) / 2, y: y - 14 - top, class: 'hop' }, h);
    s.append(p, t);
    return [p, t];
  });
  const stops = values.map((v, i) => {
    const g = svgEl('g', { class: v === '?' ? 'ask' : '' });
    if (v === '?') g.append(svgEl('rect', { x: at(i) - 17, y: y - 17, width: 34, height: 34, rx: 10 }), svgEl('text', { x: at(i), y: y + 8 }, '?'));
    else g.append(svgEl('circle', { cx: at(i), cy: y, r: 6 }), svgEl('text', { x: at(i), y: y + 31 }, v));
    g.style.transformOrigin = at(i) + 'px ' + y + 'px';
    s.append(g);
    return g;
  });
  // A ball makes the jumps, one per arc, so the eye has something to follow.
  const balls = hops.map(() => { const b = svgEl('circle', { r: 8, class: 'ball' }); s.append(b); return b; });
  s.play = () => {
    Motion.draw(base, 400, 0);
    Motion.pop(stops[0], 100, 0.6);
    arcs.forEach(([p, t], i) => {
      const d = 500 + i * (n > 4 ? 620 : 950), len = p.getTotalLength();
      Motion.draw(p, 580, d);
      Motion.anim(balls[i], Array.from({ length: 17 }, (_, k) => {
        const q = p.getPointAtLength(len * k / 16);
        return { opacity: k ? 1 : 0, transform: 'translate(' + q.x + 'px, ' + q.y + 'px)' };
      }), 580, { delay: d, ease: Motion.EASE.move });
      Motion.appear(t, d + 180, 0, 6);
      Motion.pop(stops[i + 1], d + 400, 0.6);
    });
  };
  return s;
}

// Multiplication as a field of dots cut in two easy parts: 7 × 8 = 7 × 5 and 7 × 3.
function dotField(rows, left, right) {
  const c = 14, w1 = Math.max(left * c, 60), w2 = Math.max(right * c, 60), gap = 18, H = rows * c + 30;
  const s = svgEl('svg', { viewBox: '0 0 ' + (w1 + gap + w2) + ' ' + H, class: 'dots', role: 'img', 'aria-label': rows + ' × ' + left + ' и ' + rows + ' × ' + right });
  s.style.maxWidth = (w1 + gap + w2) / 16 + 'rem';
  const part = (cols, x0, w, cls) => {
    const g = svgEl('g', { class: cls }), off = x0 + (w - cols * c) / 2, lines = [];
    for (let i = 0; i < cols; i++) {
      const col = svgEl('g');
      for (let j = 0; j < rows; j++) col.append(svgEl('circle', { cx: off + (i + 0.5) * c, cy: (j + 0.5) * c, r: 4.8 }));
      g.append(col);
      lines.push(col);
    }
    const t = svgEl('text', { x: x0 + w / 2, y: H - 6 }, rows + ' × ' + cols);
    g.append(t);
    s.append(g);
    return { lines, t };
  };
  const a = part(left, 0, w1, 'one'), b = part(right, w1 + gap, w2, 'two');
  s.play = () => {
    a.lines.forEach((g, i) => Motion.appear(g, i * 90, 0, -8));
    Motion.appear(a.t, left * 90 + 100, 0, 6);
    b.lines.forEach((g, i) => Motion.appear(g, left * 90 + 500 + i * 90, 0, -8));
    Motion.appear(b.t, (left + right) * 90 + 600, 0, 6);
  };
  return s;
}

// Money as a strip. pieces: [{ text, size, ask }], whole: the caption over the strip.
function strip(whole, pieces) {
  const bits = pieces.map((p) => el('span', { class: p.ask ? 'ask' : null, style: 'flex-grow: ' + p.size }, p.text));
  const cap = el('p', {}, whole), bar = el('div', { class: 'bar' }, bits);
  const box = el('div', { class: 'strip' }, cap, bar);
  box.play = () => {
    Motion.appear(cap, 0, 0, 6);
    bits.forEach((n, i) => {
      n.style.transformOrigin = '0 50%';
      Motion.anim(n, [{ opacity: 0, transform: 'scaleX(0.2)' }, { opacity: 1, transform: 'none' }], 460, { delay: 350 + i * (bits.length > 3 ? 220 : 650), ease: Motion.EASE.move });
    });
  };
  return box;
}

// How long the word is and what it starts with.
function wordBoxes(word) {
  const boxes = word.split('').map((ch, i) => el('span', { class: i ? null : 'known' }, i ? '\u200b' : ch.toUpperCase()));
  const row = el('div', { class: 'boxes', role: 'img', 'aria-label': 'Букв: ' + word.length }, boxes);
  row.play = () => boxes.forEach((n, i) => Motion.pop(n, 100 + i * 110));
  return row;
}
