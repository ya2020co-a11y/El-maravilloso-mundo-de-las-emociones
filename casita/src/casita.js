// La casita de las emociones — immersive 360° illustrated house.
// Usage:  const casita = await createCasita(containerEl, { onSelect(corner) {...} });
import * as THREE from 'three';
import { PANO, CORNERS } from './pano-config.js';
import { createPanorama } from './panorama.js';
import { PanoControls } from './controls.js';
import { mountUI } from './ui.js';
import { mountShelf } from './shelf.js';
import { mountEmotions } from './emotions.js';
import { mountPalabras } from './palabras.js';
import { mountCalma } from './calma.js';

export async function createCasita(container, opts = {}) {
  const { startCorner = null, maxDpr = 2, ui = true, onSelect = null, onHover = null, onProgress = null } = opts;

  container.classList.add('casita');
  const UI = ui ? mountUI(container, CORNERS) : null;
  const progress = (p, msg) => { UI?.progress(p, msg); onProgress?.(p, msg); };
  progress(0.03, 'Abriendo la puerta de la casita…');

  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false, depth: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  const cv = renderer.domElement;
  cv.className = 'casita-canvas'; cv.tabIndex = 0;
  cv.setAttribute('role', 'img');
  cv.setAttribute('aria-label', 'Vista 360° de la casita de las emociones. Arrastra para mirar alrededor; usa las flechas del teclado.');
  container.prepend(cv);

  const pano = await createPanorama(renderer, {
    onProgress: (got, total) => {
      const mb = (n) => (n / 1048576).toFixed(1);
      progress(0.05 + 0.85 * (total ? got / total : 0.5), total ? `Pintando la casita… ${mb(got)} de ${mb(total)} MB` : `Pintando la casita… ${mb(got)} MB`);
    },
  });
  progress(0.95, 'Preparando los rincones…');

  const start = startCorner ? CORNERS.find((c) => c.id === startCorner) : null;
  const dummy = new THREE.PerspectiveCamera();
  const controls = new PanoControls(dummy, cv, {
    yaw: start ? start.yaw : PANO.startYaw, pitch: PANO.startPitch,
    fov: PANO.fov, minFov: PANO.minFov, maxFov: PANO.maxFov, minPitch: -89, maxPitch: 89,
  });
  controls.onInteract = () => UI?.hideHint();

  let dirty = true;
  const resize = () => {
    renderer.setSize(container.clientWidth || 1, container.clientHeight || 1, false);
    dirty = true;
  };
  const ro = new ResizeObserver(resize); ro.observe(container); resize();

  // ---- interactive regions ----
  let hover = null, pointerXY = null;
  const glow = CORNERS.map(() => 0);
  const view = () => ({ yaw: controls.yaw, pitch: controls.pitch, fov: controls.fov });
  const pick = (x, y) => {
    const r = cv.getBoundingClientRect();
    return pano.pick(x - r.left, y - r.top, r.width, r.height, view());
  };
  const setHover = (c) => {
    if (c?.id === hover?.id) return;
    hover = c; cv.style.cursor = c ? 'pointer' : '';
    onHover?.(c); dirty = true;
  };
  cv.addEventListener('pointermove', (e) => {
    pointerXY = [e.clientX, e.clientY];
    if (e.pointerType === 'mouse' && !controls.dragging) setHover(pick(e.clientX, e.clientY));
  });
  cv.addEventListener('pointerleave', () => { pointerXY = null; setHover(null); });
  cv.addEventListener('pointerup', (e) => {
    if (controls.moved > 7) return;
    const c = pick(e.clientX, e.clientY);
    if (c) select(c);
  });
  cv.addEventListener('keydown', (e) => { if (e.key === 'Enter' && hover) select(hover); });

  function select(c) {
    setHover(c);
    controls.lookAt(c.yaw, 0);
    const handled = onSelect ? onSelect(c) : undefined;
    container.dispatchEvent(new CustomEvent('casita:select', { detail: c }));
    if (handled !== false && UI) UI.openPanel(c);
  }
  function lookAtCorner(id, open = false) {
    const c = CORNERS.find((k) => k.id === id);
    if (!c) return;
    controls.lookAt(c.yaw, 0);
    setHover(c);
    if (open) select(c);
  }
  // Views opened from a corner's panel button (Rincón de los cuentos → estantería).
  const shelf = mountShelf(container, { onBook: opts.onBook, onClose: () => cv.focus({ preventScroll: true }) });
  const emociones = mountEmotions(container, { onComplete: opts.onEmotions, onClose: () => cv.focus({ preventScroll: true }) });
  const palabras = mountPalabras(container, { onClose: () => cv.focus({ preventScroll: true }) });
  const calma = mountCalma(container, { onClose: () => cv.focus({ preventScroll: true }) });
  const views = { estanteria: shelf, emociones, palabras, calma };
  function openView(name) { views[name]?.open(); }

  UI?.bind({
    onAction: (c) => openView(c.action.view),
    onNav: (id) => lookAtCorner(id),
    onOpen: (id) => lookAtCorner(id, true),
    onZoom: (f) => controls.zoomBy(f),
    onFullscreen: () => toggleFullscreen(container),
    onPanelClose: () => cv.focus({ preventScroll: true }),
  });

  // ---- loop: render only when something changes ----
  let last = performance.now(), running = true, prev = '';
  const tick = () => {
    if (!running) return;
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    controls.update(dt);
    let anim = false;
    CORNERS.forEach((c, i) => {
      const t = hover?.id === c.id ? 1 : 0;
      const g = glow[i] + (t - glow[i]) * (1 - Math.exp(-dt * 9));
      if (Math.abs(g - glow[i]) > 1e-4) anim = true;
      glow[i] = g;
    });
    const key = `${controls.yaw.toFixed(5)}|${controls.pitch.toFixed(5)}|${controls.fov.toFixed(4)}`;
    if (dirty || anim || key !== prev) { pano.render(view(), glow); prev = key; dirty = false; }
    UI?.chip(hover, pointerXY, glow[CORNERS.indexOf(hover)] || 0);
    UI?.activeNav(nearestCorner(controls.yaw));
    requestAnimationFrame(tick);
  };
  progress(1, '¡Lista!');
  UI?.ready();
  requestAnimationFrame(tick);

  return {
    corners: CORNERS,
    lookAtCorner,
    select: (id) => { const c = CORNERS.find((k) => k.id === id); if (c) select(c); },
    closePanel: () => UI?.closePanel(),
    openShelf: () => shelf.open(),
    closeShelf: () => shelf.close(),
    get view() { return view(); },
    setView({ yaw, pitch, fov }) {
      if (yaw != null) controls.tYaw = controls.yaw = yaw;
      if (pitch != null) controls.tPitch = controls.pitch = pitch;
      if (fov != null) controls.tFov = controls.fov = fov;
      controls.vYaw = controls.vPitch = 0; dirty = true;
    },
    renderer,
    dispose() { shelf.dispose(); emociones.dispose(); palabras.dispose(); calma.dispose(); running = false; ro.disconnect(); controls.dispose(); pano.dispose(); renderer.dispose(); cv.remove(); UI?.dispose(); },
  };
}

function nearestCorner(yaw) {
  let best = null, bd = 9;
  for (const c of CORNERS) {
    const d = Math.abs(((yaw - c.yaw) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI);
    if (d < bd) { bd = d; best = c; }
  }
  return bd < 0.5 ? best : null;
}

async function toggleFullscreen(el) {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (el.requestFullscreen) await el.requestFullscreen();
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    else throw new Error('no fs');
  } catch {
    el.classList.toggle('casita--max');
  }
}
