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
    closeBubble();
    if (scroller && document.querySelector('.explorar.is-pan')) {
      scroller.scrollTo({left: (scroller.scrollWidth - scroller.clientWidth) * 0.42, behavior: 'smooth'});
    }
    ORDER.forEach((k, i) => timers.push(setTimeout(() => { light(k); showLabel(k); }, 450 + i * STEP)));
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
