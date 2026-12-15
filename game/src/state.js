// Campaign state and the chain decision: bank the pot, or keep looking
// while each find hides a richer difference and the picture fades.
import {
  CHAIN_DRAIN, CHAIN_FADE, HINT_POT_COST, HINT_TIME_COST, MISS_TIME_COST,
  chainMultiplier,
} from './config.js';
import { SCENE_THEMES, buildScene, refreshRightPanel } from './scenes.js';

export function createCampaign() {
  return {
    screen: 'play',
    sceneIndex: 0,
    scene: buildScene(0),
    attempt: 0,
    timeLeft: 96,
    pot: 0,
    link: 0,
    combo: 0,
    bestCombo: 0,
    foundCount: 0,
    misses: 0,
    hintsUsed: 0,
    bankedTotal: 0,
    results: [],
    message: 'Find a difference. It will hide a richer one.',
    messageKind: 'info',
    flash: null,
    hintPulse: null,
    reticle: { x: 260, y: 226, panel: 'left' },
    elapsed: 0,
    lastFindAt: 0,
    paused: false,
    demoClock: false,
  };
}

export function startScene(state, index) {
  state.sceneIndex = index;
  state.scene = buildScene(index, state.attempt);
  state.timeLeft = state.scene.seconds;
  state.pot = 0;
  state.link = 0;
  state.combo = 0;
  state.foundCount = 0;
  state.misses = 0;
  state.hintsUsed = 0;
  state.screen = 'play';
  state.message = `${state.scene.theme.name}: ${state.scene.theme.sub}.`;
  state.messageKind = 'info';
  state.flash = null;
  state.hintPulse = null;
}

export function remainingCount(state) {
  return state.scene.differences.filter((d) => !d.found).length;
}

export function hiddenReserveCount(state) {
  return state.scene.differences.filter((d) => !d.active && !d.found).length;
}

export function richestUnfoundBase(state) {
  const open = state.scene.differences.filter((d) => !d.found);
  return open.length ? Math.max(...open.map((d) => d.base)) : 0;
}

export function currentFade(state) {
  const chainFade = CHAIN_FADE[Math.min(state.link, CHAIN_FADE.length - 1)];
  const timeFade = state.timeLeft < 18 ? (18 - state.timeLeft) / 18 * 0.16 : 0;
  return Math.min(0.62, chainFade + timeFade);
}

export function drainRate(state) {
  return CHAIN_DRAIN[Math.min(state.link, CHAIN_DRAIN.length - 1)];
}

function activateReserve(state) {
  const reserve = state.scene.differences.find((d) => !d.active && !d.found);
  if (!reserve) return null;
  reserve.active = true;
  refreshRightPanel(state.scene);
  return reserve;
}

export function tryMark(state, panelX, panelY) {
  if (state.screen !== 'play') return 'ignored';
  const hit = state.scene.differences.find((d) =>
    d.active && !d.found &&
    Math.hypot(d.x - panelX, d.y - panelY) <= d.radius);
  if (!hit) {
    state.misses += 1;
    state.combo = 0;
    state.timeLeft = Math.max(0, state.timeLeft - MISS_TIME_COST);
    state.flash = { x: panelX, y: panelY, kind: 'miss', at: state.elapsed };
    state.message = `Not a difference. -${MISS_TIME_COST}s, combo lost.`;
    state.messageKind = 'bad';
    return 'miss';
  }
  hit.found = true;
  state.foundCount += 1;
  state.combo += 1;
  state.bestCombo = Math.max(state.bestCombo, state.combo);
  const mult = chainMultiplier(state.link);
  const comboBonus = state.combo >= 3 ? 150 * (state.combo - 2) : 0;
  const earned = hit.base * mult + comboBonus;
  state.pot += earned;
  state.lastFindAt = state.elapsed;
  const spawned = activateReserve(state);
  state.link = Math.min(4, state.link + 1);
  state.flash = { x: hit.x, y: hit.y, kind: 'find', at: state.elapsed, earned };
  if (remainingCount(state) === 0) {
    state.message = 'Every difference found. Bank the whole pot.';
    state.messageKind = 'good';
  } else if (spawned) {
    state.message = `${hit.typeLabel} +${earned.toLocaleString('en-US')}. A richer one just hid itself (link ${state.link + 1} of 5).`;
    state.messageKind = 'good';
  } else {
    state.message = `${hit.typeLabel} +${earned.toLocaleString('en-US')}. No more hiding — finish or bank.`;
    state.messageKind = 'good';
  }
  return 'find';
}

