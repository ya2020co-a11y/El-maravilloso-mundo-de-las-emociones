// «¿Cómo me siento hoy?» (Rincón de los colores):
//   1) elegir uno o varios monstruos de las emociones,
//   2) colorearlos (cera, rotulador, lápiz de color, pincel, cubo, goma; grosores; trazo libre/recta/curva/puntos),
//   3) ver el resultado.
// The line art sits above the paint layer, so colour always stays under the outlines.
import { makeVoice } from './palabras.js';

export const EMOTIONS = [
  { id: 'alegria', name: 'Alegría', src: './assets/monstruos/alegria.png' },
  { id: 'tristeza', name: 'Tristeza', src: './assets/monstruos/tristeza.png' },
  { id: 'enfado', name: 'Enfado', src: './assets/monstruos/enfado.png' },
  { id: 'miedo', name: 'Miedo', src: './assets/monstruos/miedo.png' },
  { id: 'calma', name: 'Calma', src: './assets/monstruos/calma.png' },
  { id: 'amor', name: 'Amor', src: './assets/monstruos/amor.png' },
];

const S = 1024; // drawing resolution (px)
const COLORS = [
  ['#f2c230', 'amarillo'], ['#f08c2e', 'naranja'], ['#e0483e', 'rojo'], ['#e86fa0', 'rosa'],
  ['#9b6ac9', 'morado'], ['#4f7fd1', 'azul'], ['#56b3d9', 'azul claro'], ['#4caf6a', 'verde'],
  ['#a5cf5f', 'verde claro'], ['#8b5a3c', 'marrón'], ['#f3cfae', 'beis'], ['#9aa3ab', 'gris'],
  ['#2b2b2b', 'negro'], ['#ffffff', 'blanco'],
];
const SIZES = [['fino', 7], ['mediano', 16], ['grueso', 30], ['muy grueso', 50]];
const ICO = {
  cera: '<svg viewBox="0 0 32 32"><path d="M6 24 20 10l4 4-14 14H6z"/><path d="M20 10l3-3 4 4-3 3"/><path d="M9 21l4 4"/></svg>',
  rotulador: '<svg viewBox="0 0 32 32"><path d="M7 25l3-7 12-12 4 4-12 12z"/><path d="M7 25l3-3"/><path d="M18 8l6 6"/></svg>',
  lapiz: '<svg viewBox="0 0 32 32"><path d="M5 27l2-6L22 6l4 4-15 15z"/><path d="M7 21l4 4"/><path d="M19 9l4 4"/></svg>',
  pincel: '<svg viewBox="0 0 32 32"><path d="M26 6 15 17"/><path d="M15 17c-3-1-6 1-6 4 0 2-1 4-4 5 5 1 10-1 11-5 .5-2 0-3-1-4z"/></svg>',
  cubo: '<svg viewBox="0 0 32 32"><path d="M7 14 16 5l9 9-9 9z"/><path d="M7 14h18"/><path d="M27 19c0 2-1 4-2 4s-2-2-2-4 2-4 2-4 2 2 2 4z"/></svg>',
  goma: '<svg viewBox="0 0 32 32"><path d="M5 20 17 8l9 9-8 8h-7z"/><path d="M11 14l9 9"/><path d="M12 25h15"/></svg>',
  libre: '<svg viewBox="0 0 40 20"><path d="M3 14c5-12 9 4 14-4s9-6 11 2 7 2 9-4"/></svg>',
  recta: '<svg viewBox="0 0 40 20"><path d="M4 16 36 4"/></svg>',
  curva: '<svg viewBox="0 0 40 20"><path d="M4 16Q20-6 36 16"/></svg>',
  puntos: '<svg viewBox="0 0 40 20"><path d="M4 10h32" stroke-dasharray="0 7"/></svg>',
  deshacer: '<svg viewBox="0 0 32 32"><path d="M10 9 5 14l5 5"/><path d="M5 14h13a7 7 0 0 1 0 14h-4"/></svg>',
  borrar: '<svg viewBox="0 0 32 32"><path d="M7 9h18"/><path d="M12 9V6h8v3"/><path d="M9 9l1 18h12l1-18"/></svg>',
};
const TOOLS = [['cera', 'Cera'], ['rotulador', 'Rotulador'], ['lapiz', 'Lápiz de color'], ['pincel', 'Pincel'], ['cubo', 'Cubo de pintura'], ['goma', 'Goma']];
const MODES = [['libre', 'Libre'], ['recta', 'Recta'], ['curva', 'Curva'], ['puntos', 'Puntos']];

