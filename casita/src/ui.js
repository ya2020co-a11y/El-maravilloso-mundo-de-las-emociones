// Overlay UI for the casita: loader, hint, hover name chip, corner navigation,
// zoom / fullscreen buttons and the (placeholder) activity panel.
import { drawIcon, makeCanvas } from './icons.js';

const CSS = `
.casita{position:relative;overflow:hidden;background:#f3e4c8;font-family:"Baloo 2","Nunito","Trebuchet MS",system-ui,sans-serif;color:#4e2a17;-webkit-tap-highlight-color:transparent;user-select:none}
.casita.casita--max{position:fixed;inset:0;z-index:9999;width:auto!important;height:auto!important}
.casita-canvas{position:absolute;inset:0;width:100%;height:100%;display:block;outline:none;cursor:grab}
.casita-canvas:active{cursor:grabbing}
.casita-canvas:focus-visible{box-shadow:inset 0 0 0 4px #e6b443}
.casita-btn{font:inherit;color:inherit;border:2px solid #4e2a17;background:#fbf2df;border-radius:999px;box-shadow:0 3px 0 #4e2a1733,0 6px 16px #4e2a1722;cursor:pointer;transition:transform .15s,background .15s}
.casita-btn:hover{background:#fff8ea;transform:translateY(-1px)}
.casita-btn:focus-visible{outline:3px solid #e6b443;outline-offset:2px}
.casita-tools{position:absolute;right:14px;top:14px;display:flex;gap:8px;z-index:3}
.casita-tools .casita-btn{width:44px;height:44px;display:grid;place-items:center;padding:0}
.casita-tools svg{width:22px;height:22px;stroke:#4e2a17;fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.casita-nav{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);display:flex;gap:6px;padding:6px;background:#fbf2dfe6;border:2px solid #4e2a17;border-radius:999px;z-index:3;max-width:calc(100% - 24px);overflow-x:auto;scrollbar-width:none}
.casita-nav button{flex:none;display:flex;align-items:center;gap:6px;border:0;background:transparent;font:inherit;font-size:15px;font-weight:600;color:#4e2a17;padding:4px 12px 4px 6px;border-radius:999px;cursor:pointer;min-height:44px;transition:background .2s}
.casita-nav button img{width:34px;height:34px}
.casita-nav button:hover,.casita-nav button.on{background:#f2d49a}
.casita-nav button:focus-visible{outline:3px solid #e6b443}
@media (max-width:760px){.casita-nav button span{display:none}.casita-nav button{padding:4px}}
.casita-chip{position:absolute;left:0;top:0;z-index:4;pointer-events:none;padding:6px 14px 4px;border-radius:14px;background:#fbf2df;border:2px solid #4e2a17;font-weight:700;font-size:18px;white-space:nowrap;box-shadow:0 6px 18px #4e2a1730;opacity:0;transform-origin:0 100%}
.casita-chip small{display:block;font-weight:500;font-size:13px;opacity:.75;margin-top:-2px}
.casita-hint{position:absolute;left:50%;top:18px;transform:translateX(-50%);z-index:3;background:#4e2a17e0;color:#fbf2df;border-radius:999px;padding:8px 18px 6px;font-size:16px;font-weight:600;pointer-events:none;transition:opacity .6s;display:flex;gap:10px;align-items:center;white-space:nowrap}
.casita-hint.off{opacity:0}
.casita-loader{position:absolute;inset:0;z-index:6;display:grid;place-items:center;background:radial-gradient(circle at 50% 45%,#fbf0da,#ecd3a8);transition:opacity .7s}
.casita-loader.off{opacity:0;pointer-events:none}
.casita-loader .box{text-align:center;width:min(320px,80%)}
.casita-loader h2{font-size:clamp(26px,4vw,38px);line-height:1.05;margin:0 0 14px;font-weight:800}
.casita-loader .bar{height:12px;border:2px solid #4e2a17;border-radius:999px;overflow:hidden;background:#fbf2df}
.casita-loader .bar i{display:block;height:100%;width:0;background:#e6b443;transition:width .4s}
.casita-loader p{margin:10px 0 0;font-size:15px}
.casita-panel{position:absolute;inset:0;z-index:5;display:grid;place-items:center;background:#3a1d0f55;opacity:0;pointer-events:none;transition:opacity .3s}
.casita-panel.open{opacity:1;pointer-events:auto}
.casita-card{width:min(460px,calc(100% - 32px));background:#fbf2df;border:3px solid #4e2a17;border-radius:28px;padding:26px 26px 22px;text-align:center;box-shadow:0 16px 40px #3a1d0f55;transform:translateY(14px) scale(.97);transition:transform .35s}
.casita-panel.open .casita-card{transform:none}
.casita-card img{width:96px;height:96px}
.casita-card h2{font-size:32px;line-height:1.05;margin:6px 0 8px;font-weight:800}
.casita-card p{font-size:17px;margin:0 0 6px}
.casita-card [hidden]{display:none!important}
.casita-card .action{display:inline-block;margin:10px 0 18px;padding:10px 22px 8px;font-size:17px;font-weight:700;min-height:44px;background:#e6b443}
.casita-card .soon{display:inline-block;margin:10px 0 18px;padding:4px 14px 2px;border-radius:999px;background:#f2d49a;font-weight:600;font-size:15px}
.casita-card .casita-btn{padding:10px 22px 8px;font-size:17px;font-weight:700;min-height:44px}
@media (max-width:760px){.casita-hint{top:70px;font-size:14px}}
@media (prefers-reduced-motion:reduce){.casita *{transition:none!important}}
`;

