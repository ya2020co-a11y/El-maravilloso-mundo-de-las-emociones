// Small ink-and-wash icons for the corner navigation and panels.
const INK = '#6a2d16';
const ICON_FILL = { book: '#e6b85c', brush: '#a07bc4', curtain: '#cf5a45', note: '#5f9ea0', turtle: '#9aa45a', cloud: '#9cc3dd' };
function drawIcon(ctx, kind, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.strokeStyle = INK; ctx.lineWidth = 5;
  const fill = (c) => { ctx.fillStyle = c; ctx.fill(); ctx.stroke(); };
  if (kind === 'book') {
    ctx.beginPath(); ctx.moveTo(0, -30); ctx.quadraticCurveTo(-40, -50, -80, -36); ctx.lineTo(-80, 34); ctx.quadraticCurveTo(-40, 20, 0, 40); ctx.closePath(); fill('#fbf1dc');
    ctx.beginPath(); ctx.moveTo(0, -30); ctx.quadraticCurveTo(40, -50, 80, -36); ctx.lineTo(80, 34); ctx.quadraticCurveTo(40, 20, 0, 40); ctx.closePath(); fill('#fbf1dc');
    ctx.beginPath(); ctx.moveTo(-84, 30); ctx.lineTo(-84, 44); ctx.quadraticCurveTo(-40, 32, 0, 52); ctx.quadraticCurveTo(40, 32, 84, 44); ctx.lineTo(84, 30); ctx.stroke();
    ctx.fillStyle = ICON_FILL.book; ctx.beginPath(); ctx.moveTo(-84, 36); ctx.quadraticCurveTo(-40, 26, 0, 46); ctx.quadraticCurveTo(40, 26, 84, 36); ctx.lineTo(84, 44); ctx.quadraticCurveTo(40, 32, 0, 52); ctx.quadraticCurveTo(-40, 32, -84, 44); ctx.fill();
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-66, -22 + i * 13); ctx.quadraticCurveTo(-38, -30 + i * 13, -14, -16 + i * 13); ctx.stroke(); ctx.beginPath(); ctx.moveTo(66, -22 + i * 13); ctx.quadraticCurveTo(38, -30 + i * 13, 14, -16 + i * 13); ctx.stroke(); }
  } else if (kind === 'brush') {
    ctx.rotate(-0.6);
    ctx.beginPath(); ctx.roundRect(-10, -80, 20, 90, 9); fill(ICON_FILL.brush);
    ctx.beginPath(); ctx.rect(-12, 8, 24, 18); fill('#d9d2c4');
    ctx.beginPath(); ctx.moveTo(-12, 26); ctx.quadraticCurveTo(-18, 60, 0, 80); ctx.quadraticCurveTo(18, 60, 12, 26); ctx.closePath(); fill('#c98a4a');
    ctx.rotate(0.6);
    ctx.fillStyle = '#e2574c'; ctx.beginPath(); ctx.arc(56, 48, 10, 0, 6.28); ctx.fill();
    ctx.fillStyle = '#f0b43c'; ctx.beginPath(); ctx.arc(76, 22, 8, 0, 6.28); ctx.fill();
    ctx.fillStyle = '#5aa0d8'; ctx.beginPath(); ctx.arc(80, 54, 7, 0, 6.28); ctx.fill();
  } else if (kind === 'curtain') {
    ctx.beginPath(); ctx.moveTo(-80, -50); ctx.lineTo(80, -50); ctx.lineTo(80, -34); ctx.lineTo(-80, -34); ctx.closePath(); fill('#c98a4a');
    ctx.beginPath(); ctx.moveTo(-78, -34); ctx.quadraticCurveTo(-60, 10, -70, 54); ctx.lineTo(-44, 54); ctx.quadraticCurveTo(-20, 0, -6, -34); ctx.closePath(); fill(ICON_FILL.curtain);
    ctx.beginPath(); ctx.moveTo(78, -34); ctx.quadraticCurveTo(60, 10, 70, 54); ctx.lineTo(44, 54); ctx.quadraticCurveTo(20, 0, 6, -34); ctx.closePath(); fill(ICON_FILL.curtain);
    ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? 9 : 20; ctx.lineTo(Math.cos(a) * rr, 18 + Math.sin(a) * rr); }
    ctx.closePath(); fill('#f0c44c');
  } else if (kind === 'note') {
    ctx.beginPath(); ctx.ellipse(-40, 40, 20, 14, -0.4, 0, 6.28); fill(ICON_FILL.note);
    ctx.beginPath(); ctx.ellipse(36, 26, 20, 14, -0.4, 0, 6.28); fill(ICON_FILL.note);
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-22, 36); ctx.lineTo(-22, -40); ctx.lineTo(54, -56); ctx.lineTo(54, 22); ctx.stroke();
    ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-22, -34); ctx.lineTo(54, -50); ctx.stroke();
  } else if (kind === 'bubbles') {
    // two speech bubbles (talking together)
    ctx.beginPath(); ctx.ellipse(-24, -14, 62, 44, 0, 0, Math.PI * 2); ctx.closePath();
    ctx.moveTo(-58, 18); ctx.lineTo(-74, 50); ctx.lineTo(-34, 26);
    ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(38, 22, 50, 36, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#9cc36b'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(62, 50); ctx.lineTo(80, 74); ctx.lineTo(48, 56); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#6a2d16';
    for (const dx of [-48, -24, 0]) { ctx.beginPath(); ctx.arc(dx, -14, 6, 0, Math.PI * 2); ctx.fill(); }
  } else if (kind === 'turtle') {
    // little turtle walking to the right (calm, slow)
    const skin = '#a9c46a';
    ctx.beginPath(); ctx.ellipse(-50, 30, 13, 22, 0.15, 0, 6.28); fill(skin);   // back leg
    ctx.beginPath(); ctx.ellipse(38, 32, 13, 22, -0.15, 0, 6.28); fill(skin);   // front leg
    ctx.beginPath(); ctx.moveTo(-74, 8); ctx.quadraticCurveTo(-96, 14, -92, 24); ctx.quadraticCurveTo(-82, 20, -70, 18); fill(skin); // tail
    ctx.beginPath(); ctx.moveTo(44, 0); ctx.quadraticCurveTo(58, -28, 74, -30); ctx.quadraticCurveTo(98, -32, 98, -8);
    ctx.quadraticCurveTo(98, 12, 76, 12); ctx.quadraticCurveTo(62, 14, 50, 18); ctx.closePath(); fill(skin); // neck + head
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(84, -14, 4.5, 0, 6.28); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-82, 16); ctx.quadraticCurveTo(-76, -56, -8, -58); ctx.quadraticCurveTo(54, -58, 60, 16); ctx.closePath(); fill(ICON_FILL.turtle); // shell
    ctx.beginPath(); ctx.moveTo(-88, 16); ctx.lineTo(66, 16); ctx.quadraticCurveTo(70, 28, 58, 28); ctx.lineTo(-80, 28); ctx.quadraticCurveTo(-92, 28, -88, 16); ctx.closePath(); fill('#c9c27a'); // shell rim
    ctx.lineWidth = 3.5; ctx.beginPath();
    ctx.moveTo(-30, -24); ctx.lineTo(16, -24); ctx.lineTo(28, -2); ctx.lineTo(16, 16); ctx.moveTo(28, -2); ctx.lineTo(50, 2);
    ctx.moveTo(-30, -24); ctx.lineTo(-44, -2); ctx.lineTo(-30, 16); ctx.moveTo(-44, -2); ctx.lineTo(-74, 4);
    ctx.moveTo(-30, -24); ctx.lineTo(-24, -54); ctx.moveTo(16, -24); ctx.lineTo(14, -56);
    ctx.stroke();
  } else if (kind === 'cloud') {
    ctx.beginPath();
    ctx.moveTo(-70, 30); ctx.bezierCurveTo(-96, 30, -96, -6, -66, -6); ctx.bezierCurveTo(-64, -40, -20, -50, -6, -24);
    ctx.bezierCurveTo(10, -56, 66, -48, 62, -10); ctx.bezierCurveTo(92, -10, 94, 30, 66, 30); ctx.closePath(); fill(ICON_FILL.cloud);
    ctx.fillStyle = '#f0c44c';
    for (const [sx, sy, sr] of [[-86, -46, 9], [84, -44, 7], [0, 52, 7]]) {
      ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28 - 1.57, rr = i % 2 ? sr * 0.45 : sr; ctx.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.lineWidth = 2.5; ctx.stroke();
    }
  }
  ctx.restore();
}


export function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
export { drawIcon };