const CSS = `
.casita-emo{position:absolute;inset:0;z-index:7;background:#f4e7d1;opacity:0;pointer-events:none;transition:opacity .35s;display:flex;flex-direction:column}
.casita-emo.open{opacity:1;pointer-events:auto}
.casita-emo .emo-scr{display:none;flex:1;min-height:0;flex-direction:column}
.casita-emo .emo-scr.on{display:flex}
.casita-emo header{display:flex;align-items:center;gap:12px;padding:12px 16px;flex:none}
.casita-emo header h2{margin:0;flex:1;text-align:center;font-size:clamp(22px,3.2vw,32px);line-height:1.05;font-weight:800;padding-right:150px}
.casita-emo .casita-btn{padding:9px 18px 7px;font-size:16px;font-weight:700;min-height:44px;white-space:nowrap}
.casita-emo .emo-primary{background:#e6b443}
.casita-emo .casita-btn:disabled{opacity:.45;cursor:not-allowed;transform:none}
.casita-emo .emo-body{flex:1;min-height:0;overflow:auto;padding:0 16px 8px}
.casita-emo footer{flex:none;display:flex;justify-content:center;gap:12px;padding:10px 16px 16px;flex-wrap:wrap}
.emo-prompt{text-align:center;margin:4px 0 14px}
.emo-prompt b{display:block;font-size:clamp(26px,4vw,40px);line-height:1.1;font-weight:800}
.emo-prompt span{font-size:17px}
.emo-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;width:min(720px,100%,calc((100dvh - 300px) * 1.4));margin:0 auto}
.emo-card{position:relative;border:3px solid #4e2a1733;border-radius:22px;background:#fffdf8;padding:8px 8px 6px;cursor:pointer;font:inherit;color:inherit;transition:transform .15s,border-color .15s,box-shadow .15s}
.emo-card img{display:block;width:100%;aspect-ratio:1;object-fit:contain;transform-origin:50% 92%}
.emo-card.play img{animation-iteration-count:infinite;animation-timing-function:ease-in-out}
.emo-card.play[data-id=alegria] img{animation-name:emo-jump;animation-duration:.9s}
.emo-card.play[data-id=tristeza] img{animation-name:emo-droop;animation-duration:2.4s}
.emo-card.play[data-id=enfado] img{animation-name:emo-stomp;animation-duration:.5s}
.emo-card.play[data-id=miedo] img{animation-name:emo-shiver;animation-duration:.18s;animation-timing-function:linear}
.emo-card.play[data-id=calma] img{animation-name:emo-breathe;animation-duration:3.2s}
.emo-card.play[data-id=amor] img{animation-name:emo-heart;animation-duration:1.1s}
@keyframes emo-jump{0%,100%{transform:translateY(0) scale(1,1)}15%{transform:scale(1.08,.9)}45%{transform:translateY(-14%) scale(.95,1.06) rotate(-4deg)}60%{transform:translateY(-14%) rotate(4deg)}85%{transform:translateY(0) scale(1.06,.93)}}
@keyframes emo-droop{0%,100%{transform:rotate(0) translateY(0) scaleY(1)}50%{transform:rotate(-5deg) translateY(4%) scaleY(.94)}}
@keyframes emo-stomp{0%,100%{transform:translateX(0) rotate(0)}20%{transform:translateX(-4%) rotate(-3deg) scale(1.05)}40%{transform:translateX(4%) rotate(3deg) scale(1.05)}60%{transform:translateX(-3%) rotate(-2deg)}80%{transform:translateX(3%) rotate(2deg)}}
@keyframes emo-shiver{0%,100%{transform:translate(0,0) scale(.97)}25%{transform:translate(-1.5%,.5%) scale(.97)}50%{transform:translate(1.5%,0) scale(.97)}75%{transform:translate(-1%,-.5%) scale(.97)}}
@keyframes emo-breathe{0%,100%{transform:scale(1) translateY(0)}45%,55%{transform:scale(1.06,1.08) translateY(-3%)}}
@keyframes emo-heart{0%,100%{transform:scale(1) rotate(0)}12%{transform:scale(1.09) rotate(-2deg)}24%{transform:scale(1)}36%{transform:scale(1.07) rotate(2deg)}60%{transform:scale(1) rotate(0)}}
@media (prefers-reduced-motion:reduce){.emo-card.play img{animation:none!important}}
.emo-card .nm{display:block;font-size:18px;font-weight:700;padding:2px 0}
.emo-card:hover{transform:translateY(-3px)}
.emo-card[aria-pressed="true"]{border-color:#4e2a17;background:#fff6dc;box-shadow:0 0 0 4px #e6b443}
.emo-card .ok{position:absolute;top:8px;right:8px;width:34px;height:34px;border-radius:50%;background:#e6b443;border:2px solid #4e2a17;display:none;place-items:center;font-size:20px;font-weight:800}
.emo-card[aria-pressed="true"] .ok{display:grid}
.emo-card:focus-visible{outline:3px solid #e6b443;outline-offset:3px}
.emo-chosen{text-align:center;font-size:17px;min-height:26px;margin:12px 0 0}
.emo-paint{display:grid;grid-template-columns:minmax(0,1fr) 310px;gap:14px;flex:1;min-height:0;padding:0 16px}
.emo-stagebox{min-height:0;display:grid;place-items:center}
.emo-stage{position:relative;aspect-ratio:1;height:100%;max-height:100%;max-width:100%;background:#fffdf8;border-radius:20px;box-shadow:0 8px 24px #4e2a1726;overflow:hidden;touch-action:none;cursor:crosshair}
.emo-stage canvas,.emo-stage img{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;user-select:none}
.emo-tools{overflow:auto;min-height:0;background:#fbf2df;border:2px solid #4e2a1730;border-radius:18px;padding:10px 12px}
.emo-tools h3{margin:8px 0 6px;font-size:15px;font-weight:700}
.emo-tools .emo-row{display:grid;gap:6px}
.emo-tools .emo-r3{grid-template-columns:repeat(3,minmax(0,1fr))}
.emo-tools .emo-r4{grid-template-columns:repeat(4,minmax(0,1fr))}
.emo-tools .emo-r7{grid-template-columns:repeat(7,minmax(0,1fr))}
.emo-tbtn{border:2px solid #4e2a1730;background:#fffdf8;border-radius:12px;padding:5px 2px 3px;min-height:44px;font:inherit;font-size:12.5px;font-weight:600;color:#4e2a17;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:1px;line-height:1.1}
.emo-tbtn svg{width:26px;height:22px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.emo-tbtn[aria-pressed="true"]{border-color:#4e2a17;background:#f2d49a}
.emo-tbtn:focus-visible,.emo-sw:focus-visible{outline:3px solid #e6b443;outline-offset:2px}
.emo-sw{aspect-ratio:1;border-radius:50%;border:2px solid #4e2a1755;cursor:pointer;min-height:30px;padding:0}
.emo-sw[aria-pressed="true"]{box-shadow:0 0 0 3px #fbf2df,0 0 0 6px #4e2a17}
.emo-dot{display:block;border-radius:50%;background:#4e2a17}
.emo-tabs{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;padding:0 16px 8px}
.emo-tab{display:flex;align-items:center;gap:6px;border:2px solid #4e2a1740;background:#fffdf8;border-radius:999px;padding:3px 12px 3px 4px;font:inherit;font-weight:700;font-size:15px;color:#4e2a17;cursor:pointer;min-height:44px}
.emo-tab img{width:36px;height:36px;border-radius:50%;background:#fff;object-fit:contain}
.emo-tab[aria-pressed="true"]{border-color:#4e2a17;background:#f2d49a}
.emo-done{display:flex;flex-wrap:wrap;gap:16px;justify-content:center}
.emo-done figure{margin:0;background:#fffdf8;border-radius:20px;padding:10px;box-shadow:0 6px 18px #4e2a1722;width:min(260px,42vw);text-align:center}
.emo-done img{width:100%;border-radius:12px;display:block}
.emo-done figcaption{font-weight:700;font-size:18px;padding-top:4px}
.emo-mail{position:absolute;inset:0;z-index:2;display:grid;place-items:center;background:#3a1d0f55;padding:12px;overflow:auto}
.emo-mail[hidden]{display:none}
.emo-mail-card{text-align:left!important;width:min(520px,100%)}
.emo-mail-card h2{text-align:center;font-size:26px!important}
.emo-mail-card label{display:block;font-weight:700;margin:10px 0 6px}
.emo-mail-card input{width:100%;font:inherit;font-size:17px;padding:10px 14px;border:2px solid #4e2a17;border-radius:14px;background:#fffdf8;color:#4e2a17;min-height:48px}
.emo-mail-card input:focus-visible{outline:3px solid #e6b443;outline-offset:2px}
.emo-mail-err{color:#b3261e;font-weight:600;min-height:20px;margin:4px 0 0}
.emo-mail-steps{padding-left:22px;margin:6px 0 8px}
.emo-mail-steps li{margin:10px 0;line-height:1.4}
.emo-mail-steps .casita-btn{display:inline-flex;align-items:center;margin-top:6px;text-decoration:none;color:#4e2a17}
.emo-mail-steps [aria-disabled="true"]{opacity:.45;pointer-events:none}
.emo-mail-note{font-size:14px;min-height:20px;margin:6px 0 10px}
@media (max-width:820px){.casita-emo .emo-grid{width:100%}.emo-paint{grid-template-columns:1fr;grid-template-rows:auto auto;overflow:auto}.emo-stage{height:auto;width:min(100%,58vh)}.emo-tools{overflow:visible}.casita-emo header h2{padding-right:0;text-align:right}.emo-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (prefers-reduced-motion:reduce){.casita-emo,.casita-emo *{transition:none!important}}
`;