export function useHint(state) {
  if (state.screen !== 'play') return false;
  const open = state.scene.differences.filter((d) => d.active && !d.found);
  if (!open.length) return false;
  const target = open[Math.floor(Math.random() * open.length)];
  state.hintsUsed += 1;
  state.timeLeft = Math.max(0, state.timeLeft - HINT_TIME_COST);
  state.pot = Math.max(0, state.pot - HINT_POT_COST);
  state.hintPulse = { x: target.x, y: target.y, at: state.elapsed };
  state.message = `Hint: watch the pulsing ring. -${HINT_TIME_COST}s, -${HINT_POT_COST} from the pot.`;
  state.messageKind = 'info';
  return true;
}

function recordResult(state, banked, leftBehind, verdict) {
  const result = {
    scene: state.scene.theme.name,
    found: state.foundCount,
    total: state.scene.differences.length,
    banked, leftBehind, verdict,
    misses: state.misses,
    hints: state.hintsUsed,
    bestLink: state.link + 1,
  };
  state.results[state.sceneIndex] = result;
  return result;
}

export function leftBehindValue(state) {
  const sum = state.scene.differences.filter((d) => !d.found).reduce((a, d) => a + d.base, 0);
  return Math.round(sum * chainMultiplier(state.link) * 0.6);
}

export function bankPot(state) {
  if (state.screen !== 'play') return null;
  const left = leftBehindValue(state);
  const result = recordResult(state, state.pot, remainingCount(state) ? left : 0,
    remainingCount(state) === 0 ? 'CLEARED + BANKED' : 'BANKED EARLY');
  state.bankedTotal += state.pot;
  state.screen = state.sceneIndex >= SCENE_THEMES.length - 1 ? 'settlement' : 'sceneEnd';
  state.message = `Banked ${state.pot.toLocaleString('en-US')}.`;
  return result;
}

export function fadeOut(state) {
  const left = state.pot + leftBehindValue(state);
  const result = recordResult(state, 0, left, 'FADED — POT LOST');
  state.screen = state.sceneIndex >= SCENE_THEMES.length - 1 ? 'settlement' : 'sceneEnd';
  state.message = 'The picture faded. The unbanked pot is gone.';
  state.messageKind = 'bad';
  return result;
}

export function tickClock(state, dt) {
  state.elapsed += dt;
  if (state.screen !== 'play' || state.paused || state.demoClock) return null;
  state.timeLeft -= dt * drainRate(state);
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    return fadeOut(state);
  }
  return null;
}

export function nextScene(state) {
  if (state.sceneIndex >= SCENE_THEMES.length - 1) {
    state.screen = 'settlement';
    return;
  }
  startScene(state, state.sceneIndex + 1);
}

export function campaignGrade(state) {
  const banked = state.results.reduce((sum, r) => sum + (r ? r.banked : 0), 0);
  if (banked >= 450000) return 'S — SECOND-SIGHTED';
  if (banked >= 800000) return 'A — SHARP EYED';
  if (banked >= 180000) return 'B — KEEN LOOKER';
  if (banked >= 80000) return 'C — CASUAL GLANCER';
  return 'D — FIRST LOOK ONLY';
}

// Screenshot / first-load staging: a real mid-chain position the player
// can keep playing from (R restarts the scene clean).
export function stageMidChain(state, finds = 4) {
  startScene(state, 0);
  const order = state.scene.differences.filter((d) => d.active).slice(0, finds);
  for (const d of order) tryMark(state, d.x, d.y);
  state.timeLeft = 41;
  state.demoClock = false;
  state.message = `Link 5 of 5. Bank ${state.pot.toLocaleString('en-US')} now — or one more find at x8 while it fades.`;
  return state;
}
