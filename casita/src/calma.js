// «Pequeñas herramientas para cuidar nuestras emociones» (Rincón de la calma):
//   bienvenida (con voz) → elegir herramienta → actividad guiada paso a paso.
import { makeVoice } from './palabras.js';
import { mountDedos } from './dedos.js';

const IMG = (f) => `./assets/calma/${f}`;

const WELCOME = [
  'A veces sentimos emociones muy grandes. Nuestro corazón va deprisa, nuestro cuerpo se pone tenso o tenemos ganas de llorar.',
  'Aquí encontrarás pequeñas actividades que pueden ayudarte a sentirte mejor.',
  'Puedes respirar, mover tu cuerpo o mirar cómo bajan unas estrellitas.',
  'Elige lo que más te apetezca. Puedes hacerlo a tu ritmo y pedir a alguien que te acompañe.',
  '¡Vamos a descubrirlo juntos!',
];

export const TOOLS = [
  { id: 'bote', name: 'El bote de la calma', img: IMG('bote.jpg') },
  { id: 'tortuga', name: 'La pequeña tortuga', img: IMG('tortuga.jpg') },
  { id: 'cinco-dedos', name: 'La respiración de los cinco dedos', img: IMG('cinco-dedos.jpg'), scene: true },
  { id: 'flor-vela', name: 'Huelo la flor y soplo la vela', img: IMG('flor-vela.jpg'),
    q: '¿Jugamos a respirar con una flor y una vela?',
    intro: [
      'Imagina que tienes una flor que huele muy bien y una pequeña vela.',
      'Vamos a oler la flor y después a soplar la vela muy suavemente.',
    ],
    steps: [
      { title: 'Huelo la flor', text: 'Acerca la flor a tu nariz. ¡Qué bien huele! Coge aire suavemente.', pause: 3500, anim: 'in' },
      { title: 'Soplo la vela', text: 'Ahora sopla la vela despacito, como si quisieras mover su llamita.', pause: 4000, anim: 'out' },
      { title: 'Repetimos', text: '¿Lo hacemos otra vez? Olemos la flor y soplamos la vela.', pause: 6000, anim: 'both' },
      { title: 'Terminamos', text: 'Ahora escucha a tu cuerpo. ¿Cómo te sientes?', pause: 0, anim: '' },
    ] },
];

const ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>';
const ICON_STOP = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>';

