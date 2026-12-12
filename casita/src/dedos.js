// «La respiración de los cinco dedos» — an interactive picture-book scene.
// A golden light travels along the outline of a big hand: going up a finger we
// breathe in, coming down we breathe out. Each finger lights a star.
import { makeVoice } from './palabras.js';
import { HAND } from './hand-path.js';

const A = (f) => `./assets/calma/dedos/${f}`;
const SAY = {
  intro: 'Abre una mano. Con el dedo de la otra mano, vamos a subir y bajar por cada dedito. Cuando subimos, cogemos aire. Cuando bajamos, soltamos el aire. ¡Despacio, sin prisas!',
  up: 'Subimos… cogemos aire.',
  down: 'Bajamos… soltamos el aire.',
  end: '¡Muy bien! Ahora escucha a tu cuerpo. ¿Cómo te sientes?',
};
const UP_MS = 4600, DOWN_MS = 5600; // unhurried; pausing is always possible

const CSS = `
.dd{position:absolute;inset:0;z-index:9;opacity:0;pointer-events:none;transition:opacity .6s;overflow:hidden;color:#5a3a28;
  --sage:#8fa865;--sage-d:#5f7444;--honey:#e7b54a;--peach:#f2b9a0;--cocoa:#5a3a28;--cream:#fbf3e2;
  background:#f6ecd6 url(${A('prado.jpg')}) center bottom/cover no-repeat}
.dd.open{opacity:1;pointer-events:auto}
.dd *{box-sizing:border-box}
.dd-back{position:absolute;left:14px;top:12px;z-index:5;display:inline-flex;align-items:center;gap:6px;border:2px solid #5a3a28;background:var(--cream);color:var(--cocoa);border-radius:18px 22px 20px 16px;font:inherit;font-size:15px;font-weight:600;padding:7px 14px 5px 10px;min-height:44px;cursor:pointer;box-shadow:2px 3px 0 #5a3a2830}
.dd-back svg{width:18px;height:18px}
.dd-title{position:absolute;left:50%;top:6px;transform:translateX(-50%);z-index:3;width:min(470px,60vw,calc(26vh * 2.96));aspect-ratio:900/304;display:grid;place-items:center;
  background:url(${A('nube.png')}) center/contain no-repeat;filter:drop-shadow(0 6px 6px #5a3a2822)}
.dd-title h2{margin:0;padding:0 14% 4%;text-align:center;font-size:clamp(17px,2.5vw,27px);line-height:1.1;font-weight:600;color:var(--cocoa)}
.dd-stage{position:absolute;inset:0;display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:end;padding:calc(min(470px,60vw,26vh * 2.96) / 2.96 + 4px) 2vw clamp(92px,13vh,118px)}
.dd-hand{grid-column:2;position:relative;z-index:2;height:min(calc(100vh - 290px),50vw);aspect-ratio:${HAND.W}/${HAND.H};filter:drop-shadow(6px 10px 0 #5a3a2814) drop-shadow(0 18px 22px #5a3a2826);align-self:center}
.dd-hand img,.dd-hand svg{position:absolute;inset:0;width:100%;height:100%}
.dd-hand img{transform-origin:50% 90%;transition:transform 4s ease-in-out}
.dd-hand .route{fill:none;stroke:#fffaf0;stroke-width:9;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1 22;opacity:.9}
.dd-hand .trail{fill:none;stroke:var(--honey);stroke-width:11;stroke-linecap:round;stroke-linejoin:round;opacity:.75}
.dd-dot{filter:url(#dd-glow)}
.dd-dot circle.core{fill:#ffe9a8;stroke:#e0a52c;stroke-width:5}
.dd-dot circle.halo{fill:#ffd66b;opacity:.45;transform-box:fill-box;transform-origin:center;animation:dd-pulse 2.4s ease-in-out infinite}
@keyframes dd-pulse{50%{transform:scale(1.35);opacity:.2}}
.dd-girl{grid-column:1;justify-self:end;align-self:end;position:relative;width:min(25vw,300px);margin-right:1vw;margin-bottom:-2vh;z-index:2}
.dd-girl img{display:block;width:100%;transform-origin:50% 100%;transition:transform 4.2s ease-in-out;filter:drop-shadow(4px 8px 0 #5a3a2812)}
.dd[data-phase=up] .dd-girl img{transform:scale(1.035,1.05)}
.dd[data-phase=up] .dd-hand img{transform:scale(1.012)}
.dd-bubble{position:absolute;left:58%;bottom:100%;margin-bottom:-6%;min-width:150px;max-width:230px;padding:14px 18px 12px;background:var(--cream);border:2.5px solid var(--cocoa);
  border-radius:58% 42% 52% 48% / 55% 50% 50% 45%;text-align:center;font-size:clamp(17px,1.9vw,22px);font-weight:600;line-height:1.2;box-shadow:3px 4px 0 #5a3a2822;transition:opacity .5s,transform .5s}
.dd-bubble::after{content:"";position:absolute;left:18%;bottom:-13px;width:22px;height:22px;background:var(--cream);border-right:2.5px solid var(--cocoa);border-bottom:2.5px solid var(--cocoa);transform:rotate(35deg) skewX(10deg);border-radius:0 0 8px 0}
.dd-bubble.hide{opacity:0;transform:translateY(6px)}
.dd-bubble small{display:block;font-size:.72em;font-weight:500;opacity:.8}
.dd-side{grid-column:3;justify-self:start;align-self:center;margin-left:2vw;display:flex;flex-direction:column;align-items:center;gap:4px}
.dd-stars{display:flex;flex-direction:column;gap:2px;list-style:none;margin:0;padding:0}
.dd-stars li{position:relative;width:clamp(40px,5vw,58px);aspect-ratio:1}
.dd-stars li:nth-child(even){transform:translateX(16px) rotate(8deg)}
.dd-stars li:nth-child(odd){transform:rotate(-6deg)}
.dd-stars img{position:absolute;inset:0;width:100%;height:100%;transition:opacity 1.2s,transform 1.2s}
.dd-stars .on{opacity:0;transform:scale(.6)}
.dd-stars li.lit .on{opacity:1;transform:scale(1.05)}
.dd-cue{min-height:28px;font-size:clamp(16px,1.6vw,19px);font-weight:600;text-align:center;margin-top:6px}
.dd-flowers{position:absolute;left:50%;bottom:-5vh;transform:translateX(-50%);width:min(760px,90vw);aspect-ratio:1000/349;background:url(${A('flores.png')}) center/contain no-repeat;pointer-events:none;z-index:1;opacity:.95}
.dd-ctrl{position:absolute;left:50%;bottom:clamp(14px,3vh,28px);transform:translateX(-50%);z-index:4;display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:center;width:max-content;max-width:calc(100% - 24px)}
.dd-main{display:inline-flex;align-items:center;gap:10px;border:2.5px solid var(--cocoa);background:var(--honey);color:var(--cocoa);font:inherit;font-size:clamp(19px,2.2vw,23px);font-weight:600;
  padding:12px 28px 10px 16px;min-height:60px;cursor:pointer;border-radius:30px 34px 28px 32px / 32px 28px 34px 30px;box-shadow:3px 5px 0 #5a3a2840}
.dd-main svg{width:30px;height:30px}
.dd-sm{display:inline-flex;align-items:center;gap:7px;border:2px solid var(--cocoa);background:var(--cream);color:var(--cocoa);font:inherit;font-size:16px;font-weight:600;padding:9px 16px 7px 11px;min-height:52px;cursor:pointer;border-radius:24px 20px 26px 22px;box-shadow:2px 3px 0 #5a3a2830}
.dd-sm svg{width:22px;height:22px}
.dd [hidden]{display:none!important}
.dd button:focus-visible,.dd summary:focus-visible{outline:3px solid var(--sage-d);outline-offset:3px}
.dd-fam{position:absolute;right:12px;top:12px;z-index:6;max-width:min(340px,calc(100% - 24px));font-size:15px}
.dd-fam summary{list-style:none;cursor:pointer;background:var(--cream);border:2px solid var(--sage-d);color:var(--sage-d);border-radius:999px;padding:7px 14px 5px;font-weight:600;min-height:40px;display:inline-flex;align-items:center;gap:6px;float:right}
.dd-fam summary::-webkit-details-marker{display:none}
.dd-fam summary svg{width:20px;height:20px;flex:none}
.dd-fam[open] summary{margin-bottom:8px}
.dd-fam div{clear:both;background:var(--cream);border:2px solid var(--sage-d);border-radius:18px;padding:12px 16px 6px;box-shadow:0 8px 20px #5a3a2826;line-height:1.45}
.dd-fam p{margin:0 0 8px}
.dd-end{position:absolute;inset:0;z-index:7;display:grid;place-items:center;padding:20px;background:radial-gradient(ellipse at 50% 60%,#fbf3e2f2 0,#fbf3e2e6 45%,#f3e6c8d9 100%);opacity:0;pointer-events:none;transition:opacity 1.4s}
.dd-end.show{opacity:1;pointer-events:auto}
.dd-end .in{display:grid;grid-template-columns:auto minmax(0,380px);gap:clamp(16px,4vw,48px);align-items:center;max-width:820px}
.dd-end img{width:min(30vw,260px);filter:drop-shadow(4px 8px 0 #5a3a2814)}
.dd-end h3{margin:0 0 6px;font-size:clamp(28px,4vw,42px);line-height:1.1;font-weight:600}
.dd-end p{margin:0 0 18px;font-size:18px}
.dd-end .row{display:flex;flex-wrap:wrap;gap:12px}
@media (max-width:760px){
  .dd-title{width:min(300px,58vw);left:50%;top:4px}
  .dd-title h2{font-size:15px}
  .dd-fam{right:8px;top:12px}
  .dd-fam summary span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
  .dd-fam summary{width:44px;height:44px;justify-content:center;padding:0}
  .dd-stage{grid-template-columns:1fr;grid-template-rows:auto minmax(0,1fr) auto;justify-items:center;align-items:center;padding:calc(min(300px,58vw) / 2.96 + 10px) 12px 96px;gap:6px}
  .dd-side{grid-column:1;grid-row:1;margin:0}
  .dd-stars{flex-direction:row;gap:6px}
  .dd-stars li{width:40px}
  .dd-stars li:nth-child(even){transform:translateY(5px) rotate(8deg)}
  .dd-hand{grid-column:1;grid-row:2;height:auto;width:min(78vw,calc((100vh - 400px) * .84));max-height:100%}
  .dd-girl{grid-column:1;grid-row:3;justify-self:start;width:min(30vw,130px);margin:0 0 0 4px}
  .dd-bubble{left:100%;bottom:30%;margin:0 0 0 8px;min-width:130px;font-size:16px;padding:10px 12px 8px}
  .dd-bubble::after{left:-10px;bottom:24px;transform:rotate(135deg)}
  .dd-flowers{width:120vw;bottom:-4vh;opacity:.9}
  .dd-ctrl{bottom:16px;gap:8px}
  .dd-main{font-size:19px;padding:10px 20px 8px 12px;min-height:56px}
  .dd-sm{font-size:15px;padding:8px 12px 6px 9px}
  .dd-end .in{grid-template-columns:1fr;text-align:center;justify-items:center}
  .dd-end img{width:min(46vw,200px)}
  .dd-end .row{justify-content:center}
}
@media (max-height:560px) and (min-width:761px){.dd-girl{width:18vw}.dd-hand{height:56vh}}
@media (prefers-reduced-motion:reduce){.dd *,.dd{transition:none!important;animation:none!important}.dd-girl img,.dd-hand img{transform:none!important}}
`;

