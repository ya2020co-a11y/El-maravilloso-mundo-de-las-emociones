// Illustrated 360° panorama renderer: stereographic projection (same optics
// as the original ThingLink tour), Spanish wall lettering drawn at runtime in
// panorama space, and soft hover highlights for the interactive regions.
import * as THREE from 'three';
import { PANO, CORNERS } from './pano-config.js';

const FRAG = /* glsl */`
precision highp float;
uniform sampler2D pano, band, ids;
uniform vec2 res; uniform float f, yaw, pitch;
uniform float glow[5];
uniform vec2 bandRows; // top-based normalised rows covered by the lettering band
varying vec2 vUv;
const float PI = 3.141592653589793;
vec3 dirAt(vec2 p) {
  float r = length(p) / f;
  float th = 2.0 * atan(0.5 * r);
  vec3 fw = vec3(sin(yaw) * cos(pitch), sin(pitch), -cos(yaw) * cos(pitch));
  vec3 rt = normalize(vec3(cos(yaw), 0.0, sin(yaw)));
  vec3 up = cross(rt, fw);
  vec2 n = r > 1e-6 ? p / length(p) : vec2(0.0);
  return fw * cos(th) + (rt * n.x + up * n.y) * sin(th);
}
void main() {
  vec2 p = gl_FragCoord.xy - 0.5 * res;
  vec3 d = dirAt(p);
  float lam = atan(d.x, -d.z), phi = asin(clamp(d.y, -1.0, 1.0));
  vec2 uv = vec2(lam / (2.0 * PI) + 0.5, 0.5 + phi / PI);
  // gradients that stay continuous across the ±180° seam
  vec2 ua = vec2(fract(uv.x + 0.5) - 0.5, uv.y);
  vec2 gx = dFdx(uv), gy = dFdy(uv), ax = dFdx(ua), ay = dFdy(ua);
  if (abs(ax.x) < abs(gx.x)) gx.x = ax.x;
  if (abs(ay.x) < abs(gy.x)) gy.x = ay.x;
  vec4 c = textureGrad(pano, uv, gx, gy);
  float row = 1.0 - uv.y;
  if (row > bandRows.x && row < bandRows.y) {
    float s = 1.0 / (bandRows.y - bandRows.x);
    vec2 buv = vec2(uv.x, 1.0 - (row - bandRows.x) * s);
    vec4 l = textureGrad(band, buv, vec2(gx.x, gx.y * s), vec2(gy.x, gy.y * s));
    c.rgb = mix(c.rgb, l.rgb, l.a);
  }
  vec4 m = texture2D(ids, uv);
  int id = int(floor(m.r * 255.0 / 40.0 + 0.5)) - 1;
  float g = 0.0;
  for (int i = 0; i < 5; i++) if (i == id) g = glow[i];
  g *= m.g;
  c.rgb = mix(c.rgb, c.rgb * 1.16 + vec3(0.055, 0.035, 0.0), g * 0.75);
  gl_FragColor = c;
  #include <colorspace_fragment>
}`;

function loadFont() {
  const ff = new FontFace('Ubuntu Casita', 'url(./assets/fonts/ubuntu-500.woff2)', { weight: '500' });
  return ff.load().then((f) => { document.fonts.add(f); }).catch(() => {});
}

// Fetch with real byte progress, then decode.
async function loadImage(url, onBytes) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`No se pudo cargar ${url}`);
  const total = +res.headers.get('content-length') || 0;
  let blob;
  if (res.body && res.body.getReader) {
    const reader = res.body.getReader(), parts = []; let got = 0;
    for (;;) { const { done, value } = await reader.read(); if (done) break; parts.push(value); got += value.length; onBytes?.(got, total); }
    blob = new Blob(parts, { type: 'image/jpeg' });
  } else blob = await res.blob();
  const img = new Image();
  img.decoding = 'async';
  img.src = URL.createObjectURL(blob);
  await img.decode();
  return img;
}

