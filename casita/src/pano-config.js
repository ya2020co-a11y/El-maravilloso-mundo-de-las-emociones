// Panorama + interactive regions for La casita de las emociones.
// All coordinates are pixels in the 6144×3072 equirectangular panorama
// (x: 0 = yaw -180°, centre = yaw 0; y: 0 = straight up).

export const PANO = {
  W: 6144, H: 3072,
  src: './assets/casita-360.jpg',      // 6144×3072, reconstructed from the original ThingLink views
  srcSmall: './assets/casita-360-4k.jpg', // fallback for GPUs with a 4096 px texture limit
  // Viewer optics measured from the reference captures: stereographic projection,
  // focal = 0.6045 × viewport height  ⇔  vertical field of view of 90°.
  fov: 90, minFov: 48, maxFov: 112,
  startYaw: 0, startPitch: 0,          // same opening view as the ThingLink tour
  labelFont: '"Ubuntu Casita", "Ubuntu", "Trebuchet MS", sans-serif',
  labelColor: '#6b2c16',
  band: { y0: 760, y1: 1260 },        // rows where the wall lettering lives
};

// Corner order and Spanish names follow the project brief. `arch` = doorway
// (x0, x1, top of the moulding, spring line, floor), `label` = lettering on the
// wall above it (centre x, baseline y at the centre, arc radius, max width).
export const CORNERS = [
  { id: 'cuentos', name: 'Rincón de los cuentos', icon: 'book',
    blurb: 'Leer, escuchar y contar historias en buena compañía.',
    action: { label: 'Elegir un cuento', view: 'estanteria' },
    arch: { x0: 4580, x1: 5491, top: 990, spring: 1380, bottom: 2200 },
    label: { x: 5036, y: 952, r: 1150, max: 860, tilt: 0 } },
  { id: 'colores', name: 'Rincón de los colores', icon: 'brush',
    blurb: 'Pintar, dibujar y crear con las manos.',
    action: { label: '¿Cómo me siento hoy?', view: 'emociones' },
    arch: { x0: 5669, x1: 6475, top: 1095, spring: 1450, bottom: 2030 },
    label: { x: 6085, y: 1078, r: 2600, max: 820, tilt: 0 } },
  { id: 'teatro', name: 'Rincón de las palabras', icon: 'bubbles',
    blurb: 'Poner nombre a lo que sentimos y hablar de ello en familia.',
    action: { label: 'Palabras que sienten', view: 'palabras' },
    arch: { x0: 532, x1: 1637, top: 1160, spring: 1520, bottom: 2040 },
    label: { x: 1088, y: 1140, r: 2400, max: 760, tilt: 0 } },
  { id: 'movimiento', name: 'Rincón de la calma', icon: 'note',
    blurb: 'Bailar, saltar y hacer música con el cuerpo.',
    action: { label: 'Pequeñas herramientas para cuidar nuestras emociones', view: 'calma' },
    arch: { x0: 1871, x1: 2677, top: 1084, spring: 1440, bottom: 2232 },
    label: { x: 2262, y: 1060, r: 1050, max: 800, tilt: -0.07 } },
  { id: 'calma', name: 'Rincón de los abrazos', icon: 'cloud',
    blurb: 'Respirar despacio, descansar y sentirse a salvo.',
    arch: { x0: 2887, x1: 3741, top: 1006, spring: 1390, bottom: 2216 },
    label: { x: 3312, y: 985, r: 950, max: 780, tilt: 0 } },
];

export const yawOfX = (x) => ((x / PANO.W) * 2 - 1) * Math.PI;
for (const c of CORNERS) c.yaw = yawOfX((c.arch.x0 + c.arch.x1) / 2);
