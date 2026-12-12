// Guía de Explorar: bocadillo del monstruo de la alegría, halos dorados y etiquetas de papel.
// Script independiente: no cambia las animaciones de los monstruos.
(() => {
  const garden = document.getElementById('garden');
  const bubble = garden && garden.querySelector('.guia-bocadillo');
  if (!bubble) return;
  const go = bubble.querySelector('.guia-vamos');
  const halos = garden.querySelector('.guia-halos');
  const stars = garden.querySelector('.guia-estrellas');
  const scroller = document.querySelector('.garden-scroll');
  const alegriaHit = garden.querySelector('.monster[data-emotion="alegria"] .monster-hit');
  const ORDER = ['sorpresa', 'calma', 'tristeza', 'miedo', 'enfado'];
  const STEP = 650; // ms entre un monstruo y el siguiente

  // Bocadillo: aparece al entrar en la página y solo se cierra con «¡Vamos a explorar!».
  // Si ya se cerró, pulsar el monstruo amarillo lo vuelve a abrir.
  let hideTimer = 0;
  const openBubble = () => {
    clearTimeout(hideTimer);
    bubble.classList.remove('is-leaving');
    bubble.hidden = false;
    alegriaHit.setAttribute('aria-expanded', 'true');
    requestAnimationFrame(() => requestAnimationFrame(() => bubble.classList.add('is-visible')));
  };
  const closeBubble = () => {
    bubble.classList.remove('is-visible');
    bubble.classList.add('is-leaving');
    alegriaHit.setAttribute('aria-expanded', 'false');
    hideTimer = setTimeout(() => { bubble.hidden = true; bubble.classList.remove('is-leaving'); }, 750);
  };
  alegriaHit.addEventListener('click', () => { if (bubble.hidden || !bubble.classList.contains('is-visible')) openBubble(); });

  // Notas de piano (Web Audio, sin archivos): do, re, mi, fa, sol en el orden de las etiquetas.
  // Suenan al aparecer cada etiqueta y cada vez que se pulsa ese monstruo.
  const NOTA = {sorpresa: 261.63, calma: 293.66, tristeza: 329.63, miedo: 349.23, enfado: 392.0};
  let ac = null;
  const audio = () => {
    if (!ac) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ac = new AC(); }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  };
  function piano(k) {
    const f = NOTA[k], c = f && audio(); if (!c) return;
    const t = c.currentTime + 0.01;
    const out = c.createGain(); out.gain.value = 0.32;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass';
    lp.frequency.setValueAtTime(f * 9, t); lp.frequency.exponentialRampToValueAtTime(f * 3, t + 0.8);
    lp.connect(out); out.connect(c.destination);
    [[1, 1, 1.6], [2, .45, 1.0], [3, .22, .7], [4, .12, .5], [5, .06, .35]].forEach(([n, a, d]) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.value = f * n * (1 + .0004 * n * n);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + .006);
      g.gain.exponentialRampToValueAtTime(a * .35, t + .12); g.gain.exponentialRampToValueAtTime(.0001, t + d);
      o.connect(g); g.connect(lp); o.start(t); o.stop(t + d + .05);
    });
  }
  ORDER.forEach(k => {
    const hit = garden.querySelector(`.monster[data-emotion="${k}"] .monster-hit`);
    if (hit) hit.addEventListener('click', () => piano(k));
  });

  // Halos dorados con estrellas: una vuelta cada vez que se pulsa «¡Vamos a explorar!».
  const box = k => {
    const hit = garden.querySelector(`.monster[data-emotion="${k}"] .monster-hit`);
    const v = n => parseFloat(hit.style.getPropertyValue(n));
    return {x: v('--x'), y: v('--y'), w: v('--w'), h: v('--h')};
  };
  const once = (el, ms) => { const end = () => el.remove(); el.addEventListener('animationend', end, {once: true}); setTimeout(end, ms); };
  function light(k) {
    const b = box(k);
    const halo = document.createElement('div');
    halo.className = 'guia-halo';
    halo.style.cssText = `--x:${b.x};--y:${b.y};--w:${b.w};--h:${b.h}`;
    halos.append(halo); once(halo, 3200);
    const spots = [[-.12, .05], [1.02, .1], [.5, -.18], [.92, .62], [-.08, .58]];
    spots.forEach(([fx, fy], i) => {
      const s = document.createElement('img');
      s.className = 'guia-estrella'; s.alt = '';
      s.src = `assets/explorar/${i % 3 === 2 ? 'guia-estrella-naranja' : 'guia-estrella'}.webp`;
      const size = 26 + (i % 3) * 6;
      s.style.cssText = `--sx:${(b.x + fx * b.w - size / 2).toFixed(1)};--sy:${Math.max(96, b.y + fy * b.h - size / 2).toFixed(1)};--ss:${size};--sd:${(i * .12).toFixed(2)}s`;
      stars.append(s); once(s, 3000);
    });
  }
  go.addEventListener('click', () => {
    audio(); // se prepara el audio con el gesto del usuario
    closeBubble();
    if (scroller && document.querySelector('.explorar.is-pan')) {
      scroller.scrollTo({left: (scroller.scrollWidth - scroller.clientWidth) * 0.42, behavior: 'smooth'});
    }
    ORDER.forEach((k, i) => timers.push(setTimeout(() => { light(k); showLabel(k); piano(k); }, 450 + i * STEP)));
  });

  // Etiquetas: aparecen (papel y texto a la vez) cuando su monstruo se ilumina y se quedan
  // hasta salir de la página.
  const timers = [];
  function showLabel(k) {
    const label = garden.querySelector(`.guia-etiqueta[data-for="${k}"]`);
    if (label) label.classList.add('is-shown');
  }

  // Estado inicial: al entrar (o al volver con el botón Atrás) solo se ve el bocadillo.
  function reset() {
    timers.splice(0).forEach(clearTimeout);
    garden.querySelectorAll('.guia-etiqueta.is-shown').forEach(l => l.classList.remove('is-shown'));
    halos.replaceChildren(); stars.replaceChildren();
    bubble.hidden = true; bubble.classList.remove('is-visible', 'is-leaving');
    setTimeout(openBubble, 350);
    if (scroller && document.querySelector('.explorar.is-pan')) scroller.scrollLeft = 0; // en móvil, que se vea el bocadillo
  }
  if (document.readyState === 'complete') reset(); else window.addEventListener('load', reset);
  window.addEventListener('pageshow', e => { if (e.persisted) reset(); });
})();
