'use strict';

/* Objects of the notebook, drawn as stickers: they stand where emoji used to. All in code for this project, no outside source.
   How to draw more: .claude/skills/stickers/SKILL.md. The engine and the first seven objects are in badges.js. */

/* ---------- helpers of a batch, on top of path, stroke, petals, crown, LEAF in badges.js ---------- */

const STICKER_KIT = (() => {
  // left half drawn, right half added
  const mirror = (m) => m + '<g transform="matrix(-1 0 0 1 200 0)">' + m + '</g>';
  // x, y, width, height, corner
  const rect = (x, y, w, h, r, fill) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '"' + (fill ? ' fill="' + fill + '"' : '') + '/>';
  // filled circle
  const dot = (x, y, r, fill) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"' + (fill ? ' fill="' + fill + '"' : '') + '/>';
  // one color for several shapes
  const group = (fill, m) => '<g fill="' + fill + '">' + m + '</g>';
  // the only eye an animal gets
  const eye = (x, y) => dot(x, y, 5.5, '#0B1A30');
  // shift down by dy
  const moved = (dy, m) => '<g transform="translate(0 ' + dy + ')">' + m + '</g>';
  // stroked circle: art only, use dot() in out
  const ring = (x, y, r, color, w) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="' + w + '"/>';
  // ellipse with a tilt
  const oval = (x, y, rx, ry, deg, fill) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '"' + (deg ? ' transform="rotate(' + deg + ' ' + x + ' ' + y + ')"' : '') + (fill ? ' fill="' + fill + '"' : '') + '/>';
  // a part drawn around 0,0 and pointing up, placed at x, y with a tilt and a scale
  const put = (x, y, deg, m, k) => '<g transform="translate(' + x + ' ' + y + ') rotate(' + deg + ') scale(' + (k || 1) + ')">' + m + '</g>';
  // n such parts in a ring
  const around = (n, x, y, m, k, from) => Array.from({ length: n }, (_, i) => put(x, y, (360 / n) * i + (from || 0), m, k)).join('');
  // outline of a stroked curve for out: from, two control points, to, half the width
  const trail = (a, b, c, d, r) => Array.from({ length: 25 }, (_, i) => {
    const t = i / 24, u = 1 - t, at = (k) => (u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]).toFixed(1);
    return dot(at(0), at(1), r);
  }).join('');
  const line = (x0, y0, x1, y1, r) => trail([x0, y0], [x0 + (x1 - x0) / 3, y0 + (y1 - y0) / 3], [x1 - (x1 - x0) / 3, y1 - (y1 - y0) / 3], [x1, y1], r);
  // a shape with its sharp corners rounded by r
  const soft = (d, r, fill) => '<path d="' + d + '" stroke-linejoin="round" stroke-width="' + 2 * r + '"' + (fill ? ' fill="' + fill + '" stroke="' + fill + '"' : '') + '/>';
  // move or resize a finished drawing, every part at once: fit({ out, art, over }, scale, right, down)
  const fit = (o, k, x, y) => {
    const at = (m) => '<g transform="translate(' + (100 + (x || 0)) + ' ' + (100 + (y || 0)) + ') scale(' + k + ') translate(-100 -100)">' + m + '</g>';
    return Object.assign(o, { out: at(o.out), art: o.art.map(at) }, o.over ? { over: at(o.over) } : null);
  };
  // the patch: a shape and one of six colors
  const PATCH = { blue: ['#BFE4FF', '#86C6FF', '#4796E6'], green: ['#D2F7B4', '#A2E57F', '#62BE53'], yellow: ['#FFEB8F', '#FFD23F', '#E0A512'], sand: ['#FFF0B8', '#FFDD7A', '#E3AE35'], pink: ['#FFE3EC', '#FFB9CE', '#EE86A8'], violet: ['#E4DAFF', '#C6B2FF', '#9478EA'] };
  const on = (bg, tone) => ({ bg, top: PATCH[tone][0], color: PATCH[tone][1], edge: PATCH[tone][2] });
  return { mirror, rect, dot, group, eye, moved, ring, oval, put, around, trail, line, soft, fit, on };
})();

/* ---------- first twelve ----------
   Pilot batch: 12 objects that test the skill. */
(() => {
  const { mirror, rect, dot, group, eye, moved, ring } = STICKER_KIT;
  const apple = path('M100 64C124 42 178 48 178 104C178 148 146 184 122 184C112 184 108 179 100 179C92 179 88 184 78 184C54 184 22 148 22 104C22 48 76 42 100 64Z');
  const appleLeaf = path('M108 46C110 22 132 10 156 14C156 38 136 52 108 46Z');
  const lemon = path('M8 106C20 102 26 92 34 80C50 54 74 42 100 42S150 54 166 80C174 92 180 102 192 106C180 110 174 120 166 132C150 158 126 170 100 170S50 158 34 132C26 120 20 110 8 106Z');
  const lemonLeaf = path('M182 100C150 98 132 76 134 46C166 46 188 68 182 100Z');
  const cap = path('M100 20C150 20 186 60 186 98C186 118 170 122 100 122S14 118 14 98C14 60 50 20 100 20Z');
  const foot = path('M76 104H124C124 130 132 150 136 166C139 180 126 184 100 184S61 180 64 166C68 150 76 130 76 104Z');
  const side = path('M20 98H180V148Q180 162 166 162H34Q20 162 20 148Z');
  const top = path('M20 100Q16 92 26 86L118 40Q130 34 142 40C166 52 178 74 180 100Z');
  const wingA = mirror(path('M97 98C92 52 54 24 30 34C8 44 14 98 44 110C66 118 88 114 97 98Z'));
  const wingB = mirror(path('M97 98C70 102 40 116 42 144C44 172 72 178 86 160C96 146 99 122 97 98Z'));
  const fish = path('M14 102C34 62 74 48 106 56C132 62 148 82 158 102C148 122 132 142 106 148C74 156 34 142 14 102Z');
  const fishTail = path('M140 102C152 80 166 62 186 58C190 76 184 90 179 102C184 114 190 128 186 146C166 142 152 124 140 102Z');
  const fishFin = path('M70 64C82 38 112 30 134 40C130 52 130 64 132 78Z');
  const catBody = path('M62 92H140C160 92 168 106 168 122V170Q168 184 155 184T142 170V146H96V170Q96 184 83 184T70 170V140C60 132 56 112 62 92Z');
  const catHead = path('M26 66L27 27Q29 16 39 22L56 36C62 34 74 34 80 36L97 22Q107 16 109 27L110 66C112 96 94 114 68 114C42 114 24 96 26 66Z');
  const elBody = path('M78 60C112 38 176 50 182 104C184 130 180 156 180 170Q180 184 166 184H154Q142 184 142 172V148H112V172Q112 184 100 184H86Q74 184 74 172Z');
  const elHead = path('M104 44C68 34 38 54 34 90C32 114 34 130 22 138C12 144 12 156 20 162C32 170 50 162 56 146C61 134 58 126 68 124C90 126 116 116 118 90C119 66 118 50 104 44Z');
  const elEar = path('M104 50C136 44 150 70 144 98C140 120 122 130 108 120C92 108 84 58 104 50Z');
  const roof = path('M90 22Q100 14 110 22L184 86Q192 98 176 102H24Q8 98 16 86Z');
  const bow = '<path fill-rule="evenodd" d="M100 4A47 47 0 1 1 100 98A47 47 0 1 1 100 4ZM100 26A17 17 0 1 0 100 60A17 17 0 1 0 100 26Z"/>';
  const blade = path('M86 88H114V122H132Q140 122 140 130V136Q140 144 132 144H114V156H136Q144 156 144 164V170Q144 178 136 178H114V180Q114 194 100 194T86 180Z');
  const canopy = path('M14 106C14 58 52 26 100 26S186 58 186 106C174 94 154 94 143 106C132 94 112 94 100 106C88 94 68 94 57 106C46 94 26 94 14 106Z');
  const carBody = path('M10 126C10 108 24 102 44 98L62 64Q68 52 82 52H128Q140 52 147 62L166 96C184 100 190 110 190 126V138Q190 150 178 150H22Q10 150 10 138Z');

  Object.assign(OBJECTS, {
    'яблоко': { emoji: '🍎', bg: 'circle', top: '#D2F7B4', color: '#A2E57F', edge: '#62BE53', back: 'Сочное.', out: apple + appleLeaf + rect(94, 28, 12, 50, 6),
      art: [stroke('M100 74C100 56 98 44 94 32', '#8A4B22', 11), group('#FF4E3D', apple), group(LEAF, appleLeaf)] },
    'лимон': { emoji: '🍋', bg: 'hex', top: '#BFE4FF', color: '#86C6FF', edge: '#4796E6', back: 'Кислый.', turn: -24, out: lemon + lemonLeaf,
      art: [group('#FFD21F', lemon), group(LEAF, lemonLeaf)], over: stroke('M56 96C64 80 76 72 90 68', '#FFF3A6', 9) },
    'гриб': { emoji: '🍄', bg: 'scallop', top: '#D2F7B4', color: '#A2E57F', edge: '#62BE53', back: 'Из леса.', out: cap + foot,
      art: [group('#FFE3C2', foot), group('#FF4E3D', cap)], over: group('#FFF4EA', dot(100, 58, 17) + dot(50, 86, 12) + dot(150, 86, 12)) },
    'сыр': { emoji: '🧀', bg: 'clover', top: '#BFE4FF', color: '#86C6FF', edge: '#4796E6', back: 'С дырками.', out: side + top,
      art: [group('#FFE07A', top), group('#FFC021', side)], over: group('#E8960A', dot(58, 126, 14) + dot(108, 138, 10) + dot(146, 122, 12)) },
    'бабочка': { emoji: '🦋', bg: 'square', top: '#FFF0B8', color: '#FFDD7A', edge: '#E3AE35', back: 'Лёгкая.', out: wingA + wingB + path('M100 100L78 36L122 36Z') + rect(92, 60, 16, 100, 8),
      art: [group('#6DB4FF', wingB), group('#1F84FF', wingA), stroke('M98 70C96 56 90 46 82 40M102 70C104 56 110 46 118 40', '#20365C', 6) + rect(91, 62, 18, 98, 9, '#20365C')],
      over: group('#CFE6FF', mirror(dot(46, 70, 11) + dot(66, 144, 8))) },
    'рыба': { emoji: '🐟', bg: 'circle', top: '#FFEB8F', color: '#FFD23F', edge: '#E0A512', back: 'Молчит.', out: fish + fishTail + fishFin,
      art: [group('#1F84FF', fishTail + fishFin), group('#62AEFF', fish)], over: eye(48, 92) + stroke('M80 74C92 90 92 114 80 130', '#1F84FF', 7) },
    'кошка': { emoji: '🐈', bg: 'hex', top: '#E4DAFF', color: '#C6B2FF', edge: '#9478EA', back: 'Сама по себе.', out: catBody + catHead + path('M146 118C190 108 194 64 171 38Q162 32 157 48C172 72 168 92 146 100Z'),
      art: [stroke('M152 112C184 100 184 70 164 44', '#F07A1C', 16), group('#FF9A3D', catBody), group('#FF9A3D', catHead)],
      over: '<ellipse cx="48" cy="93" rx="18" ry="14" fill="#FFE3C2"/>' + eye(54, 70) + path('M30 80Q38 76 46 80Q42 90 38 90T30 80Z', '#F5487F') + stroke('M74 86L98 80M74 95L98 97', '#FFE3C2', 6) + stroke('M124 98V116M144 98V116', '#D9600F', 7) },
    'слон': { emoji: '🐘', bg: 'clover', top: '#FFF0B8', color: '#FFDD7A', edge: '#E3AE35', back: 'Всё помнит.', out: moved(-10, elBody + elHead + elEar),
      art: [group('#8398BC', elBody), group('#93A8CB', elHead), group('#B4C4DE', elEar)].map((m) => moved(-10, m)), over: moved(-10, eye(62, 80)) },
    'дом': { emoji: '🏠', bg: 'square', top: '#BFE4FF', color: '#86C6FF', edge: '#4796E6', back: 'Тут тепло.', out: roof + rect(38, 84, 124, 100, 12) + rect(136, 26, 22, 50, 5),
      art: [rect(136, 26, 22, 50, 5, '#8A4B22'), rect(38, 84, 124, 100, 12, '#FFDFA6'), group('#FF4E3D', roof)],
      over: path('M56 184V134Q56 124 66 124H84Q94 124 94 134V184Z', '#8A4B22') + rect(112, 124, 32, 32, 6, '#62AEFF') },
    'ключ': { emoji: '🔑', bg: 'circle', top: '#D9DBFF', color: '#A9ADFF', edge: '#6F74E8', back: 'От дома.', turn: 38, out: dot(100, 51, 47) + blade,
      art: [group('#FFC021', bow + blade)] },
    'зонт': { emoji: '☂️', bg: 'hex', top: '#FFE3EC', color: '#FFB9CE', edge: '#EE86A8', back: 'На всякий случай.', out: canopy + rect(94, 14, 12, 30, 6) + path('M94 90H106V160C106 190 60 190 60 160H94Z'),
      art: [stroke('M100 22V160C100 180 68 180 68 160', '#20365C', 12), group('#A04DF5', canopy)], over: stroke('M100 32C72 50 58 74 57 100M100 32C128 50 142 74 143 100', '#7A2AD0', 6) },
    'машина': { emoji: '🚗', bg: 'scallop', top: '#FFF0B8', color: '#FFDD7A', edge: '#E3AE35', back: 'Поехали.', out: moved(-9, carBody + dot(54, 148, 22) + dot(146, 148, 22)),
      art: [group('#FF4E3D', carBody), group('#20365C', dot(54, 148, 22) + dot(146, 148, 22))].map((m) => moved(-9, m)),
      over: moved(-9, group('#CFE6FF', path('M66 94L78 72Q81 67 87 67H98V94Z') + path('M108 67H124Q131 67 135 73L148 94H108Z')) + group('#D5DAE6', dot(54, 148, 9) + dot(146, 148, 9)) + rect(12, 112, 14, 12, 6, '#FFD98A')) },
  });
})();

/* ---------- milk, bicycle, scarf, hedgehog ----------
   Second pilot batch: milk, bicycle, scarf, hedgehog. */
(() => {
  const { mirror, rect, dot, group, eye, moved, ring } = STICKER_KIT;
  // Milk: a glass bottle and a full glass. The blue glass around the white is what says "milk".
  const bottle = path('M48 36H92V62C92 78 118 86 118 114V166Q118 184 100 184H40Q22 184 22 166V114C22 86 48 78 48 62Z');
  const bottleMilk = path('M65 60H75Q80 60 80 66C82 88 106 94 106 116V162Q106 172 96 172H44Q34 172 34 162V116C34 94 58 88 60 66Q60 60 65 60Z');
  const bottleCap = rect(40, 14, 60, 30, 10);
  const glass = path('M100 92Q99 82 109 82H171Q181 82 180 92L172 174Q171 184 161 184H119Q109 184 108 174Z');
  const glassMilk = path('M111 106H169L162 166Q161 173 154 173H126Q119 173 118 166Z');

  // Bicycle: two rings and a red frame, the front wheel on the left, a basket over it.
  const wheels = ring(50, 130, 34, '#20365C', 13) + ring(150, 130, 34, '#20365C', 13);
  const frame = stroke('M50 130L72 74H122L100 130H150L118 60M100 130L72 74L64 46', '#FF4E3D', 12);
  const basket = path('M18 58Q17 50 25 50H57Q65 50 64 58L59 80Q58 86 52 86H30Q24 86 23 80Z');
  const bikeOut = dot(50, 130, 41) + dot(150, 130, 41) + path('M50 130L58 40H140L150 130Z') + basket + rect(56, 34, 38, 20, 10) + rect(92, 46, 54, 20, 10);

  // Scarf: a loop around an invisible neck, the back of it seen inside, and two ends with a fringe.
  const loop = path('M96 12C136 12 160 30 160 56C160 86 132 102 96 102S32 86 32 56C32 30 56 12 96 12Z');
  const inside = path('M96 29C120 29 135 37 135 46C135 56 118 63 96 63S57 56 57 46C57 37 72 29 96 29Z');
  const tilt = (deg, m) => '<g transform="rotate(' + deg + ' 100 60)">' + m + '</g>';
  const cloth = (h) => path('M76 60H124L127 ' + h + 'Q127 ' + (h + 6) + ' 121 ' + (h + 6) + 'H79Q73 ' + (h + 6) + ' 73 ' + h + 'Z');
  const fringe = (h) => [75, 88.5, 102, 115.5].map((x) => rect(x, h - 8, 9.5, 32, 4.7)).join('');
  const stripes = (deg, h) => tilt(deg, stroke('M80 ' + (h - 12) + 'H120M80 ' + (h - 27) + 'H120', '#FFD98A', 7));

  // Hedgehog: spines around an ellipse, soft tips, over a cream body.
  const spines = (grow) => {
    const n = 9, from = 200, to = 378, at = (deg, r) => { const a = deg * Math.PI / 180; return [113 + (r + grow) * Math.cos(a), 118 + (r + grow) * Math.sin(a)]; };
    const p = ([x, y]) => x.toFixed(1) + ' ' + y.toFixed(1), step = (to - from) / n;
    let d = 'M' + p(at(from, 54));
    for (let i = 0; i < n; i++) { const a = from + step * i; d += 'L' + p(at(a + step * 0.5 - 3, 76)) + 'Q' + p(at(a + step * 0.5 + 1, 81)) + ' ' + p(at(a + step * 0.5 + 4, 75)) + 'L' + p(at(a + step, 56)); }
    return path(d + 'C160 156 120 158 92 146C96 124 84 106 65 99Z');
  };
  const hogBody = path('M12 130C22 124 30 112 42 100C56 86 80 84 100 90L176 120C182 140 172 160 156 162V166Q156 178 144 178H134Q124 178 124 166H98Q98 178 86 178H76Q66 178 66 166V162C46 160 28 152 14 144Q6 138 12 130Z');

  Object.assign(OBJECTS, {
    'молоко': { emoji: '🥛', bg: 'circle', top: '#FFEB8F', color: '#FFD23F', edge: '#E0A512', back: 'Парное.', out: bottle + bottleCap + glass,
      art: [group('#7DB4FF', bottle), group('#1F84FF', bottleCap), group('#A9D0FF', glass)], over: group('#FFF6E6', bottleMilk + glassMilk) },
    'велосипед': { emoji: '🚲', bg: 'hex', top: '#D2F7B4', color: '#A2E57F', edge: '#62BE53', back: 'С ветерком.', out: bikeOut,
      art: [wheels, frame, stroke('M66 44H84M102 56H136', '#20365C', 14), group('#FFC021', basket)], over: stroke('M34 62V74M48 62V74', '#E8960A', 6) },
    'шарф': { emoji: '🧣', bg: 'square', top: '#BFE4FF', color: '#86C6FF', edge: '#4796E6', back: 'Бабушкин.', out: loop + tilt(-36, cloth(144) + fringe(144)) + tilt(9, cloth(162) + fringe(162)),
      art: [tilt(-36, group('#FFC021', fringe(144)) + group('#EE2C52', cloth(144))) + stripes(-36, 144), tilt(9, group('#FFC021', fringe(162)) + group('#FF4E3D', cloth(162))), group('#FF4E3D', loop)],
      over: group('#B3102F', inside) + stripes(9, 162) + stroke('M145 58C140 74 126 84 108 88', '#B3102F', 6) },
    'ёж': { emoji: '🦔', bg: 'clover', top: '#D2F7B4', color: '#A2E57F', edge: '#62BE53', back: 'Колючий.', out: spines(2) + hogBody,
      art: [group('#FFDFA6', hogBody), group('#8A4B22', spines(0))],
      over: eye(50, 118) + dot(17, 136, 8, '#0B1A30') + stroke('M104 84L98 72M130 80L134 67M118 112L112 100M148 108L154 96', '#C98A4E', 7) },
  });
})();

/* ---------- mammals ----------
   Mammals: 12 animals in profile, facing left (fox, wolf and bear are heads, as their emoji are), built like the cat, the elephant and the hedgehog of the pilots. */