const listEs = (arr) => arr.length < 2 ? (arr[0] || '') : `${arr.slice(0, -1).join(', ')} y ${arr[arr.length - 1]}`;
const loadImg = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });

// Grain patterns give the wax crayon and the coloured pencil their texture.
const patCache = new Map();
function grain(ctx, kind, color) {
  const key = kind + color;
  if (patCache.has(key)) return ctx.createPattern(patCache.get(key), 'repeat');
  const n = 128, c = document.createElement('canvas'); c.width = c.height = n;
  const x = c.getContext('2d'); x.fillStyle = color; x.fillRect(0, 0, n, n);
  const d = x.getImageData(0, 0, n, n);
  let seed = kind === 'cera' ? 7 : 13;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < n * n; i++) {
    const r = rnd(), row = Math.floor(i / n);
    const streak = Math.sin(row * 1.7 + (i % n) * 0.15) * 0.5 + 0.5;
    const a = kind === 'cera'
      ? (r < 0.16 ? 0 : 150 + 105 * Math.min(1, r * 0.7 + streak * 0.4))
      : (r < 0.3 ? 0 : 70 + 130 * r);
    d.data[i * 4 + 3] = a;
  }
  x.putImageData(d, 0, 0);
  patCache.set(key, c);
  return ctx.createPattern(c, 'repeat');
}

