// Boot, frame loop and wiring between input, state, sound and render.
// ?shot=1..4 stages the four screenshot positions; plain load starts
// mid-chain so the first frame already shows the game being played.
import { createCampaign, startScene, tryMark, useHint, bankPot, tickClock, nextScene, stageMidChain } from './state.js';
import { renderFrame, atlasSceneAt, buttonAt } from './render.js';
import { attachInput, panelPointAt, moveReticle } from './input.js';
import { playFind, playMiss, playBank, playFade, playHint, playTick, setMuted, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = createCampaign();
let lastTickSecond = -1;

function stageShot(which) {
  if (which === '2') {
    stageMidChain(state, 5);
    state.timeLeft = 13;
    state.message = 'The picture is fading and the clock drains x3.2. Bank it, or chase the x8 find?';
  } else if (which === '3') {
    stageMidChain(state, 4);
    bankPot(state);
    state.screen = 'atlas';
  } else if (which === '4') {
    stageMidChain(state, 4);
    bankPot(state);
    for (let i = 1; i < 12; i++) {
      startScene(state, i);
      const finds = 3 + (i * 7) % 8;
      const order = state.scene.differences.filter((d) => d.active).slice(0, Math.min(finds, 7));
      for (const d of order) tryMark(state, d.x, d.y);
      if (i % 4 === 3) { state.timeLeft = 0.01; tickClock(state, 0.1); }
      else bankPot(state);
    }
    state.screen = 'settlement';
  } else {
    stageMidChain(state, 4);
  }
  state.demoClock = true;
}

const shot = new URLSearchParams(location.search).get('shot');
stageShot(shot || '1');
if (!shot) state.demoClock = false;

function doBank() {
  const result = bankPot(state);
  if (result) playBank();
}

function doMark(panelX, panelY) {
  const before = state.link;
  const outcome = tryMark(state, panelX, panelY);
  if (outcome === 'find') playFind(before);
  if (outcome === 'miss') playMiss();
}

attachInput(canvas, {
  onHover(x, y) {
    const p = panelPointAt(x, y);
    if (p) state.reticle = { x: p.x, y: p.y, panel: p.panel };
  },
  onPress(x, y) {
    state.demoClock = false;
    if (state.screen === 'atlas') {
      const idx = atlasSceneAt(x, y);
      if (idx >= 0) startScene(state, idx);
      return;
    }
    if (state.screen === 'sceneEnd') {
      if (buttonAt(x, y, 'next')) nextScene(state);
      return;
    }
    if (state.screen === 'settlement') {
      if (buttonAt(x, y, 'again')) { Object.assign(state, createCampaign()); stageMidChain(state, 0); }
      return;
    }
    if (buttonAt(x, y, 'bank')) return doBank();
    if (buttonAt(x, y, 'hint')) { if (useHint(state)) playHint(); return; }
    if (buttonAt(x, y, 'atlas')) { state.screen = 'atlas'; return; }
    const p = panelPointAt(x, y);
    if (p) doMark(p.x, p.y);
  },
  onKey(key) {
    state.demoClock = false;
    if (key === 'm') { setMuted(!isMuted()); return; }
    if (key === 'a' || key === 'escape') {
      state.screen = state.screen === 'atlas' ? 'play' : 'atlas';
      return;
    }
    if (state.screen === 'sceneEnd' && (key === 'n' || key === 'enter')) return nextScene(state);
    if (state.screen === 'settlement' && key === 'r') {
      Object.assign(state, createCampaign());
      startScene(state, 0);
      return;
    }
    if (state.screen !== 'play') return;
    if (key === 'b') return doBank();
    if (key === 'h') { if (useHint(state)) playHint(); return; }
    if (key === 'r') { state.attempt += 1; startScene(state, state.sceneIndex); return; }
    if (key === 'p') { state.paused = !state.paused; return; }
    moveReticle(state, key);
    if (key === 'enter' || key === ' ') doMark(state.reticle.x, state.reticle.y);
  },
});

let previous = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - previous) / 1000);
  previous = now;
  const faded = tickClock(state, dt);
  if (faded) playFade();
  const whole = Math.ceil(state.timeLeft);
  if (state.screen === 'play' && whole <= 10 && whole !== lastTickSecond && !state.demoClock) {
    lastTickSecond = whole;
    playTick();
  }
  renderFrame(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