(() => {
  const { mirror, rect, dot, group, eye, moved, ring } = STICKER_KIT;
  const oval = (x, y, rx, ry, a, fill) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '"' + (a ? ' transform="rotate(' + a + ' ' + x + ' ' + y + ')"' : '') + (fill ? ' fill="' + fill + '"' : '') + '/>';
  const spin = (a, x, y, m) => '<g transform="rotate(' + a + ' ' + x + ' ' + y + ')">' + m + '</g>';
  const NOSE = '#0B1A30';

  // Dog: hanging ear, blunt muzzle, collar, raised tail.
  const dogBody = path('M64 92H144C162 92 168 106 168 122V170Q168 184 155 184T142 170V148H98V170Q98 184 85 184T72 170V142C60 132 58 110 64 92Z');
  const dogHead = path('M50 34C62 18 98 16 112 40C124 64 116 98 92 105C76 110 58 108 44 105H28C14 105 8 95 10 83C12 72 24 69 34 66C44 62 42 46 50 34Z');
  const dogEar = path('M84 30C102 24 120 38 125 60C130 82 124 102 110 102C96 102 92 82 88 66C84 52 74 40 84 30Z');

  // Cow: patches, pink muzzle, horns, udder.
  const cowBody = path('M70 68H150C168 68 176 80 176 96V166Q176 180 163 180T150 166V140H106V166Q106 180 93 180T80 166V136C66 124 62 96 70 68Z');
  const cowPatches = path('M98 68H146C150 86 138 100 120 100C102 100 94 86 98 68Z') + oval(154, 118, 13, 14);
  const cowHead = path('M42 36C54 26 82 26 92 40C100 54 94 74 86 88C76 106 60 116 42 116C22 116 12 104 16 88C20 76 28 66 31 52C33 44 36 40 42 36Z');
  const cowHorn = path('M34 46C22 36 20 20 28 10Q34 5 38 13C40 24 46 30 54 34Z') + path('M64 34C74 30 78 22 78 12Q83 4 89 11C95 24 90 38 80 48Z');
  const cowEar = path('M78 42C90 28 112 30 120 42C114 56 94 62 80 56Z');

  // Horse: long neck and head, mane, full tail.
  const horseBody = path('M58 56C74 44 98 54 106 78C109 88 116 92 126 92H146C164 92 172 104 172 118V172Q172 184 160 184T148 172V142H108V172Q108 184 96 184T84 172V136C70 124 60 96 58 56Z');
  const horseHead = path('M60 28L66 13Q71 6 76 14L84 26C98 32 102 48 94 60C82 74 62 84 48 100C38 112 18 110 14 96C12 84 28 66 38 50C44 40 50 32 60 28Z');
  const horseMane = path('M70 16C92 6 112 22 116 42C124 54 126 72 124 82C130 92 126 102 116 100C100 98 92 82 90 66C88 48 74 40 70 16Z');
  const horseTail = path('M156 96C182 90 194 114 188 146C186 162 172 164 170 150C169 134 170 122 156 114Z');

  // Sheep: a cloud of wool, short legs.
  const wool = [[84, 66, 25], [116, 54, 27], [148, 66, 26], [165, 94, 24], [150, 122, 25], [118, 130, 25], [86, 122, 25], [68, 94, 24]].map((c) => dot(...c)).join('') + oval(116, 92, 52, 40);
  const sheepLegs = rect(74, 120, 24, 58, 12) + rect(132, 120, 24, 58, 12);
  const sheepHead = path('M44 56C60 52 74 62 74 80C74 100 56 118 38 118C22 118 12 106 16 92C20 76 28 60 44 56Z');
  const sheepEar = path('M62 70C74 62 90 68 94 80C86 90 70 90 62 82Z');
  const sheepCap = dot(42, 56, 15) + dot(62, 52, 17);

  // Goat: horns swept back, beard, short raised tail.
  const goatBody = path('M58 66C76 60 88 72 98 82C104 88 112 88 122 88H144C160 88 168 98 168 112V172Q168 184 157 184T146 172V140H104V172Q104 184 93 184T82 172V136C66 122 58 98 58 66Z');
  const goatHead = path('M48 44C62 34 84 40 86 58C88 74 72 82 58 90C48 98 40 108 28 108C14 108 8 96 14 84C22 70 34 54 48 44Z');
  const goatHorn = path('M56 48C54 22 82 6 110 14C132 20 144 40 139 60Q136 67 132 60C129 44 118 34 104 36C92 38 84 46 82 58Z');
  const goatBeard = path('M28 100H52C54 118 48 132 38 140Q32 142 31 134C32 122 26 112 28 100Z');
  const goatEar = path('M70 58C84 52 100 60 106 72C96 82 78 80 70 70Z');
  const goatTail = path('M150 92C156 78 168 68 182 70Q188 74 184 82C180 96 170 104 158 106Z');

  // Camel: one hump, curved neck, small head held high.
  const camelBody = path('M28 44L62 44C64 60 60 74 64 84C68 94 78 90 84 78C92 60 96 30 120 30C144 30 146 62 156 78C168 88 174 102 174 118V172Q174 184 162 184T150 172V136H104V172Q104 184 92 184T80 172V134C48 134 28 112 30 78Z');
  const camelHump = path('M94 58C99 42 106 30 120 30C134 30 141 42 146 58C138 66 130 58 120 64C110 58 102 66 94 58Z');
  const camelHead = path('M40 26L48 14Q54 10 56 18L58 28C68 36 68 54 58 62C48 68 36 68 24 68C10 68 6 52 14 46C24 42 28 32 40 26Z');

  // Fox, wolf and bear are heads, like the emoji they replace. Fox: sharp chin, big ears, white cheeks.
  const foxHead = path('M100 180C86 180 76 168 60 156C30 136 12 118 20 90L26 32Q30 16 44 26L78 56Q100 50 122 56L156 26Q170 16 174 32L180 90C188 118 170 136 140 156C124 168 114 180 100 180Z');
  const foxCheek = path('M18 102C50 98 78 114 90 144Q95 154 100 156V180C86 180 76 168 60 156C34 138 16 124 18 102Z');
  const foxEar = path('M41 44L64 63C52 70 44 79 38 90Z');

  // Wolf: a head in profile with a long muzzle and a ragged ruff.
  const wolfHead = path('M14 98C32 90 52 84 68 72C74 64 78 54 84 44L92 16Q97 6 104 14L122 42C150 50 172 70 178 98L190 122Q192 130 184 129L175 128L182 152Q183 160 175 158L164 154L160 178Q157 186 150 181L136 170L120 188Q113 192 111 184C108 170 106 158 98 148C80 146 60 146 42 142Q32 138 38 130L52 124L22 120C10 116 6 104 14 98Z');
  const wolfFar = path('M112 40L128 14Q134 6 138 16L146 56Z');
  const wolfCheek = path('M42 142Q32 138 38 130L52 124C72 124 86 112 104 116C126 122 132 146 121 187L120 188Q113 192 111 184C108 170 106 158 98 148C80 146 60 146 42 142Z');
  const wolfEar = path('M96 28L110 48C102 50 96 54 90 60Z');

  // Bear: round head, round ears, pale muzzle.
  const bearHead = path('M100 36C150 36 184 68 184 112C184 154 148 180 100 180S16 154 16 112C16 68 50 36 100 36Z');

  // Hare: long ears, crouched, big thigh, puff of a tail.
  const hareEars = oval(74, 48, 13, 40, 6) + oval(100, 54, 13, 40, 32);
  const hareBody = path('M62 106C90 88 134 86 156 112C174 132 174 184 152 184H72Q60 184 62 172L68 150C58 138 54 120 62 106Z');
  const hareHead = path('M58 74C78 70 96 84 96 104C96 124 80 134 60 134C38 134 20 128 20 114C20 98 38 78 58 74Z');
  const hareThigh = path('M134 114C158 112 172 134 168 158C166 176 158 184 146 184H104Q94 184 94 175T104 166H110C100 142 112 116 134 114Z');

  // Squirrel: upright, tail taller than itself, a nut in the paws.
  const sqTail = path('M106 176C140 176 134 142 124 116C108 74 124 20 160 18C188 18 196 48 180 62C170 70 164 78 172 96C188 134 170 184 124 184H106Z');
  const sqBody = path('M66 90C96 84 126 112 126 148C126 172 116 184 100 184H56Q46 184 46 176T56 167H62C54 144 52 112 66 90Z');
  const sqHead = path('M58 46L62 22Q67 14 72 22L82 44C98 50 104 66 98 82C92 98 74 102 56 102C38 102 20 98 20 84C20 72 40 52 58 46Z');
  const nut = dot(38, 126, 17), nutCap = path('M18 120C18 104 58 104 58 120Q58 126 52 126H24Q18 126 18 120Z');

  // Mouse: huge round ear, pointed nose, long thin tail.
  const mouseBody = path('M12 132C28 112 50 92 80 88C122 82 156 108 156 142C156 160 146 168 130 168H50C32 168 20 156 12 146Q6 139 12 132Z');
  const mouseFeet = rect(50, 156, 32, 20, 10) + rect(108, 156, 36, 20, 10);
  const mouseEar = dot(92, 84, 34);

  Object.assign(OBJECTS, {
    'собака': { emoji: '🐕', bg: 'circle', top: '#BFE4FF', color: '#86C6FF', edge: '#4796E6', back: 'Верный друг.', out: dogBody + dogHead + dogEar + path('M150 100C166 98 172 84 170 62Q178 46 190 62C192 92 182 116 156 122Z'),
      art: [stroke('M154 110C172 104 182 88 180 64', '#D98A45', 16), group('#E9A45C', dogBody) + stroke('M66 112C82 120 104 118 118 104', '#FF4E3D', 12), group('#E9A45C', dogHead), group('#8A4B22', dogEar)],
      over: eye(60, 58) + oval(19, 77, 10, 8, 0, NOSE) },
    'корова': { emoji: '🐄', bg: 'square', top: '#D2F7B4', color: '#A2E57F', edge: '#62BE53', back: 'Даёт молоко.', out: cowBody + cowHead + cowHorn + cowEar + oval(130, 142, 19, 15) + path('M160 74C186 76 194 120 190 138Q180 148 172 138Z'),
      art: [stroke('M168 84C182 92 182 108 181 124', '#B4C4DE', 9) + dot(181, 134, 9, '#20365C') + oval(130, 142, 18, 14, 0, '#FF9DB8'), group('#DDE6F4', cowBody) + group('#33466B', cowPatches), group('#33466B', cowEar) + group('#FFC96B', cowHorn), group('#DDE6F4', cowHead) + oval(37, 98, 25, 19, 0, '#FF9DB8')],
      over: eye(54, 62) + group('#D9517A', dot(26, 95, 4.5) + dot(42, 95, 4.5)) },
    'лошадь': { emoji: '🐎', bg: 'hex', top: '#D2F7B4', color: '#A2E57F', edge: '#62BE53', back: 'Любит овёс.', out: horseBody + horseHead + horseMane + horseTail,
      art: [group('#6B3414', horseTail), group('#C8733A', horseBody) + group('#6B3414', path('M84 168H108V172Q108 184 96 184T84 172Z') + path('M148 168H172V172Q172 184 160 184T148 172Z')), group('#6B3414', horseMane), group('#C8733A', horseHead)],
      over: eye(62, 52) + dot(27, 94, 4.5, '#6B3414') },
    'овца': { emoji: '🐑', bg: 'clover', top: '#D2F7B4', color: '#A2E57F', edge: '#62BE53', back: 'Тёплая.', out: wool + sheepLegs + sheepHead + sheepEar + sheepCap,
      art: [group('#A8754C', sheepLegs), group('#F8E3C2', wool), group('#BA8559', sheepHead), group('#F8E3C2', sheepCap), group('#A8754C', sheepEar)],
      over: eye(42, 86) + stroke('M106 76C112 86 124 86 130 76M132 104C138 114 150 114 156 104M94 108C100 118 112 118 118 108', '#DDB987', 6) },
    'коза': { emoji: '🐐', bg: 'circle', top: '#FFEB8F', color: '#FFD23F', edge: '#E0A512', back: 'С бородой.', out: goatBody + goatHead + goatHorn + goatBeard + goatEar + goatTail,
      art: [group('#D9BC94', goatTail + goatBody) + group('#6B4326', path('M82 168H104V172Q104 184 93 184T82 172Z') + path('M146 168H168V172Q168 184 157 184T146 172Z')), group('#A9794B', goatBeard), group('#6B4326', goatHorn), group('#D9BC94', goatHead), group('#A9794B', goatEar)],
      over: eye(52, 66) + dot(21, 94, 4.5, '#6B4326') },
    'верблюд': { emoji: '🐪', bg: 'scallop', top: '#BFE4FF', color: '#86C6FF', edge: '#4796E6', back: 'Не спешит.', out: camelBody + camelHead + path('M160 90C184 94 194 126 190 146Q180 154 172 142Z'),
      art: [stroke('M166 100C180 108 182 122 181 134', '#D08A32', 8) + dot(181, 141, 8, '#A8641F'), group('#EDB052', camelBody) + group('#C07C2C', camelHump), group('#EDB052', camelHead)],
      over: eye(42, 45) + dot(18, 54, 4.5, '#A8641F') },
    'лиса': { emoji: '🦊', bg: 'hex', top: '#BFE4FF', color: '#86C6FF', edge: '#4796E6', back: 'Хитрая.', out: foxHead,
      art: [group('#FF7A1F', foxHead) + group('#FFEBD2', mirror(foxCheek)) + group('#5B2C17', mirror(foxEar))],
      over: dot(68, 106, 8, NOSE) + dot(132, 106, 8, NOSE) + oval(100, 164, 14, 10, 0, NOSE) },
    'волк': { emoji: '🐺', bg: 'circle', top: '#FFEB8F', color: '#FFD23F', edge: '#E0A512', back: 'Воет на луну.', out: wolfHead + wolfFar,
      art: [group('#5D6880', wolfFar), group('#7B879F', wolfHead) + group('#B9C4D8', wolfCheek) + group('#4A556D', wolfEar)],
      over: dot(88, 84, 7.5, NOSE) + oval(20, 103, 11, 9, 0, NOSE) },
    'медведь': { emoji: '🐻', bg: 'clover', top: '#FFF0B8', color: '#FFDD7A', edge: '#E3AE35', back: 'Любит мёд.', out: mirror(dot(46, 50, 30)) + bearHead,
      art: [mirror(dot(46, 50, 29, '#96562A') + dot(46, 50, 15, '#E0A070')), group('#A9652F', bearHead), oval(100, 138, 42, 33, 0, '#FFDFA6')],
      over: dot(62, 100, 8, NOSE) + dot(138, 100, 8, NOSE) + oval(100, 124, 17, 12, 0, NOSE) + stroke('M100 136V150', '#8A4B22', 7) },
    'заяц': { emoji: '🐇', bg: 'scallop', top: '#D2F7B4', color: '#A2E57F', edge: '#62BE53', back: 'Быстрый.', out: hareEars + hareBody + hareHead + hareThigh + dot(174, 152, 16),
      art: [dot(174, 152, 15, '#FFE9CF'), group('#CFA078', hareEars) + oval(74, 46, 6, 27, 6, '#FF9DB8') + oval(101, 53, 6, 27, 32, '#FF9DB8'), group('#CFA078', hareBody), group('#DBAE86', hareThigh), group('#DBAE86', hareHead)],
      over: eye(54, 100) + oval(23, 112, 7, 6, 0, '#F5487F') },
    'белка': { emoji: '🐿️', bg: 'square', top: '#D2F7B4', color: '#A2E57F', edge: '#62BE53', back: 'Запасливая.', out: sqTail + sqBody + sqHead + nut + nutCap,
      art: [group('#C24E1C', sqTail), group('#E56A2C', sqBody), group('#E56A2C', sqHead), group('#FFC96B', nut) + group('#8A4B22', nutCap)],
      over: eye(58, 72) + dot(24, 82, 6, NOSE) + stroke('M82 126C76 136 64 136 56 130', '#C24E1C', 9) },
    'мышь': { emoji: '🐁', bg: 'circle', top: '#FFEB8F', color: '#FFD23F', edge: '#E0A512', back: 'Тихая.', out: moved(-11, mouseBody + mouseFeet + mouseEar + path('M140 146C168 156 176 130 164 110C150 84 160 54 184 56Q192 62 184 70C172 72 170 88 180 106C194 138 174 178 140 164Z')),
      art: [stroke('M146 154C176 158 182 134 172 112C162 92 164 70 182 64', '#FF9DB8', 10) + group('#FF9DB8', mouseFeet), group('#A3B1CD', mouseBody), group('#A3B1CD', mouseEar) + dot(90, 86, 21, '#FF9DB8')].map((m) => moved(-11, m)),
      over: moved(-11, eye(44, 124) + dot(17, 139, 8, '#F5487F')) },
  });
})();

/* ---------- birds, sea, small crawlers ----------
   Birds, sea animals and small crawlers. */