const ICO = {
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  wind: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 12h15a4 4 0 1 0-4-4"/><path d="M4 18h20a4 4 0 1 1-4 4"/><path d="M4 24h8"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.5"/><rect x="14" y="5" width="4" height="14" rx="1.5"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.9l10-6.5a1 1 0 0 0 0-1.7l-10-6.5A1 1 0 0 0 8 5.5z"/></svg>',
  stop: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2.5"/></svg>',
  again: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v5h5"/></svg>',
  leaf: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c6 3 7 10 0 18C5 13 6 6 12 3z" fill="#a9c17a" stroke="#5f7444" stroke-width="1.6"/><path d="M12 6v14" stroke="#5f7444" stroke-width="1.4"/></svg>',
};

export function mountDedos(root, { onClose } = {}) {
  if (!document.getElementById('casita-dd-css')) {
    const s = document.createElement('style'); s.id = 'casita-dd-css'; s.textContent = CSS; document.head.appendChild(s);
  }
  const d = HAND.pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('');
  const el = document.createElement('section');
  el.className = 'dd'; el.setAttribute('aria-hidden', 'true'); el.setAttribute('aria-label', 'La respiración de los cinco dedos');
  el.innerHTML = `
    <button class="dd-back" type="button" data-back>${ICO.back}Volver</button>
    <div class="dd-title"><h2>La respiración de los cinco dedos</h2></div>
    <details class="dd-fam"><summary>${ICO.leaf}<span>Para las familias</span></summary><div>
      <p>Pide al niño o a la niña que abra una mano. Con el índice de la otra mano, recorre cada dedo: al subir cogemos aire por la nariz, al bajar lo soltamos despacio.</p>
      <p>No hace falta aguantar la respiración ni seguir el ritmo exacto de la pantalla: cada niño respira a su manera. Podéis pausar cuando queráis.</p>
      <p>Funciona mejor si lo hacéis juntos y si lo practicáis también en momentos tranquilos, no solo cuando hay una emoción grande.</p>
    </div></details>
    <div class="dd-stage">
      <div class="dd-girl">
        <p class="dd-bubble" data-bubble aria-hidden="true">¡Abre tu mano!<small>y respiramos juntos</small></p>
        <img src="${A('nina.png')}" alt="Una niña tranquila recorre los dedos de su mano con el índice.">
      </div>
      <div class="dd-hand">
        <img src="${A('mano.png')}" alt="Una mano abierta con los cinco dedos.">
        <svg viewBox="0 0 ${HAND.W} ${HAND.H}" aria-hidden="true">
          <defs><filter id="dd-glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="9" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
          <path class="route" d="${d}"/>
          <path class="trail" d="${d}"/>
          <g class="dd-dot"><circle class="halo" r="46"/><circle class="core" r="24"/></g>
        </svg>
      </div>
      <div class="dd-side">
        <ol class="dd-stars" aria-label="Dedos completados">${[1, 2, 3, 4, 5].map((n) => `<li aria-label="Dedo ${n}"><img src="${A('estrella-vacia.png')}" alt=""><img class="on" src="${A('estrella-oro.png')}" alt=""></li>`).join('')}</ol>
      </div>
    </div>
    <div class="dd-flowers" aria-hidden="true"></div>
    <p class="dd-sr" role="status" aria-live="polite" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)"></p>
    <div class="dd-ctrl">
      <button class="dd-main" type="button" data-start>${ICO.wind}Respiramos juntos</button>
      <button class="dd-sm" type="button" data-pause hidden>${ICO.pause}<span>Pausa</span></button>
      <button class="dd-sm" type="button" data-stop hidden>${ICO.stop}Parar</button>
      <button class="dd-sm" type="button" data-restart hidden>${ICO.again}Empezar de nuevo</button>
    </div>
    <div class="dd-end" aria-hidden="true"><div class="in">
      <img src="${A('nino.png')}" alt="Un niño sentado con los ojos cerrados, tranquilo.">
      <div><h3>¿Cómo te sientes ahora?</h3><p>Quédate un momento así, respirando tranquilo.</p>
        <div class="row"><button class="dd-main" type="button" data-again>${ICO.again}Volver a respirar</button>
        <button class="dd-sm" type="button" data-tools>${ICO.back}Volver a las herramientas</button></div></div>
    </div></div>`;
  root.appendChild(el);
  const $ = (q) => el.querySelector(q);

  // ---------- geometry along the outline ----------
  const P = HAND.pts, cum = [0];
  for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const total = cum[cum.length - 1];
  const K = HAND.keys.map((i) => cum[i]); // start, tip, valley, …, tip, end
  const segs = []; // {from, to, dir, finger}
  for (let i = 0; i < K.length - 1; i++) segs.push({ from: K[i], to: K[i + 1], dir: i % 2 === 0 ? 'up' : 'down', finger: Math.floor(i / 2) });
  const at = (s) => {
    let lo = 0, hi = cum.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= s) lo = m; else hi = m; }
    const t = (s - cum[lo]) / Math.max(1e-6, cum[hi] - cum[lo]);
    return [P[lo][0] + (P[hi][0] - P[lo][0]) * t, P[lo][1] + (P[hi][1] - P[lo][1]) * t];
  };
  const trail = $('.trail'), dot = $('.dd-dot');
  trail.style.strokeDasharray = `${total} ${total}`;
  const place = (s) => { const [x, y] = at(s); dot.setAttribute('transform', `translate(${x} ${y})`); trail.style.strokeDashoffset = String(total - s); };

  // ---------- state ----------
  const voice = makeVoice();
  let run = 0, state = 'idle', paused = false, seg = 0, segT = 0, raf = 0, last = 0, introDone = false;
  const bubble = $('[data-bubble]'), sr = $('.dd-sr'), stars = [...el.querySelectorAll('.dd-stars li')];
  const setBubble = (main, small = '') => {
    bubble.classList.add('hide');
    setTimeout(() => { bubble.textContent = main; if (small) { const s = document.createElement('small'); s.textContent = small; bubble.appendChild(s); } bubble.classList.remove('hide'); }, 250);
    sr.textContent = main;
  };
  const setStars = (n) => stars.forEach((li, i) => li.classList.toggle('lit', i < n));
  function controls() {
    const running = state === 'intro' || state === 'breathing';
    $('[data-start]').hidden = running;
    for (const q of ['[data-pause]', '[data-stop]', '[data-restart]']) $(q).hidden = !running;
    $('[data-pause] span').textContent = paused ? 'Continuar' : 'Pausa';
    $('[data-pause]').querySelector('svg').outerHTML = paused ? ICO.play : ICO.pause;
  }
  const ease = (t) => 0.5 - 0.5 * Math.cos(Math.PI * t);
  function speakPhase() {
    const s = segs[seg];
    el.dataset.phase = s.dir;
    if (s.dir === 'up') setBubble('Cojo aire', 'subimos despacito'); else setBubble('Suelto el aire', 'bajamos despacito');
    voice.say(s.dir === 'up' ? SAY.up : SAY.down);
  }
  function frame(now) {
    if (state !== 'breathing') return;
    const dt = Math.min(100, now - last); last = now;
    if (!paused) {
      const s = segs[seg], dur = s.dir === 'up' ? UP_MS : DOWN_MS;
      segT += dt / dur;
      if (segT >= 1) {
        place(s.to);
        if (s.dir === 'down') setStars(s.finger + 1);
        seg++; segT = 0;
        if (seg >= segs.length) { finish(); return; }
        speakPhase();
      } else {
        place(s.from + (s.to - s.from) * ease(segT));
      }
    }
    raf = requestAnimationFrame(frame);
  }
  async function begin() {
    stopAll(false);
    const my = run;
    state = 'intro'; paused = false; introDone = false; seg = 0; segT = 0;
    setStars(0); place(0); el.dataset.phase = ''; controls();
    $('.dd-end').classList.remove('show'); $('.dd-end').setAttribute('aria-hidden', 'true');
    setBubble('¡Abre tu mano!', 'sube y baja por cada dedito');
    const t0 = performance.now();
    const spoken = await voice.say(SAY.intro);
    // without a voice, leave time to read the bubble and open a hand
    if (!spoken) await new Promise((r) => setTimeout(r, Math.max(0, 4000 - (performance.now() - t0))));
    while (paused && my === run) await new Promise((r) => setTimeout(r, 200));
    if (my !== run) return;
    introDone = true;
    startBreathing();
  }
  function startBreathing() {
    state = 'breathing'; controls(); speakPhase();
    last = performance.now(); raf = requestAnimationFrame(frame);
  }
  function finish() {
    state = 'done'; el.dataset.phase = ''; controls(); setStars(5);
    setBubble('¡Muy bien!', 'escucha a tu cuerpo');
    voice.say(SAY.end);
    setTimeout(() => { if (state === 'done') { $('.dd-end').classList.add('show'); $('.dd-end').setAttribute('aria-hidden', 'false'); $('[data-again]').focus({ preventScroll: true }); } }, 2600);
  }
  function stopAll(resetView = true) {
    run++; cancelAnimationFrame(raf); voice.stop();
    paused = false;
    if (resetView) {
      state = 'idle'; el.dataset.phase = ''; setStars(0); place(0);
      setBubble('¡Abre tu mano!', 'y respiramos juntos');
    }
    controls();
  }
  function togglePause() {
    paused = !paused; controls();
    if (paused) { voice.stop(); el.dataset.phase = ''; setBubble('En pausa', 'respira como quieras'); }
    else if (state === 'breathing') { last = performance.now(); speakPhase(); }
    else if (state === 'intro' && introDone === false) { /* begin() loop continues */ }
  }

  $('[data-start]').addEventListener('click', begin);
  $('[data-pause]').addEventListener('click', togglePause);
  $('[data-stop]').addEventListener('click', () => stopAll(true));
  $('[data-restart]').addEventListener('click', begin);
  $('[data-again]').addEventListener('click', begin);
  const leave = () => api.close();
  $('[data-back]').addEventListener('click', leave);
  $('[data-tools]').addEventListener('click', leave);
  const onKey = (e) => {
    if (!api.isOpen) return;
    if (e.key === 'Escape') { e.stopPropagation(); if (state === 'intro' || state === 'breathing') stopAll(true); else leave(); }
    if (e.key === ' ' && (state === 'breathing' || state === 'intro') && e.target === document.body) { e.preventDefault(); togglePause(); }
  };
  document.addEventListener('keydown', onKey, true);
  place(0); controls();

  const api = {
    get isOpen() { return el.classList.contains('open'); },
    open() { stopAll(true); $('.dd-end').classList.remove('show'); el.classList.add('open'); el.setAttribute('aria-hidden', 'false'); $('[data-start]').focus({ preventScroll: true }); },
    close() { stopAll(true); el.classList.remove('open'); el.setAttribute('aria-hidden', 'true'); onClose?.(); },
    dispose() { document.removeEventListener('keydown', onKey, true); el.remove(); },
  };
  return api;
}
