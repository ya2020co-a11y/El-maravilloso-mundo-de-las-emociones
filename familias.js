// Familias: el monstruo de colores pasea por la hierba de un lado a otro, con pequeñas pausas.
(() => {
  const stage = document.getElementById('stage');
  const scroller = document.getElementById('scroller');
  const monster = document.getElementById('monstruo');
  const HOME = 1412, W = 134;            // posición y ancho en la ilustración (px de la referencia)
  const LEFT = 985;                      // no pasa por delante del niño del jersey verde
  const SPEED = 38;                      // px de la referencia por segundo
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  let x = HOME, dir = -1, pause = 1.2, last = 0;

  // Tramo visible de la ilustración, para que el monstruo nunca se salga de la pantalla.
  const range = () => {
    const s = stage.getBoundingClientRect(), v = scroller.getBoundingClientRect();
    const u = s.width / 1585;
    const visL = (Math.max(v.left, 0) - s.left) / u, visR = (Math.min(v.right, innerWidth) - s.left) / u;
    const hi = Math.min(HOME, visR - W - 8);
    const lo = Math.max(LEFT, visL + 8);
    return lo < hi ? [lo, hi] : [Math.min(lo, hi), Math.min(lo, hi)];
  };

  const step = t => {
    const dt = Math.min((t - (last || t)) / 1000, .1); last = t;
    const [lo, hi] = range();
    if (pause > 0) {
      pause -= dt;
      monster.classList.remove('andando');
    } else {
      x += dir * SPEED * dt;
      if (x <= lo) { x = lo; dir = 1; pause = .8 + Math.random() * 1.2; }
      else if (x >= hi) { x = hi; dir = -1; pause = 1.5 + Math.random() * 1.5; }
      monster.classList.toggle('andando', pause <= 0);
    }
    x = Math.min(Math.max(x, lo), hi);
    monster.style.setProperty('--mx', x.toFixed(2));
    frame = requestAnimationFrame(step);
  };
  let frame = 0;
  const start = () => {
    cancelAnimationFrame(frame); last = 0;
    if (reduce.matches) { monster.classList.remove('andando'); const [, hi] = range(); monster.style.setProperty('--mx', hi); return; }
    frame = requestAnimationFrame(step);
  };
  reduce.addEventListener('change', start);
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancelAnimationFrame(frame); else start(); });

  // En pantallas estrechas la escena se recorre deslizando: empieza centrada en el tablón del foro.
  if (scroller.scrollWidth > scroller.clientWidth) {
    const u = stage.getBoundingClientRect().width / 1585;
    // Si se ve el bocadillo del niño, se centra un poco más a la derecha para que quepa entero.
    const centro = document.getElementById('bocadillo') ? 930 : 785;
    scroller.scrollLeft = centro * u - scroller.clientWidth / 2;
  }
  start();
})();

// Bocadillo de bienvenida: desaparece al pulsar «¡Vale!».
(() => {
  const b = document.getElementById('bocadillo');
  if (!b) return;
  b.querySelector('.bocadillo-ok').addEventListener('click', () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { b.hidden = true; return; }
    b.classList.add('cerrando');
    b.addEventListener('animationend', () => { b.hidden = true; }, { once: true });
  });
})();