(() => {
  const { mirror, rect, dot, group, eye, moved, ring } = STICKER_KIT;
  // closed shape for `out` under a stroked curve: circles along one cubic
  const course = (x0, y0, x1, y1, x2, y2, x3, y3, r) => Array.from({ length: 13 }, (_, i) => {
    const t = i / 12, u = 1 - t, at = (a, b, c, d) => u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
    return dot(at(x0, x1, x2, x3).toFixed(1), at(y0, y1, y2, y3).toFixed(1), r);
  }).join('');
  // straight course
  const line = (x0, y0, x1, y1, r) => course(x0, y0, x0 + (x1 - x0) / 3, y0 + (y1 - y0) / 3, x1 - (x1 - x0) / 3, y1 - (y1 - y0) / 3, x1, y1, r);
  // stripe across an ellipse from x = a to x = b, following its edge
  const band = (cx, cy, rx, ry, a, b, fill) => {
    const h = (x) => ry * Math.sqrt(1 - ((x - cx) / rx) ** 2), bow = 9, xs = [0, 0.25, 0.5, 0.75, 1].map((t) => a + (b - a) * t);
    const p = (x, y) => x.toFixed(1) + ' ' + y.toFixed(1);
    return path('M' + xs.map((x) => p(x, cy - h(x))).join('L') + 'Q' + p(b + bow, cy) + ' ' + p(b, cy + h(b)) + 'L' + xs.slice().reverse().map((x) => p(x, cy + h(x))).join('L') + 'Q' + p(a + bow, cy) + ' ' + p(a, cy - h(a)) + 'Z', fill);
  };
  const DARK = '#20365C';

  // Rooster: tall, a high comb and a fountain of a tail.
  const roBody = path('M50 84C72 96 112 96 148 88C162 116 142 160 104 160C66 160 42 134 50 84Z');
  const roHead = path('M64 36C82 36 90 50 92 66C94 84 104 96 112 106Q114 114 106 113L95 111L88 120Q83 124 79 119L70 110L58 116Q51 118 49 111C46 98 42 82 40 68C38 48 48 36 64 36Z');
  const roTail = path('M118 116C104 62 128 14 170 16Q180 18 174 27C166 36 162 42 160 50C174 44 192 54 191 68Q189 77 180 75C172 74 167 78 165 85C178 84 190 96 186 110Q183 117 175 114C160 110 152 120 146 132Z');
  const roComb = path('M42 54C28 44 32 24 46 28C44 8 64 4 68 20C80 10 94 22 86 38C90 48 84 56 76 56Z');
  const roBeak = path('M46 52L20 62Q13 66 20 70L46 76Z');
  const roWattle = path('M42 74C54 74 58 94 48 101C36 104 30 86 42 74Z');
  const roWing = path('M86 118C104 104 134 104 140 118C134 142 104 150 90 136Q82 126 86 118Z');
  const roLegs = 'M88 152V182H72M118 152V182H102';

  // Hen and sparrow are heads, like the emoji they replace. Hen: rounded comb, wattles, strong beak.
  const heHead = path('M60 74C76 48 122 42 148 66C172 90 180 130 182 166Q182 182 166 182H76Q60 182 62 166C64 148 52 138 46 122C42 104 48 88 60 74Z');
  const heComb = dot(76, 48, 18) + dot(103, 33, 21) + dot(131, 42, 19) + dot(151, 62, 16) + path('M66 60L104 40L150 60L140 90H76Z');
  const heBeak = path('M60 86L16 104Q8 110 16 116L58 126C70 120 72 94 60 86Z');
  const heWattle = path('M58 118C72 116 80 132 76 150C72 168 50 168 46 150C44 136 48 122 58 118Z');

  // Sparrow: a brown ball of a head, a pale cheek around the eye, a short strong beak over a dark bib.
  const spHead = path('M108 30C152 30 184 60 188 104C191 132 188 158 182 172Q178 178 168 178H84Q72 178 66 168C50 152 40 130 40 104C40 60 68 30 108 30Z');
  const spFace = path('M52 98C58 74 84 66 104 74C126 84 134 108 124 128C114 146 92 146 78 134C66 124 50 116 52 98Z');
  const spBeak = path('M50 82L14 106Q8 112 16 116L54 126C68 118 66 90 50 82Z');
  const spBib = path('M50 124C64 122 82 134 88 150C92 162 90 172 86 178H84Q72 178 66 168C56 156 50 142 50 124Z');

  // Swan: the neck is the picture.
  const swBody = path('M40 132C40 108 62 106 86 110C122 114 152 102 180 84Q192 80 191 92C188 144 160 176 108 176C66 176 40 160 40 132Z');
  const swNeck = 'M58 40C70 18 100 28 96 58C92 88 52 98 55 134';
  const swWing = path('M80 134C84 100 126 92 168 58Q179 53 178 66C177 76 173 83 167 89Q178 88 173 99C169 107 162 113 154 117Q163 119 157 128C138 156 84 164 80 134Z');
  const swBeak = path('M50 32C36 40 24 52 14 66Q11 75 21 74C36 71 48 66 58 56Z');

  // Duck: a short neck, a broad flat bill, a drake's green head.
  const duHead = path('M68 24C92 24 106 42 104 64C103 82 106 94 112 106C96 122 66 122 54 110C58 98 44 90 40 72C34 44 48 24 68 24Z');
  const duBill = path('M50 54C38 58 30 66 17 67Q6 69 10 79C18 93 42 92 56 82Z');
  const duBody = path('M54 98C84 92 120 106 148 98C164 93 170 82 180 76Q192 72 192 86C190 134 158 164 112 164C70 164 40 146 40 122C40 110 46 102 54 98Z');
  const duWing = path('M88 118C108 102 144 106 170 104Q178 106 173 114C162 140 132 152 108 146C88 142 78 130 88 118Z');
  const foot = (x) => path('M' + (x - 5) + ' 156H' + (x + 6) + 'V172Q' + (x + 8) + ' 184 ' + x + ' 184H' + (x - 20) + 'Q' + (x - 27) + ' 182 ' + (x - 21) + ' 177L' + (x - 5) + ' 168Z');

  // Owl: front view, tufts, two big eyes.
  const owBody = path('M27 20Q23 6 37 11C58 20 72 34 100 34S142 20 163 11Q177 6 173 20C168 38 172 52 174 72C182 136 156 180 100 180S18 136 26 72C28 52 32 38 27 20Z');
  const owWing = mirror(path('M28 88C46 96 58 122 50 160Q46 168 40 161C24 142 20 112 24 92Q25 86 28 88Z'));
  const owFace = dot(68, 74, 33) + dot(132, 74, 33);
  const owBeak = path('M90 84Q100 78 110 84Q112 92 103 106Q100 110 97 106Q88 92 90 84Z');
  const owFeet = mirror(rect(66, 168, 13, 22, 6.5) + rect(78, 168, 13, 22, 6.5));

  // Whale: a huge head, small flukes held high, a fountain.
  const whBody = path('M10 122C8 82 44 66 82 68C122 70 134 108 156 100C164 96 166 86 166 74L184 76C190 122 162 176 92 178C40 178 12 158 10 122Z');
  const whTail = path('M174 86C160 82 146 72 142 56Q140 46 150 47C162 48 170 54 175 62C176 52 180 46 185 44Q192 43 191 53C190 70 186 80 174 86Z');
  const whBelly = path('M12 136C40 142 78 140 104 150C116 155 124 162 128 170C116 176 104 178 92 178C46 178 18 162 12 136Z');
  const whFin = path('M84 134C102 130 118 142 118 160Q117 170 108 166C94 160 84 150 80 140Q79 135 84 134Z');
  const spout = 'M76 64V44C76 26 58 20 48 30M76 44C76 26 94 20 104 30';

  // Dolphin: a leap, a beak, a curved fin.
  const doBody = path('M8 128Q6 118 18 116C28 114 34 108 40 98C58 66 96 48 130 64C160 78 172 112 170 150L150 152C146 128 134 118 114 118C90 118 76 134 54 138C36 140 12 140 8 128Z');
  const doTail = path('M160 142C174 146 188 158 190 174Q190 183 181 180C172 176 164 174 157 174C148 176 140 182 132 187Q123 189 124 180C128 162 142 146 160 142Z');
  const doFin = path('M92 60C98 40 116 26 140 24Q149 25 144 33C136 44 136 58 142 74Z');
  const doBelly = path('M22 132C44 130 60 124 76 112C94 100 122 102 138 122C130 118 122 117 114 118C90 118 76 134 54 138C42 139 30 140 20 138Q16 134 22 132Z');
  const doFlip = path('M78 112C92 110 102 120 104 138Q104 158 95 152C82 146 74 134 72 120Q72 113 78 112Z');

  // Shark: a straight torpedo, a sharp triangle on the back, an upright tail, teeth.
  const shBody = path('M10 92C30 74 64 64 98 66C126 68 150 86 170 98V110C148 118 126 134 94 136C60 138 36 132 24 120C20 108 6 102 10 92Z');
  const shTail = path('M150 104C160 84 168 56 180 40Q190 33 190 46C189 68 184 86 180 104C183 118 188 130 188 142Q187 152 179 146C168 138 158 122 150 104Z');
  const shFin = path('M82 76C88 50 98 32 116 20Q124 16 124 26C122 46 126 64 136 80Z');
  const shSide = path('M94 116C110 114 122 120 126 132C132 148 134 160 132 172Q129 180 122 173C106 160 92 144 88 126Q87 118 94 116Z');
  const shBelly = path('M24 120C52 122 84 114 116 112C136 110 154 106 170 104V110C148 118 126 134 94 136C60 138 36 132 24 120Z');
  const shMouth = path('M25 114C32 96 60 94 74 110Q80 120 70 121C58 115 44 117 35 123Q24 125 25 114Z');
  const shTeeth = path('M34 104L44 101L40 113Z') + path('M46 100.5L57 101L52 113Z') + path('M59 101.5L69 106L63 115Z');

  // Crab: front view.
  const crBody = path('M100 78C142 78 166 98 166 124C166 152 136 166 100 166S34 152 34 124C34 98 58 78 100 78Z');
  const crClaw = mirror(path('M42 18C46 32 48 42 50 50C56 44 62 36 66 26Q71 20 75 28C84 52 72 78 48 80C22 82 8 62 14 42C18 28 28 20 34 16Q41 12 42 18Z'));
  const crArm = 'M42 72C36 86 38 96 48 106';
  const crLegs = 'M42 122L18 114M42 138L14 140M50 152L26 168';
  const both = (d, color, w) => mirror(stroke(d, color, w));

  // Bee: from the side, wings up.
  const beBody = '<ellipse cx="116" cy="124" rx="62" ry="44"/>';
  const beHead = dot(50, 114, 32);
  const beWingA = path('M108 88C88 64 86 26 112 16C140 10 146 58 124 90Z');
  const beWingB = path('M118 90C120 56 146 28 172 38C192 50 168 88 132 98Z');
  const beSting = path('M168 114L190 122Q196 126 190 130L168 138Z');

  // Ladybug: from above.
  const laShell = path('M100 48C148 48 172 82 172 118C172 158 140 184 100 184S28 158 28 118C28 82 52 48 100 48Z');
  const laHead = path('M100 22C130 22 142 42 142 62C142 78 120 84 100 84S58 78 58 62C58 42 70 22 100 22Z');
  const laLegs = 'M42 82L20 70M32 122H12M44 156L24 170';

  const small = (m) => '<g transform="translate(10 10) scale(0.9)">' + m + '</g>';

  // Ant: three beads, six bent legs, elbowed antennae.
  const anTail = '<ellipse cx="148" cy="98" rx="42" ry="33" transform="rotate(-12 148 98)"/>';
  const anMid = '<ellipse cx="92" cy="108" rx="25" ry="19"/>';
  const anHead = path('M46 66C66 66 76 80 74 98C72 114 58 122 42 120C26 118 14 108 16 94C18 78 30 66 46 66Z');
  const anLegs = 'M80 116L64 136L52 168M94 120V144L88 174M106 116L128 142L136 174';

  // Snail: a big coil on a long foot.
  const snShell = dot(124, 90, 60);
  const snBody = path('M22 78C22 56 60 54 62 80C64 106 66 138 92 142H152C172 144 188 156 192 167Q194 176 183 176H78C40 176 42 142 34 116C30 104 22 94 22 78Z');
  const snHorns = 'M36 72L24 38M52 70L56 34';

  Object.assign(OBJECTS, {
    'петух': { emoji: '🐓', bg: 'circle', top: '#BFE4FF', color: '#86C6FF', edge: '#4796E6', back: 'Кукареку.', out: roBody + roHead + roTail + roComb + roBeak + roWattle + rect(66, 146, 28, 42, 6) + rect(96, 146, 28, 42, 6),
      art: [stroke(roLegs, '#FFC21A', 10) + group(LEAF_D, roTail) + group('#FF4E3D', roComb) + group('#FFC21A', roBeak), group('#D9600F', roBody), group('#FF9A3D', roHead), group('#FF4E3D', roWattle) + group('#8A4B22', roWing)],
      over: eye(61, 60) + stroke('M130 80C126 58 134 42 148 32M144 92C146 78 154 68 166 64', LEAF, 7) },
    'курица': { emoji: '🐔', bg: 'hex', top: '#D2F7B4', color: '#A2E57F', edge: '#62BE53', back: 'Несушка.', out: heHead + heComb + heBeak + heWattle,
      art: [group('#FF4E3D', heComb), group('#FFE3C2', heHead), group('#FF4E3D', heWattle), group('#FF9A1F', heBeak)],
      over: dot(92, 92, 8, '#0B1A30') + stroke('M24 110H56', '#D9600F', 6) + stroke('M110 158Q120 168 130 158M136 134Q146 144 156 134', '#F0BE86', 7) },
    'воробей': { emoji: '🐦', bg: 'clover', top: '#BFE4FF', color: '#86C6FF', edge: '#4796E6', back: 'Чик-чирик.', out: spHead + spBeak,
      art: [group('#A9652F', spHead) + group('#4A2A16', spBib), group('#FBE6C8', spFace), group('#6E7C95', spBeak)],
      over: dot(88, 98, 9, '#0B1A30') + stroke('M22 111H50', '#4C5870', 6) + stroke('M134 150Q144 160 154 150M150 122Q160 132 170 122', '#7C4218', 7) },
    'лебедь': { emoji: '🦢', bg: 'circle', top: '#D9DBFF', color: '#A9ADFF', edge: '#6F74E8', back: 'Плывёт.', out: swBody + swWing + swBeak + course(58, 40, 70, 18, 100, 28, 96, 58, 13) + course(96, 58, 92, 88, 52, 98, 55, 134, 13),
      art: [group('#FF8A24', swBeak), group('#D3DEF0', swBody + stroke(swNeck, '#D3DEF0', 23)), group('#EAF0FA', swWing)], over: stroke('M52 38C52 44 54 50 57 54', DARK, 8) + eye(74, 38) },
    'сова': { emoji: '🦉', bg: 'square', top: '#E4DAFF', color: '#C6B2FF', edge: '#9478EA', back: 'Не спит.', out: owBody + owWing + owFeet + rect(60, 160, 80, 28, 8),
      art: [group('#FF8A24', owFeet), group('#A5602E', owBody), group('#8A4B22', owWing), group('#FFDFA6', owFace), group('#FF8A24', owBeak)],
      over: dot(70, 74, 20, '#FFC21A') + dot(130, 74, 20, '#FFC21A') + dot(70, 74, 11, '#0B1A30') + dot(130, 74, 11, '#0B1A30') + stroke('M78 126L86 133L94 126M106 126L114 133L122 126M92 148L100 155L108 148', '#FFDFA6', 6) },
    'утка': { emoji: '🦆', bg: 'scallop', top: '#BFE4FF', color: '#86C6FF', edge: '#4796E6', back: 'Кря.', out: duBody + duHead + duBill + duWing + foot(94) + foot(128),
      art: [group('#FF8A24', foot(94) + foot(128)), group('#A9683A', duBody), group(LEAF_D, duHead), group('#FFC21A', duBill), group('#E2C49A', duWing)], over: eye(70, 52) + stroke('M60 104C74 112 92 111 106 102', '#FFF6E6', 8) },
    'кит': { emoji: '🐋', bg: 'hex', top: '#FFF0B8', color: '#FFDD7A', edge: '#E3AE35', back: 'Большой.', out: whBody + whTail + dot(76, 40, 22) + dot(50, 32, 9) + dot(102, 32, 9) + rect(66, 40, 20, 40, 8),
      art: [stroke(spout, '#62AEFF', 11), group('#1F6FE0', whBody + whTail) + group('#CFE6FF', whBelly), group('#1656B8', whFin)], over: eye(44, 118) + stroke('M34 154C48 156 60 158 72 164', '#8DBDF5', 6) },
    'дельфин': { emoji: '🐬', bg: 'circle', top: '#FFE3EC', color: '#FFB9CE', edge: '#EE86A8', back: 'Прыг.', out: doBody + doTail + doFin + doFlip,
      art: [group('#3E9BE8', doFin + doTail), group('#62B8F5', doBody) + group('#DDF0FF', doBelly), group('#3E9BE8', doFlip)], over: eye(54, 104) },
    'краб': { emoji: '🦀', bg: 'clover', top: '#BFE4FF', color: '#86C6FF', edge: '#4796E6', back: 'Бочком.', out: crBody + crClaw + mirror(line(42, 72, 44, 108, 9) + line(42, 122, 18, 114, 7) + line(42, 138, 14, 140, 7) + line(50, 152, 26, 168, 7) + rect(74, 52, 18, 40, 9)),
      art: [both(crLegs, '#D92F22', 12) + both(crArm, '#D92F22', 14), both('M83 88V64', '#FF4E3D', 11) + group('#FF4E3D', crClaw), group('#FF4E3D', crBody)],
      over: mirror(dot(83, 60, 9, '#0B1A30')) + group('#FF9A8A', dot(70, 108, 7) + dot(100, 100, 7) + dot(130, 108, 7)) },
    'акула': { emoji: '🦈', bg: 'square', top: '#FFEB8F', color: '#FFD23F', edge: '#E0A512', back: 'Зубастая.', out: shBody + shTail + shFin + shSide,
      art: [group('#6F86AD', shFin + shTail), group('#8398BC', shBody) + group('#E3EAF5', shBelly), group('#6F86AD', shSide)],
      over: eye(52, 84) + group('#B3102F', shMouth) + group('#FFFFFF', shTeeth) + stroke('M86 84C92 92 92 100 88 108M100 82C106 90 106 98 102 106', '#5A7099', 6) },
    'пчела': { emoji: '🐝', bg: 'hex', top: '#D2F7B4', color: '#A2E57F', edge: '#62BE53', back: 'Трудится.', out: beBody + beHead + beWingA + beWingB + beSting + course(40, 88, 36, 72, 28, 66, 20, 66, 7) + course(58, 86, 58, 70, 52, 60, 44, 56, 7),
      art: [group('#A9D0FF', beWingB), group('#CFE6FF', beWingA), stroke('M40 88C36 72 28 66 20 66M58 86C58 70 52 60 44 56', DARK, 7) + group(DARK, beSting), group('#FFC21A', beBody) + band(116, 124, 62, 44, 98, 116, DARK) + band(116, 124, 62, 44, 134, 152, DARK), group('#FFC21A', beHead)], over: eye(42, 112) },
    'жучок': { emoji: '🐞', bg: 'scallop', top: '#D2F7B4', color: '#A2E57F', edge: '#62BE53', back: 'На счастье.', turn: -20, out: small(laShell + laHead + mirror(line(42, 82, 20, 70, 6) + line(36, 122, 12, 122, 6) + line(44, 156, 24, 170, 6) + line(80, 30, 68, 12, 6))),
      art: [both(laLegs, DARK, 11) + both('M82 30L69 13', DARK, 8), group(DARK, laHead), group('#FF4E3D', laShell)].map(small),
      over: small(stroke('M100 56V178', DARK, 7) + group(DARK, mirror(dot(66, 92, 12) + dot(56, 132, 11) + dot(80, 158, 9))) + group('#FFF6E6', mirror(dot(80, 38, 7)))) },
    'муравей': { emoji: '🐜', bg: 'circle', top: '#FFF0B8', color: '#FFDD7A', edge: '#E3AE35', back: 'Несёт.', out: anTail + anMid + anHead + line(80, 116, 64, 136, 7) + line(64, 136, 52, 168, 7) + line(94, 120, 94, 144, 7) + line(94, 144, 88, 174, 7) + line(106, 116, 128, 142, 7) + line(128, 142, 136, 174, 7) + line(40, 72, 34, 44, 6) + line(34, 44, 12, 42, 6) + line(54, 70, 56, 38, 6) + line(56, 38, 36, 26, 6),
      art: [stroke(anLegs, '#5E2F12', 10) + stroke('M40 72L34 44L12 42M54 70L56 38L36 26', '#5E2F12', 7), group('#8A4B22', anMid), group('#A5562A', anTail), group('#A5562A', anHead)], over: eye(38, 90) },
    'улитка': { emoji: '🐌', bg: 'clover', top: '#D2F7B4', color: '#A2E57F', edge: '#62BE53', back: 'Не спешит.', out: snShell + snBody + line(36, 72, 24, 38, 8) + line(52, 70, 56, 34, 8),
      art: [stroke(snHorns, '#FFC98A', 9) + group('#FFC98A', snBody), group('#D9600F', snShell)],
      over: stroke('M124 94C116 86 128 74 140 84C154 100 134 122 112 114C86 102 92 62 122 56C150 52 166 74 164 96', '#FFB765', 9) + eye(24, 38) + eye(56, 34) },
  });
})();

/* ---------- flowers, trees, leaves ----------
   Plants batch: flowers, trees, leaves. */
(() => {
  const { mirror, rect, dot, group, eye, moved, ring } = STICKER_KIT;
  // Parts are drawn from their base at 0,0 upward, then placed: x, y, turn, scale.
  const put = (x, y, deg, m, k) => '<g transform="translate(' + x + ' ' + y + ') rotate(' + deg + ') scale(' + (k || 1) + ')">' + m + '</g>';
  const around = (n, x, y, m, from) => Array.from({ length: n }, (_, i) => put(x, y, (360 / n) * i + (from || 0), m)).join('');
  const oval = (x, y, rx, ry) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '"/>';
  // pointed leaf: length, half width
  const blade = (l, w) => path('M0 0C' + -w * 1.33 + ' ' + -l * 0.22 + ' ' + -w * 1.33 + ' ' + -l * 0.68 + ' 0 ' + -l + 'C' + w * 1.33 + ' ' + -l * 0.68 + ' ' + w * 1.33 + ' ' + -l * 0.22 + ' 0 0Z');
  // closed shape under a stroked curve, for `out`: start, two handles, end, radius
  const trail = (a, b, c, d, r) => Array.from({ length: 25 }, (_, i) => {
    const t = i / 24, u = 1 - t, at = (k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k];
    return dot(at(0).toFixed(1), at(1).toFixed(1), r);
  }).join('');
  // polygon with soft corners
  const soft = (pts, r) => path(pts.map((p, i) => {
    const near = (q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), k = Math.min(r, l / 2) / l; return (p[0] + (q[0] - p[0]) * k).toFixed(1) + ' ' + (p[1] + (q[1] - p[1]) * k).toFixed(1); };
    return (i ? 'L' : 'M') + near(pts[(i + pts.length - 1) % pts.length]) + 'Q' + p[0] + ' ' + p[1] + ' ' + near(pts[(i + 1) % pts.length]);
  }).join('') + 'Z');

  // Petals of one flower in up to three layers, neighbors apart: the light then shows where each one ends.
  const PETAL_LAYERS = [[0, 2], [1, 3], [4]];
  const fan = (x, y, m, list) => list.map((i) => put(x, y, 72 * i, m)).join('');

  // Hibiscus: five wide crimson petals, a yellow column to the upper left with red tips, two leaves below.
  const hibPetal = path('M0 6C-8 -6 -38 -30 -38 -58C-38 -76 -26 -86 -14 -83C-8 -92 6 -92 11 -85C24 -88 38 -78 38 -60C38 -32 8 -6 0 6Z');
  const hibShade = path('M0 6C-10 -4 -24 -18 -22 -34C-12 -44 12 -44 22 -34C24 -18 10 -4 0 6Z');
  const hibLeaves = put(80, 130, 233, blade(84, 25)) + put(124, 130, 127, blade(84, 25));
  const hibTips = dot(42, 44, 10) + dot(66, 28, 10) + dot(34, 68, 10);

  // Cherry blossom: broad pale petals with a notch, deep pink at the heart, fine stamens around a yellow middle.
  const sakPetal = path('M0 4C-8 -6 -37 -34 -36 -64C-35 -82 -22 -93 -10 -89L0 -76L10 -89C22 -93 35 -82 36 -64C37 -34 8 -6 0 4Z');
  const sakHeart = path('M0 4C-10 -6 -24 -20 -20 -36C-12 -30 -6 -30 0 -46C6 -30 12 -30 20 -36C24 -20 10 -6 0 4Z');

  // Yellow daisy: eight broad lemon petals with air between them. The sunflower beside it is dense and dark in the middle.
  const yelPetal = path('M0 0C-14 -20 -28 -40 -26 -66C-25 -80 -14 -86 -7 -83Q0 -90 7 -83C14 -86 25 -80 26 -66C28 -40 14 -20 0 0Z');
  const yelRow = (from) => around(4, 100, 100, yelPetal, from);

  // Bouquet: three blooms in a paper cone with a bow.
  const wrap = path('M34 96Q32 88 41 90C78 100 122 100 159 90Q168 88 166 96L122 154L134 182Q136 190 127 190H73Q64 190 66 182L78 154Z');
  const bow = path('M100 150C84 132 66 134 66 150S84 170 100 154C116 170 134 166 134 150S116 132 100 150Z');
  const puff = (x, y) => around(6, x, y, dot(0, -20, 14)) + dot(x, y, 18);
  const greens = put(100, 90, -62, blade(88, 20)) + put(100, 90, 62, blade(88, 20)) + put(100, 80, -20, blade(72, 18)) + put(100, 80, 20, blade(72, 18));

  // Rosette: a flower folded from ribbon, three rows of petals over dark red corners.
  const rosBack = around(6, 100, 100, path('M-34 -40L-7 -87Q0 -94 7 -87L34 -40Z'), 30) + dot(100, 100, 56);
  const rosPetal = path('M0 0C-18 -20 -36 -40 -34 -62C-32 -80 -14 -88 0 -84C14 -88 32 -80 34 -62C36 -40 18 -20 0 0Z');
  const rosHeart = path('M0 0C-14 -20 -22 -38 -18 -56C-10 -64 10 -64 18 -56C22 -38 14 -20 0 0Z');
  const rosMid = around(6, 100, 100, dot(0, -30, 17), 30) + dot(100, 100, 28);
  const rosIn = around(5, 100, 100, oval(0, -15, 8.5, 13));

  // Spruce: three tiers with drooping tips.
  const tier = (y, h, w) => path('M100 ' + y + 'C108 ' + y + ' 116 ' + (y + h * 0.62) + ' ' + (100 + w) + ' ' + (y + h * 0.8) + 'Q' + (104 + w) + ' ' + (y + h * 0.98) + ' ' + (92 + w) + ' ' + (y + h) + 'Q100 ' + (y + h * 1.1) + ' ' + (108 - w) + ' ' + (y + h) + 'Q' + (96 - w) + ' ' + (y + h * 0.98) + ' ' + (100 - w) + ' ' + (y + h * 0.8) + 'C84 ' + (y + h * 0.62) + ' 92 ' + y + ' 100 ' + y + 'Z');
  const spruce = [tier(82, 80, 72), tier(46, 70, 57), tier(10, 62, 42)];

  // Tree: a wide round crown on a forked trunk.
  const crownT = dot(56, 84, 38) + dot(144, 84, 38) + dot(100, 54, 44) + dot(80, 104, 30) + dot(122, 104, 30) + dot(100, 84, 40);
  const trunkT = path('M86 188Q76 188 80 180C88 164 88 146 86 130L66 104L76 96L98 120L122 94L132 102L114 130C112 146 112 164 120 180Q124 188 114 188Z');

  // Palm: a bent trunk on a sand islet, five drooping fronds, two coconuts.
  const frond = path('M0 6C-8 -26 -40 -46 -72 -30C-86 -22 -92 -4 -90 12C-74 2 -66 4 -58 8C-50 -4 -40 -4 -32 2C-24 -4 -12 -2 0 6Z');
  const flip = (m) => '<g transform="scale(-1 1)">' + m + '</g>';
  const fronds = put(104, 66, -14, frond) + put(104, 66, 14, flip(frond)) + put(104, 66, 38, frond, 0.84) + put(104, 66, -38, flip(frond), 0.84);
  const palmTrunk = path('M96 62H114C104 100 106 140 120 180H88C78 140 80 96 96 62Z');
  const sand = path('M38 188Q28 188 34 179C50 158 150 158 166 179Q172 188 162 188Z');

  // Cactus: two arms, a clay pot, a flower.
  const cactus = rect(74, 28, 52, 130, 26) + path('M82 122H54Q24 122 24 92V76A14 14 0 0 1 52 76V86Q52 94 60 94H82Z') + path('M118 106H146Q176 106 176 76V60A14 14 0 0 0 148 60V70Q148 78 140 78H118Z');
  const pot = path('M58 150H142L134 182Q132 190 124 190H76Q68 190 66 182Z') + rect(50, 138, 100, 22, 8);
  const cactusBloom = around(5, 100, 26, oval(0, -9, 7, 9));

  // Clover: four hearts.
  const heart = path('M0 4C-8 -14 -44 -34 -40 -64C-36 -88 -8 -88 0 -64C8 -88 36 -88 40 -64C44 -34 8 -14 0 4Z');
  const clover = around(4, 100, 88, heart, 45);

  // Maple leaf: five sharp lobes.
  const half = [[15, 42], [34, 33], [29, 80], [54, 52], [60, 67], [86, 61], [78, 86], [90, 95], [54, 124], [58, 141], [8, 134]];
  const maple = soft([[100, 8], ...half.map(([x, y]) => [100 + x, y]), ...half.slice().reverse().map(([x, y]) => [100 - x, y])], 6);

  // Dry leaves: a brown oak leaf over a yellow birch one, so the shape differs from fresh leaves too.
  const oak = [[-20, -34, 17], [20, -34, 17], [-27, -68, 19], [27, -68, 19], [-20, -101, 17], [20, -101, 17], [0, -122, 19]].map((c) => dot(...c)).join('') + rect(-19, -118, 38, 104, 18);

  // Twig: a stalk with leaves in pairs.
  const pairs = [[162, 52, 14], [122, 58, 15], [82, 50, 14]].map(([y, l, w]) => put(100, y, -58, blade(l * 1.35, w)) + put(100, y, 58, blade(l * 1.35, w))).join('') + put(100, 64, 0, blade(54, 14));

  // Sprout: two seed leaves out of a heap of soil.
  const soil = path('M30 188Q18 188 24 176C40 140 160 140 176 176Q182 188 170 188Z');
  const seedL = path('M100 96C70 104 22 92 14 40C12 30 20 26 30 28C74 34 100 58 100 96Z');
  const seedR = path('M100 96C126 100 176 84 182 32C183 22 176 18 166 21C122 32 98 60 100 96Z');

  // Leaves: three of them falling apart, each with its own stalk, no common stem.
  const fall = [[104, 94, -62, 102], [172, 32, 203, 106], [38, 152, 100, 124]];
  const falling = fall.map(([x, y, a, l]) => put(x, y, a, blade(l, 27)));
  const stalks = fall.map(([x, y, a]) => put(x, y, a, rect(-5.5, -20, 11, 38, 5.5)));

  // Wheat: three heavy ears.
  const grain = (s) => [-76, -100, -124].map((y) => put(s * 2, y, s * 46, blade(34, 9))).join('');
  const ear = grain(-1) + grain(1) + put(0, -140, 0, blade(40, 9.5)) + rect(-5, -148, 10, 76, 5);

  Object.assign(OBJECTS, {
    'гибискус': { emoji: '🌺', bg: 'hex', top: '#BFE4FF', color: '#86C6FF', edge: '#4796E6', back: 'С юга.', out: fan(102, 98, hibPetal, [0, 1, 2, 3, 4]) + dot(102, 98, 30) + hibLeaves + hibTips,
      art: [group(LEAF, hibLeaves), ...PETAL_LAYERS.map((l) => group('#E8274F', fan(102, 98, hibPetal, l)) + group('#A90F34', fan(102, 98, hibShade, l))),
        stroke('M98 94L62 58', '#FFC21A', 15) + stroke('M62 58L44 46M62 58L66 32M62 58L38 68', '#FFC21A', 6) + group('#FF6A5C', hibTips)] },
    'цветок вишни': { emoji: '🌸', bg: 'circle', top: '#D2F7B4', color: '#A2E57F', edge: '#62BE53', back: 'Цветёт в мае.', out: fan(100, 104, sakPetal, [0, 1, 2, 3, 4]) + dot(100, 104, 30),
      art: PETAL_LAYERS.map((l) => group('#FFB0D0', fan(100, 104, sakPetal, l)) + group('#FF7FB0', fan(100, 104, sakHeart, l))),
      over: around(5, 100, 104, stroke('M0 0V-42', '#C22E68', 6) + dot(0, -46, 7, '#A31D52'), 36) + dot(100, 104, 15, '#FFD94A') },
    'жёлтая ромашка': { emoji: '🌼', bg: 'square', top: '#BFE4FF', color: '#86C6FF', edge: '#4796E6', back: 'Полевая.', out: yelRow(0) + yelRow(45) + dot(100, 100, 40),
      art: [group('#FFD62E', yelRow(45)), group('#FFE24D', yelRow(0)), dot(100, 100, 26, '#E8801A')],
      over: dot(100, 100, 13, '#F7A23B') },
    'букет': { emoji: '💐', bg: 'circle', top: '#FFEB8F', color: '#FFD23F', edge: '#E0A512', back: 'Вам.', out: greens + puff(62, 72) + puff(138, 72) + dot(100, 58, 34) + wrap + bow,
      art: [group(LEAF, greens), group('#FFC21A', puff(62, 72)) + group('#A04DF5', puff(138, 72)), dot(100, 60, 33, '#EE2C52'), group('#BFE0FF', wrap), group('#F5487F', bow)],
      over: stroke('M70 112L88 136M130 112L112 136', '#86B8F5', 6) + dot(62, 72, 9, '#8A4B22') + dot(138, 72, 9, '#FFD98A') + stroke('M88 62A13 13 0 1 1 100 74', '#B3102F', 7) },
    'розетка': { emoji: '🏵️', bg: 'hex', top: '#BFE4FF', color: '#86C6FF', edge: '#4796E6', back: 'За старание.', out: rosBack + around(6, 100, 100, rosPetal),
      art: [group('#B3301A', rosBack), group('#FF9A1F', around(3, 100, 100, rosPetal)) + group('#FFD84A', around(3, 100, 100, rosHeart)) , group('#FF9A1F', around(3, 100, 100, rosPetal, 60)) + group('#FFD84A', around(3, 100, 100, rosHeart, 60)), group('#F2660F', rosMid), group('#FFF1A8', rosIn)] },
    'ель': { emoji: '🌲', bg: 'circle', top: '#FFEB8F', color: '#FFD23F', edge: '#E0A512', back: 'Колючая.', out: spruce.join('') + rect(86, 150, 28, 40, 6),
      art: [rect(86, 150, 28, 40, 6, '#8A4B22'), ...spruce.map((m) => group(LEAF_D, m))] },
    'дерево': { emoji: '🌳', bg: 'hex', top: '#FFF0B8', color: '#FFDD7A', edge: '#E3AE35', back: 'Даёт тень.', out: crownT + trunkT,
      art: [group(LEAF, crownT), group('#8A4B22', trunkT)], over: stroke('M44 74C46 64 52 58 62 56M84 34C92 27 104 26 112 30M138 62C148 60 156 64 160 72', '#A9EFA0', 7) },
    'пальма': { emoji: '🌴', bg: 'scallop', top: '#BFE4FF', color: '#86C6FF', edge: '#4796E6', back: 'У моря.', out: fronds + palmTrunk + sand + dot(92, 76, 12) + dot(116, 78, 12),
      art: [group('#B8692E', palmTrunk), group('#FFE07A', sand), group(LEAF, fronds), group('#8A4B22', dot(92, 74, 12) + dot(116, 76, 12))], over: stroke('M88 106L100 108M86 128L102 130M90 148L105 150', '#8A4B22', 6) },
    'кактус': { emoji: '🌵', bg: 'square', top: '#FFF0B8', color: '#FFDD7A', edge: '#E3AE35', back: 'Не трогать.', out: cactus + pot + cactusBloom,
      art: [group(LEAF, cactus), group('#FF8A24', pot), group('#F5487F', cactusBloom)], over: stroke('M90 56V68M110 56V68M90 86V98M110 86V98M90 116V126M110 116V126M38 80V90M162 64V74', '#A9EFA0', 6) + dot(100, 26, 5, '#FFD98A') },
    'клевер': { emoji: '🍀', bg: 'sun', top: '#FFE3EC', color: '#FFB9CE', edge: '#EE86A8', back: 'На счастье.', out: clover + trail([100, 88], [100, 130], [104, 164], [122, 184], 7),
      art: [stroke('M100 88C100 130 104 164 122 184', LEAF_D, 12), group(LEAF, clover)], over: around(4, 100, 88, stroke('M0 -14V-42', '#A9EFA0', 7), 45) },
    'кленовый лист': { emoji: '🍁', bg: 'circle', top: '#BFE4FF', color: '#86C6FF', edge: '#4796E6', back: 'Осенний.', out: maple + rect(94, 120, 12, 70, 6),
      art: [stroke('M100 124V184', '#B3102F', 11), group('#FF4E3D', maple)], over: stroke('M100 126V52M100 122L58 84M100 122L142 84', '#B3102F', 6) },
    'сухие листья': { emoji: '🍂', bg: 'clover', top: '#BFE4FF', color: '#86C6FF', edge: '#4796E6', back: 'Шуршат.', out: moved(-9, put(84, 172, 52, blade(118, 34)) + put(100, 160, -26, oak) + trail([100, 160], [104, 168], [110, 176], [116, 184], 6)),
      art: [group('#FFC21A', put(84, 172, 52, blade(118, 34))) + put(84, 172, 52, stroke('M0 -24V-92', '#E8960A', 6)), stroke('M98 156L114 184', '#8A4B22', 11) + group('#B8692E', put(100, 160, -26, oak))].map((m) => moved(-9, m)),
      over: moved(-9, put(100, 160, -26, stroke('M0 -16V-112M0 -48L-18 -60M0 -48L18 -60M0 -80L-17 -92M0 -80L17 -92', '#8A4B22', 6))) },
    'веточка': { emoji: '🌿', bg: 'scallop', top: '#E4DAFF', color: '#C6B2FF', edge: '#9478EA', back: 'Из сада.', turn: 16, out: pairs + rect(94, 50, 12, 140, 6),
      art: [group(LEAF, pairs), stroke('M100 60V184', LEAF_D, 10)] },
    'росток': { emoji: '🌱', bg: 'circle', top: '#FFE3EC', color: '#FFB9CE', edge: '#EE86A8', back: 'Проклюнулся.', out: soil + seedL + seedR + rect(92, 90, 16, 80, 6),
      art: [stroke('M100 90V166', LEAF_D, 13), group(LEAF, seedL) + group(LEAF, seedR), group('#8A4B22', soil)], over: stroke('M36 46C58 54 74 66 84 80M162 40C142 48 126 62 116 78', '#A9EFA0', 6) },
    'листья': { emoji: '🍃', bg: 'hex', top: '#FFEB8F', color: '#FFD23F', edge: '#E0A512', back: 'Шелестят.', out: falling.join('') + stalks.join(''),
      art: [0, 1, 2].map((i) => group(LEAF_D, stalks[i]) + group(i === 1 ? LEAF_D : LEAF, falling[i])), over: fall.map(([x, y, a, l]) => put(x, y, a, stroke('M0 -16V' + (28 - l), '#A9EFA0', 6))).join('') },
    'колосья': { emoji: '🌾', bg: 'square', top: '#BFE4FF', color: '#86C6FF', edge: '#4796E6', back: 'Поспели.', out: [-30, 0, 30].map((a) => put(100, 190, a, ear + rect(-6, -100, 12, 96, 6), 0.94)).join(''),
      art: [stroke('M100 184L60 116M100 184L140 116M100 184V110', '#E8960A', 9), group('#FFC21A', put(100, 190, -30, ear, 0.94) + put(100, 190, 30, ear, 0.94)), group('#FFC21A', put(100, 190, 0, ear, 0.94))] },
  });
})();

