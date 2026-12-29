'use strict';

/* Stickers: one drawing language for section badges, objects and the mascot. All in code, no image files.
   Anatomy, from the back: thin gray outline (darker, with a paper shadow, under objects), white die-cut border, colored patch with a stitch,
   simple shapes with soft volume.
   Rule: only the mascot has a face. Objects stay objects. */

/* ---------- patches: one closed line in a 200×200 box ---------- */

// Radius by angle, sampled and slightly smoothed, so every corner is soft.
function polar(fn, smooth) {
  const N = 180;
  let r = Array.from({ length: N }, (_, i) => fn((i / N) * 2 * Math.PI));
  for (let k = 0; k < (smooth || 0); k++) r = r.map((v, i) => (r[(i + N - 1) % N] + v + r[(i + 1) % N]) / 3);
  return (scale) => 'M' + r.map((v, i) => {
    const a = (i / N) * 2 * Math.PI - Math.PI / 2;
    return (100 + v * scale * Math.cos(a)).toFixed(1) + ' ' + (100 + v * scale * Math.sin(a)).toFixed(1);
  }).join('L') + 'Z';
}
const polygon = (n, R, turn) => (t) => {
  const s = (2 * Math.PI) / n, a = (((t + (turn || 0)) % s) + s) % s;
  return (R * Math.cos(s / 2)) / Math.cos(a - s / 2);
};
const PATCHES = {
  circle: polar(() => 82),
  square: polar(polygon(4, 108, Math.PI / 4), 40),
  diamond: polar(polygon(4, 104), 40),
  hex: polar(polygon(6, 92), 22),
  clover: polar((t) => 79 - 12 * Math.cos(4 * t)),
  scallop: polar((t) => 80 + 8 * Math.cos(5 * t)),
  sun: polar((t) => 80 + 4 * Math.cos(14 * t)),
};

// Soft volume: light falls from above, the lower edge is in shade. The filter reads the outline
// of whatever it is given, so a group of circles becomes one puffy body.
// Ink of the «Образец» stamp: edges a little uneven, a few pale specks.
const WORN_INK = '<filter id="worn-ink" x="-5%" y="-10%" width="110%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="7" result="n"/>'
  + '<feDisplacementMap in="SourceGraphic" in2="n" scale="1.1" result="d"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 -5 0 0 4.1" result="holes"/><feComposite in="d" in2="holes" operator="in"/></filter>';
const PAPER = '<filter id="vol-paper" filterUnits="userSpaceOnUse" x="-30" y="-30" width="260" height="270" color-interpolation-filters="sRGB"><feDropShadow dx="0" dy="2.5" stdDeviation="2.5" flood-color="#0B1A30" flood-opacity="0.2"/></filter>';
const VOLUME = (() => {
  const inner = (id, dy, blur, color, alpha) =>
    '<feGaussianBlur in="SourceAlpha" stdDeviation="' + blur + '" result="b' + id + '"/><feOffset in="b' + id + '" dy="' + dy + '" result="o' + id + '"/>'
    + '<feComposite in="SourceAlpha" in2="o' + id + '" operator="out" result="m' + id + '"/><feFlood flood-color="' + color + '" flood-opacity="' + alpha + '"/><feComposite in2="m' + id + '" operator="in" result="' + id + '"/>';
  const make = (id, k, drop) => '<filter id="' + id + '" filterUnits="userSpaceOnUse" x="-30" y="-30" width="260" height="270" color-interpolation-filters="sRGB">'
    + inner('shade', -8 * k, 6 * k, '#1B1464', 0.3) + inner('light', 3.2 * k, 2.2 * k, '#FFFFFF', 0.55)
    + (drop ? '<feDropShadow in="SourceGraphic" dx="0" dy="' + 4 * k + '" stdDeviation="' + 3.5 * k + '" flood-color="#0B1A30" flood-opacity="0.28" result="base"/>' : '<feOffset in="SourceGraphic" result="base"/>')
    + '<feMerge><feMergeNode in="base"/><feMergeNode in="shade"/><feMergeNode in="light"/></feMerge></filter>';
  const defs = document.createElement('div');
  defs.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  defs.setAttribute('aria-hidden', 'true');
  defs.innerHTML = '<svg width="0" height="0">' + make('vol-body', 1.5) + make('vol-patch', 0.7) + make('vol-item', 0.9, true) + make('vol-sym', 0.45, true) + PAPER + WORN_INK + '</svg>';
  document.body.prepend(defs);
  return (id, art) => '<g filter="url(#vol-' + id + ')">' + art + '</g>';
})();

