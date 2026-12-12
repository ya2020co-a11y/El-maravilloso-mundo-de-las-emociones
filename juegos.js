// Interacciones de la página Juegos: corazón → bocadillo, niños corriendo en círculo, puerta → Entrar.
{
  // 1. Corazón: muestra u oculta el bocadillo de bienvenida.
  const heart = document.querySelector('.heart-btn');
  const invite = document.getElementById('invite');
  heart.addEventListener('click', () => {
    const open = heart.getAttribute('aria-expanded') !== 'true';
    heart.setAttribute('aria-expanded', String(open));
    heart.setAttribute('aria-label', open ? 'Ocultar mensaje de bienvenida' : 'Mostrar mensaje de bienvenida');
    invite.dataset.open = String(open);
  });

  // 2. Corazón de la puerta: aparece el botón «Entrar».
  const door = document.querySelector('.door-heart');
  const enter = document.getElementById('enter');
  const setDoor = open => { door.setAttribute('aria-expanded', String(open)); enter.hidden = !open; };
  door.addEventListener('click', e => { e.stopPropagation(); setDoor(enter.hidden); if (!enter.hidden) enter.focus({ preventScroll: true }); });
  document.addEventListener('click', e => { if (!enter.hidden && !e.target.closest('.door')) setDoor(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !enter.hidden) { setDoor(false); door.focus(); } });

  // 3. Los dos niños corren por una elipse en el prado (medidas en píxeles de la referencia 1187 × 1326).
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const U = 1187;                                   // ancho de referencia
  const C = { x: 296, y: 648, rx: 158, ry: 20 };    // centro y radios de la pista (pies)
  const LAP = 9000;                                 // ms por vuelta
  const kids = [
    // home: posición original de los pies; face: hacia dónde mira el dibujo (-1 izquierda, 1 derecha)
    { el: document.querySelector('.kid-girl'), home: { x: 141, y: 672 }, face: -1, phase: Math.PI },
    { el: document.querySelector('.kid-boy'), home: { x: 452, y: 651 }, face: 1, phase: 0 }
  ];
  const picnic = document.querySelector('.picnic');
  let start = null, raf = 0;
  const frame = t => {
    if (start === null) start = t;
    const k = picnic.clientWidth / U;               // px CSS por px de referencia
    const a = (t - start) / LAP * Math.PI * 2;
    for (const kid of kids) {
      const th = kid.phase - a;                     // sentido antihorario en pantalla
      const x = C.x + C.rx * Math.cos(th), y = C.y + C.ry * Math.sin(th);
      const vx = C.rx * Math.sin(th);               // derivada de x respecto al tiempo (signo)
      const dir = vx >= 0 ? 1 : -1;
      const depth = .9 + .1 * (Math.sin(th) + 1) / 2; // más pequeño al fondo
      const bob = Math.abs(Math.sin(t / 140 + kid.phase)) * 4;
      kid.el.style.transform = `translate(${(x - kid.home.x) * k}px, ${(y - kid.home.y - bob) * k}px) scale(${dir * kid.face * depth}, ${depth})`;
      kid.el.style.zIndex = Math.round(y);
    }
    raf = requestAnimationFrame(frame);
  };
  const run = () => {
    cancelAnimationFrame(raf);
    if (reduce.matches) { kids.forEach(k => { k.el.style.transform = ''; }); return; }
    start = null; raf = requestAnimationFrame(frame);
  };
  reduce.addEventListener('change', run);
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancelAnimationFrame(raf); else run(); });
  run();
}