/* ---------- fruit, berries, sweets ----------
   Food batch: fruit and berries, butter, honey, cake, candy, soup.
   What keeps look-alikes apart: orange shows a cut slice, peach its stone, grapes a long bunch,
   blueberries a star on each berry, cherries long stems, butter a dish and a cut pat. */
(() => {
  const { mirror, rect, dot, group, eye, moved, ring } = STICKER_KIT;
  const BARK = '#8A4B22', INK = '#20365C';
  const at = (x, y, deg, m) => '<g transform="translate(' + x + ' ' + y + ') rotate(' + deg + ')">' + m + '</g>';
  const oval = (x, y, rx, ry, fill) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '"' + (fill ? ' fill="' + fill + '"' : '') + '/>';
  const polarXY = (r, deg) => (r * Math.cos(deg * Math.PI / 180)).toFixed(1) + ' ' + (r * Math.sin(deg * Math.PI / 180)).toFixed(1);
  // a leaf that grows to the right from its stalk at 0,0
  const leaf = (x, y, deg, k) => at(x, y, deg, '<path transform="scale(' + (k || 1) + ')" d="M0 0C8 -24 34 -30 60 -20C48 6 22 18 0 0Z"/>');

  const pear = path('M100 44C120 44 130 58 132 76C135 98 168 108 168 142C168 172 140 187 100 187S32 172 32 142C32 108 65 98 68 76C70 58 80 44 100 44Z');

  // Orange: the whole fruit, and a half slice in front of it.
  const half = 'M-66 0Q-66 -8 -58 -8H58Q66 -8 66 0A66 66 0 0 1 -66 0Z';
  const segments = [22.5, 67.5, 112.5, 157.5].map((a) => '<path stroke="#FF9A2E" stroke-width="6" stroke-linejoin="round" d="M' + polarXY(13, a) + 'L' + polarXY(43, a - 15) + 'A43 43 0 0 1 ' + polarXY(43, a + 15) + 'Z"/>').join('');

  // Bananas: two from one stalk.
  const bananaA = path('M128 30C134 84 112 124 50 142C36 146 34 160 48 166C110 190 178 140 164 34Z');
  const bananaB = path('M126 32C112 74 82 98 36 98C20 98 16 112 28 120C78 146 150 112 160 40Z');

  const peach = path('M84 34C126 22 158 54 156 96C154 136 118 156 90 168C52 158 14 134 14 92C14 50 48 24 84 34Z');

  const stone = path('M130 98C146 108 152 122 148 136C145 148 138 154 130 158C122 154 115 148 112 136C108 122 114 108 130 98Z', '#9A4322');

  const melonRind = path('M94 26Q106 10 118 26L188 138Q194 150 183 158C136 190 76 190 29 158Q18 150 24 138Z');
  const melonPale = path('M106 26L178 142C134 172 78 172 34 142Z');
  const melonFlesh = path('M97 34Q106 20 115 34L169 130Q172 136 165 140C128 159 84 159 47 140Q40 136 43 130Z');

  // Bunch of grapes, row by row.
  const row = (n, y) => Array.from({ length: n }, (_, i) => dot(100 + (i - (n - 1) / 2) * 40, y, 21)).join('');
  const shine = (n, y) => Array.from({ length: n }, (_, i) => dot(94 + (i - (n - 1) / 2) * 40, y - 7, 5)).join('');

  const kiwiSeeds = Array.from({ length: 10 }, (_, i) => oval(0, -31, 3.8, 6.5).replace('/>', ' transform="rotate(' + i * 36 + ')"/>')).join('');

  // Pineapple: hatch lines are chords of a slightly smaller oval.
  const hatch = (() => {
    const rx = 50, ry = 57, s = 1.1; let d = '';
    for (const c of [-68, -34, 0, 34, 68]) {
      const A = 1 / rx ** 2 + s * s / ry ** 2, B = 2 * s * c / ry ** 2, C = c * c / ry ** 2 - 1, D = Math.sqrt(B * B - 4 * A * C);
      const [a, b] = [(-B - D) / 2 / A, (-B + D) / 2 / A];
      for (const m of [1, -1]) d += 'M' + (100 + m * a).toFixed(1) + ' ' + (128 + s * a + c).toFixed(1) + 'L' + (100 + m * b).toFixed(1) + ' ' + (128 + s * b + c).toFixed(1);
    }
    return d;
  })();
  const blade = (deg, h, w) => '<path transform="translate(100 82) rotate(' + deg + ')" d="M-' + w + ' 0C-' + w + ' -' + h * 0.5 + ' -6 -' + h * 0.8 + ' -2 -' + h + 'Q0 -' + (h + 4) + ' 2 -' + h + 'C6 -' + h * 0.8 + ' ' + w + ' -' + h * 0.5 + ' ' + w + ' 0Z"/>';
  const tuftBack = blade(-58, 58, 13) + blade(58, 58, 13) + blade(-28, 68, 13) + blade(28, 68, 13);
  const tuftFront = blade(0, 70, 14);

  // The star that every blueberry wears.
  const star = (x, y, deg) => at(x, y, deg, '<path stroke="#21307F" stroke-width="6" stroke-linejoin="round" fill="#21307F" d="M' + Array.from({ length: 10 }, (_, i) => polarXY(i % 2 ? 9 : 19, i * 36 - 90)).join('L') + 'Z"/>' + dot(0, 0, 6, '#6E8BF2'));

  const butterSide = path('M66 78H164Q172 78 172 86V136H58V86Q58 78 66 78Z');
  const butterTop = path('M60 84Q58 80 64 74L78 56Q82 50 90 50H176Q186 50 182 58L171 80Q169 84 164 84Z');
  const pat = path('M20 128L36 104Q39 99 45 99H92Q100 99 97 106L84 130V138Q84 144 78 144H26Q20 144 20 138Z');
  const dish = path('M8 138Q8 132 16 132H184Q192 132 192 138C190 156 170 164 150 164H50C30 164 10 156 8 138Z');

  // Honey: a round jar under a dipper.
  const jar = path('M54 104H146C164 112 170 126 170 144C170 170 156 186 132 186H68C44 186 30 170 30 144C30 126 36 112 54 104Z');
  const spill = path('M54 88H146Q158 88 158 99T146 110H142C138 110 138 116 138 122A9 9 0 0 1 120 122C120 114 118 110 112 110H78C74 110 73 116 73 128A9.5 9.5 0 0 1 54 128V110Q42 110 42 99T54 88Z');
  const hexagon = (x, y, r) => '<path stroke-width="6" stroke-linejoin="round" d="M' + [30, 90, 150, 210, 270, 330].map((a) => { const [u, v] = polarXY(r, a).split(' '); return (x + +u) + ' ' + (y + +v); }).join('L') + 'Z"/>';
  const ribs = [[-24, 17], [-9, 23], [6, 23], [21, 17]];
  const dipper = at(82, 50, 58, ribs.map(([y, w]) => rect(-w, y - 8, w * 2, 15, 7)).join(''));

  const cakeBody = path('M26 104H174V160Q174 174 160 174H40Q26 174 26 160Z');
  const icing = path('M22 108C22 92 34 84 50 84H150C166 84 178 92 178 108V122C178 136 156 136 154 122C152 112 138 112 136 124V134C134 148 114 148 112 134V126C110 114 94 114 92 126C90 138 70 138 68 124C66 112 50 112 48 122C46 136 22 136 22 122Z');
  const flame = (x) => path('M' + x + ' 14C' + (x + 6) + ' 22 ' + (x + 11) + ' 28 ' + (x + 11) + ' 35A11 11 0 0 1 ' + (x - 11) + ' 35C' + (x - 11) + ' 28 ' + (x - 6) + ' 22 ' + x + ' 14Z');
  const candles = [56, 100, 144];

  const wrap = path('M70 100L36 62Q26 52 20 64Q18 70 22 76Q10 80 13 88Q10 100 13 112Q10 120 22 124Q18 130 20 136Q26 148 36 138Z');

  const bowl = path('M10 92H190C190 136 166 162 138 170V174Q138 184 128 184H72Q62 184 62 174V170C34 162 10 136 10 92Z');
  const spoon = 'M132 88L172 26';

  // Soup: a pot with two handles, pieces of carrot, meat and greens, steam above.
  const soupPot = path('M18 98H182C182 142 158 180 128 182H72C42 180 18 142 18 98Z');
  const soupEars = mirror(path('M30 100C14 94 8 100 8 110C8 124 20 130 36 128Z'));
  const soupSteam = (paper) => [[70, 60], [104, 54], [138, 60]].map(([x, y]) => (paper ? path('M' + (x - 13) + ' ' + (y + 12) + 'V22Q' + x + ' 4 ' + (x + 13) + ' 22V' + (y + 12) + 'Z') : stroke('M' + x + ' ' + y + 'C' + (x - 14) + ' ' + (y - 14) + ' ' + (x + 14) + ' ' + (y - 24) + ' ' + x + ' ' + (y - 38), '#A7B9D6', 9))).join('');

  Object.assign(OBJECTS, {
    'груша': { emoji: '🍐', bg: 'hex', top: '#FFE3EC', color: '#FFB9CE', edge: '#EE86A8', back: 'Медовая.', turn: 10, out: pear + rect(94, 16, 12, 40, 6) + leaf(101, 42, -14),
      art: [stroke('M100 56V22', BARK, 11), group('#C3DC3A', pear), group(LEAF, leaf(101, 42, -14))], over: stroke('M54 140C54 126 62 116 72 108', '#EEF7A0', 9) },
    'апельсин': { emoji: '🍊', bg: 'circle', top: '#BFE4FF', color: '#86C6FF', edge: '#4796E6', back: 'Брызжет.', out: dot(80, 92, 66) + leaf(82, 36, -4) + at(122, 120, -24, path(half)),
      art: [group('#FF8A24', dot(80, 92, 66)), group(LEAF, leaf(82, 36, -4)), at(122, 120, -24, path(half, '#FF7A14') + '<path fill="#FFF0DC" d="M-56 -8H56V0A56 56 0 0 1 -56 0Z"/>' + group('#FF9A2E', segments))] },
    'банан': { emoji: '🍌', bg: 'clover', top: '#E4DAFF', color: '#C6B2FF', edge: '#9478EA', back: 'Спелый.', out: bananaA + bananaB + rect(122, 12, 42, 36, 10),
      art: [group('#FFC21A', bananaA), group('#FFD93B', bananaB), rect(124, 14, 38, 30, 10, BARK)], over: stroke('M52 110C96 114 126 90 138 58', '#E8A60A', 6) },
    'персик': { emoji: '🍑', bg: 'square', top: '#BFE4FF', color: '#86C6FF', edge: '#4796E6', back: 'Бархатный.', out: peach + leaf(86, 40, -4, 1) + dot(130, 128, 54),
      art: [group('#FF8F6B', peach), group(LEAF, leaf(86, 40, -4, 1)), dot(130, 128, 54, '#FF6F5E') + dot(130, 128, 45, '#FFC95C') + stone],
      over: stroke('M80 46C52 60 42 88 50 116', '#E85A48', 7) + stroke('M126 114C120 124 122 134 128 144', '#C9713F', 6) },
    'вишня': { emoji: '🍒', bg: 'scallop', top: '#FFF0B8', color: '#FFDD7A', edge: '#E3AE35', back: 'С косточкой.', out: dot(54, 136, 42) + dot(142, 142, 42) + path('M112 14L124 22L62 112H46C48 70 78 36 112 14Z') + path('M108 18H124C140 46 150 80 150 112H136C134 80 124 46 108 18Z') + leaf(114, 30, 10, 1.05),
      art: [stroke('M54 108C58 74 82 44 114 24C132 50 142 84 142 116', LEAF_D, 10), group('#DB1F45', dot(54, 136, 42) + dot(142, 142, 42)), group(LEAF, leaf(114, 30, 10, 1.05))],
      over: stroke('M30 132C31 122 37 115 45 112M118 140C119 130 125 123 133 120', '#FF9DB0', 8) },
    'виноград': { emoji: '🍇', bg: 'circle', top: '#FFEB8F', color: '#FFD23F', edge: '#E0A512', back: 'Целая гроздь.', out: row(4, 70) + row(3, 102) + row(2, 134) + row(1, 164) + path('M40 70H160L100 164Z') + leaf(100, 48, -10, 1.1) + rect(93, 14, 14, 50, 7),
      art: [group('#A04DF5', row(4, 70)), group('#A04DF5', row(3, 102)), group('#A04DF5', row(2, 134) + row(1, 164)), stroke('M100 50V20', BARK, 11) + group(LEAF, leaf(100, 48, -10, 1.1))],
      over: group('#D9B3FF', shine(4, 70) + shine(3, 102) + shine(2, 134) + shine(1, 164)) },
    'арбуз': { emoji: '🍉', bg: 'hex', top: '#FFF0B8', color: '#FFDD7A', edge: '#E3AE35', back: 'Августовский.', turn: 10, out: melonRind,
      art: [group(LEAF_D, melonRind) + group('#D6F5B0', melonPale), group('#FF4E5A', melonFlesh)],
      over: group(INK, [[106, 68], [86, 101], [126, 101], [68, 130], [106, 134], [144, 130]].map(([x, y]) => oval(x, y, 5, 8)).join('')) },
    'киви': { emoji: '🥝', bg: 'scallop', top: '#FFE3EC', color: '#FFB9CE', edge: '#EE86A8', back: 'Мохнатый.', out: at(124, 74, -35, oval(0, 0, 66, 50)) + dot(80, 118, 64),
      art: [group('#9A6A35', at(124, 74, -35, oval(0, 0, 66, 50))), dot(80, 118, 64, '#8A5A2B') + dot(80, 118, 55, '#86C92B')],
      over: dot(80, 118, 38, '#A9DD4E') + oval(80, 118, 17, 17, '#F4F9D0') + group('#0B1A30', at(80, 118, 0, kiwiSeeds)) + stroke('M136 42L146 36M156 58L166 52M128 62L134 58', '#C79A62', 6) },
    'ананас': { emoji: '🍍', bg: 'square', top: '#BFE4FF', color: '#86C6FF', edge: '#4796E6', back: 'Колючий, но сладкий.', out: oval(100, 128, 55, 61) + tuftBack + tuftFront,
      art: [group(LEAF_D, tuftBack), group(LEAF, tuftFront), oval(100, 128, 55, 61, '#FFBE1A')], over: stroke(hatch, '#E08A0A', 6) },
    'черника': { emoji: '🫐', bg: 'circle', top: '#FFEB8F', color: '#FFD23F', edge: '#E0A512', back: 'Лесная.', out: dot(90, 62, 42) + dot(52, 128, 42) + dot(134, 126, 52) + leaf(118, 60, -8, 1.15),
      art: [group(LEAF, leaf(118, 60, -8, 1.15)), dot(90, 62, 42, '#4566DC'), dot(52, 128, 42, '#4566DC'), dot(134, 126, 52, '#4F72EA')], over: star(86, 50, -10) + star(42, 124, -16) + star(140, 118, 12) },
    'масло': { emoji: '🧈', bg: 'clover', top: '#FFE3EC', color: '#FFB9CE', edge: '#EE86A8', back: 'На хлеб.', out: butterSide + butterTop + pat + dish + path('M160 84L186 52V120L172 136H160Z'),
      art: [group('#1F84FF', dish), path('M160 84L178 52Q186 50 186 60V116Q186 122 182 126L175 133Q172 136 168 136H160Z', '#EDB92A') + group('#FFD94F', butterSide), group('#FFEE9C', butterTop), group('#FFE680', pat)] },
    'мёд': { emoji: '🍯', bg: 'hex', top: '#D9DBFF', color: '#A9ADFF', edge: '#6F74E8', back: 'Липовый.', out: jar + spill + dipper + path('M82 44L166 8L176 22L92 60Z') + rect(68, 56, 16, 50, 8),
      art: [stroke('M96 42L166 18', BARK, 12), group('#FFA31A', jar), group('#FFD65A', path('M76 62H88V94H76Z') + spill), group('#C9782E', dipper)],
      over: '<g fill="#FFC94A" stroke="#FFC94A">' + hexagon(100, 138, 10) + hexagon(86, 162, 10) + hexagon(114, 162, 10) + '</g>' },
    'торт': { emoji: '🎂', bg: 'circle', top: '#D2F7B4', color: '#A2E57F', edge: '#62BE53', back: 'Со свечами.', out: cakeBody + icing + rect(10, 166, 180, 20, 10) + candles.map((x) => flame(x) + rect(x - 8, 34, 16, 60, 6)).join(''),
      art: [group('#1F84FF', candles.map((x) => rect(x - 7, 48, 14, 46, 6)).join('')) + group('#FFC21A', candles.map(flame).join('')), group('#FFDFA6', cakeBody), group('#F5487F', icing), rect(10, 166, 180, 20, 10, '#62AEFF')] },
    'конфета': { emoji: '🍬', bg: 'hex', top: '#BFE4FF', color: '#86C6FF', edge: '#4796E6', back: 'К чаю.', turn: -26, out: mirror(wrap) + dot(100, 100, 48),
      art: [group('#FF8AB0', mirror(wrap)), dot(100, 100, 48, '#F5487F')], over: stroke('M84 62C74 84 74 116 84 138M108 60C98 84 98 116 108 140M130 68C122 88 122 112 130 132', '#FFD3E0', 9) },
    'суп': { emoji: '🍲', bg: 'scallop', top: '#FFF0B8', color: '#FFDD7A', edge: '#E3AE35', back: 'Горячий.', out: soupPot + soupEars + oval(100, 98, 82, 30) + soupSteam(1),
      art: [soupSteam(0), group('#1668D8', soupEars), group('#1F84FF', soupPot), oval(100, 98, 82, 30, '#8FC4FF'), oval(100, 100, 68, 21, '#FFB43D')],
      over: oval(66, 100, 15, 9, '#8A4B22') + oval(132, 106, 14, 8, '#8A4B22') + oval(96, 110, 13, 7, '#FF6A1F') + oval(122, 91, 12, 6, '#FF6A1F') + group(LEAF_D, path('M78 90C78 80 96 78 106 86C112 94 104 102 94 100C86 102 78 98 78 90Z')) + stroke('M86 91L100 93', '#A9EFA0', 6) },
  });
})();

