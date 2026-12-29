'use strict';

/* The big furry badge a person can turn: one for the whole notebook, moved from window to window.
   The 3D part (fur3d.js, 600 KB) loads by itself after the first exercise opens. No 3D on this device: the flat badge stays in its place. */
const Furry = (() => {
  const url = ((document.currentScript || {}).src || '').replace('furry.js', 'fur3d.js');   // same folder, same version
  let stand = null, it = null, busy = null, shown = '', broken = false;

  const load = () => window.furBadge ? Promise.resolve() : new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = url; s.onload = ok; s.onerror = no;
    document.head.append(s);
  });
  const label = (now, back) => 'Эмблема «' + now.name + '»' + (back ? ', оборот' : '') + '. Нажмите, чтобы повернуть';
  function off() { broken = true; it = null; if (stand) stand.remove(); stand = null; }

  // Grow the badge of this section ahead of time, in small slices, while the person is busy with the exercise.
  function ready(name) {
    if (broken || shown === name) return busy || Promise.resolve();
    shown = name;
    busy = (busy || Promise.resolve()).then(async () => {
      if (broken || shown !== name) return;
      try {
        if (it) { await it.show(name, name, false); return; }
        await load();
        stand = el('div', { class: 'furry-3d', role: 'button', tabindex: '0' });
        it = await window.furBadge(stand, { name, view: 246, hairs: 62000, arrive: false, label });
        it.renderer.domElement.addEventListener('webglcontextlost', off);
      } catch (e) { off(); }
    });
    return busy;
  }

  // A place for the badge. It flies in with this many half turns; until it is grown the flat one stands there.
  function place(name, half) {
    const box = el('div', { class: 'furry' }, badge(name));
    ready(name).then(() => {
      if (!it || !box.isConnected || it.now.name !== name) return;
      box.replaceChildren(stand);
      it.arrive(half);
    });
    return box;
  }
  return { ready, place, get it() { return it; } };
})();
