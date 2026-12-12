// Fixed-viewpoint panorama controls: drag / touch to look, wheel / pinch to
// zoom, inertia and damping, keyboard arrows, animated "look at".
import * as THREE from 'three';

export class PanoControls {
  constructor(camera, dom, { yaw = 0, pitch = 0, fov = 72, minFov = 38, maxFov = 88, minPitch = -82, maxPitch = 86 } = {}) {
    Object.assign(this, { camera, dom, minFov, maxFov });
    this.minPitch = THREE.MathUtils.degToRad(minPitch);
    this.maxPitch = THREE.MathUtils.degToRad(maxPitch);
    this.yaw = this.tYaw = yaw; this.pitch = this.tPitch = pitch;
    this.fov = this.tFov = fov;
    this.vYaw = 0; this.vPitch = 0;
    this.pointers = new Map();
    this.dragging = false; this.moved = 0; this.anim = null;
    this.listeners = [];
    const on = (el, ev, fn, o) => { el.addEventListener(ev, fn, o); this.listeners.push([el, ev, fn, o]); };
    on(dom, 'pointerdown', (e) => this.down(e));
    on(window, 'pointermove', (e) => this.move(e));
    on(window, 'pointerup', (e) => this.up(e));
    on(window, 'pointercancel', (e) => this.up(e));
    on(dom, 'wheel', (e) => { e.preventDefault(); this.zoomBy(Math.exp(e.deltaY * 0.0012)); }, { passive: false });
    on(dom, 'keydown', (e) => this.key(e));
    dom.style.touchAction = 'none';
  }
  get radPerPx() { return THREE.MathUtils.degToRad(this.fov) / Math.max(1, this.dom.clientHeight); }
  down(e) {
    if (e.button !== undefined && e.button > 0) return;
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try { this.dom.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    this.dragging = true; this.moved = 0; this.anim = null;
    this.vYaw = this.vPitch = 0;
    this.lastT = performance.now();
    if (this.pointers.size === 2) this.pinch0 = { d: this.pinchDist(), fov: this.tFov };
    this.onInteract?.();
  }
  pinchDist() { const [a, b] = [...this.pointers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); }
  move(e) {
    const p = this.pointers.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY;
    if (this.pointers.size === 2 && this.pinch0) {
      const d = this.pinchDist();
      this.tFov = THREE.MathUtils.clamp(this.pinch0.fov * this.pinch0.d / Math.max(1, d), this.minFov, this.maxFov);
      return;
    }
    this.moved += Math.abs(dx) + Math.abs(dy);
    const k = this.radPerPx;
    this.tYaw -= dx * k; this.tPitch += dy * k;
    this.clampPitch();
    const now = performance.now(), dt = Math.max(1, now - this.lastT) / 1000;
    this.lastT = now;
    this.vYaw = THREE.MathUtils.lerp(this.vYaw, (-dx * k) / dt, 0.5);
    this.vPitch = THREE.MathUtils.lerp(this.vPitch, (dy * k) / dt, 0.5);
  }
  up(e) {
    if (!this.pointers.has(e.pointerId)) return;
    this.pointers.delete(e.pointerId);
    if (this.pointers.size < 2) this.pinch0 = null;
    if (this.pointers.size === 0) {
      this.dragging = false;
      if (performance.now() - this.lastT > 80) this.vYaw = this.vPitch = 0;
    }
  }
  key(e) {
    const step = 0.18;
    if (e.key === 'ArrowLeft') this.tYaw -= step;
    else if (e.key === 'ArrowRight') this.tYaw += step;
    else if (e.key === 'ArrowUp') this.tPitch += step;
    else if (e.key === 'ArrowDown') this.tPitch -= step;
    else if (e.key === '+' || e.key === '=') this.zoomBy(0.88);
    else if (e.key === '-') this.zoomBy(1.12);
    else return;
    e.preventDefault(); this.anim = null; this.clampPitch(); this.onInteract?.();
  }
  zoomBy(f) { this.tFov = THREE.MathUtils.clamp(this.tFov * f, this.minFov, this.maxFov); }
  clampPitch() { this.tPitch = THREE.MathUtils.clamp(this.tPitch, this.minPitch, this.maxPitch); }
  lookAt(yaw, pitch = -0.05, dur = 1.1) {
    // shortest way round
    let d = ((yaw - this.tYaw) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI;
    this.anim = { y0: this.tYaw, y1: this.tYaw + d, p0: this.tPitch, p1: pitch, t: 0, dur };
    this.vYaw = this.vPitch = 0;
  }
  update(dt) {
    if (this.anim) {
      const a = this.anim; a.t = Math.min(1, a.t + dt / a.dur);
      const s = a.t < 0.5 ? 4 * a.t ** 3 : 1 - (-2 * a.t + 2) ** 3 / 2;
      this.tYaw = a.y0 + (a.y1 - a.y0) * s; this.tPitch = a.p0 + (a.p1 - a.p0) * s;
      if (a.t >= 1) this.anim = null;
    } else if (!this.dragging) {
      this.tYaw += this.vYaw * dt; this.tPitch += this.vPitch * dt;
      const decay = Math.exp(-dt * 4.5);
      this.vYaw *= decay; this.vPitch *= decay;
      this.clampPitch();
    }
    const k = 1 - Math.exp(-dt * 14);
    this.yaw += (this.tYaw - this.yaw) * k;
    this.pitch += (this.tPitch - this.pitch) * k;
    this.fov += (this.tFov - this.fov) * (1 - Math.exp(-dt * 10));
    const c = this.camera;
    c.rotation.order = 'YXZ';
    c.rotation.y = -this.yaw; c.rotation.x = this.pitch;
    if (Math.abs(c.fov - this.fov) > 1e-4) { c.fov = this.fov; c.updateProjectionMatrix(); }
  }
  dispose() { this.listeners.forEach(([el, ev, fn, o]) => el.removeEventListener(ev, fn, o)); }
}