/* ---------- clothes and small things ----------
   Things batch: clothes and small household objects. */
(() => {
  const { mirror, rect, dot, group, eye, moved, ring } = STICKER_KIT;
  const shift = (x, y, m) => '<g transform="translate(' + x + ' ' + y + ')">' + m + '</g>';

  // Coat: long, dark wide lapels, two rows of buttons. The lapels and the length keep it from being a shirt.
  const coat = path('M72 20C60 24 54 32 54 46L55 104L42 176Q41 189 54 189H146Q159 189 158 176L145 104L146 46C146 32 140 24 128 20Z');
  const sleeve = path('M66 24C48 26 41 36 38 50L23 112Q21 123 31 125L47 128Q57 130 59 120L72 64Z');
  const cuff = path('M26 100L23 112Q21 123 31 125L47 128Q57 130 59 120L62 108Z');
  const lapel = path('M80 11L101 88L68 76L74 61L55 54Q59 21 80 11Z');

  // Socks: one drawing used twice.
  const sock = path('M62 34H116V118C116 136 110 148 94 156L56 176C36 186 14 178 12 160C11 148 18 140 30 134L50 124C58 120 62 114 62 106Z');
  const sockCuff = rect(56, 14, 66, 32, 11);
  const sockEnds = path('M30 134C18 140 11 148 12 160C14 178 36 186 56 176C58 158 48 142 30 134Z') + path('M116 104V118C116 136 110 148 94 156C86 134 98 110 116 104Z');
  const sockArt = (main, ends) => [group(main, sock) + group(ends, sockEnds), group(ends, sockCuff)];

  // Straw hat: a round crown on a wide brim, a green ribbon and a big bow with two tails.
  const brim = path('M100 92C152 90 192 108 192 132C192 156 152 166 100 166S8 156 8 132C8 108 48 94 100 92Z');
  const crownHat = path('M44 124C40 62 60 24 100 24S160 62 156 124C138 142 62 142 44 124Z');
  const ribbon = path('M43 96C64 114 136 114 157 96L156 124C138 142 62 142 44 124Z');
  const hatTails = path('M112 122L96 170Q94 178 102 176L110 172L118 180Q124 184 126 176L132 128Z') + path('M130 126L144 176Q147 184 153 178L158 170L168 172Q176 172 173 164L150 120Z');
  const hatBow = path('M130 116C112 92 84 86 82 98C78 114 80 134 86 142C96 148 116 138 130 122C144 138 166 146 174 138C180 130 180 108 176 96C170 86 146 94 130 116Z');

  // Glasses.
  const frame = mirror(path('M8 66Q8 54 20 54H78Q95 54 95 70C95 116 80 146 52 146C22 146 8 112 8 66Z'));
  const bridge = path('M84 58H116V84Q100 74 84 84Z');
  const lens = mirror(path('M22 76Q22 68 30 68H73Q81 68 81 76C81 110 70 132 52 132C32 132 22 108 22 76Z'));

  // Boot: side view, toe to the left.
  const boot = path('M90 24H166V90C166 110 174 124 174 152H12V138C12 110 34 100 56 98C76 95 90 84 90 62Z');
  const sole = path('M18 144H174Q183 144 183 153V172Q183 182 173 182H138Q128 182 126 170H22Q9 170 9 156Q9 144 18 144Z');
  const bootTop = rect(82, 16, 92, 26, 12);

  // Closed book, seen from a corner: cover, dark spine, pages on top and on the right.
  const bookCover = path('M46 50L140 66Q148 68 148 76V180Q148 190 138 188L46 170Z'), bookSpine = path('M46 50V170L34 164Q24 160 24 150V48Q24 38 34 42Z');
  const bookPages = path('M34 42L66 18L172 36L146 68Z') + path('M144 66L172 38V160L144 188Z'), bookBack = path('M66 10L174 28Q182 30 182 38V154Q182 160 177 164L148 188V176L170 156V40L62 22L34 44Q28 36 36 30L56 14Q60 9 66 10Z');

  // Open book: a red cover on three sides; the pages rise above it, so the outline is a book and not a framed picture.
  const cover = path('M22 40H178Q190 40 190 52V158Q190 170 178 170H116Q100 180 84 170H22Q10 170 10 158V52Q10 40 22 40Z');
  const page = path('M100 48C84 32 52 28 32 32Q24 34 24 42V144Q24 153 33 152C56 148 84 150 100 162Z');

  const phone = rect(50, 14, 100, 172, 20);
  const icons = [['#FF4E3D', 68, 44], ['#FFC021', 104, 44], ['#FFF6E6', 68, 80], ['#35C162', 104, 80], ['#A04DF5', 68, 116], ['#FF8A24', 104, 116]].map(([c, x, y]) => rect(x, y, 28, 28, 8, c)).join('');

  // Pencil, tip down.
  const pencil = rect(70, 50, 60, 94, 2), wood = path('M70 138H130L107 190Q100 202 93 190Z'), eraser = rect(70, 6, 60, 44, 16), band = rect(66, 32, 68, 23, 5);

  const clip = 'M58 76V138A42 42 0 0 0 142 138V46A28 28 0 0 0 86 46V130A14 14 0 0 0 114 130V72';

  // Spoon: an egg-shaped bowl, a thin neck and a wide end. A round bowl with a pale middle reads as a magnifying glass.
  const bowl = path('M100 -12C120 -12 142 26 142 58C142 82 124 92 114 98C109 102 109 110 109 118L118 194Q120 214 100 214T82 194L91 118C91 110 91 102 86 98C76 92 58 82 58 58C58 26 80 -12 100 -12Z');
  const hollow = path('M100 6C113 6 129 34 129 57C129 74 115 84 100 84S71 74 71 57C71 34 87 6 100 6Z');

  // Ring: a stone almost as wide as the band, so it does not get lost at 50 px.
  const stone = path('M72 8H128Q134 8 138 13L150 32Q154 38 149 44L106 88Q100 93 94 88L51 44Q46 38 50 32L62 13Q66 8 72 8Z');

  const strap = path('M68 20Q69 12 77 12H123Q131 12 132 20L138 70H62Z') + path('M62 130H138L132 180Q131 188 123 188H77Q69 188 68 180Z');

  const suit = rect(12, 58, 176, 120, 20);
  const corners = mirror(path('M12 88V78Q12 58 32 58H42C42 76 30 88 12 88Z') + path('M12 148V158Q12 178 32 178H42C42 160 30 148 12 148Z'));

  const bell = path('M100 28C136 28 150 56 151 88C152 116 158 128 172 142Q180 156 164 158H36Q20 156 28 142C42 128 48 116 49 88C50 56 64 28 100 28Z');

  Object.assign(OBJECTS, {
    'пальто': { emoji: '🧥', bg: 'square', top: '#BFE4FF', color: '#86C6FF', edge: '#4796E6', back: 'На осень.', out: coat + mirror(sleeve + lapel) + path('M78 14H122L100 90Z'),
      art: [group('#D98F4E', coat) + path('M78 18H122L100 90Z', '#5E2F14'), mirror(group('#D98F4E', sleeve) + group('#8A4B22', cuff)), group('#8A4B22', mirror(lapel))],
      over: stroke('M100 92V182', '#A8622C', 6) + group('#5E2F14', dot(83, 104, 7) + dot(117, 104, 7) + dot(83, 130, 7) + dot(117, 130, 7)) + stroke('M62 158L80 152M138 158L120 152', '#8A4B22', 8) },
    'носки': { emoji: '🧦', bg: 'circle', top: '#FFEB8F', color: '#FFD23F', edge: '#E0A512', back: 'Тёплые.', out: shift(56, -4, sock + sockCuff) + shift(8, 6, sock + sockCuff),
      art: [...sockArt('#1F84FF', '#FF4E3D').map((m) => shift(56, -4, m)), ...sockArt('#62AEFF', '#FF4E3D').map((m) => shift(8, 6, m))],
      over: shift(8, 6, stroke('M66 66H112M66 84H112', '#FFF3A6', 7)) },
    'шляпа': { emoji: '👒', bg: 'hex', top: '#BFE4FF', color: '#86C6FF', edge: '#4796E6', back: 'От солнца.', out: brim + crownHat + hatTails + hatBow,
      art: [group('#DDB277', brim), group('#EBC792', crownHat) + group(LEAF_D, ribbon), group(LEAF_D, hatTails), group(LEAF, hatBow) + rect(119, 104, 22, 28, 9, LEAF_D)],
      over: stroke('M26 136C36 146 52 151 70 153', '#B98A4E', 6) },
    'очки': { emoji: '🕶️', bg: 'circle', top: '#FFEB8F', color: '#FFD23F', edge: '#E0A512', back: 'На носу.', out: frame + bridge,
      art: [group('#FF4E3D', frame + bridge)], over: group('#20365C', lens) + stroke('M38 98L54 80M136 98L152 80', '#62AEFF', 8) },
    'ботинок': { emoji: '👞', bg: 'clover', top: '#D2F7B4', color: '#A2E57F', edge: '#62BE53', back: 'Крепкий.', out: boot + sole + bootTop,
      art: [group('#B5652B', boot), group('#20365C', sole), group('#8A4B22', bootTop)], over: stroke('M92 58L116 62M86 78L110 87M70 94L90 109', '#FFDFA6', 8) },
    'книга': { emoji: '📖', bg: 'hex', top: '#D2F7B4', color: '#A2E57F', edge: '#62BE53', back: 'Интересная.', out: cover + mirror(page),
      art: [group('#FF4E3D', cover), group('#FFE9CB', mirror(page))], over: mirror(stroke('M42 60C56 58 70 60 82 66M42 84C56 82 70 84 82 90M42 108C56 106 70 108 82 114', '#D9B48A', 7)) },
    'закрытая книга': { emoji: '📕', bg: 'hex', top: '#D2F7B4', color: '#A2E57F', edge: '#62BE53', back: 'На вечер.', out: bookCover + bookSpine + bookPages + bookBack,
      art: [group('#D9302B', bookBack), group('#FFE9CB', bookPages) + stroke('M156 70V168M165 62V160', '#D9B48A', 4) + stroke('M52 38L150 55M62 30L158 47', '#D9B48A', 4), group('#FF4E3D', bookCover) + group('#7A1420', bookSpine)],
      over: path('M66 82L126 92V116L66 106Z', '#FFD98A') },
    'телефон': { emoji: '📱', bg: 'clover', top: '#FFF0B8', color: '#FFDD7A', edge: '#E3AE35', back: 'На связи.', turn: 12, out: phone,
      art: [group('#20365C', phone)], over: rect(60, 32, 80, 128, 8, '#62AEFF') + icons + rect(86, 18, 28, 6, 3, '#8398BC') + dot(100, 174, 7, '#8398BC') },
    'карандаш': { emoji: '✏️', bg: 'circle', top: '#BFE4FF', color: '#86C6FF', edge: '#4796E6', back: 'Простой.', turn: 40, out: pencil + wood + eraser + band,
      art: [group('#FFDFA6', wood) + path('M85 171H115L107 190Q100 202 93 190Z', '#20365C'), group('#F5487F', eraser), group('#FFC021', pencil), group('#8398BC', band)],
      over: stroke('M90 64V132M110 64V132', '#E8960A', 6) },
    'скрепка': { emoji: '📎', bg: 'square', top: '#FFF0B8', color: '#FFDD7A', edge: '#E3AE35', back: 'Держит.', turn: 32, out: path(clip.replace('V72', 'V46Z')) + rect(50, 10, 100, 178, 48),
      art: [stroke(clip, '#1F84FF', 16)] },
    'ложка': { emoji: '🥄', bg: 'scallop', top: '#FFE3EC', color: '#FFB9CE', edge: '#EE86A8', back: 'Для супа.', turn: 43, out: bowl,
      art: [group('#A3B6D8', bowl)], over: group('#7389B5', hollow) + path('M121 34C126 42 129 50 129 57C129 74 115 84 100 84C90 84 81 80 76 73C100 78 120 64 121 34Z', '#93A8CB') + stroke('M100 160V192', '#D5DAE6', 8) },
    'кольцо': { emoji: '💍', bg: 'circle', top: '#FFE3EC', color: '#FFB9CE', edge: '#EE86A8', back: 'На память.', out: dot(100, 129, 62) + moved(4, stone),
      art: [ring(100, 129, 51, '#FFC021', 21), moved(4, group('#62AEFF', stone))], over: moved(4, path('M78 40H122L100 84Z', '#CFE6FF') + stroke('M56 39H144M78 39L89 15M122 39L111 15', '#1F84FF', 6)) },
    'часы': { emoji: '⌚', bg: 'hex', top: '#FFF0B8', color: '#FFDD7A', edge: '#E3AE35', back: 'Не спешат.', turn: 14, out: strap + dot(100, 100, 56) + rect(146, 90, 20, 20, 6),
      art: [group('#EE2C52', strap), group('#FFC021', rect(146, 90, 20, 20, 6) + dot(100, 100, 55))],
      over: dot(100, 100, 42, '#FFF6E6') + stroke('M100 74V100L118 110', '#20365C', 9) + group('#8398BC', dot(100, 66, 4) + dot(100, 134, 4) + dot(66, 100, 4) + dot(134, 100, 4)) },
    'чемодан': { emoji: '🧳', bg: 'scallop', top: '#BFE4FF', color: '#86C6FF', edge: '#4796E6', back: 'В дорогу.', out: suit + rect(62, 20, 76, 60, 20),
      art: [stroke('M72 64V42Q72 30 84 30H116Q128 30 128 42V64', '#20365C', 14), group('#C9743A', suit) + group('#8A4B22', corners)],
      over: group('#FFC021', rect(54, 58, 16, 120, 0) + rect(130, 58, 16, 120, 0)) },
    'колокол': { emoji: '🔔', bg: 'circle', top: '#E4DAFF', color: '#C6B2FF', edge: '#9478EA', back: 'Дзинь.', turn: 14, out: shift(9, 4, bell + dot(100, 164, 19) + dot(100, 24, 16)),
      art: [dot(100, 164, 19, '#E8960A') + ring(100, 26, 11, '#E8960A', 10), group('#FFC021', bell)].map((m) => shift(9, 4, m)), over: shift(9, 4, stroke('M50 128H150', '#E8960A', 8) + stroke('M72 82C73 66 78 56 88 50', '#FFF3A6', 9)) },
  });
})();

/* ---------- hobbies and home ----------
   Hobby and home batch: 13 objects. */