// Any markup drawn three times: gray outline, white border, then itself.
// Objects are cut from paper: a slightly darker edge and a small shadow under the sheet.
const dieCut = (outline, art, paper) =>
  '<g ' + (paper ? 'fill="#B7C1D4" stroke="#B7C1D4" stroke-width="26" filter="url(#vol-paper)"' : 'fill="#D5DAE6" stroke="#D5DAE6" stroke-width="25"') + ' stroke-linejoin="round" stroke-linecap="round">' + outline + '</g>'
  + '<g fill="#fff" stroke="#fff" stroke-width="22" stroke-linejoin="round" stroke-linecap="round">' + outline + '</g>' + art;

let gradN = 0;
function patch(shape, color, edge, top) {
  const d = PATCHES[shape], id = 'pg' + (gradN += 1), seam = 'fill="none" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="13 10"';
  return '<radialGradient id="' + id + '" cx="0.36" cy="0.2" r="0.95"><stop offset="0" stop-color="' + top + '"/><stop offset="0.55" stop-color="' + color + '"/><stop offset="1" stop-color="' + edge + '"/></radialGradient>'
    + '<path d="' + d(1) + '" fill="' + edge + '" transform="translate(0 5)"/>'
    + VOLUME('patch', '<path d="' + d(1) + '" fill="url(#' + id + ')"/>')
    + '<path d="' + d(0.85) + '" ' + seam + ' stroke="' + edge + '" stroke-opacity="0.55" transform="translate(0 1.8)"/><path d="' + d(0.85) + '" ' + seam + ' stroke="#fff" stroke-opacity="0.85"/>';
}

function svgNode(cls, markup) {
  const node = document.createElement('span');
  node.className = cls;
  node.setAttribute('aria-hidden', 'true');
  node.innerHTML = '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">' + markup + '</svg>';
  return node;
}

/* ---------- section badges ---------- */

const BADGES = {
  'Счёт':     { shape: 'scallop', sym: 'plus',   top: '#FFA35C', color: '#FF7426', edge: '#DE4F0C', soft: '#FFD9C2' },
  'Речь':     { shape: 'hex',     sym: 'letter', top: '#C78BFF', color: '#A04DF5', edge: '#7A2AD0', soft: '#EAD6FF' },
  'Память':   { shape: 'clover',  sym: 'grid',   top: '#6DB4FF', color: '#1F84FF', edge: '#0A5FD0', soft: '#BFE0FF' },
  'Внимание': { shape: 'circle',  sym: 'eye',    top: '#8C92FF', color: '#5A5FF0', edge: '#3A3DC4', soft: '#D9DBFF' },
  'Логика':   { shape: 'diamond', sym: 'steps',  top: '#FFDC5E', color: '#FFBB0D', edge: '#DE9300', soft: '#FFF0C2' },
  'Фигуры':   { shape: 'hex',     sym: 'shapes', top: '#5FDC98', color: '#18B566', edge: '#0B8A49', soft: '#C5F5DA' },
  'Чтение':   { shape: 'square',  sym: 'book',   top: '#FF8AB0', color: '#F2467E', edge: '#C92259', soft: '#FFD3E0' },
  'Рука':     { shape: 'sun',     sym: 'wave',   top: '#C3E85C', color: '#8BC81C', edge: '#639A0A', soft: '#E9F8C4' },
};
const BADGE_DEFAULT = { shape: 'circle', sym: 'dot', top: '#A9B2C0', color: '#7A8494', edge: '#5B6472', soft: '#E4E8EF' };