const CSS = `
.casita-calma{position:absolute;inset:0;z-index:7;background:#eef1ea;opacity:0;pointer-events:none;transition:opacity .35s;display:flex;flex-direction:column}
.casita-calma.open{opacity:1;pointer-events:auto}
.cal-scr{display:none;flex:1;min-height:0;flex-direction:column}
.cal-scr.on{display:flex}
.casita-calma header{display:flex;align-items:center;gap:12px;padding:12px 16px;flex:none}
.casita-calma header h2{margin:0;flex:1;text-align:center;font-size:clamp(20px,3vw,30px);line-height:1.1;font-weight:800;padding-right:150px}
.casita-calma .casita-btn{padding:9px 18px 7px;font-size:16px;font-weight:700;min-height:44px;white-space:nowrap}
.cal-body{flex:1;min-height:0;overflow:auto;padding:4px 16px 28px}
.cal-card{max-width:760px;margin:0 auto;background:#fffdf8;border-radius:28px;padding:26px 28px 24px;box-shadow:0 8px 24px #4e2a1720}
.cal-card h3{margin:0 0 14px;font-size:clamp(26px,4vw,38px);line-height:1.1;font-weight:800;text-align:center}
.cal-card p{margin:0 0 12px;font-size:clamp(18px,2.2vw,21px);line-height:1.55}
.cal-card p.on{background:#e6efd8;border-radius:10px;box-shadow:0 0 0 6px #e6efd8}
.cal-welcome{position:relative;overflow:hidden}
.cal-welcome>*:not(.cal-leaves){position:relative;z-index:1}
.cal-wimg{display:block;width:100%;max-height:max(170px,calc(100dvh - 560px));aspect-ratio:1254/481;object-fit:cover;object-position:50% 40%;border-radius:20px;margin:6px 0 0}
.cal-welcome{padding-left:40px!important;padding-right:40px!important}
@media (max-width:700px){.cal-welcome{padding-left:32px!important;padding-right:32px!important}}
.cal-leaves{position:absolute;inset:0;z-index:0;pointer-events:none;opacity:0;transition:opacity 1.2s}
.cal-welcome.alive .cal-leaves{opacity:1}
.cal-leaf{position:absolute;top:-40px;width:26px;height:26px;animation:cal-fall linear infinite;animation-play-state:paused}
.cal-welcome.alive .cal-leaf{animation-play-state:running}
.cal-leaf svg{width:100%;height:100%;animation:cal-sway ease-in-out infinite alternate;animation-duration:inherit}
@keyframes cal-fall{0%{transform:translateY(0) rotate(0)}100%{transform:translateY(var(--h,700px)) rotate(var(--r,320deg))}}
@keyframes cal-sway{0%{transform:translateX(-5px) rotate(-22deg)}100%{transform:translateX(5px) rotate(26deg)}}
.cal-row{display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:18px}
.cal-say{display:inline-flex;align-items:center;gap:10px;border:3px solid #4e2a17;border-radius:999px;background:#e6b443;color:#4e2a17;font:inherit;font-size:18px;font-weight:800;padding:8px 20px 6px 10px;min-height:52px;cursor:pointer;box-shadow:0 4px 0 #4e2a1733}
.cal-say .ic{display:grid;place-items:center;width:36px;height:36px;border-radius:50%;background:#fffdf8;border:2px solid #4e2a17}
.cal-say svg{width:20px;height:20px;fill:#4e2a17}
.cal-say.on{background:#fffdf8}
.cal-say[hidden]{display:none}
.cal-say:focus-visible,.cal-tool:focus-visible,.cal-step:focus-visible{outline:3px solid #4e2a17;outline-offset:3px}
.cal-next{background:#9cc36b!important;font-size:18px!important;padding:10px 26px 8px!important;min-height:52px!important}
.cal-lead{text-align:center;margin:4px auto 18px;font-size:clamp(22px,3.2vw,32px);font-weight:800;line-height:1.15}
.cal-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;width:min(820px,100%,calc((100dvh - 230px) * 1.05));margin:0 auto}
.cal-tool{position:relative;border:3px solid #4e2a1733;border-radius:24px;overflow:hidden;background:#fffdf8;padding:0;cursor:pointer;font:inherit;color:#4e2a17;transition:transform .15s,border-color .15s;box-shadow:0 6px 16px #4e2a1720}
.cal-tool:hover{transform:translateY(-4px);border-color:#4e2a17}
.cal-tool img{display:block;width:100%;aspect-ratio:1.1;object-fit:cover;object-position:50% 0}
.cal-tool .soon{position:absolute;top:10px;right:10px;background:#4e2a17;color:#fbf2df;border-radius:999px;font-size:13px;font-weight:700;padding:3px 12px 2px}
.cal-act{max-width:900px;margin:0 auto;display:grid;gap:18px}
.cal-hero{display:grid;grid-template-columns:minmax(0,300px) minmax(0,1fr);gap:22px;align-items:center}
.cal-hero img{width:100%;border-radius:20px;display:block}
.cal-steps{display:grid;gap:12px;list-style:none;padding:0;margin:0}
.cal-step{display:grid;grid-template-columns:64px minmax(0,1fr) auto;gap:14px;align-items:center;background:#fffdf8;border:3px solid transparent;border-radius:22px;padding:12px 14px;box-shadow:0 4px 14px #4e2a1718;transition:border-color .2s,background .2s}
.cal-step.on{border-color:#9cc36b;background:#f3f8ea}
.cal-step .n{display:grid;place-items:center;width:56px;height:56px;border-radius:50%;background:#f2d49a;font-size:26px;font-weight:800}
.cal-step h4{margin:0 0 2px;font-size:clamp(19px,2.4vw,23px);font-weight:800}
.cal-step p{margin:0;font-size:clamp(16px,2vw,19px);line-height:1.45}
.cal-mini{border:2px solid #4e2a17;border-radius:50%;width:48px;height:48px;display:grid;place-items:center;background:#fffdf8;cursor:pointer;padding:0}
.cal-mini svg{width:22px;height:22px;fill:#4e2a17}
.cal-mini.on{background:#e6b443}
.cal-breath{display:flex;justify-content:center;align-items:center;gap:26px;min-height:120px}
.cal-flower,.cal-candle{width:92px;height:92px;display:grid;place-items:center;transition:transform 3s ease-in-out,opacity .4s}
.cal-breath[data-a=in] .cal-flower{transform:scale(1.35)}
.cal-breath[data-a=out] .cal-candle .flame{animation:cal-flick .5s ease-in-out infinite}
.cal-breath[data-a=both] .cal-flower{animation:cal-in 4s ease-in-out infinite}
.cal-breath[data-a=both] .cal-candle .flame{animation:cal-flick .5s ease-in-out infinite 2s}
@keyframes cal-flick{50%{transform:skewX(-18deg) scaleY(.8) translateX(3px)}}
@keyframes cal-in{0%,100%{transform:scale(1)}50%{transform:scale(1.35)}}
.cal-soon-box{text-align:center;font-size:19px;background:#fff3cf;border:3px dashed #e6b443;border-radius:22px;padding:18px}
@media (max-width:700px){.casita-calma header h2{padding-right:0;text-align:right;font-size:17px}.cal-hero{grid-template-columns:1fr}.cal-hero img{max-width:280px;margin:0 auto}.cal-step{grid-template-columns:48px minmax(0,1fr) auto}.cal-step .n{width:44px;height:44px;font-size:20px}}
@media (prefers-reduced-motion:reduce){.casita-calma,.casita-calma *{transition:none!important;animation:none!important}}
`;