(() => {
  const { mirror, rect, dot, group, eye, moved, ring } = STICKER_KIT;
  const turn = (deg, x, y, m) => '<g transform="rotate(' + deg + ' ' + x + ' ' + y + ')">' + m + '</g>';

  // Purse: a round pouch under a gold frame with a kiss lock.
  const pouch = path('M42 74H158C174 92 190 118 190 142C190 172 164 184 100 184S10 172 10 142C10 118 26 92 42 74Z');
  const clasp = path('M30 88C30 56 60 42 100 42S170 56 170 88Q170 98 160 98H40Q30 98 30 88Z');
  const lock = dot(83, 32, 15) + dot(117, 32, 15);

  // Spool: wooden flanges, a fat winding, a loose end.
  const flanges = rect(30, 14, 124, 32, 13) + rect(30, 154, 124, 32, 13);
  const winding = path('M46 40H138C146 60 146 140 138 160H46C38 140 38 60 46 40Z');

  // Hammer, upright, tilted by turn.
  const handle = path('M80 60H106L110 163Q110 178 93 178T76 163Z');
  const hammer = path('M22 22Q22 12 32 12H46Q56 12 56 22V26H112C146 24 168 40 178 72Q179 82 170 78C156 58 138 54 116 66H56V80Q56 90 46 90H32Q22 90 22 80Z');

  // Microscope: the tube leans to the right, the arm bows out behind it.
  const lean = (m) => turn(24, 92, 80, m);
  const tube = rect(74, 34, 36, 72, 9), eyepiece = rect(80, 10, 24, 34, 8), lens = rect(82, 98, 20, 28, 7);
  const armOut = path('M96 50C172 44 208 136 146 180H100V150H120C150 130 140 92 100 88Z');

  // Telescope: points up to the left, stands on a tripod.
  const aim = (m) => turn(27, 100, 84, m);
  const scopeWide = rect(20, 52, 92, 58, 10), scopeThin = rect(100, 61, 66, 40, 8);
  const scopeEnds = rect(12, 46, 24, 70, 9) + rect(158, 67, 28, 28, 8);

  // Palette: a kidney with a thumb hole.
  const board = 'M104 24C154 24 190 56 190 98C190 124 172 134 150 132C130 130 122 140 128 154C134 170 124 180 104 180C50 180 10 146 10 102C10 58 52 24 104 24Z';
  const thumb = 'M92 128A15 15 0 1 0 92 158A15 15 0 1 0 92 128Z';

  // Clapperboard: striped stick raised on a hinge.
  const slate = rect(16, 80, 168, 104, 14);
  const stick = rect(16, 52, 168, 32, 8);
  const bands = (y, dx) => [34, 82, 130].map((x) => path('M' + (x + dx) + ' ' + y + 'H' + (x + 24 + dx) + 'L' + (x + 24 - dx) + ' ' + (y + 32) + 'H' + (x - dx) + 'Z', '#FFF0DC')).join('');
  const lift = (m) => turn(-15, 24, 80, m);

  // Violin, upright, tilted by turn, the bow beside it.
  const fiddle = path('M88 72C62 68 42 80 44 100C45 113 60 116 60 126C60 136 36 138 36 160C36 182 58 192 88 192S140 182 140 160C140 138 116 136 116 126C116 116 131 113 132 100C134 80 114 68 88 72Z');

  const ball = dot(100, 100, 86);
  const penta = (x, y, r, a) => path(Array.from({ length: 5 }, (_, i) => { const t = (a + i * 72) * Math.PI / 180; return (i ? 'L' : 'M') + (x + r * Math.cos(t)).toFixed(1) + ' ' + (y + r * Math.sin(t)).toFixed(1); }).join('') + 'Z');
  const around = (f) => [-90, -18, 54, 126, 198].map(f).join('');
  const polar = (a, r) => { const t = a * Math.PI / 180; return (100 + r * Math.cos(t)).toFixed(1) + ' ' + (100 + r * Math.sin(t)).toFixed(1); };
  const edgePatch = (a) => path('M' + polar(a - 19, 85) + 'A85 85 0 0 1 ' + polar(a + 19, 85) + 'L' + polar(a + 12, 64) + 'L' + polar(a - 12, 64) + 'Z');

  // Chair from the front: back with slats, cushion, legs.
  const backPosts = '<path fill-rule="evenodd" d="M44 20Q44 10 54 10H146Q156 10 156 20V104H44ZM64 42H88V104H64ZM112 42H136V104H112Z"/>';
  const legs = path('M36 110H60L56 181Q55 190 45 190T34 180Z') + path('M164 110H140L144 181Q145 190 155 190T166 180Z');
  const seat = path('M46 88H154Q162 88 165 95L175 112Q180 128 164 128H36Q20 128 25 112L35 95Q38 88 46 88Z');

  // City: three towers of different height and top.
  const towerL = rect(14, 84, 62, 102, 8), towerR = rect(122, 62, 64, 124, 8);
  const towerM = path('M62 60Q62 52 70 52H76V40Q76 32 84 32H116Q124 32 124 40V52H130Q138 52 138 60V186H62Z');
  const panes = (xs, ys, fill) => xs.map((x) => ys.map((y) => rect(x, y, 13, 16, 4, fill)).join('')).join('');

  Object.assign(OBJECTS, {
    'кошелёк': { emoji: '👛', bg: 'circle', top: '#D2F7B4', color: '#A2E57F', edge: '#62BE53', back: 'Звенит.', out: pouch + clasp + lock,
      art: [group('#F5487F', pouch), group('#FFC021', lock), group('#FFC021', clasp) + path('M43 100V88C46 66 70 56 100 56S154 66 157 88V100Z', '#F5487F')],
      over: stroke('M62 120C58 130 56 140 58 150M100 120V154M138 120C142 130 144 140 142 150', '#C9265C', 7) },
    'нитки': { emoji: '🧵', bg: 'clover', top: '#FFF0B8', color: '#FFDD7A', edge: '#E3AE35', back: 'Не путать.', out: flanges + winding + path('M130 120C160 110 196 130 186 184H172C172 150 160 146 130 150Z'),
      art: [stroke('M134 134C166 128 180 146 176 178', '#1F84FF', 9), group('#FFB765', flanges), group('#1F84FF', winding)],
      over: stroke('M50 78L134 62M48 102L136 86M48 126L136 110M50 148L134 134', '#8CC2FF', 7) },
    'компас': { emoji: '🧭', bg: 'hex', top: '#E4DAFF', color: '#C6B2FF', edge: '#9478EA', back: 'Север там.', out: dot(100, 112, 78) + dot(100, 26, 20),
      art: [ring(100, 28, 13, '#E8960A', 10), dot(100, 112, 78, '#FFC021'), dot(100, 112, 57, '#FFF0DC')],
      over: stroke('M100 63V69M100 155V161M51 112H57M143 112H149', '#E8960A', 7) + turn(38, 100, 112, path('M100 66L116 112H84Z', '#FF4E3D') + path('M100 158L116 112H84Z', '#1F84FF')) + dot(100, 112, 7, '#20365C') },
    'молоток': { emoji: '🔨', bg: 'square', top: '#FFF0B8', color: '#FFDD7A', edge: '#E3AE35', back: 'Тук-тук.', turn: 32, out: moved(26, handle + hammer),
      art: [moved(26, group('#C46A2B', handle)), moved(26, group('#8398BC', hammer))] },
    'микроскоп': { emoji: '🔬', bg: 'circle', top: '#FFEB8F', color: '#FFD23F', edge: '#E0A512', back: 'Видит малое.', out: armOut + lean(tube + eyepiece + lens) + rect(28, 160, 144, 26, 12) + rect(38, 130, 112, 16, 8),
      art: [rect(38, 130, 112, 16, 8, '#20365C'), stroke('M106 64C164 66 176 132 136 166', '#1F84FF', 22), rect(28, 160, 144, 26, 12, '#1F84FF'), lean(group('#20365C', eyepiece + lens)), lean(group('#B4C4DE', tube))] },
    'телескоп': { emoji: '🔭', bg: 'scallop', top: '#D2F7B4', color: '#A2E57F', edge: '#62BE53', back: 'Видит далёкое.', out: aim(scopeWide + scopeThin + scopeEnds) + path('M90 90H114L158 178Q156 192 144 188L100 192L56 188Q44 190 46 178Z'),
      art: [stroke('M102 104L56 180M102 104V184M102 104L148 180', '#20365C', 13), aim(group('#A04DF5', scopeThin)), aim(group('#A04DF5', scopeWide)), aim(group('#FFC021', scopeEnds))] },
    'палитра': { emoji: '🎨', bg: 'square', top: '#BFE4FF', color: '#86C6FF', edge: '#4796E6', back: 'Все цвета.', out: path(board),
      art: ['<path fill="#E0A060" fill-rule="evenodd" d="' + board + thumb + '"/>'],
      over: dot(46, 104, 17, '#FF4E3D') + dot(74, 64, 17, '#FFD21F') + dot(118, 54, 17, '#35C162') + dot(158, 84, 17, '#1F84FF') + dot(52, 143, 15, '#A04DF5') },
    'хлопушка': { emoji: '🎬', bg: 'circle', top: '#FFEB8F', color: '#FFD23F', edge: '#E0A512', back: 'Мотор!', out: slate + lift(stick) + path('M20 70L150 44V90H20Z'),
      art: [group('#20365C', slate), lift(group('#20365C', stick) + bands(52, 8))], over: bands(84, -8) + stroke('M36 136H164M36 162H98M126 162H164', '#8398BC', 7) },
    'скрипка': { emoji: '🎻', bg: 'hex', top: '#BFE4FF', color: '#86C6FF', edge: '#4796E6', back: 'Поёт.', turn: 36, out: fiddle + rect(78, 6, 20, 90, 8) + rect(66, 18, 44, 24, 8) + rect(144, 40, 28, 129, 10),
      art: [stroke('M151 50V154', '#FFC98A', 7) + stroke('M163 48V161', '#8A4B22', 10) + rect(147, 139, 20, 20, 5, '#20365C'), stroke('M70 30H106', '#8A4B22', 9), group('#E8741E', fiddle), rect(80, 8, 16, 112, 8, '#20365C')],
      over: stroke('M62 138C55 146 67 155 60 165M114 138C121 146 109 155 116 165', '#8A4B22', 7) + path('M76 154H100L95 183H81Z', '#20365C') + stroke('M88 48V152', '#FFE3C2', 6) },
    'мяч': { emoji: '⚽', bg: 'circle', top: '#D2F7B4', color: '#A2E57F', edge: '#62BE53', back: 'Гол!', out: ball,
      art: [group('#DCE5F4', ball) + group('#20365C', penta(100, 100, 30, -90) + around(edgePatch))],
      over: stroke(around((a) => 'M' + polar(a, 30) + 'L' + polar(a, 64)), '#8398BC', 6) },
    'дверь': { emoji: '🚪', bg: 'clover', top: '#D2F7B4', color: '#A2E57F', edge: '#62BE53', back: 'Входите.', out: rect(40, 10, 120, 172, 12) + rect(28, 170, 144, 20, 8),
      art: [rect(40, 10, 120, 172, 12, '#FFDFA6'), rect(56, 26, 88, 152, 6, '#A65A2A'), rect(28, 170, 144, 20, 8, '#8398BC')],
      over: group('#7A3F1A', rect(70, 42, 60, 44, 6) + rect(70, 116, 60, 40, 6)) + dot(130, 101, 8, '#FFC021') },
    'стул': { emoji: '🪑', bg: 'hex', top: '#BFE4FF', color: '#86C6FF', edge: '#4796E6', back: 'Присядьте.', out: backPosts + rect(44, 10, 112, 94, 10) + legs + seat,
      art: [group('#C46A2B', backPosts), group('#C46A2B', legs), group('#FF4E3D', seat)] },
    'город': { emoji: '🏙️', bg: 'scallop', top: '#FFE3EC', color: '#FFB9CE', edge: '#EE86A8', back: 'Не спит.', out: towerL + towerM + towerR + rect(94, 8, 12, 40, 6),
      art: [stroke('M100 16V40', '#20365C', 9), group('#1F84FF', towerM), group('#FF8A24', towerL), group('#A04DF5', towerR)],
      over: panes([28, 49], [100, 126, 152], '#FFE07A') + panes([138, 159], [78, 104, 130, 156], '#FFE07A') + panes([83, 104], [58, 84, 110, 136], '#CFE6FF') },
  });
})();

/* ---------- transport and sky ----------
   Transport and sky: taxi, bus, train, tram, steam engine, plane, ship, sailboat, moon, sun, star, cloud. */
(() => {
  const { mirror, rect, dot, group, eye, moved, ring } = STICKER_KIT;
  const GLASS = '#CFE6FF', DARK = '#20365C', HUB = '#D5DAE6';
  const wheel = (x, y, r) => dot(x, y, r);
  // polygon with soft corners: k is the length cut from each side of a corner
  const soft = (pts, k) => {
    const n = pts.length, f = (v) => v.toFixed(1);
    const toward = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return f(a[0] + (b[0] - a[0]) * k / l) + ' ' + f(a[1] + (b[1] - a[1]) * k / l); };
    return path(pts.map((p, i) => (i ? 'L' : 'M') + toward(p, pts[(i + n - 1) % n]) + 'Q' + f(p[0]) + ' ' + f(p[1]) + ' ' + toward(p, pts[(i + 1) % n])).join('') + 'Z');
  };
  const polar = (cx, cy, r, deg) => [cx + r * Math.sin(deg * Math.PI / 180), cy - r * Math.cos(deg * Math.PI / 180)];
  // separate blunt rays around a disc, unlike the touching petals of the sunflower
  const rays = (cx, cy, n, r1, r2, half) => Array.from({ length: n }, (_, i) => {
    const a = 360 / n * i;
    return '<g transform="rotate(' + a + ' ' + cx + ' ' + cy + ')">' + soft([[cx - half, cy - r1], [cx, cy - r2], [cx + half, cy - r1]], 7) + '</g>';
  }).join('');

  // Taxi: the pilot car in yellow, with a roof lamp and checkers.
  const carBody = path('M10 126C10 108 24 102 44 98L62 64Q68 52 82 52H128Q140 52 147 62L166 96C184 100 190 110 190 126V138Q190 150 178 150H22Q10 150 10 138Z');
  const carWheels = wheel(54, 148, 22) + wheel(146, 148, 22);
  const lamp = path('M84 58L88 36Q89 30 95 30H117Q123 30 124 36L128 58Z');
  const checkers = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => rect(56 + i * 11, i % 2 ? 113 : 102, 11, 11, 0)).join('');

  // Bus: one long box, a glass door in front, a row of windows.
  const busBody = path('M30 44H172Q190 44 190 62V138Q190 150 178 150H22Q10 150 10 138V92L14 60Q16 44 30 44Z');
  const busWheels = wheel(76, 150, 20) + wheel(150, 150, 20);

  // Train: a long pointed nose, a second car behind it, a rail.
  const nose = path('M8 138C14 112 48 60 100 60H134V152H22Q6 152 8 138Z');
  const car2 = path('M142 60H184Q192 60 192 68V144Q192 152 184 152H142Z');
  const rail = rect(8, 160, 184, 13, 6.5);

  // Tram: runs on a rail, a pole leans back to a short wire. Without the rail it hangs like a cable car.
  const tramWheels = dot(56, 156, 15) + dot(144, 156, 15);
  const tramRail = rect(8, 172, 184, 12, 6);
  const tramBody = path('M34 70H166Q180 70 182 84L186 122V142Q186 154 174 154H26Q14 154 14 142V122L18 84Q20 70 34 70Z');
  const tramRoof = rect(34, 56, 132, 24, 10);
  const wire = rect(40, 11, 120, 10, 5);

  // Steam engine: funnel, boiler, cab, red wheels, a puff of steam.
  const boiler = rect(24, 80, 104, 54, 22);
  const funnel = path('M46 92V68L37 54Q34 44 44 44H74Q84 44 81 54L72 68V92Z');
  const cab = rect(114, 54, 66, 84, 6);
  const cabRoof = rect(104, 40, 86, 20, 10);
  const plow = path('M34 126L10 154Q6 166 16 166H46V126Z');
  const engWheels = wheel(66, 156, 19) + wheel(108, 156, 19) + wheel(154, 149, 27);
  const steam = dot(64, 27, 15) + dot(88, 22, 13);

  // Plane: pale body, red wings and fin.
  const fuselage = path('M8 104C12 88 32 80 58 80H146C168 80 188 86 188 95C188 108 158 128 116 128H50C24 128 5 120 8 104Z');
  const fin = path('M140 86L158 46Q161 38 170 38H178Q186 38 185 46L178 96Z');
  const wing = path('M70 104H116L160 160Q166 172 154 172H142Q134 172 128 166Z');
  const farWing = path('M72 88L98 50Q102 44 110 44H114Q122 44 119 52L108 88Z');
  const planeAt = (m) => '<g transform="translate(1 -9) scale(.97)">' + m + '</g>';

  // Ship: a liner with two funnels.
  const hull = path('M10 100Q7 90 18 91C44 95 60 104 84 104H182Q192 104 190 114L180 158Q176 172 162 172H58Q44 172 36 160C24 144 14 122 8 100Z');
  const deck = path('M56 110V84Q56 76 64 76H158Q166 76 166 84V110Z');
  const pipes = path('M68 82L72 34H100L98 82Z') + path('M114 82L118 34H146L144 82Z');

  // Sailboat: a big sail behind the mast, a small one in front.
  const mainSail = path('M108 20Q108 8 116 18C146 48 170 84 178 118Q180 128 170 128H116Q108 128 108 120Z');
  const jib = path('M92 42Q92 32 85 40C60 64 38 92 26 116Q20 128 32 128H84Q92 128 92 120Z');
  const boat = path('M20 142H180Q192 142 187 153C178 176 164 186 146 186H58C40 186 24 174 13 153Q8 142 20 142Z');
  const mast = rect(94, 14, 12, 136, 6);

  const crescent = path('M102 16Q116 12 104 25C54 82 106 156 172 132Q184 128 177 139C160 166 134 184 102 184C54 184 18 148 18 102C18 58 54 22 102 16Z');
  const star = soft(Array.from({ length: 10 }, (_, i) => polar(100, 106, i % 2 ? 50 : 98, 36 * i)), 16);
  const cloud = path('M48 182C24 182 8 166 8 146C8 126 24 112 42 112C46 86 66 74 88 74C112 74 130 88 136 108C164 104 188 120 188 146C188 168 172 182 150 182Z');

  Object.assign(OBJECTS, {
    'такси': { emoji: '🚕', bg: 'scallop', top: '#BFE4FF', color: '#86C6FF', edge: '#4796E6', back: 'Подано.', out: moved(-1, carBody + carWheels + lamp),
      art: [group('#FF8A24', lamp), group('#FFC21A', carBody), group(DARK, carWheels)].map((m) => moved(-1, m)),
      over: moved(-1, group(GLASS, path('M66 94L78 72Q81 67 87 67H98V94Z') + path('M108 67H124Q131 67 135 73L148 94H108Z')) + group(DARK, checkers) + group(HUB, dot(54, 148, 9) + dot(146, 148, 9)) + rect(12, 112, 14, 12, 6, '#FFF3A6')) },
    'автобус': { emoji: '🚌', bg: 'square', top: '#BFE4FF', color: '#86C6FF', edge: '#4796E6', back: 'До остановки.', out: moved(-7, busBody + busWheels),
      art: [group('#FF8A24', busBody), group(DARK, busWheels)].map((m) => moved(-7, m)),
      over: moved(-7, group(GLASS, rect(28, 60, 26, 78, 7) + rect(62, 60, 34, 36, 7) + rect(104, 60, 34, 36, 7) + rect(146, 60, 34, 36, 7)) + stroke('M41 64V134', '#FF8A24', 6) + stroke('M66 112H186', '#FFF0DC', 8) + group(HUB, dot(76, 150, 8) + dot(150, 150, 8))) },
    'поезд': { emoji: '🚆', bg: 'hex', top: '#FFEB8F', color: '#FFD23F', edge: '#E0A512', back: 'По расписанию.', out: moved(-16, nose + car2 + rail + rect(120, 80, 40, 60, 0)),
      art: [group(DARK, rail + rect(126, 84, 24, 56, 0)), group('#1F84FF', nose + car2)].map((m) => moved(-16, m)),
      over: moved(-16, path('M42 98C54 84 66 77 78 75V98Q78 104 72 104H44Q38 104 42 98Z', DARK) + group(GLASS, rect(90, 76, 32, 28, 7) + rect(152, 76, 30, 28, 7)) + stroke('M24 126H126M150 126H184', '#FFC21A', 9)) },
    'трамвай': { emoji: '🚋', bg: 'circle', top: '#D2F7B4', color: '#A2E57F', edge: '#62BE53', back: 'Звенит.', out: wire + path('M78 14H140V70H78Z') + tramRoof + tramBody + tramWheels + tramRail + rect(20, 140, 160, 40, 6),
      art: [stroke('M45 16H155', DARK, 10) + stroke('M88 58L128 18', DARK, 9), group(DARK, tramRoof + tramWheels + tramRail), group('#FF4E3D', tramBody)],
      over: group(GLASS, rect(30, 84, 24, 32, 6) + rect(98, 84, 32, 32, 6) + rect(138, 84, 32, 32, 6)) + rect(62, 84, 28, 62, 6, '#FFE07A') + stroke('M102 132H170M30 132H52', '#FFE07A', 9) },
    'паровоз': { emoji: '🚂', bg: 'clover', top: '#FFF0B8', color: '#FFDD7A', edge: '#E3AE35', back: 'Ту-ту.', out: boiler + funnel + cab + cabRoof + plow + engWheels + steam + rect(70, 40, 50, 50, 0),
      art: [group('#CBD9EE', steam), group(DARK, funnel), group(LEAF_D, boiler + cab), group('#FF4E3D', cabRoof + plow), group('#FF4E3D', engWheels)],
      over: rect(130, 70, 34, 30, 6, GLASS) + stroke('M50 86V128M92 86V128', '#FFC21A', 7) + group('#FFE07A', dot(66, 156, 7) + dot(108, 156, 7) + dot(154, 149, 9)) },
    'самолёт': { emoji: '✈️', bg: 'circle', top: '#BFE4FF', color: '#86C6FF', edge: '#4796E6', back: 'Набирает высоту.', turn: 10, out: planeAt(fuselage + fin + wing + farWing),
      art: [group('#D93A2C', farWing), group('#FF4E3D', fin), group('#D3E0F4', fuselage), group('#FF4E3D', wing)].map(planeAt),
      over: planeAt(group('#1F84FF', path('M26 98Q32 88 46 87V98Q46 102 42 102H29Q23 102 26 98Z') + dot(68, 95, 6.5) + dot(90, 95, 6.5) + dot(112, 95, 6.5) + dot(134, 95, 6.5))) },
    'корабль': { emoji: '🚢', bg: 'hex', top: '#FFEB8F', color: '#FFD23F', edge: '#E0A512', back: 'Дальнего плавания.', out: hull + deck + pipes,
      art: [group('#FF8A24', pipes), group('#FFE3C2', deck), group('#1F5FC4', hull)],
      over: stroke('M75 44H96M121 44H142', DARK, 12) + group('#1F84FF', dot(78, 90, 7) + dot(100, 90, 7) + dot(122, 90, 7) + dot(144, 90, 7)) + stroke('M46 154H172', '#FF4E3D', 11) },
    'парусник': { emoji: '⛵', bg: 'circle', top: '#D2F7B4', color: '#A2E57F', edge: '#62BE53', back: 'Попутный ветер.', out: mainSail + jib + boat + mast,
      art: [group(DARK, mast), group('#FF4E3D', mainSail) + group('#FFC21A', jib), group('#8A4B22', boat)], over: stroke('M34 158H166', '#FFDFA6', 7) },
    'луна': { emoji: '🌙', bg: 'square', top: '#D9DBFF', color: '#A9ADFF', edge: '#6F74E8', back: 'Не спит.', out: crescent,
      art: [group('#FFE07A', crescent)], over: group('#F2BE3A', dot(45, 100, 9) + dot(80, 151, 11)) },
    'солнце': { emoji: '☀️', bg: 'hex', top: '#BFE4FF', color: '#86C6FF', edge: '#4796E6', back: 'Встаёт рано.', out: dot(100, 100, 50) + rays(100, 100, 8, 57, 94, 20),
      art: [group('#FF8A24', rays(100, 100, 8, 57, 94, 20)), group('#FFC21A', dot(100, 100, 48))] },
    'звезда': { emoji: '⭐', bg: 'circle', top: '#E4DAFF', color: '#C6B2FF', edge: '#9478EA', back: 'Загадайте.', out: star, art: [group('#FFC21A', star)] },
    'облако': { emoji: '⛅', bg: 'scallop', top: '#FFE3EC', color: '#FFB9CE', edge: '#EE86A8', back: 'Проплывает.', out: cloud + dot(134, 68, 38) + rays(134, 68, 9, 34, 59, 15),
      art: [group('#FF8A24', rays(134, 68, 9, 34, 59, 15)), group('#FFC21A', dot(134, 68, 36)), group('#BBD6F8', cloud)] },
  });
})();

/* ---------- hands ----------
   Rock, scissors, paper: front view, one yellow of no particular person, fingers told apart by seams. */
(() => {
  const { rect, group } = STICKER_KIT;
  const SKIN = '#FFC93C', SEAM = '#D88712';
  const finger = (x, y, h, w, deg) => '<rect x="' + (x - w / 2) + '" y="' + (y - h) + '" width="' + w + '" height="' + (h + w / 2) + '" rx="' + w / 2 + '"' + (deg ? ' transform="rotate(' + deg + ' ' + x + ' ' + y + ')"' : '') + '/>';
  const fist = path('M24 66H176V118C176 160 148 186 104 186H92C50 186 24 158 24 118Z');
  const knuckles = rect(20, 30, 42, 74, 20) + rect(60, 22, 42, 82, 20) + rect(100, 20, 42, 84, 20) + rect(139, 28, 41, 76, 20);
  const thumb = path('M178 98C180 132 156 142 128 138L104 148C92 153 80 146 78 136C76 126 82 119 92 115L112 106C96 106 80 104 80 94Q80 84 92 84H156C170 84 177 88 178 98Z');
  const vUp = finger(82, 104, 88, 33, -14) + finger(122, 104, 90, 33, 15);
  const vFist = path('M44 104Q44 92 58 92H146Q160 92 160 108V126C160 164 138 188 104 188H94C62 188 44 166 44 134Z');
  const vFold = rect(38, 84, 34, 56, 16) + rect(68, 90, 34, 50, 16);
  const vThumb = path('M158 116C162 142 146 156 122 154C106 162 78 158 74 146C70 132 84 126 98 126C108 118 120 108 136 104C150 100 156 106 158 116Z');
  const palm = path('M36 96H136V124L158 100Q172 88 184 98Q194 110 182 124L150 160C138 178 118 188 92 188C54 188 36 164 36 132Z');
  const spread = finger(50, 112, 70, 27, -10) + finger(77, 104, 88, 28, -3) + finger(105, 104, 86, 28, 4) + finger(129, 112, 72, 26, 12);
  Object.assign(OBJECTS, {
    'камень': { emoji: '✊', bg: 'circle', top: '#BFE4FF', color: '#86C6FF', edge: '#4796E6', back: 'Бьёт ножницы.', out: fist + knuckles,
      art: [group(SKIN, fist), group(SKIN, knuckles), group(SKIN, thumb)], over: stroke('M61 50V82M101 44V78M140 48V78', SEAM, 6) },
    'ножницы': { emoji: '✌️', bg: 'circle', top: '#BFE4FF', color: '#86C6FF', edge: '#4796E6', back: 'Бьют бумагу.', out: vUp + vFist + vFold,
      art: [group(SKIN, vUp), group(SKIN, vFist), group(SKIN, vFold), group(SKIN, vThumb)], over: stroke('M70 100V120', SEAM, 6) },
    'бумага': { emoji: '✋', bg: 'circle', top: '#BFE4FF', color: '#86C6FF', edge: '#4796E6', back: 'Бьёт камень.', out: spread + palm,
      art: [group(SKIN, spread + palm)], over: stroke('M134 124C118 134 110 150 114 168', SEAM, 6) },
  });
})();

/* ---------- flowers without an emoji ----------
   Told apart by shape, not only by color: bells, toothed petals, a trumpet, a ball of fluff. */
