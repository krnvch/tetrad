'use strict';

/* Sound layer: short, quiet, mid-register sounds for every touch.
   No music, no fanfares. One marimba-and-wood kit, all notes in C major (see README).
   Everything is routed from three places:
   - any button press: a delegated click listener below picks the sound by class;
   - a result banner: banner() in core.js calls Sound.verdict(kind);
   - page turns, lesson end and the pencil: explicit calls.
   Volume table is in dB per sound: tune here after listening on the phone. */

const Sound = (() => {
  const MASTER_DB = 0;
  // The files are already balanced against each other; 0 means "as made".
  const LEVELS = {
    tap: 0,      // any plain button
    key: -6,     // digits, letters, cells, answer places
    tile: -3,    // mahjong tile
    flip: 0,     // card turns over
    go: 0,       // main button
    erase: 0,    // «Стереть»
    page: 0,     // a new page opens: one soft low note, no paper
    good: 0,     // green banner: two notes going up
    bad: 0,      // red banner: two softer, lower notes going down; not a buzzer
    info: -3,    // neutral banner (solution shown)
    done: 0,     // lesson finished
  };
  const PEN_DB = -38;        // pencil noise at full finger speed
  const JITTER = { tap: 0.03, key: 0.04, tile: 0.04, flip: 0.05 };   // tiny pitch variation so repeats do not sound stamped

  const AC = window.AudioContext || window.webkitAudioContext;

  let ctx = null, master = null, noise = null;
  const buffers = {};
  let gesture = false;
  let lastVerdict = 0;
  let press = null;          // the button sound started by the current touch

  const amp = (db) => Math.pow(10, db / 20);

  function boot() {
    if (ctx || !AC) return;
    try { ctx = new AC({ latencyHint: 'interactive' }); } catch (e) { ctx = new AC(); }
    master = ctx.createGain();
    master.gain.value = amp(MASTER_DB);
    master.connect(ctx.destination);
    // The single-file build carries the sounds inside the page as base64.
    const packed = window.SOUND_DATA || null;
    const unpack = (b64) => Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0)).buffer;
    for (const name of Object.keys(LEVELS)) {
      (packed && packed[name]
        ? Promise.resolve(packed[name]).then(unpack)
        : fetch('sounds/' + name + '.wav').then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.status)))))
        // Callback form: older Safari has no promise version.
        .then((data) => new Promise((ok, fail) => ctx.decodeAudioData(data, ok, fail)))
        .then((buf) => { buffers[name] = buf; })
        .catch(() => { /* a missing sound is silence, never an error on screen */ });
    }
  }

  // The browser lets sound start only from a touch. Outside a touch we stay silent.
  function ready(fn) {
    if (!ctx) return;
    if (ctx.state === 'running') return fn();
    if (!gesture) return;
    const p = ctx.resume();
    if (p && p.then) p.then(fn).catch(() => {});
  }

  let off = false;           // the switch in the profile
  function play(name, delay, isPress) {
    if (off) return;
    const mine = isPress ? (press = { src: null, off: false, t: performance.now() }) : null;
    ready(() => {
      if (mine && mine.off) return;
      const buf = buffers[name];
      if (!buf) return;
      const src = ctx.createBufferSource();
      const g = ctx.createGain();
      src.buffer = buf;
      const j = JITTER[name];
      if (j) src.playbackRate.value = 1 + (Math.random() * 2 - 1) * j;
      g.gain.value = amp(LEVELS[name]);
      src.connect(g).connect(master);
      src.start(ctx.currentTime + (delay || 0));
      if (mine) mine.src = src;
    });
  }

  function kindOf(b) {
    const c = b.classList;
    if (b.textContent.trim().startsWith('Стереть')) return 'erase';
    if (c.contains('card')) return 'flip';
    if (c.contains('ptile')) return 'tile';
    if (c.contains('primary')) return 'go';
    if (!c.contains('btn') && !c.contains('link')) return 'key';          // cells, letters, signs, answer places
    if (b.closest('.numpad, .pad, .tiles')) return 'key';
    return 'tap';
  }

  if (AC) {
    boot();
    // Capture phase: runs before the button's own handler redraws the screen.
    document.addEventListener('click', (e) => {
      gesture = true;
      setTimeout(() => { gesture = false; }, 0);
      const b = e.target.closest ? e.target.closest('button') : null;
      if (b && !b.disabled) play(kindOf(b), 0, true);
    }, true);
  }

  /* ---------- pencil: soft noise that follows the finger ---------- */

  let pen = null;

  function penDown(x, y) {
    penUp();
    ready(() => {
      if (!noise) {
        noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
        const d = noise.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      const src = ctx.createBufferSource();
      const band = ctx.createBiquadFilter();
      const g = ctx.createGain();
      src.buffer = noise;
      src.loop = true;
      band.type = 'bandpass';
      band.frequency.value = 1700;
      band.Q.value = 0.8;
      g.gain.value = 0;
      src.connect(band).connect(g).connect(master);
      src.start();
      pen = { src, g, x, y, t: performance.now() };
    });
  }

  function penMove(x, y) {
    if (!pen) return;
    const now = performance.now();
    const dt = Math.max(now - pen.t, 1);
    const speed = Math.hypot(x - pen.x, y - pen.y) / dt;   // px per ms
    pen.x = x; pen.y = y; pen.t = now;
    const level = amp(PEN_DB) * Math.min(1, speed / 0.6);
    const t = ctx.currentTime;
    pen.g.gain.cancelScheduledValues(t);
    pen.g.gain.setTargetAtTime(level, t, 0.03);
    pen.g.gain.setTargetAtTime(0, t + 0.08, 0.05);         // finger stopped: the pencil goes quiet
  }

  function penUp() {
    if (!pen) return;
    const p = pen;
    pen = null;
    const t = ctx.currentTime;
    p.g.gain.cancelScheduledValues(t);
    p.g.gain.setTargetAtTime(0, t, 0.03);
    p.src.stop(t + 0.25);
  }

  return {
    play,
    // After the press sound, so the two do not blur into one.
    verdict(kind) {
      const now = performance.now();
      if (now - lastVerdict < 150) return;
      lastVerdict = now;
      play(kind === 'good' ? 'good' : kind === 'bad' ? 'bad' : 'info', 0.18);
    },
    // The page note replaces the sound of the button that opened the page: one touch, one note.
    page() {
      if (press && performance.now() - press.t < 60) {
        press.off = true;
        try { if (press.src) press.src.stop(); } catch (e) { /* already over */ }
      }
      press = null;
      play('page');
    },
    done() { play('done', 0.2); },
    penDown(x, y) { if (!off) penDown(x, y); }, penMove, penUp,
    set off(v) { off = v; },
  };
})();