// 4. Corazones: lanzan sin parar tandas de corazoncitos (1/5 de su tamaño, movimiento lento) (4 a 12 por tanda) en
//    direcciones irregulares; al acercar el ratón suenan risas de niños con aplausos (5 s).
{
  const picnic = document.querySelector('.picnic');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const targets = [document.querySelector('.heart-btn img'), document.querySelector('.door-heart img')];
  const soundHearts = [targets[0]];   // solo el corazón de la izquierda suena
  const burstHearts = [targets[1]];   // solo el corazón de la puerta lanza corazoncitos

  const burst = (img, count) => {
    if (reduce.matches || document.hidden) return;
    const pr = picnic.getBoundingClientRect(), r = img.getBoundingClientRect();
    const cx = r.left + r.width / 2 - pr.left, cy = r.top + r.height / 2 - pr.top;
    const size = r.width / 5;                       // 5 veces más pequeño que el corazón
    const start = Math.random() * Math.PI * 2;
    for (let i = 0; i < count; i++) {
      const h = document.createElement('img');
      h.src = 'assets/juegos/mini-heart.webp'; h.alt = ''; h.className = 'mini-heart';
      const s = size;
      h.style.width = `${s}px`; h.style.left = `${cx - s / 2}px`; h.style.top = `${cy - s / 2}px`;
      picnic.append(h);
      // dirección irregular: reparto alrededor del corazón con desvío aleatorio
      const ang = start + i * (Math.PI * 2 / count) + (Math.random() - 0.5) * 0.9;
      const dist = r.width * (1.6 + Math.random() * 1.8);
      const dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist - r.width * 0.35;
      const sway = (Math.random() - 0.5) * r.width * 0.9;            // curva lateral
      const rot0 = (Math.random() - 0.5) * 40, rot1 = rot0 + (Math.random() - 0.5) * 140;
      const dur = (900 + Math.random() * 700) * 10;   // aparecer y desaparecer 10 veces más lento
      h.animate([
        { transform: `translate(0,0) scale(.2) rotate(${rot0}deg)`, opacity: 0 },
        { transform: `translate(${dx * .45 + sway}px,${dy * .45}px) scale(1) rotate(${(rot0 + rot1) / 2}deg)`, opacity: 1, offset: .4 },
        { transform: `translate(${dx}px,${dy - r.width * .4}px) scale(.85) rotate(${rot1}deg)`, opacity: 0 }
      ], { duration: dur, delay: Math.random() * 160, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' }).onfinish = () => h.remove();
    }
  };

  // ---- sonido: melodía de caja de música + risitas infantiles sintetizadas (Web Audio) ----
  let ctx = null, playingUntil = 0;
  const unlock = () => {
    try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch {}
  };
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, unlock, { passive: true }));

  // Risas de niños y aplausos (archivo enviado por la usuaria), 5 s con desvanecido final.
  let buf = null, loading = null;
  const load = () => loading || (loading = fetch('assets/juegos/risas.mp3').then(r => r.arrayBuffer())
    .then(d => new Promise((ok, ko) => ctx.decodeAudioData(d, ok, ko))).then(b => { buf = b; }).catch(() => { loading = null; }));
  const laughSong = async () => {
    if (!ctx || ctx.state !== 'running') return;    // el navegador exige un clic o toque previo
    if (ctx.currentTime < playingUntil) return;
    playingUntil = ctx.currentTime + 5;
    if (!buf) await load();
    if (!buf) { playingUntil = 0; return; }
    const now = ctx.currentTime, g = ctx.createGain(), src = ctx.createBufferSource();
    g.gain.setValueAtTime(.5, now); g.gain.setValueAtTime(.5, now + 4.4); g.gain.linearRampToValueAtTime(.0001, now + 5);
    src.buffer = buf; src.connect(g).connect(ctx.destination); src.start(now); src.stop(now + 5);
    playingUntil = now + 5;
  };
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, () => { if (ctx) load(); }, { passive: true, once: true }));

  // ---- cercanía del ratón ----
  const near = soundHearts.map(() => false);
  addEventListener('pointermove', (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    soundHearts.forEach((img, i) => {
      const r = img.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      const inside = Math.hypot(dx, dy) < Math.max(r.width * 1.1, 40);
      if (inside && !near[i]) laughSong();
      near[i] = inside;
    });
  }, { passive: true });
  // En pantallas táctiles y con teclado: también al pulsar.
  soundHearts.forEach((img) => img.parentElement.addEventListener('click', () => { unlock(); setTimeout(laughSong, 30); }));

  // Lluvia continua y automática: cada tanda con un número distinto de corazones.
  burstHearts.forEach((img, i) => {
    const loop = () => {
      burst(img, 4 + Math.floor(Math.random() * 9));          // entre 4 y 12
      setTimeout(loop, 350 + Math.random() * 450);
    };
    setTimeout(loop, 300 + i * 250);
  });
}

// Bocadillo del niño: aparece al abrir la página y desaparece al pulsar «Entendido».
(() => {
  const b = document.getElementById('pista');
  if (!b) return;
  b.querySelector('.pista-ok').addEventListener('click', () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { b.hidden = true; return; }
    b.classList.add('cerrando');
    b.addEventListener('animationend', () => { b.hidden = true; }, { once: true });
  });
})();
