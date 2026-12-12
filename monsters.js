/* Monster proximity interactions: local crayon particles + soft Web Audio sounds.
   No dependencies. All particles live inside clipped per-monster layers. */
(() => {
  'use strict';

  const COOLDOWN = 3000;      // minimum time between two triggers of the same monster
  const REARM_AFTER_LEAVE = 500; // pointer must have been outside this long before re-triggering
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const rand = (a, b) => a + Math.random() * (b - a);

  /* ---------- particle recipes (positions in % of the layer, sizes in cqw) ---------- */
  // Each recipe returns a list of particle specs. Times are chosen so that delay + duration
  // never exceeds the effect's total duration.
  const RECIPES = {
    hero: {
      total: 3000,
      particles: () => Array.from({ length: 10 }, (_, i) => ({
        shape: 'heart', ar: 22 / 24,
        x: 27 + rand(-10, 10), y: 84 + rand(-8, 4),
        size: rand(6, 9.5), dx: rand(-9, 9), dy: -rand(40, 60),
        r0: rand(-22, 22), r1: rand(-30, 30),
        delay: i * 115 + rand(0, 70), dur: rand(1500, 1700)
      }))
    },
    alegria: {
      total: 1300,
      particles: () => [-52, -18, 18, 52].map((deg, i) => ({
        shape: 'ray', cls: 'fx-ray', anim: 'fx-ray', ar: 4,
        x: 52 + Math.sin(deg * Math.PI / 180) * 26, y: 30 - Math.cos(deg * Math.PI / 180) * 16,
        size: 4.2, r0: deg, delay: i * 60, dur: 1050
      }))
    },
    tristeza: {
      total: 2000,
      particles: () => [[71, 38], [81, 47], [63, 33]].map(([x, y], i) => ({
        shape: 'drop', ar: 22 / 16, x, y, size: 7,
        dx: rand(-0.5, 0.5), dy: 12, delay: i * 320, dur: 1300
      }))
    },
    rabia: {
      total: 1100,
      particles: () => [[24, 26, -12], [74, 15, 10], [83, 32, 16]].map(([x, y, r], i) => ({
        shape: 'bolt', anim: 'fx-flash', ar: 28 / 18, x, y, size: 11, r0: r,
        delay: i * 110, dur: 860
      }))
    },
    miedo: {
      total: 1400,
      particles: () => [[13, 42], [18, 56], [80, 40], [85, 54]].map(([x, y], i) => ({
        shape: 'shiver', anim: 'fx-shiver', ar: 28 / 12, x, y, size: 5.5,
        delay: i * 70, dur: 1150
      }))
    },
    calma: {
      total: 3000,
      particles: () => [[17, 46, 1], [82, 30, -1], [77, 60, -1]].map(([x, y, s], i) => ({
        shape: 'leaf', ar: 18 / 26, x, y, size: 13,
        dx: s * rand(4, 7), dy: rand(4, 8), r0: s * -20, r1: s * 15,
        delay: i * 220, dur: 2500
      }))
    },
    amor: {
      total: 2000,
      particles: () => Array.from({ length: 4 }, (_, i) => ({
        shape: 'heart', ar: 22 / 24,
        x: 38 + rand(-9, 9), y: 74 + rand(-4, 2),
        size: rand(8, 11), dx: rand(-5, 5), dy: -rand(22, 30),
        r0: rand(-18, 18), r1: rand(-24, 24),
        delay: i * 140 + rand(0, 60), dur: 1400
      }))
    }
  };

  /* ---------- sound: soft synthesized tones, one monster sound at a time ---------- */
  const sound = {
    ctx: null, master: null, current: null, enabled: false,

    async enable() {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        if (!this.ctx) {
          this.ctx = new AC();
          this.master = this.ctx.createGain();
          this.master.gain.value = 0;
          // a gentle low-pass keeps every voice warm and free of harsh highs
          const tone = this.ctx.createBiquadFilter();
          tone.type = 'lowpass'; tone.frequency.value = 6500;
          this.master.connect(tone).connect(this.ctx.destination);
        }
        if (this.ctx.state === 'suspended') await this.ctx.resume();
        this.master.gain.cancelScheduledValues(this.ctx.currentTime);
        this.master.gain.setTargetAtTime(0.55, this.ctx.currentTime, 0.03);
        this.enabled = true;
        return true;
      } catch (err) {
        this.enabled = false;
        return false;
      }
    },

    disable() {
      this.enabled = false;
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(t);
      this.master.gain.setTargetAtTime(0, t, 0.015);
      this.stopCurrent(0.04);
    },

    stopCurrent(fade = 0.15) {
      const cur = this.current;
      if (!cur || !this.ctx) return;
      this.current = null;
      const t = this.ctx.currentTime;
      try {
        cur.bus.gain.cancelScheduledValues(t);
        cur.bus.gain.setValueAtTime(cur.bus.gain.value, t);
        cur.bus.gain.linearRampToValueAtTime(0, t + fade);
      } catch (e) { /* ignore */ }
      clearTimeout(cur.timer);
      setTimeout(() => cur.dispose(), (fade + 0.05) * 1000);
    },

    play(name) {
      if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
      const voice = VOICES[name];
      if (!voice) return;
      try {
        this.stopCurrent(0.15);
        const ctx = this.ctx, t0 = ctx.currentTime + 0.02;
        const bus = ctx.createGain();
        bus.gain.value = voice.level;
        bus.connect(this.master);
        const nodes = [];
        const length = voice.build(ctx, bus, t0, nodes);
        const entry = {
          bus,
          dispose() {
            nodes.forEach(n => { try { n.stop && n.stop(); } catch (e) {} try { n.disconnect(); } catch (e) {} });
            try { bus.disconnect(); } catch (e) {}
          }
        };
        entry.timer = setTimeout(() => {
          if (this.current === entry) this.current = null;
          entry.dispose();
        }, (length + 0.3) * 1000);
        this.current = entry;
      } catch (err) { /* audio failure must never break the page */ }
    }
  };

  // A soft pitched note: sine/triangle partials with a gentle attack and exponential decay.
  function note(ctx, out, nodes, t, freq, { dur = 1, vol = 0.3, type = 'sine', partials = [[1, 1]], attack = 0.012, cutoff } = {}) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let dest = g;
    if (cutoff) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = cutoff;
      g.connect(f); f.connect(out); nodes.push(f);
    } else {
      g.connect(out);
    }
    partials.forEach(([mult, amp]) => {
      const o = ctx.createOscillator();
      const pg = ctx.createGain();
      o.type = type; o.frequency.value = freq * mult; pg.gain.value = amp;
      o.connect(pg).connect(dest);
      o.start(t); o.stop(t + dur + 0.05);
      nodes.push(o, pg);
    });
    nodes.push(g);
  }

  function noiseBurst(ctx, out, nodes, t, { dur = 0.2, vol = 0.1, freq = 800, q = 0.8, attack = 0.005 } = {}) {
    const len = Math.ceil(ctx.sampleRate * (dur + 0.05));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(out);
    src.start(t); src.stop(t + dur + 0.05);
    nodes.push(src, f, g);
    return f;
  }

  const hz = m => 440 * Math.pow(2, (m - 69) / 12); // MIDI note -> Hz
  const GLOCK = [[1, 1], [2.76, 0.18], [5.4, 0.05]];
  const HARP = [[1, 1], [2, 0.32], [3, 0.12]];

  const VOICES = {
    // warm harp chord, gently arpeggiated (C major add9)
    hero: { level: 0.85, build(ctx, out, t, n) {
      [60, 64, 67, 72, 74].forEach((m, i) => note(ctx, out, n, t + i * 0.09, hz(m), { dur: 1.9, vol: 0.16, type: 'triangle', partials: HARP, cutoff: 2600 }));
      return 2.4;
    } },
    // bright rising glockenspiel
    alegria: { level: 0.75, build(ctx, out, t, n) {
      [79, 83, 86, 91].forEach((m, i) => note(ctx, out, n, t + i * 0.11, hz(m), { dur: 0.75, vol: 0.13, partials: GLOCK }));
      return 1.2;
    } },
    // three slow, soft piano-like notes, descending
    tristeza: { level: 0.7, build(ctx, out, t, n) {
      [69, 65, 62].forEach((m, i) => note(ctx, out, n, t + i * 0.5, hz(m), { dur: 1.3, vol: 0.17, type: 'triangle', partials: [[1, 1], [2, 0.2]], attack: 0.02, cutoff: 1500 }));
      return 2.3;
    } },
    // soft wooden drum: two low, short taps
    rabia: { level: 0.8, build(ctx, out, t, n) {
      [0, 0.22].forEach((d, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(170 - i * 20, t + d);
        o.frequency.exponentialRampToValueAtTime(85, t + d + 0.18);
        g.gain.setValueAtTime(0.0001, t + d);
        g.gain.linearRampToValueAtTime(0.32, t + d + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.26);
        o.connect(g).connect(out); o.start(t + d); o.stop(t + d + 0.3);
        n.push(o, g);
        noiseBurst(ctx, out, n, t + d, { dur: 0.06, vol: 0.05, freq: 1200, q: 1.5 });
      });
      return 0.6;
    } },
    // quiet xylophone tremolo
    miedo: { level: 0.5, build(ctx, out, t, n) {
      for (let i = 0; i < 6; i++) note(ctx, out, n, t + i * 0.075, hz(i % 2 ? 75 : 76), { dur: 0.3, vol: 0.1, partials: [[1, 1], [3.9, 0.12]], attack: 0.004 });
      return 0.9;
    } },
    // airy wind chime over a faint breeze
    calma: { level: 0.6, build(ctx, out, t, n) {
      const breeze = noiseBurst(ctx, out, n, t, { dur: 2.4, vol: 0.035, freq: 700, q: 0.6, attack: 0.9 });
      breeze.frequency.setValueAtTime(500, t);
      breeze.frequency.linearRampToValueAtTime(900, t + 1.4);
      [84, 88, 91, 86].forEach((m, i) => note(ctx, out, n, t + 0.15 + i * rand(0.28, 0.4), hz(m), { dur: 1.4, vol: 0.06, partials: [[1, 1], [2.32, 0.15]] }));
      return 2.6;
    } },
    // warm harp/glock trio
    amor: { level: 0.75, build(ctx, out, t, n) {
      [67, 71, 74].forEach((m, i) => note(ctx, out, n, t + i * 0.16, hz(m), { dur: 1.4, vol: 0.15, type: 'triangle', partials: HARP, cutoff: 2800 }));
      return 1.8;
    } }
  };

  /* ---------- monsters ---------- */
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const monsters = [...document.querySelectorAll('.monster-zone')].map(zone => {
    const host = zone.closest('.emotion') || zone.closest('.hero-art');
    return {
      name: zone.dataset.monster,
      zone,
      host,
      layer: host.querySelector('.fx-layer'),
      inside: false,
      leftAt: -Infinity,
      lastTrigger: -Infinity,
      running: null // { timers: [], nodes: [] }
    };
  });

  function makeParticle(spec) {
    const el = document.createElement('span');
    el.className = 'fx-p' + (spec.cls ? ' ' + spec.cls : '');
    const s = el.style;
    s.setProperty('--px', spec.x + '%');
    s.setProperty('--py', spec.y + '%');
    s.setProperty('--size', spec.size);
    s.setProperty('--ar', spec.ar || 1);
    s.setProperty('--dx', spec.dx || 0);
    s.setProperty('--dy', spec.dy || 0);
    s.setProperty('--r0', (spec.r0 || 0) + 'deg');
    s.setProperty('--r1', (spec.r1 ?? spec.r0 ?? 0) + 'deg');
    s.setProperty('--delay', Math.round(spec.delay || 0) + 'ms');
    s.setProperty('--dur', Math.round(spec.dur) + 'ms');
    if (spec.anim) s.setProperty('--anim', spec.anim);
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    const use = document.createElementNS(SVG_NS, 'use');
    use.setAttribute('href', '#fx-' + spec.shape);
    svg.appendChild(use);
    el.appendChild(svg);
    return el;
  }

  function clearRun(m) {
    if (!m.running) return;
    m.running.timers.forEach(clearTimeout);
    m.running.nodes.forEach(node => node.remove());
    m.running = null;
    const body = m.host.querySelector('.monster-body');
    if (body) body.classList.remove('play-' + m.name);
  }

  function trigger(m, now = performance.now()) {
    if (now - m.lastTrigger < COOLDOWN) return;
    m.lastTrigger = now;
    clearRun(m);
    const recipe = RECIPES[m.name];
    const run = { timers: [], nodes: [] };
    m.running = run;

    // Body motion: the cut-out monster sprite inside its own wrapper (.monster-body).
    const body = m.host.querySelector('.monster-body');
    if (body && !reducedMotion.matches) {
      body.classList.remove('play-' + m.name);
      void body.offsetWidth;
      body.classList.add('play-' + m.name);
    }

    const frag = document.createDocumentFragment();
    recipe.particles().forEach(spec => {
      const el = makeParticle(spec);
      run.nodes.push(el);
      frag.appendChild(el);
    });
    m.layer.appendChild(frag);

    // Hard stop: every temporary particle is gone at the recipe's total time.
    run.timers.push(setTimeout(() => { if (m.running === run) clearRun(m); }, recipe.total));

    sound.play(m.name);
  }

  /* ---------- proximity detection ---------- */
  const margin = () => Math.min(40, Math.max(24, window.innerWidth * 0.025));
  let lastPointer = null;
  let rafPending = false;

  function hitTest(x, y) {
    const pad = margin();
    let best = null, bestDist = Infinity;
    for (const m of monsters) {
      const r = m.zone.getBoundingClientRect();
      if (!r.width) continue;
      if (x < r.left - pad || x > r.right + pad || y < r.top - pad || y > r.bottom + pad) continue;
      // inside the expanded zone; prefer the closest monster where two zones overlap
      const dx = Math.max(r.left - x, 0, x - r.right);
      const dy = Math.max(r.top - y, 0, y - r.bottom);
      const d = Math.hypot(dx, dy) + Math.hypot(x - (r.left + r.right) / 2, y - (r.top + r.bottom) / 2) * 0.001;
      if (d < bestDist) { bestDist = d; best = m; }
    }
    return best;
  }

  function update() {
    rafPending = false;
    if (!lastPointer) return;
    const now = performance.now();
    const hit = hitTest(lastPointer.x, lastPointer.y);
    for (const m of monsters) {
      const isIn = m === hit;
      if (isIn && !m.inside) {
        m.inside = true;
        if (now - m.leftAt >= REARM_AFTER_LEAVE) trigger(m, now);
      } else if (!isIn && m.inside) {
        m.inside = false;
        m.leftAt = now;
      }
    }
  }

  function schedule() {
    if (!rafPending) { rafPending = true; requestAnimationFrame(update); }
  }

  function onPointerMove(e) {
    if (e.pointerType === 'touch') return; // touch is handled by taps
    lastPointer = { x: e.clientX, y: e.clientY };
    schedule();
  }

  function onPointerLeaveWindow() {
    lastPointer = null;
    const now = performance.now();
    monsters.forEach(m => { if (m.inside) { m.inside = false; m.leftAt = now; } });
  }

  // Touch: a tap near a monster plays its feedback; the tap itself is never blocked,
  // so the card's or button's own click still happens.
  function onPointerDown(e) {
    if (e.pointerType !== 'touch') return;
    const m = hitTest(e.clientX, e.clientY);
    if (m) trigger(m);
  }

  // Keyboard: focusing a monster's control plays its visual feedback.
  function onFocusIn(e) {
    const target = e.target;
    if (!(target instanceof Element) || !target.matches(':focus-visible')) return;
    const m = monsters.find(mon => mon.host.contains(target) && (target === mon.zone || target.classList.contains('emotion')));
    if (m) trigger(m);
  }

  const heroMonster = monsters.find(m => m.name === 'hero');
  if (heroMonster) heroMonster.zone.addEventListener('click', () => trigger(heroMonster));

  document.addEventListener('pointermove', onPointerMove, { passive: true });
  document.addEventListener('pointerdown', onPointerDown, { passive: true });
  document.documentElement.addEventListener('pointerleave', onPointerLeaveWindow);
  document.addEventListener('focusin', onFocusIn);
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });

  /* ---------- sound toggle ---------- */
  const toggle = document.querySelector('.sound-toggle');
  const toggleText = toggle && toggle.querySelector('.sound-text');
  function setToggle(on) {
    if (!toggle) return;
    toggle.setAttribute('aria-pressed', String(on));
    toggleText.textContent = on ? 'Desactivar sonido' : 'Activar sonido';
  }
  if (toggle) {
    toggle.addEventListener('click', async () => {
      if (sound.enabled) { sound.disable(); setToggle(false); return; }
      const ok = await sound.enable();
      setToggle(ok);
    });
  }

  /* ---------- cleanup ---------- */
  function teardownEffects() {
    monsters.forEach(clearRun);
    sound.stopCurrent(0.05);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) teardownEffects(); });
  window.addEventListener('pagehide', () => {
    teardownEffects();
    if (sound.ctx) sound.ctx.close().catch(() => {});
    sound.ctx = null; sound.enabled = false; setToggle(false);
  });

  // Exposed for automated checks only.
  window.__monsterFx = { monsters, sound, trigger, RECIPES };
})();
