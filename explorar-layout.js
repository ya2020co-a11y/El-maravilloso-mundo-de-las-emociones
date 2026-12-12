// Explorar: ajusta la escena a la ventana con una sola escala para todas las capas.
// Coordenadas de la ilustración: 1659 × 948. Zona que siempre debe verse (todos los monstruos):
// x 230–1400, y 0–910. La navegación ocupa x 618–1585 en la franja de papel de arriba.
(() => {
  const root = document.querySelector('.explorar');
  const scroller = document.querySelector('.garden-scroll');
  if (!root || !scroller) return;
  const REF_W = 1659, REF_H = 948;
  const SAFE = {x0: 230, x1: 1400, y1: 910};
  const NAV = {x0: 618, x1: 1585, margin: 30};
  const PAN_RATIO = 1.25; // por debajo de esta proporción (ventana alta o estrecha) se recorre de lado

  let lastW = 0, lastH = 0;
  function layout() {
    const W = document.documentElement.clientWidth;
    const H = window.innerHeight;
    if (W === lastW && H === lastH) return;
    lastW = W; lastH = H;
    root.style.setProperty('--vh', `${H}px`);
    const pan = W <= 900 || W / H < PAN_RATIO;
    root.classList.toggle('is-pan', pan);
    root.classList.toggle('is-fit', !pan);
    if (pan) {
      root.style.setProperty('--gw', `${REF_W * Math.max(H / REF_H, W / REF_W)}px`);
      // la barra de desplazamiento (si ocupa sitio) se descuenta del alto
      const bar = scroller.offsetHeight - scroller.clientHeight;
      if (bar > 0) root.style.setProperty('--gw', `${REF_W * Math.max((H - bar) / REF_H, W / REF_W)}px`);
      return;
    }
    // Cubrir la ventana sin perder la zona segura.
    let s = Math.max(W / REF_W, H / REF_H);
    s = Math.min(s, W / (SAFE.x1 - SAFE.x0), H / SAFE.y1);
    const gw = REF_W * s, gh = REF_H * s;
    const cx = (SAFE.x0 + SAFE.x1) / 2;
    const ox = gw >= W ? Math.min(0, Math.max(W - gw, W / 2 - cx * s)) : (W - gw) / 2;
    const oy = gh >= H ? 0 : 0; // arriba siempre: ahí está la navegación
    // Navegación: misma escala; se desplaza a la izquierda solo si se saldría por la derecha.
    const navRight = ox + NAV.x1 * s;
    const navx = ox + Math.min(0, W - NAV.margin * s - navRight);
    root.style.setProperty('--gw', `${gw}px`);
    root.style.setProperty('--ox', `${ox}px`);
    root.style.setProperty('--oy', `${oy}px`);
    root.style.setProperty('--navx', `${navx}px`);
  }
  layout();
  window.addEventListener('resize', layout);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', layout);
})();
