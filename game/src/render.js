// Frame rendering: banner, twin panels, chain column with the priced
// bank-or-keep choice, atlas, scene-end and settlement screens.
import {
  VIEW_W, VIEW_H, LEFT_X, RIGHT_X, PANEL_Y, PANEL_W, PANEL_H,
  CENTER_X, CENTER_W, CHAIN_MULTIPLIERS, formatScore, chainMultiplier,
  DIFFERENCE_TYPES,
} from './config.js';
import { paintPanel, paintBackdrop, drawObject } from './art.js';
import {
  remainingCount, hiddenReserveCount, richestUnfoundBase, currentFade,
  drainRate, campaignGrade,
} from './state.js';
import { SCENE_THEMES, buildScene, totalDifferenceCount } from './scenes.js';

const PAPER = '#f4ecd9';
const INK = '#1d1830';
const GOLD = '#ffb347';
const RED = '#e8546a';
const GREEN = '#3e9a62';

export const BUTTONS = {
  // v2: the priced BANK NOW box itself is the button (no duplicate big button)
  bank: { x: CENTER_X + 10, y: PANEL_Y + 234, w: CENTER_W - 20, h: 50 },
  hint: { x: CENTER_X, y: 512, w: 80, h: 34 },
  atlas: { x: CENTER_X + 88, y: 512, w: 80, h: 34 },
  next: { x: 520, y: 470, w: 240, h: 54 },
  again: { x: 520, y: 622, w: 240, h: 48 },
};

function text(ctx, str, x, y, size, color, align = 'left', weight = 'bold', font = 'Georgia, serif') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function panelBox(ctx, x, y, w, h, fill, stroke) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}

function drawBanner(ctx, state) {
  ctx.fillStyle = INK; ctx.fillRect(0, 0, VIEW_W, 64);
  ctx.fillStyle = RED; ctx.fillRect(0, 64, VIEW_W, 4);
  text(ctx, 'SECOND LOOK', 24, 33, 34, PAPER);
  text(ctx, 'every difference you find hides a richer one', 292, 24, 19, GOLD, 'left', 'italic');
  text(ctx, 'bank your finds — or keep looking while the picture fades', 292, 47, 15, '#cfc6e8', 'left', 'normal', 'system-ui, sans-serif');
  text(ctx, `BANKED ${formatScore(state.bankedTotal)}`, VIEW_W - 24, 24, 19, PAPER, 'right');
  text(ctx, `SCENE ${state.sceneIndex + 1} OF 12`, VIEW_W - 24, 47, 14, '#cfc6e8', 'right', 'bold', 'system-ui, sans-serif');
}

function drawSceneBar(ctx, state) {
  const theme = state.scene.theme;
  text(ctx, `${state.sceneIndex + 1}. ${theme.name.toUpperCase()} — ${theme.sub}`, LEFT_X, 90, 19, INK);
  // scene progress pips
  for (let i = 0; i < 12; i++) {
    const x = 592 + i * 28;
    ctx.fillStyle = state.results[i] ? GREEN : (i === state.sceneIndex ? RED : '#c9c0a8');
    ctx.beginPath(); ctx.arc(x, 90, i === state.sceneIndex ? 9 : 7, 0, Math.PI * 2); ctx.fill();
    text(ctx, String(i + 1), x, 91, 10, '#fff', 'center', 'bold', 'system-ui, sans-serif');
  }
  text(ctx, `FOUND ${state.foundCount} / 12`, RIGHT_X + PANEL_W, 90, 20, INK, 'right');
}

