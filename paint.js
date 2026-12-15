(() => {
  const intro = document.querySelector('.paint-intro');
  const lab = document.querySelector('#paint-lab');
  if (!intro || !lab) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let introTimer;
  function finish() {
    clearTimeout(introTimer);
    intro.hidden = true;
  }
  intro.addEventListener('animationend', e => {
    if (e.target === intro && e.animationName === 'paint-exit') finish();
  });
  if (!intro.hidden) introTimer = setTimeout(finish, 1500);
  lab.querySelector('.replay-painter').addEventListener('click', () => {
    if (reduced.matches) return;
    finish();
    requestAnimationFrame(() => requestAnimationFrame(() => {
      intro.hidden = false;
      introTimer = setTimeout(finish, 1500);
    }));
  });
  reduced.addEventListener('change', e => { if (e.matches) finish(); });

  const swatches = Array.from(lab.querySelectorAll('[data-ink]'));
  const pieces = Array.from(lab.querySelectorAll('[data-piece]'));
  const shapes = lab.querySelector('.paint-shapes');
  const status = lab.querySelector('.paint-status');
  const root = document.documentElement;
  let chosen = swatches[0];
  let pointer = null;
  function announce(message) { status.textContent = message; }
  function select(ink) {
    chosen = ink;
    swatches.forEach(btn => btn.setAttribute('aria-pressed', String(btn === ink)));
    announce(ink.dataset.name + ' selected.');
  }
  function fill(piece, ink, speak = true) {
    if (!piece || !shapes.contains(piece) || piece.dataset.colour === ink.dataset.name) return;
    piece.style.setProperty('--piece', ink.dataset.ink);
    piece.dataset.colour = ink.dataset.name;
    piece.setAttribute('aria-label', piece.dataset.label + ', ' + ink.dataset.name);
    piece.classList.remove('painted');
    requestAnimationFrame(() => requestAnimationFrame(() => piece.classList.add('painted')));
    if (speak) announce(piece.dataset.label + ' painted ' + ink.dataset.name + '.');
  }
  swatches.forEach(btn => btn.addEventListener('click', () => select(btn)));
  shapes.addEventListener('click', e => fill(e.target.closest('[data-piece]'), chosen));
  shapes.addEventListener('pointerdown', e => {
    const piece = e.target.closest('[data-piece]');
    if (!piece || !e.isPrimary || e.button !== 0) return;
    pointer = e.pointerId;
    fill(piece, chosen);
  });
  shapes.addEventListener('pointermove', e => {
    if (pointer !== e.pointerId) return;
    const piece = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-piece]');
    fill(piece, chosen);
  });
  for (const kind of ['pointerup','pointercancel']) {
    window.addEventListener(kind, e => { if (pointer === e.pointerId) pointer = null; });
  }
  window.addEventListener('blur', () => { pointer = null; });
  lab.querySelector('[data-tint]').addEventListener('click', () => {
    root.style.setProperty('--page-ink', chosen.dataset.ink);
    root.classList.add('painted-page');
    announce('Page tinted ' + chosen.dataset.name + '.');
  });
  lab.querySelector('[data-shuffle]').addEventListener('click', () => {
    const colours = [...swatches];
    pieces.forEach(piece => {
      let i = Math.floor(Math.random() * colours.length);
      if (colours[i].dataset.name === piece.dataset.colour && colours.length > 1) i = (i + 1) % colours.length;
      fill(piece, colours.splice(i, 1)[0], false);
    });
    announce('A new colour mix was applied.');
  });
  lab.querySelector('[data-reset]').addEventListener('click', () => {
    pieces.forEach(piece => {
      piece.style.removeProperty('--piece');
      piece.removeAttribute('data-colour');
      piece.setAttribute('aria-label', piece.dataset.label);
      piece.classList.remove('painted');
    });
    root.classList.remove('painted-page');
    root.style.removeProperty('--page-ink');
    select(swatches[0]);
    announce('Original colours restored.');
  });
  lab.hidden = false;
})();