const FLOWER = `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 58 C48 75 52 85 50 98" stroke="#5c9c45" stroke-width="5" fill="none"/><path d="M50 80 q14 -10 22 -4 q-10 10 -22 4z" fill="#78b35a" stroke="#4e2a17" stroke-width="2"/>${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="50" cy="22" rx="11" ry="18" fill="#fff" stroke="#4e2a17" stroke-width="2.5" transform="rotate(${a} 50 40)"/>`).join('')}<circle cx="50" cy="40" r="11" fill="#f2c230" stroke="#4e2a17" stroke-width="2.5"/></svg>`;
const CANDLE = `<svg viewBox="0 0 100 100" aria-hidden="true"><g class="flame" style="transform-origin:50px 34px"><path d="M50 6 C60 20 62 30 50 36 C38 30 40 20 50 6z" fill="#f6b73c" stroke="#4e2a17" stroke-width="2"/><path d="M50 18 C55 26 55 30 50 33 C45 30 45 26 50 18z" fill="#fff3c4"/></g><line x1="50" y1="36" x2="50" y2="44" stroke="#4e2a17" stroke-width="3"/><rect x="32" y="44" width="36" height="46" rx="6" fill="#fffaf0" stroke="#4e2a17" stroke-width="2.5"/><path d="M42 64 q6 -8 8 4 M58 64 q-6 -8 -8 4" stroke="#78b35a" stroke-width="3" fill="none"/><rect x="24" y="88" width="52" height="8" rx="4" fill="#c98a4a" stroke="#4e2a17" stroke-width="2"/></svg>`;

export function mountCalma(root, { onClose } = {}) {
  if (!document.getElementById('casita-calma-css')) {
    const s = document.createElement('style'); s.id = 'casita-calma-css'; s.textContent = CSS; document.head.appendChild(s);
  }
  const el = document.createElement('section');
  el.className = 'casita-calma'; el.setAttribute('aria-hidden', 'true');
  el.setAttribute('aria-label', 'Pequeñas herramientas para cuidar nuestras emociones');
  el.innerHTML = `
  <div class="cal-scr" data-s="bienvenida">
    <header><button class="casita-btn" type="button" data-home>← Volver a la casita</button><h2>Rincón de la calma</h2></header>
    <div class="cal-body"><article class="cal-card cal-welcome">
      <div class="cal-leaves" aria-hidden="true"></div>
      <h3>¡Bienvenido al rincón de la calma!</h3>
      <div data-welcome></div>
      <img class="cal-wimg" src="./assets/calma/bienvenida.jpg" alt="Una niña respira tranquila en un rincón acogedor, junto a un bote de estrellas, un gato dormido y un conejito.">
      <div class="cal-row">
        <button class="cal-say" type="button" data-say-welcome></button>
        <button class="casita-btn cal-next" type="button" data-next>Siguiente →</button>
      </div>
    </article></div>
  </div>
  <div class="cal-scr" data-s="herramientas">
    <header><button class="casita-btn" type="button" data-to="bienvenida">← Volver</button><h2>Pequeñas herramientas</h2></header>
    <div class="cal-body"><p class="cal-lead">Elige una herramienta</p><div class="cal-grid" role="group" aria-label="Herramientas para la calma"></div></div>
  </div>
  <div class="cal-scr" data-s="actividad">
    <header><button class="casita-btn" type="button" data-to="herramientas">← Volver a las herramientas</button><h2 data-aname></h2></header>
    <div class="cal-body"><div class="cal-act" data-act></div></div>
  </div>`;
  root.appendChild(el);
  const $ = (q) => el.querySelector(q), $$ = (q) => [...el.querySelectorAll(q)];
  const voice = makeVoice();
  const dedos = mountDedos(el, { onClose: () => grid.querySelector('.cal-tool:nth-child(3)')?.focus({ preventScroll: true }) });
  let run = 0; // increments to cancel any guided reading in progress

  const sayBtn = (b, on, label) => {
    b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on));
    b.innerHTML = `<span class="ic">${on ? ICON_STOP : ICON_PLAY}</span>`; b.append(on ? 'Parar' : label);
  };
  const stopAll = () => { run++; voice.stop(); resetFlags(); for (const p of $$('.on[data-hl]')) p.classList.remove('on'); refresh(); };
  const wait = (ms, my) => new Promise((r) => setTimeout(() => r(my === run), ms));

  // ---------- hojas que caen + pájaros (mientras se lee la bienvenida) ----------
  const LEAF = (c) => `<svg viewBox="0 0 30 30"><path d="M15 2 C26 8 27 20 15 28 C3 20 4 8 15 2z" fill="${c}" stroke="#4e5f2a" stroke-width="1.4"/><path d="M15 5 L15 26" stroke="#4e5f2a" stroke-width="1.2" fill="none"/></svg>`;
  function seedLeaves() {
    const box = $('.cal-leaves'); if (box.childElementCount) return;
    const cols = ['#8fbf5a', '#6fa547', '#a9cf72', '#7fb257', '#bcd98a'];
    for (let i = 0; i < 12; i++) {
      const d = document.createElement('span'); d.className = 'cal-leaf';
      // keep leaves in the white border, left and right of the text
      const side = i % 2 === 0; d.style.left = side ? `${2 + (i % 3) * 4}px` : `calc(100% - ${26 + (i % 3) * 4}px)`;
      const dur = 9 + (i * 1.7) % 7;
      d.style.animationDuration = `${dur}s`; d.style.animationDelay = `${-((i * 2.3) % dur)}s`;
      d.style.setProperty('--r', `${200 + (i * 47) % 260}deg`);
      const s = 16 + (i * 5) % 9; d.style.width = d.style.height = `${s}px`;
      d.innerHTML = LEAF(cols[i % cols.length]);
      box.appendChild(d);
    }
  }
  const birds = (() => {
    let ctx = null, timer = null, gain = null;
    const chirp = () => {
      const t0 = ctx.currentTime + 0.02, n = 2 + Math.floor(Math.random() * 3), base = 2600 + Math.random() * 1400;
      for (let k = 0; k < n; k++) {
        const t = t0 + k * (0.09 + Math.random() * 0.05);
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(base * (0.9 + Math.random() * 0.2), t);
        o.frequency.exponentialRampToValueAtTime(base * (1.35 + Math.random() * 0.3), t + 0.05);
        o.frequency.exponentialRampToValueAtTime(base * 0.95, t + 0.08);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.085);
        o.connect(g).connect(gain); o.start(t); o.stop(t + 0.1);
      }
    };
    const loop = () => { chirp(); timer = setTimeout(loop, 1300 + Math.random() * 2600); };
    return {
      start() {
        try {
          const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
          ctx = ctx || new AC(); if (ctx.state === 'suspended') ctx.resume().catch(() => {});
          if (!gain) { gain = ctx.createGain(); gain.gain.value = 0.55; gain.connect(ctx.destination); }
          clearTimeout(timer); timer = setTimeout(loop, 400);
        } catch { /* sin audio */ }
      },
      stop() { clearTimeout(timer); timer = null; },
    };
  })();
  const welcomeCard = $('.cal-welcome');
  const alive = (on) => { welcomeCard.classList.toggle('alive', on); if (on) { seedLeaves(); birds.start(); } else birds.stop(); };

  // ---------- bienvenida ----------
  const wBox = $('[data-welcome]');
  WELCOME.forEach((t) => { const p = document.createElement('p'); p.textContent = t; p.dataset.hl = ''; wBox.appendChild(p); });
  const wBtn = $('[data-say-welcome]');
  let welcomeOn = false;
  async function readWelcome() {
    stopAll(); const my = run; welcomeOn = true; refresh(); alive(true);
    const ps = [...wBox.children];
    if (await voice.say('¡Bienvenido al rincón de la calma!') && my === run) {
      for (const p of ps) {
        if (my !== run) break;
        p.classList.add('on');
        const ok = await voice.say(p.textContent);
        p.classList.remove('on');
        if (!ok || my !== run) break;
        if (!(await wait(350, my))) break;
      }
    }
    if (my === run) { welcomeOn = false; refresh(); alive(false); }
  }
  wBtn.addEventListener('click', () => (welcomeOn ? stopAll() : readWelcome()));

  // ---------- herramientas ----------
  const grid = $('.cal-grid');
  for (const t of TOOLS) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'cal-tool';
    const ready = t.steps || t.scene;
    b.innerHTML = `<img src="${t.img}" alt="" loading="lazy">${ready ? '' : '<span class="soon">Próximamente</span>'}`;
    b.setAttribute('aria-label', ready ? t.name : `${t.name}. Próximamente.`);
    b.addEventListener('click', () => {
      if (t.scene) { stopAll(); dedos.open(); return; }
      showTool(t); voice.say(t.name);
    });
    grid.appendChild(b);
  }

  // ---------- actividad ----------
  let guideOn = false, stepOn = -1;
  function showTool(t) {
    stopAll();
    $('[data-aname]').textContent = t.name;
    const act = $('[data-act]'); act.innerHTML = '';
    const hero = document.createElement('section'); hero.className = 'cal-card cal-hero';
    const img = document.createElement('img'); img.src = t.img; img.alt = `Ilustración: ${t.name}`;
    const txt = document.createElement('div');
    hero.append(img, txt);
    act.appendChild(hero);
    if (!t.steps) {
      const h = document.createElement('h3'); h.textContent = t.name; txt.appendChild(h);
      const box = document.createElement('p'); box.className = 'cal-soon-box';
      box.textContent = 'Muy pronto encontrarás aquí esta actividad. Mientras tanto, prueba «Huelo la flor y soplo la vela».';
      txt.appendChild(box);
      go('actividad'); return;
    }
    const h = document.createElement('h3'); h.textContent = t.q; h.dataset.hl = ''; txt.appendChild(h);
    for (const line of t.intro) { const p = document.createElement('p'); p.textContent = line; p.dataset.hl = ''; txt.appendChild(p); }
    const row = document.createElement('div'); row.className = 'cal-row';
    const guide = document.createElement('button'); guide.type = 'button'; guide.className = 'cal-say'; guide.dataset.guide = '';
    row.appendChild(guide); txt.appendChild(row);

    const breath = document.createElement('div'); breath.className = 'cal-breath'; breath.setAttribute('aria-hidden', 'true');
    breath.innerHTML = `<div class="cal-flower">${FLOWER}</div><div class="cal-candle">${CANDLE}</div>`;
    act.appendChild(breath);

    const ol = document.createElement('ol'); ol.className = 'cal-steps';
    t.steps.forEach((s, i) => {
      const li = document.createElement('li'); li.className = 'cal-step';
      li.innerHTML = `<span class="n" aria-hidden="true">${i + 1}</span><div><h4></h4><p></p></div><button class="cal-mini" type="button"></button>`;
      li.querySelector('h4').textContent = `${i + 1}. ${s.title}`;
      li.querySelector('p').textContent = s.text;
      const mb = li.querySelector('button'); mb.setAttribute('aria-label', `Escuchar el paso ${i + 1}: ${s.title}`);
      mb.addEventListener('click', () => (stepOn === i ? stopAll() : playStep(t, i, false)));
      ol.appendChild(li);
    });
    act.appendChild(ol);
    guide.addEventListener('click', () => (guideOn ? stopAll() : playGuide(t)));
    go('actividad'); refresh();
  }
  const steps = () => $$('.cal-step'), breathEl = () => $('.cal-breath');
  async function playStep(t, i, inGuide, my = null) {
    if (!inGuide) { stopAll(); my = run; }
    stepOn = i; refresh();
    steps().forEach((li, k) => li.classList.toggle('on', k === i));
    steps()[i].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    breathEl().dataset.a = t.steps[i].anim;
    const ok = await voice.say(`${t.steps[i].title}. ${t.steps[i].text}`);
    const done = ok && my === run && (await wait(inGuide ? t.steps[i].pause : 2500, my));
    if (my === run && !inGuide) { stepOn = -1; steps()[i]?.classList.remove('on'); breathEl().dataset.a = ''; refresh(); }
    return done;
  }
  async function playGuide(t) {
    stopAll(); const my = run; guideOn = true; refresh();
    const hl = [...$$('[data-act] [data-hl]')];
    for (const node of hl) {
      node.classList.add('on'); const ok = await voice.say(node.textContent); node.classList.remove('on');
      if (!ok || my !== run) return;
    }
    for (let i = 0; i < t.steps.length; i++) if (!(await playStep(t, i, true, my))) return;
    if (my === run) { guideOn = false; stepOn = -1; steps().forEach((li) => li.classList.remove('on')); breathEl().dataset.a = ''; refresh(); }
  }

  function refresh() {
    sayBtn(wBtn, welcomeOn, 'Escuchar');
    const g = $('[data-guide]'); if (g) sayBtn(g, guideOn, 'Escuchar y hacerlo juntos');
    steps().forEach((li, i) => { const b = li.querySelector('.cal-mini'); const on = stepOn === i && !guideOn; b.classList.toggle('on', on); b.innerHTML = on ? ICON_STOP : ICON_PLAY; });
  }
  const _stop = stopAll;
  function resetFlags() { welcomeOn = false; alive(false); guideOn = false; stepOn = -1; steps().forEach((li) => li.classList.remove('on')); const b = breathEl(); if (b) b.dataset.a = ''; }

  // ---------- navigation ----------
  let screen = 'bienvenida';
  function go(name) {
    if (screen !== name) { resetFlags(); _stop(); }
    screen = name;
    for (const s of $$('.cal-scr')) s.classList.toggle('on', s.dataset.s === name);
    el.querySelector(`.cal-scr[data-s="${name}"] .cal-body`).scrollTop = 0;
    el.querySelector(`.cal-scr[data-s="${name}"] header button`)?.focus({ preventScroll: true });
  }
  $('[data-next]').addEventListener('click', () => go('herramientas'));
  $$('[data-to]').forEach((b) => b.addEventListener('click', () => go(b.dataset.to)));
  $$('[data-home]').forEach((b) => b.addEventListener('click', () => api.close()));
  const onKey = (e) => {
    if (e.key !== 'Escape' || !api.isOpen || dedos.isOpen) return;
    if (voice.speaking) return; // first Escape just stops the voice
    if (screen === 'actividad') go('herramientas'); else if (screen === 'herramientas') go('bienvenida'); else api.close();
  };
  document.addEventListener('keydown', onKey);
  refresh();

  const api = {
    get isOpen() { return el.classList.contains('open'); },
    open() { el.classList.add('open'); el.setAttribute('aria-hidden', 'false'); go('bienvenida'); readWelcome(); },
    close() { dedos.close(); resetFlags(); _stop(); el.classList.remove('open'); el.setAttribute('aria-hidden', 'true'); onClose?.(); },
    dispose() { dedos.dispose(); document.removeEventListener('keydown', onKey); el.remove(); },
  };
  return api;
}
