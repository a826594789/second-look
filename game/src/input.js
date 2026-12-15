// Mouse and keyboard play: click either panel, or steer the reticle
// with arrows and mark with Enter. B banks, H hints, A opens the atlas.
import { LEFT_X, RIGHT_X, PANEL_Y, PANEL_W, PANEL_H } from './config.js';

export function panelPointAt(canvasX, canvasY) {
  if (canvasY < PANEL_Y || canvasY > PANEL_Y + PANEL_H) return null;
  if (canvasX >= LEFT_X && canvasX <= LEFT_X + PANEL_W) {
    return { panel: 'left', x: canvasX - LEFT_X, y: canvasY - PANEL_Y };
  }
  if (canvasX >= RIGHT_X && canvasX <= RIGHT_X + PANEL_W) {
    return { panel: 'right', x: canvasX - RIGHT_X, y: canvasY - PANEL_Y };
  }
  return null;
}

export function attachInput(canvas, handlers) {
  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / rect.width * canvas.width,
      y: (event.clientY - rect.top) / rect.height * canvas.height,
    };
  }
  canvas.addEventListener('pointermove', (event) => {
    const p = toCanvas(event);
    handlers.onHover(p.x, p.y);
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toCanvas(event);
    handlers.onPress(p.x, p.y);
  });
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
    handlers.onKey(key);
  });
}

export function moveReticle(state, key) {
  const step = 18;
  const r = state.reticle;
  if (key === 'arrowleft') r.x -= step;
  if (key === 'arrowright') r.x += step;
  if (key === 'arrowup') r.y -= step;
  if (key === 'arrowdown') r.y += step;
  if (key === 'tab') r.panel = r.panel === 'left' ? 'right' : 'left';
  r.x = Math.max(10, Math.min(PANEL_W - 10, r.x));
  r.y = Math.max(10, Math.min(PANEL_H - 10, r.y));
}