(() => {
  const { mirror, rect, dot, group, oval, put, around, trail, line, soft, fit, on } = STICKER_KIT;
  const blade = (l, w) => path('M0 0C' + -w * 1.33 + ' ' + -l * 0.22 + ' ' + -w * 1.33 + ' ' + -l * 0.68 + ' 0 ' + -l + 'C' + w * 1.33 + ' ' + -l * 0.68 + ' ' + w * 1.33 + ' ' + -l * 0.22 + ' 0 0Z');
  const lilyBell = path('M0 -17C14 -17 17 -5 18 6C19 12 23 14 23 18C18 24 12 16 7 20C3 24 -3 24 -7 20C-12 16 -18 24 -23 18C-23 14 -19 12 -18 6C-17 -5 -14 -17 0 -17Z');
  const lilyBells = put(66, 58, 8, lilyBell) + put(134, 74, -8, lilyBell) + put(62, 106, 6, lilyBell) + put(134, 124, -6, lilyBell);
  const lilyLeaves = put(98, 190, -20, blade(172, 40)) + put(102, 190, 18, blade(178, 44));
  const cornPetal = (c) => soft('M-5 -14C-8 -44 -22 -62 -25 -80L-11 -72L0 -90L11 -72L25 -80C22 -62 8 -44 5 -14Z', 4, c);
  const corn = (c) => around(7, 100, 78, cornPetal(c), 0.76);
  const cornLeaves = put(101, 186, -52, blade(62, 10)) + put(99, 176, 50, blade(62, 10));
  const popBack = oval(62, 74, 46, 42, -10) + oval(138, 74, 46, 42, 10), popTop = oval(100, 48, 48, 38), popLow = oval(100, 108, 54, 36);
  const popLeaf = put(100, 188, 58, blade(66, 14)) + put(100, 188, -58, blade(66, 14));
  const irisUp = path('M100 96C62 94 54 50 76 16C86 26 94 24 100 12C106 24 114 26 124 16C146 50 138 94 100 96Z');
  const irisSide = mirror(path('M100 76C70 64 32 74 14 106C8 124 24 138 42 130C68 122 86 108 100 76Z')), irisLow = path('M100 78C80 94 70 120 82 142Q100 160 118 142C130 120 120 94 100 78Z');
  const irisLeaves = put(98, 190, -34, blade(84, 12)) + put(102, 190, 34, blade(84, 12));
  const narPetal = path('M0 0C-30 -18 -32 -52 0 -78C32 -52 30 -18 0 0Z');
  const narRing = around(10, 100, 82, dot(0, -25, 10)) + dot(100, 82, 27);
  const danLeaf = mirror(soft('M97 186C80 188 72 182 66 172L56 178L52 162L38 164L40 148L26 144C46 134 66 138 78 150C90 160 96 172 97 186Z', 3, LEAF));
  const bloom = (c) => soft('M0 -28C17 -28 21 -13 23 4C25 15 30 20 36 27L19 25L9 38L0 26L-9 38L-19 25L-36 27C-30 20 -25 15 -23 4C-21 -13 -17 -28 0 -28Z', 3, c);
  const bells = (c) => put(130, 76, -12, bloom(c), 1.3) + put(52, 96, 12, bloom(c), 1.05);
  const chamo = (from) => around(11, 100, 100, oval(0, -58, 14, 30), 1, from);
  const panTop = oval(64, 62, 46, 44, -14) + oval(136, 62, 46, 44, 14), panSide = oval(50, 112, 42, 36, 10) + oval(150, 112, 42, 36, -10), panLow = path('M100 98C126 92 154 112 152 142C150 172 122 188 100 180C78 188 50 172 48 142C46 112 74 92 100 98Z');
  const LILAC = [[100, 32], [80, 58], [122, 60], [62, 90], [101, 88], [140, 92], [74, 122], [114, 120], [144, 126], [50, 124]];
  const floret = around(4, 0, 0, dot(0, -11, 11.5), 1, 45), some = (k) => LILAC.filter((_, i) => i % 2 === k).map(([x, y]) => put(x, y, 0, floret)).join('');
  const lilLeaves = mirror(path('M98 178C70 196 28 184 16 144C52 132 88 144 98 178Z'));

  Object.assign(OBJECTS, {
    'ландыш': { from: 'тюльпан', ...on('circle', 'violet'), back: 'Майский.', out: lilyLeaves + lilyBells + rect(90, 24, 20, 160, 10) + trail([98, 34], [82, 30], [70, 32], [64, 46], 8),
      art: [group(LEAF, put(102, 190, 18, blade(178, 44))) + group(LEAF_D, put(98, 190, -20, blade(172, 40))), stroke('M100 186C104 130 104 80 98 30M98 34Q74 30 66 44M102 56Q124 46 134 60M103 84Q74 78 62 92M103 104Q124 96 134 110', '#C4F2A6', 7), group('#F4F7FD', lilyBells)] },
    'василёк': fit({ from: 'подсолнух', ...on('hex', 'yellow'), back: 'Из поля.', out: corn('') + dot(100, 78, 30) + line(100, 100, 100, 184, 7) + cornLeaves,
      art: [stroke('M100 100V184', LEAF_D, 11) + group(LEAF, cornLeaves), corn('#2F6BFF'), group('#6A2BD0', around(6, 100, 78, dot(0, -11, 9)))],
      over: group('#D9B3FF', around(5, 100, 78, dot(0, -12, 4), 1)) }, 0.96, 0, 2),
    'мак': { from: 'тюльпан', ...on('square', 'blue'), back: 'Полевой.', out: popBack + popTop + popLow + line(100, 130, 100, 184, 7) + popLeaf,
      art: [stroke('M100 130V184', LEAF_D, 11) + group(LEAF, popLeaf), group('#E0301F', popTop), group('#F2402E', popBack), group('#FF5542', popLow)],
      over: dot(100, 82, 21, '#20365C') + group('#20365C', around(8, 100, 82, dot(0, -31, 5))) + dot(100, 82, 9, '#A9D86B') },
    'ирис': { from: 'тюльпан', ...on('scallop', 'sand'), back: 'Садовый.', out: irisUp + irisSide + irisLow + line(100, 140, 100, 186, 7) + irisLeaves,
      art: [stroke('M100 140V186', LEAF_D, 11) + group(LEAF, irisLeaves), group('#B78BFF', irisUp), group('#8343EE', irisSide), group('#7433DD', irisLow)],
      over: stroke('M100 100V124M74 92Q58 94 46 104M126 92Q142 94 154 104', '#FFC21A', 9) },
    'нарцисс': { from: 'тюльпан', ...on('clover', 'violet'), back: 'Весенний.', out: around(6, 100, 82, narPetal, 0.92) + line(100, 100, 100, 184, 7) + put(104, 190, 38, blade(80, 12)),
      art: [stroke('M100 100V184', LEAF_D, 11) + group(LEAF, put(104, 190, 38, blade(80, 12))), group('#FFF0A0', around(3, 100, 82, narPetal, 0.92, 60)), group('#FFF6C2', around(3, 100, 82, narPetal, 0.92)), group('#FF9A1F', narRing)],
      over: dot(100, 82, 17, '#D9600F') + stroke('M100 84V76', '#FFE07A', 8) },
    'одуванчик': { from: 'подсолнух', ...on('circle', 'green'), back: 'Подуйте.', out: dot(100, 74, 66) + line(100, 130, 100, 184, 7) + danLeaf,
      art: [stroke('M100 100V184', '#7CCB5A', 11) + danLeaf, dot(100, 74, 64, '#A9C6EE')],
      over: stroke(Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, p = (r) => (100 + r * Math.cos(a)).toFixed(1) + ' ' + (74 + r * Math.sin(a)).toFixed(1); return 'M' + p(20) + 'L' + p(46); }).join(''), '#F6FAFF', 6) + group('#F6FAFF', around(12, 100, 74, dot(0, -50, 9), 1, 30)) + dot(100, 74, 13, '#8A5A2B') },
    'колокольчик': fit({ from: 'тюльпан', ...on('hex', 'sand'), back: 'Луговой.', out: bells('') + trail([86, 188], [96, 130], [96, 60], [84, 24], 7) + trail([90, 60], [96, 28], [120, 20], [132, 42], 7) + trail([92, 90], [80, 52], [58, 48], [52, 70], 7) + put(90, 186, 48, blade(76, 13)) + put(86, 186, -50, blade(62, 12)),
      art: [stroke('M86 188C96 130 98 80 92 54C98 26 122 20 132 42M94 90C84 52 58 46 52 70', LEAF_D, 10) + group(LEAF, put(90, 186, 48, blade(76, 13)) + put(86, 186, -50, blade(62, 12))), bells('#6C5CF0')],
      over: stroke('M126 58L128 96M150 60L146 92M54 82L48 108', '#4A38C8', 6) }, 0.95, 3, -7),
    'ромашка': { from: 'жёлтая ромашка', ...on('square', 'blue'), back: 'Любит.', out: chamo(0) + chamo(16.4) + dot(100, 100, 50),
      art: [group('#A9BEE2', chamo(16.4)), group('#F0F4FC', chamo(0)), dot(100, 100, 31, '#FFC21A')], over: group('#E8960A', dot(92, 94, 4) + dot(108, 96, 4) + dot(99, 110, 4)) },
    'анютины глазки': { from: 'жёлтая ромашка', ...on('circle', 'green'), back: 'Пёстрые.', out: panTop + panSide + panLow,
      art: [group('#7A3BE8', panTop), group('#FFC21A', panSide), group('#FFD23F', panLow)],
      over: group('#4B1C96', path('M92 104C76 92 54 98 44 114C62 122 82 118 92 104Z') + path('M108 104C124 92 146 98 156 114C138 122 118 118 108 104Z') + path('M100 108C84 122 78 142 86 156L100 146L114 156C122 142 116 122 100 108Z')) + dot(100, 103, 9, '#FFF3A6') },
    'сирень': { from: 'гибискус', ...on('scallop', 'yellow'), back: 'Пахнет маем.', out: LILAC.map(([x, y]) => dot(x, y, 24)).join('') + lilLeaves + line(100, 140, 100, 186, 7),
      art: [stroke('M100 140V186', '#8A4B22', 11) + group(LEAF, lilLeaves), group('#A35CF2', some(1)), group('#BF86FF', some(0))], over: group('#FFF0B8', LILAC.map(([x, y]) => dot(x, y, 5)).join('')) },
  });
})();

/* ---------- berries, vegetables, trees without an emoji ---------- */
(() => {
  const { mirror, rect, dot, group, oval, put, around, trail, line, soft, fit, on } = STICKER_KIT;
  const leaf = (x, y, deg, k) => put(x, y, deg, path('M0 0C8 -24 34 -30 60 -20C48 6 22 18 0 0Z'), k);
  const raspBody = path('M100 50C144 40 172 68 164 106C156 146 126 184 100 184C74 184 44 146 36 106C28 68 56 40 100 50Z');
  const RASP = [[62, 76], [100, 72], [138, 76], [46, 102], [81, 100], [119, 100], [154, 102], [64, 128], [100, 128], [136, 128], [82, 154], [118, 154], [100, 174]];
  const CURR = [[82, 74, 20], [122, 84, 20], [80, 114, 19], [118, 124, 18], [88, 150, 16], [112, 164, 14]];
  const currLeaf = soft('M100 62C82 66 60 64 40 52C46 46 46 40 42 32C54 32 62 34 70 38C72 26 84 16 100 12C116 16 128 26 130 38C138 34 146 32 158 32C154 40 154 46 160 52C140 64 118 66 100 62Z', 3);
  const goose = oval(76, 104, 52, 60, 14), goose2 = oval(134, 126, 44, 50, -14);
  const plum = path('M88 40C126 34 152 66 148 108C144 146 116 168 84 164C46 160 22 130 26 94C30 62 56 42 88 40Z');
  const pumpSide = oval(52, 118, 40, 54, 0) + oval(148, 118, 40, 54, 0), pumpMid = oval(76, 118, 36, 60) + oval(124, 118, 36, 60), pumpTop = oval(100, 118, 30, 64), pumpStem = path('M88 66C90 48 84 36 74 26Q70 16 82 14C104 14 114 34 114 66Q100 74 88 66Z');
  const beet = path('M100 78C144 66 168 92 162 122C156 150 124 158 112 172C106 180 104 188 98 192C94 188 94 180 88 172C76 158 44 150 38 122C32 92 56 66 100 78Z');
  const beetLeaf = path('M0 0C-6 -14 -30 -22 -24 -46C-22 -66 -10 -76 0 -84C10 -76 22 -66 24 -46C30 -22 6 -14 0 0Z');
  const beetTops = put(96, 82, -38, beetLeaf, 0.9) + put(104, 82, 38, beetLeaf, 0.9) + put(100, 80, 0, beetLeaf, 0.84);
  const cabbage = dot(100, 98, 68), cabLeaf = mirror(path('M100 184C60 192 22 174 12 136C6 112 12 88 24 72C36 74 40 86 48 100C58 134 76 156 100 164Z'));
  const crownB = dot(58, 72, 34) + dot(142, 72, 34) + dot(100, 46, 38) + dot(44, 110, 28) + dot(156, 110, 28) + dot(80, 88, 34) + dot(122, 88, 34) + oval(38, 134, 15, 24) + oval(162, 134, 15, 24);
  const trunkB = path('M88 72Q100 62 112 72L116 176Q120 190 108 190H92Q80 190 84 176Z');
  // a fir cone hangs under a twig: scales in two tones, a wide body, or it reads as a pineapple
  const CONE = [[68, 2, 34], [84, 3, 34], [101, 4, 31], [118, 3, 33], [135, 4, 28], [151, 3, 29], [166, 2, 28], [180, 1, 0]];
  const scales = CONE.map(([y, n, gap]) => Array.from({ length: n }, (_, i) => oval(100 + (i - (n - 1) / 2) * gap, y, 14.5, 9.5)).join('')).join('');
  const cone = path('M84 50H116C146 58 164 88 162 116C158 152 126 186 100 192C74 186 42 152 38 116C36 88 54 58 84 50Z');
  const needles = mirror([[86, -78], [70, -96], [54, -112], [76, -44], [58, -60], [92, -26]].map(([x, a]) => put(x, 36, a, rect(-6, -44, 12, 48, 6))).join(''));
  const nut = path('M54 96H146C152 138 128 166 108 176Q104 190 100 190T92 176C72 166 48 138 54 96Z'), nutCap = path('M42 98C36 58 66 36 100 36S164 58 158 98Q156 108 144 108H56Q44 108 42 98Z');

  Object.assign(OBJECTS, {
    'малина': { from: 'клубника', ...on('circle', 'green'), back: 'С куста.', out: raspBody + crown + dot(38, 98, 14) + dot(162, 98, 14),
      art: [group('#C2185B', raspBody), group('#F0427C', RASP.map(([x, y]) => dot(x, y, 16.5)).join('')), group(LEAF, crown)], over: group('#FFB3CC', RASP.map(([x, y]) => dot(x - 5, y - 5, 4)).join('')) },
    'смородина': { from: 'черника', ...on('hex', 'blue'), back: 'Кисленькая.', out: currLeaf + CURR.map(([x, y, r]) => dot(x, y, r)).join('') + line(100, 40, 100, 170, 9),
      art: [stroke('M100 50C104 90 98 130 102 160', LEAF_D, 7) + group(LEAF, currLeaf.replace('<path', '<path stroke="' + LEAF + '"')), group('#EE2036', CURR.map(([x, y, r]) => dot(x, y, r)).join(''))],
      over: stroke('M100 54V24M96 48L68 40M104 48L132 40', '#A9EFA0', 6) + group('#7A0F22', CURR.map(([x, y, r]) => dot(x + 2, y + r * 0.55, 5)).join('')) + group('#FFC2C9', CURR.map(([x, y, r]) => dot(x - r * 0.35, y - r * 0.35, 4.5)).join('')) },
    'крыжовник': { from: 'виноград', ...on('scallop', 'pink'), back: 'В полоску.', out: goose + goose2 + leaf(92, 46, -6, 1.2) + rect(80, 12, 18, 40, 8) + oval(62, 168, 11, 14) + oval(146, 180, 9, 10),
      art: [stroke('M88 48L90 20', '#8A4B22', 9) + group('#8A5A2B', oval(62, 166, 9, 14, 14) + oval(146, 177, 8, 12, -14)), group('#8CC63A', goose2) + group(LEAF_D, leaf(92, 46, -6, 1.2)), group('#A9DB4C', goose)],
      over: stroke('M84 52C76 84 68 124 64 156M66 56C44 84 40 118 52 146M102 56C112 88 100 128 82 156M128 84C134 112 140 140 144 168M150 86C166 112 166 140 158 162', '#E6F7B0', 6) },
    'слива': fit({ from: 'персик', ...on('square', 'yellow'), back: 'Спелая.', out: plum + dot(136, 138, 48) + leaf(92, 42, -4, 1.3) + rect(82, 12, 16, 40, 8),
      art: [stroke('M88 46C90 34 90 28 86 20', '#8A4B22', 10) + group(LEAF, leaf(92, 42, -4, 1.3)), group('#5A3CC8', plum), dot(136, 138, 47, '#4A2FA8') + dot(136, 138, 37, '#FFC94A'), oval(136, 138, 15, 22, 24, '#A9622E')],
      over: stroke('M72 56C52 76 44 100 50 126', '#A995F2', 8) }, 0.97, -3, 3),
    'тыква': { from: 'апельсин', ...on('circle', 'violet'), back: 'С грядки.', out: pumpSide + pumpMid + pumpTop + pumpStem,
      art: [group('#F0761A', pumpSide), group('#FF8A24', pumpMid) + group(LEAF_D, pumpStem), group('#FF9C3C', pumpTop)] },
    'свёкла': { from: 'морковь', ...on('hex', 'green'), back: 'Для борща.', out: beet + beetTops,
      art: [group(LEAF, beetTops), group('#B01658', beet)], over: stroke('M100 72V34M92 72L64 38M108 72L136 38', '#E8336D', 7) + stroke('M62 106C64 98 70 94 78 92', '#F27BA8', 8) },
    'капуста': { from: 'помидор', ...on('clover', 'pink'), back: 'Хрустит.', out: cabbage + cabLeaf,
      art: [group('#A5DE6E', cabbage), group('#4DBB4F', cabLeaf)], over: stroke('M100 160V52M100 128C84 116 70 100 64 80M100 128C116 116 130 100 136 80M100 92C92 84 86 74 84 62M100 92C108 84 114 74 116 62', '#E4F8C4', 7) + stroke('M28 100C32 134 54 162 84 174M172 100C168 134 146 162 116 174', '#B4EBA0', 6) },
    'берёза': { from: 'дерево', ...on('square', 'blue'), back: 'Белая.', out: crownB + trunkB,
      art: [group('#6CC94A', crownB), group('#EDF1F8', trunkB)], over: stroke('M90 88H100M104 106H113M88 124H98M102 142H114M88 160H100M104 174H114', '#20365C', 7) + stroke('M40 92V112M62 104V122M160 92V112M138 104V122', '#C4F2A6', 7) },
    'шишка': fit({ from: 'ель', ...on('circle', 'sand'), back: 'Еловая.', out: cone + needles + rect(50, 26, 100, 20, 8),
      art: [group(LEAF_D, needles), stroke('M56 36H144M100 36V56', '#6B3515', 12), group('#84451C', cone), group('#CC8446', scales)] }, 0.9, 0, 6),
    'жёлудь': { from: 'ель', ...on('hex', 'blue'), back: 'С дуба.', turn: 18, out: nut + nutCap + rect(90, 10, 20, 40, 8),
      art: [stroke('M100 44C100 32 102 26 106 20', '#6B3515', 12), group('#E39A4C', nut), group('#8A4B22', nutCap)], over: group('#B9763F', [[66, 86], [100, 86], [134, 86], [83, 66], [117, 66]].map(([x, y]) => dot(x, y, 7)).join('')) + stroke('M72 122C74 138 80 148 88 156', '#FFD49A', 8) },
  });
})();

/* ---------- birds, a dragonfly, dogs without an emoji ----------
   Dogs grow from the dog: same pose, other coat, ears and proportions. */