// Arched lettering on a transparent band, in panorama pixel space.
function drawLabels() {
  const { W, band } = PANO, Hb = band.y1 - band.y0;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = Hb;
  const ctx = cv.getContext('2d');
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  for (const c of CORNERS) {
    const L = c.label;
    let size = 112;
    ctx.font = `500 ${size}px ${PANO.labelFont}`;
    let total = ctx.measureText(c.name).width;
    if (total > L.max) { size = Math.floor(size * L.max / total); ctx.font = `500 ${size}px ${PANO.labelFont}`; total = ctx.measureText(c.name).width; }
    for (const off of [0, -W, W]) {
      const cx = L.x + off, cy = L.y - band.y0 + L.r;
      if (cx + L.max < 0 || cx - L.max > W) continue;
      let acc = 0; const span = total / L.r;
      for (const ch of c.name) {
        const cw = ctx.measureText(ch).width;
        const a = -span / 2 + (acc + cw / 2) / L.r + L.tilt;
        ctx.save();
        ctx.translate(cx + L.r * Math.sin(a), cy - L.r * Math.cos(a));
        ctx.rotate(a);
        ctx.fillStyle = PANO.labelColor;
        ctx.strokeStyle = PANO.labelColor; ctx.lineWidth = size * 0.07; ctx.lineJoin = 'round';
        ctx.strokeText(ch, 0, 0); ctx.fillText(ch, 0, 0);
        ctx.restore();
        acc += cw;
      }
    }
  }
  // soften to the painted look of the original lettering
  const soft = document.createElement('canvas'); soft.width = W; soft.height = Hb;
  const sctx = soft.getContext('2d'); sctx.filter = 'blur(0.7px)'; sctx.drawImage(cv, 0, 0);
  return soft;
}

// Region map: R = corner index 40·(i+1) (slightly grown so the soft edge still
// knows its corner), G = soft highlight strength. `data` keeps the exact shapes for picking.
function drawRegions(S = 4) {
  const { W, H } = PANO, w = W / S, h = H / S;
  const mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const shape = (ctx, c, off) => {
    const a = c.arch, cx = (a.x0 + a.x1) / 2 + off, rx = (a.x1 - a.x0) / 2, L = c.label;
    ctx.beginPath();
    ctx.moveTo((a.x0 + off) / S, a.bottom / S);
    ctx.lineTo((a.x0 + off) / S, a.spring / S);
    ctx.ellipse(cx / S, a.spring / S, rx / S, (a.spring - a.top) / S, 0, Math.PI, 2 * Math.PI);
    ctx.lineTo((a.x1 + off) / S, a.bottom / S);
    ctx.closePath();
    ctx.rect((L.x - L.max / 2 - 40 + off) / S, (L.y - 150) / S, (L.max + 80) / S, (a.top - L.y + 170) / S);
  };
  const paint = (ctx, { grow = 0, blur = 0, green = 255 } = {}) => {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h);
    ctx.filter = blur ? `blur(${blur}px)` : 'none';
    CORNERS.forEach((c, i) => {
      const col = `rgb(${40 * (i + 1)},${green},0)`;
      ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = grow; ctx.lineJoin = 'round';
      for (const off of [0, -W, W]) { shape(ctx, c, off); ctx.fill(); if (grow) ctx.stroke(); }
    });
    ctx.filter = 'none';
  };
  const [exact, ex] = mk(); paint(ex);
  const [grown, gr] = mk(); paint(gr, { grow: 40 });
  const [soft, so] = mk(); paint(so, { blur: 9 });
  const E = ex.getImageData(0, 0, w, h), G = gr.getImageData(0, 0, w, h), O = so.getImageData(0, 0, w, h);
  for (let i = 0; i < O.data.length; i += 4) { O.data[i] = G.data[i]; O.data[i + 2] = 0; O.data[i + 3] = 255; }
  so.putImageData(O, 0, 0);
  void exact; void grown;
  return { canvas: soft, data: E.data, w, h, S };
}

