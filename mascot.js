'use strict';

/* Mascot candidates. Still pictures for now: moods and motion come after the choice.
   Rules: one body, one light from above, no more than five marks on the face,
   and the black silhouette must be recognizable at 32 px. */

const dot = (x, y, rx, ry, fill) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + (ry || rx) + '" fill="' + (fill || '#14203A') + '"/>';
const eyes = (cx, cy, gap, rx, ry) => [-1, 1].map((s) => dot(cx + s * gap, cy, rx, ry) + dot(cx + s * gap + rx * 0.3, cy - ry * 0.38, rx * 0.34, rx * 0.34, '#fff')).join('');
const ramp = (id, a, b) => '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>';

const CAT = 'M50 74C46 48 48 26 58 25C67 25 78 38 86 46Q100 42 114 46C122 38 133 25 142 25C152 26 154 48 150 74C163 98 169 122 168 143C167 170 146 180 100 180S33 170 32 143C31 122 37 98 50 74Z';
const PAGE = 'M58 30H118L156 68V152Q156 174 134 174H66Q44 174 44 152V44Q44 30 58 30Z';
const SEED = 'M100 58C128 70 166 100 166 134C166 166 138 180 100 180S34 166 34 134C34 100 72 70 100 58Z';
const BIRD = 'M100 34C146 34 170 70 170 110C170 154 142 180 100 180S30 154 30 110C30 70 54 34 100 34Z';
const back = [[40, 138, 20], [40, 108, 21], [54, 80, 22], [80, 62, 22], [110, 60, 22], [136, 76, 21]].map(([x, y, r]) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"/>').join('')
  + '<path d="M36 156C24 100 66 62 104 64C140 66 156 96 156 156Q156 168 144 168H50Q38 168 36 156Z"/>';
const SNOUT = 'M116 92C146 92 158 112 176 128C188 139 184 156 164 162C138 170 96 170 88 146C80 118 92 92 116 92Z';

const MASCOTS = {
  sprout: { name: 'Росток', why: 'Луковица из сада: посадил, и растёт. Самый простой силуэт. За каждый урок может прибавлять листок, а в конце выпуска зацвести.', shape: '<path d="' + SEED + '"/><path d="M100 64C96 34 70 22 44 28C48 54 72 68 100 64ZM100 64C104 38 126 24 152 30C150 54 128 68 100 64Z"/>',
    art: ramp('m-seed', '#FFF1D2', '#FFD08A')
      + VOLUME('item', '<path d="M100 64C96 34 70 22 44 28C48 54 72 68 100 64Z" fill="#35C162"/><path d="M100 64C104 38 126 24 152 30C150 54 128 68 100 64Z" fill="#22A34E"/>')
      + VOLUME('body', '<path d="' + SEED + '" fill="url(#m-seed)"/>') + eyes(100, 128, 22, 8.5, 11.5) + stroke('M92 146Q100 153 108 146', '#14203A', 5) },
  cat: { name: 'Кот учёный', why: 'Из Пушкина: знает сказки и песни. Спокойный и взрослый.', shape: '<path d="' + CAT + '"/>',
    art: ramp('m-cat', '#5C9DFF', '#1F6BFF') + VOLUME('body', '<path d="' + CAT + '" fill="url(#m-cat)"/>')
      + VOLUME('sym', dot(100, 122, 30, 21, '#EAF2FF')) + eyes(100, 94, 25, 8.5, 11.5) + dot(100, 113, 8, 5.5)
      + VOLUME('item', '<path d="M156 150C150 170 122 172 104 166" fill="none" stroke="#1D59DB" stroke-width="18" stroke-linecap="round"/>') },
  tit: { name: 'Синица', why: 'Своя, зимняя, под окном. Круглая и яркая.', shape: '<path d="' + BIRD + '"/><path d="M44 134L10 168L62 166Z" stroke="#000" stroke-width="8" stroke-linejoin="round"/>',
    art: ramp('m-tit', '#FFDD4A', '#FFB800') + '<clipPath id="c-tit"><path d="' + BIRD + '"/></clipPath>'
      + VOLUME('item', '<path d="M44 134L10 168L62 166Z" fill="#2E6BE6" stroke="#2E6BE6" stroke-width="8" stroke-linejoin="round"/>')
      + VOLUME('body', '<path d="' + BIRD + '" fill="url(#m-tit)"/><g clip-path="url(#c-tit)"><path d="M0 0H200V88Q100 44 0 88Z" fill="#1D3570"/></g>')
      + dot(62, 106, 25, 21, '#fff') + dot(138, 106, 25, 21, '#fff') + eyes(100, 98, 27, 8.5, 11)
      + VOLUME('sym', '<path d="M90 108H110L100 122Z" fill="#FF8A24" stroke="#FF8A24" stroke-width="7" stroke-linejoin="round"/>') },
  hog: { name: 'Ёж', why: 'Тот же садовый сосед, но из трёх фигур.', shape: back + '<path d="' + SNOUT + '"/><circle cx="180" cy="134" r="10"/>',
    art: '<linearGradient id="m-hog" gradientUnits="userSpaceOnUse" x1="0" y1="40" x2="0" y2="170"><stop offset="0" stop-color="#8E6BFF"/><stop offset="1" stop-color="#5B36E0"/></linearGradient>'
      + VOLUME('body', '<g fill="url(#m-hog)">' + back + '</g>') + VOLUME('item', '<path d="' + SNOUT + '" fill="#FFE3C4"/>')
      + eyes(136, 122, 0, 9, 11.5).slice(0) + VOLUME('sym', dot(180, 134, 10.5, 9.5)) },
  page: { name: 'Листок', why: 'Сама тетрадь. Прямо про продукт.', shape: '<g transform="rotate(-6 100 100)"><path d="' + PAGE + '"/></g><path d="M82 170V188M120 170V188" stroke="#000" stroke-width="13" stroke-linecap="round"/>',
    art: ramp('m-page', '#FFFFFF', '#DDE8FF') + stroke('M82 168V187M120 168V187', '#1F6BFF', 13)
      + '<g transform="rotate(-6 100 100)">' + VOLUME('body', '<path d="' + PAGE + '" fill="url(#m-page)"/>') + VOLUME('item', '<path d="M118 30V54Q118 68 132 68H156Z" fill="#2F7BFF" stroke="#2F7BFF" stroke-width="4" stroke-linejoin="round"/>')
      + eyes(98, 104, 22, 9, 12) + stroke('M88 126Q98 135 108 126', '#14203A', 5.5) + '</g>' },
};
// One eye for a side view.
MASCOTS.hog.art = MASCOTS.hog.art.replace(eyes(136, 122, 0, 9, 11.5), dot(138, 122, 9, 11.5) + dot(140.7, 117.6, 3.1, 3.1, '#fff'));

// Second set.
const grad = (id, y1, y2, a, b) => '<linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="0" y1="' + y1 + '" x2="0" y2="' + y2 + '"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>';
const smile = (x, y, w) => stroke('M' + (x - w) + ' ' + y + 'Q' + x + ' ' + (y + w * 0.9) + ' ' + (x + w) + ' ' + y, '#14203A', 5);
const EARS = '<ellipse cx="40" cy="86" rx="33" ry="42"/><ellipse cx="160" cy="86" rx="33" ry="42"/>';
const HEAD = 'M100 34C140 34 156 62 156 94C156 126 136 140 118 144V156C118 162 126 164 130 158C137 147 154 156 147 168C132 192 84 188 82 156V144C64 140 44 126 44 94C44 62 60 34 100 34Z';
const CAP = 'M20 100C20 54 56 26 100 26S180 54 180 100C180 118 150 122 100 122S20 118 20 100Z';
const STEM = 'M64 100H136C134 128 148 146 148 162C148 180 124 182 100 182S52 180 52 162C52 146 66 128 64 100Z';
const WHALE = 'M20 128C20 88 54 64 94 64C134 64 142 104 156 104C165 104 165 94 164 80H182C188 128 170 180 96 180C46 180 20 162 20 128Z';
const FLUKES = '<ellipse cx="155" cy="70" rx="21" ry="12" transform="rotate(28 155 70)"/><ellipse cx="184" cy="66" rx="19" ry="12" transform="rotate(-34 184 66)"/>';
const POT = 'M98 66C138 66 156 94 156 126C156 164 134 180 98 180S40 164 40 126C40 94 58 66 98 66Z';
const SPOUT = 'M146 142C172 138 164 104 184 94', HANDLE = 'M50 96C12 88 12 156 50 150';
const NEW_MASCOTS = {
  elephant: { name: 'Слон', why: 'Память как у слона. Большой, добрый, никуда не спешит.', shape: EARS + '<path d="' + HEAD + '"/>',
    art: grad('m-el', 38, 180, '#B9C6FF', '#7E92F2') + VOLUME('body', '<g fill="#8C9DF4">' + EARS + '</g>') + dot(38, 89, 19, 27, '#FFC4D6') + dot(162, 89, 19, 27, '#FFC4D6')
      + VOLUME('item', '<path d="' + HEAD + '" fill="url(#m-el)"/>') + eyes(100, 96, 28, 8.5, 11.5) + stroke('M91 146Q100 150 109 146M91 160Q99 164 107 161', '#6C7FE0', 4) },
  mushroom: { name: 'Гриб', why: 'Лес, корзина, осень. Силуэт узнаётся сразу.', shape: '<path d="' + CAP + '"/><path d="' + STEM + '"/>',
    art: grad('m-cap', 26, 122, '#F0894A', '#C24B1E') + grad('m-stem', 100, 182, '#FFE9C9', '#FFF6E6') + VOLUME('body', '<path d="' + STEM + '" fill="url(#m-stem)"/>')
      + VOLUME('body', '<path d="' + CAP + '" fill="url(#m-cap)"/>') + eyes(100, 145, 20, 7.5, 10) + smile(100, 160, 7) },
  teapot: { name: 'Чайник', why: 'Утро, кухня, чай. Урок как раз на одну чашку.', shape: '<path d="' + POT + '"/><ellipse cx="98" cy="66" rx="36" ry="13"/><circle cx="98" cy="46" r="11"/>' + stroke(SPOUT, '#0B1A30', 20) + stroke(HANDLE, '#0B1A30', 13),
    art: grad('m-pot', 66, 180, '#FF9A8A', '#F25B55') + VOLUME('item', stroke(HANDLE, '#E04E4B', 13)) + VOLUME('item', stroke(SPOUT, '#F0605A', 20))
      + VOLUME('body', '<path d="' + POT + '" fill="url(#m-pot)"/>') + VOLUME('item', dot(98, 46, 11, 11, '#FFD35C')) + VOLUME('item', dot(98, 67, 38, 12, '#F9736A'))
      + eyes(98, 118, 24, 9, 12) + smile(98, 137, 8) },
  whale: { name: 'Кит', why: 'Спокойный и огромный. Синий, как кнопки в тетради.', shape: '<path d="' + WHALE + '"/>' + FLUKES,
    art: grad('m-wh', 60, 180, '#6BB0FF', '#1F6BFF') + '<clipPath id="c-wh"><path d="' + WHALE + '"/></clipPath>'
      + VOLUME('body', '<g fill="url(#m-wh)">' + FLUKES + '<path d="' + WHALE + '"/></g><g clip-path="url(#c-wh)">' + dot(74, 186, 80, 34, '#EAF3FF') + '</g>')
      + dot(62, 124, 9, 12) + dot(64.7, 119.5, 3.1, 3.1, '#fff') + stroke('M33 141Q44 151 58 146', '#14203A', 5) },
  pencil: { name: 'Карандаш', why: 'Им пишут в тетради. Прямой, простой, рабочий.', shape: '<path d="M58 84L100 20L142 84V164Q142 180 126 180H74Q58 180 58 164Z"/>',
    art: grad('m-pen', 80, 180, '#FFD84D', '#FFB000') + '<clipPath id="c-pen"><path d="M58 84L92 32Q100 20 108 32L142 84V164Q142 180 126 180H74Q58 180 58 164Z"/></clipPath>'
      + VOLUME('body', '<g clip-path="url(#c-pen)"><rect x="50" y="10" width="100" height="180" fill="url(#m-pen)"/><path d="M40 0H160V84Q142 98 128 84Q114 98 100 84Q86 98 72 84Q58 98 40 84Z" fill="#FFE6C7"/><path d="M60 0H140V46Q100 56 60 46Z" fill="#1F6BFF"/></g>')
      + eyes(100, 122, 21, 8.5, 11.5) + smile(100, 141, 8) },
  yarn: { name: 'Клубок', why: 'Нить мысли. Перекликается со строчкой на нашивках.', shape: '<circle cx="96" cy="114" r="66"/>' + stroke('M132 168C156 186 172 176 186 158', '#0B1A30', 10),
    art: grad('m-yarn', 48, 180, '#FF8FBE', '#EA3F86') + '<clipPath id="c-yarn"><circle cx="96" cy="114" r="66"/></clipPath>' + VOLUME('item', stroke('M128 170C154 188 172 178 186 158', '#EA3F86', 10))
      + VOLUME('body', '<circle cx="96" cy="114" r="66" fill="url(#m-yarn)"/>')
      + '<g clip-path="url(#c-yarn)" opacity="0.75">' + stroke('M22 100C40 62 84 44 128 44M26 82C48 46 80 34 110 34M34 128C40 92 90 62 160 72', '#D42C74', 5) + stroke('M60 184C104 184 146 162 168 118M92 190C130 184 158 164 172 138', '#D42C74', 5) + '</g>'
      + eyes(94, 118, 23, 9, 12) + smile(94, 137, 8) },
};
for (const m of Object.values(NEW_MASCOTS)) m.fresh = true;
Object.assign(MASCOTS, NEW_MASCOTS);

const MASCOT = 'sprout';   // chosen for now; runners-up: yarn, cat
const mascotShadow = '<ellipse cx="100" cy="184" rx="58" ry="7" fill="#0B1A30" opacity="0.16"/>';
function mascot(id) { return svgNode('mascot', mascotShadow + MASCOTS[id || MASCOT].art); }
function mascotShape(id) { return svgNode('mascot', '<g fill="#0B1A30">' + MASCOTS[id].shape + '</g>'); }