const ICONS = {
  minus: '<svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  full: '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
};

function iconURL(kind, size = 128) {
  const c = makeCanvas(size, size), ctx = c.getContext('2d');
  drawIcon(ctx, kind, size / 2, size / 2, size / 220);
  return c.toDataURL();
}

export function mountUI(root, corners) {
  if (!document.getElementById('casita-css')) {
    const s = document.createElement('style'); s.id = 'casita-css'; s.textContent = CSS; document.head.appendChild(s);
  }
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; root.appendChild(e); return e; };
  const icons = Object.fromEntries(corners.map((c) => [c.id, iconURL(c.icon)]));

  const loader = el('div', 'casita-loader', `<div class="box"><h2>La casita de las emociones</h2><div class="bar"><i></i></div><p>Preparando la casita…</p></div>`);
  const hint = el('div', 'casita-hint off', '<span aria-hidden="true">↔</span> Arrastra para mirar a tu alrededor');
  const tools = el('div', 'casita-tools', `
    <button class="casita-btn" data-z="out" aria-label="Alejar">${ICONS.minus}</button>
    <button class="casita-btn" data-z="in" aria-label="Acercar">${ICONS.plus}</button>
    <button class="casita-btn" data-fs aria-label="Pantalla completa">${ICONS.full}</button>`);
  const nav = el('nav', 'casita-nav');
  nav.setAttribute('aria-label', 'Rincones de la casita');
  corners.forEach((c) => {
    const b = document.createElement('button');
    b.dataset.id = c.id;
    b.title = c.name;
    b.innerHTML = `<img src="${icons[c.id]}" alt=""><span></span>`;
    const short = c.name.split(' ').pop();
    b.querySelector('span').textContent = short[0].toUpperCase() + short.slice(1);
    nav.appendChild(b);
  });
  const chip = el('div', 'casita-chip');
  const panel = el('div', 'casita-panel', `<div class="casita-card" role="dialog" aria-modal="true" aria-labelledby="casita-ptitle">
     <img alt=""><h2 id="casita-ptitle"></h2><p></p><span class="soon">Actividad en preparación</span><button class="casita-btn action" type="button" data-action></button><br>
     <button class="casita-btn" data-close>Volver a la casita</button></div>`);
  let handlers = {}, lastNav = null, chipFor = null;

  nav.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    // first click turns to the corner; a second click on the same one opens it
    if (lastNav === b.dataset.id) handlers.onOpen?.(b.dataset.id); else handlers.onNav?.(b.dataset.id);
    lastNav = b.dataset.id;
  });
  tools.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.z) handlers.onZoom?.(b.dataset.z === 'in' ? 0.82 : 1.22);
    if ('fs' in b.dataset) handlers.onFullscreen?.();
  });
  let panelCorner = null;
  const close = () => { panel.classList.remove('open'); handlers.onPanelClose?.(); };
  panel.querySelector('[data-action]').addEventListener('click', () => {
    const c = panelCorner; panel.classList.remove('open');
    if (c) handlers.onAction?.(c);
  });
  panel.addEventListener('click', (e) => { if (e.target === panel || e.target.closest('[data-close]')) close(); });
  const onKey = (e) => { if (e.key === 'Escape' && panel.classList.contains('open')) close(); };
  document.addEventListener('keydown', onKey);
  let hintTimer = null;

  return {
    progress(p, msg) { loader.querySelector('i').style.width = `${Math.round(p * 100)}%`; if (msg) loader.querySelector('p').textContent = msg; },
    ready() {
      loader.classList.add('off');
      setTimeout(() => hint.classList.remove('off'), 500);
      hintTimer = setTimeout(() => hint.classList.add('off'), 9000);
    },
    hideHint() { hint.classList.add('off'); clearTimeout(hintTimer); },
    bind(h) { handlers = h; },
    chip(c, xy, a) {
      if (!c || !xy || a < 0.02) { chip.style.opacity = 0; return; }
      if (chipFor !== c.id) { chip.innerHTML = ''; chip.append(c.name); const s = document.createElement('small'); s.textContent = 'Pulsa para entrar'; chip.append(s); chipFor = c.id; }
      const r = root.getBoundingClientRect();
      const x = Math.min(xy[0] - r.left + 16, r.width - chip.offsetWidth - 8), y = Math.max(8, xy[1] - r.top - chip.offsetHeight - 14);
      chip.style.opacity = a;
      chip.style.transform = `translate(${x}px,${y}px) scale(${0.92 + 0.08 * a})`;
    },
    activeNav(c) { for (const b of nav.children) b.classList.toggle('on', !!c && b.dataset.id === c.id); if (!c) lastNav = null; else if (lastNav && lastNav !== c.id) lastNav = null; },
    openPanel(c) {
      panelCorner = c;
      const act = panel.querySelector('[data-action]'), soon = panel.querySelector('.soon');
      act.hidden = !c.action; soon.hidden = !!c.action;
      if (c.action) act.textContent = c.action.label;
      panel.querySelector('img').src = icons[c.id];
      panel.querySelector('h2').textContent = c.name;
      { const p = panel.querySelector('p'); p.textContent = c.blurb || ''; p.hidden = !c.blurb; }
      panel.classList.add('open');
      (c.action ? panel.querySelector('[data-action]') : panel.querySelector('[data-close]')).focus({ preventScroll: true });
    },
    closePanel: close,
    dispose() { document.removeEventListener('keydown', onKey); [loader, hint, tools, nav, chip, panel].forEach((e) => e.remove()); },
  };
}