export async function createPanorama(renderer, { onProgress } = {}) {
  const maxTex = renderer.capabilities.maxTextureSize;
  const src = maxTex >= PANO.W ? PANO.src : PANO.srcSmall;
  await Promise.race([loadFont(), new Promise((r) => setTimeout(r, 3000))]);
  const img = await loadImage(src, (got, total) => onProgress?.(got, total));

  const pano = new THREE.Texture(img);
  pano.colorSpace = THREE.SRGBColorSpace;
  pano.generateMipmaps = true; pano.minFilter = THREE.LinearMipmapLinearFilter; pano.magFilter = THREE.LinearFilter;
  pano.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  pano.wrapS = THREE.RepeatWrapping; pano.needsUpdate = true;

  const bandTex = new THREE.CanvasTexture(drawLabels());
  bandTex.colorSpace = THREE.SRGBColorSpace; bandTex.wrapS = THREE.RepeatWrapping;
  bandTex.premultiplyAlpha = false;
  const regions = drawRegions();
  const idTex = new THREE.CanvasTexture(regions.canvas);
  idTex.colorSpace = THREE.NoColorSpace; idTex.magFilter = idTex.minFilter = THREE.NearestFilter;
  idTex.generateMipmaps = false; idTex.wrapS = THREE.RepeatWrapping;

  const uniforms = {
    pano: { value: pano }, band: { value: bandTex }, ids: { value: idTex },
    res: { value: new THREE.Vector2(1, 1) }, f: { value: 500 }, yaw: { value: 0 }, pitch: { value: 0 },
    glow: { value: [0, 0, 0, 0, 0] },
    bandRows: { value: new THREE.Vector2(PANO.band.y0 / PANO.H, PANO.band.y1 / PANO.H) },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms, depthTest: false, depthWrite: false, toneMapped: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: FRAG,
  });
  const scene = new THREE.Scene();
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); quad.frustumCulled = false;
  scene.add(quad);
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  // On landscape screens this equals the ThingLink optics (fov measured on the height);
  // on portrait screens the width also limits it so phones don't see an over-zoomed strip.
  const focal = (wPx, hPx, fovDeg) => Math.min(hPx, 1.3 * wPx) / (4 * Math.tan(THREE.MathUtils.degToRad(fovDeg) / 4));

  return {
    image: img,
    // CSS pixel (relative to the canvas) → corner under it, or null
    pick(x, y, w, h, view) {
      const fpx = focal(w, h, view.fov);
      const px = x - w / 2, py = h / 2 - y;
      const r = Math.hypot(px, py) / fpx, th = 2 * Math.atan(0.5 * r);
      const cy = Math.cos(view.yaw), sy = Math.sin(view.yaw), cp = Math.cos(view.pitch), sp = Math.sin(view.pitch);
      const fw = [sy * cp, sp, -cy * cp], rt = [cy, 0, sy];
      const up = [rt[1] * fw[2] - rt[2] * fw[1], rt[2] * fw[0] - rt[0] * fw[2], rt[0] * fw[1] - rt[1] * fw[0]];
      const n = r > 1e-6 ? [px / Math.hypot(px, py), py / Math.hypot(px, py)] : [0, 0];
      const d = [0, 1, 2].map((k) => fw[k] * Math.cos(th) + (rt[k] * n[0] + up[k] * n[1]) * Math.sin(th));
      const lam = Math.atan2(d[0], -d[2]), phi = Math.asin(Math.max(-1, Math.min(1, d[1])));
      const u = (lam / (2 * Math.PI) + 0.5) * regions.w, v = (0.5 - phi / Math.PI) * regions.h;
      const i = (Math.floor(v) * regions.w + (Math.floor(u) % regions.w)) * 4;
      const id = Math.round(regions.data[i] / 40) - 1;
      return id >= 0 && id < CORNERS.length ? CORNERS[id] : null;
    },
    render(view, glow) {
      const size = renderer.getDrawingBufferSize(new THREE.Vector2());
      uniforms.res.value.copy(size);
      uniforms.f.value = focal(size.x, size.y, view.fov);
      uniforms.yaw.value = view.yaw; uniforms.pitch.value = view.pitch;
      for (let i = 0; i < 5; i++) uniforms.glow.value[i] = glow[i] || 0;
      renderer.setRenderTarget(null);
      renderer.render(scene, cam);
    },
    dispose() { pano.dispose(); bandTex.dispose(); idTex.dispose(); mat.dispose(); },
  };
}