(() => {
  const { mirror, rect, dot, group, oval, eye, put, trail, line, soft, fit, on } = STICKER_KIT;
  const DARK = '#20365C';
  const bird = path('M32 78C32 44 58 24 86 26C116 28 128 50 138 78L186 138Q192 150 178 150L148 144C136 170 112 180 90 176C54 170 32 124 32 78Z');
  const breast = path('M34 92C50 84 74 84 84 96C100 116 104 150 100 177C96 178 92 177 90 176C54 170 34 130 34 92Z');
  const wing = path('M96 84C124 78 140 96 150 118L166 146C140 152 110 142 100 122C92 108 88 92 96 84Z');
  const cap = path('M32 80C32 44 58 24 86 26C108 28 118 42 118 54C98 64 72 62 62 76C58 88 44 94 34 94Z');
  const beak = path('M38 64L14 78Q8 84 16 87L42 92Z'), birdFeet = 'M84 172V186M108 170V186';
  const titHead = path('M32 80C32 44 58 24 86 26C112 28 124 46 124 70C124 94 104 104 78 104C52 104 32 98 32 80Z');
  const trunk = path('M12 22Q12 10 24 10H44Q56 10 56 22V178Q56 190 44 190H24Q12 190 12 178Z');
  const wpBody = path('M120 28C146 28 156 48 154 72C160 104 154 136 136 158L146 186Q144 194 134 190L108 168C92 146 84 108 92 78C86 50 96 28 120 28Z');
  const wpBeak = path('M98 46L58 58Q52 64 60 67L98 70Z'), wpCap = path('M98 42C102 22 128 16 146 30C154 38 156 50 154 58C138 44 118 38 98 42Z');
  const dfWing = put(98, 74, -74, path('M0 0C-22 -20 -24 -68 -8 -90Q0 -98 10 -90C24 -68 16 -20 0 0Z')) + put(98, 92, -108, path('M0 0C-22 -20 -24 -62 -8 -82Q0 -90 10 -82C24 -62 16 -20 0 0Z'));
  const dfBody = path('M100 56C112 56 116 68 114 84C112 100 108 120 107 176Q106 190 100 190T93 176C92 120 88 100 86 84C84 68 88 56 100 56Z');
  // the dog of the animals section: body, head, ear
  const body = path('M64 92H144C162 92 168 106 168 122V170Q168 184 155 184T142 170V148H98V170Q98 184 85 184T72 170V142C60 132 58 110 64 92Z');
  const head = path('M50 34C62 18 98 16 112 40C124 64 116 98 92 105C76 110 58 108 44 105H28C14 105 8 95 10 83C12 72 24 69 34 66C44 62 42 46 50 34Z');
  const ear = path('M84 30C102 24 120 38 125 60C130 82 124 102 110 102C96 102 92 82 88 66C84 52 74 40 84 30Z');
  const labHead = path('M48 38C60 20 98 18 114 42C126 66 118 100 94 108C76 114 56 112 42 110H28C12 110 6 98 9 86C12 74 22 72 34 70C44 66 42 50 48 38Z');
  const labEar = path('M92 34C110 32 124 48 126 66C127 82 118 92 108 90C98 88 96 76 92 66C88 54 82 38 92 34Z');
  const dacBody = path('M66 104H160C178 104 184 116 184 130V160Q184 172 173 172T162 160V152H100V160Q100 172 89 172T78 160V150C64 142 58 120 66 104Z');
  const dacHead = path('M62 44C76 32 102 38 108 60C112 82 102 102 82 106C62 112 40 112 24 112C10 112 6 100 14 92C28 84 44 82 50 70C54 60 54 50 62 44Z');
  const dacEar = path('M88 46C106 44 118 62 120 84C122 106 116 124 104 124C90 124 86 104 86 86C86 70 76 50 88 46Z');
  const NOSE = '#0B1A30';

  Object.assign(OBJECTS, {
    'снегирь': { from: 'воробей', ...on('circle', 'blue'), back: 'Зимний.', out: bird + beak + trail([84, 170], [84, 176], [84, 180], [84, 186], 6) + trail([108, 170], [108, 176], [108, 180], [108, 186], 6),
      art: [stroke(birdFeet, '#6B3515', 8), group('#8CA0C4', bird) + group('#FF4438', breast), group(DARK, wing), group(DARK, cap) + group('#4C5870', beak)], over: dot(66, 56, 7, '#F4F7FD') + dot(65, 57, 4, NOSE) + stroke('M112 108C118 116 126 120 136 122', '#D5DAE6', 7) },
    'синица': { from: 'воробей', ...on('hex', 'pink'), back: 'Тинь-тинь.', out: bird + beak + trail([84, 170], [84, 176], [84, 180], [84, 186], 6) + trail([108, 170], [108, 176], [108, 180], [108, 186], 6),
      art: [stroke(birdFeet, '#6E7C95', 8), group('#FFD21F', bird) + path('M34 96L62 98C78 124 86 150 88 176C52 168 38 128 34 96Z', '#FFD21F') + stroke('M62 100C78 122 86 146 88 170', DARK, 14), group('#4A8BE0', wing) + path('M150 116L186 138Q192 150 178 150L148 144Z', '#4A8BE0'), group(DARK, titHead) + group('#4C5870', beak)],
      over: oval(74, 80, 25, 16, -6, '#F4F7FD') + dot(62, 54, 6.5, '#F4F7FD') + dot(61, 55, 3.5, NOSE) + stroke('M112 112C122 122 132 126 144 126', '#F4F7FD', 7) },
    'дятел': fit({ from: 'сова', ...on('scallop', 'yellow'), back: 'Тук-тук.', out: trunk + wpBody + rect(50, 60, 56, 90, 8) + wpBeak + wpCap + rect(50, 110, 50, 20, 8) + rect(50, 138, 56, 18, 8),
      art: [group('#A9622E', trunk) + stroke('M60 120H94M60 146H104', '#6E7C95', 9), group('#E8EDF6', wpBody) + group('#4C5870', wpBeak), group(DARK, path('M124 78C150 76 158 98 154 122C152 142 144 152 136 158L146 186Q144 194 134 190L118 176C122 150 108 108 124 78Z')) + path('M100 140C106 156 112 166 122 174L134 158C122 154 110 150 100 140Z', '#FF4438'), group('#FF4438', wpCap)],
      over: dot(114, 56, 5.5, NOSE) + stroke('M108 80C120 82 132 78 144 68', DARK, 8) + stroke('M134 102H146M134 120H146M132 138H142', '#F4F7FD', 7) + stroke('M26 40V66M40 92V116M26 140V164', '#74390F', 7) }, 1, 16, 0),
    'стрекоза': fit({ from: 'бабочка', ...on('circle', 'sand'), back: 'Над прудом.', turn: 24, out: mirror(dfWing) + dfBody + dot(88, 46, 18) + dot(112, 46, 18),
      art: [group('#8CCBFF', mirror(dfWing)), group('#14A38B', dfBody), group('#0E7F6C', dot(86, 46, 16) + dot(114, 46, 16))], over: stroke('M94 112H106M95 132H105M96 152H104', '#8FF0DA', 6) + mirror(stroke('M78 70L36 60M80 98L42 110', '#E6F5FF', 6)) }, 0.92, -6, 6),
    'лабрадор': { from: 'собака', ...on('circle', 'blue'), back: 'Добряк.', out: body + labHead + labEar + line(156, 110, 184, 76, 11),
      art: [stroke('M156 112C168 106 178 94 183 78', '#E9BE7C', 19), group('#F3CE93', body), group('#F3CE93', labHead), group('#DDA65E', labEar)], over: eye(58, 60) + oval(19, 83, 11, 9, 0, NOSE)  },
    'такса': fit({ from: 'собака', ...on('hex', 'green'), back: 'Длинная.', out: dacBody + dacHead + dacEar + trail([174, 118], [186, 104], [190, 84], [184, 66], 8),
      art: [stroke('M174 118C186 104 188 84 184 68', '#7A3B18', 13), group('#8F4A22', dacBody) + group('#D98A45', rect(78, 154, 22, 18, 8) + rect(162, 154, 22, 18, 8)), group('#8F4A22', dacHead) + path('M50 92C40 98 26 94 16 96C8 102 12 112 24 112C40 112 56 112 68 108Z', '#D98A45'), group('#5E2A10', dacEar)], over: eye(68, 66) + oval(16, 95, 9, 8, 0, NOSE) }, 0.96, 1, -3),
    'далматин': { from: 'собака', ...on('square', 'yellow'), back: 'В горошек.', out: body + head + ear + trail([154, 110], [172, 104], [184, 88], [182, 58], 9),
      art: [stroke('M154 110C172 104 184 88 181 62', '#C9D5E8', 14), group('#DDE6F4', body) + stroke('M66 112C82 120 104 118 118 104', '#FF4E3D', 12), group('#DDE6F4', head), group(DARK, ear)],
      over: eye(60, 60) + oval(19, 77, 10, 8, 0, NOSE) + group(DARK, oval(132, 108, 9, 8) + oval(150, 124, 8, 9) + oval(114, 130, 8, 7) + oval(136, 140, 7, 6) + oval(84, 142, 7, 8) + oval(155, 156, 6.5, 7) + oval(86, 166, 6, 6) + oval(72, 42, 6.5, 5.5) + oval(42, 84, 5, 4.5) + oval(66, 92, 6, 5)) },
  });
})();

/* ---------- garden and home without an emoji ---------- */
(() => {
  const { mirror, rect, dot, group, oval, ring, put, around, trail, line, soft, fit, on } = STICKER_KIT;
  const DARK = '#20365C', WOOD = '#D98A45', WOOD_D = '#A9622E';
  const can = path('M78 78H152Q160 78 161 88L168 166Q168 178 156 178H74Q62 178 63 166L69 88Q70 78 78 78Z'), rose = path('M10 60L40 34Q48 30 52 38L54 48Q54 56 46 60L22 74Q12 76 9 68Z');
  const rake = rect(14, 110, 172, 32, 12) + [14, 65, 114, 162].map((x) => rect(x, 124, 24, 62, 11)).join('');
  const tub = path('M46 62H176Q186 62 182 72L160 118Q156 126 146 126H88Q78 126 74 118L38 74Q34 62 46 62Z');
  const hill = path('M56 66C62 40 88 26 112 30C140 28 160 44 166 66Z');
  const birdRoof = path('M92 16Q100 10 108 16L172 60Q180 70 168 76H32Q20 70 28 60Z'), birdBox = rect(46, 62, 108, 98, 10);
  const iron = path('M14 144C22 104 60 84 108 84H164Q174 84 176 94L184 140Q184 150 174 150H20Q12 150 14 144Z');
  const sole = path('M10 156Q8 146 20 146H180Q190 146 190 156T180 168H22Q12 168 10 156Z');
  const arm = path('M22 66Q22 44 44 44H150Q174 44 174 68V152H132V92H66V116Q66 124 58 124H34Q26 124 26 116V84Q22 78 22 66Z');
  const kettle = path('M58 78H142C166 92 178 122 172 156Q168 178 148 178H52Q32 178 28 156C22 122 34 92 58 78Z'), kSpout = path('M160 104C174 100 176 84 184 72Q192 68 194 78C194 104 186 128 166 138Z');
  const potBody = path('M34 88H166V150Q166 178 138 178H62Q34 178 34 150Z'), potLid = path('M26 90Q28 58 100 54Q172 58 174 90Q174 98 166 98H34Q26 98 26 90Z');
  const chairBack = path('M46 104V54Q46 22 78 22H122Q154 22 154 54V104Z'), chairArm = mirror(path('M12 98Q12 78 30 78T50 98V164H26Q12 164 12 150Z')), chairSeat = rect(42, 104, 116, 38, 12), chairBase = rect(26, 132, 148, 34, 10);
  const shade = path('M68 20Q70 12 78 12H122Q130 12 132 20L160 88Q162 98 152 98H48Q38 98 40 88Z');
  const slip = path('M0 -82C26 -82 38 -58 34 -30C31 -8 28 14 28 40C28 66 18 82 0 82S-28 66 -28 40C-28 14 -31 -8 -34 -30C-38 -58 -26 -82 0 -82Z'), slipTop = path('M0 -84C27 -84 40 -60 36 -30C35 -18 33 -8 32 -2C14 8 -14 8 -32 -2C-33 -8 -35 -18 -36 -30C-40 -60 -27 -84 0 -84Z');
  const pair = (m) => put(56, 102, -6, m) + put(144, 102, 6, m);

  Object.assign(OBJECTS, {
    'лейка': fit({ from: 'молоко', ...on('circle', 'yellow'), back: 'Польём.', out: can + rose + line(40, 58, 84, 136, 13) + dot(128, 62, 28) + trail([92, 78], [96, 20], [184, 20], [164, 116], 9),
      art: [stroke('M94 82C96 24 186 22 162 118', '#1656B8', 14) + stroke('M38 58L82 134', '#1F6FE0', 20), group('#1F84FF', can), group('#1656B8', rose)], over: stroke('M72 104H158M68 154H164', '#A9D6FF', 7) }, 1.04, 9, -5),
    'грабли': fit({ from: 'молоток', ...on('hex', 'blue'), back: 'Для листьев.', turn: 38, out: rake + rect(86, -8, 28, 134, 12),
      art: [rect(86, -8, 28, 136, 12, WOOD), group('#FF4E3D', rake)] }, 0.86, 8, -16),
    'тачка': fit({ from: 'машина', ...on('square', 'pink'), back: 'Везёт.', out: tub + hill + dot(56, 148, 32) + line(74, 118, 192, 78, 7) + rect(140, 112, 18, 72, 7) + path('M60 140L100 118H150L140 136Z'),
      art: [group('#8A4B22', hill) + stroke('M56 148L98 122M148 118V178', '#6E7C95', 11), stroke('M150 96L186 84', '#8A4B22', 13) + group('#23A455', tub), dot(56, 148, 30, DARK)], over: dot(56, 148, 13, '#D5DAE6') + stroke('M62 80H160', '#A9EFA0', 7) }, 1, -9, -5),
    'скворечник': { from: 'дом', ...on('scallop', 'green'), back: 'Прилетайте.', out: birdRoof + birdBox + rect(88, 150, 24, 42, 6),
      art: [rect(89, 150, 22, 42, 6, '#74390F'), group('#E39A4C', birdBox), group('#23A455', birdRoof)], over: dot(100, 102, 21, '#4A2A16') + stroke('M100 138V142', '#74390F', 13) + stroke('M62 90V148M138 90V148', '#B9763F', 6) },
    'утюг': { from: 'машина', ...on('circle', 'sand'), back: 'Горячий.', out: iron + sole + rect(88, 46, 80, 50, 8) + trail([84, 92], [76, 40], [120, 40], [160, 46], 11) + trail([160, 46], [180, 50], [176, 76], [172, 96], 11) + trail([176, 54], [192, 44], [176, 30], [166, 20], 6),
      art: [stroke('M168 52C190 46 184 30 168 22', DARK, 8) + stroke('M88 92C78 54 92 46 118 46H152C172 46 170 72 166 94', '#1656B8', 18), group('#1F84FF', iron), group('#B4C4DE', sole)], over: dot(118, 116, 14, '#FFFFFF') + stroke('M118 116L124 108', '#FF4E3D', 6) + stroke('M44 126C54 114 66 108 80 106', '#A9D6FF', 7) },
    'швейная машинка': { from: 'нитки', ...on('hex', 'green'), back: 'Строчит.', out: arm + rect(10, 148, 180, 34, 8) + dot(174, 78, 22) + rect(36, 116, 18, 40, 5) + rect(96, 16, 28, 36, 6),
      art: [rect(98, 18, 24, 34, 6, '#FF4E3D') + stroke('M45 120V146', '#8398BC', 9) + dot(172, 78, 19, '#FFC21A'), group('#2B4A86', arm), rect(12, 148, 176, 32, 8, WOOD)], over: stroke('M74 68H136', '#FFC21A', 7) + dot(44, 70, 7, '#FFC21A') + stroke('M34 148H60', '#D5DAE6', 7) },
    'пуговица': { from: 'нитки', ...on('clover', 'yellow'), back: 'Пришита.', out: dot(100, 100, 82),
      art: [dot(100, 100, 82, '#E8336D'), dot(100, 100, 58, '#F55C8D')], over: group('#7A0F3C', dot(80, 80, 11) + dot(120, 80, 11) + dot(80, 120, 11) + dot(120, 120, 11)) + stroke('M80 80L120 120M120 80L80 120', '#FFF0DC', 7) },
    'чайник': fit({ from: 'суп', ...on('square', 'blue'), back: 'Закипает.', out: kettle + kSpout + dot(100, 52, 14) + rect(60, 60, 80, 26, 10) + trail([48, 92], [30, 6], [170, 6], [152, 92], 9),
      art: [stroke('M50 94C36 10 164 10 150 94', DARK, 14) + group('#D92C20', kSpout), dot(100, 56, 11, DARK) + rect(64, 64, 72, 24, 10, '#D92C20'), group('#FF4E3D', kettle)], over: group('#FFF0DC', dot(58, 152, 10) + dot(82, 122, 10) + dot(106, 152, 10) + dot(130, 122, 10)) }, 1, -9, 0),
    'кастрюля': { from: 'суп', ...on('circle', 'pink'), back: 'С крышкой.', out: potBody + potLid + dot(100, 42, 15) + rect(10, 108, 180, 28, 12),
      art: [stroke('M36 122H22M164 122H178', DARK, 20) + dot(100, 44, 13, DARK), group('#1F84FF', potBody), group('#62AEFF', potLid)], over: stroke('M54 122V148', '#A9D6FF', 9) },
    'скалка': { from: 'ложка', ...on('hex', 'violet'), back: 'Для теста.', turn: -40, out: rect(26, 72, 148, 56, 16) + rect(-12, 86, 224, 28, 14),
      art: [rect(-12, 86, 44, 28, 14, WOOD_D) + rect(168, 86, 44, 28, 14, WOOD_D), rect(26, 72, 148, 56, 16, '#F0B870')], over: stroke('M50 88H112M128 88H140', '#FFE3B8', 7) },
    'кресло': { from: 'стул', ...on('scallop', 'yellow'), back: 'Уютное.', out: chairBack + chairArm + chairBase + rect(40, 60, 120, 100, 10) + rect(28, 156, 24, 32, 6) + rect(148, 156, 24, 32, 6),
      art: [group('#8A4B22', rect(30, 158, 18, 28, 6) + rect(152, 158, 18, 28, 6)) + group('#7A4BE8', chairBack), group('#6A3BD8', chairBase), group('#B79AFF', chairSeat), group('#8F63F5', chairArm)], over: stroke('M84 40V88M116 40V88', '#B79AFF', 7) },
    'лампа': { from: 'стул', ...on('circle', 'blue'), back: 'Для чтения.', out: shade + rect(88, 90, 24, 86, 8) + rect(52, 162, 96, 26, 12) + rect(124, 90, 16, 48, 7),
      art: [stroke('M100 92V170', '#8A4B22', 14) + stroke('M132 96V122', '#6E7C95', 6) + dot(132, 128, 7, '#6E7C95'), rect(54, 164, 92, 22, 11, '#8A4B22'), group('#FFC21A', shade)], over: stroke('M84 32L70 78', '#FFF3A6', 9) },
    'тапочки': { from: 'ботинок', ...on('square', 'green'), back: 'Домашние.', out: pair(slip) + pair(slipTop) + dot(52, 58, 16) + dot(148, 58, 16),
      art: [group('#FFDFA6', pair(slip)), group('#F5487F', pair(slipTop))], over: group('#FFF0F5', dot(53, 62, 14) + dot(147, 62, 14)) + stroke('M36 116C44 122 66 122 80 112M164 116C156 122 134 122 120 112', '#C2255C', 6) },
  });
})();

/* Draft: four things that have no emoji. White stork, swallow, mitten, rowan. */
(() => {
  const { rect, dot, group, eye } = STICKER_KIT;
  const INK = '#20365C';
  // closed shape for `out` under a stroked cubic: circles along it (same as in the birds section of stickers.js)
  const course = (x0, y0, x1, y1, x2, y2, x3, y3, r) => Array.from({ length: 13 }, (_, i) => {
    const t = i / 12, u = 1 - t, at = (a, b, c, d) => u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
    return dot(at(x0, x1, x2, x3).toFixed(1), at(y0, y1, y2, y3).toFixed(1), r);
  }).join('');
  const put = (x, y, deg, m) => '<g transform="translate(' + x + ' ' + y + ') rotate(' + deg + ')">' + m + '</g>';

  // Stork: long red beak, long red legs, black wing end. The neck is a thick stroke, like the swan's.
  const stBody = path('M66 86C84 70 122 72 148 88C162 97 166 110 152 116C128 127 92 128 74 116C62 107 58 95 66 86Z');
  const stNeck = 'M70 34C96 36 92 54 82 66C76 76 76 84 82 94';
  const stHead = dot(68, 34, 19);
  const stBeak = path('M54 26L10 66Q6 75 16 74L66 50Z');
  const stWing = path('M88 88C108 78 138 82 158 95L184 112Q191 120 181 122C146 129 104 124 88 103Q82 94 88 88Z');
  const stTip = path('M128 84C140 86 150 90 158 95L184 112Q191 120 181 122C160 126 136 125 116 119C126 111 130 98 128 84Z');
  const stLegs = 'M102 116V184H84M124 116L148 140L120 154';

  // Swallow: sickle wings, a deep fork, a rust throat.
  const swBody = path('M34 84C44 64 72 62 92 76C116 92 134 104 150 120C140 132 104 138 76 128C46 118 26 102 34 84Z');
  const swBelly = path('M36 98C54 106 76 100 96 108C116 114 134 116 150 120C140 132 104 138 76 128C56 121 42 111 36 98Z');
  const swThroat = path('M34 84C46 84 62 90 66 104C58 110 48 108 42 105C33 97 31 91 34 84Z');
  const swBeak = path('M40 78L16 84Q9 88 16 92L38 96Z');
  const swTail = path('M132 104C152 104 172 98 188 84Q193 82 191 89C182 102 162 112 150 118C166 128 178 140 186 168Q186 175 180 170C166 150 146 136 128 128Z');
  const swFar = path('M76 82C74 52 92 22 128 12Q136 11 131 18C118 38 116 62 118 92Z');
  const swNear = path('M82 88C100 80 122 88 126 106C130 136 120 164 96 186Q88 191 89 182C94 156 88 134 76 112Q72 96 82 88Z');

  // Mitten: one big thumb, a fat cuff, a knitted star.
  const miHand = path('M58 138C54 108 50 82 56 58C62 30 82 16 104 18C130 20 144 42 144 70C144 82 144 90 144 96C150 88 156 78 166 74C180 70 190 82 184 96C176 118 160 130 144 138Z');
  const miCuff = rect(46, 134, 110, 50, 16);
  const miStar = [0, 60, 120].map((a) => '<g transform="rotate(' + a + ' 99 78)">' + stroke('M99 54V102', '#FFF6E6', 8) + '</g>').join('');

  const left = (m) => '<g transform="translate(-11 -2)">' + m + '</g>';

  // Rowan: a wide flat bunch under two feathered leaves.
  const leaflet = 'M0 0C6 -10 24 -12 36 0C24 12 6 10 0 0Z';
  const feather = [24, 48, 70].map((x) => put(x, 0, -62, path(leaflet)) + put(x, 0, 62, path(leaflet))).join('') + put(74, 0, 0, path(leaflet));
  const small = '<g transform="scale(.84)">' + feather + '</g>';
  const leaves = put(100, 60, 200, small) + put(100, 60, -20, small);
  const row = (xs, y) => xs.map((x) => [x, +(y - (x - 100) ** 2 * 0.0055).toFixed(1)]); // the bunch sags in the middle
  const back = [...row([49, 83, 117, 151], 106), ...row([66, 100, 134], 163)], front = row([32, 66, 100, 134, 168], 134);
  const berries = (a) => a.map(([x, y]) => dot(x, y, 16.5)).join('');
  const eyes = (a) => group('#8E1F12', a.map(([x, y]) => dot(x, y + 5, 4)).join(''));

  Object.assign(OBJECTS, {
    'аист': { from: 'лебедь', bg: 'circle', top: '#D2F7B4', color: '#A2E57F', edge: '#62BE53', back: 'Прилетел.',
      out: stBody + stHead + stBeak + stWing + course(70, 34, 96, 36, 92, 54, 82, 66, 13) + course(82, 66, 76, 76, 76, 84, 82, 94, 13) + rect(96, 106, 12, 84, 5) + rect(78, 178, 30, 12, 5) + path('M116 116L130 112L156 141L120 162L113 150L134 139Z'),
      art: [stroke(stLegs, '#FF4E3D', 10) + group('#FF4E3D', stBeak), group('#D3DEF0', stBody + stHead + stroke(stNeck, '#D3DEF0', 24)), group('#EAF0FA', stWing) + group(INK, stTip)],
      over: eye(68, 32) },
    'ласточка': { from: 'воробей', bg: 'hex', top: '#FFEB8F', color: '#FFD23F', edge: '#E0A512', back: 'К теплу.',
      out: swBody + swBeak + swTail + swFar + swNear,
      art: [group('#1D3F94', swFar + swTail) + group(INK, swBeak), group('#2B57BF', swBody) + group('#FFE3C2', swBelly) + group('#E5532D', swThroat), group('#2B57BF', swNear)],
      over: eye(54, 80) },
    'варежка': { from: 'носки', bg: 'square', top: '#BFE4FF', color: '#86C6FF', edge: '#4796E6', back: 'Связана.', turn: 10,
      out: left(miHand + miCuff),
      art: [left(group('#FF4E3D', miHand)), left(group('#FFC021', miCuff))],
      over: left(miStar + stroke('M74 146V172M101 146V172M128 146V172', '#E8960A', 7)) },
    'рябина': { from: 'вишня', bg: 'scallop', top: '#BFE4FF', color: '#86C6FF', edge: '#4796E6', back: 'К зиме.',
      out: leaves + berries(back) + berries(front) + path('M49 92H151L168 109L134 157L100 163L66 157L32 109Z') + rect(93, 16, 14, 76, 6) + path('M100 48L160 26L166 40L100 72L34 40L40 26Z'),
      art: [stroke('M100 24V96M100 60L38 38M100 60L162 38', LEAF_D, 9) + group(LEAF, leaves), group('#F2491B', berries(back)) + eyes(back), group('#FF5F2A', berries(front)) + eyes(front)] },
  });
})();

/* ---------- in place of an emoji ----------
   The lists of the exercises keep emoji as short names; people see our sticker. No sticker yet: the emoji itself. */

const STICKER_FOR = new Map(Object.keys(OBJECTS).filter((k) => OBJECTS[k].emoji).map((k) => [OBJECTS[k].emoji.replace('\uFE0F', ''), k]));
// A picture in a list is an emoji or, when there is no such emoji, the name of our own sticker: 'ландыш'.
const stickerName = (pic) => (OBJECTS[pic] ? pic : STICKER_FOR.get(pic.replace('\uFE0F', '')));
function pictureOf(emoji) {
  const name = stickerName(emoji);
  if (name) return svgNode('sticker fit', objectArt(name));
  const node = document.createElement('span');
  node.className = 'pic';
  node.setAttribute('aria-hidden', 'true');
  node.textContent = emoji;
  return node;
}