function drawMarkers(ctx, state, originX) {
  let n = 0;
  for (const d of state.scene.differences) {
    if (!d.found) continue;
    n += 1;
    const x = originX + d.x, y = PANEL_Y + d.y;
    ctx.strokeStyle = '#ffdf6b'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = RED; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(x, y, 35, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = RED;
    ctx.beginPath(); ctx.arc(x + 26, y - 26, 12, 0, Math.PI * 2); ctx.fill();
    text(ctx, String(n), x + 26, y - 25, 13, '#fff', 'center', 'bold', 'system-ui, sans-serif');
  }
  if (state.hintPulse) {
    const age = state.elapsed - state.hintPulse.at;
    if (age < 2.4) {
      const r = 18 + (age % 0.8) * 46;
      ctx.strokeStyle = `rgba(255,223,107,${1 - age / 2.4})`; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(originX + state.hintPulse.x, PANEL_Y + state.hintPulse.y, r, 0, Math.PI * 2); ctx.stroke();
    }
  }
  if (state.flash && state.elapsed - state.flash.at < 1.1) {
    const f = state.flash;
    const x = originX + f.x, y = PANEL_Y + f.y;
    if (f.kind === 'miss') {
      ctx.strokeStyle = RED; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 13, y - 13); ctx.lineTo(x + 13, y + 13);
      ctx.moveTo(x + 13, y - 13); ctx.lineTo(x - 13, y + 13);
      ctx.stroke();
    } else if (originX === LEFT_X) {
      text(ctx, `+${formatScore(f.earned)}`, x, y - 48, 22, '#ffdf6b', 'center');
    }
  }
}

