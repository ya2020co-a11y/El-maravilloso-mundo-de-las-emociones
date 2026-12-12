// «Salir de la casita»: el monstruo de colores sentado en el banco de la ventana.
// Se ancla a un punto del panorama y sigue la vista al girar o hacer zoom.
// No modifica el resto del juego: solo lee casita.view.
const W = 6144, H = 3072;
const ANCHOR = { u: 4140, v: 1872 };   // centro del banco bajo la ventana (pies del monstruo)
const SIZE = 430;                      // altura del monstruo en píxeles del panorama

const CSS = `
.salir{position:absolute;left:0;top:0;z-index:2;display:block;padding:0;border:0;background:none;cursor:pointer;
  transform-origin:50% 100%;will-change:transform;-webkit-tap-highlight-color:transparent}
.salir[hidden]{display:none}
.salir img{display:block;width:100%;height:auto;filter:drop-shadow(0 6px 8px #4e2a1755);transform-origin:50% 100%;transition:transform .25s}
.salir:hover img,.salir:focus-visible img{animation:salir-wiggle .9s ease-in-out infinite}
.salir:focus-visible{outline:3px solid #65428b;outline-offset:6px;border-radius:18px}
.salir-bubble{position:absolute;left:62%;bottom:86%;white-space:nowrap;pointer-events:none;
  padding:.45em .95em .35em;border-radius:1.1em;background:#fbf2df;border:2px solid #4e2a17;color:#4e2a17;
  font:700 var(--fs,18px)/1.1 "Baloo 2",system-ui,sans-serif;box-shadow:0 6px 18px #4e2a1730;transition:transform .25s}
.salir-bubble::after{content:'';position:absolute;left:1.1em;bottom:-.62em;width:.9em;height:.9em;background:#fbf2df;
  border-right:2px solid #4e2a17;border-bottom:2px solid #4e2a17;transform:rotate(45deg) skew(8deg,8deg)}
.salir:hover .salir-bubble,.salir:focus-visible .salir-bubble{transform:scale(1.06) rotate(-2deg)}
@keyframes salir-wiggle{0%,100%{transform:rotate(0)}25%{transform:rotate(-5deg) translateY(-3%)}75%{transform:rotate(5deg) translateY(-3%)}}
@media (prefers-reduced-motion:reduce){.salir:hover img,.salir:focus-visible img{animation:none}}
`;

export function mountSalir(container, casita, href) {
  const style = document.createElement('style'); style.textContent = CSS; document.head.append(style);
  const a = document.createElement('a');
  a.className = 'salir'; a.href = href; a.setAttribute('aria-label', 'Salir de la casita');
  a.innerHTML = '<img src="./assets/salir-monstruo.webp" alt="" width="349" height="420" draggable="false"><span class="salir-bubble" aria-hidden="true">Salir de la casita</span>';
  container.append(a);
  // El clic no debe empezar un arrastre del panorama.
  a.addEventListener('pointerdown', (e) => e.stopPropagation());

  const cv = casita.renderer.domElement;
  const lam = (ANCHOR.u / W - 0.5) * 2 * Math.PI, phi = (0.5 - ANCHOR.v / H) * Math.PI;
  const d = [Math.cos(phi) * Math.sin(lam), Math.sin(phi), -Math.cos(phi) * Math.cos(lam)];
  let prev = '';
  const tick = () => {
    const { yaw, pitch, fov } = casita.view;
    const w = cv.clientWidth, h = cv.clientHeight;
    const key = `${yaw.toFixed(4)}|${pitch.toFixed(4)}|${fov.toFixed(3)}|${w}|${h}`;
    if (key !== prev) {
      prev = key;
      // Misma óptica que panorama.js (proyección estereográfica).
      const f = Math.min(h, 1.3 * w) / (4 * Math.tan((fov * Math.PI / 180) / 4));
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      const fw = [sy * cp, sp, -cy * cp], rt = [cy, 0, sy];
      const up = [rt[1] * fw[2] - rt[2] * fw[1], rt[2] * fw[0] - rt[0] * fw[2], rt[0] * fw[1] - rt[1] * fw[0]];
      const dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
      const z = dot(d, fw), x = dot(d, rt), y = dot(d, up);
      const th = Math.acos(Math.max(-1, Math.min(1, z)));
      if (th > 1.75) { a.hidden = true; }
      else {
        a.hidden = false;
        const n = Math.hypot(x, y) || 1, r = 2 * Math.tan(th / 2) * f;
        const sx = w / 2 + r * x / n, syy = h / 2 - r * y / n;
        // Escala local de la proyección: d r/dθ = f / cos²(θ/2).
        const k = f / Math.cos(th / 2) ** 2 * (2 * Math.PI / W);
        const ph = Math.max(70, Math.min(260, SIZE * k));
        const pw = ph * 349 / 420;
        a.style.width = `${pw}px`;
        a.style.setProperty('--fs', `${Math.max(14, Math.min(22, ph * 0.13))}px`);
        a.style.transform = `translate(${sx - pw / 2}px, ${syy - ph}px)`;
      }
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  return a;
}
