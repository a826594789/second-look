// Paper-cut scene painting: layered backdrops and thirty object kinds,
// all drawn in code so both panels share one hand-cut style.
import { seededRandom } from './scenes.js';

function circle(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
function poly(ctx, pts, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.fill();
}
function box(ctx, x, y, w, h, fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
function line(ctx, x1, y1, x2, y2, stroke, w = 2) {
  ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}

export function paintBackdrop(ctx, theme, w, h, seed, density = 1) {
  const rand = seededRandom(seed);
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, theme.sky[0]);
  grad.addColorStop(0.55, theme.sky[1]);
  grad.addColorStop(1, theme.sky[2]);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);
  // paper stars / dust
  for (let i = 0; i < Math.round(70 * density); i++) {
    const x = rand() * w, y = rand() * h * 0.55, r = 0.8 + rand() * 1.8;
    ctx.globalAlpha = 0.35 + rand() * 0.6;
    circle(ctx, x, y, r, '#fff6dd');
  }
  ctx.globalAlpha = 1;
  // moon disc with cut-paper ring
  circle(ctx, w - 74, 62, 30, '#f6ead0');
  circle(ctx, w - 74, 62, 37, 'rgba(246,234,208,0.18)');
  circle(ctx, w - 84, 54, 6, 'rgba(190,170,140,0.5)');
  circle(ctx, w - 64, 72, 4, 'rgba(190,170,140,0.5)');
  // far silhouette ridge
  ctx.fillStyle = theme.far;
  ctx.beginPath(); ctx.moveTo(0, h * 0.52);
  for (let x = 0; x <= w; x += 40) ctx.lineTo(x, h * 0.52 - 26 - rand() * 58);
  ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();
  // mid rooftops / treeline blocks
  ctx.fillStyle = theme.mid;
  let x = -10;
  while (x < w) {
    const bw = 46 + rand() * 70, bh = 60 + rand() * 110;
    ctx.fillStyle = theme.mid;
    ctx.fillRect(x, h * 0.78 - bh, bw, bh + h * 0.22);
    poly(ctx, [[x - 4, h * 0.78 - bh], [x + bw / 2, h * 0.78 - bh - 22 - rand() * 16], [x + bw + 4, h * 0.78 - bh]], theme.mid);
    for (let wy = 0; wy < 3; wy++) for (let wx = 0; wx < 2; wx++) {
      if (rand() < 0.55) box(ctx, x + 9 + wx * (bw / 2), h * 0.78 - bh + 14 + wy * 26, 9, 12, rand() < 0.7 ? '#ffd98a' : '#8ab4d8');
    }
    x += bw + 6 + rand() * 18;
  }
  // ground band with a torn-paper edge
  ctx.fillStyle = theme.ground;
  ctx.beginPath(); ctx.moveTo(0, h * 0.8);
  for (let gx = 0; gx <= w; gx += 32) ctx.lineTo(gx, h * 0.8 + (rand() - 0.5) * 9);
  ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();
  // string lights across the top
  ctx.strokeStyle = 'rgba(20,16,40,0.65)'; ctx.lineWidth = 1.6;
  for (let row = 0; row < 2; row++) {
    ctx.beginPath();
    for (let sx = 0; sx <= w; sx += 16) {
      const sy = 18 + row * 34 + Math.sin(sx / w * Math.PI * 2 + row) * 12 + sx / w * 10;
      if (sx === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
    for (let sx = 24; sx < w; sx += Math.round(52 / density)) {
      const sy = 18 + row * 34 + Math.sin(sx / w * Math.PI * 2 + row) * 12 + sx / w * 10;
      circle(ctx, sx, sy + 7, 4.5, row ? '#ff9a6a' : '#ffd27a');
      circle(ctx, sx, sy + 7, 8, 'rgba(255,210,122,0.16)');
    }
  }
  // v2 density pass (first scene): bunting, confetti dots, ground sparkle —
  // same seed on both panels, so the backdrop stays identical left/right.
  if (density > 1) {
    const cols = ['#e8546a', '#ffb347', '#7ac47a', '#8ab4d8', '#ff8ab0', '#ffd27a'];
    for (let row = 0; row < 2; row++) {
      const baseY = 96 + row * 128;
      ctx.strokeStyle = 'rgba(20,16,40,0.55)'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let sx = 0; sx <= w; sx += 16) {
        const sy = baseY + Math.sin(sx / w * Math.PI * 2 + row * 1.7) * 14;
        if (sx === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
      for (let sx = 14, i = 0; sx < w; sx += 34, i++) {
        const sy = baseY + Math.sin(sx / w * Math.PI * 2 + row * 1.7) * 14;
        poly(ctx, [[sx - 8, sy], [sx + 8, sy], [sx, sy + 17]], cols[(i + row * 3) % cols.length]);
      }
    }
    for (let i = 0; i < 90; i++) {
      const x = rand() * w, y = h * 0.3 + rand() * h * 0.68;
      ctx.globalAlpha = 0.35 + rand() * 0.5;
      circle(ctx, x, y, 1.2 + rand() * 2.4, cols[Math.floor(rand() * cols.length)]);
    }
    ctx.globalAlpha = 1;
    for (let gx = 8; gx < w; gx += 26) {
      const gy = h * 0.86 + rand() * h * 0.1;
      line(ctx, gx, gy, gx - 3, gy - 9, 'rgba(255,246,221,0.5)', 1.8);
      line(ctx, gx + 5, gy, gx + 8, gy - 8, 'rgba(255,246,221,0.4)', 1.8);
    }
  }
}

const INK = '#1d1830';

function striped(ctx, w, h, color2) {
  ctx.save();
  ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.clip();
  ctx.fillStyle = color2;
  for (let x = -w / 2; x < w / 2; x += 9) ctx.fillRect(x, -h / 2, 4, h);
  ctx.restore();
}

export function drawObject(ctx, obj) {
  if (obj.gone) return;
  ctx.save();
  ctx.translate(obj.x, obj.y);
  ctx.scale(obj.flip * obj.scale, obj.scale);
  ctx.rotate(obj.tilt);
  const c = obj.color, c2 = obj.color2;
  // soft paper shadow
  ctx.fillStyle = 'rgba(10,8,26,0.28)';
  ctx.beginPath(); ctx.ellipse(3, 26, 24, 6, 0, 0, Math.PI * 2); ctx.fill();
  switch (obj.kind) {
    case 'lantern':
      line(ctx, 0, -34, 0, -18, INK, 2);
      ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(0, 0, 17, 21, 0, 0, Math.PI * 2); ctx.fill();
      if (obj.pattern) striped(ctx, 34, 42, c2);
      ctx.strokeStyle = 'rgba(29,24,48,0.55)'; ctx.lineWidth = 1.6;
      for (const dx of [-11, 0, 11]) { ctx.beginPath(); ctx.ellipse(dx * 0.4, 0, 8, 20, 0, 0, Math.PI * 2); ctx.stroke(); }
      box(ctx, -8, -24, 16, 6, INK); box(ctx, -8, 18, 16, 6, INK);
      line(ctx, 0, 24, 0, 34, c2, 3);
      circle(ctx, 0, 0, 6, 'rgba(255,240,200,0.85)');
      break;
    case 'stall':
      box(ctx, -26, -2, 52, 28, '#6a4a3a');
      box(ctx, -26, -2, 52, 7, c2);
      poly(ctx, [[-32, -4], [0, -30], [32, -4]], c);
      if (obj.pattern) striped(ctx, 60, 30, '#f2ead8');
      for (let i = 0; i < 5; i++) circle(ctx, -18 + i * 9, 12, 4.5, ['#e8546a', '#ffb347', '#7ac47a', '#ffd27a', '#ff8ab0'][i]);
      line(ctx, -26, -4, -26, 26, INK, 3); line(ctx, 26, -4, 26, 26, INK, 3);
      break;
    case 'sign':
      box(ctx, -3, -6, 6, 34, '#4a3828');
      box(ctx, -24, -30, 48, 28, c);
      box(ctx, -24, -30, 48, 5, c2);
      ctx.fillStyle = '#fff6dd'; ctx.font = 'bold 17px Georgia, serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(obj.number), 0, -15);
      break;
    case 'cat':
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.ellipse(0, 8, 20, 14, 0, 0, Math.PI * 2); ctx.fill();
      circle(ctx, 15, -6, 11, c);
      poly(ctx, [[7, -14], [10, -24], [15, -15]], c);
      poly(ctx, [[17, -15], [23, -24], [25, -13]], c);
      ctx.strokeStyle = c; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-18, 6); ctx.quadraticCurveTo(-32, -6, -26, -20); ctx.stroke();
      if (obj.pattern) striped(ctx, 40, 30, c2);
      circle(ctx, 18, -7, 2, INK); circle(ctx, 24, -7, 2, INK);
      break;
    case 'cup':
      poly(ctx, [[-15, -16], [15, -16], [11, 20], [-11, 20]], c);
      box(ctx, -16, -21, 32, 6, c2);
      if (obj.pattern) striped(ctx, 30, 36, '#f2ead8');
      circle(ctx, 0, 2, 6, '#fff6dd');
      line(ctx, 6, -20, 16, -34, c2, 4);
      break;
    case 'flag':
      line(ctx, -14, -32, -14, 28, INK, 3);
      poly(ctx, [[-14, -32], [24, -22], [-14, -10]], c);
      if (obj.pattern) poly(ctx, [[-14, -25], [10, -19], [-14, -14]], c2);
      circle(ctx, -14, -34, 4, '#ffd27a');
      break;
    case 'umbrella':
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(0, 2, 30, Math.PI, 0); ctx.closePath(); ctx.fill();
      if (obj.pattern) striped(ctx, 60, 34, c2);
      ctx.strokeStyle = INK; ctx.lineWidth = 2;
      for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) line(ctx, 0, 2, Math.sin(a) * 30, 2 - Math.cos(a) * 30, 'rgba(29,24,48,0.5)', 1.6);
      line(ctx, 0, -28, 0, 24, INK, 3);
      ctx.beginPath(); ctx.arc(6, 24, 6, Math.PI, 0, true); ctx.stroke();
      break;
    case 'bell':
      poly(ctx, [[-16, 16], [-10, -14], [0, -22], [10, -14], [16, 16]], c);
      box(ctx, -19, 16, 38, 6, c2);
      circle(ctx, 0, 27, 5, c2); circle(ctx, 0, -26, 5, INK);
      if (obj.pattern) box(ctx, -13, -2, 26, 6, c2);
      break;
    case 'kite':
      poly(ctx, [[0, -30], [20, -4], [0, 26], [-20, -4]], c);
      poly(ctx, [[0, -30], [20, -4], [0, -4]], c2);
      if (obj.pattern) poly(ctx, [[0, -4], [0, 26], [-20, -4]], '#f2ead8');
      ctx.strokeStyle = 'rgba(255,246,221,0.8)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(0, 26); ctx.quadraticCurveTo(14, 40, 4, 52); ctx.stroke();
      break;
    case 'star':
      ctx.fillStyle = c; ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 11 : 26;
        const px = Math.cos(a) * r, py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill();
      circle(ctx, 0, 0, 5, c2);
      break;
    case 'boat':
      poly(ctx, [[-30, 12], [30, 12], [20, 26], [-20, 26]], '#6a4a3a');
      box(ctx, -30, 6, 60, 7, c);
      line(ctx, 0, 8, 0, -34, INK, 3);
      poly(ctx, [[2, -34], [2, 4], [26, 4]], '#f2ead8');
      poly(ctx, [[-2, -28], [-2, 4], [-20, 4]], c2);
      if (obj.pattern) box(ctx, -20, 16, 40, 5, c2);
      break;
    case 'lighthouse':
      poly(ctx, [[-13, 28], [-8, -22], [8, -22], [13, 28]], '#f2ead8');
      poly(ctx, [[-11, 8], [11, 8], [12, 20], [-12, 20]], c);
      poly(ctx, [[-9, -12], [9, -12], [10, -1], [-10, -1]], c);
      box(ctx, -10, -32, 20, 11, INK);
      circle(ctx, 0, -26, 5, '#ffe9a8');
      poly(ctx, [[-10, -32], [0, -42], [10, -32]], c2);
      break;
    case 'fish':
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.ellipse(0, 0, 24, 13, 0, 0, Math.PI * 2); ctx.fill();
      poly(ctx, [[-20, 0], [-34, -13], [-34, 13]], c2);
      if (obj.pattern) striped(ctx, 44, 26, c2);
      circle(ctx, 14, -3, 3, INK);
      poly(ctx, [[-2, -11], [6, -20], [10, -9]], c2);
      break;
    case 'shell':
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(0, 14, 24, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = c2; ctx.lineWidth = 2.4;
      for (const a of [-1.1, -0.55, 0, 0.55, 1.1]) line(ctx, 0, 14, Math.sin(a) * 24, 14 - Math.cos(a) * 24, c2, 2.2);
      box(ctx, -10, 12, 20, 7, c2);
      break;
    case 'bird':
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.ellipse(0, 4, 19, 12, -0.25, 0, Math.PI * 2); ctx.fill();
      circle(ctx, 15, -7, 9, c);
      poly(ctx, [[23, -8], [34, -4], [23, -1]], '#ffb347');
      poly(ctx, [[-14, 0], [-30, -10], [-26, 8]], c2);
      ctx.fillStyle = c2;
      ctx.beginPath(); ctx.ellipse(-2, 0, 13, 7, -0.5, 0, Math.PI * 2); ctx.fill();
      if (obj.pattern) striped(ctx, 36, 24, '#f2ead8');
      circle(ctx, 17, -9, 2, INK);
      line(ctx, 2, 15, 2, 26, INK, 2); line(ctx, 9, 15, 9, 26, INK, 2);
      break;
    case 'key':
      ctx.strokeStyle = c; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(-13, -8, 13, 0, Math.PI * 2); ctx.stroke();
      line(ctx, -4, 1, 24, 24, c, 7);
      line(ctx, 16, 16, 24, 8, c, 6);
      line(ctx, 23, 23, 31, 15, c, 6);
      circle(ctx, -13, -8, 5, c2);
      break;
    case 'wheel':
      ctx.strokeStyle = c; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(0, -2, 27, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        line(ctx, 0, -2, Math.cos(a) * 27, -2 + Math.sin(a) * 27, c2, 2.4);
        circle(ctx, Math.cos(a) * 27, -2 + Math.sin(a) * 27, 5, i % 2 ? c : c2);
      }
      circle(ctx, 0, -2, 6, '#ffd27a');
      line(ctx, -16, 30, 0, -2, INK, 4); line(ctx, 16, 30, 0, -2, INK, 4);
      break;
    case 'pine':
      box(ctx, -4, 14, 8, 16, '#4a3828');
      poly(ctx, [[0, -38], [17, -12], [-17, -12]], c);
      poly(ctx, [[0, -24], [22, 4], [-22, 4]], c);
      poly(ctx, [[0, -8], [26, 20], [-26, 20]], c);
      if (obj.pattern) { circle(ctx, -9, 8, 3.4, c2); circle(ctx, 8, -4, 3.4, '#ffd27a'); circle(ctx, 2, 14, 3.4, '#e8546a'); }
      circle(ctx, 0, -40, 4, '#ffd27a');
      break;
    case 'cabin':
      box(ctx, -26, -4, 52, 32, '#7a563e');
      poly(ctx, [[-32, -4], [0, -30], [32, -4]], c);
      box(ctx, -8, 6, 16, 22, '#4a3222');
      box(ctx, 12, 2, 12, 12, '#ffd98a');
      box(ctx, -22, 2, 11, 11, obj.pattern ? '#8ab4d8' : '#ffd98a');
      box(ctx, 16, -26, 8, 16, '#5e4632');
      circle(ctx, 20, -34, 6, 'rgba(242,234,216,0.75)');
      circle(ctx, 26, -44, 8, 'rgba(242,234,216,0.5)');
      break;
    case 'snowman':
      circle(ctx, 0, 16, 17, '#f4f8fc'); circle(ctx, 0, -8, 12, '#f4f8fc');
      poly(ctx, [[2, -8], [20, -5], [2, -3]], '#e87a3a');
      circle(ctx, -4, -12, 2, INK); circle(ctx, 4, -12, 2, INK);
      box(ctx, -11, -24, 22, 5, INK); box(ctx, -8, -36, 16, 13, INK);
      box(ctx, -12, 1, 24, 7, c);
      if (obj.pattern) striped(ctx, 24, 8, c2);
      line(ctx, -14, 8, -30, -4, '#6a4a3a', 3); line(ctx, 14, 8, 30, -6, '#6a4a3a', 3);
      circle(ctx, 0, 13, 2.4, INK); circle(ctx, 0, 21, 2.4, INK);
      break;
    case 'mushroom':
      box(ctx, -7, 2, 14, 24, '#f2ead8');
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(0, 4, 27, Math.PI, 0); ctx.closePath(); ctx.fill();
      circle(ctx, -13, -8, 5, '#fff6dd'); circle(ctx, 8, -16, 6, '#fff6dd'); circle(ctx, 16, -4, 4, '#fff6dd');
      if (obj.pattern) box(ctx, -7, 14, 14, 5, c2);
      break;
    case 'plant':
      poly(ctx, [[-14, 8], [14, 8], [10, 28], [-10, 28]], c2);
      box(ctx, -16, 2, 32, 8, c);
      ctx.strokeStyle = '#3e7a4a'; ctx.lineWidth = 3.4;
      for (const a of [-0.8, -0.35, 0, 0.35, 0.8]) {
        ctx.beginPath(); ctx.moveTo(0, 4);
        ctx.quadraticCurveTo(Math.sin(a) * 18, -14, Math.sin(a) * 27, -26 + Math.abs(a) * 10); ctx.stroke();
        ctx.fillStyle = a === 0 ? c : '#5e9a6a';
        ctx.beginPath(); ctx.ellipse(Math.sin(a) * 27, -27 + Math.abs(a) * 10, 8, 4.4, a, 0, Math.PI * 2); ctx.fill();
      }
      break;
    case 'flower':
      line(ctx, 0, 28, 0, -4, '#3e7a4a', 4);
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        ctx.fillStyle = c;
        ctx.beginPath(); ctx.ellipse(Math.cos(a) * 13, -14 + Math.sin(a) * 13, 10, 6, a, 0, Math.PI * 2); ctx.fill();
      }
      circle(ctx, 0, -14, 8, '#ffd27a');
      if (obj.pattern) circle(ctx, 0, -14, 4, c2);
      ctx.fillStyle = '#5e9a6a';
      ctx.beginPath(); ctx.ellipse(-11, 12, 11, 5, -0.6, 0, Math.PI * 2); ctx.fill();
      break;
    case 'butterfly':
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.ellipse(-15, -10, 16, 10, -0.6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(15, -10, 16, 10, 0.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c2;
      ctx.beginPath(); ctx.ellipse(-12, 10, 12, 8, 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(12, 10, 12, 8, -0.5, 0, Math.PI * 2); ctx.fill();
      if (obj.pattern) { circle(ctx, -16, -11, 4, '#fff6dd'); circle(ctx, 16, -11, 4, '#fff6dd'); }
      box(ctx, -3, -18, 6, 38, INK);
      line(ctx, -2, -18, -12, -30, INK, 2); line(ctx, 2, -18, 12, -30, INK, 2);
      break;
    case 'train':
      box(ctx, -34, -12, 56, 30, c);
      box(ctx, -34, -20, 56, 9, c2);
      poly(ctx, [[22, 18], [36, 18], [26, -8], [22, -8]], c);
      for (let i = 0; i < 4; i++) box(ctx, -28 + i * 14, -6, 10, 12, '#ffd98a');
      circle(ctx, -20, 23, 8, INK); circle(ctx, 6, 23, 8, INK); circle(ctx, 28, 23, 7, INK);
      circle(ctx, -20, 23, 3, '#c8ccd8'); circle(ctx, 6, 23, 3, '#c8ccd8');
      if (obj.pattern) box(ctx, -34, 10, 56, 6, '#f2ead8');
      break;
    case 'clock':
      circle(ctx, 0, 0, 27, '#f2ead8');
      ctx.strokeStyle = c; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(0, 0, 27, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6;
        line(ctx, Math.cos(a) * 20, Math.sin(a) * 20, Math.cos(a) * 24, Math.sin(a) * 24, INK, 2);
      }
      const hourA = (obj.number % 12) / 12 * Math.PI * 2 - Math.PI / 2;
      line(ctx, 0, 0, Math.cos(hourA) * 14, Math.sin(hourA) * 14, INK, 4);
      line(ctx, 0, 0, 10, -16, c2, 3);
      circle(ctx, 0, 0, 3.4, INK);
      break;
    case 'hat':
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.ellipse(0, 14, 32, 9, 0, 0, Math.PI * 2); ctx.fill();
      poly(ctx, [[-17, 14], [-13, -20], [13, -20], [17, 14]], c);
      box(ctx, -15, 4, 30, 8, c2);
      if (obj.pattern) circle(ctx, 0, 8, 4, '#ffd27a');
      break;
    case 'bicycle':
      ctx.strokeStyle = INK; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.arc(-20, 16, 13, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(22, 16, 13, 0, Math.PI * 2); ctx.stroke();
      line(ctx, -20, 16, -4, -6, c, 4); line(ctx, -4, -6, 14, -8, c, 4);
      line(ctx, 14, -8, 22, 16, c, 4); line(ctx, -4, -6, 2, 16, c, 4);
      line(ctx, 2, 16, -20, 16, c, 3); line(ctx, 2, 16, 22, 16, c, 3);
      line(ctx, -12, -10, 0, -10, INK, 4); line(ctx, 14, -8, 12, -16, INK, 3);
      line(ctx, 6, -17, 18, -17, INK, 3.4);
      if (obj.pattern) circle(ctx, 2, 16, 6, c2);
      break;
    case 'book':
      poly(ctx, [[-24, -22], [0, -15], [0, 24], [-24, 17]], c);
      poly(ctx, [[24, -22], [0, -15], [0, 24], [24, 17]], c2);
      poly(ctx, [[-19, -17], [-3, -12], [-3, 18], [-19, 13]], '#f6eed8');
      poly(ctx, [[19, -17], [3, -12], [3, 18], [19, 13]], '#efe3c8');
      ctx.strokeStyle = 'rgba(90,70,50,0.6)'; ctx.lineWidth = 1.6;
      for (let i = 0; i < 4; i++) { line(ctx, -16, -8 + i * 7, -6, -5 + i * 7, 'rgba(90,70,50,0.6)', 1.6); line(ctx, 6, -5 + i * 7, 16, -8 + i * 7, 'rgba(90,70,50,0.6)', 1.6); }
      if (obj.pattern) box(ctx, 8, 8, 6, 16, '#e8546a');
      break;
    case 'candle':
      box(ctx, -9, -4, 18, 32, '#f2ead8');
      if (obj.pattern) striped(ctx, 18, 36, c);
      box(ctx, -9, -4, 18, 6, c2);
      ctx.fillStyle = '#ffb347';
      ctx.beginPath(); ctx.ellipse(0, -18, 7, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath(); ctx.ellipse(0, -15, 3.4, 7, 0, 0, Math.PI * 2); ctx.fill();
      circle(ctx, 0, -17, 17, 'rgba(255,190,90,0.18)');
      break;
    case 'globe':
      circle(ctx, 0, -8, 24, '#4a90c4');
      ctx.fillStyle = '#5e9a6a';
      ctx.beginPath(); ctx.ellipse(-9, -16, 11, 7, 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(11, -2, 9, 12, -0.3, 0, Math.PI * 2); ctx.fill();
      if (obj.pattern) { ctx.strokeStyle = 'rgba(255,246,221,0.7)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(0, -8, 12, 24, 0, 0, Math.PI * 2); ctx.stroke(); }
      ctx.strokeStyle = c; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, -8, 28, 0.4, Math.PI - 0.4); ctx.stroke();
      line(ctx, 0, 20, 0, 27, INK, 4); box(ctx, -15, 27, 30, 5, INK);
      break;
    case 'telescope':
      ctx.save(); ctx.rotate(-0.6);
      box(ctx, -30, -8, 52, 15, c);
      box(ctx, 18, -10, 12, 19, c2);
      box(ctx, -38, -5, 9, 9, INK);
      if (obj.pattern) box(ctx, -12, -8, 8, 15, '#ffd27a');
      ctx.restore();
      line(ctx, -4, 8, -18, 32, INK, 4); line(ctx, -4, 8, 12, 32, INK, 4); line(ctx, -4, 8, -3, 32, INK, 3);
      circle(ctx, -4, 6, 5, '#ffd27a');
      break;
    case 'camel':
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.ellipse(-2, 2, 26, 14, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-10, -12, 12, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(9, -12, 11, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = c; ctx.lineWidth = 10; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(20, -4); ctx.quadraticCurveTo(30, -20, 34, -26); ctx.stroke();
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.ellipse(37, -27, 9, 6, 0.3, 0, Math.PI * 2); ctx.fill();
      box(ctx, -16, -16, 22, 12, c2);
      if (obj.pattern) striped(ctx, 22, 12, '#f2ead8');
      for (const lx of [-18, -8, 12, 20]) line(ctx, lx, 12, lx, 30, c, 5);
      circle(ctx, 39, -29, 2, INK);
      break;
    case 'tent':
      poly(ctx, [[0, -30], [34, 26], [-34, 26]], c);
      poly(ctx, [[0, -30], [15, 26], [-15, 26]], c2);
      poly(ctx, [[0, -6], [10, 26], [-10, 26]], '#2a1e2e');
      if (obj.pattern) poly(ctx, [[-22, 8], [22, 8], [27, 18], [-27, 18]], '#f2ead8');
      line(ctx, 0, -30, 0, -40, INK, 2.4);
      poly(ctx, [[0, -40], [15, -35], [0, -30]], '#e8546a');
      break;
    case 'palm':
      ctx.strokeStyle = '#7a563e'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-6, 30); ctx.quadraticCurveTo(0, 0, 8, -20); ctx.stroke();
      ctx.strokeStyle = '#3e8a52'; ctx.lineWidth = 5;
      for (const a of [-2.6, -2.0, -1.4, -0.8, -0.2]) {
        ctx.beginPath(); ctx.moveTo(8, -20);
        ctx.quadraticCurveTo(8 + Math.cos(a) * 24, -20 + Math.sin(a) * 18 - 8, 8 + Math.cos(a) * 38, -20 + Math.sin(a) * 26 + 8);
        ctx.stroke();
      }
      circle(ctx, 4, -16, 5, '#6a4a3a'); circle(ctx, 13, -15, 5, '#6a4a3a');
      if (obj.pattern) circle(ctx, 8, -8, 4, c);
      break;
    case 'sun':
      circle(ctx, 0, 0, 19, '#ffb347');
      ctx.strokeStyle = c; ctx.lineWidth = 5; ctx.lineCap = 'round';
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        line(ctx, Math.cos(a) * 24, Math.sin(a) * 24, Math.cos(a) * 34, Math.sin(a) * 34, c, 5);
      }
      circle(ctx, -6, -3, 2.4, INK); circle(ctx, 6, -3, 2.4, INK);
      ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(0, 3, 8, 0.25, Math.PI - 0.25); ctx.stroke();
      break;
    case 'balloon':
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.ellipse(0, -8, 19, 24, 0, 0, Math.PI * 2); ctx.fill();
      if (obj.pattern) striped(ctx, 38, 48, c2);
      poly(ctx, [[-4, 15], [4, 15], [0, 22]], c2);
      ctx.strokeStyle = 'rgba(255,246,221,0.85)'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(0, 22); ctx.quadraticCurveTo(9, 34, 2, 46); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.ellipse(-7, -18, 5, 10, 0.4, 0, Math.PI * 2); ctx.fill();
      break;
    default:
      circle(ctx, 0, 0, 20, c);
      circle(ctx, 0, 0, 10, c2);
  }
  ctx.restore();
}

export function paintPanel(ctx, scene, side, fade) {
  const theme = scene.theme;
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, 520, 452); ctx.clip();
  paintBackdrop(ctx, theme, 520, 452, 500 + scene.index * 131, scene.index === 0 ? 1.35 : 1);
  const list = side === 'left' ? scene.objects : scene.rightObjects;
  const sorted = [...list].sort((a, b) => a.y - b.y);
  for (const obj of sorted) drawObject(ctx, obj);
  if (side === 'right') {
    for (const d of scene.differences) {
      if (d.active && d.type === 'extra') drawObject(ctx, d.mutated);
    }
  }
  if (fade > 0) {
    ctx.fillStyle = `rgba(226,222,235,${fade})`;
    ctx.fillRect(0, 0, 520, 452);
  }
  // torn-paper frame
  ctx.strokeStyle = 'rgba(20,16,40,0.85)'; ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, 517, 449);
  ctx.restore();
}