function drawPanels(ctx, state) {
  const fade = currentFade(state);
  const left = remainingCount(state);
  for (const [originX, side, label, size] of [
    [LEFT_X, 'left', 'ORIGINAL  ←→', 16],
    [RIGHT_X, 'right', `CHANGED · ${left} LEFT`, 21],
  ]) {
    ctx.save();
    ctx.translate(originX, PANEL_Y);
    paintPanel(ctx, state.scene, side, fade);
    ctx.restore();
    panelBox(ctx, originX + PANEL_W / 2 - 118, PANEL_Y + PANEL_H - 40, 236, 32, 'rgba(29,24,48,0.88)', side === 'right' ? GOLD : null);
    text(ctx, label, originX + PANEL_W / 2, PANEL_Y + PANEL_H - 23, size, side === 'right' ? '#ffdf6b' : PAPER, 'center', 'bold', 'system-ui, sans-serif');
    drawMarkers(ctx, state, originX);
  }
  // keyboard reticle
  const rx = (state.reticle.panel === 'left' ? LEFT_X : RIGHT_X) + state.reticle.x;
  const ry = PANEL_Y + state.reticle.y;
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(rx, ry, 16, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(rx - 24, ry); ctx.lineTo(rx - 8, ry);
  ctx.moveTo(rx + 8, ry); ctx.lineTo(rx + 24, ry);
  ctx.moveTo(rx, ry - 24); ctx.lineTo(rx, ry - 8);
  ctx.moveTo(rx, ry + 8); ctx.lineTo(rx, ry + 24);
  ctx.stroke();
}

function drawChainColumn(ctx, state) {
  const cx = CENTER_X + CENTER_W / 2;
  panelBox(ctx, CENTER_X, PANEL_Y, CENTER_W, PANEL_H, '#241f45', '#4a4278');
  text(ctx, 'STILL TO FIND', cx, PANEL_Y + 22, 13, '#cfc6e8', 'center', 'bold', 'system-ui, sans-serif');
  text(ctx, String(remainingCount(state)), cx, PANEL_Y + 64, 56, '#ffdf6b', 'center');
  const hidden = hiddenReserveCount(state);
  text(ctx, hidden ? `${hidden} still hiding` : 'none left hiding', cx, PANEL_Y + 96, 13, '#cfc6e8', 'center', 'italic');
  // timer
  const frac = Math.max(0, state.timeLeft / state.scene.seconds);
  panelBox(ctx, CENTER_X + 14, PANEL_Y + 110, CENTER_W - 28, 15, '#171233');
  ctx.fillStyle = state.timeLeft < 15 ? RED : GOLD;
  ctx.beginPath(); ctx.roundRect(CENTER_X + 14, PANEL_Y + 110, (CENTER_W - 28) * frac, 15, 8); ctx.fill();
  text(ctx, `${Math.ceil(state.timeLeft)}s  ·  drain x${drainRate(state).toFixed(2).replace(/0$/, '')}`, cx, PANEL_Y + 140, 14, PAPER, 'center', 'bold', 'system-ui, sans-serif');
  // chain links diagram
  text(ctx, `CHAIN LINK ${Math.min(state.link + 1, 5)} OF 5`, cx, PANEL_Y + 166, 13, '#cfc6e8', 'center', 'bold', 'system-ui, sans-serif');
  for (let i = 0; i < 5; i++) {
    const x = CENTER_X + 24 + i * 30, y = PANEL_Y + 194;
    if (i > 0) {
      ctx.strokeStyle = i <= state.link ? GOLD : '#4a4278'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x - 30 + 12, y); ctx.lineTo(x - 12, y); ctx.stroke();
    }
    ctx.fillStyle = i < state.link ? GOLD : (i === state.link ? RED : '#352f5e');
    ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.fill();
    text(ctx, `x${CHAIN_MULTIPLIERS[i]}`, x, y + 1, 11, i <= state.link ? '#fff' : '#9a92c4', 'center', 'bold', 'system-ui, sans-serif');
  }
  text(ctx, `fade ${Math.round(currentFade(state) * 100)}% · combo x${state.combo}`, cx, PANEL_Y + 220, 13, '#cfc6e8', 'center', 'normal', 'system-ui, sans-serif');
  // priced choice
  const nextFind = richestUnfoundBase(state) * chainMultiplier(state.link + 1);
  // v2: priced choice boxes are the controls — BANK NOW box is clickable [B]
  panelBox(ctx, CENTER_X + 10, PANEL_Y + 234, CENTER_W - 20, 50, '#1d5c38', '#7ee2a8');
  text(ctx, '▶ BANK NOW [B]', cx, PANEL_Y + 248, 15, '#c8f5d8', 'center', 'bold', 'system-ui, sans-serif');
  text(ctx, formatScore(state.pot), cx, PANEL_Y + 270, 27, '#fff', 'center');
  panelBox(ctx, CENTER_X + 10, PANEL_Y + 290, CENTER_W - 20, 50, '#4a2c14', GOLD);
  text(ctx, 'KEEP LOOKING ↓', cx, PANEL_Y + 303, 14, '#ffd9a0', 'center', 'bold', 'system-ui, sans-serif');
  text(ctx, `+${formatScore(nextFind)}`, cx, PANEL_Y + 324, 22, '#fff', 'center');
  // v2: freed space becomes a loud red fade / pot-at-risk loss bar
  const fadePct = Math.round(currentFade(state) * 100);
  panelBox(ctx, CENTER_X + 10, PANEL_Y + 346, CENTER_W - 20, 46, '#3d1420', RED);
  text(ctx, `⚠ FADING ${fadePct}%`, cx, PANEL_Y + 357, 15, '#ffb3c0', 'center', 'bold', 'system-ui, sans-serif');
  panelBox(ctx, CENTER_X + 18, PANEL_Y + 368, CENTER_W - 36, 10, '#171233');
  ctx.fillStyle = RED;
  ctx.beginPath(); ctx.roundRect(CENTER_X + 18, PANEL_Y + 368, (CENTER_W - 36) * Math.min(1, currentFade(state) / 0.25), 10, 5); ctx.fill();
  text(ctx, 'fade-out loses the pot', cx, PANEL_Y + 386, 11, '#ffb3c0', 'center', 'italic');
  panelBox(ctx, BUTTONS.hint.x, BUTTONS.hint.y, BUTTONS.hint.w, BUTTONS.hint.h, '#352f5e', '#6a62a8');
  text(ctx, 'HINT [H]', BUTTONS.hint.x + 40, BUTTONS.hint.y + 18, 13, PAPER, 'center', 'bold', 'system-ui, sans-serif');
  panelBox(ctx, BUTTONS.atlas.x, BUTTONS.atlas.y, BUTTONS.atlas.w, BUTTONS.atlas.h, '#352f5e', '#6a62a8');
  text(ctx, 'ATLAS [A]', BUTTONS.atlas.x + 40, BUTTONS.atlas.y + 18, 13, PAPER, 'center', 'bold', 'system-ui, sans-serif');
}

