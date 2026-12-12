// Estantería de cuentos (Rincón de los cuentos): the illustrated bookshelf as a
// full-screen view. Each cover is a real button; books without resources yet are
// shown in grey and announced as "Próximamente".

// Cover rectangles in pixels of assets/estanteria.jpg (1502×1004).
export const SHELF = { src: './assets/estanteria.jpg', W: 1502, H: 1004 };
export const BOOKS = [
  { id: 'monstruo-colores', title: 'El monstruo de los colores', available: true, rect: [226, 190, 496, 448],
    url: 'https://www.youtube.com/watch?v=gANs28kUv-U', cta: 'Ver el cuento' },
  { id: 'asi-es-mi-corazon', title: 'Así es mi corazón', available: false, rect: [503, 175, 752, 448] },
  { id: 'emociones-nacho', title: 'Las emociones de Nacho', available: false, rect: [766, 177, 1038, 448] },
  { id: 'cuando-estoy-enfadado', title: 'Cuando estoy enfadado', available: false, rect: [1053, 182, 1302, 448] },
  { id: 'tengo-un-volcan', title: 'Tengo un volcán', available: false, rect: [287, 505, 580, 802] },
  { id: 'como-te-sientes', title: '¿Cómo te sientes?', available: false, rect: [603, 505, 905, 802] },
  { id: 'mama-truenos', title: 'A veces mamá tiene truenos en la cabeza', available: false, rect: [928, 505, 1268, 802] },
];

const CSS = () => `
.casita-shelf{position:absolute;inset:0;z-index:7;display:flex;flex-direction:column;background:#f4e7d1;opacity:0;pointer-events:none;transition:opacity .35s}
.casita-shelf.open{opacity:1;pointer-events:auto}
.casita-shelf header{display:flex;align-items:center;gap:12px;padding:12px 16px;flex:none}
.casita-shelf header h2{margin:0;font-size:clamp(22px,3.2vw,32px);line-height:1.05;font-weight:800;flex:1;text-align:center;padding-right:120px}
.casita-shelf .back{padding:9px 16px 7px;font-size:16px;font-weight:700;min-height:44px;white-space:nowrap}
.casita-shelf .stage{flex:1;min-height:0;display:grid;place-items:center;padding:0 12px 12px}
.casita-shelf .art{position:relative;aspect-ratio:1502/1004;width:min(100%,calc((100dvh - 90px) * 1.496));max-height:100%;border-radius:18px;overflow:hidden;box-shadow:0 10px 30px #4e2a1730;background:url(${SHELF.src}) center/100% 100% no-repeat}
.casita-shelf .book{position:absolute;padding:0;border:0;border-radius:6px;background:transparent;cursor:pointer;font:inherit;color:#4e2a17}
.casita-shelf .book.on{transition:transform .2s,box-shadow .2s}
.casita-shelf .book.on:hover,.casita-shelf .book.on:focus-visible{transform:translateY(-6px) rotate(-1deg);box-shadow:0 0 0 4px #e6b443,0 14px 26px #4e2a1740;background:url(${SHELF.src}) no-repeat}
.casita-shelf .book:focus-visible{outline:3px solid #e6b443;outline-offset:3px}
.casita-shelf .book.off{cursor:default;background-image:url(${SHELF.src});background-repeat:no-repeat;filter:grayscale(1) brightness(1.06) contrast(.82)}
.casita-shelf .book.off::after{content:"";position:absolute;inset:0;background:#f7f2ea73;border-radius:6px}
.casita-shelf .tag{position:absolute;left:50%;transform:translateX(-50%);z-index:1;white-space:nowrap;border-radius:999px;font-weight:700;line-height:1.15;text-align:center;pointer-events:none}
.casita-shelf .book.off .tag{bottom:8%;background:#4e2a17e6;color:#fbf2df;padding:5px 12px 4px;font-size:clamp(10px,1.2vw,14px)}
.casita-shelf .book.off .tag small{display:block;font-weight:500;font-size:.85em;opacity:.9}
.casita-shelf .book.on .tag{top:-10%;background:#e6b443;color:#4e2a17;border:2px solid #4e2a17;padding:3px 12px 2px;font-size:clamp(11px,1.3vw,15px)}
.casita-shelf .toast{position:absolute;left:50%;bottom:22px;transform:translate(-50%,20px);background:#4e2a17;color:#fbf2df;border-radius:16px;padding:10px 18px 8px;font-size:16px;font-weight:600;opacity:0;transition:.3s;pointer-events:none;max-width:calc(100% - 32px);text-align:center}
.casita-shelf .toast.show{opacity:1;transform:translate(-50%,0)}
.casita-shelf .sheet{position:absolute;inset:0;display:grid;place-items:center;background:#3a1d0f55;opacity:0;pointer-events:none;transition:opacity .3s}
.casita-shelf .sheet.open{opacity:1;pointer-events:auto}
.casita-shelf .watch{display:inline-flex;align-items:center;gap:8px;margin:6px 0 14px;padding:11px 24px 9px;font-size:18px;font-weight:800;min-height:48px;background:#e6b443;text-decoration:none;color:#4e2a17}
.casita-shelf .watch[hidden]{display:none}
.casita-shelf .sheet .casita-card .cover{width:150px;aspect-ratio:270/258;margin:0 auto 6px;border-radius:8px;box-shadow:0 6px 16px #4e2a1740;background:url(${SHELF.src}) no-repeat}
@media (max-width:640px){.casita-shelf .book .tag{font-size:9px!important;padding:2px 7px 1px!important}.casita-shelf .book.off .tag small{display:none}.casita-shelf header h2{padding-right:0;text-align:right}.casita-shelf .back{padding:8px 12px 6px;font-size:14px}}
@media (prefers-reduced-motion:reduce){.casita-shelf *,.casita-shelf{transition:none!important}}
`;

