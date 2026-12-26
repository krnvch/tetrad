'use strict';

/* Cover sky: a calm gradient with soft clouds, drawn once into a small canvas and stretched.
   No image files. If anything fails, the plain gradient from styles.css stays. */
(() => {
  const W = 180, H = 320;
  const SKY = [[0, 0x57, 0xA0, 0xE6], [0.42, 0x86, 0xB5, 0xEE], [0.72, 0xBF, 0xD0, 0xF0], [1, 0xFB, 0xF0, 0xF0]];

  // Fixed seed: the same sky every time.
  const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7 + 41.3) * 43758.5453; return s - Math.floor(s); };
  const ease = (t) => t * t * (3 - 2 * t);
  function noise(x, y) {
    const a = Math.floor(x), b = Math.floor(y), u = ease(x - a), v = ease(y - b);
    return (hash(a, b) * (1 - u) + hash(a + 1, b) * u) * (1 - v) + (hash(a, b + 1) * (1 - u) + hash(a + 1, b + 1) * u) * v;
  }
  function fbm(x, y) {
    let sum = 0, amp = 0.5;
    for (let k = 0; k < 5; k++) { sum += amp * noise(x, y); x *= 2.03; y *= 2.03; amp *= 0.5; }
    return sum;
  }
  // Clouds live in two places: the upper left and the lower right.
  const near = (x, y, cx, cy, rx, ry) => Math.max(0, 1 - Math.hypot((x - cx) / rx, (y - cy) / ry));

  try {
    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const c = canvas.getContext('2d'), img = c.createImageData(W, H);
    for (let j = 0; j < H; j++) {
      const y = j / H;
      let k = 0;
      while (k < SKY.length - 2 && y > SKY[k + 1][0]) k++;
      const t = Math.min(1, (y - SKY[k][0]) / (SKY[k + 1][0] - SKY[k][0]));
      for (let i = 0; i < W; i++) {
        const x = i / W;
        const place = Math.max(near(x, y, 0.1, 0.1, 0.75, 0.24), 0.9 * near(x, y, 1, 0.72, 0.8, 0.24));
        const cloud = Math.min(1, Math.max(0, (fbm(x * 3.2, y * 6.2) - 0.52 + place * 0.55) * 1.9)) * Math.min(1, place * 2.2) * 0.62;
        const p = (j * W + i) * 4;
        for (let q = 0; q < 3; q++) {
          const base = SKY[k][q + 1] * (1 - t) + SKY[k + 1][q + 1] * t;
          img.data[p + q] = base + (255 - base) * cloud;
        }
        img.data[p + 3] = 255;
      }
    }
    c.putImageData(img, 0, 0);
    document.documentElement.style.setProperty('--sky', 'url(' + canvas.toDataURL() + ')');
  } catch (e) { /* the gradient stays */ }
})();