function drawBottom(ctx, state) {
  const color = state.messageKind === 'bad' ? RED : (state.messageKind === 'good' ? GREEN : INK);
  text(ctx, state.message, VIEW_W / 2, 596, 19, color, 'center', 'italic');
  text(ctx, 'click either picture · arrows + Enter mark · B bank · H hint (-8s) · A atlas · R restart scene · M mute',
    VIEW_W / 2, 624, 14, '#5a5278', 'center', 'normal', 'system-ui, sans-serif');
  ctx.fillStyle = INK; ctx.fillRect(0, 644, VIEW_W, 76);
  text(ctx, `12 SCENES  ·  ${totalDifferenceCount()} DIFFERENCES  ·  ${DIFFERENCE_TYPES.length} DIFFERENCE TYPES  ·  5-LINK CHAINS  ·  37 OBJECT KINDS  ·  FADE-OUT LOSES THE POT`,
    VIEW_W / 2, 668, 19, PAPER, 'center', 'bold', 'system-ui, sans-serif');
  text(ctx, DIFFERENCE_TYPES.map((t) => t.label).join('  ·  '), VIEW_W / 2, 696, 13, GOLD, 'center', 'normal', 'system-ui, sans-serif');
}

function drawAtlas(ctx, state) {
  ctx.fillStyle = PAPER; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawBanner(ctx, state);
  text(ctx, 'SCENE ATLAS — twelve pictures, each hiding twelve differences', VIEW_W / 2, 96, 24, INK, 'center');
  for (let i = 0; i < 12; i++) {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 36 + col * 312, y = 122 + row * 178, w = 292, h = 162;
    const scene = buildScene(i);
    ctx.save();
    ctx.beginPath(); ctx.roundRect(x, y, w, h - 34, 8); ctx.clip();
    ctx.translate(x, y); ctx.scale(w / PANEL_W, (h - 34) / PANEL_H);
    paintBackdrop(ctx, scene.theme, PANEL_W, PANEL_H, 500 + i * 131);
    for (const obj of [...scene.objects].sort((a, b) => a.y - b.y)) drawObject(ctx, obj);
    ctx.restore();
    const r = state.results[i];
    text(ctx, `${i + 1}. ${scene.theme.name}`, x + 4, y + h - 18, 15, INK);
    text(ctx, r ? `banked ${formatScore(r.banked)} · ${r.found}/12` : '12 diffs · chain x8',
      x + w - 4, y + h - 18, 13, r ? GREEN : '#5a5278', 'right', 'normal', 'system-ui, sans-serif');
  }
  text(ctx, 'click a scene to play it · A or Esc returns', VIEW_W / 2, 700, 15, '#5a5278', 'center', 'italic');
}

function drawSceneEnd(ctx, state) {
  drawPlay(ctx, state);
  ctx.fillStyle = 'rgba(20,16,40,0.72)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panelBox(ctx, 340, 150, 600, 380, PAPER, GOLD);
  const r = state.results[state.sceneIndex];
  text(ctx, r.verdict, VIEW_W / 2, 205, 34, r.banked ? GREEN : RED, 'center');
  text(ctx, state.scene.theme.name, VIEW_W / 2, 242, 20, INK, 'center', 'italic');
  const rows = [
    ['found', `${r.found} of ${r.total}`],
    ['banked', formatScore(r.banked)],
    ['left behind', formatScore(r.leftBehind)],
    ['best chain link', `${r.bestLink} of 5`],
    ['misses / hints', `${r.misses} / ${r.hints}`],
    ['campaign banked', formatScore(state.bankedTotal)],
  ];
  rows.forEach(([k, v], i) => {
    text(ctx, k, 440, 286 + i * 30, 17, '#5a5278', 'left', 'normal', 'system-ui, sans-serif');
    text(ctx, v, 840, 286 + i * 30, 19, INK, 'right');
  });
  const b = BUTTONS.next;
  panelBox(ctx, b.x, b.y, b.w, b.h, GREEN);
  text(ctx, 'NEXT SCENE  [N]', VIEW_W / 2, b.y + b.h / 2 + 1, 20, '#fff', 'center', 'bold', 'system-ui, sans-serif');
}