// background-size/position so a box shows exactly its part of the shelf image
function crop(rect) {
  const [x0, y0, x1, y1] = rect, w = (x1 - x0) / SHELF.W, h = (y1 - y0) / SHELF.H;
  const x = x0 / SHELF.W, y = y0 / SHELF.H;
  return { left: `${x * 100}%`, top: `${y * 100}%`, width: `${w * 100}%`, height: `${h * 100}%`,
    backgroundSize: `${100 / w}% ${100 / h}%`, backgroundPosition: `${(x / (1 - w)) * 100}% ${(y / (1 - h)) * 100}%` };
}

export function mountShelf(root, { onBook, onClose } = {}) {
  if (!document.getElementById('casita-shelf-css')) {
    const s = document.createElement('style'); s.id = 'casita-shelf-css'; s.textContent = CSS(); document.head.appendChild(s);
  }
  const el = document.createElement('section');
  el.className = 'casita-shelf';
  el.setAttribute('aria-label', 'Estantería de cuentos');
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `
    <header><button class="casita-btn back" type="button">← Volver a la casita</button><h2>Elige un cuento</h2></header>
    <div class="stage"><div class="art" role="group" aria-label="Cuentos de la estantería"></div></div>
    <div class="toast" role="status" aria-live="polite"></div>
    <div class="sheet"><div class="casita-card" role="dialog" aria-modal="true" aria-labelledby="casita-btitle">
      <div class="cover" aria-hidden="true"></div><h2 id="casita-btitle"></h2>
      <p data-msg></p>
      <a class="casita-btn watch" data-watch target="_blank" rel="noopener noreferrer"></a><br>
      <button class="casita-btn" type="button" data-sheet-close>Volver a la estantería</button></div></div>`;
  root.appendChild(el);
  const art = el.querySelector('.art'), toast = el.querySelector('.toast'), sheet = el.querySelector('.sheet');
  let toastT = null;

  for (const b of BOOKS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `book ${b.available ? 'on' : 'off'}`;
    Object.assign(btn.style, crop(b.rect));
    const tag = document.createElement('span'); tag.className = 'tag';
    if (b.available) {
      tag.textContent = '¡Disponible!';
      btn.setAttribute('aria-label', `${b.title}. Disponible. Abrir el cuento.`);
    } else {
      tag.append('Próximamente');
      const sm = document.createElement('small'); sm.textContent = 'en la estantería'; tag.append(sm);
      btn.setAttribute('aria-label', `${b.title}. Próximamente en la estantería.`);
      btn.setAttribute('aria-disabled', 'true');
    }
    btn.append(tag);
    btn.addEventListener('click', () => {
      if (!b.available) {
        toast.textContent = `«${b.title}» todavía no está disponible. ¡Pronto llegará a la estantería!`;
        toast.classList.add('show'); clearTimeout(toastT);
        toastT = setTimeout(() => toast.classList.remove('show'), 2800);
        return;
      }
      root.dispatchEvent(new CustomEvent('casita:book', { detail: b }));
      if (onBook?.(b) === false) return;
      openSheet(b);
    });
    art.appendChild(btn);
  }

  function openSheet(b) {
    const cv = sheet.querySelector('.cover'), c = crop(b.rect);
    cv.style.backgroundSize = c.backgroundSize; cv.style.backgroundPosition = c.backgroundPosition;
    sheet.querySelector('h2').textContent = b.title;
    const watch = sheet.querySelector('[data-watch]'), msg = sheet.querySelector('[data-msg]');
    if (b.url) {
      watch.hidden = false; watch.href = b.url;
      watch.textContent = `▶ ${b.cta || 'Ver el cuento'}`;
      watch.setAttribute('aria-label', `${b.cta || 'Ver el cuento'}: ${b.title} (se abre YouTube en una pestaña nueva)`);
      msg.textContent = 'Mira y escucha el cuento en YouTube.';
    } else {
      watch.hidden = true; watch.removeAttribute('href');
      msg.textContent = 'Aquí se abrirán las actividades y los recursos de este cuento.';
    }
    toast.classList.remove('show');
    sheet.classList.add('open');
    (b.url ? sheet.querySelector('[data-watch]') : sheet.querySelector('[data-sheet-close]')).focus({ preventScroll: true });
  }
  const closeSheet = () => sheet.classList.remove('open');
  sheet.addEventListener('click', (e) => { if (e.target === sheet || e.target.closest('[data-sheet-close]')) closeSheet(); });

  const api = {
    get isOpen() { return el.classList.contains('open'); },
    open() {
      el.classList.add('open'); el.setAttribute('aria-hidden', 'false');
      el.querySelector('.book.on')?.focus({ preventScroll: true });
    },
    close() {
      closeSheet(); toast.classList.remove('show');
      el.classList.remove('open'); el.setAttribute('aria-hidden', 'true');
      onClose?.();
    },
    dispose() { document.removeEventListener('keydown', onKey); el.remove(); },
  };
  el.querySelector('.back').addEventListener('click', () => api.close());
  const onKey = (e) => {
    if (e.key !== 'Escape' || !api.isOpen) return;
    if (sheet.classList.contains('open')) closeSheet(); else api.close();
  };
  document.addEventListener('keydown', onKey);
  return api;
}
