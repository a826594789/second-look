// Twelve paper-cut scenes, seeded object layouts, twelve differences each.
// A find activates one reserve difference: the richer bait hides itself.
import { DIFFERENCE_TYPES, DIFFS_PER_SCENE, ACTIVE_AT_START } from './config.js';

export const SCENE_THEMES = [
  { name: 'Night Market', sub: 'lanterns over the noodle stalls', sky: ['#1b2350', '#3a2a63', '#7a3b5e'], far: '#2a2f5e', mid: '#3d3568', ground: '#241f45', accent: '#ffb347', kinds: ['lantern', 'stall', 'sign', 'cat', 'cup', 'flag', 'umbrella', 'bell', 'kite', 'star'] },
  { name: 'Harbor Dawn', sub: 'boats waking under a pink sky', sky: ['#2e4a7a', '#7a6a9a', '#e88a6a'], far: '#3a4a72', mid: '#2c3a5c', ground: '#1e4a5e', accent: '#ffd27a', kinds: ['boat', 'lighthouse', 'fish', 'shell', 'flag', 'bird', 'bell', 'star', 'key', 'wheel'] },
  { name: 'Snow Cabin', sub: 'one warm window in the pines', sky: ['#24365e', '#4a6a9a', '#a8c4de'], far: '#5a7aa8', mid: '#33507a', ground: '#dfe9f2', accent: '#ff9a4a', kinds: ['pine', 'cabin', 'snowman', 'lantern', 'bird', 'star', 'mushroom', 'cat', 'sign', 'bell'] },
  { name: 'Glasshouse', sub: 'orchids under a glass roof', sky: ['#1e4a42', '#2e7a62', '#8ac49a'], far: '#2a5e52', mid: '#1e4a3e', ground: '#2e5e3a', accent: '#ff8ab0', kinds: ['plant', 'flower', 'butterfly', 'cup', 'mushroom', 'bird', 'lantern', 'key', 'sign', 'star'] },
  { name: 'Train Station', sub: 'the 7:42 is always late', sky: ['#3a3454', '#6a5a7a', '#c49a7a'], far: '#4a4266', mid: '#352f52', ground: '#2a2642', accent: '#ffd27a', kinds: ['train', 'clock', 'sign', 'hat', 'cup', 'flag', 'bicycle', 'cat', 'bell', 'lantern'] },
  { name: 'Old Library', sub: 'dust, ladders and locked cases', sky: ['#2e2438', '#4a3550', '#7a5a52'], far: '#3e2f4a', mid: '#2e2238', ground: '#241a2e', accent: '#e8b45a', kinds: ['book', 'candle', 'clock', 'key', 'cat', 'globe', 'sign', 'lantern', 'hat', 'star'] },
  { name: 'Temple Fair', sub: 'drums, ribbons and sugar gourds', sky: ['#5e2438', '#9a3a4a', '#e88a5a'], far: '#6e2f42', mid: '#4e2438', ground: '#38202e', accent: '#ffd27a', kinds: ['lantern', 'flag', 'kite', 'bell', 'stall', 'umbrella', 'cat', 'sign', 'cup', 'star'] },
  { name: 'Lighthouse Coast', sub: 'the beam counts the rocks', sky: ['#16243e', '#2e4a6e', '#5e7a9a'], far: '#243a58', mid: '#1a2c46', ground: '#14303e', accent: '#ffe9a8', kinds: ['lighthouse', 'boat', 'shell', 'fish', 'bird', 'star', 'flag', 'wheel', 'bell', 'key'] },
  { name: 'Observatory', sub: 'brass, charts and cold air', sky: ['#101a3e', '#24305e', '#4a4a7a'], far: '#1e2a52', mid: '#16203e', ground: '#1a2438', accent: '#a8d8ff', kinds: ['telescope', 'star', 'globe', 'book', 'candle', 'clock', 'sign', 'cat', 'key', 'lantern'] },
  { name: 'Desert Caravan', sub: 'bells moving through the dunes', sky: ['#7a3a4a', '#c46a4a', '#f2c47a'], far: '#a85e42', mid: '#8a4a36', ground: '#e0aa62', accent: '#7a2e3a', kinds: ['camel', 'tent', 'palm', 'sun', 'flag', 'cup', 'bell', 'star', 'sign', 'bird'] },
  { name: 'Rainy Alley', sub: 'umbrellas and neon puddles', sky: ['#24304a', '#3a4e6e', '#5e7a8a'], far: '#2e3e58', mid: '#22304a', ground: '#1c283e', accent: '#ff7a9a', kinds: ['umbrella', 'sign', 'cat', 'bicycle', 'lantern', 'cup', 'hat', 'flag', 'bell', 'star'] },
  { name: 'Festival Pier', sub: 'the wheel turns over black water', sky: ['#1e1e4e', '#4a2e6e', '#9a4a7a'], far: '#2e2a5e', mid: '#241f4a', ground: '#16283e', accent: '#ffd27a', kinds: ['wheel', 'stall', 'balloon', 'flag', 'lantern', 'boat', 'star', 'cup', 'kite', 'cat'] },
];