// White symbols; SOFT is the second tone, DARK the edge of the patch.
const BADGE_SYMBOLS = {
  plus: '<path d="M100 66V134M66 100H134" fill="none" stroke="#fff" stroke-width="24" stroke-linecap="round"/>',
  letter: '<path d="M70 136L100 64L130 136M81 112H119" fill="none" stroke="#fff" stroke-width="19" stroke-linecap="round" stroke-linejoin="round"/>',
  grid: '<rect x="62" y="62" width="34" height="34" rx="10"/><rect x="104" y="62" width="34" height="34" rx="10" fill="SOFT"/><rect x="62" y="104" width="34" height="34" rx="10" fill="SOFT"/><rect x="104" y="104" width="34" height="34" rx="10"/>',
  eye: '<path d="M50 100C66 72 84 64 100 64S134 72 150 100C134 128 116 136 100 136S66 128 50 100Z" stroke="#fff" stroke-width="8" stroke-linejoin="round"/>',
  steps: '<circle cx="66" cy="118" r="12" fill="SOFT"/><circle cx="96" cy="106" r="17"/><circle cx="133" cy="88" r="23"/>',
  shapes: '<circle cx="121" cy="114" r="28" fill="SOFT"/><path d="M80 66L108 116H52Z" stroke="#fff" stroke-width="12" stroke-linejoin="round"/>',
  book: '<path d="M54 70Q78 60 97 72V138Q78 126 54 136Z"/><path d="M146 70Q122 60 103 72V138Q122 126 146 136Z" fill="SOFT"/>',
  wave: '<path d="M50 112C62 66 84 66 100 100S138 134 150 88" fill="none" stroke="#fff" stroke-width="19" stroke-linecap="round"/>',
  dot: '<circle cx="100" cy="100" r="24"/>',
};
// Drawn over the symbol, without volume: the iris.
const BADGE_OVER = { eye: '<circle cx="100" cy="100" r="22" fill="DARK"/><circle cx="108" cy="92" r="7.5" fill="#fff"/>' };

function badgeArt(domain) {
  const b = BADGES[domain] || BADGE_DEFAULT;
  const paint = (m) => (m || '').replaceAll('SOFT', b.soft).replaceAll('DARK', b.edge);
  return dieCut('<path d="' + PATCHES[b.shape](1) + '"/>',
    patch(b.shape, b.color, b.edge, b.top)
    + '<g transform="translate(100 100) scale(0.88) translate(-100 -100)" fill="#fff">' + VOLUME('sym', paint(BADGE_SYMBOLS[b.sym])) + paint(BADGE_OVER[b.sym]) + '</g>');
}
// Decorative: the section name always stands next to it.
function badge(domain) { return svgNode('badge', badgeArt(domain)); }

/* ---------- objects: as few shapes as the thing allows, volume comes from the light ---------- */

const LEAF = '#35C162', LEAF_D = '#1E9A47';
const petals = (n, r, rx, ry) => Array.from({ length: n }, (_, i) =>
  '<ellipse cx="100" cy="' + (100 - r) + '" rx="' + rx + '" ry="' + ry + '" transform="rotate(' + (360 / n) * i + ' 100 100)"/>').join('');
const path = (d, fill) => '<path d="' + d + '"' + (fill ? ' fill="' + fill + '"' : '') + '/>';
const stroke = (d, color, w) => '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>';

