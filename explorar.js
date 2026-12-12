// Explorar: los monstruos se animan solo cuando el puntero se acerca.
(() => {
  const garden = document.getElementById('garden');
  const groups = [...garden.querySelectorAll('.monster')];
  const NEAR = 60; // distancia de activación en píxeles de la referencia

  const setNear = (g, on) => g.classList.toggle('is-near', on);

  let pointer = null, frame = 0;
  const update = () => {
    frame = 0;
    if (!pointer) return;
    const scale = garden.getBoundingClientRect().width / 1659;
    const reach = Math.max(28, NEAR * scale);
    for (const g of groups) {
      if (g.dataset.locked) continue;
      const r = g.querySelector('.monster-hit').getBoundingClientRect();
      const dx = Math.max(r.left - pointer.x, 0, pointer.x - r.right);
      const dy = Math.max(r.top - pointer.y, 0, pointer.y - r.bottom);
      setNear(g, Math.hypot(dx, dy) <= reach);
    }
  };
  document.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    pointer = {x: e.clientX, y: e.clientY};
    if (!frame) frame = requestAnimationFrame(update);
  }, {passive: true});
  document.addEventListener('pointerleave', () => { pointer = null; groups.forEach(g => g.dataset.locked || setNear(g, false)); });
  window.addEventListener('scroll', () => { if (pointer && !frame) frame = requestAnimationFrame(update); }, {passive: true, capture: true});

  // En pantallas táctiles no hay "acercarse": un toque anima al monstruo un momento.
  for (const g of groups) {
    const hit = g.querySelector('.monster-hit');
    hit.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'touch') return;
      setNear(g, true); clearTimeout(g._t); g._t = setTimeout(() => setNear(g, false), 1600);
    });
    hit.addEventListener('focus', () => { if (!hit.matches(':focus-visible')) return; g.dataset.locked = '1'; setNear(g, true); });
    hit.addEventListener('blur', () => { delete g.dataset.locked; setNear(g, false); });
  }

  // Móvil: el jardín se recorre deslizando; empezamos centrados en el camino.
  const scroller = document.querySelector('.garden-scroll');
  const center = () => { if (scroller.scrollWidth > scroller.clientWidth) scroller.scrollLeft = (scroller.scrollWidth - scroller.clientWidth) * 0.42; };
  if (document.readyState === 'complete') center(); else window.addEventListener('load', center);
})();
