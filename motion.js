'use strict';

/* Motion. The rules and the reasons are in docs/motion.md.
   Screens are redrawn whole and at once; this layer compares the picture before and after
   and plays the difference on top. So a tap never waits, and any move can be cut short.
   Only the teaching part (hints) is called by the exercises themselves. */

const Motion = (() => {
  const EASE = {
    out: 'cubic-bezier(0.23, 1, 0.32, 1)',
    move: 'cubic-bezier(0.32, 0.72, 0, 1)',
    pop: 'cubic-bezier(0.34, 1.28, 0.64, 1)',
  };
  const T = { leave: 140, enter: 380, move: 420, sheet: 460, sheetOut: 280, step: 700 };
  const SHIFT = 32;
  const STILL_PROPS = ['opacity', 'backgroundColor', 'borderColor', 'color', 'offset'];   // what is left with «Reduce Motion» on
  const BLUE_BG = '#D6E4FF', LINE = '#8490A3', INK = '#0B1A30';
  const FLAT = '0 0 0 rgba(11, 26, 48, 0)', RAISED = '0 14px 24px -6px rgba(11, 26, 48, 0.32)';
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');

  let muted = false, back = false, fromSky = false, rate = 1, sheetUntil = 0;
  const live = () => !muted && typeof Element.prototype.animate === 'function';
  // Hints are often asked from the help sheet: wait until it has slid away.
  const lag = () => Math.max(0, sheetUntil - performance.now());

  function anim(node, frames, ms, opts) {
    if (!node || !live()) return null;
    let list = frames;
    if (still.matches) {
      list = frames.map((f) => Object.fromEntries(Object.entries(f).filter(([k]) => STILL_PROPS.includes(k))));
      if (!list.some((f) => Object.keys(f).some((k) => k !== 'offset'))) return null;
    }
    const o = opts || {};
    return node.animate(list, { duration: ms * rate, delay: (o.delay || 0) * rate + lag(), easing: o.ease || EASE.out, fill: o.last ? 'both' : 'backwards', pseudoElement: o.pseudo });
  }

  // The last move of a helper node: it holds the final frame until it is removed, or it would flash.
  function leave(node, frames, ms, opts) {
    const a = anim(node, frames, ms, Object.assign({ last: true }, opts));
    if (!a) { node.remove(); return; }
    a.onfinish = () => node.remove();
    setTimeout(() => node.remove(), (ms + ((opts && opts.delay) || 0)) * rate + lag() + 400);   // in case the page was hidden
  }

  const rectOf = (n) => n.getBoundingClientRect();
  const has = (cls, name) => (' ' + cls + ' ').includes(' ' + name + ' ');
  const any = (cls, names) => names.some((n) => has(cls, n));

  /* ---------- small moves ---------- */

  const appear = (n, delay, dx, dy) => anim(n, [{ opacity: 0, transform: 'translate(' + (dx || 0) + 'px, ' + (dy || 0) + 'px)' }, { opacity: 1, transform: 'none' }], T.enter, { delay });
  const pop = (n, delay, from) => anim(n, [{ opacity: 0, transform: 'scale(' + (from || 0.8) + ')' }, { opacity: 1, transform: 'none' }], 340, { delay, ease: EASE.pop });
  const swell = (n, delay) => anim(n, [{ transform: 'none' }, { transform: 'scale(1.06)', offset: 0.4 }, { transform: 'none' }], 380, { delay });
  // «No», said quietly.
  const nod = (n) => anim(n, [0, -4, 4, -2, 0].map((x) => ({ transform: 'translateX(' + x + 'px)' })), 320, { ease: 'ease-in-out' });
  // An empty place turns blue: now it is waiting.
  const wake = (n, delay) => anim(n, [{ backgroundColor: '#fff', borderColor: LINE }, {}], 360, { delay, ease: 'ease' });
  // A button pressed by nobody: the hint shows where to tap.
  const press = (n) => anim(n, [{ transform: 'none' }, { transform: 'scale(0.94)', backgroundColor: BLUE_BG, borderColor: '#005BFF', offset: 0.3 }, { transform: 'none', backgroundColor: BLUE_BG, borderColor: '#005BFF', offset: 0.6 }, { transform: 'none' }], 700, { ease: 'ease' });
  const draw = (path, ms, delay) => anim(path, [{ strokeDasharray: '1 1', strokeDashoffset: 1, opacity: 0 }, { opacity: 1, offset: 0.05 }, { strokeDasharray: '1 1', strokeDashoffset: 0, opacity: 1 }], ms, { delay, ease: EASE.move });

  // Something that is already gone from the page and only has to leave the eye.
  function ghost(node, r, frames, ms, ease) {
    if (!live()) return;
    node.classList.add('ghost');
    node.setAttribute('aria-hidden', 'true');
    Object.assign(node.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height ? r.height + 'px' : '' });
    document.body.append(node);
    leave(node, frames, ms, { ease });
  }
  const FADE = [{ opacity: 1 }, { opacity: 0 }];

  /* ---------- the difference between two pictures ---------- */

  const CELLS = '.slot, .pcell, .scell, .cell, .mcell, .tile, .mtile, .card, .choices .btn, .answerbox, .word, .found li';
  const kind = (n) => (n.tagName === 'LI' ? 'li' : n.classList[0]);
  const GOOD = ['ok', 'right', 'hit', 'okcell', 'matched'];
  const BAD = ['bad', 'wrong', 'nope', 'wrongcell', 'missed'];

  function parts(root) {
    const seen = {};
    return [...root.children].map((n) => {
      const c = n.classList[0] || n.tagName, k = c + (seen[c] = (seen[c] || 0) + 1);
      return { k, n, r: rectOf(n), text: n.textContent };
    });
  }

  function look() {
    if (!live() || !app.firstChild) return null;
    document.querySelectorAll('.ghost, .fly').forEach((n) => n.remove());   // nothing lands on a screen it was not meant for
    const task = app.querySelector('.task'), main = app.querySelector('.dock .btn.primary'), fb = app.querySelector('.feedback');
    const q = (s) => { const n = app.querySelector(s); return n ? n.textContent : ''; };
    const style = main && getComputedStyle(main);
    return {
      page: rectOf(app), kids: [...app.children],
      task: task && { n: task, r: rectOf(task), parts: parts(task) },
      cells: [...app.querySelectorAll(CELLS)].map((n) => ({ n, kind: kind(n), cls: n.className, text: n.textContent, r: rectOf(n) })),
      steps: [...app.querySelectorAll('.steps span')].map((n) => n.className),
      pips: [...app.querySelectorAll('.pips span')].map((n) => n.className),
      counter: q('.counter'), rule: q('.task > .instruction'),
      verdict: fb && fb.textContent,
      main: style && { backgroundColor: style.backgroundColor, borderColor: style.borderColor, color: style.color },
    };
  }

  function play(was, same) {
    const dir = back ? -1 : 1;
    back = false;
    if (!was) return;
    if (same) redraw(was); else turn(was, dir);
    frame(was);
    const fb = app.querySelector('.feedback');
    if (fb && fb.textContent !== was.verdict) verdict(fb);
  }

  // What both screens share stays in place and changes by itself.
  function frame(was) {
    const steps = [...app.querySelectorAll('.steps span')];
    if (steps.length === was.steps.length) {
      steps.forEach((n, i) => {
        if (n.className === was.steps[i]) return;
        const now = n.className === 'now', wasNow = was.steps[i] === 'now';
        anim(n, [{ backgroundColor: wasNow ? '#005BFF' : '#E1E6EE' }, {}], T.move, { ease: EASE.move });
        if (now) anim(n, [{ color: 'transparent' }, {}], T.move, { ease: 'ease' });
        else draw(n.querySelector('path'), 300, 160);
      });
    }
    const pips = [...app.querySelectorAll('.pips span')];
    if (pips.length === was.pips.length) {
      pips.forEach((n, i) => {
        if (n.className !== was.pips[i]) anim(n, [{ backgroundColor: was.pips[i] === 'now' ? '#005BFF' : '#C6CEDA' }, {}], T.move, { ease: 'ease' });
      });
    }
    const main = app.querySelector('.dock .btn.primary');
    if (main && was.main) anim(main, [was.main, {}], 200, { ease: 'ease' });
    else if (main) appear(main, 60, 0, 8);
  }

  // Another screen: forward comes from the right, back from the left.
  function turn(was, dir) {
    const task = app.querySelector('.task');
    if (task && was.task) {
      // Next example: the white card stays, its contents change.
      const dx = app.querySelector('.counter') && app.querySelector('.counter').textContent === was.counter ? 0 : SHIFT * dir;
      const rule = task.querySelector(':scope > .instruction');
      const keep = rule && rule.textContent === was.rule;
      grow(task, was.task.r.height);
      for (const n of task.children) if (!(keep && n === rule)) appear(n, 50, dx);
      const old = was.task.n;
      if (keep) old.querySelector('.instruction').style.visibility = 'hidden';
      ghost(old, was.task.r, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(' + -dx / 2 + 'px)' }], T.leave);
    } else {
      const header = app.querySelector('.zone-top'), oldHeader = was.kids.find((n) => n.classList.contains('zone-top'));
      const steady = header && oldHeader;
      let k = 0;
      for (const n of app.children) {
        if (n.matches('.spacer, .dock') || (steady && n === header)) continue;
        appear(n, 50 + 35 * Math.min(k++, 4), SHIFT * dir);
      }
      const page = document.createElement('div');
      page.className = 'page';
      page.append(...was.kids.filter((n) => !n.matches('.spacer, .dock')));
      if (steady) oldHeader.style.visibility = 'hidden';
      ghost(page, { left: was.page.left, top: was.page.top, width: was.page.width }, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(' + -SHIFT * dir / 2 + 'px)' }], T.leave);
    }
    if (fromSky) {
      const dock = app.querySelector('.dock');
      anim(dock, [{ backgroundColor: 'rgba(243, 245, 249, 0)' }, {}], T.move, { ease: 'ease' });
      anim(dock, FADE.slice().reverse(), T.move, { ease: 'ease', pseudo: '::before' });
      fromSky = false;
    }
    app.querySelectorAll('.dock .btn:not(.primary)').forEach((n) => appear(n, 60, 0, 8));
    sample(app, 380);
    app.querySelectorAll('.task .active').forEach((n) => wake(n, 300));
  }

  function grow(task, from) {
    const to = rectOf(task).height;
    if (Math.abs(to - from) < 2) return;
    const a = anim(task, [{ height: from + 'px' }, { height: to + 'px' }], T.move, { ease: EASE.move });
    if (!a) return;
    task.style.overflow = 'clip';
    a.onfinish = a.oncancel = () => { task.style.overflow = ''; };
  }

  // The same screen after a tap.
  function redraw(was) {
    const task = app.querySelector('.task');
    if (task && was.task) {
      const now = parts(task), before = new Map(was.task.parts.map((p) => [p.k, p]));
      for (const p of now) {
        const b = before.get(p.k);
        before.delete(p.k);
        if (!b) { if (p.n.matches('.clue')) light(p.n); else if (p.n.matches('.hint, .note')) appear(p.n, 40, 0, 8); continue; }
        const dy = b.r.top - p.r.top;
        if (Math.abs(dy) > 1) anim(p.n, [{ transform: 'translateY(' + dy + 'px)' }, { transform: 'none' }], T.move, { ease: EASE.move });
      }
      for (const b of before.values()) if (b.n.matches('.numpad, .pad, .clue, .row')) ghost(b.n, b.r, FADE, T.leave);
      grow(task, was.task.r.height);
    }

    const groups = {};
    for (const n of app.querySelectorAll(CELLS)) (groups[kind(n)] = groups[kind(n)] || []).push(n);
    for (const [name, list] of Object.entries(groups)) {
      const old = was.cells.filter((c) => c.kind === name);
      if (old.length !== list.length) {
        if (name === 'li' && list.length > old.length) pop(list[list.length - 1], 120);
        continue;
      }
      const pairs = list.map((n, i) => ({ n, b: old[i] })).filter(({ n, b }) => n.className !== b.cls || n.textContent !== b.text);
      cells(name, pairs);
    }
  }

  function cells(name, pairs) {
    const fresh = (p, names) => any(p.n.className, names) && !any(p.b.cls, names);
    const filled = pairs.filter((p) => p.n.textContent && p.n.textContent !== p.b.text);
    const good = pairs.filter((p) => fresh(p, GOOD)), bad = pairs.filter((p) => fresh(p, BAD));

    if (name === 'mtile') {
      const gone = pairs.filter((p) => fresh(p, ['empty']));
      if (gone.length === 2) meet(gone.map((p) => p.b));
      pairs.filter((p) => has(p.b.cls, 'blocked') && !any(p.n.className, ['blocked', 'empty'])).forEach((p) => anim(p.n, [{ backgroundColor: '#CDD5E1' }, {}], 260, { delay: 160, ease: 'ease' }));
      return;
    }
    if (name === 'card') {
      pairs.filter((p) => has(p.n.className, 'up') !== has(p.b.cls, 'up')).forEach((p) => {
        anim(p.n, [{ transform: 'perspective(600px) rotateY(90deg)' }, { transform: 'perspective(600px) rotateY(0)' }], 220, { delay: 110 });
        ghost(p.b.n, p.b.r, [{ transform: 'perspective(600px) rotateY(0)', opacity: 1 }, { transform: 'perspective(600px) rotateY(-90deg)', opacity: 1 }], 110, 'ease-in');
      });
      good.forEach((p) => swell(p.n, 300));
      return;
    }
    // Own answer first, then the right one lights up.
    const wait = name === 'btn' && bad.length ? 260 : 0;
    bad.forEach((p) => nod(p.n));
    good.forEach((p, i) => {
      const d = wait + Math.min(i * 60, 480);
      swell(p.n, d);
      if (wait) anim(p.n, [{ backgroundColor: '#fff', borderColor: '#8490A3', color: INK }, {}], 200, { delay: d, ease: 'ease' });
    });
    pairs.filter((p) => fresh(p, ['gone'])).forEach((p, i) => anim(p.n, [{ opacity: 1, transform: 'none', color: '#0B1A30' }, { transform: 'scale(0.97)', offset: 0.4 }, {}], 420, { delay: 200 + i * 220 }));
    // A shown solution comes one piece at a time.
    if (filled.length > 1 && !good.length && !bad.length) filled.forEach((p, i) => pop(p.n, 80 + i * Math.min(240, 1600 / filled.length)));
    else if (name === 'slot' && filled.length === 1 && !good.length && !bad.length) anim(filled[0].n, [{ transform: 'scale(0.92)' }, { transform: 'none' }], 180);
    pairs.filter((p) => fresh(p, ['active'])).forEach((p) => wake(p.n, 0));
  }

  // A found pair of tiles comes together and leaves.
  function meet([a, b]) {
    const mid = { x: (a.r.left + b.r.left) / 2, y: (a.r.top + b.r.top) / 2 };
    for (const t of [a, b]) {
      const to = 'translate(' + (mid.x - t.r.left) * 0.8 + 'px, ' + (mid.y - t.r.top) * 0.8 + 'px)';
      ghost(t.n, t.r, [{ opacity: 1, transform: 'none' }, { opacity: 1, transform: to, offset: 0.65 }, { opacity: 0, transform: to + ' scale(0.8)' }], 420, EASE.move);
    }
  }

  function verdict(fb) {
    if (!fb) return;
    anim(fb, [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], T.enter);
    pop(fb.querySelector('.ico'), 90, 0.6);
    draw(fb.querySelector('.ico path'), 320, 180);
  }

  // The stamp strikes the card, then the sample is solved step by step:
  // a number, its line, and the place this step fills.
  function sample(root, delay) {
    const box = root.querySelector('.sample.stamped');
    if (!box) return;
    anim(box.querySelector('.stamp'), [{ opacity: 0, transform: 'rotate(-12deg) scale(1.7)' }, { opacity: 1, offset: 0.45 }, { opacity: 1, transform: 'rotate(-5deg) scale(1)' }], 440, { delay, ease: EASE.pop });
    const start = delay + 700, each = 1100;
    const steps = [...box.querySelectorAll('.way li')], fills = (box.dataset.fills || '').split(',').filter(Boolean).map(Number);
    steps.forEach((li, i) => {
      const d = start + i * each, rail = li.querySelector('.rail');
      pop(li.querySelector('.num'), d, 0.5);
      appear(li.querySelector('.say'), d + 120, 10);
      if (rail) anim(rail, [{ opacity: 0, transform: 'scaleY(0)' }, { opacity: 1, offset: 0.05 }, { opacity: 1, transform: 'none' }], 520, { delay: d + each - 500, ease: EASE.move });
    });
    box.querySelectorAll('.slot.filled, .pcell.ok').forEach((n, i) => {
      const d = steps.length ? start + (i in fills ? fills[i] : steps.length - 1) * each + 480 : start + i * 520;
      anim(n, [{ color: 'transparent', backgroundColor: '#fff', borderColor: LINE }, {}], 320, { delay: d, ease: 'ease' });
      swell(n, d);
    });
  }

  /* ---------- levels, the help sheet, the end of a lesson ---------- */

  // The sky fades into the page and back.
  function veil(wasLevel) {
    if (!live() || !wasLevel) return;
    const v = document.createElement('div');
    v.className = 'veil ' + wasLevel;
    document.body.append(v);
    leave(v, FADE, T.move, { ease: 'ease' });
    fromSky = wasLevel === 'level-cover';
  }

  // The page goes dark, the card comes up from the bottom edge and leaves the same way.
  const CLEAR = 'rgba(11, 26, 48, 0)', away = (card) => 'translateY(' + (innerHeight - rectOf(card).top) + 'px)';
  function sheetIn(sheet, delay) {
    const card = sheet.firstChild, d = delay || 0;
    anim(sheet, [{ backgroundColor: CLEAR }, {}], T.sheet, { delay: d, ease: 'ease' });
    anim(card, still.matches ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: away(card) }, { transform: 'none' }], T.sheet, { delay: d, ease: EASE.move });
    sample(sheet, d + 420);
  }
  function sheetOut(sheet) {
    if (!live()) return sheet.remove();
    sheet.classList.add('closing');
    const card = sheet.firstChild;
    anim(card, still.matches ? FADE : [{ transform: 'none' }, { transform: away(card) }], T.sheetOut, { ease: EASE.move, last: true });
    leave(sheet, [{}, { backgroundColor: CLEAR }], T.sheetOut, { ease: 'ease' });
    sheetUntil = performance.now() + T.sheetOut * rate;
  }

  function lessonDone() {
    const m = app.querySelector('.cover .mascot');
    if (m) { m.style.transformOrigin = '50% 90%'; pop(m, 260, 0.7); }
    app.querySelectorAll('.badges .badge').forEach((n, i) => pop(n, 520 + i * 70, 0.7));
    anim(app.querySelector('.lbar .done'), [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], 600, { delay: 420, ease: EASE.move });
  }

  /* ---------- teaching: one step at a time, slowly ---------- */

  // A thing lifts off, goes over in an arc and lands. Across and up run on different curves: that makes the arc.
  function carry(content, from, to, cls, delay, ms, o) {
    const b = rectOf(to), out = document.createElement('div'), chip = document.createElement('div');
    const w = o.w || b.width, h = o.h || b.height;
    out.className = 'fly';
    chip.className = cls;
    chip.append(...content);
    out.append(chip);
    Object.assign(out.style, { left: b.left + (b.width - w) / 2 + 'px', top: b.top + (b.height - h) / 2 + 'px', width: w + 'px', height: h + 'px', fontSize: getComputedStyle(to).fontSize });
    document.body.append(out);
    const dx = from.left + from.width / 2 - b.left - b.width / 2, dy = from.top + from.height / 2 - b.top - b.height / 2;
    const up = 0.26, land = 0.86;
    anim(out, [
      { transform: 'translateX(' + dx + 'px)' },
      { transform: 'translateX(' + dx + 'px)', offset: up, easing: 'cubic-bezier(0.5, 0, 0.3, 1)' },
      { transform: 'none', offset: land },
      { transform: 'none' },
    ], ms, { delay, ease: 'linear', last: true });
    anim(chip, [
      { opacity: 0, transform: 'translateY(' + dy + 'px) scale(0.8)', boxShadow: FLAT, easing: 'ease-out' },
      { opacity: 1, transform: 'translateY(' + (dy - 6) + 'px) scale(1.14)', boxShadow: RAISED, offset: up, easing: 'cubic-bezier(0.2, 0.6, 0.2, 1)' },
      { opacity: 1, transform: 'none', boxShadow: FLAT, offset: land, easing: 'ease' },
      { opacity: 0, transform: 'none', boxShadow: FLAT },
    ], ms, { delay, ease: 'linear', last: true });
    setTimeout(() => out.remove(), (ms + delay) * rate + lag() + 60);
    return delay + ms * land;
  }

  // The value itself travels from where it lives to where it belongs.
  function fly(from, to, delay) {
    if (!to || !live() || still.matches) return;
    let end = 0;
    [].concat(from).forEach((a, i) => {
      end = carry([...(a.node || to).childNodes].map((n) => n.cloneNode(true)), a.r, to, 'chip', (delay || 0) + i * 260, T.step + 260, {});
    });
    anim(to, [{ color: 'transparent' }, { color: 'transparent' }], end, { ease: 'linear' });
    swell(to, end);
  }

  // The hint box: the lamp comes down from the word «Подсказка», lights up, and the text follows.
  function light(box) {
    const lamp = box.querySelector('.bulb');
    anim(box, [{ opacity: 0, transform: 'scale(0.96)' }, { opacity: 1, transform: 'none' }], T.enter, { delay: 40 });
    appear(box.querySelector('p > span'), 240, 0, 6);
    const link = [...app.querySelectorAll('.topbar .link')].find((n) => n.textContent === 'Подсказка');
    if (!lamp || !live()) return;
    let on = 200;
    if (link && !still.matches) {
      const c = lamp.cloneNode(true);
      c.classList.add('off');
      on = carry([c], rectOf(link), lamp, 'lampfly', 0, 620, {});
      anim(lamp, [{ opacity: 0 }, { opacity: 0 }], on, { ease: 'linear' });
    }
    anim(lamp.querySelector('path'), [{ fill: 'rgba(255, 200, 40, 0)' }, {}], 260, { delay: on, ease: 'ease' });
    swell(lamp, on);
    anim(lamp.querySelector('.rays'), [
      { opacity: 1, strokeDasharray: '1 1', strokeDashoffset: 1 },
      { opacity: 1, strokeDasharray: '1 1', strokeDashoffset: 0, offset: 0.4 },
      { opacity: 0, strokeDasharray: '1 1', strokeDashoffset: 0 },
    ], 900, { delay: on });
  }

  const tint = (n, delay) => anim(n, [{ backgroundColor: '#fff' }, { backgroundColor: BLUE_BG, offset: 0.25 }, { backgroundColor: BLUE_BG, offset: 0.75 }, {}], 1200, { delay, ease: 'ease' });

  // Everything that decides about a cell lights up, then the value appears.
  function sweep(around, to) {
    around.forEach((n, i) => tint(n, i * 35));
    if (!to || !live() || still.matches) return;
    anim(to, [{ color: 'transparent' }, { color: 'transparent' }], 800, { ease: 'linear' });
    swell(to, 800);
  }

  // «This one»: a cell rises and comes back, one after another.
  function lift(nodes) {
    nodes.forEach((n, i) => {
      anim(n, [
        { transform: 'none', boxShadow: FLAT },
        { transform: 'translateY(-10px) scale(1.05)', boxShadow: RAISED, offset: 0.35 },
        { transform: 'translateY(-10px) scale(1.05)', boxShadow: RAISED, offset: 0.6 },
        { transform: 'none', boxShadow: FLAT },
      ], 820, { delay: 200 + i * 380, ease: 'ease-in-out' });
    });
  }

  // For canvas: fn gets 0..1. Returns a function that stops it.
  function run(ms, fn, delay) {
    if (!live() || still.matches) { fn(1); return () => {}; }
    let id = 0, t0 = 0;
    const start = lag() + (delay || 0);
    const tick = (t) => {
      if (!t0) t0 = t;
      const x = Math.min(1, Math.max(0, (t - t0 - start) / (ms * rate)));
      fn(x < 0.5 ? 2 * x * x : 1 - 2 * (1 - x) * (1 - x));
      if (x < 1) id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }

  return {
    EASE, T, anim, look, play, appear, pop, swell, draw, verdict, veil, sheetIn, sheetOut, lessonDone, fly, press, sweep, tint, lift, run,
    back() { back = true; },
    mute(v) { muted = v; },
    slow(v) { rate = v; },   // for checking by eye: Motion.slow(5)
  };
})();