function drawSettlement(ctx, state) {
  ctx.fillStyle = PAPER; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawBanner(ctx, state);
  text(ctx, 'THE SECOND LOOK, RECKONED', VIEW_W / 2, 100, 32, INK, 'center');
  text(ctx, 'what you banked, scene by scene — and what you left behind', VIEW_W / 2, 130, 16, '#5a5278', 'center', 'italic');
  const cols = [90, 430, 610, 800, 1010];
  ['SCENE', 'FOUND', 'BANKED', 'LEFT BEHIND', 'VERDICT'].forEach((h, i) =>
    text(ctx, h, cols[i], 162, 14, '#8a82a8', i === 0 ? 'left' : 'center', 'bold', 'system-ui, sans-serif'));
  let totalBanked = 0, totalLeft = 0;
  for (let i = 0; i < 12; i++) {
    const r = state.results[i];
    const y = 188 + i * 30;
    if (i % 2 === 0) { ctx.fillStyle = 'rgba(29,24,48,0.06)'; ctx.fillRect(70, y - 14, VIEW_W - 140, 28); }
    text(ctx, `${i + 1}. ${SCENE_THEMES[i].name}`, cols[0], y, 16, INK);
    if (r) {
      totalBanked += r.banked; totalLeft += r.leftBehind;
      text(ctx, `${r.found}/12`, cols[1], y, 16, INK, 'center', 'normal', 'system-ui, sans-serif');
      text(ctx, formatScore(r.banked), cols[2], y, 17, GREEN, 'center');
      text(ctx, formatScore(r.leftBehind), cols[3], y, 17, RED, 'center');
      text(ctx, r.verdict, cols[4], y, 13, '#5a5278', 'center', 'bold', 'system-ui, sans-serif');
    } else {
      text(ctx, 'not played', cols[2], y, 15, '#8a82a8', 'center', 'italic');
    }
  }
  text(ctx, `BANKED ${formatScore(totalBanked)}`, 430, 572, 26, GREEN, 'center');
  text(ctx, `LEFT BEHIND ${formatScore(totalLeft)}`, 800, 572, 26, RED, 'center');
  text(ctx, campaignGrade(state), VIEW_W / 2, 606, 22, INK, 'center');
  const b = BUTTONS.again;
  panelBox(ctx, b.x, b.y, b.w, b.h, INK);
  text(ctx, 'PLAY AGAIN  [R]', VIEW_W / 2, b.y + b.h / 2 + 1, 18, PAPER, 'center', 'bold', 'system-ui, sans-serif');
}

function drawPlay(ctx, state) {
  ctx.fillStyle = PAPER; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawBanner(ctx, state);
  drawSceneBar(ctx, state);
  drawPanels(ctx, state);
  drawChainColumn(ctx, state);
  drawBottom(ctx, state);
}

export function renderFrame(ctx, state) {
  if (state.screen === 'atlas') return drawAtlas(ctx, state);
  if (state.screen === 'settlement') return drawSettlement(ctx, state);
  if (state.screen === 'sceneEnd') return drawSceneEnd(ctx, state);
  return drawPlay(ctx, state);
}

export function atlasSceneAt(x, y) {
  for (let i = 0; i < 12; i++) {
    const col = i % 4, row = Math.floor(i / 4);
    const bx = 36 + col * 312, by = 122 + row * 178;
    if (x >= bx && x <= bx + 292 && y >= by && y <= by + 162) return i;
  }
  return -1;
}

export function buttonAt(x, y, name) {
  const b = BUTTONS[name];
  return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
}