const P = {
  cucumber: 'M34 124C52 98 74 82 100 64C120 50 136 38 154 25C168 15 184 18 189 32C194 46 188 60 176 70C156 88 136 104 116 120C104 130 96 142 88 158Z',
  tomato: 'M100 56C150 42 180 74 178 114C176 154 144 174 100 174C56 174 24 154 22 114C20 74 50 42 100 56Z',
  berry: 'M100 54C146 38 180 66 170 108C162 144 124 176 100 182C76 176 38 144 30 108C20 66 54 38 100 54Z',
  carrot: 'M100 186C86 186 56 116 56 90C56 60 144 60 144 90C144 116 114 186 100 186Z',
  tulip: 'M54 44C68 42 78 50 84 58C88 42 94 32 100 28C106 32 112 42 116 58C122 50 132 42 146 44C156 88 140 124 100 124S44 88 54 44Z',
};
// layers: [volume, markup]; the outline of the sticker is made of the same markup
const crown = '<g>' + [-64, -22, 22, 64].map((a) => '<ellipse cx="100" cy="38" rx="12" ry="25" transform="rotate(' + a + ' 100 62)"/>').join('') + '</g>';
const stem = stroke('M100 112V180', LEAF_D, 11) + path('M98 182C64 182 46 162 42 134C74 134 98 152 98 182Z', LEAF) + path('M102 182C136 182 154 162 158 134C126 134 102 152 102 182Z', LEAF);
const stemShape = path('M95 112H105V180H95Z') + path('M98 182C64 182 46 162 42 134C74 134 98 152 98 182Z') + path('M102 182C136 182 154 162 158 134C126 134 102 152 102 182Z');
// The cut end of the cucumber: skin, then flesh.
const SLICE = (skin, flesh) => '<circle cx="56" cy="144" r="40"' + skin + '/><circle cx="56" cy="144" r="32"' + flesh + '/>';
const OBJECTS = {
  'огурец': { emoji: '🥒', bg: 'circle', top: '#FFEB8F', color: '#FFD23F', edge: '#E0A512', back: 'Хрустит.', out: path(P.cucumber) + SLICE('', ''),
    art: [path(P.cucumber, '#27A34F'), SLICE(' fill="#1E8A40"', ' fill="#D6F5B0"')],
    over: '<g fill="#8FE08A">' + [[92, 88], [116, 72], [140, 55], [164, 38], [108, 104], [132, 86], [156, 67], [178, 50]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="5"/>').join('') + '</g>'
      + '<g fill="#8CCB62">' + [0, 60, 120, 180, 240, 300].map((a) => '<ellipse cx="56" cy="129" rx="4" ry="7" transform="rotate(' + a + ' 56 144)"/>').join('') + '</g>' },
  'помидор': { emoji: '🍅', bg: 'hex', top: '#D2F7B4', color: '#A2E57F', edge: '#62BE53', back: 'С грядки.', out: path(P.tomato) + crown,
    art: [path(P.tomato, '#FF4E3D'), '<g fill="' + LEAF + '">' + crown + '</g>'] },
  'морковь': { emoji: '🥕', bg: 'clover', top: '#BFE4FF', color: '#86C6FF', edge: '#4796E6', back: 'Сладкая.', turn: 22, out: path(P.carrot) + crown,
    art: ['<g fill="' + LEAF + '">' + crown + '</g>', path(P.carrot, '#FF8A24')], over: stroke('M66 106H86M116 126H132', '#E5680A', 7) },
  'клубника': { emoji: '🍓', bg: 'scallop', top: '#FFE3EC', color: '#FFB9CE', edge: '#EE86A8', back: 'Июньская.', out: path(P.berry) + crown,
    art: [path(P.berry, '#F8365A'), '<g fill="' + LEAF + '">' + crown + '</g>'],
    over: '<g fill="#FFD98A">' + [[66, 102], [100, 98], [134, 102], [84, 132], [116, 132]].map(([x, y]) => '<ellipse cx="' + x + '" cy="' + y + '" rx="4.5" ry="7"/>').join('') + '</g>' },
  'подсолнух': { emoji: '🌻', bg: 'circle', top: '#A9D6FF', color: '#62AEFF', edge: '#2F7FDB', back: 'Смотрит на солнце.', out: petals(10, 56, 22, 30),
    art: ['<g fill="#FFC21A">' + petals(10, 56, 22, 30) + '</g>', '<circle cx="100" cy="100" r="37" fill="#8A4B22"/>'] },
  'тюльпан': { emoji: '🌷', bg: 'square', top: '#FFF0B8', color: '#FFDD7A', edge: '#E3AE35', back: 'Первый в мае.', out: path(P.tulip) + stemShape,
    art: [stem, path(P.tulip, '#F5487F')] },
  'роза': { emoji: '🌹', bg: 'hex', top: '#E4DAFF', color: '#C6B2FF', edge: '#9478EA', back: 'С шипами.', out: '<circle cx="100" cy="74" r="50"/>' + stemShape,
    art: [stem, '<circle cx="100" cy="74" r="50" fill="#EE2C52"/>'], over: stroke('M80 78A21 21 0 1 1 100 96M91 74A10 10 0 1 1 101 84', '#B3102F', 7.5) },
};

const turned = (o, m) => (o.turn ? '<g transform="rotate(' + o.turn + ' 100 100)">' + m + '</g>' : m);
const itemArt = (o) => turned(o, o.art.map((a) => VOLUME('item', a)).join('') + (o.over || ''));
// On a patch, with the object spilling over its edge; or bare, for small sizes.
function objectArt(name, onPatch) {
  const o = OBJECTS[name], at = (m, y, k) => '<g transform="translate(100 ' + y + ') scale(' + k + ') translate(-100 -100)">' + m + '</g>';
  if (!onPatch) return at(dieCut(turned(o, o.out), itemArt(o), true), 100, 0.9);
  return dieCut('<path d="' + PATCHES[o.bg](1) + '"/>' + at(turned(o, o.out), 97, 0.8), patch(o.bg, o.color, o.edge, o.top) + at(itemArt(o), 97, 0.8), true);
}
function objectSticker(name) { return OBJECTS[name] ? svgNode('sticker', objectArt(name)) : null; }
