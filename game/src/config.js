// SECOND LOOK — shared tuning: chain tiers, scoring, difference kinds.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const PANEL_W = 520;
export const PANEL_H = 452;
export const PANEL_Y = 118;
export const LEFT_X = 24;
export const RIGHT_X = 736;
export const CENTER_X = 556;
export const CENTER_W = 168;

export const CHAIN_MULTIPLIERS = [1, 2, 3, 5, 8];
export const CHAIN_DRAIN = [1, 1.35, 1.8, 2.4, 3.2];
export const CHAIN_FADE = [0, 0.04, 0.08, 0.13, 0.19];
export const DIFFS_PER_SCENE = 12;
export const ACTIVE_AT_START = 7;
export const HINT_TIME_COST = 8;
export const HINT_POT_COST = 400;
export const MISS_TIME_COST = 3;

export const DIFFERENCE_TYPES = [
  { id: 'vanish', label: 'VANISHED', blurb: 'it is simply gone' },
  { id: 'recolor', label: 'RECOLORED', blurb: 'same shape, new paint' },
  { id: 'shift', label: 'SHIFTED', blurb: 'it moved house' },
  { id: 'extra', label: 'EXTRA', blurb: 'one too many' },
  { id: 'flip', label: 'FLIPPED', blurb: 'mirror image' },
  { id: 'scale', label: 'RESIZED', blurb: 'grown or shrunk' },
  { id: 'pattern', label: 'PATTERNED', blurb: 'stripes appeared' },
  { id: 'number', label: 'RENUMBERED', blurb: 'the digits changed' },
  { id: 'rotate', label: 'TILTED', blurb: 'leaning the other way' },
];

export function formatScore(n) {
  return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function chainMultiplier(link) {
  return CHAIN_MULTIPLIERS[Math.min(link, CHAIN_MULTIPLIERS.length - 1)];
}

export function nextLinkValue(pot, link, richestBase) {
  return pot + richestBase * chainMultiplier(link + 1);
}