function dilate(src, r) {
  const tmp = new Uint8Array(S * S), out = new Uint8Array(S * S);
  for (let y = 0; y < S; y++) {               // horizontal running window
    let run = 0; const row = y * S;
    for (let x = -r; x < S; x++) {
      if (x + r < S && src[row + x + r]) run++;
      if (x - r - 1 >= 0 && src[row + x - r - 1]) run--;
      if (x >= 0) tmp[row + x] = run > 0 ? 1 : 0;
    }
  }
  for (let x = 0; x < S; x++) {               // vertical running window
    let run = 0;
    for (let y = -r; y < S; y++) {
      if (y + r < S && tmp[(y + r) * S + x]) run++;
      if (y - r - 1 >= 0 && tmp[(y - r - 1) * S + x]) run--;
      if (y >= 0) out[y * S + x] = run > 0 ? 1 : 0;
    }
  }
  return out;
}
const GAP = 6; // hand-drawn outlines have small gaps: close them before filling

export function mountEmotions(root, { onClose, onComplete } = {}) {
  if (!document.getElementById('casita-emo-css')) {
    const s = document.createElement('style'); s.id = 'casita-emo-css'; s.textContent = CSS; document.head.appendChild(s);
  }
  const el = document.createElement('section');
  el.className = 'casita-emo'; el.setAttribute('aria-hidden', 'true'); el.setAttribute('aria-label', '¿Cómo me siento hoy?');
  el.innerHTML = `
  <div class="emo-scr" data-s="elegir">
    <header><button class="casita-btn" type="button" data-home>← Volver a la casita</button><h2>¿Cómo me siento hoy?</h2></header>
    <div class="emo-body">
      <p class="emo-prompt"><b>Hoy me siento…</b><span>Elige uno o varios monstruos.</span></p>
      <div class="emo-grid" role="group" aria-label="Monstruos de las emociones"></div>
      <p class="emo-chosen" role="status" aria-live="polite"></p>
    </div>
    <footer><button class="casita-btn emo-primary" type="button" data-go-paint disabled>Completar</button></footer>
  </div>
  <div class="emo-scr" data-s="colorear">
    <header><button class="casita-btn" type="button" data-back>← Volver</button><h2>Colorea tu monstruo</h2></header>
    <div class="emo-tabs" role="group" aria-label="Monstruos elegidos"></div>
    <div class="emo-paint">
      <div class="emo-stagebox"><div class="emo-stage" aria-label="Lienzo para colorear" role="img"></div></div>
      <div class="emo-tools" aria-label="Herramientas de dibujo">
        <h3>Herramienta</h3><div class="emo-row emo-r3" data-g="tool"></div>
        <h3>Color</h3><div class="emo-row emo-r7" data-g="color"></div>
        <h3>Grosor</h3><div class="emo-row emo-r4" data-g="size"></div>
        <h3>Trazo</h3><div class="emo-row emo-r4" data-g="mode"></div>
        <h3>Acciones</h3><div class="emo-row emo-r3">
          <button class="emo-tbtn" type="button" data-undo>${ICO.deshacer}Deshacer</button>
          <button class="emo-tbtn" type="button" data-clear>${ICO.borrar}Borrar todo</button></div>
      </div>
    </div>
    <footer><button class="casita-btn" type="button" data-back>Volver</button><button class="casita-btn emo-primary" type="button" data-finish>Completar</button></footer>
  </div>
  <div class="emo-scr" data-s="hecho">
    <header><button class="casita-btn" type="button" data-home>← Volver a la casita</button><h2>¡Muy bien!</h2></header>
    <div class="emo-body"><p class="emo-prompt"><b data-sentence></b><span>Estos son tus monstruos de hoy.</span></p><div class="emo-done"></div></div>
    <footer><button class="casita-btn" type="button" data-again>Seguir coloreando</button><button class="casita-btn" type="button" data-mail>✉ Enviar a correo electrónico</button><button class="casita-btn emo-primary" type="button" data-home>Volver a la casita</button></footer>
  </div>
  <div class="emo-mail" role="dialog" aria-modal="true" aria-labelledby="emo-mail-t" hidden>
    <form class="casita-card emo-mail-card" novalidate>
      <h2 id="emo-mail-t">Enviar por correo electrónico</h2>
      <label for="emo-mail-to">¿A qué dirección lo enviamos?</label>
      <input id="emo-mail-to" type="email" inputmode="email" autocomplete="email" placeholder="familia@ejemplo.com" required>
      <p class="emo-mail-err" role="alert"></p>
      <ol class="emo-mail-steps">
        <li data-step-dl><b>Guarda el dibujo</b> para adjuntarlo al correo.<br><button class="casita-btn" type="button" data-dl>⬇ Guardar el dibujo (PNG)</button></li>
        <li><b>Abre tu correo</b>: el mensaje ya va escrito, con la dirección y el asunto.<br><a class="casita-btn emo-primary" data-open-mail href="#" target="_blank" rel="noopener">✉ Abrir mi correo y enviar</a></li>
      </ol>
      <p class="emo-mail-note"></p>
      <button class="casita-btn" type="button" data-copy>Copiar el mensaje</button>
      <button class="casita-btn" type="button" data-mail-close>Cerrar</button>
    </form>
  </div>`;
  root.appendChild(el);
  const $ = (q) => el.querySelector(q), $$ = (q) => [...el.querySelectorAll(q)];

  // ---------- state ----------
  const selected = new Set();
  const art = {};      // id → { img, paint canvas, mask, undo[] }
  let current = null;
  const st = { tool: 'cera', color: COLORS[2][0], size: SIZES[1][1], mode: 'libre' };

  // ---------- screen 1: choose ----------
  const grid = $('.emo-grid');
  for (const e of EMOTIONS) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'emo-card'; b.setAttribute('aria-pressed', 'false'); b.dataset.id = e.id;
    b.innerHTML = `<img src="${e.src}" alt=""><span class="nm"></span><span class="ok" aria-hidden="true">✓</span>`;
    b.querySelector('.nm').textContent = e.name;
    b.setAttribute('aria-label', `Monstruo: ${e.name}`);
    b.addEventListener('pointerenter', (ev) => { if (ev.pointerType === 'mouse') startCard(b, e); });
    b.addEventListener('pointerleave', () => { if (playingCard === b) stopCard(); });
    b.addEventListener('focus', () => { if (b.matches(':focus-visible')) startCard(b, e); });
    b.addEventListener('blur', () => { if (playingCard === b) stopCard(); });
    b.addEventListener('click', () => {
      if (selected.has(e.id)) selected.delete(e.id); else selected.add(e.id);
      b.setAttribute('aria-pressed', String(selected.has(e.id)));
      refreshChosen();
    });
    grid.appendChild(b);
  }
  // Voice: «Hoy me siento…» when the page opens; each monster says its emotion on hover.
  const voice = makeVoice();
  let playingCard = null, greetUntil = 0, sayT = null;
  function startCard(b, e) {
    if (playingCard === b) return;
    stopCard();
    playingCard = b; b.classList.add('play');
    // never cut «Hoy me siento…»: wait for it to finish, then name the monster
    const wait = Math.max(0, greetUntil - performance.now());
    sayT = setTimeout(() => { if (playingCard === b) voice.say(`${e.name}.`); }, wait);
  }
  function stopCard() {
    clearTimeout(sayT);
    if (playingCard) { playingCard.classList.remove('play'); playingCard = null; }
  }
  const chosenNames = () => EMOTIONS.filter((e) => selected.has(e.id)).map((e) => e.name);
  function refreshChosen() {
    const n = chosenNames();
    $('.emo-chosen').textContent = n.length ? `Has elegido: ${listEs(n)}.` : '';
    $('[data-go-paint]').disabled = n.length === 0;
  }

  // ---------- screen 2: paint ----------
  const stage = $('.emo-stage');
  const preview = document.createElement('canvas'); preview.width = preview.height = S;
  const lineImg = document.createElement('img'); lineImg.alt = '';
  const pctx = preview.getContext('2d');

  function group(name, items, render, isOn, onPick) {
    const g = $(`[data-g="${name}"]`); g.innerHTML = '';
    for (const it of items) {
      const b = document.createElement('button'); b.type = 'button';
      render(b, it);
      b.setAttribute('aria-pressed', String(isOn(it)));
      b.addEventListener('click', () => { onPick(it); for (const x of g.children) x.setAttribute('aria-pressed', String(x === b)); });
      g.appendChild(b);
    }
  }
  group('tool', TOOLS, (b, [id, label]) => { b.className = 'emo-tbtn'; b.innerHTML = ICO[id] + label; }, ([id]) => id === st.tool, ([id]) => { st.tool = id; });
  group('color', COLORS, (b, [hex, name]) => { b.className = 'emo-sw'; b.style.background = hex; b.setAttribute('aria-label', `Color ${name}`); b.title = name; }, ([hex]) => hex === st.color, ([hex]) => { st.color = hex; if (st.tool === 'goma') { st.tool = 'cera'; syncTool(); } });
  group('size', SIZES, (b, [name, px]) => { b.className = 'emo-tbtn'; b.setAttribute('aria-label', `Grosor ${name}`); b.title = name; const d = Math.max(5, Math.round(px * 0.5)); b.innerHTML = `<span class="emo-dot" style="width:${d}px;height:${d}px"></span>${name}`; }, ([, px]) => px === st.size, ([, px]) => { st.size = px; });
  group('mode', MODES, (b, [id, label]) => { b.className = 'emo-tbtn'; b.innerHTML = ICO[id] + label; }, ([id]) => id === st.mode, ([id]) => { st.mode = id; });
  function syncTool() { const g = $('[data-g="tool"]'); [...g.children].forEach((b, i) => b.setAttribute('aria-pressed', String(TOOLS[i][0] === st.tool))); }

  async function ensureArt(id) {
    if (art[id]) return art[id];
    const e = EMOTIONS.find((k) => k.id === id);
    const img = await loadImg(e.src);
    const paint = document.createElement('canvas'); paint.width = paint.height = S;
    // boundary mask for the paint bucket: where the line art is opaque
    const t = document.createElement('canvas'); t.width = t.height = S;
    const tc = t.getContext('2d'); tc.drawImage(img, 0, 0, S, S);
    const d = tc.getImageData(0, 0, S, S).data, mask = new Uint8Array(S * S);
    for (let i = 0; i < S * S; i++) mask[i] = d[i * 4 + 3] > 90 ? 1 : 0;
    return (art[id] = { e, img, paint, mask, wall: dilate(mask, GAP), undo: [] });
  }
  async function showArt(id) {
    current = await ensureArt(id);
    stage.replaceChildren(current.paint, preview, lineImg);
    lineImg.src = current.e.src;
    stage.setAttribute('aria-label', `Lienzo: monstruo de ${current.e.name}`);
    for (const t of $$('.emo-tab')) t.setAttribute('aria-pressed', String(t.dataset.id === id));
  }
  function buildTabs() {
    const tabs = $('.emo-tabs'); tabs.innerHTML = '';
    const ids = EMOTIONS.filter((e) => selected.has(e.id));
    tabs.hidden = ids.length < 2;
    for (const e of ids) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'emo-tab'; b.dataset.id = e.id;
      b.innerHTML = `<img src="${e.src}" alt="">`; b.append(e.name);
      b.addEventListener('click', () => showArt(e.id));
      tabs.appendChild(b);
    }
  }

  // stroke rendering --------------------------------------------------
  let pts = null, drawing = false;
  const toCanvas = (ev) => { const r = stage.getBoundingClientRect(); return [(ev.clientX - r.left) * S / r.width, (ev.clientY - r.top) * S / r.height]; };
  function pathFor(ctx, p) {
    ctx.beginPath();
    if (p.length === 1) { ctx.moveTo(p[0][0], p[0][1]); ctx.lineTo(p[0][0] + 0.01, p[0][1]); return; }
    const a = p[0], z = p[p.length - 1];
    if (st.mode === 'recta') { ctx.moveTo(a[0], a[1]); ctx.lineTo(z[0], z[1]); return; }
    if (st.mode === 'curva') {
      // a clean arc through the point of the gesture farthest from the chord
      let far = p[0], best = -1;
      const dx = z[0] - a[0], dy = z[1] - a[1], L = Math.hypot(dx, dy) || 1;
      for (const q of p) { const dd = Math.abs((q[0] - a[0]) * dy - (q[1] - a[1]) * dx) / L; if (dd > best) { best = dd; far = q; } }
      const cx = 2 * far[0] - (a[0] + z[0]) / 2, cy = 2 * far[1] - (a[1] + z[1]) / 2;
      ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(cx, cy, z[0], z[1]); return;
    }
    ctx.moveTo(a[0], a[1]);
    for (let i = 1; i < p.length - 1; i++) { const m = [(p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2]; ctx.quadraticCurveTo(p[i][0], p[i][1], m[0], m[1]); }
    ctx.lineTo(z[0], z[1]);
  }
  function strokeStyleFor(ctx) {
    const w = st.size;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash(st.mode === 'puntos' ? [0.1, w * 2.1] : []);
    ctx.globalAlpha = 1; ctx.filter = 'none';
    switch (st.tool) {
      case 'cera': ctx.strokeStyle = grain(ctx, 'cera', st.color); ctx.lineWidth = w * 1.15; break;
      case 'lapiz': ctx.strokeStyle = grain(ctx, 'lapiz', st.color); ctx.lineWidth = Math.max(3, w * 0.55); break;
      case 'pincel': ctx.strokeStyle = st.color; ctx.lineWidth = w * 1.3; break;
      case 'goma': ctx.strokeStyle = 'rgba(255,253,248,1)'; ctx.lineWidth = w * 1.2; break;
      default: ctx.strokeStyle = st.color; ctx.lineWidth = w;
    }
  }
  function drawPreview() {
    pctx.clearRect(0, 0, S, S);
    strokeStyleFor(pctx);
    pathFor(pctx, pts);
    pctx.stroke();
    preview.style.opacity = st.tool === 'pincel' ? '0.5' : '1';
  }
  function pushUndo() {
    const c = document.createElement('canvas'); c.width = c.height = S; c.getContext('2d').drawImage(current.paint, 0, 0);
    current.undo.push(c); if (current.undo.length > 15) current.undo.shift();
  }
  function commit() {
    const ctx = current.paint.getContext('2d');
    pushUndo();
    ctx.save();
    if (st.tool === 'goma') ctx.globalCompositeOperation = 'destination-out';
    if (st.tool === 'pincel') { ctx.globalAlpha = 0.5; ctx.filter = 'blur(1.2px)'; }
    ctx.drawImage(preview, 0, 0);
    ctx.restore();
    pctx.clearRect(0, 0, S, S);
  }
  function bucket(x, y) {
    x = Math.floor(x); y = Math.floor(y);
    const m = current.wall; // outline thickened so gaps in the drawing don't leak
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    if (m[y * S + x]) {      // clicked on/near a line: find the nearest free pixel
      let found = false;
      for (let r = 1; r <= 28 && !found; r++) for (let dy = -r; dy <= r && !found; dy++) for (let dx = -r; dx <= r && !found; dx++) {
        const X = x + dx, Y = y + dy;
        if (X >= 0 && Y >= 0 && X < S && Y < S && !m[Y * S + X]) { x = X; y = Y; found = true; }
      }
      if (!found) return;
    }
    const region = new Uint8Array(S * S), stack = [x, y];
    while (stack.length) {
      const py = stack.pop(), px0 = stack.pop();
      if (region[py * S + px0]) continue;
      let lx = px0; while (lx > 0 && !m[py * S + lx - 1] && !region[py * S + lx - 1]) lx--;
      let rx = px0; while (rx < S - 1 && !m[py * S + rx + 1] && !region[py * S + rx + 1]) rx++;
      for (let i = lx; i <= rx; i++) {
        region[py * S + i] = 1;
        for (const ny of [py - 1, py + 1]) {
          if (ny < 0 || ny >= S) continue;
          const k = ny * S + i;
          if (!m[k] && !region[k]) stack.push(i, ny);
        }
      }
    }
    // grow back under the (thickened) outline so the colour reaches the drawn line
    const grown = dilate(region, GAP + 2);
    const out = new ImageData(S, S), hex = st.color;
    const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
    for (let i = 0; i < S * S; i++) if (grown[i] && (region[i] || m[i])) { const k = i * 4; out.data[k] = r; out.data[k + 1] = g; out.data[k + 2] = b; out.data[k + 3] = 255; }
    const t = document.createElement('canvas'); t.width = t.height = S; t.getContext('2d').putImageData(out, 0, 0);
    pushUndo();
    current.paint.getContext('2d').drawImage(t, 0, 0);
  }
  stage.addEventListener('pointerdown', (ev) => {
    if (!current || ev.button > 0) return;
    ev.preventDefault();
    const p = toCanvas(ev);
    if (st.tool === 'cubo') { bucket(p[0], p[1]); return; }
    stage.setPointerCapture(ev.pointerId);
    drawing = true; pts = [p]; drawPreview();
  });
  stage.addEventListener('pointermove', (ev) => {
    if (!drawing) return;
    const p = toCanvas(ev), l = pts[pts.length - 1];
    if (Math.hypot(p[0] - l[0], p[1] - l[1]) < 2) return;
    pts.push(p); drawPreview();
  });
  const end = () => { if (!drawing) return; drawing = false; commit(); pts = null; };
  stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
  $('[data-undo]').addEventListener('click', () => {
    const c = current?.undo.pop(); if (!c) return;
    const ctx = current.paint.getContext('2d'); ctx.clearRect(0, 0, S, S); ctx.drawImage(c, 0, 0);
  });
  $('[data-clear]').addEventListener('click', () => {
    if (!current) return; pushUndo(); current.paint.getContext('2d').clearRect(0, 0, S, S);
  });

  // ---------- screen 3: done ----------
  function composite(a) {
    const c = document.createElement('canvas'); c.width = c.height = 640;
    const x = c.getContext('2d'); x.fillStyle = '#fffdf8'; x.fillRect(0, 0, 640, 640);
    x.drawImage(a.paint, 0, 0, 640, 640); x.drawImage(a.img, 0, 0, 640, 640);
    return c.toDataURL('image/jpeg', 0.88);
  }
  async function finish() {
    const ids = EMOTIONS.filter((e) => selected.has(e.id)).map((e) => e.id);
    const results = [];
    for (const id of ids) { const a = await ensureArt(id); results.push({ id, name: a.e.name, image: composite(a) }); }
    $('[data-sentence]').textContent = `Hoy me siento: ${listEs(results.map((r) => r.name))}.`;
    const g = $('.emo-done'); g.innerHTML = '';
    for (const r of results) {
      const f = document.createElement('figure');
      const im = document.createElement('img'); im.src = r.image; im.alt = `Monstruo de ${r.name} coloreado`;
      const cap = document.createElement('figcaption'); cap.textContent = r.name;
      f.append(im, cap); g.appendChild(f);
    }
    lastResults = results;
    root.dispatchEvent(new CustomEvent('casita:emociones', { detail: results }));
    onComplete?.(results);
    go('hecho');
  }

  // ---------- email ----------
  // A web page cannot send mail by itself: the message is prepared (to, subject, body)
  // and handed to the viewer's own mail app, and the drawing is saved to attach it.
  let lastResults = [];
  const mail = $('.emo-mail'), mailTo = $('#emo-mail-to'), openMail = $('[data-open-mail]');
  const validEmail = (v) => /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]{2,}$/.test(v);
  const subject = () => `Hoy me siento: ${listEs(lastResults.map((r) => r.name))}`;
  const body = () => [
    '¡Hola!', '',
    `Hoy me siento: ${listEs(lastResults.map((r) => r.name))}.`, '',
    'He coloreado mis monstruos de las emociones en La casita de las emociones.',
    'Te adjunto mi dibujo.', '', '¡Un abrazo!',
  ].join('\n');
  function refreshMail() {
    const v = mailTo.value.trim(), ok = validEmail(v);
    $('.emo-mail-err').textContent = v && !ok ? 'Revisa la dirección de correo, por favor.' : '';
    openMail.setAttribute('aria-disabled', String(!ok));
    openMail.href = ok ? `mailto:${encodeURIComponent(v).replace('%40', '@')}?subject=${encodeURIComponent(subject())}&body=${encodeURIComponent(body())}` : '#';
  }
  async function sheetBlob() {
    const n = lastResults.length, cols = Math.min(n, 3), rows = Math.ceil(n / cols), cell = 520, pad = 40, head = 130;
    const c = document.createElement('canvas'); c.width = cols * cell + pad * 2; c.height = rows * (cell + 60) + head + pad;
    const x = c.getContext('2d'); x.fillStyle = '#f4e7d1'; x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = '#4e2a17'; x.textAlign = 'center'; x.font = '800 54px "Baloo 2", system-ui, sans-serif';
    x.fillText(subject() + '.', c.width / 2, 90);
    for (let i = 0; i < n; i++) {
      const im = await loadImg(lastResults[i].image), cx = pad + (i % cols) * cell, cy = head + Math.floor(i / cols) * (cell + 60);
      x.fillStyle = '#fffdf8'; x.fillRect(cx + 10, cy, cell - 20, cell + 40);
      x.drawImage(im, cx + 20, cy + 10, cell - 40, cell - 40);
      x.fillStyle = '#4e2a17'; x.font = '700 34px "Baloo 2", system-ui, sans-serif'; x.fillText(lastResults[i].name, cx + cell / 2, cy + cell + 20);
    }
    return new Promise((r) => c.toBlob(r, 'image/png'));
  }
  let downloads = null;
  try { window.claude?.use?.('downloads').then((d) => { downloads = d; }).catch(() => {}); } catch { /* fuera de claude.ai */ }
  $('[data-mail]').addEventListener('click', () => {
    mail.hidden = false; refreshMail();
    $('[data-step-dl]').hidden = false;
    $('.emo-mail-note').textContent = '';
    mailTo.focus({ preventScroll: true });
  });
  mailTo.addEventListener('input', refreshMail);
  $('.emo-mail-card').addEventListener('submit', (e) => e.preventDefault());
  openMail.addEventListener('click', (e) => {
    if (openMail.getAttribute('aria-disabled') === 'true') { e.preventDefault(); $('.emo-mail-err').textContent = 'Escribe una dirección de correo válida.'; mailTo.focus(); return; }
    $('.emo-mail-note').textContent = `Se abrirá tu aplicación de correo con el mensaje para ${mailTo.value.trim()}. Adjunta el dibujo y pulsa «Enviar». Si no se abre, usa «Copiar el mensaje».`;
  });
  $('[data-dl]').addEventListener('click', async () => {
    const note = $('.emo-mail-note');
    const blob = await sheetBlob(), name = `mis-monstruos-${new Date().toLocaleDateString('es-ES').replaceAll('/', '-')}.png`;
    if (downloads) {
      try { await downloads.save({ filename: name, data: blob }); note.textContent = 'Dibujo guardado. Ahora ábrelo en tu correo como archivo adjunto.'; }
      catch (err) { note.textContent = err?.code === 'declined' ? 'No se ha guardado el dibujo.' : 'Aquí no se puede guardar el dibujo; envía el mensaje sin él.'; }
      return;
    }
    try {   // fuera de claude.ai (p. ej. en tu propia web), descarga normal
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      note.textContent = 'Dibujo guardado. Ahora ábrelo en tu correo como archivo adjunto.';
    } catch { note.textContent = 'Aquí no se puede guardar el dibujo; envía el mensaje sin él.'; }
  });
  $('[data-copy]').addEventListener('click', async () => {
    const txt = `Asunto: ${subject()}\n\n${body()}`;
    try { await navigator.clipboard.writeText(txt); $('.emo-mail-note').textContent = 'Mensaje copiado. Pégalo en un correo nuevo.'; }
    catch { $('.emo-mail-note').textContent = 'No se ha podido copiar automáticamente.'; }
  });
  const closeMail = () => { mail.hidden = true; $('[data-mail]').focus({ preventScroll: true }); };
  $('[data-mail-close]').addEventListener('click', closeMail);
  mail.addEventListener('click', (e) => { if (e.target === mail) closeMail(); });

  // ---------- navigation ----------
  let screen = 'elegir';
  function go(name) {
    stopCard(); if (name !== 'elegir') voice.stop();
    screen = name;
    for (const s of $$('.emo-scr')) s.classList.toggle('on', s.dataset.s === name);
    const first = el.querySelector(`.emo-scr[data-s="${name}"] header button`);
    first?.focus({ preventScroll: true });
  }
  $('[data-go-paint]').addEventListener('click', async () => {
    buildTabs(); go('colorear');
    const first = EMOTIONS.find((e) => selected.has(e.id));
    await showArt(current && selected.has(current.e.id) ? current.e.id : first.id);
  });
  $$('[data-back]').forEach((b) => b.addEventListener('click', () => go('elegir')));
  $('[data-finish]').addEventListener('click', finish);
  $('[data-again]').addEventListener('click', () => go('colorear'));
  $$('[data-home]').forEach((b) => b.addEventListener('click', () => api.close()));
  const onKey = (e) => {
    if (e.key !== 'Escape' || !api.isOpen) return;
    if (!mail.hidden) { closeMail(); return; }
    if (screen === 'colorear') go('elegir'); else if (screen === 'hecho') go('colorear'); else api.close();
  };
  document.addEventListener('keydown', onKey);

  const api = {
    get isOpen() { return el.classList.contains('open'); },
    open() { el.classList.add('open'); el.setAttribute('aria-hidden', 'false'); go('elegir'); refreshChosen(); greetUntil = performance.now() + 1900; voice.say('Hoy me siento…'); },
    close() { voice.stop(); stopCard(); el.classList.remove('open'); el.setAttribute('aria-hidden', 'true'); onClose?.(); },
    dispose() { document.removeEventListener('keydown', onKey); el.remove(); },
  };
  return api;
}