const PALETTE = ['#e8546a', '#ffb347', '#ffd27a', '#7ac47a', '#4ab0c4', '#8a7ae8', '#ff8ab0', '#f2ead8', '#e87a3a', '#5e9a6a'];

export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function layoutObjects(theme, rand, density) {
  const objects = [];
  const cols = 8, rows = 6;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (rand() > density) continue;
      const x = Math.max(44, Math.min(476, 42 + c * 62 + (rand() - 0.5) * 22));
      const y = Math.max(50, Math.min(402, 54 + r * 66 + (rand() - 0.5) * 20));
      const scale = 0.62 + r * 0.13 + rand() * 0.18;
      objects.push({
        id: objects.length,
        kind: theme.kinds[Math.floor(rand() * theme.kinds.length)],
        x, y, scale,
        color: PALETTE[Math.floor(rand() * PALETTE.length)],
        color2: PALETTE[Math.floor(rand() * PALETTE.length)],
        flip: rand() < 0.5 ? 1 : -1,
        tilt: (rand() - 0.5) * 0.16,
        pattern: rand() < 0.3,
        number: 1 + Math.floor(rand() * 98),
        seed: Math.floor(rand() * 1e9),
      });
    }
  }
  return objects;
}

function mutateObject(obj, typeId, rand) {
  const m = { ...obj };
  if (typeId === 'vanish') m.gone = true;
  if (typeId === 'recolor') m.color = PALETTE[(PALETTE.indexOf(obj.color) + 3) % PALETTE.length];
  if (typeId === 'shift') { m.x += rand() < 0.5 ? -34 : 34; m.y += (rand() - 0.5) * 18; }
  if (typeId === 'extra') { m.x += 30; m.y -= 14; m.isExtra = true; }
  if (typeId === 'flip') m.flip = -obj.flip;
  if (typeId === 'scale') m.scale = obj.scale * (rand() < 0.5 ? 1.45 : 0.62);
  if (typeId === 'pattern') m.pattern = !obj.pattern;
  if (typeId === 'number') m.number = obj.number + 7 > 99 ? obj.number - 11 : obj.number + 7;
  if (typeId === 'rotate') m.tilt = obj.tilt + (rand() < 0.5 ? -0.55 : 0.55);
  return m;
}

export function buildScene(index, attempt = 0) {
  const theme = SCENE_THEMES[index % SCENE_THEMES.length];
  const rand = seededRandom(1000 + index * 7919 + attempt * 104729);
  const density = 0.78 + Math.min(0.16, index * 0.014);
  const objects = layoutObjects(theme, rand, density);
  const shuffled = [...objects].sort(() => rand() - 0.5);
  const chosen = shuffled.slice(0, DIFFS_PER_SCENE);
  const differences = chosen.map((obj, i) => {
    const type = DIFFERENCE_TYPES[(i + index) % DIFFERENCE_TYPES.length];
    const mutated = mutateObject(obj, type.id, rand);
    const cx = type.id === 'extra' ? mutated.x : (obj.x + mutated.x) / 2;
    const cy = type.id === 'extra' ? mutated.y : (obj.y + mutated.y) / 2;
    return {
      id: i,
      objectId: obj.id,
      type: type.id,
      typeLabel: type.label,
      x: Math.max(42, Math.min(478, cx)), y: Math.max(46, Math.min(406, cy)),
      radius: 34 + obj.scale * 14,
      base: 420 + i * 55 + Math.floor(rand() * 160),
      active: i < ACTIVE_AT_START,
      found: false,
      mutated,
    };
  });
  // Reserve differences are the richer bait: sort their values upward.
  differences.forEach((d, i) => { if (i >= ACTIVE_AT_START) d.base += 500 + (i - ACTIVE_AT_START) * 220; });
  const rightObjects = objects.map((obj) => {
    const diff = differences.find((d) => d.objectId === obj.id);
    if (!diff || !diff.active) return obj;
    if (diff.type === 'extra') return obj;
    return diff.mutated;
  });
  return {
    index, theme, objects, rightObjects, differences,
    seconds: Math.max(62, 96 - index * 3),
    objectCount: objects.length,
  };
}

export function refreshRightPanel(scene) {
  scene.rightObjects = scene.objects.map((obj) => {
    const diff = scene.differences.find((d) => d.objectId === obj.id);
    if (!diff || !diff.active || diff.type === 'extra') return obj;
    return diff.mutated;
  });
}

export function totalDifferenceCount() {
  return SCENE_THEMES.length * DIFFS_PER_SCENE;
}
