// Explorar: libro con efecto de pasar página. Un solo componente para los cinco capítulos;
// el monstruo (o su etiqueta) que se pulsa decide el capítulo inicial.
(() => {
  const garden = document.getElementById('garden');
  const dlg = document.getElementById('libro');
  if (!garden || !dlg) return;

  const CAPITULOS = [
    {img: 'assets/explorar/libro/1.webp', titulo: 'Nuestra misión', siguiente: {x: 59, y: 23, w: 32, h: 21}},
    {img: 'assets/explorar/libro/2.webp', titulo: '¿Qué es la educación emocional?', siguiente: {x: 59, y: 23, w: 32, h: 22}},
    {img: 'assets/explorar/libro/3.webp', titulo: '¿Por qué es importante desde la infancia?', siguiente: {x: 56, y: 64, w: 27, h: 17}},
    {img: 'assets/explorar/libro/4.webp', titulo: '¿Qué encontrarás aquí?', siguiente: {x: 58, y: 23, w: 33, h: 21}},
    {img: 'assets/explorar/libro/5.webp', titulo: 'Todas las emociones son válidas', siguiente: null},
  ];
  const MONSTRUO_CAPITULO = {calma: 0, sorpresa: 1, tristeza: 2, miedo: 3, enfado: 4};
  const RATIO = 1905 / 825;
  const DURACION = 820; // ms
  const TIRAS = 12;

  // Precarga
  const precarga = CAPITULOS.map(c => { const im = new Image(); im.decoding = 'async'; im.src = c.img; return im; });

  // Sonido de página (volumen 0,49; una sola reproducción a la vez; solo tras un gesto del usuario).
  const sonido = {
    audio: null, ok: true,
    play() {
      if (!this.ok) return;
      try {
        if (!this.audio) {
          this.audio = new Audio('assets/explorar/libro/page-turn.mp3');
          this.audio.volume = 0.49;
          this.audio.addEventListener('error', () => { this.ok = false; });
        }
        this.audio.pause(); this.audio.currentTime = 0;
        const p = this.audio.play(); if (p && p.catch) p.catch(() => {});
      } catch { this.ok = false; }
    }
  };
  window.explorarLibroSonido = sonido; // interfaz para un futuro interruptor de sonido global

  const $ = s => dlg.querySelector(s);
  const book = $('.libro-book'), pIzq = $('.libro-page.izq'), pDer = $('.libro-page.der');
  const sIzq = $('.libro-sombra.izq'), sDer = $('.libro-sombra.der'), hoja = $('.libro-hoja');
  const hot = $('.libro-siguiente'), prev = $('.libro-anterior'), prog = $('.libro-progreso');
  const volver = $('.libro-volver'), texto = $('#libro-texto'), titulo = $('#libro-titulo');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  let cap = 0, lado = 0, single = false, turning = false, opener = null, bw = 0, bh = 0;
  const url = i => `url("${CAPITULOS[i].img}")`;

  function medir() {
    const W = innerWidth, H = innerHeight;
    single = W < 700 && H > W;
    dlg.classList.toggle('is-single', single);
    const ratio = single ? RATIO / 2 : RATIO;
    const maxW = W * (single ? .92 : .94), maxH = H - (single ? 150 : 120);
    bw = Math.floor(Math.min(maxW, maxH * ratio)); bh = Math.floor(bw / ratio);
    dlg.style.setProperty('--bw', `${bw}px`); dlg.style.setProperty('--bh', `${bh}px`);
  }

  function pintar() {
    pIzq.style.backgroundImage = url(cap);
    pDer.style.backgroundImage = url(cap);
    pIzq.style.backgroundPosition = single && lado === 1 ? '100% 0' : '0 0';
    const s = CAPITULOS[cap].siguiente;
    const showHot = s && (!single || lado === 1);
    hot.hidden = !showHot;
    if (showHot) {
      const x = single ? (s.x - 50) * 2 : s.x, w = single ? s.w * 2 : s.w;
      hot.style.cssText = `--hx:${x}%;--hy:${s.y}%;--hw:${w}%;--hh:${s.h}%`;
    }
    const ultimo = cap === CAPITULOS.length - 1;
    prev.disabled = cap === 0 && lado === 0;
    prog.textContent = `${cap + 1} / ${CAPITULOS.length}`;
    volver.hidden = !ultimo || (single && lado === 0);
    titulo.textContent = CAPITULOS[cap].titulo;
    [...texto.children].forEach((el, i) => { el.hidden = i !== cap; });
  }

  // ---- Pasar página a doble página: hoja hecha de tiras que se curvan ----
  function construirHoja(dir, de, a) {
    hoja.replaceChildren();
    const half = bw / 2, sw = half / TIRAS;
    let parent = hoja; const tiras = [];
    for (let k = 0; k < TIRAS; k++) {
      const t = document.createElement('div');
      t.className = 'libro-tira';
      t.style.width = `${sw + .8}px`;
      if (k === 0) t.style.left = dir > 0 ? `${half}px` : `${half - sw}px`;
      else t.style.left = dir > 0 ? `${sw}px` : `${-sw}px`;
      t.style.transformOrigin = dir > 0 ? '0 50%' : '100% 50%';
      const f = document.createElement('div'), b = document.createElement('div');
      f.className = 'libro-cara frente'; b.className = 'libro-cara dorso';
      f.style.backgroundImage = url(de); b.style.backgroundImage = url(a);
      f.style.backgroundSize = b.style.backgroundSize = `${bw}px ${bh}px`;
      if (dir > 0) { // frente: mitad derecha de «de»; dorso: mitad izquierda de «a»
        f.style.backgroundPosition = `${-(half + k * sw)}px 0`;
        b.style.backgroundPosition = `${-(half - (k + 1) * sw)}px 0`;
      } else {       // frente: mitad izquierda de «de»; dorso: mitad derecha de «a»
        f.style.backgroundPosition = `${-(half - (k + 1) * sw)}px 0`;
        b.style.backgroundPosition = `${-(half + k * sw)}px 0`;
      }
      t.append(f, b); parent.append(t); parent = t; tiras.push(t);
    }
    return tiras;
  }
  function posar(tiras, dir, p) {
    const curva = Math.sin(Math.PI * p) * 3.2;
    tiras.forEach((t, k) => {
      const ang = k === 0 ? -dir * 180 * p : dir * curva;
      t.style.transform = `rotateY(${ang}deg)`;
      const sh = (k === 0 ? 0 : 0) + Math.sin(Math.PI * p) * (.08 + k * .012);
      t.firstChild.style.setProperty('--sh', (dir > 0 ? sh * (p < .5 ? 1 : .4) : sh * (p > .5 ? 1 : .4)).toFixed(3));
      t.lastChild.style.setProperty('--sh', (sh * .8).toFixed(3));
    });
    const sombra = dir > 0 ? sDer : sIzq;
    sombra.style.opacity = (Math.sin(Math.PI * p) * .9).toFixed(3);
  }

  let drag = null;
  function empezarGiro(dir) {
    const a = cap + dir;
    if (turning || a < 0 || a >= CAPITULOS.length) return null;
    turning = true; dlg.classList.add('is-turning');
    if (dir > 0) { pDer.style.backgroundImage = url(a); }   // debajo: derecha del siguiente
    else { pIzq.style.backgroundImage = url(a); }            // debajo: izquierda del anterior
    hot.hidden = true;
    return {dir, a, tiras: construirHoja(dir, cap, a)};
  }
  const enfocar = () => { if (!dlg.contains(document.activeElement) || document.activeElement.hidden) (hot.hidden ? (volver.hidden ? $('.libro-cerrar') : volver) : hot).focus({preventScroll: true}); };
  function terminarGiro(g, completo) {
    hoja.replaceChildren(); sIzq.style.opacity = sDer.style.opacity = 0;
    if (completo) { cap = g.a; lado = g.dir > 0 ? 0 : 1; }
    turning = false; dlg.classList.remove('is-turning');
    pintar(); enfocar();
  }
  function animar(g, from, to, ms, done) {
    if (reduced.matches) { posar(g.tiras, g.dir, 0); done(); return; }
    const t0 = performance.now();
    const step = now => {
      const k = Math.min(1, (now - t0) / ms);
      const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      posar(g.tiras, g.dir, from + (to - from) * e);
      if (k < 1) requestAnimationFrame(step); else done();
    };
    requestAnimationFrame(step);
  }
  function girarDoble(dir) {
    const g = empezarGiro(dir); if (!g) return;
    sonido.play();
    posar(g.tiras, dir, 0);
    animar(g, 0, 1, DURACION, () => terminarGiro(g, true));
  }

  // ---- Una sola página (móvil vertical) ----
  function girarSimple(dir) {
    const nCap = dir > 0 ? (lado === 1 ? cap + 1 : cap) : (lado === 0 ? cap - 1 : cap);
    const nLado = dir > 0 ? 1 - lado : 1 - lado;
    if (turning || nCap < 0 || nCap >= CAPITULOS.length) return;
    turning = true; dlg.classList.add('is-turning'); sonido.play();
    const hojaVieja = document.createElement('div');
    hojaVieja.className = 'libro-giro';
    const viejo = {cap, lado};
    cap = nCap; lado = nLado; pintar(); hot.hidden = true;
    const cara = dir > 0 ? viejo : {cap, lado};
    hojaVieja.style.backgroundImage = url(cara.cap);
    hojaVieja.style.backgroundPosition = cara.lado ? '100% 0' : '0 0';
    if (dir < 0) { // la página anterior vuelve: se pinta encima la vieja debajo
      pIzq.style.backgroundImage = url(viejo.cap); pIzq.style.backgroundPosition = viejo.lado ? '100% 0' : '0 0';
    }
    hoja.append(hojaVieja);
    const t0 = performance.now(), ms = reduced.matches ? 1 : 650;
    const step = now => {
      const k = Math.min(1, (now - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      const p = dir > 0 ? e : 1 - e;
      hojaVieja.style.transform = `rotateY(${-100 * p}deg)`;
      hojaVieja.style.setProperty('--sh', (p * .5).toFixed(3));
      hojaVieja.style.opacity = String(1 - Math.max(0, p - .7) / .3);
      if (k < 1) requestAnimationFrame(step);
      else { hoja.replaceChildren(); turning = false; dlg.classList.remove('is-turning'); pintar(); enfocar(); }
    };
    requestAnimationFrame(step);
  }
  const siguiente = () => (single ? girarSimple(1) : girarDoble(1));
  const anterior = () => (single ? girarSimple(-1) : girarDoble(-1));

  // ---- Arrastrar la esquina o deslizar ----
  book.addEventListener('pointerdown', e => {
    if (turning || e.button > 0 || e.target.closest('button')) return;
    drag = {x0: e.clientX, y0: e.clientY, g: null, id: e.pointerId, p: 0};
  });
  book.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x0;
    if (!drag.g) {
      if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(e.clientY - drag.y0)) return;
      if (single) { drag.single = dx < 0 ? 1 : -1; return; }
      drag.g = empezarGiro(dx < 0 ? 1 : -1);
      if (!drag.g) { drag = null; return; }
      book.setPointerCapture(e.pointerId); sonido.play();
    }
    drag.p = Math.max(0, Math.min(1, (drag.g.dir > 0 ? -dx : dx) / (bw * .75)));
    posar(drag.g.tiras, drag.g.dir, drag.p);
  });
  const soltar = () => {
    if (!drag) return;
    const d = drag; drag = null;
    if (d.single) { d.single > 0 ? girarSimple(1) : girarSimple(-1); return; }
    if (!d.g) return;
    const ok = d.p > .3;
    animar(d.g, d.p, ok ? 1 : 0, DURACION * (ok ? 1 - d.p : d.p) + 120, () => terminarGiro(d.g, ok));
  };
  book.addEventListener('pointerup', soltar);
  book.addEventListener('pointercancel', soltar);

  hot.addEventListener('click', siguiente);
  prev.addEventListener('click', anterior);

  // ---- Abrir y cerrar ----
  function abrir(i, desde) {
    if (dlg.open) return;
    opener = desde; cap = i; lado = 0;
    medir(); pintar();
    dlg.showModal();
    requestAnimationFrame(() => requestAnimationFrame(() => dlg.classList.add('is-in')));
    (hot.hidden ? $('.libro-cerrar') : hot).focus({preventScroll: true});
  }
  function cerrar() {
    if (!dlg.open || dlg.classList.contains('is-out')) return;
    dlg.classList.remove('is-in'); dlg.classList.add('is-out');
    setTimeout(() => { dlg.classList.remove('is-out'); dlg.close(); }, reduced.matches ? 0 : 380);
  }
  dlg.addEventListener('close', () => { hoja.replaceChildren(); turning = false; dlg.classList.remove('is-turning', 'is-in', 'is-out'); if (opener) opener.focus({preventScroll: true}); });
  dlg.addEventListener('cancel', e => { e.preventDefault(); cerrar(); });
  dlg.addEventListener('click', e => { if (e.target === dlg) cerrar(); });
  $('.libro-cerrar').addEventListener('click', cerrar);
  volver.addEventListener('click', cerrar);
  document.addEventListener('keydown', e => {
    if (!dlg.open) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); siguiente(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); anterior(); }
  });
  addEventListener('resize', () => { if (dlg.open && !turning) { medir(); pintar(); } });

  // ---- Conexión con los monstruos y sus etiquetas (solo se añaden clics) ----
  for (const [k, i] of Object.entries(MONSTRUO_CAPITULO)) {
    const hit = garden.querySelector(`.monster[data-emotion="${k}"] .monster-hit`);
    const label = garden.querySelector(`.guia-etiqueta[data-for="${k}"]`);
    if (hit) { hit.setAttribute('aria-haspopup', 'dialog'); hit.addEventListener('click', () => abrir(i, hit)); }
    if (label) label.addEventListener('click', () => abrir(i, hit));
  }
})();
